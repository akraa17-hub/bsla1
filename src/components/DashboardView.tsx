import React from 'react';
import { ACHIEVEMENTS_CATALOG, resolveLevelFromXp } from '../engines/achievementEngine';
import { getBreakPatternChallenge } from '../engines/patternEngine';
import { calculateWeightedSkillScore, COGNITIVE_SKILLS, SKILL_ORDER } from '../engines/scoringEngine';
import { Scenario, ScenarioSession, UserProfile } from '../types/bousalah';
import { MainTab } from './Navbar';

interface DashboardViewProps {
  profile: UserProfile;
  scenarios: Scenario[];
  sessions: ScenarioSession[];
  generatedCount?: number;
  onStartScenario: (scenarioId: string) => void;
  onStartDailyTriad: (dailyScenario: Scenario) => void;
  onNavigateTab: (tab: MainTab) => void;
  onOpenGenerator: (tab: 'adaptive' | 'real_life' | 'vault') => void;
  onOpenBaseline?: (stage?: 'welcome' | 'onboarding' | 'assessment' | 'report') => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  scenarios,
  sessions,
  generatedCount = 0,
  onStartScenario,
  onStartDailyTriad,
  onNavigateTab,
  onOpenGenerator,
  onOpenBaseline,
}) => {
  const levelInfo = resolveLevelFromXp(profile.xp);
  const overallThinkingScore = calculateWeightedSkillScore(profile.cumulativeSkillScores);

  const inProgressSession = sessions.find((s) => s.status === 'in_progress');
  const lastSession = sessions[0];
  const lastScenario =
    (inProgressSession && scenarios.find((s) => s.id === inProgressSession.scenarioId)) ||
    (lastSession && scenarios.find((s) => s.id === lastSession.scenarioId)) ||
    scenarios[0];

  const breakPattern = getBreakPatternChallenge(profile, scenarios);

  // Daily Challenge: pick an uncompleted scenario or strategic scenario
  const dailyScenario =
    scenarios.find(
      (s) => !profile.completedScenarioIds.includes(s.id) && s.id !== breakPattern.scenario.id
    ) || scenarios[3];

  // Skills sorted: measured lowest-first, unmeasured after so priorities reflect real evidence
  const skillsNeedingDevelopment = [...SKILL_ORDER]
    .sort((a, b) => {
      const scoreA = profile.cumulativeSkillScores[a];
      const scoreB = profile.cumulativeSkillScores[b];
      if (scoreA === null && scoreB === null) return 0;
      if (scoreA === null) return 1;
      if (scoreB === null) return -1;
      return scoreA - scoreB;
    })
    .slice(0, 3);

  const unlockedAchievements = ACHIEVEMENTS_CATALOG.filter((a) =>
    profile.unlockedAchievementIds.includes(a.id)
  );

  const xpProgressPercent = Math.min(
    100,
    Math.round(
      ((profile.xp - levelInfo.minXp) /
        Math.max(1, levelInfo.nextLevelXp - levelInfo.minXp)) *
        100
    )
  );

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-10">
      {/* Top Welcome & Cumulative Cognitive Summary Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 bg-surface border border-line-subtle rounded-2xl p-7 flex flex-col justify-between space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="text-xs text-muted">
                أهلًا بك في بوصلة
                {profile.roleTitle ? ` · ${profile.roleTitle}` : ''} · سلسلة النشاط:{' '}
                <span className="font-mono-num text-accent font-semibold">
                  {profile.streakDays}
                </span>{' '}
                أيام
              </div>
              <h1 className="text-2xl lg:text-3xl font-extrabold text-ink">
                {profile.name
                  ? `مرحباً، ${profile.name} — فكّر أبعد، اختر بوعي، وافهم أعمق.`
                  : 'مرحباً بك في بوصلة — فكّر أبعد، اختر بوعي، وافهم أعمق.'}
              </h1>
              <p className="text-sm text-muted max-w-2xl">
                {levelInfo.description}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigateTab('landing')}
                className="px-3.5 py-2 text-xs text-muted hover:text-ink bg-canvas border border-line rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                تعديل التفضيلات
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('profile')}
                className="px-3.5 py-2 text-xs text-accent hover:text-ink bg-canvas border border-line-strong rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                الملف والإعدادات
              </button>
            </div>
          </div>

          {/* Last Played / Continue Journey Banner */}
          <div className="bg-canvas border border-line-subtle rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs text-accent font-semibold">
                {inProgressSession
                  ? 'حالة قيد التقدم (يمكنك المتابعة من نفس العقدة)'
                  : lastSession
                  ? 'آخر موقف خضته أو المحطة المقترحة التالية'
                  : 'محطة الانطلاق المقترحة'}
              </div>
              <div className="text-lg font-bold text-ink">{lastScenario.title}</div>
              <div className="text-xs text-muted">
                {lastScenario.decisionType} · الصعوبة{' '}
                <span className="font-mono-num">{lastScenario.difficulty}/5</span> · المدة المقدرة{' '}
                <span className="font-mono-num">{lastScenario.estimatedMinutes}</span> دقائق
              </div>
            </div>
            <button
              type="button"
              onClick={() => onStartScenario(lastScenario.id)}
              className="px-6 py-3 bg-accent hover:bg-accent-hover text-on-accent font-bold text-sm rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {inProgressSession ? 'متابعة الرحلة الآن' : 'بدء المحاكاة'}
            </button>
          </div>
        </div>

        {/* Cumulative Progress & Level Card */}
        <div className="lg:col-span-4 bg-surface border border-line-subtle rounded-2xl p-7 flex flex-col justify-between space-y-5">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-xs text-muted">مستوى الرحلة (تحفيزي)</div>
              <div className="text-2xl font-extrabold text-accent mt-0.5">
                المستوى <span className="font-mono-num">{levelInfo.level}</span>: {levelInfo.title}
              </div>
            </div>
            <div className="text-left">
              <div className="text-xs text-muted">نقاط الخبرة</div>
              <div className="text-xl font-bold font-mono-num text-ink">
                {profile.xp} XP
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-muted">
              <span>التقدم نحو المستوى التالي</span>
              <span className="font-mono-num">
                {profile.xp} / {levelInfo.nextLevelXp} XP ({xpProgressPercent}%)
              </span>
            </div>
            <div className="w-full h-2 bg-canvas rounded-full overflow-hidden">
              <div
                className="h-full bg-accent transition-all duration-300"
                style={{ width: `${xpProgressPercent}%` }}
              />
            </div>
          </div>

          <div className="pt-4 border-t border-line grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-muted">مؤشر جودة التفكير التراكمي</div>
              <div
                className={`font-extrabold mt-0.5 ${
                  overallThinkingScore !== null
                    ? 'text-2xl font-mono-num text-ok'
                    : 'text-base text-muted'
                }`}
              >
                {overallThinkingScore !== null ? `${overallThinkingScore}%` : 'لم يبدأ القياس'}
              </div>
            </div>
            <div>
              <div className="text-xs text-muted">السيناريوهات المكتملة</div>
              <div className="text-2xl font-extrabold font-mono-num text-ink mt-0.5">
                {profile.completedScenarioIds.length} / {scenarios.length}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Baseline Assessment Compact Entry Banner (Order 06 — independent from legacy scores) */}
      {onOpenBaseline && (() => {
        const store = profile.baselineAssessment;
        const activeBaseline = store?.activeSessionId
          ? store.sessions.find((s) => s.assessmentSessionId === store.activeSessionId)
          : null;
        const completedBaseline = store?.sessions.find((s) => s.status === 'COMPLETED');
        const isInProgress =
          activeBaseline &&
          (activeBaseline.status === 'IN_PROGRESS' || activeBaseline.status === 'PAUSED');
        const isCompleted = Boolean(completedBaseline);

        return (
          <div className="bg-surface border border-line-subtle rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-bold text-accent">
                نقطة الانطلاق المعرفية · التقييم الأولي (اختياري ومستقل)
              </div>
              <div className="text-base font-bold text-ink">
                {isCompleted
                  ? 'اكتمل التقييم الأولي — تقريرك وتوصياتك الأولى جاهزة'
                  : isInProgress
                  ? `لديك جلسة تقييم أولي قيد التقدم (${activeBaseline.responses.length} من ${activeBaseline.selectedTaskIds.length})`
                  : 'استكشف نقطة انطلاقك المعرفية بخطوات قصيرة قابلة للتخطي والاستئناف'}
              </div>
              <div className="text-xs text-muted">
                {isCompleted
                  ? 'يُحفظ خط الأساس الأول بشكل محمي ومنفصل عن الدرجات التراكمية والألعاب المصغرة.'
                  : 'لا يقيس الذكاء المطلق، ولا يغيّر تقدمك السابق، ويمكنك العودة إليه لاحقًا في أي وقت.'}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {isCompleted && (
                <button
                  type="button"
                  onClick={() => onOpenBaseline('report')}
                  className="px-5 py-2.5 bg-accent hover:bg-accent-hover text-on-accent text-xs font-extrabold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  عرض التقرير والتوصيات
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenBaseline('welcome')}
                className={`px-5 py-2.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  isCompleted
                    ? 'bg-canvas hover:bg-elevated text-ink border border-line-strong'
                    : 'bg-accent hover:bg-accent-hover text-on-accent font-extrabold'
                }`}
              >
                {isInProgress
                  ? 'استئناف التقييم الأولي'
                  : isCompleted
                  ? 'إعادة فتح / إعادة تقييم'
                  : 'بدء التقييم الأولي'}
              </button>
            </div>
          </div>
        );
      })()}

      {/* Middle Row: Break Your Thinking Pattern + Daily Challenge */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Break Your Thinking Pattern Feature */}
        <div className="lg:col-span-7 bg-surface border border-accent/50 rounded-2xl p-7 flex flex-col justify-between space-y-5">
          <div className="space-y-2">
            <div className="text-xs text-accent font-bold">
              ميزة خاصة · تحدي كسر نمط التفكير (BREAK YOUR THINKING PATTERN)
            </div>
            <h2 className="text-xl font-bold text-ink">
              {breakPattern.targetPattern
                ? `النمط المرصود: ${breakPattern.targetPattern.title}`
                : 'تحدٍ استكشافي اختياري — لم يُرصد نمط بعد'}
            </h2>
            <p className="text-sm text-muted leading-relaxed">
              {breakPattern.challengeReason}
            </p>
            {breakPattern.targetPattern ? (
              <div className="text-xs text-muted pt-1">
                درجة الثقة في الملاحظة:{' '}
                <span className="text-ink font-semibold">
                  {breakPattern.targetPattern.confidence}
                </span>{' '}
                · نصيحة معرفية: {breakPattern.targetPattern.educationalAdvice}
              </div>
            ) : (
              <div className="text-xs text-muted pt-1">
                لا تتوفر أدلة كافية لرصد أنماط التفكير بعد. ستبدأ الملاحظات الأولية بالظهور بعد خوض عدة قرارات فعلية.
              </div>
            )}
          </div>

          <div className="bg-canvas border border-line rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs text-muted">الموقف المصمم لكسر هذا النمط:</div>
              <div className="text-base font-bold text-ink mt-0.5">
                {breakPattern.scenario.title}
              </div>
              <div className="text-xs text-muted mt-0.5">
                {breakPattern.scenario.subtitle}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onStartScenario(breakPattern.scenario.id)}
              className="px-5 py-2.5 bg-accent hover:bg-accent-hover text-on-accent text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              خوض تحدي كسر النمط
            </button>
          </div>
        </div>

        {/* Daily Cognitive Triad Card (3 Quick Micro-Games + 1 Decision Scenario) */}
        <div className="lg:col-span-5 bg-surface border border-line-subtle rounded-2xl p-7 flex flex-col justify-between space-y-5">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-ok font-bold">
                تحدي بوصلة اليومي المتكامل · +120 XP
              </span>
              <span className="font-mono-num text-accent font-semibold">
                3 ألعاب إدراكية + سيناريو قرار
              </span>
            </div>
            <h2 className="text-xl font-bold text-ink">{dailyScenario.title}</h2>
            <p className="text-xs text-muted leading-relaxed">
              ابدأ بثلاثة تمارين إدراكية سريعة (فلتر الحقائق، ذاكرة الأطراف، ورادار كبح الاندفاع - 90 ثانية إجمالًا) لتنشيط ذهنك ومعايرة توأمك المعرفي، ثم اختم بالموقف القراري اليومي.
            </p>

            {profile.behavioralTelemetry && (
              <div className="p-3 rounded-xl bg-canvas border border-line grid grid-cols-3 gap-2 text-center">
                <div>
                  <div className="text-[11px] text-muted">سرعة الرصد</div>
                  <div className="text-xs font-extrabold font-mono-num text-accent">
                    {profile.behavioralTelemetry.avgReactionTimeMs !== null
                      ? `${profile.behavioralTelemetry.avgReactionTimeMs}ms`
                      : 'غير مقاس'}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-muted">ضبط الاندفاع</div>
                  <div className="text-xs font-extrabold font-mono-num text-ok">
                    {profile.behavioralTelemetry.impulseControlScore !== null
                      ? `${profile.behavioralTelemetry.impulseControlScore}%`
                      : 'غير مقاس'}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-muted">ذاكرة الأطراف</div>
                  <div className="text-xs font-extrabold font-mono-num text-ink">
                    {profile.behavioralTelemetry.workingMemoryScore !== null
                      ? `${profile.behavioralTelemetry.workingMemoryScore}%`
                      : 'غير مقاس'}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <div className="text-xs text-muted">
              المجال: {dailyScenario.decisionType} · الصعوبة{' '}
              <span className="font-mono-num">{dailyScenario.difficulty}/5</span> · الوقت{' '}
              <span className="font-mono-num">{dailyScenario.estimatedMinutes}</span> دقائق
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onStartDailyTriad(dailyScenario)}
                className="flex-1 py-2.5 px-4 bg-accent hover:bg-accent-hover text-on-accent text-xs font-extrabold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                بدء الثلاثية اليومية (3 ألعاب + سيناريو)
              </button>
              <button
                type="button"
                onClick={() => onStartScenario(dailyScenario.id)}
                className="px-3.5 py-2.5 bg-canvas hover:bg-elevated text-muted hover:text-ink border border-line text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                السيناريو فقط
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Hybrid Self-Learning & Real-Life Dilemma Simulator Studio */}
      <div className="bg-surface border border-accent/60 rounded-2xl p-7 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-bold text-accent">
              النمو الذاتي ومحاكاة الواقع · HYBRID ADAPTIVE & REAL-LIFE ENGINE
            </div>
            <h2 className="text-xl font-extrabold text-ink">
              مختبر التوليد التكيّفي الذاتي ومحاكاة المعضلات الواقعية
            </h2>
            <p className="text-sm text-muted max-w-3xl leading-relaxed">
              يتعلم النظام من بصمتك المعرفية ليولّد لك مواقف جديدة تستهدف أضعف مهاراتك وأنماطك المتكررة، كما يتيح لك إدخال مشكلة حقيقية تواجهها في حياتك أو عملك لتحويلها فورًا إلى شجرة محاكاة متفرعة تختبر فيها عواقب كل خيار قبل التنفيذ.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onOpenGenerator('adaptive')}
              className="px-5 py-3 bg-accent hover:bg-accent-hover text-on-accent text-xs font-extrabold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              توليد موقف تكيّفي لبصمتي المعرفية
            </button>
            <button
              type="button"
              onClick={() => onOpenGenerator('real_life')}
              className="px-5 py-3 bg-canvas hover:bg-surface-hover text-ink border border-accent text-xs font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              محاكاة مشكلة حقيقية أواجهها
            </button>
            {generatedCount > 0 && (
              <button
                type="button"
                onClick={() => onOpenGenerator('vault')}
                className="px-4 py-3 bg-canvas hover:bg-elevated text-muted hover:text-ink border border-line text-xs font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                أرشيف المواقف المولّدة ({generatedCount})
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Row: Skills Needing Development + Achievements & Activity Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Skills Needing Development */}
        <div className="lg:col-span-7 bg-surface border border-line-subtle rounded-2xl p-7 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-ink">
                المهارات المعرفية ذات الأولوية للتطوير
              </h2>
              <p className="text-xs text-muted">
                تقييم تراكمي مبني على قراراتك عبر السيناريوهات المختلفة
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('observatory')}
              className="text-xs text-accent hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              تقرير المرصد الكامل ←
            </button>
          </div>

          <div className="space-y-4">
            {skillsNeedingDevelopment.map((skillId) => {
              const def = COGNITIVE_SKILLS[skillId];
              const score = profile.cumulativeSkillScores[skillId];
              const targetScenario =
                scenarios.find(
                  (s) =>
                    s.targetSkills.includes(skillId) &&
                    !profile.completedScenarioIds.includes(s.id)
                ) || scenarios[0];

              return (
                <div
                  key={skillId}
                  className="bg-canvas border border-line rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-ink">{def.name}</span>
                      <span
                        className={`text-sm font-bold ${
                          score !== null ? 'font-mono-num text-warn' : 'text-muted'
                        }`}
                      >
                        {score !== null ? `${score}%` : 'غير مقاس'}
                      </span>
                    </div>
                    <p className="text-xs text-muted">{def.description}</p>
                    <div className="w-full h-1.5 bg-surface rounded-full overflow-hidden mt-2">
                      <div
                        className={`h-full ${score !== null ? 'bg-warn' : 'bg-line'}`}
                        style={{ width: `${score !== null ? score : 0}%` }}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onStartScenario(targetScenario.id)}
                    className="px-3.5 py-2 bg-surface hover:bg-surface-hover text-ink border border-line-strong text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    تدرب عليها الآن
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Achievements & Activity Summary */}
        <div className="lg:col-span-5 bg-surface border border-line-subtle rounded-2xl p-7 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-ink">آخر الإنجازات والنشاط</h2>
              <button
                type="button"
                onClick={() => onNavigateTab('achievements')}
                className="text-xs text-accent hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                جميع الأوسمة ({unlockedAchievements.length}/{ACHIEVEMENTS_CATALOG.length}) ←
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="bg-canvas border border-line rounded-xl p-3">
                <div className="text-xl font-bold font-mono-num text-ink">
                  {profile.completedScenarioIds.length}
                </div>
                <div className="text-xs text-muted mt-0.5">مواقف مكتملة</div>
              </div>
              <div className="bg-canvas border border-line rounded-xl p-3">
                <div className="text-xl font-bold font-mono-num text-accent">
                  {profile.completedLessonIds.length}
                </div>
                <div className="text-xs text-muted mt-0.5">مفاهيم أكاديمية</div>
              </div>
              <div className="bg-canvas border border-line rounded-xl p-3">
                <div className="text-xl font-bold font-mono-num text-ok">
                  {profile.completedExerciseIds.length}
                </div>
                <div className="text-xs text-muted mt-0.5">تدريبات مختبر</div>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              {unlockedAchievements.length > 0 ? (
                unlockedAchievements.slice(0, 3).map((ach) => (
                  <div
                    key={ach.id}
                    className="bg-canvas border border-line rounded-lg p-3 flex items-center justify-between"
                  >
                    <div>
                      <div className="text-sm font-bold text-accent">{ach.title}</div>
                      <div className="text-xs text-muted">{ach.description}</div>
                    </div>
                    <span className="font-mono-num text-xs text-ok font-bold">
                      +{ach.xpReward} XP
                    </span>
                  </div>
                ))
              ) : (
                <div className="bg-canvas border border-line rounded-lg p-4 text-xs text-muted">
                  أكمل أول سيناريو تفاعلي لفتح وسام «ضبط البوصلة الأولى» وبدء سجل الأوسمة المعرفية.
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-line flex items-center justify-between">
            <span className="text-xs text-muted">
              استكشف مكتبة السيناريوهات الـ25 الكاملة
            </span>
            <button
              type="button"
              onClick={() => onNavigateTab('journey')}
              className="text-xs font-bold text-accent hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              فتح رحلة القرارات ←
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
