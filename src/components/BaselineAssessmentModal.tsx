import React, { useMemo, useState } from 'react';
import {
  type BaselineAssessmentReport,
  type BaselineAssessmentSession,
  CONFIDENCE_CHOICE_LABELS,
  type ConfidenceChoice,
  ONBOARDING_GOAL_OPTIONS,
  SELF_ASSESSMENT_FREQUENCY_LABELS,
  SELF_ASSESSMENT_QUESTIONS,
  type SelfAssessmentFrequency,
  type SelfAssessmentRecord,
} from '../core/baselineAssessmentModel';
import { BASELINE_ASSESSMENT_VERSION } from '../core/constants';
import { BASELINE_ASSESSMENT_BANK } from '../data/baselineAssessmentBank';
import { WORLDS_DATA } from '../data/worlds';
import {
  generateBaselineReport,
  type SubmitTaskResponseInput,
} from '../engines/baselineAssessmentEngine';
import {
  getLatestCompletedBaselineSession,
  getOriginalBaselineSession,
} from '../services/baselineAssessmentService';
import type { UserProfile, WorldId } from '../core/types';

import { ReasoningFeedbackPanel } from './ReasoningFeedbackPanel';
import { buildBaselineOpenTaskReasoningInput } from '../services/reasoningAnalysisService';

export type BaselineModalStage = 'welcome' | 'onboarding' | 'assessment' | 'report';

interface BaselineAssessmentModalProps {
  profile: UserProfile;
  initialStage?: BaselineModalStage;
  onClose: () => void;
  onSavePreferences: (updatedProfile: UserProfile) => void;
  onUpdateProfile?: (updatedProfile: UserProfile) => void;
  onSaveSelfAssessment: (record: SelfAssessmentRecord) => boolean;
  onStartOrResumeSession: () => BaselineAssessmentSession | null;
  onStartReassessment: () => BaselineAssessmentSession | null;
  onSubmitAnswer: (
    sessionId: string,
    taskId: string,
    input: SubmitTaskResponseInput
  ) => BaselineAssessmentSession | null;
  onSkipTask: (sessionId: string, taskId: string) => BaselineAssessmentSession | null;
  onPauseSession: (sessionId: string) => BaselineAssessmentSession | null;
  onSkipAll: (sessionId?: string) => boolean;
  onCompleteSession: (
    sessionId: string
  ) => { session: BaselineAssessmentSession; report: BaselineAssessmentReport } | null;
  onOpenRecommendation: (
    targetType: 'lesson' | 'exercise' | 'scenario',
    targetId: string
  ) => void;
}

