import React, { useState } from 'react';
import { THINKING_LAB_EXERCISES } from '../data/thinkingLabData';
import { resolveLevelFromXp } from '../engines/achievementEngine';
import { COGNITIVE_SKILLS } from '../engines/scoringEngine';
import {
  ExerciseCategory,
  MicroGameType,
  ThinkingExercise,
  UserProfile,
} from '../types/bousalah';

interface ThinkingLabViewProps {
  profile: UserProfile;
  onCompleteExercise: (exerciseId: string, earnedXp: number) => void;
  onLaunchMicroGame?: (gameType: MicroGameType) => void;
}

export const ThinkingLabView: React.FC<ThinkingLabViewProps> = ({
  profile,
  onCompleteExercise,
  onLaunchMicroGame,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<ExerciseCategory | 'all'>('all');
  const [activeExerciseId, setActiveExerciseId] = useState<string>(
    THINKING_LAB_EXERCISES[0].id
  );
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [submittedOptionId, setSubmittedOptionId] = useState<string | null>(null);

  const filteredExercises =
    selectedCategory === 'all'
      ? THINKING_LAB_EXERCISES
      : THINKING_LAB_EXERCISES.filter((ex) => ex.category === selectedCategory);

  const activeExercise: ThinkingExercise =
    THINKING_LAB_EXERCISES.find((e) => e.id === activeExerciseId) ||
    filteredExercises[0] ||
    THINKING_LAB_EXERCISES[0];

  const categories: { id: ExerciseCategory | 'all'; label: string }[] = [
    { id: 'all', label: 'جميع التدريبات (10)' },
    { id: 'fallacy_detection', label: 'اكتشاف المغالطات' },
    { id: 'hidden_assumption', label: 'اكتشاف الافتراضات' },
    { id: 'priority_ranking', label: 'ترتيب الأولويات' },
    { id: 'best_alternative', label: 'المقارنة بين البدائل' },
    { id: 'root_cause', label: 'السبب الجذري' },
    { id: 'second_order_outcome', label: 'النتيجة الثانية' },
    { id: 'contradiction_detection', label: 'الاتساق المنطقي' },
    { id: 'argument_strength', label: 'تحليل الحجج' },
    { id: 'missing_info', label: 'المعلومة الناقصة' },
    { id: 'other_perspective', label: 'وجهة نظر الطرف الآخر' },
  ];

  const handleSelectExercise = (exId: string) => {
    setActiveExerciseId(exId);
    setSelectedOptionId(null);
    setSubmittedOptionId(null);
  };

  const handleSubmitDrill = () => {
    if (!selectedOptionId) return;
    setSubmittedOptionId(selectedOptionId);
    const chosenOpt = activeExercise.options.find((o) => o.id === selectedOptionId);
    const xp = chosenOpt?.isOptimal ? 30 : 15;
    onCompleteExercise(activeExercise.id, xp);
  };

  const chosenOptionObj = submittedOptionId
    ? activeExercise.options.find((o) => o.id === submittedOptionId)
    : null;

  // Visual Progress Badge Calculations (Cognitive Games + Thinking Lab Drills -> Direct XP Impact)
  const completedMicroGamesCount = profile.behavioralTelemetry?.totalGamesPlayed || 0;
  const completedLabDrillsCount = profile.completedExerciseIds.length;
  const totalCognitiveActivitiesDone = completedMicroGamesCount + completedLabDrillsCount;

  const recentGamesXpSum =
    profile.behavioralTelemetry?.recentResults.reduce((acc, r) => acc + r.xpEarned, 0) || 0;
  const estimatedMicroGamesXp =
    completedMicroGamesCount > (profile.behavioralTelemetry?.recentResults.length || 0)
      ? recentGamesXpSum +
        (completedMicroGamesCount - (profile.behavioralTelemetry?.recentResults.length || 0)) * 28
      : recentGamesXpSum;
  const dailyTriadBonusXp =
    (profile.behavioralTelemetry?.completedDailyTriadDates.length || 0) * 45;
  const labDrillsXp = completedLabDrillsCount * 30;
  const totalDirectCognitiveXp = estimatedMicroGamesXp + dailyTriadBonusXp + labDrillsXp;

  const levelInfo = resolveLevelFromXp(profile.xp);
  const xpContributionRatio =
    profile.xp > 0 ? Math.min(100, Math.round((totalDirectCognitiveXp / profile.xp) * 100)) : 0;
  const targetMilestoneGames = 15;
  const badgeProgressPercent = Math.min(
    100,
    Math.round((totalCognitiveActivitiesDone / targetMilestoneGames) * 100)
  );

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      {/* Header + Corner Visual Progress Badge */}
      <div className="flex flex-col lg:flex-row lg:items-stretch justify-between gap-6 border-b border-line pb-6">
        <div className="space-y-2 flex flex-col justify-center">
          <div className="text-xs font-bold text-accent">
            التدريب الإدراكي المركّز · COGNITIVE TRAINING LAB
          </div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-ink">
            مختبر التفكير (Thinking Lab)
          </h1>
          <p className="text-sm text-muted max-w-2xl leading-relaxed">
            تمارين معرفية مركزة وألعاب إدراكية سريعة لصقل مهارات اكتشاف المغالطات، فحص الافتراضات، كبح الاندفاع، واستشراف النتائج من الدرجة الثانية.
          </p>
        </div>

        {/* Corner Visual Progress Badge: Completed Cognitive Games & Direct XP Impact */}
        <div className="bg-surface border-2 border-accent/70 rounded-2xl p-5 lg:w-[430px] shrink-0 shadow-lg space-y-3.5 relative overflow-hidden">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-[11px] font-bold text-accent tracking-wide">
                وسام التقدم المعرفي · COGNITIVE XP IMPACT
              </div>
              <div className="text-sm font-extrabold text-ink">
                حصيلة الألعاب والتمارين المعرفية المكتملة
              </div>
            </div>

            {/* Radial / Numeric XP Impact Highlight */}
            <div className="px-3 py-1.5 rounded-xl bg-canvas border border-ok/60 text-left shrink-0">
              <div className="text-[10px] text-muted">الأثر المباشر على XP</div>
              <div className="text-base font-extrabold font-mono-num text-ok">
                +{totalDirectCognitiveXp} XP
              </div>
            </div>
          </div>

          {/* 3 Key Metrics Strip inside the Badge */}
          <div className="grid grid-cols-3 gap-2.5 pt-1">
            <div className="p-2.5 rounded-xl bg-canvas border border-line">
              <div className="text-[10px] text-muted">الألعاب الإدراكية</div>
              <div className="text-base font-extrabold font-mono-num text-accent mt-0.5">
                {completedMicroGamesCount} <span className="text-[10px] font-normal text-muted">جولة</span>
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-canvas border border-line">
              <div className="text-[10px] text-muted">تدريبات المختبر</div>
              <div className="text-base font-extrabold font-mono-num text-ink mt-0.5">
                {completedLabDrillsCount}/{THINKING_LAB_EXERCISES.length}
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-canvas border border-line">
              <div className="text-[10px] text-muted">المساهمة في مستواك</div>
              <div className="text-base font-extrabold font-mono-num text-ok mt-0.5">
                {xpContributionRatio}% <span className="text-[10px] font-normal text-muted">من XP</span>
              </div>
            </div>
          </div>

          {/* Visual Progress Bar toward Next Cognitive Mastery Milestone */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] text-muted">
              <span>
                التقدم نحو وسام اليقظة الإدراكية (المستوى الحالي: {levelInfo.title})
              </span>
              <span className="font-mono-num font-bold text-accent">
                {totalCognitiveActivitiesDone} / {targetMilestoneGames} نشاطًا ({badgeProgressPercent}%)
              </span>
            </div>
            <div className="w-full h-2 bg-canvas rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-l from-ok to-accent transition-all duration-500"
                style={{ width: `${badgeProgressPercent}%` }}
              />
            </div>
          </div>

          {/* Quick Micro-Game Launchers inside the Badge for Instant Motivation */}
          {onLaunchMicroGame && (
            <div className="pt-2 border-t border-line flex items-center justify-between gap-2">
              <span className="text-[11px] text-muted shrink-0">
                ضاعف نقاطك الآن (+30 XP):
              </span>
              <div className="flex items-center gap-1.5 overflow-x-auto">
                <button
                  type="button"
                  onClick={() => onLaunchMicroGame('impulse_radar')}
                  className="px-2.5 py-1 rounded-lg bg-canvas hover:bg-surface-hover border border-accent/60 text-[11px] font-bold text-accent whitespace-nowrap cursor-pointer"
                >
                  رادار الاندفاع
                </button>
                <button
                  type="button"
                  onClick={() => onLaunchMicroGame('stakeholder_matrix')}
                  className="px-2.5 py-1 rounded-lg bg-canvas hover:bg-surface-hover border border-line hover:border-accent text-[11px] font-semibold text-ink whitespace-nowrap cursor-pointer"
                >
                  ذاكرة الأطراف
                </button>
                <button
                  type="button"
                  onClick={() => onLaunchMicroGame('fact_filter')}
                  className="px-2.5 py-1 rounded-lg bg-canvas hover:bg-surface-hover border border-line hover:border-accent text-[11px] font-semibold text-ink whitespace-nowrap cursor-pointer"
                >
                  فلتر الحقائق
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap items-center gap-2">
        {categories.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setSelectedCategory(cat.id);
                const firstMatch =
                  cat.id === 'all'
                    ? THINKING_LAB_EXERCISES[0]
                    : THINKING_LAB_EXERCISES.find((e) => e.category === cat.id);
                if (firstMatch) handleSelectExercise(firstMatch.id);
              }}
              className={`px-3.5 py-2 text-xs font-bold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-accent text-on-accent border-accent'
                  : 'bg-surface text-muted border-line hover:text-ink'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Two-Zone Sandbox Layout: Left List (4 cols) + Right Interactive Drill Stage (8 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 space-y-3">
          {filteredExercises.map((ex, idx) => {
            const isSelected = ex.id === activeExercise.id;
            const isDone = profile.completedExerciseIds.includes(ex.id);
            return (
              <button
                key={ex.id}
                type="button"
                onClick={() => handleSelectExercise(ex.id)}
                className={`w-full p-4 rounded-xl border text-right transition-all cursor-pointer space-y-1.5 ${
                  isSelected
                    ? 'bg-surface border-accent'
                    : 'bg-surface/50 border-line hover:border-line-hover'
                }`}
              >
                <div className="flex items-center justify-between text-xs text-muted">
                  <span>
                    0{idx + 1} · {ex.categoryLabel} ·{' '}
                    <span className="font-mono-num">{ex.durationMinutes}</span> د
                  </span>
                  <span className={isDone ? 'text-ok font-bold' : 'text-muted'}>
                    {isDone ? 'منجز ✓' : 'تمرين'}
                  </span>
                </div>
                <div className="text-sm font-bold text-ink">{ex.title}</div>
                <div className="text-xs text-accent">
                  المهارة: {COGNITIVE_SKILLS[ex.targetSkill].name}
                </div>
              </button>
            );
          })}
        </div>

        {/* Interactive Drill Stage */}
        <div className="lg:col-span-8 bg-surface border border-line-subtle rounded-2xl p-7 space-y-6">
          <div className="space-y-2 border-b border-line pb-4">
            <div className="text-xs text-accent font-bold">
              {activeExercise.categoryLabel} · المهارة المستهدفة:{' '}
              {COGNITIVE_SKILLS[activeExercise.targetSkill].name} · الصعوبة{' '}
              <span className="font-mono-num">{activeExercise.difficulty}/5</span>
            </div>
            <h2 className="text-2xl font-extrabold text-ink">
              {activeExercise.title}
            </h2>
          </div>

          <div className="space-y-4">
            <div className="bg-canvas border border-line rounded-xl p-4 space-y-1.5">
              <div className="text-xs font-bold text-muted">سياق الموقف:</div>
              <p className="text-sm text-ink leading-relaxed">
                {activeExercise.context}
              </p>
            </div>

            <div className="bg-canvas border border-accent/50 rounded-xl p-5 space-y-1.5">
              <div className="text-xs font-bold text-accent">الادعاء أو الموقف قيد التحليل:</div>
              <p className="text-base font-bold text-ink leading-relaxed">
                «{activeExercise.statementOrClaim}»
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-base font-bold text-ink">
              {activeExercise.question}
            </h3>

            <div className="space-y-3">
              {activeExercise.options.map((opt) => {
                const isSelected = selectedOptionId === opt.id;
                const isSubmitted = submittedOptionId !== null;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isSubmitted}
                    onClick={() => setSelectedOptionId(opt.id)}
                    className={`w-full p-4 rounded-xl border text-right transition-all cursor-pointer space-y-2 ${
                      isSubmitted
                        ? opt.isOptimal
                          ? 'bg-canvas border-ok'
                          : isSelected
                          ? 'bg-canvas border-warn'
                          : 'bg-canvas/40 border-line'
                        : isSelected
                        ? 'bg-canvas border-accent ring-1 ring-accent'
                        : 'bg-canvas/60 border-line hover:border-line-hover'
                    }`}
                  >
                    <div className="text-sm font-bold text-ink leading-relaxed">
                      {opt.text}
                    </div>

                    {isSubmitted && (
                      <div className="pt-2 border-t border-elevated text-xs space-y-1">
                        <div className="flex items-center justify-between">
                          <span
                            className={
                              opt.isOptimal
                                ? 'text-ok font-bold'
                                : 'text-warn font-bold'
                            }
                          >
                            {opt.isOptimal
                              ? 'تحليل معرفي دقيق ✓'
                              : 'زاوية تحليل غير مكتملة'}
                          </span>
                          <span className="font-mono-num text-accent">
                            دقة الاستدلال: {opt.qualityScore}%
                          </span>
                        </div>
                        <p className="text-muted">{opt.analysis}</p>
                        <div className="text-ink">
                          المبدأ المعرفي: {opt.cognitivePrinciple}
                        </div>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {!submittedOptionId ? (
            <div className="flex items-center justify-end pt-2">
              <button
                type="button"
                disabled={!selectedOptionId}
                onClick={handleSubmitDrill}
                className={`px-6 py-2.5 text-xs font-bold rounded-lg transition-colors ${
                  selectedOptionId
                    ? 'bg-accent hover:bg-accent-hover text-on-accent cursor-pointer'
                    : 'bg-line text-muted/50 cursor-not-allowed'
                }`}
              >
                تحقق من التحليل المعرفي
              </button>
            </div>
          ) : (
            <div className="bg-canvas border border-accent rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-accent">
                  الخلاصة المعرفية للتمرين
                </span>
                <span className="font-mono-num text-xs font-bold text-ok">
                  +{chosenOptionObj?.isOptimal ? 30 : 15} XP
                </span>
              </div>
              <p className="text-sm font-bold text-ink leading-relaxed">
                «{activeExercise.deepTakeaway}»
              </p>
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const currentIdx = filteredExercises.findIndex(
                      (e) => e.id === activeExercise.id
                    );
                    const nextEx =
                      filteredExercises[(currentIdx + 1) % filteredExercises.length];
                    if (nextEx) handleSelectExercise(nextEx.id);
                  }}
                  className="px-4 py-2 bg-accent text-on-accent text-xs font-bold rounded-lg cursor-pointer"
                >
                  التمرين التالي ←
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
