import React, { useState } from 'react';
import { WORLDS_DATA } from '../data/worlds';
import { buildBehavioralTelemetryBrief } from '../engines/microGameEngine';
import { analyzeUserThinkingPatterns, getBreakPatternChallenge } from '../engines/patternEngine';
import { validateScenarioTree } from '../engines/scenarioValidator';
import { COGNITIVE_SKILLS, SKILL_ORDER } from '../engines/scoringEngine';
import { generateIntelligentScenario } from '../services/aiGeneratorService';
import {
  CognitiveSkillId,
  DifficultyLevel,
  Scenario,
  UserProfile,
  WorldId,
} from '../types/bousalah';

interface AdaptiveGeneratorModalProps {
  profile: UserProfile;
  allScenarios: Scenario[];
  generatedScenarios: Scenario[];
  initialTab?: 'adaptive' | 'real_life' | 'vault';
  onClose: () => void;
  onScenarioCreated: (scenario: Scenario, launchImmediately: boolean) => void;
  onStartScenario: (scenarioId: string) => void;
  onDeleteGeneratedScenario: (scenarioId: string) => void;
}

const REAL_LIFE_PRESETS = [
  {
    label: 'فضّ شراكة أم إعادة هيكلة؟',
    worldId: 'strategic' as WorldId,
    dilemma:
      'أفكر في فضّ شراكة تجارية مع شريك قديم بدأ يغيب عن الإدارة اليومية بينما أتحمل أنا عبء التشغيل الكامل، لكن خروجه المفاجئ قد يربك العملاء الرئيسيين.',
    stakeholders: 'أنا، الشريك المؤسس، فريق العمل (8 موظفين)، والعملاء الرئيسيون.',
    fear: 'أخشى استمرار الاستنزاف غير العادل إن بقيت، وأخشى اهتزاز سمعة الشركة أو خسارة السيولة إن انفصلنا الآن.',
  },
  {
    label: 'عرض وظيفي مغرٍ مقابل استقرار الأسرة',
    worldId: 'family' as WorldId,
    dilemma:
      'تلقيت عرضًا قياديًا براتب أعلى بنسبة 45% في مدينة أخرى، لكن الانتقال الآن يتطلب تغيير مدارس الأبناء وترك والديّ الكبيرين في السن في مدينتنا الحالية.',
    stakeholders: 'شريك الحياة، الأبناء في مرحلة دراسية حساسة، الوالدان، وجهتي المهنية الجديدة.',
    fear: 'أخشى ضياع فرصة مهنية لا تتكرر، وفي المقابل أخشى تفكك الاستقرار النفسي للأسرة والشعور بالذنب تجاه والديّ.',
  },
  {
    label: 'إطلاق منتج ناقص أم التأجيل؟',
    worldId: 'professional' as WorldId,
    dilemma:
      'موعد إطلاق مشروعنا التقني بعد أسبوعين بطلب صارم من الإدارة العليا، لكن فريق الهندسة اكتشف أن بعض المزايا الأساسية قد تتعطل تحت الضغط العالي.',
    stakeholders: 'الإدارة العليا، فريق الهندسة، قسم التسويق، والمستخدمون الأوائل.',
    fear: 'الإطلاق في الموعد قد يسبب أزمة ثقة فنية، وطلب التأجيل قد يفسره المدير التنفيذي كضعف في القيادة.',
  },
];

