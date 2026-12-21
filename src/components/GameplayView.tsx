import React, { useEffect, useState } from 'react';
import {
  advanceLinearNode,
  buildScenarioBranchMap,
  requestAdditionalNodeInfo,
  submitNodeDecision,
} from '../engines/decisionEngine';
import {
  MICRO_GAMES_CATALOG,
  recommendCorrectiveGameForReport,
} from '../engines/microGameEngine';
import {
  COGNITIVE_SKILLS,
  generateFinalAnalysisReport,
  SKILL_ORDER,
} from '../engines/scoringEngine';
import {
  DecisionRecord,
  MicroGameType,
  Scenario,
  ScenarioSession,
  UserProfile,
} from '../types/bousalah';

import { ReasoningFeedbackPanel } from './ReasoningFeedbackPanel';
import { buildScenarioDecisionReasoningInput } from '../services/reasoningAnalysisService';

interface GameplayViewProps {
  scenario: Scenario;
  session: ScenarioSession;
  profile: UserProfile;
  onUpdateSession: (updated: ScenarioSession, isNewlyCompleted: boolean) => void;
  onUpdateProfile?: (updated: UserProfile) => void;
  onReplayScenario: () => void;
  onExitToJourney: () => void;
  onOpenAcademyLesson: (lessonId: string) => void;
  onLaunchCorrectiveGame?: (gameType: MicroGameType, reason: string) => void;
}