export const BaselineAssessmentModal: React.FC<BaselineAssessmentModalProps> = ({
  profile,
  initialStage = 'welcome',
  onClose,
  onSavePreferences,
  onUpdateProfile,
  onSaveSelfAssessment,
  onStartOrResumeSession,
  onStartReassessment,
  onSubmitAnswer,
  onSkipTask,
  onPauseSession,
  onSkipAll,
  onCompleteSession,
  onOpenRecommendation,
}) => {
  const [stage, setStage] = useState<BaselineModalStage>(initialStage);
  const [activeSession, setActiveSession] = useState<BaselineAssessmentSession | null>(() => {
    const store = profile.baselineAssessment;
    if (!store?.activeSessionId) return null;
    return store.sessions.find((s) => s.assessmentSessionId === store.activeSessionId) ?? null;
  });
  const [reportViewMode, setReportViewMode] = useState<'latest' | 'original'>('latest');

  // Onboarding + optional self-assessment local state (strictly separated from scoring)
  const [selectedGoals, setSelectedGoals] = useState<string[]>(profile.preferences.goals);
  const [customGoal, setCustomGoal] = useState<string>(profile.selfAssessment?.customGoal ?? '');
  const [selectedWorlds, setSelectedWorlds] = useState<WorldId[]>(
    profile.preferences.preferredWorlds
  );
  const [selfAnswers, setSelfAnswers] = useState<
    Partial<Record<string, SelfAssessmentFrequency>>
  >(profile.selfAssessment?.answers ?? {});

  // Current task response state (cleared when moving to another task)
  const [selectedOptionId, setSelectedOptionId] = useState<string>('');
  const [step1ChoiceId, setStep1ChoiceId] = useState<string>('');
  const [step2ChoiceId, setStep2ChoiceId] = useState<string>('');
  const [showStep2, setShowStep2] = useState<boolean>(false);
  const [writtenText, setWrittenText] = useState<string>('');
  const [confidence, setConfidence] = useState<ConfidenceChoice | undefined>(undefined);
  const [clarificationOpen, setClarificationOpen] = useState<boolean>(false);
  const [requestedClarification, setRequestedClarification] = useState<boolean>(false);
  const [taskStartTimeMs, setTaskStartTimeMs] = useState<number>(() => Date.now());
  const [isCompleting, setIsCompleting] = useState<boolean>(false);

  const bankMap = useMemo(
    () => new Map(BASELINE_ASSESSMENT_BANK.map((t) => [t.id, t])),
    []
  );

  const originalSession = useMemo(() => getOriginalBaselineSession(profile), [profile]);
  const latestCompleted = useMemo(() => getLatestCompletedBaselineSession(profile), [profile]);

  const displayedReport = useMemo<BaselineAssessmentReport | null>(() => {
    const target =
      reportViewMode === 'original' && originalSession
        ? originalSession
        : latestCompleted ?? originalSession;
    if (!target) return null;
    return generateBaselineReport(target, profile.preferences);
  }, [latestCompleted, originalSession, profile.preferences, reportViewMode]);

  const currentTaskId =
    activeSession && activeSession.selectedTaskIds[activeSession.currentTaskIndex]
      ? activeSession.selectedTaskIds[activeSession.currentTaskIndex]
      : null;
  const currentTask = currentTaskId ? bankMap.get(currentTaskId) ?? null : null;
  const isLastTask =
    activeSession !== null &&
    activeSession.currentTaskIndex >= activeSession.selectedTaskIds.length - 1;
  const hasExistingAnswerForCurrent =
    activeSession !== null &&
    currentTask !== null &&
    activeSession.responses.some((r) => r.taskId === currentTask.id);

  const resetTaskInputs = () => {
    setSelectedOptionId('');
    setStep1ChoiceId('');
    setStep2ChoiceId('');
    setShowStep2(false);
    setWrittenText('');
    setConfidence(undefined);
    setClarificationOpen(false);
    setRequestedClarification(false);
    setTaskStartTimeMs(Date.now());
  };

  const toggleGoal = (goal: string) => {
    setSelectedGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
    );
  };

  const toggleWorld = (worldId: WorldId) => {
    setSelectedWorlds((prev) =>
      prev.includes(worldId) ? prev.filter((w) => w !== worldId) : [...prev, worldId]
    );
  };

  const persistOnboardingAndSelf = () => {
    onSavePreferences({
      ...profile,
      onboardingCompleted: true,
      preferences: {
        ...profile.preferences,
        goals: selectedGoals,
        preferredWorlds: selectedWorlds,
      },
    });
    const hasAnySelfAnswer = Object.keys(selfAnswers).length > 0 || customGoal.trim().length > 0;
    if (hasAnySelfAnswer) {
      onSaveSelfAssessment({
        recordedAt: new Date().toISOString(),
        assessmentVersion: BASELINE_ASSESSMENT_VERSION,
        answers: selfAnswers,
        customGoal: customGoal.trim() || undefined,
      });
    }
  };

  const handleBeginAssessment = () => {
    const session = onStartOrResumeSession();
    if (!session) return;
    setActiveSession(session);
    resetTaskInputs();
    setStage('assessment');
  };

  const handleStartReassessment = () => {
    const session = onStartReassessment();
    if (!session) return;
    setActiveSession(session);
    resetTaskInputs();
    setStage('assessment');
  };

  const finalizeAndShowReport = (sessionId: string) => {
    if (isCompleting) return;
    setIsCompleting(true);
    const result = onCompleteSession(sessionId);
    setIsCompleting(false);
    if (result) {
      setActiveSession(null);
      setReportViewMode('latest');
      setStage('report');
    }
  };

  const handleSubmitCurrentTask = () => {
    if (!activeSession || !currentTask) return;
    const durationMs = Math.max(0, Date.now() - taskStartTimeMs);

    let input: SubmitTaskResponseInput | null = null;
    if (currentTask.responseMode === 'written_open') {
      if (!writtenText.trim()) return;
      input = {
        writtenResponse: writtenText,
        confidenceResponse: confidence,
        assistanceStatus: requestedClarification ? 'clarification_requested' : 'none',
        requestedClarification: requestedClarification || undefined,
        durationMs,
      };
    } else if (currentTask.responseMode === 'two_step_revision') {
      if (!showStep2) {
        if (!step1ChoiceId) return;
        setShowStep2(true);
        return;
      }
      if (!step2ChoiceId) return;
      input = {
        initialChoiceId: step1ChoiceId,
        revisedChoiceId: step2ChoiceId,
        confidenceResponse: confidence,
        assistanceStatus: requestedClarification ? 'clarification_requested' : 'none',
        requestedClarification: requestedClarification || undefined,
        durationMs,
      };
    } else {
      if (!selectedOptionId) return;
      input = {
        selectedOptionId,
        confidenceResponse: confidence,
        assistanceStatus: requestedClarification ? 'clarification_requested' : 'none',
        requestedClarification: requestedClarification || undefined,
        durationMs,
      };
    }

    const updated = onSubmitAnswer(activeSession.assessmentSessionId, currentTask.id, input);
    if (!updated) return;
    setActiveSession(updated);
    resetTaskInputs();

    if (isLastTask) {
      finalizeAndShowReport(updated.assessmentSessionId);
    }
  };

  const handleSkipCurrentTask = () => {
    if (!activeSession || !currentTask) return;
    const updated = onSkipTask(activeSession.assessmentSessionId, currentTask.id);
    if (!updated) return;
    setActiveSession(updated);
    resetTaskInputs();

    if (isLastTask) {
      finalizeAndShowReport(updated.assessmentSessionId);
    }
  };

  const handlePauseAndExit = () => {
    if (activeSession) {
      onPauseSession(activeSession.assessmentSessionId);
    }
    onClose();
  };

  const canProceedCurrentTask = (() => {
    if (!currentTask) return false;
    if (currentTask.responseMode === 'written_open') return writtenText.trim().length > 0;
    if (currentTask.responseMode === 'two_step_revision') {
      return showStep2 ? Boolean(step2ChoiceId) : Boolean(step1ChoiceId);
    }
    return Boolean(selectedOptionId);
  })();

  const progressPercent = activeSession
    ? Math.round(
        ((activeSession.responses.length) / Math.max(1, activeSession.selectedTaskIds.length)) * 100
      )
    : 0;

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm overflow-y-auto flex items-start justify-center p-4 sm:p-6"
    >
      <div className="w-full max-w-3xl bg-surface border border-line-strong rounded-2xl shadow-2xl my-4 overflow-hidden">
        {/* Top Header */}
        <div className="px-6 py-4 bg-canvas border-b border-line flex items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-bold text-accent">
              نقطة الانطلاق المعرفية · بوصلة 2.0 (v{BASELINE_ASSESSMENT_VERSION})
            </div>
            <h2 className="text-lg font-extrabold text-ink">
              {stage === 'welcome' && 'التقييم الأولي الاستكشافي'}
              {stage === 'onboarding' && 'تحديد الأهداف والمجالات (اختياري)'}
              {stage === 'assessment' && 'تحديات الأداء الأولية'}
              {stage === 'report' && 'تقرير نقطة الانطلاق المعرفية'}
            </h2>
          </div>
          <button
            type="button"
            onClick={stage === 'assessment' ? handlePauseAndExit : onClose}
            className="px-3 py-1.5 text-xs text-muted hover:text-ink bg-surface border border-line rounded-lg cursor-pointer whitespace-nowrap"
          >
            {stage === 'assessment' ? 'حفظ وخروج' : 'إغلاق'}
          </button>
        </div>

        {/* STAGE 1: WELCOME */}
        {stage === 'welcome' && (
          <div className="p-6 sm:p-8 space-y-6">
            <div className="space-y-3">
              <h3 className="text-2xl font-extrabold text-ink">
                اكتشف نقطة انطلاقك في التفكير واتخاذ القرار
              </h3>
              <p className="text-sm text-muted leading-relaxed">
                يهدف هذا التقييم التدريبي المختصر إلى تكوين صورة أولية عن المهارات التي ظهرت في استجاباتك والمهارات التي تحتاج إلى أدلة إضافية، ليرشح لك أنشطة تناسبك فعليًا.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-4 rounded-xl bg-canvas border border-line space-y-1">
                <div className="font-bold text-accent">ماذا يتضمن؟</div>
                <p className="text-muted leading-relaxed">
                  12 مهمة قصيرة ومتنوعة: تحليل معلومات، مقارنة أدلة ومصادر، موقف مفتوح لاقتراح حل، ومراجعة قرار بعد معلومة جديدة.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-canvas border border-line space-y-1">
                <div className="font-bold text-ok">مبادئ واضحة ومطمئنة</div>
                <p className="text-muted leading-relaxed">
                  ليس اختبار ذكاء ولا تشخيصًا نفسيًا، ولا يوجد مؤقت ضغط زمني. النتائج أولية وقابلة للتغير، ويمكنك التخطي والاستئناف في أي وقت.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-line">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    if (activeSession) {
                      handleBeginAssessment();
                    } else {
                      setStage('onboarding');
                    }
                  }}
                  className="px-6 py-3 bg-accent hover:bg-accent-hover text-on-accent font-extrabold text-sm rounded-xl transition-colors cursor-pointer"
                >
                  {activeSession ? 'استئناف التقييم الأولي' : 'البدء وتخصيص الأهداف'}
                </button>
                {!activeSession && (
                  <button
                    type="button"
                    onClick={handleBeginAssessment}
                    className="px-4 py-3 bg-canvas hover:bg-elevated text-ink border border-line-strong text-xs font-bold rounded-xl cursor-pointer"
                  >
                    الدخول مباشرة للمهام
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3">
                {(latestCompleted || originalSession) && (
                  <button
                    type="button"
                    onClick={() => setStage('report')}
                    className="text-xs text-accent font-bold hover:underline cursor-pointer"
                  >
                    عرض التقرير السابق
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onSkipAll(activeSession?.assessmentSessionId);
                    onClose();
                  }}
                  className="text-xs text-muted hover:text-ink cursor-pointer"
                >
                  تأجيل وتخطي الآن
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STAGE 2: SEPARATED ONBOARDING + OPTIONAL SELF-ASSESSMENT */}
        {stage === 'onboarding' && (
          <div className="p-6 sm:p-8 space-y-6">
            <div className="p-3.5 rounded-xl bg-canvas border border-line text-xs text-muted leading-relaxed">
              تُستخدم أهدافك ومجالاتك لتخصيص التوصيات فقط. لا تتحول هذه الاختيارات ولا التقييم الذاتي إلى درجات معرفية، ولا يُعد إكمال التهيئة إكمالًا للتقييم الأولي.
            </div>

            <div className="space-y-3">
              <div className="text-sm font-bold text-ink">1. ما أهدافك الأساسية؟ (اختر ما يناسبك)</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {ONBOARDING_GOAL_OPTIONS.map((goal) => {
                  const active = selectedGoals.includes(goal);
                  return (
                    <button
                      key={goal}
                      type="button"
                      onClick={() => toggleGoal(goal)}
                      className={`p-3 rounded-xl border text-right text-xs transition-colors flex items-center justify-between cursor-pointer ${
                        active
                          ? 'bg-canvas border-accent text-ink font-bold'
                          : 'bg-canvas/50 border-line text-muted'
                      }`}
                    >
                      <span>{goal}</span>
                      <span className="text-accent">{active ? '✓' : '+'}</span>
                    </button>
                  );
                })}
              </div>
              <input
                type="text"
                value={customGoal}
                onChange={(e) => setCustomGoal(e.target.value)}
                placeholder="هدف شخصي اختياري..."
                className="w-full px-3.5 py-2.5 bg-canvas border border-line-strong rounded-lg text-xs text-ink focus:outline-none focus:border-accent"
              />
            </div>

            <div className="space-y-3">
              <div className="text-sm font-bold text-ink">
                2. مجالات التدريب المفضلة (لن تحرمك من بقية المهارات)
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {WORLDS_DATA.map((w) => {
                  const active = selectedWorlds.includes(w.id);
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => toggleWorld(w.id)}
                      className={`p-2.5 rounded-xl border text-center text-xs transition-colors cursor-pointer ${
                        active
                          ? 'bg-canvas border-accent text-ink font-bold'
                          : 'bg-canvas/50 border-line text-muted'
                      }`}
                    >
                      {w.title}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-line">
              <div className="flex items-center justify-between gap-2">
                <div className="text-sm font-bold text-ink">
                  3. تقييم ذاتي اختياري (يُحفظ مستقلًا عن الأداء الفعلي)
                </div>
                <span className="text-[11px] text-muted">غير مُقيّم معرفيًا</span>
              </div>
              <div className="space-y-3">
                {SELF_ASSESSMENT_QUESTIONS.map((q) => (
                  <div key={q.id} className="p-3 rounded-xl bg-canvas border border-line space-y-2">
                    <div className="text-xs text-ink">{q.prompt}</div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {(Object.keys(SELF_ASSESSMENT_FREQUENCY_LABELS) as SelfAssessmentFrequency[]).map(
                        (freq) => {
                          const selected = selfAnswers[q.id] === freq;
                          return (
                            <button
                              key={freq}
                              type="button"
                              onClick={() =>
                                setSelfAnswers((prev) => ({ ...prev, [q.id]: freq }))
                              }
                              className={`py-1.5 rounded-lg border text-[11px] transition-colors cursor-pointer ${
                                selected
                                  ? 'bg-accent text-on-accent border-accent font-bold'
                                  : 'bg-surface text-muted border-line'
                              }`}
                            >
                              {SELF_ASSESSMENT_FREQUENCY_LABELS[freq]}
                            </button>
                          );
                        }
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-line">
              <button
                type="button"
                onClick={() => {
                  persistOnboardingAndSelf();
                  onClose();
                }}
                className="px-4 py-2.5 bg-canvas border border-line text-xs text-muted hover:text-ink rounded-lg cursor-pointer"
              >
                حفظ التفضيلات وتأجيل التقييم
              </button>
              <button
                type="button"
                onClick={() => {
                  persistOnboardingAndSelf();
                  handleBeginAssessment();
                }}
                className="px-6 py-3 bg-accent hover:bg-accent-hover text-on-accent font-extrabold text-sm rounded-xl cursor-pointer"
              >
                حفظ والمتابعة إلى مهام التقييم ←
              </button>
            </div>
          </div>
        )}

        {/* STAGE 3: ONE-TASK-AT-A-TIME ASSESSMENT RUNNER */}
        {stage === 'assessment' && activeSession && currentTask && (
          <div className="p-6 sm:p-8 space-y-6">
            {/* Progress Bar (no 30-indicator clutter, no timer pressure) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-muted">
                <span>
                  المهمة{' '}
                  <span className="font-mono-num text-ink font-bold">
                    {activeSession.currentTaskIndex + 1}
                  </span>{' '}
                  من{' '}
                  <span className="font-mono-num text-ink font-bold">
                    {activeSession.selectedTaskIds.length}
                  </span>
                </span>
                <span className="font-mono-num text-accent font-bold">
                  تمت معالجة {progressPercent}%
                </span>
              </div>
              <div className="w-full h-2 bg-canvas rounded-full overflow-hidden">
                <div
                  className="h-full bg-accent transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Task Content */}
            <div className="space-y-4">
              <h3 className="text-xl font-extrabold text-ink">{currentTask.title}</h3>
              <div className="p-4 rounded-xl bg-canvas border border-line text-sm text-ink leading-relaxed">
                {currentTask.context}
              </div>

              {/* Step 2 reveal for two_step_revision tasks */}
              {currentTask.responseMode === 'two_step_revision' && showStep2 && currentTask.secondStep && (
                <div className="p-4 rounded-xl bg-canvas border border-accent/60 space-y-1.5">
                  <div className="text-xs font-bold text-accent">
                    {currentTask.secondStep.newInformationTitle}
                  </div>
                  <p className="text-sm text-ink leading-relaxed">
                    {currentTask.secondStep.newInformationDetail}
                  </p>
                </div>
              )}

              <div className="space-y-1">
                <div className="text-sm font-bold text-ink">
                  {currentTask.responseMode === 'two_step_revision' && showStep2 && currentTask.secondStep
                    ? currentTask.secondStep.prompt
                    : currentTask.prompt}
                </div>
                <div className="flex items-center justify-between gap-2 text-xs text-muted">
                  <span>{currentTask.instructionHint}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setClarificationOpen((v) => !v);
                      setRequestedClarification(true);
                    }}
                    className="text-accent hover:underline shrink-0 cursor-pointer"
                  >
                    توضيح المطلوب
                  </button>
                </div>
                {clarificationOpen && (
                  <div className="p-3 mt-1 rounded-lg bg-canvas border border-line text-xs text-muted">
                    المطلوب فقط اختيار الاستجابة الأقرب لطريقة تفكيرك في هذا الموقف. طلب التوضيح لا يخفض درجتك ولا يُعد مساعدة.
                  </div>
                )}
              </div>

              {/* Response Inputs */}
              {currentTask.responseMode === 'written_open' && (
                <div className="space-y-2">
                  <textarea
                    rows={4}
                    value={writtenText}
                    onChange={(e) => setWrittenText(e.target.value)}
                    placeholder={currentTask.writtenPlaceholder}
                    className="w-full p-4 bg-canvas border border-line-strong rounded-xl text-sm text-ink focus:outline-none focus:border-accent leading-relaxed"
                  />
                  <div className="text-[11px] text-muted">
                    سيُحفظ نصك بحالة «تنتظر التقييم» ولن يُقيّم بناءً على طول النص أو الكلمات المفتاحية.
                  </div>
                </div>
              )}

              {currentTask.responseMode === 'single_choice' && currentTask.options && (
                <div className="space-y-2.5">
                  {currentTask.options.map((opt) => {
                    const active = selectedOptionId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedOptionId(opt.id)}
                        className={`w-full p-4 rounded-xl border text-right text-sm leading-relaxed transition-colors cursor-pointer ${
                          active
                            ? 'bg-canvas border-accent text-ink font-semibold'
                            : 'bg-canvas/40 border-line text-muted hover:border-line-strong hover:text-ink'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {currentTask.responseMode === 'two_step_revision' && (
                <div className="space-y-2.5">
                  {(!showStep2
                    ? currentTask.options ?? []
                    : currentTask.secondStep?.options ?? []
                  ).map((opt) => {
                    const active = !showStep2
                      ? step1ChoiceId === opt.id
                      : step2ChoiceId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          !showStep2 ? setStep1ChoiceId(opt.id) : setStep2ChoiceId(opt.id)
                        }
                        className={`w-full p-4 rounded-xl border text-right text-sm leading-relaxed transition-colors cursor-pointer ${
                          active
                            ? 'bg-canvas border-accent text-ink font-semibold'
                            : 'bg-canvas/40 border-line text-muted hover:border-line-strong hover:text-ink'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Optional Confidence Selector (Self-assessment ONLY — never scored) */}
              {currentTask.askConfidence &&
                (currentTask.responseMode !== 'two_step_revision' || showStep2) && (
                  <div className="p-3.5 rounded-xl bg-canvas border border-line space-y-2">
                    <div className="text-xs text-muted">
                      ما مدى ثقتك في إجابتك؟ (اختياري — تقييم ذاتي فقط ولا يُحسب في الدرجات)
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {(Object.keys(CONFIDENCE_CHOICE_LABELS) as ConfidenceChoice[]).map(
                        (choice) => (
                          <button
                            key={choice}
                            type="button"
                            onClick={() =>
                              setConfidence((prev) => (prev === choice ? undefined : choice))
                            }
                            className={`py-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                              confidence === choice
                                ? 'bg-accent text-on-accent border-accent font-bold'
                                : 'bg-surface text-muted border-line'
                            }`}
                          >
                            {CONFIDENCE_CHOICE_LABELS[choice]}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                )}

              {hasExistingAnswerForCurrent && (
                <div className="text-[11px] text-warn">
                  توجد استجابة محفوظة مسبقًا لهذه المهمة؛ المتابعة ستحفظ آخر اختيار قبل إكمال التقييم.
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-line">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handlePauseAndExit}
                  className="px-4 py-2.5 bg-canvas border border-line text-xs text-muted hover:text-ink rounded-lg cursor-pointer"
                >
                  حفظ وخروج
                </button>
                {currentTask.skippable && (
                  <button
                    type="button"
                    onClick={handleSkipCurrentTask}
                    className="px-3.5 py-2.5 text-xs text-muted hover:text-ink cursor-pointer"
                  >
                    تخطي المهمة
                  </button>
                )}
              </div>

              <button
                type="button"
                disabled={!canProceedCurrentTask || isCompleting}
                onClick={handleSubmitCurrentTask}
                className="px-6 py-3 bg-accent hover:bg-accent-hover disabled:opacity-40 text-on-accent font-extrabold text-sm rounded-xl transition-colors cursor-pointer"
              >
                {currentTask.responseMode === 'two_step_revision' && !showStep2
                  ? 'عرض المعلومة الجديدة ←'
                  : isLastTask
                  ? 'إكمال وعرض التقرير'
                  : 'متابعة ←'}
              </button>
            </div>
          </div>
        )}

        {/* STAGE 4: BASELINE REPORT */}
        {stage === 'report' && displayedReport && (
          <div className="p-6 sm:p-8 space-y-6">
            {originalSession && latestCompleted && originalSession.assessmentSessionId !== latestCompleted.assessmentSessionId && (
              <div className="flex items-center gap-2 p-2 bg-canvas border border-line rounded-xl">
                <button
                  type="button"
                  onClick={() => setReportViewMode('latest')}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                    reportViewMode === 'latest'
                      ? 'bg-accent text-on-accent'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  أحدث إعادة تقييم
                </button>
                <button
                  type="button"
                  onClick={() => setReportViewMode('original')}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                    reportViewMode === 'original'
                      ? 'bg-accent text-on-accent'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  خط الأساس الأصلي المحفوظ
                </button>
              </div>
            )}

            {displayedReport.reassessmentNotice && (
              <div className="p-3.5 rounded-xl bg-canvas border border-warn/60 text-xs text-ink leading-relaxed">
                {displayedReport.reassessmentNotice}
              </div>
            )}

            {/* Counts Summary (NO IQ score, NO % score, NO user ranking) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="p-3.5 rounded-xl bg-canvas border border-line">
                <div className="text-xl font-extrabold font-mono-num text-ok">
                  {displayedReport.completedTasksCount}
                </div>
                <div className="text-[11px] text-muted mt-0.5">مهام مغلقة مُقيَّمة</div>
              </div>
              <div className="p-3.5 rounded-xl bg-canvas border border-line">
                <div className="text-xl font-extrabold font-mono-num text-warn">
                  {displayedReport.pendingAssessmentTasksCount}
                </div>
                <div className="text-[11px] text-muted mt-0.5">مفتوحة تنتظر التقييم</div>
              </div>
              <div className="p-3.5 rounded-xl bg-canvas border border-line">
                <div className="text-xl font-extrabold font-mono-num text-muted">
                  {displayedReport.skippedTasksCount}
                </div>
                <div className="text-[11px] text-muted mt-0.5">تم تخطيها (ليست صفرًا)</div>
              </div>
              <div className="p-3.5 rounded-xl bg-canvas border border-line">
                <div className="text-xl font-extrabold font-mono-num text-accent">
                  {displayedReport.assessedIndicatorIds.length}
                </div>
                <div className="text-[11px] text-muted mt-0.5">مؤشرات ظهرت عنها أدلة</div>
              </div>
            </div>

            {/* Skill Coverage Map */}
            <div className="space-y-3">
              <div>
                <h4 className="text-base font-bold text-ink">خريطة تغطية المهارات الست</h4>
                <p className="text-xs text-muted">
                  الأرقام مثل «3 من 5» توضّح تغطية القياس (كم مؤشرًا توفرت له فرصة ملاحظة) وليست درجة إتقان أو ذكاء.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {displayedReport.skillCoverage.map((skill) => (
                  <div
                    key={skill.skillId}
                    className="p-4 rounded-xl bg-canvas border border-line space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-ink">{skill.skillName}</span>
                      <span className="text-xs font-mono-num text-accent font-bold">
                        {skill.coverageRatioLabel}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-ok">{skill.statusLabel}</div>
                    <p className="text-[11px] text-muted leading-relaxed">
                      {skill.performanceSummary}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Initial Validated Recommendations */}
            {displayedReport.recommendations.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-base font-bold text-ink">التوصيات التدريبية الأولى</h4>
                <div className="space-y-2.5">
                  {displayedReport.recommendations.map((rec) => (
                    <div
                      key={rec.id}
                      className="p-4 rounded-xl bg-canvas border border-line flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="text-[11px] font-bold text-accent">{rec.kindLabel}</div>
                        <div className="text-sm font-bold text-ink">{rec.title}</div>
                        <p className="text-xs text-muted">{rec.reason}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onOpenRecommendation(rec.targetType, rec.targetId);
                          onClose();
                        }}
                        className="px-4 py-2 bg-accent hover:bg-accent-hover text-on-accent text-xs font-bold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        فتح النشاط
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Order 08: Optional Semantic Reasoning Analysis for bl_ag_01 open-ended response */}
            {(() => {
              const targetSession =
                getLatestCompletedBaselineSession(profile) ??
                getOriginalBaselineSession(profile);
              const openResp = targetSession?.responses.find(
                (r) => r.taskId === 'bl_ag_01' && r.responseType === 'written_open' && r.writtenResponse.trim().length > 0
              );
              if (!targetSession || !openResp || openResp.responseType !== 'written_open') {
                return null;
              }
              return (
                <div className="space-y-2">
                  <h4 className="text-base font-bold text-ink">استكمال تحليل الاستجابة المفتوحة (bl_ag_01)</h4>
                  <ReasoningFeedbackPanel
                    profile={profile}
                    analysisInput={buildBaselineOpenTaskReasoningInput({
                      userId: profile.id,
                      sessionId: targetSession.assessmentSessionId,
                      responseId: openResp.responseId,
                      originalText: openResp.writtenResponse,
                      assistanceStatus: openResp.assistanceStatus,
                      isRepeatAttempt: targetSession.attemptKind === 'reassessment',
                    })}
                    onProfileUpdated={onUpdateProfile}
                    title="تحليل البدائل المفتوحة (AG-01 و AG-05) — يحفظ خط الأساس الأصلي"
                  />
                </div>
              );
            })()}

            {/* Post-completion educational explanations */}
            <div className="space-y-2.5">
              <h4 className="text-base font-bold text-ink">تفسير تعليمي بعد الإكمال</h4>
              <div className="space-y-2 max-h-60 overflow-y-auto pl-1">
                {displayedReport.taskFeedback.map((fb) => (
                  <div key={fb.taskId} className="p-3 rounded-xl bg-canvas border border-line space-y-1">
                    <div className="text-xs font-bold text-ink">{fb.taskTitle}</div>
                    <p className="text-xs text-muted leading-relaxed">{fb.explanation}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Limitations Disclaimer */}
            <div className="p-4 rounded-xl bg-canvas border border-line space-y-1.5">
              <div className="text-xs font-bold text-ink">حدود النتائج والتفسير</div>
              <ul className="space-y-1 text-[11px] text-muted list-disc list-inside leading-relaxed">
                {displayedReport.limitations.map((lim, i) => (
                  <li key={i}>{lim}</li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-line">
              <button
                type="button"
                onClick={handleStartReassessment}
                className="px-4 py-2.5 bg-canvas border border-line-strong text-xs font-bold text-ink rounded-lg cursor-pointer"
              >
                إجراء إعادة تقييم (يحفظ خط الأساس الأول)
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 bg-accent hover:bg-accent-hover text-on-accent text-sm font-extrabold rounded-xl cursor-pointer"
              >
                العودة إلى لوحة القيادة
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