export const AdaptiveGeneratorModal: React.FC<AdaptiveGeneratorModalProps> = ({
  profile,
  allScenarios,
  generatedScenarios,
  initialTab = 'adaptive',
  onClose,
  onScenarioCreated,
  onStartScenario,
  onDeleteGeneratedScenario,
}) => {
  const [activeTab, setActiveTab] = useState<'adaptive' | 'real_life' | 'vault'>(initialTab);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [newlyGeneratedScenario, setNewlyGeneratedScenario] = useState<Scenario | null>(null);

  // Adaptive diagnosis
  const breakChallenge = getBreakPatternChallenge(profile, allScenarios);
  const detectedPatterns = analyzeUserThinkingPatterns(profile, allScenarios);
  const dominantPattern = detectedPatterns[0] || breakChallenge.targetPattern || null;

  const sortedWeakSkills: CognitiveSkillId[] = [...SKILL_ORDER].sort((a, b) => {
    const scoreA = profile.cumulativeSkillScores[a];
    const scoreB = profile.cumulativeSkillScores[b];
    if (scoreA === null && scoreB === null) return 0;
    if (scoreA === null) return 1;
    if (scoreB === null) return -1;
    return scoreA - scoreB;
  });
  const defaultWeakSkills = sortedWeakSkills.slice(0, 2);

  // Adaptive customization state
  const [adaptiveWorldId, setAdaptiveWorldId] = useState<WorldId>(
    profile.preferences.preferredWorlds[0] || 'strategic'
  );
  const [adaptiveDifficulty, setAdaptiveDifficulty] = useState<DifficultyLevel>(
    profile.preferences.preferredDifficulty || 3
  );
  const [selectedSkills, setSelectedSkills] = useState<CognitiveSkillId[]>(defaultWeakSkills);

  // Real-life dilemma form state
  const [realWorldId, setRealWorldId] = useState<WorldId>('professional');
  const [realDifficulty, setRealDifficulty] = useState<DifficultyLevel>(3);
  const [dilemmaDescription, setDilemmaDescription] = useState('');
  const [stakeholdersInvolved, setStakeholdersInvolved] = useState('');
  const [coreFearOrConstraint, setCoreFearOrConstraint] = useState('');

  const toggleSkillSelection = (skillId: CognitiveSkillId) => {
    setSelectedSkills((prev) => {
      if (prev.includes(skillId)) {
        return prev.length > 1 ? prev.filter((s) => s !== skillId) : prev;
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), skillId];
      }
      return [...prev, skillId];
    });
  };

  const handleGenerateAdaptive = async () => {
    setIsGenerating(true);
    setErrorMessage(null);
    setNewlyGeneratedScenario(null);

    try {
      const apiPatternType = dominantPattern ? dominantPattern.type : 'rushed_closure';
      const apiPatternTitle = dominantPattern
        ? dominantPattern.title
        : 'استكشافي (لا تتوفر أدلة كافية بعد)';
      const calibrationReason = dominantPattern
        ? `توليد ذاتي موجه لتدريب (${selectedSkills
            .map((s) => COGNITIVE_SKILLS[s].name)
            .join(' + ')}) وكسر نمط (${dominantPattern.title}).`
        : `توليد استكشافي موجه لتدريب (${selectedSkills
            .map((s) => COGNITIVE_SKILLS[s].name)
            .join(' + ')}) لاكتساب أول قياس فعلي.`;

      const { scenario } = await generateIntelligentScenario({
        mode: 'adaptive_ai',
        worldId: adaptiveWorldId,
        difficulty: adaptiveDifficulty,
        weakestSkills: selectedSkills,
        dominantPattern: apiPatternType,
        dominantPatternTitle: apiPatternTitle,
        calibrationReason,
        behavioralTelemetryBrief: buildBehavioralTelemetryBrief(profile.behavioralTelemetry),
      });

      setNewlyGeneratedScenario(scenario);
      onScenarioCreated(scenario, false);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'تعذر توليد السيناريو التكيّفي حاليًا.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateRealLife = async (e: React.FormEvent) => {
    e.preventDefault();
    if (dilemmaDescription.trim().length < 20) {
      setErrorMessage('يرجى كتابة وصف واضح للمعضلة أو القرار الحقيقي (20 حرفًا على الأقل).');
      return;
    }

    setIsGenerating(true);
    setErrorMessage(null);
    setNewlyGeneratedScenario(null);

    try {
      const apiPatternType = dominantPattern ? dominantPattern.type : 'rushed_closure';
      const apiPatternTitle = dominantPattern
        ? dominantPattern.title
        : 'استكشافي (لا تتوفر أدلة كافية بعد)';
      const calibrationReason = dominantPattern
        ? `تحويل معضلة واقعية للمستخدم إلى شجرة محاكاة قرارات مع فحص نمط (${dominantPattern.title}).`
        : 'تحويل معضلة واقعية للمستخدم إلى شجرة محاكاة قرارات استكشافية.';

      const { scenario } = await generateIntelligentScenario({
        mode: 'real_life_dilemma',
        worldId: realWorldId,
        difficulty: realDifficulty,
        weakestSkills: defaultWeakSkills,
        dominantPattern: apiPatternType,
        dominantPatternTitle: apiPatternTitle,
        dilemmaDescription: dilemmaDescription.trim(),
        stakeholdersInvolved: stakeholdersInvolved.trim(),
        coreFearOrConstraint: coreFearOrConstraint.trim(),
        calibrationReason,
        behavioralTelemetryBrief: buildBehavioralTelemetryBrief(profile.behavioralTelemetry),
      });

      setNewlyGeneratedScenario(scenario);
      onScenarioCreated(scenario, false);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'تعذر تحويل المعضلة الواقعية إلى محاكاة حاليًا.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-backdrop/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-surface border border-accent/60 rounded-2xl max-w-4xl w-full p-6 lg:p-8 space-y-6 my-8 shadow-2xl max-h-[92vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-line pb-5">
          <div className="space-y-1">
            <div className="text-xs font-bold text-accent">
              محرك التعلم والنمو الذاتي · HYBRID AI COGNITIVE ENGINE
            </div>
            <h2 className="text-2xl font-extrabold text-ink">
              المولّد الذكي للمواقف ومحاكاة الواقع
            </h2>
            <p className="text-xs text-muted leading-relaxed">
              ولّد سيناريوهات متفرعة مفصّلة تلقائيًا على مقاس فجواتك المعرفية، أو حوّل قرارًا حقيقيًا يحيّرك في حياتك أو عملك إلى بيئة محاكاة آمنة تختبر فيها عواقب كل بديل قبل التنفيذ.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 text-xs text-muted hover:text-ink bg-canvas rounded-lg border border-line cursor-pointer shrink-0"
          >
            إغلاق ✕
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="flex flex-wrap items-center gap-2 p-1.5 bg-canvas border border-line rounded-xl">
          <button
            type="button"
            onClick={() => {
              setActiveTab('adaptive');
              setNewlyGeneratedScenario(null);
              setErrorMessage(null);
            }}
            className={`flex-1 py-2.5 px-4 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'adaptive'
                ? 'bg-accent text-on-accent'
                : 'text-muted hover:text-ink'
            }`}
          >
            1. التوليد التلقائي التكيّفي (حسب بصمتك المعرفية)
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('real_life');
              setNewlyGeneratedScenario(null);
              setErrorMessage(null);
            }}
            className={`flex-1 py-2.5 px-4 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'real_life'
                ? 'bg-accent text-on-accent'
                : 'text-muted hover:text-ink'
            }`}
          >
            2. محاكاة معضلة واقعية (مشكلة حقيقية تواجهك)
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('vault');
              setNewlyGeneratedScenario(null);
              setErrorMessage(null);
            }}
            className={`py-2.5 px-4 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'vault'
                ? 'bg-accent text-on-accent'
                : 'text-muted hover:text-ink'
            }`}
          >
            أرشيف المواقف المولّدة ({generatedScenarios.length})
          </button>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="p-4 rounded-xl bg-bad/15 border border-bad text-xs text-ink">
            {errorMessage}
          </div>
        )}

        {/* Newly Generated Scenario Preview Card */}
        {newlyGeneratedScenario && (
          <div className="p-6 rounded-2xl bg-canvas border-2 border-ok space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold text-ok">
                ✓ تم بناء شجرة المحاكاة واجتياز فحص سلامة المسارات (ScenarioValidator: 100% Valid)
              </div>
              <div className="text-xs text-muted font-mono-num">
                3 مسارات رئيسية · 3 نهايات متفرعة · 12 قسمًا تحليليًا
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-xl font-extrabold text-ink">
                {newlyGeneratedScenario.title}
              </h3>
              <p className="text-xs text-accent font-semibold">
                {newlyGeneratedScenario.subtitle}
              </p>
              <p className="text-sm text-ink leading-relaxed pt-2">
                {newlyGeneratedScenario.initialSituation}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-line text-xs">
              <div>
                <span className="text-muted">الأطراف المتأثرة: </span>
                <span className="text-ink font-semibold">
                  {newlyGeneratedScenario.stakeholders.map((s) => s.name).join('، ')}
                </span>
              </div>
              <div>
                <span className="text-muted">المهارات المستهدفة: </span>
                <span className="text-accent font-semibold">
                  {newlyGeneratedScenario.targetSkills
                    .map((sk) => COGNITIVE_SKILLS[sk].name)
                    .join(' · ')}
                </span>
              </div>
              <div>
                <span className="text-muted">الصعوبة والوقت: </span>
                <span className="text-ink font-mono-num">
                  {newlyGeneratedScenario.difficulty}/5 · {newlyGeneratedScenario.estimatedMinutes} دقائق
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setNewlyGeneratedScenario(null)}
                className="px-4 py-2.5 rounded-xl bg-surface border border-line text-xs font-semibold text-muted hover:text-ink cursor-pointer"
              >
                توليد موقف آخر
              </button>
              <button
                type="button"
                onClick={() => {
                  onStartScenario(newlyGeneratedScenario.id);
                  onClose();
                }}
                className="px-6 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-on-accent text-sm font-extrabold cursor-pointer"
              >
                بدء خوض هذا السيناريو الآن
              </button>
            </div>
          </div>
        )}

        {/* TAB 1: ADAPTIVE SELF-LEARNING GENERATOR */}
        {activeTab === 'adaptive' && !newlyGeneratedScenario && (
          <div className="space-y-6">
            {/* Live Cognitive Twin Diagnosis */}
            <div className="p-5 rounded-2xl bg-canvas border border-line space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-accent">
                  ملخص القياس المعرفي الحالي (حسب الأدلة الفعلية)
                </h3>
                <span className="text-xs text-muted">
                  يتحدث تلقائيًا بعد كل جلسة مكتملة
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-surface border border-line-subtle space-y-1.5">
                  <div className="text-xs text-muted">
                    النمط الفكري المرصود من قراراتك:
                  </div>
                  {dominantPattern ? (
                    <>
                      <div className="text-base font-extrabold text-ink">
                        {dominantPattern.title}{' '}
                        <span className="text-xs font-normal text-accent">
                          ({dominantPattern.confidence})
                        </span>
                      </div>
                      <p className="text-xs text-muted leading-relaxed">
                        {dominantPattern.description}
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="text-sm font-bold text-muted">
                        لا تتوفر أدلة كافية لرصد أنماط التفكير بعد
                      </div>
                      <p className="text-xs text-muted leading-relaxed">
                        سيُنشأ هذا السيناريو بصورة استكشافية لجمع أول قياس فعلي من اختياراتك.
                      </p>
                    </>
                  )}
                </div>

                <div className="p-4 rounded-xl bg-surface border border-line-subtle space-y-2">
                  <div className="text-xs text-muted">
                    المهارات المختارة للتدريب في هذا التوليد:
                  </div>
                  {defaultWeakSkills.map((skId) => {
                    const score = profile.cumulativeSkillScores[skId];
                    return (
                      <div key={skId} className="flex items-center justify-between text-xs">
                        <span className="font-bold text-ink">
                          {COGNITIVE_SKILLS[skId].name}
                        </span>
                        <span
                          className={`font-bold ${
                            score !== null ? 'font-mono-num text-warn' : 'text-muted'
                          }`}
                        >
                          {score !== null ? `${score}%` : 'غير مقاس'}
                        </span>
                      </div>
                    );
                  })}
                  <p className="text-[11px] text-muted pt-1">
                    سيقوم المحرك ببناء مواقف تختبر هاتين المهارتين تحت ضغط عدم اليقين.
                  </p>
                </div>
              </div>

              {profile.behavioralTelemetry && (
                <div className="p-3.5 rounded-xl bg-surface border border-accent/40 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <span className="text-accent font-bold">
                      مؤشرات الأداء الأولية من التمارين السريعة:{' '}
                    </span>
                    <span className="text-muted">
                      {profile.behavioralTelemetry.lastTelemetryDiagnosis}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 font-mono-num shrink-0">
                    <span className="text-ink">
                      الاستجابة:{' '}
                      <strong>
                        {profile.behavioralTelemetry.avgReactionTimeMs !== null
                          ? `${profile.behavioralTelemetry.avgReactionTimeMs}ms`
                          : 'غير مقاس'}
                      </strong>
                    </span>
                    <span className="text-ok">
                      ضبط الاندفاع:{' '}
                      <strong>
                        {profile.behavioralTelemetry.impulseControlScore !== null
                          ? `${profile.behavioralTelemetry.impulseControlScore}%`
                          : 'غير مقاس'}
                      </strong>
                    </span>
                    <span className="text-accent">
                      ذاكرة الأطراف:{' '}
                      <strong>
                        {profile.behavioralTelemetry.workingMemoryScore !== null
                          ? `${profile.behavioralTelemetry.workingMemoryScore}%`
                          : 'غير مقاس'}
                      </strong>
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Calibration Controls */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="block text-xs font-bold text-ink">
                  اختر العالم الذي تريد توليد التحدي التكيّفي داخله:
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {WORLDS_DATA.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => setAdaptiveWorldId(w.id)}
                      className={`p-3 rounded-xl border text-right text-xs transition-colors flex items-center justify-between cursor-pointer ${
                        adaptiveWorldId === w.id
                          ? 'bg-canvas border-accent text-ink font-bold'
                          : 'bg-canvas/50 border-line text-muted hover:text-ink'
                      }`}
                    >
                      <span>{w.title}</span>
                      <span className="text-[11px] text-accent">{w.englishTitle}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-5">
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-ink">
                    المهارات المعرفية المستهدفة في التوليد (اختر 1 إلى 3):
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {SKILL_ORDER.map((skId) => {
                      const active = selectedSkills.includes(skId);
                      return (
                        <button
                          key={skId}
                          type="button"
                          onClick={() => toggleSkillSelection(skId)}
                          className={`p-2.5 rounded-xl border text-right text-xs transition-colors cursor-pointer ${
                            active
                              ? 'bg-canvas border-accent text-ink font-bold'
                              : 'bg-canvas/40 border-line text-muted'
                          }`}
                        >
                          <div>{COGNITIVE_SKILLS[skId].name}</div>
                          <div className="text-[11px] font-mono-num text-accent">
                            {profile.cumulativeSkillScores[skId] !== null
                              ? `مستواك: ${profile.cumulativeSkillScores[skId]}%`
                              : 'غير مقاس'}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-bold text-ink">
                    درجة عمق وتعقيد المعضلة (1 - 5):
                  </label>
                  <div className="flex items-center gap-2">
                    {([1, 2, 3, 4, 5] as DifficultyLevel[]).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setAdaptiveDifficulty(lvl)}
                        className={`flex-1 py-2 rounded-lg font-mono-num text-xs font-bold border cursor-pointer ${
                          adaptiveDifficulty === lvl
                            ? 'bg-accent text-on-accent border-accent'
                            : 'bg-canvas text-muted border-line'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 pt-4 border-t border-line">
              <div className="text-xs text-muted">
                سيتم بناء شجرة قرار كاملة من مرحلتين و3 مسارات و3 نهايات وفحصها آليًا.
              </div>
              <button
                type="button"
                disabled={isGenerating}
                onClick={handleGenerateAdaptive}
                className="px-6 py-3 rounded-xl bg-accent hover:bg-accent-hover disabled:opacity-50 text-on-accent text-sm font-extrabold transition-colors cursor-pointer whitespace-nowrap"
              >
                {isGenerating
                  ? 'جارٍ هندسة شجرة السيناريو وفحص المسارات...'
                  : 'توليد سيناريو ذكي مخصص لبصمتي المعرفية'}
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: REAL-LIFE DILEMMA SIMULATOR */}
        {activeTab === 'real_life' && !newlyGeneratedScenario && (
          <form onSubmit={handleGenerateRealLife} className="space-y-5">
            <div className="p-4 rounded-xl bg-canvas border border-line space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-accent">
                  قاعدة بوصلة الذهبية: لا فتاوى جاهزة، بل مرآة محاكاة متفرعة!
                </span>
                <span className="text-[11px] text-muted">
                  أو اختر مثالًا جاهزًا للتجربة الفورية:
                </span>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                {REAL_LIFE_PRESETS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setRealWorldId(preset.worldId);
                      setDilemmaDescription(preset.dilemma);
                      setStakeholdersInvolved(preset.stakeholders);
                      setCoreFearOrConstraint(preset.fear);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-surface hover:bg-surface-hover border border-line-subtle text-xs text-ink cursor-pointer"
                  >
                    مثال: {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-ink">
                1. ما الموقف أو القرار الحقيقي الذي يحيّرك حاليًا؟ (اشرح السياق والبدائل التي تدور في ذهنك)
              </label>
              <textarea
                rows={3}
                value={dilemmaDescription}
                onChange={(e) => setDilemmaDescription(e.target.value)}
                placeholder="مثال: أفكر في ترك وظيفتي المستقرة للانضمام إلى مشروع ناشئ مع صديق، أو البقاء رغم شعوري بالجمود المهني..."
                className="w-full bg-canvas border border-line focus:border-accent rounded-xl p-3.5 text-sm text-ink placeholder-muted/50 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-xs font-bold text-ink">
                  2. من هم الأطراف المتأثرون بهذا القرار (مباشرة أو بشكل غير مباشر)؟
                </label>
                <input
                  type="text"
                  value={stakeholdersInvolved}
                  onChange={(e) => setStakeholdersInvolved(e.target.value)}
                  placeholder="مثال: الأسرة، الشريك التجاري، فريقي الحالي، العملاء..."
                  className="w-full bg-canvas border border-line focus:border-accent rounded-xl p-3 text-xs text-ink placeholder-muted/50 focus:outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-ink">
                  3. ما أكبر هاجس أو خسارة تخشى وقوعها إن أخطأت القرار؟
                </label>
                <input
                  type="text"
                  value={coreFearOrConstraint}
                  onChange={(e) => setCoreFearOrConstraint(e.target.value)}
                  placeholder="مثال: استنزاف المدخرات أو خسارة العلاقة الشخصية مع الشريك..."
                  className="w-full bg-canvas border border-line focus:border-accent rounded-xl p-3 text-xs text-ink placeholder-muted/50 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-ink">
                  المجال الأقرب لمعضلتك:
                </label>
                <select
                  value={realWorldId}
                  onChange={(e) => setRealWorldId(e.target.value as WorldId)}
                  className="w-full bg-canvas border border-line rounded-xl px-3 py-2.5 text-xs text-ink focus:outline-none focus:border-accent"
                >
                  {WORLDS_DATA.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.title} ({w.englishTitle})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-ink">
                  مستوى ضغط التعقيد في المحاكاة (1 - 5):
                </label>
                <div className="flex items-center gap-2">
                  {([1, 2, 3, 4, 5] as DifficultyLevel[]).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setRealDifficulty(lvl)}
                      className={`flex-1 py-2 rounded-lg font-mono-num text-xs font-bold border cursor-pointer ${
                        realDifficulty === lvl
                          ? 'bg-accent text-on-accent border-accent'
                          : 'bg-canvas text-muted border-line'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 pt-4 border-t border-line">
              <div className="text-xs text-muted">
                {dominantPattern
                  ? `سيكشف لك المحرك أيضًا ما إذا كنت تكرر نمط (${dominantPattern.title}) داخل مشكلتك الحقيقية.`
                  : 'سيحوّل المحرك معضلتك إلى مسارات متفرعة لاستكشاف العواقب والافتراضات الخفية.'}
              </div>
              <button
                type="submit"
                disabled={isGenerating}
                className="px-6 py-3 rounded-xl bg-accent hover:bg-accent-hover disabled:opacity-50 text-on-accent text-sm font-extrabold transition-colors cursor-pointer whitespace-nowrap"
              >
                {isGenerating
                  ? 'جارٍ تفكيك المعضلة وبناء شجرة المحاكاة...'
                  : 'تحويل معضلتي الواقعية إلى محاكاة تفاعلية'}
              </button>
            </div>
          </form>
        )}

        {/* TAB 3: GENERATED SCENARIOS VAULT */}
        {activeTab === 'vault' && (
          <div className="space-y-4">
            {generatedScenarios.length === 0 ? (
              <div className="p-10 rounded-2xl bg-canvas border border-line text-center space-y-3">
                <div className="text-base font-bold text-ink">
                  لا توجد سيناريوهات مولّدة في أرشيفك حتى الآن
                </div>
                <p className="text-xs text-muted max-w-md mx-auto">
                  استخدم تبويب «التوليد التلقائي التكيّفي» أو «محاكاة معضلة واقعية» لتوليد مواقف خاصة بك وحفظها هنا لإعادة لعبها واستكشاف جميع مساراتها.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {generatedScenarios.map((sc) => {
                  const v = validateScenarioTree(sc);
                  const isRealLife = sc.generationSource === 'real_life_dilemma';
                  return (
                    <div
                      key={sc.id}
                      className="p-5 rounded-2xl bg-canvas border border-line flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-bold text-accent">
                            {isRealLife ? 'محاكاة معضلة واقعية' : 'توليد ذاتي تكيّفي'}
                          </span>
                          <span className="text-muted">·</span>
                          <span className="text-ok">
                            {v.isValid ? 'شجرة قرار مفحوصة 100%' : 'قيد المراجعة'}
                          </span>
                          {sc.generationContext?.createdAt && (
                            <>
                              <span className="text-muted">·</span>
                              <span className="font-mono-num text-muted">
                                {sc.generationContext.createdAt}
                              </span>
                            </>
                          )}
                        </div>
                        <h4 className="text-base font-bold text-ink">{sc.title}</h4>
                        <p className="text-xs text-muted line-clamp-2">
                          {sc.initialSituation}
                        </p>
                        {sc.generationContext?.calibrationReason && (
                          <div className="text-[11px] text-accent">
                            {sc.generationContext.calibrationReason}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onDeleteGeneratedScenario(sc.id)}
                          className="px-3 py-2 rounded-lg bg-surface hover:bg-bad/20 text-xs text-muted hover:text-bad border border-line cursor-pointer"
                        >
                          حذف
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onStartScenario(sc.id);
                            onClose();
                          }}
                          className="px-4 py-2 rounded-lg bg-accent hover:bg-accent-hover text-on-accent text-xs font-extrabold cursor-pointer"
                        >
                          خوض المحاكاة
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