export const GameplayView: React.FC<GameplayViewProps> = ({
  scenario,
  session,
  profile,
  onUpdateSession,
  onUpdateProfile,
  onReplayScenario,
  onExitToJourney,
  onOpenAcademyLesson,
  onLaunchCorrectiveGame,
}) => {
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [justificationText, setJustificationText] = useState('');
  const [showContextBrief, setShowContextBrief] = useState(false);
  const [pendingFeedback, setPendingFeedback] = useState<{
    record: DecisionRecord;
    qualityLabel: string;
    nextSessionState: ScenarioSession;
  } | null>(null);
  const [activeEndTab, setActiveEndTab] = useState<'report' | 'branch_map'>('report');
  const [inspectedBranchNodeId, setInspectedBranchNodeId] = useState<string | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(
    scenario.isTimeLimited && scenario.timeLimitSeconds ? scenario.timeLimitSeconds : null
  );

  const currentNode = scenario.nodes[session.currentNodeId];

  useEffect(() => {
    setSelectedOptionId(null);
    setJustificationText('');
  }, [session.currentNodeId]);

  // Optional timer only for time-limited challenge scenarios
  useEffect(() => {
    if (
      !scenario.isTimeLimited ||
      session.status === 'completed' ||
      pendingFeedback ||
      remainingSeconds === null
    ) {
      return;
    }
    if (remainingSeconds <= 0) return;
    const timer = setInterval(() => {
      setRemainingSeconds((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [scenario.isTimeLimited, session.status, pendingFeedback, remainingSeconds]);

  if (!currentNode) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-12 text-center space-y-4">
        <p className="text-base text-muted">تعذر العثور على العقدة الحالية في السيناريو.</p>
        <button
          type="button"
          onClick={onExitToJourney}
          className="px-5 py-2.5 bg-accent text-on-accent font-bold rounded-lg cursor-pointer"
        >
          العودة لرحلة القرارات
        </button>
      </div>
    );
  }

  // Handle START / linear node progression
  const handleAdvanceLinear = () => {
    const nextSession = advanceLinearNode(scenario, session);
    onUpdateSession(nextSession, nextSession.status === 'completed');
  };

  // Handle "أحتاج إلى معلومات إضافية قبل اتخاذ القرار"
  const handleRequestAdditionalInfo = () => {
    const nextSession = requestAdditionalNodeInfo(scenario, session);
    onUpdateSession(nextSession, false);
  };

  // Handle confirming decision
  const handleConfirmDecision = () => {
    if (!selectedOptionId || !currentNode.options) return;
    const chosenOpt = currentNode.options.find((o) => o.id === selectedOptionId);
    if (!chosenOpt) return;

    const { updatedSession, decisionRecord } = submitNodeDecision(
      scenario,
      session,
      selectedOptionId,
      justificationText,
      profile
    );

    setPendingFeedback({
      record: decisionRecord,
      qualityLabel: chosenOpt.immediateFeedback.thinkingQualityLabel,
      nextSessionState: updatedSession,
    });
  };

  // Proceed from immediate feedback card to next node
  const handleProceedFromFeedback = () => {
    if (!pendingFeedback) return;
    const nextState = pendingFeedback.nextSessionState;
    setPendingFeedback(null);
    onUpdateSession(nextState, nextState.status === 'completed');
  };

  const isAdditionalInfoRevealed = Boolean(
    currentNode.additionalInfoAvailable &&
      session.acquiredInfoIds.includes(currentNode.additionalInfoAvailable.id)
  );

  // ============================================================================
  // COMPLETED SCENARIO: FINAL ANALYSIS REPORT (A-L) & INTERACTIVE BRANCH MAP
  // ============================================================================
  if (session.status === 'completed' || currentNode.type === 'ENDING') {
    const report = generateFinalAnalysisReport(scenario, session);
    const branchMap = buildScenarioBranchMap(scenario, session);
    const inspectedNode = inspectedBranchNodeId
      ? scenario.nodes[inspectedBranchNodeId]
      : currentNode;

    return (
      <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        {/* Top Report Header & View Switcher */}
        <div className="bg-surface border border-line-subtle rounded-2xl p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="text-xs text-accent font-bold">
              التقرير التحليلي النهائي · {scenario.title} · مكتسبات الخبرة:{' '}
              <span className="font-mono-num text-ok">+{report.xpEarned} XP</span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-ink">
              {report.ending.title}
            </h1>
            <p className="text-sm text-muted max-w-3xl leading-relaxed">
              {report.pathSummary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="flex items-center gap-1 p-1 bg-canvas border border-line rounded-xl">
              <button
                type="button"
                onClick={() => setActiveEndTab('report')}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  activeEndTab === 'report'
                    ? 'bg-accent text-on-accent'
                    : 'text-muted hover:text-ink'
                }`}
              >
                التحليل المعرفي الشامل
              </button>
              <button
                type="button"
                onClick={() => setActiveEndTab('branch_map')}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  activeEndTab === 'branch_map'
                    ? 'bg-accent text-on-accent'
                    : 'text-muted hover:text-ink'
                }`}
              >
                خريطة المسارات الكاملة ({branchMap.length} عقد)
              </button>
            </div>

            <button
              type="button"
              onClick={onReplayScenario}
              className="px-4 py-2.5 bg-canvas hover:bg-surface-hover text-ink border border-accent text-xs font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              إعادة اللعب بمسار مختلف
            </button>
            <button
              type="button"
              onClick={onExitToJourney}
              className="px-4 py-2.5 bg-canvas hover:bg-elevated text-muted hover:text-ink border border-line text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              العودة للمكتبة
            </button>
          </div>
        </div>

        {activeEndTab === 'report' ? (
          <div className="space-y-8">
            {/* Section 12: Separation of Decision Quality vs Outcome Quality */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-4 bg-surface border border-accent/60 rounded-2xl p-6 flex flex-col justify-between space-y-4">
                <div>
                  <div className="text-xs text-accent font-bold">
                    المقياس الأول · DECISION QUALITY
                  </div>
                  <div className="text-lg font-bold text-ink mt-1">
                    جودة عملية التفكير والقرار
                  </div>
                  <p className="text-xs text-muted mt-1">
                    تقييم منطقك وفحصك للافتراضات والبدائل بناءً على المعلومات المتاحة وقت اتخاذ القرار.
                  </p>
                </div>
                <div className="pt-3 border-t border-line flex items-baseline justify-between">
                  <span className="text-4xl font-extrabold font-mono-num text-accent">
                    {report.overallDecisionQuality}%
                  </span>
                  <span className="text-xs text-ink font-semibold">
                    {report.overallDecisionQuality >= 80
                      ? 'تفكير منهجي رصين'
                      : report.overallDecisionQuality >= 65
                      ? 'تفكير متوازن جزئيًا'
                      : 'يحتاج فحصًا أعمق للافتراضات'}
                  </span>
                </div>
              </div>

              <div className="lg:col-span-4 bg-surface border border-line-subtle rounded-2xl p-6 flex flex-col justify-between space-y-4">
                <div>
                  <div className="text-xs text-ok font-bold">
                    المقياس الثاني · OUTCOME QUALITY
                  </div>
                  <div className="text-lg font-bold text-ink mt-1">
                    جودة النتيجة المتحققة
                  </div>
                  <p className="text-xs text-muted mt-1">
                    مدى ملاءمة النتيجة النهائية للأهداف المحددة بعد تفاعل ظروف البيئة والأطراف.
                  </p>
                </div>
                <div className="pt-3 border-t border-line flex items-baseline justify-between">
                  <span className="text-4xl font-extrabold font-mono-num text-ok">
                    {report.overallOutcomeQuality}%
                  </span>
                  <span className="text-xs text-muted">
                    الفرق: {Math.abs(report.overallDecisionQuality - report.overallOutcomeQuality)} نقاط
                  </span>
                </div>
              </div>

              <div className="lg:col-span-4 bg-surface border border-line-subtle rounded-2xl p-6 flex flex-col justify-between space-y-3">
                <div className="text-xs font-bold text-warn">
                  تفسير العلاقة بين القرار والنتيجة في مسارك:
                </div>
                <p className="text-sm text-ink leading-relaxed">
                  {report.ending.decisionVsOutcomeExplanation}
                </p>
                <div className="pt-2 border-t border-line text-xs text-muted">
                  الأثر طويل الأمد: {report.ending.longTermImpact}
                </div>
              </div>
            </div>

            {/* Section D: Six Core Skills Breakdown */}
            <div className="bg-surface border border-line-subtle rounded-2xl p-7 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h2 className="text-xl font-bold text-ink">
                  تقييم المهارات المعرفية الست في هذا السيناريو
                </h2>
                <span className="text-xs text-muted">
                  الأوزان المعيارية: التحليل 20% · النقدي 20% · الاستشراف 20% · البدائل 15% · الأطراف 15% · المرونة 10%
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {SKILL_ORDER.map((skillId) => {
                  const def = COGNITIVE_SKILLS[skillId];
                  const val = report.skillBreakdown[skillId];
                  return (
                    <div
                      key={skillId}
                      className="bg-canvas border border-line rounded-xl p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-ink">
                          {def.name}
                        </span>
                        <span
                          className={`text-sm font-bold ${
                            val !== null ? 'font-mono-num text-accent' : 'text-muted'
                          }`}
                        >
                          {val !== null ? `${val}%` : 'غير مقاس'}
                        </span>
                      </div>
                      <div className="w-full h-2 bg-surface rounded-full overflow-hidden">
                        <div
                          className={`h-full ${
                            val === null
                              ? 'bg-line'
                              : val >= 80
                              ? 'bg-ok'
                              : val >= 65
                              ? 'bg-accent'
                              : 'bg-warn'
                          }`}
                          style={{ width: `${val !== null ? val : 0}%` }}
                        />
                      </div>
                      <div className="text-xs text-muted pt-1">
                        الوزن النسبي: <span className="font-mono-num">{def.weight * 100}%</span> · {def.subIndicators[0]}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Sections B & C: Decisions Taken & Per-Decision Evaluation */}
            <div className="bg-surface border border-line-subtle rounded-2xl p-7 space-y-5">
              <h2 className="text-xl font-bold text-ink">
                سجل قراراتك المتتابعة وتحليل كل خطوة
              </h2>
              <div className="space-y-4">
                {report.decisions.map((dec, i) => (
                  <div
                    key={i}
                    className="bg-canvas border border-line rounded-xl p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-elevated pb-3">
                      <div className="text-sm font-bold text-accent">
                        القرار 0{i + 1} · {dec.stageTitle}
                      </div>
                      <div className="text-xs text-muted">
                        جودة القرار:{' '}
                        <span className="font-mono-num text-ink font-bold">
                          {dec.decisionQuality}%
                        </span>{' '}
                        · فلسفة الخيار: {dec.optionPhilosophy}
                      </div>
                    </div>

                    <div className="text-base font-bold text-ink">
                      «{dec.optionLabel}»
                    </div>

                    {dec.justificationText && (
                      <div className="bg-surface border border-line-subtle rounded-lg p-3 text-xs space-y-1">
                        <div className="text-accent font-bold">تبريرك المكتوب:</div>
                        <div className="text-ink">"{dec.justificationText}"</div>
                        {dec.justificationBonus && (
                          <div className="text-ok pt-1">
                            {dec.justificationBonus.feedback}
                          </div>
                        )}
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-1">
                      <div className="text-ok">
                        <span className="font-bold">نقطة القوة: </span>
                        <span className="text-ink">{dec.immediateStrength}</span>
                      </div>
                      <div className="text-warn">
                        <span className="font-bold">زاوية المراجعة: </span>
                        <span className="text-ink">{dec.immediateImprovement}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sections E, F, G, H: Strengths, Weaknesses, Unexamined Assumptions, Unanticipated Consequences */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-surface border border-line-subtle rounded-2xl p-6 space-y-3">
                <h3 className="text-base font-bold text-ok">
                  نقاط القوة المرصودة بالأدلة
                </h3>
                <ul className="space-y-2 text-sm text-ink list-disc list-inside">
                  {report.strengths.map((s, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {s}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-surface border border-line-subtle rounded-2xl p-6 space-y-3">
                <h3 className="text-base font-bold text-warn">
                  نقاط التحسين والزوايا الغائبة
                </h3>
                <ul className="space-y-2 text-sm text-ink list-disc list-inside">
                  {report.weaknesses.map((w, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {w}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-surface border border-line-subtle rounded-2xl p-6 space-y-3">
                <h3 className="text-base font-bold text-accent">
                  الافتراضات الخفية في هذا الموقف
                </h3>
                <ul className="space-y-2 text-sm text-muted list-disc list-inside">
                  {report.unexaminedAssumptions.map((a, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {a}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-surface border border-line-subtle rounded-2xl p-6 space-y-3">
                <h3 className="text-base font-bold text-ink">
                  ردود أفعال الأطراف والعواقب غير المباشرة
                </h3>
                <div className="space-y-2 text-sm">
                  {report.ending.stakeholderReactions.map((sr, idx) => (
                    <div key={idx} className="text-xs text-muted">
                      <span className="text-ink font-bold">{sr.stakeholder}: </span>
                      {sr.reaction}
                    </div>
                  ))}
                  {report.unanticipatedConsequences.map((uc, idx) => (
                    <div key={idx} className="text-xs text-warn pt-1">
                      ملاحظة أثر: {uc}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sections I & J: Unchosen Alternatives & Suggested Alternative Path */}
            <div className="bg-surface border border-line-subtle rounded-2xl p-7 space-y-5">
              <div className="space-y-2">
                <div className="text-xs font-bold text-accent">
                  المسار البديل المقترح والبدائل التي لم تخترها
                </div>
                <h3 className="text-lg font-bold text-ink">
                  {report.suggestedAlternativePath.title}
                </h3>
                <p className="text-sm text-muted leading-relaxed">
                  {report.suggestedAlternativePath.explanation}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                {report.unchosenAlternatives.slice(0, 4).map((alt, idx) => (
                  <div
                    key={idx}
                    className="bg-canvas border border-line rounded-xl p-4 space-y-1.5"
                  >
                    <div className="text-xs text-muted">
                      بديل لم تختره في «{alt.nodeStage}» · {alt.philosophy}
                    </div>
                    <div className="text-sm font-bold text-ink">
                      {alt.optionLabel}
                    </div>
                    <div className="text-xs text-ok">
                      الأثر المحتمل: {alt.whatWouldHaveHappened}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sections K & L: Core Lesson & Short Practical Exercise */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-6 bg-surface border border-accent/50 rounded-2xl p-6 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="text-xs font-bold text-accent">الدرس المعرفي الأساسي</div>
                  <p className="text-base font-bold text-ink leading-relaxed">
                    «{report.coreLesson}»
                  </p>
                </div>

                {scenario.relatedAcademyLessonIds.length > 0 && (
                  <div className="pt-3 border-t border-line flex items-center justify-between">
                    <span className="text-xs text-muted">
                      مفهوم مرتبط في أكاديمية بوصلة:
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenAcademyLesson(scenario.relatedAcademyLessonIds[0])
                      }
                      className="text-xs font-bold text-accent hover:underline cursor-pointer"
                    >
                      قراءة المفهوم في 45 ثانية ←
                    </button>
                  </div>
                )}
              </div>

              <div className="lg:col-span-6 bg-surface border border-line-subtle rounded-2xl p-6 space-y-3">
                <div className="text-xs font-bold text-ok">
                  تمرين تطبيقي قصير لترسيخ المهارة في حياتك:
                </div>
                <div className="text-sm font-bold text-ink">
                  {report.practicalExercise.question}
                </div>
                <ul className="space-y-1.5 text-xs text-muted list-disc list-inside">
                  {report.practicalExercise.reflectionPrompts.map((p, idx) => (
                    <li key={idx}>{p}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Post-Ending Corrective Cognitive Micro-Game Card */}
            {onLaunchCorrectiveGame && (() => {
              const rec = recommendCorrectiveGameForReport(report, profile);
              const meta = MICRO_GAMES_CATALOG[rec.gameType];
              return (
                <div className="bg-surface border-2 border-accent rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  <div className="space-y-1.5">
                    <div className="text-xs font-bold text-accent">
                      التمرين الإدراكي العلاجي المخصص بعد النتيجة · CORRECTIVE MICRO-GAME ({meta.durationSeconds}s)
                    </div>
                    <h3 className="text-lg font-extrabold text-ink">
                      {meta.title} (+30 XP)
                    </h3>
                    <p className="text-xs text-muted max-w-3xl leading-relaxed">
                      {rec.reason}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onLaunchCorrectiveGame(rec.gameType, rec.reason)}
                    className="px-6 py-3 rounded-xl bg-accent hover:bg-accent-hover text-on-accent text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    بدء التمرين العلاجي السريع الآن
                  </button>
                </div>
              );
            })()}
          </div>
        ) : (
          /* Interactive Branch Map View (Showing Chosen Path + All Unchosen Branches) */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 bg-surface border border-line-subtle rounded-2xl p-6 space-y-5">
              <div>
                <h2 className="text-xl font-bold text-ink">
                  خريطة شجرة القرار الكاملة (Branch Map)
                </h2>
                <p className="text-xs text-muted mt-1">
                  العقد المميزة باللون الذهبي هي المسار الذي سلكته؛ انقر على أي عقدة (بما فيها المسارات والنهايات التي لم تخترها) لاستكشاف منطقها وعواقبها.
                </p>
              </div>

              <div className="space-y-4">
                {branchMap.map((bNode) => {
                  const isSelected =
                    (inspectedBranchNodeId || currentNode.id) === bNode.id;
                  return (
                    <div
                      key={bNode.id}
                      onClick={() => setInspectedBranchNodeId(bNode.id)}
                      className={`p-4 rounded-xl border transition-all cursor-pointer space-y-2.5 ${
                        bNode.wasVisited
                          ? 'bg-canvas border-accent'
                          : 'bg-canvas/40 border-line hover:border-line-hover'
                      } ${isSelected ? 'ring-1 ring-accent' : ''}`}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono-num text-muted">
                          المستوى {bNode.depth} · {bNode.type}
                        </span>
                        <span
                          className={
                            bNode.wasVisited
                              ? 'text-accent font-bold'
                              : 'text-muted'
                          }
                        >
                          {bNode.isCurrentEnding
                            ? 'نهاية مسارك المختار ★'
                            : bNode.wasVisited
                            ? 'عقدة ضمن مسارك ✓'
                            : 'فرع بديل لم تسلكه'}
                        </span>
                      </div>

                      <div className="text-sm font-bold text-ink">
                        {bNode.stageTitle}
                      </div>

                      {bNode.outgoingEdges.length > 0 && (
                        <div className="space-y-1.5 pt-2 border-t border-elevated">
                          {bNode.outgoingEdges.map((edge, idx) => (
                            <div
                              key={idx}
                              className={`text-xs flex items-center justify-between px-2.5 py-1.5 rounded ${
                                edge.wasChosen
                                  ? 'bg-accent/20 text-ink font-semibold'
                                  : 'text-muted'
                              }`}
                            >
                              <span>
                                ← {edge.optionLabel}{' '}
                                {edge.wasChosen ? '(اختيارك)' : ''}
                              </span>
                              {edge.decisionQuality !== undefined && (
                                <span className="font-mono-num text-accent">
                                  جودة التفكير: {edge.decisionQuality}%
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Inspector Panel for Any Node in the Tree */}
            <div className="lg:col-span-4 bg-surface border border-line-subtle rounded-2xl p-6 space-y-4 sticky top-24">
              <div className="text-xs font-bold text-accent">
                فاحص العقدة والفروع البديلة
              </div>
              <h3 className="text-lg font-bold text-ink">
                {inspectedNode.stageTitle}
              </h3>
              <p className="text-sm text-muted leading-relaxed">
                {inspectedNode.narrative}
              </p>

              {inspectedNode.newInformation && (
                <div className="bg-canvas border border-line rounded-xl p-3.5 space-y-1">
                  <div className="text-xs font-bold text-warn">
                    {inspectedNode.newInformation.title}
                  </div>
                  <p className="text-xs text-ink">
                    {inspectedNode.newInformation.detail}
                  </p>
                </div>
              )}

              {inspectedNode.endingData && (
                <div className="bg-canvas border border-line rounded-xl p-4 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-muted">جودة القرار في هذه النهاية:</span>
                    <span className="font-mono-num font-bold text-accent">
                      {inspectedNode.endingData.decisionQuality}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted">جودة النتيجة:</span>
                    <span className="font-mono-num font-bold text-ok">
                      {inspectedNode.endingData.outcomeQuality}%
                    </span>
                  </div>
                  <p className="text-ink pt-2 border-t border-elevated">
                    {inspectedNode.endingData.decisionVsOutcomeExplanation}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ============================================================================
  // ACTIVE GAMEPLAY SCREEN (CLEAN, FOCUSED, PROGRESSIVE DISCLOSURE)
  // ============================================================================
  const stepIndex = session.visitedNodeIds.length;

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">
      {/* Top Scenario Progress Bar */}
      <div className="bg-surface border border-line-subtle rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-0.5">
          <div className="text-xs text-muted">
            {scenario.decisionType} · المرحلة{' '}
            <span className="font-mono-num text-accent font-bold">0{stepIndex}</span>
          </div>
          <h1 className="text-xl font-extrabold text-ink">{scenario.title}</h1>
        </div>

        <div className="flex items-center gap-3">
          {scenario.isTimeLimited && remainingSeconds !== null && (
            <div className="px-3 py-1.5 bg-canvas border border-warn rounded-lg text-xs text-warn font-bold">
              الوقت المتبقي:{' '}
              <span className="font-mono-num">
                {Math.floor(remainingSeconds / 60)}:
                {String(remainingSeconds % 60).padStart(2, '0')}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowContextBrief((prev) => !prev)}
            className="px-3.5 py-2 bg-canvas hover:bg-surface-hover text-ink border border-line-strong text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            {showContextBrief ? 'إخفاء معطيات الحالة' : 'معطيات وأطراف الحالة'}
          </button>

          <button
            type="button"
            onClick={onExitToJourney}
            className="px-3 py-2 text-xs text-muted hover:text-ink cursor-pointer"
          >
            حفظ وخروج
          </button>
        </div>
      </div>

      {/* Collapsible Context Drawer (Known Facts, Stakeholders, Conflicting Goals) */}
      {showContextBrief && (
        <div className="bg-surface border border-accent/50 rounded-2xl p-6 grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
          <div className="space-y-2">
            <div className="font-bold text-ok">الحقائق المعروفة:</div>
            <ul className="space-y-1.5 text-ink list-disc list-inside">
              {scenario.knownFacts.map((f, i) => (
                <li key={i}>{f}</li>
              ))}
            </ul>
          </div>
          <div className="space-y-2">
            <div className="font-bold text-accent">الأطراف ومصالحهم:</div>
            <div className="space-y-2">
              {scenario.stakeholders.map((st, i) => (
                <div key={i} className="bg-canvas p-2.5 rounded-lg border border-line">
                  <span className="font-bold text-ink">{st.name}: </span>
                  <span className="text-muted">{st.declaredPosition}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Immediate Decision Feedback Card Overlay (Section 10) */}
      {pendingFeedback ? (
        <div className="bg-surface border-2 border-accent rounded-2xl p-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
            <div>
              <div className="text-xs text-accent font-bold">
                بطاقة التقييم الفوري للقرار
              </div>
              <h2 className="text-xl font-extrabold text-ink mt-1">
                مؤشر جودة التفكير: {pendingFeedback.qualityLabel} (
                <span className="font-mono-num text-accent">
                  {pendingFeedback.record.decisionQuality}%
                </span>
                )
              </h2>
            </div>
            <div className="text-xs text-muted">
              فلسفة اختيارك: {pendingFeedback.record.optionPhilosophy}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-canvas border border-ok/40 rounded-xl p-4 space-y-1.5">
              <div className="text-xs font-bold text-ok">نقطة قوة في قرارك:</div>
              <p className="text-sm text-ink leading-relaxed">
                {pendingFeedback.record.immediateStrength}
              </p>
            </div>

            <div className="bg-canvas border border-warn/40 rounded-xl p-4 space-y-1.5">
              <div className="text-xs font-bold text-warn">زاوية للمراجعة والتحسين:</div>
              <p className="text-sm text-ink leading-relaxed">
                {pendingFeedback.record.immediateImprovement}
              </p>
            </div>
          </div>

          {pendingFeedback.record.justificationText && (
            <ReasoningFeedbackPanel
              profile={profile}
              analysisInput={buildScenarioDecisionReasoningInput({
                userId: profile.id,
                sessionId: session.id,
                scenario,
                node: currentNode,
                decisionId: pendingFeedback.record.decisionId ?? `dec_${currentNode.id}_${session.decisions.length + 1}`,
                chosenOptionId: pendingFeedback.record.optionId,
                requestedAdditionalInfo: pendingFeedback.record.requestedAdditionalInfo,
                originalText: pendingFeedback.record.justificationText,
              })}
              onProfileUpdated={onUpdateProfile}
              title="تحليل التبرير الكتابي (اختياري — لا يعطل المتابعة)"
              compact
            />
          )}

          {pendingFeedback.record.justificationBonus && (
            <div className="bg-canvas border border-line rounded-xl p-3 text-[11px] text-muted">
              ملاحظة قديمة غير معرفية (لا تُحتسب ضمن أدلة محرك التقييم الجديد): {pendingFeedback.record.justificationBonus.feedback}
            </div>
          )}

          <div className="flex items-center justify-end pt-2">
            <button
              type="button"
              onClick={handleProceedFromFeedback}
              className="px-7 py-3 bg-accent hover:bg-accent-hover text-on-accent font-bold text-sm rounded-lg transition-colors cursor-pointer"
            >
              متابعة لتطورات الموقف ←
            </button>
          </div>
        </div>
      ) : (
        /* Main Node Narrative & Decision Options */
        <div className="bg-surface border border-line-subtle rounded-2xl p-7 space-y-6">
          <div className="space-y-3">
            <div className="text-xs font-bold text-accent">
              {currentNode.stageTitle}
            </div>
            <p className="text-base lg:text-lg text-ink leading-relaxed">
              {currentNode.narrative}
            </p>
          </div>

          {/* Surprise New Information Banner (if node is CHALLENGE / INFORMATION) */}
          {currentNode.newInformation && (
            <div className="bg-canvas border border-warn rounded-xl p-5 space-y-1.5">
              <div className="text-xs font-bold text-warn">
                تطور جديد ومعلومة مكتسبة · {currentNode.newInformation.title}
              </div>
              <p className="text-sm text-ink leading-relaxed">
                {currentNode.newInformation.detail}
              </p>
            </div>
          )}

          {/* Special Option: "أحتاج إلى معلومات إضافية قبل اتخاذ القرار" */}
          {currentNode.additionalInfoAvailable && (
            <div className="space-y-3">
              {!isAdditionalInfoRevealed ? (
                <button
                  type="button"
                  onClick={handleRequestAdditionalInfo}
                  className="w-full p-4 bg-canvas hover:bg-elevated border border-dashed border-accent rounded-xl text-right transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer"
                >
                  <div>
                    <div className="text-xs font-bold text-accent">
                      خيار استقصاء المعطيات الناقصة قبل الحسم:
                    </div>
                    <div className="text-sm font-semibold text-ink mt-0.5">
                      {currentNode.additionalInfoAvailable.buttonLabel}
                    </div>
                  </div>
                  <span className="text-xs text-muted shrink-0">
                    اضغط للكشف والتحقق ←
                  </span>
                </button>
              ) : (
                <div className="bg-canvas border border-ok rounded-xl p-5 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-ok">
                      معلومة إضافية تم التحقق منها قبل القرار ✓
                    </span>
                    <span className="text-muted">
                      {currentNode.additionalInfoAvailable.costNote}
                    </span>
                  </div>
                  <p className="text-sm text-ink leading-relaxed">
                    {currentNode.additionalInfoAvailable.revealedText}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Non-Choice Node Progression (e.g., START node) */}
          {(!currentNode.options || currentNode.options.length === 0) &&
            currentNode.nextNodeId && (
              <div className="pt-4 border-t border-line flex items-center justify-between">
                <span className="text-xs text-muted">
                  اقرأ معطيات الموقف بعناية ثم انتقل إلى مرحلة اتخاذ القرار الأول.
                </span>
                <button
                  type="button"
                  onClick={handleAdvanceLinear}
                  className="px-7 py-3 bg-accent hover:bg-accent-hover text-on-accent font-bold text-sm rounded-lg transition-colors cursor-pointer"
                >
                  الانتقال إلى خيارات القرار ←
                </button>
              </div>
            )}

          {/* Decision Options List */}
          {currentNode.options && currentNode.options.length > 0 && (
            <div className="space-y-5 pt-2 border-t border-line">
              {currentNode.promptQuestion && (
                <h2 className="text-base font-bold text-ink">
                  {currentNode.promptQuestion}
                </h2>
              )}

              <div className="space-y-3">
                {currentNode.options.map((opt, idx) => {
                  const isSelected = selectedOptionId === opt.id;
                  const letter = ['A', 'B', 'C', 'D'][idx] || String(idx + 1);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedOptionId(opt.id)}
                      className={`w-full p-4 rounded-xl border text-right transition-all cursor-pointer space-y-1.5 ${
                        isSelected
                          ? 'bg-canvas border-accent ring-1 ring-accent'
                          : 'bg-canvas/60 border-line hover:border-line-hover'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs text-muted">
                        <span>
                          الخيار <span className="font-mono-num font-bold text-accent">{letter}</span> · فلسفة القرار: {opt.philosophy}
                        </span>
                        {isSelected && (
                          <span className="text-accent font-bold">محدد ✓</span>
                        )}
                      </div>
                      <div className="text-sm lg:text-base font-bold text-ink leading-snug">
                        {opt.label}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Optional Short Justification Input */}
              {currentNode.allowJustification && selectedOptionId && (
                <div className="bg-canvas border border-line rounded-xl p-4 space-y-2">
                  <label className="block text-xs font-bold text-accent">
                    مساحة تبرير القرار (اختياري — يعزز دقة تحليل تفكيرك):
                  </label>
                  <textarea
                    rows={2}
                    value={justificationText}
                    onChange={(e) => setJustificationText(e.target.value)}
                    placeholder={
                      currentNode.justificationHint ||
                      'اكتب في سطر واحد لماذا اخترت هذا البديل وما النتيجة التي تتوقعها...'
                    }
                    className="w-full px-3.5 py-2 bg-surface border border-line-strong rounded-lg text-sm text-ink focus:outline-none focus:border-accent"
                  />
                </div>
              )}

              {/* Confirm Decision Button */}
              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-muted">
                  {selectedOptionId
                    ? 'اضغط على «تثبيت القرار» لعرض التقييم الفوري ومتابعة المسار.'
                    : 'اختر أحد البدائل أعلاه للمتابعة.'}
                </span>
                <button
                  type="button"
                  disabled={!selectedOptionId}
                  onClick={handleConfirmDecision}
                  className={`px-7 py-3 font-bold text-sm rounded-lg transition-colors whitespace-nowrap ${
                    selectedOptionId
                      ? 'bg-accent hover:bg-accent-hover text-on-accent cursor-pointer'
                      : 'bg-line text-muted/50 cursor-not-allowed'
                  }`}
                >
                  تثبيت القرار
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
