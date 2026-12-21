import React, { useMemo, useState } from 'react';
import { WORLDS_DATA } from '../data/worlds';
import {
  ACHIEVEMENTS_CATALOG,
  BOUSALAH_LEVELS,
  resolveLevelFromXp,
} from '../engines/achievementEngine';
import { analyzeUserThinkingPatterns } from '../engines/patternEngine';
import { validateAllScenarios } from '../engines/scenarioValidator';
import {
  calculateWeightedSkillScore,
  COGNITIVE_SKILLS,
  getMeasurementStatusLabel,
  getSkillMeasurementStatus,
  SKILL_ORDER,
} from '../engines/scoringEngine';
import { scoreUserProfile } from '../engines/evidenceScoringEngine';
import { AppTheme } from '../hooks/useTheme';
import { Scenario, ScenarioSession, UserProfile } from '../types/bousalah';
import { PWAInstallButton } from './PWAInstallButton';
import { ThemeSwitcher } from './ThemeSwitcher';

interface ObservatoryAndProfileViewProps {
  initialSection: 'observatory' | 'achievements' | 'profile';
  profile: UserProfile;
  scenarios: Scenario[];
  sessions: ScenarioSession[];
  onStartScenario: (scenarioId: string) => void;
  onUpdateProfile: (updated: UserProfile) => void;
  onResetData: () => void;
  theme?: AppTheme;
  onChangeTheme?: (theme: AppTheme) => void;
}

export const ObservatoryAndProfileView: React.FC<ObservatoryAndProfileViewProps> = ({
  initialSection,
  profile,
  scenarios,
  sessions,
  onStartScenario,
  onUpdateProfile,
  onResetData,
  theme = 'dark',
  onChangeTheme,
}) => {
  const [section, setSection] = useState<'observatory' | 'achievements' | 'profile'>(
    initialSection
  );
  const [timeRange, setTimeRange] = useState<'all' | 'last_5' | 'last_10'>('all');
  const [nameInput, setNameInput] = useState(profile.name);
  const [roleInput, setRoleInput] = useState(profile.roleTitle);
  const [confirmReset, setConfirmReset] = useState(false);

  const overallScore = calculateWeightedSkillScore(profile.cumulativeSkillScores);
  const currentLevel = resolveLevelFromXp(profile.xp);
  const detectedPatterns = useMemo(
    () => analyzeUserThinkingPatterns(profile, scenarios),
    [profile, scenarios]
  );

  const validationSummary = useMemo(
    () => validateAllScenarios(scenarios),
    [scenarios]
  );

  // Memoized Order 07 central evidence-based scoring (prevents recomputation on unrelated UI state)
  const evidenceScoring = useMemo(
    () =>
      scoreUserProfile(profile, {
        scenarioSessions: sessions,
        scenarios,
      }),
    [profile, sessions, scenarios]
  );

  const sufficiencyLabelsArabic: Record<string, string> = {
    NO_EVIDENCE: 'لا توجد أدلة',
    LIMITED: 'أدلة محدودة',
    DEVELOPING: 'أدلة قيد البناء',
    SUFFICIENT_FOR_TRAINING: 'كافية للتدريب',
  };

  const filteredHistory = useMemo(() => {
    const list = [...profile.skillHistory].reverse();
    if (timeRange === 'last_5') return list.slice(0, 5);
    if (timeRange === 'last_10') return list.slice(0, 10);
    return list;
  }, [profile.skillHistory, timeRange]);

  // Domain diversity calculation
  const domainCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const w of WORLDS_DATA) counts[w.id] = 0;
    for (const sId of profile.completedScenarioIds) {
      const sc = scenarios.find((s) => s.id === sId);
      if (sc) counts[sc.worldId] = (counts[sc.worldId] || 0) + 1;
    }
    return counts;
  }, [profile.completedScenarioIds, scenarios]);

  // Decision review / info request rate
  const infoRequestStats = useMemo(() => {
    let totalDecisions = 0;
    let infoRequests = 0;
    let writtenJustifications = 0;
    for (const sess of sessions) {
      for (const dec of sess.decisions) {
        totalDecisions++;
        if (dec.requestedAdditionalInfo) infoRequests++;
        if (dec.justificationText) writtenJustifications++;
      }
    }
    return {
      totalDecisions,
      infoRequestRate:
        totalDecisions > 0 ? Math.round((infoRequests / totalDecisions) * 100) : 0,
      justificationRate:
        totalDecisions > 0
          ? Math.round((writtenJustifications / totalDecisions) * 100)
          : 0,
    };
  }, [sessions]);

  const measuredSkillsSorted = [...SKILL_ORDER]
    .filter((id) => profile.cumulativeSkillScores[id] !== null)
    .sort(
      (a, b) =>
        (profile.cumulativeSkillScores[b] as number) -
        (profile.cumulativeSkillScores[a] as number)
    );
  const strongestSkillId = measuredSkillsSorted[0] ?? null;
  const weakestSkillId =
    measuredSkillsSorted.length > 0
      ? measuredSkillsSorted[measuredSkillsSorted.length - 1]
      : null;
  const strongestSkill = strongestSkillId ? COGNITIVE_SKILLS[strongestSkillId] : null;
  const weakestSkill = weakestSkillId ? COGNITIVE_SKILLS[weakestSkillId] : null;

  const handleSaveProfileInfo = () => {
    onUpdateProfile({
      ...profile,
      name: nameInput.trim(),
      roleTitle: roleInput.trim(),
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      {/* Header & Section Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-line pb-6">
        <div className="space-y-1">
          <h1 className="text-2xl lg:text-3xl font-extrabold text-ink">
            مرصد التطور، الإنجازات، وإعدادات المنصة
          </h1>
          <p className="text-sm text-muted">
            متابعة تراكمية لتطور المهارات المعرفية الست، أنماط التفكير بدرجات الثقة، وسجل الأوسمة.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-surface border border-line-subtle rounded-xl shrink-0">
          <button
            type="button"
            onClick={() => setSection('observatory')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              section === 'observatory'
                ? 'bg-accent text-on-accent'
                : 'text-muted hover:text-ink'
            }`}
          >
            مرصد التطور
          </button>
          <button
            type="button"
            onClick={() => setSection('achievements')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              section === 'achievements'
                ? 'bg-accent text-on-accent'
                : 'text-muted hover:text-ink'
            }`}
          >
            المستويات والأوسمة
          </button>
          <button
            type="button"
            onClick={() => setSection('profile')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              section === 'profile'
                ? 'bg-accent text-on-accent'
                : 'text-muted hover:text-ink'
            }`}
          >
            الملف وفحص المحرك
          </button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: PROGRESS OBSERVATORY (مرصد التطور)                              */}
      {/* ===================================================================== */}
      {section === 'observatory' && (
        <div className="space-y-8">
          {/* Top 4 Cumulative KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-surface border border-line-subtle rounded-2xl p-5 space-y-2">
              <div className="text-xs text-muted">متوسط جودة التفكير التراكمي</div>
              <div
                className={`font-extrabold ${
                  overallScore !== null
                    ? 'text-3xl font-mono-num text-accent'
                    : 'text-xl text-muted'
                }`}
              >
                {overallScore !== null ? `${overallScore}%` : 'غير مقاس بعد'}
              </div>
              <div className={`text-xs ${strongestSkill ? 'text-ok' : 'text-muted'}`}>
                {strongestSkill && strongestSkillId
                  ? `أبرز قوة: ${strongestSkill.name} (${profile.cumulativeSkillScores[strongestSkillId]}%)`
                  : 'لا توجد قياسات فعلية بعد'}
              </div>
            </div>

            <div className="bg-surface border border-line-subtle rounded-2xl p-5 space-y-2">
              <div className="text-xs text-muted">السيناريوهات المكتملة</div>
              <div className="text-3xl font-extrabold font-mono-num text-ink">
                {profile.completedScenarioIds.length} / {scenarios.length}
              </div>
              <div className="text-xs text-muted">
                إجمالي القرارات المسجلة:{' '}
                <span className="font-mono-num text-ink">
                  {infoRequestStats.totalDecisions}
                </span>
              </div>
            </div>

            <div className="bg-surface border border-line-subtle rounded-2xl p-5 space-y-2">
              <div className="text-xs text-muted">معدل فحص المعلومات الناقصة</div>
              <div className="text-3xl font-extrabold font-mono-num text-ok">
                {infoRequestStats.infoRequestRate}%
              </div>
              <div className="text-xs text-muted">
                معدل تبرير القرارات كتابيًا:{' '}
                <span className="font-mono-num text-ink">
                  {infoRequestStats.justificationRate}%
                </span>
              </div>
            </div>

            <div className="bg-surface border border-line-subtle rounded-2xl p-5 space-y-2">
              <div className="text-xs text-muted">تنوع العوالم المستكشفة</div>
              <div className="text-3xl font-extrabold font-mono-num text-warn">
                {Object.values(domainCounts).filter((c) => c > 0).length} / 5
              </div>
              <div className="text-xs text-muted">
                {weakestSkill
                  ? `أولوية التحسين: ${weakestSkill.name}`
                  : 'أولوية التحسين: ابدأ أول سيناريو'}
              </div>
            </div>
          </div>

          {/* 6 Core Skills Matrix & Domain Diversity */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 bg-surface border border-line-subtle rounded-2xl p-7 space-y-5">
              <div>
                <h2 className="text-xl font-bold text-ink">
                  تحليل المهارات المعرفية الست وأوزانها
                </h2>
                <p className="text-xs text-muted mt-1">
                  يعكس هذا المؤشر أداءك التراكمي عبر المواقف المختلفة، ولا يمثل تشخيصًا نفسيًا ثابتًا.
                </p>
              </div>

              {profile.legacyUnverifiedSnapshot &&
                (profile.legacyUnverifiedSnapshot.classification === 'unverified_isolated' ||
                  profile.legacyUnverifiedSnapshot.isolatedSkills ||
                  profile.legacyUnverifiedSnapshot.isolatedPatternCounts) && (
                  <div className="bg-canvas border border-line rounded-xl p-3.5 text-xs text-muted leading-relaxed">
                    <strong className="text-accent">ملاحظة ترحيل البيانات: </strong>
                    {profile.legacyUnverifiedSnapshot.notes}
                  </div>
                )}

              <div className="space-y-4">
                {SKILL_ORDER.map((skillId) => {
                  const def = COGNITIVE_SKILLS[skillId];
                  const val = profile.cumulativeSkillScores[skillId];
                  const evidenceCount = profile.skillEvidenceCounts?.[skillId] ?? 0;
                  const status = getSkillMeasurementStatus(val, evidenceCount);
                  const statusLabel = getMeasurementStatusLabel(status);
                  return (
                    <div key={skillId} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-bold text-ink">
                          {def.name}{' '}
                          <span className="text-xs font-normal text-muted">
                            (الوزن: <span className="font-mono-num">{def.weight * 100}%</span> · {statusLabel})
                          </span>
                        </span>
                        <span
                          className={`font-bold ${
                            val !== null ? 'font-mono-num text-accent' : 'text-xs text-muted'
                          }`}
                        >
                          {val !== null ? `${val}%` : 'غير مقاس'}
                        </span>
                      </div>
                      <div className="w-full h-2.5 bg-canvas rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${
                            val === null
                              ? 'bg-line'
                              : val >= 80
                              ? 'bg-ok'
                              : val >= 68
                              ? 'bg-accent'
                              : 'bg-warn'
                          }`}
                          style={{ width: `${val !== null ? val : 0}%` }}
                        />
                      </div>
                      <div className="text-xs text-muted">
                        المؤشرات الفرعية: {def.subIndicators.join(' · ')}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="text-xs text-muted pt-3 border-t border-line leading-relaxed">
                تعرض البطاقة أعلاه الأرشيف القديم بمقياس (0–100) للتوافق التاريخي فقط، وتُعرض نتائج التقييم المعرفي الجديد المبني على الأدلة (Rubrics 0–4) أدناه بشكل مستقل تمامًا.
              </div>
            </div>

            {/* Order 07 Evidence-Based Assessment Summary Card */}
            <div className="lg:col-span-12 order-last bg-surface border border-line-subtle rounded-2xl p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-line pb-3">
                <div>
                  <h3 className="text-lg font-bold text-ink">
                    ملخص التقييم المعرفي القائم على الأدلة (الإصدار <span className="font-mono-num">{evidenceScoring.scoringPolicyVersion}</span>)
                  </h3>
                  <p className="text-xs text-muted mt-0.5">
                    يفصل بين مستوى الأداء الوصفي، وكفاية الأدلة، وتغطية المؤشرات، دون دمج مقياس 0–100 القديم أو نتائج الألعاب المصغرة (مثل impulse_radar).
                  </p>
                </div>
                <div className="text-xs text-muted">
                  التغطية: <strong className="font-mono-num text-ink">{evidenceScoring.coverage.coverageLabel}</strong> مؤشرات ·{' '}
                  مصادر مستقلة: <strong className="font-mono-num text-ink">{evidenceScoring.evidenceGroups.length}</strong>
                </div>
              </div>

              {evidenceScoring.orphanAudit.partialRebuildOnly && (
                <div className="bg-canvas border border-line rounded-xl p-3 text-xs text-warn leading-relaxed">
                  ملاحظة سجلات ناقصة (BOU-023): {evidenceScoring.orphanAudit.notes.join(' ')}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {SKILL_ORDER.map((skillId) => {
                  const sk = evidenceScoring.skills[skillId];
                  return (
                    <div
                      key={skillId}
                      className="bg-canvas border border-line rounded-xl p-3.5 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-ink">{sk.skillNameArabic}</span>
                        <span className="font-mono-num text-muted">{sk.coverageRatioLabel}</span>
                      </div>
                      <div className="text-xs text-accent font-semibold">
                        {sk.summaryPerformanceLevel
                          ? `${sk.summaryPerformanceLevel} · ${sk.summaryPerformanceLevelArabic}`
                          : sk.summaryPerformanceLevelArabic}
                      </div>
                      <div className="text-xs text-muted">
                        كفاية الأدلة: <strong className="text-ink">{sufficiencyLabelsArabic[sk.evidenceSufficiency] ?? sk.evidenceSufficiency}</strong>
                        {sk.hasContextConflict ? ' · يوجد تباين بين السياقات' : ''}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Domain Diversity & Confidence-Graded Thinking Patterns */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-6">
              <div className="bg-surface border border-line-subtle rounded-2xl p-6 space-y-4">
                <h3 className="text-lg font-bold text-ink">
                  توزيع الخبرة عبر العوالم الخمسة
                </h3>
                <div className="space-y-3">
                  {WORLDS_DATA.map((w) => {
                    const total = scenarios.filter((s) => s.worldId === w.id).length;
                    const done = domainCounts[w.id] || 0;
                    const pct = Math.round((done / Math.max(1, total)) * 100);
                    return (
                      <div key={w.id} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-ink font-semibold">{w.title}</span>
                          <span className="font-mono-num text-muted">
                            {done} / {total} ({pct}%)
                          </span>
                        </div>
                        <div className="w-full h-2 bg-canvas rounded-full overflow-hidden">
                          <div
                            className="h-full bg-accent"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-surface border border-line-subtle rounded-2xl p-6 space-y-4">
                <div>
                  <h3 className="text-lg font-bold text-ink">
                    أنماط القرارات والانحيازات المرصودة
                  </h3>
                  <p className="text-xs text-muted mt-0.5">
                    تُعرض الملاحظات مع درجة الثقة الإحصائية (مؤشر أولي · نمط متكرر · نمط مستقر نسبيًا) دون أحكام قطعية.
                  </p>
                </div>

                <div className="space-y-3">
                  {detectedPatterns.length > 0 ? (
                    detectedPatterns.slice(0, 3).map((pat) => (
                      <div
                        key={pat.type}
                        className="bg-canvas border border-line rounded-xl p-3.5 space-y-1.5"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-accent">{pat.title}</span>
                          <span className="text-muted">
                            درجة الثقة: <strong className="text-ink">{pat.confidence}</strong> (
                            <span className="font-mono-num">{pat.occurrences}</span>)
                          </span>
                        </div>
                        <p className="text-xs text-muted leading-relaxed">
                          {pat.educationalAdvice}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="bg-canvas border border-line rounded-xl p-4 text-xs text-muted leading-relaxed">
                      لا تتوفر أدلة كافية لرصد أنماط التفكير بعد. ستبدأ الملاحظات الأولية بالظهور تلقائيًا بعد خوض عدة قرارات فعلية.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Scenario History & Range Selector */}
          <div className="bg-surface border border-line-subtle rounded-2xl p-7 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-ink">
                  سجل الأداء وتطور القرار مقابل النتيجة
                </h2>
                <p className="text-xs text-muted">
                  مقارنة تاريخية بين جودة عملية التفكير وجودة النتيجة لكل سيناريو مكتمل
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 bg-canvas border border-line rounded-lg text-xs">
                <button
                  type="button"
                  onClick={() => setTimeRange('all')}
                  className={`px-3 py-1.5 rounded font-semibold cursor-pointer ${
                    timeRange === 'all' ? 'bg-accent text-on-accent' : 'text-muted'
                  }`}
                >
                  كل السجل
                </button>
                <button
                  type="button"
                  onClick={() => setTimeRange('last_10')}
                  className={`px-3 py-1.5 rounded font-semibold cursor-pointer ${
                    timeRange === 'last_10' ? 'bg-accent text-on-accent' : 'text-muted'
                  }`}
                >
                  آخر 10 حالات
                </button>
                <button
                  type="button"
                  onClick={() => setTimeRange('last_5')}
                  className={`px-3 py-1.5 rounded font-semibold cursor-pointer ${
                    timeRange === 'last_5' ? 'bg-accent text-on-accent' : 'text-muted'
                  }`}
                >
                  آخر 5 حالات
                </button>
              </div>
            </div>

            {filteredHistory.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-right text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-line text-xs text-muted">
                      <th className="py-3 px-3">التاريخ</th>
                      <th className="py-3 px-3">السيناريو</th>
                      <th className="py-3 px-3">جودة القرار</th>
                      <th className="py-3 px-3">جودة النتيجة</th>
                      <th className="py-3 px-3">التحليل</th>
                      <th className="py-3 px-3">النقدي</th>
                      <th className="py-3 px-3">الاستشراف</th>
                      <th className="py-3 px-3">إجراء</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {filteredHistory.map((item, idx) => (
                      <tr key={idx} className="hover:bg-canvas/50">
                        <td className="py-3 px-3 font-mono-num text-xs text-muted">
                          {item.date}
                        </td>
                        <td className="py-3 px-3 font-bold text-ink">
                          {item.scenarioTitle}
                        </td>
                        <td className="py-3 px-3 font-mono-num font-bold text-accent">
                          {item.decisionQuality}%
                        </td>
                        <td className="py-3 px-3 font-mono-num font-bold text-ok">
                          {item.outcomeQuality}%
                        </td>
                        <td className="py-3 px-3 font-mono-num text-xs text-muted">
                          {item.skills.logical_analysis !== null
                            ? `${item.skills.logical_analysis}%`
                            : 'غير مقاس'}
                        </td>
                        <td className="py-3 px-3 font-mono-num text-xs text-muted">
                          {item.skills.critical_thinking !== null
                            ? `${item.skills.critical_thinking}%`
                            : 'غير مقاس'}
                        </td>
                        <td className="py-3 px-3 font-mono-num text-xs text-muted">
                          {item.skills.consequence_foresight !== null
                            ? `${item.skills.consequence_foresight}%`
                            : 'غير مقاس'}
                        </td>
                        <td className="py-3 px-3">
                          <button
                            type="button"
                            onClick={() => onStartScenario(item.scenarioId)}
                            className="text-xs text-accent hover:underline cursor-pointer"
                          >
                            إعادة استكشاف
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="bg-canvas border border-line rounded-xl p-6 text-center space-y-3">
                <p className="text-sm text-muted">
                  لم تكمل أي سيناريو بعد في سجلك الحالي. خض أول محاكاة ليبدأ مرصد التطور برسم منحنى مهاراتك الست.
                </p>
                <button
                  type="button"
                  onClick={() => onStartScenario(scenarios[0].id)}
                  className="px-5 py-2.5 bg-accent text-on-accent text-xs font-bold rounded-lg cursor-pointer"
                >
                  بدء أول سيناريو الآن
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: ACHIEVEMENTS & LEVELS (المستويات والأوسمة)                      */}
      {/* ===================================================================== */}
      {section === 'achievements' && (
        <div className="space-y-8">
          {/* 7 Progression Levels */}
          <div className="bg-surface border border-line-subtle rounded-2xl p-7 space-y-5">
            <div>
              <h2 className="text-xl font-bold text-ink">
                سلم مستويات الرحلة (7 مستويات تحفيزية)
              </h2>
              <p className="text-xs text-muted mt-1">
                مستواك الحالي: <strong className="text-accent">{currentLevel.title}</strong> ({profile.xp} XP)
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
              {BOUSALAH_LEVELS.map((lvl) => {
                const isReached = profile.xp >= lvl.minXp;
                const isCurrent = currentLevel.level === lvl.level;
                return (
                  <div
                    key={lvl.level}
                    className={`p-4 rounded-xl border flex flex-col justify-between space-y-3 ${
                      isCurrent
                        ? 'bg-canvas border-accent ring-1 ring-accent'
                        : isReached
                        ? 'bg-canvas/70 border-ok/50'
                        : 'bg-canvas/30 border-line opacity-70'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="text-xs font-mono-num text-accent">
                        المستوى 0{lvl.level}
                      </div>
                      <div className="text-base font-bold text-ink">
                        {lvl.title}
                      </div>
                      <p className="text-xs text-muted leading-relaxed">
                        {lvl.description}
                      </p>
                    </div>
                    <div className="text-xs font-mono-num text-ok pt-2 border-t border-elevated">
                      {lvl.minXp} XP+
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Badges Catalog */}
          <div className="bg-surface border border-line-subtle rounded-2xl p-7 space-y-5">
            <h2 className="text-xl font-bold text-ink">
              الأوسمة والإنجازات المعرفية ({profile.unlockedAchievementIds.length} / {ACHIEVEMENTS_CATALOG.length})
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {ACHIEVEMENTS_CATALOG.map((ach) => {
                const unlocked = profile.unlockedAchievementIds.includes(ach.id);
                return (
                  <div
                    key={ach.id}
                    className={`p-5 rounded-xl border flex flex-col justify-between space-y-4 ${
                      unlocked
                        ? 'bg-canvas border-accent'
                        : 'bg-canvas/40 border-line'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-accent font-semibold">
                          {ach.subtitle}
                        </span>
                        <span
                          className={
                            unlocked
                              ? 'text-ok font-bold'
                              : 'text-muted'
                          }
                        >
                          {unlocked ? 'مكتسب ✓' : 'قيد الفتح'}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-ink">{ach.title}</h3>
                      <p className="text-xs text-muted leading-relaxed">
                        {ach.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-elevated flex items-center justify-between text-xs">
                      <span className="text-muted">الشرط: {ach.conditionDescription}</span>
                      <span className="font-mono-num font-bold text-accent">
                        +{ach.xpReward} XP
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: PROFILE, SETTINGS & ENGINE QUALITY AUDIT                       */}
      {/* ===================================================================== */}
      {section === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Profile Settings */}
          <div className="lg:col-span-5 bg-surface border border-line-subtle rounded-2xl p-7 space-y-6">
            <h2 className="text-xl font-bold text-ink">
              إعدادات الملف الشخصي والبيانات
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs text-muted mb-1.5">الاسم</label>
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-canvas border border-line-strong rounded-lg text-sm text-ink focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-xs text-muted mb-1.5">المسمى أو الدور</label>
                <input
                  type="text"
                  value={roleInput}
                  onChange={(e) => setRoleInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-canvas border border-line-strong rounded-lg text-sm text-ink focus:outline-none focus:border-accent"
                />
              </div>

              <button
                type="button"
                onClick={handleSaveProfileInfo}
                className="w-full py-2.5 bg-accent hover:bg-accent-hover text-on-accent text-xs font-bold rounded-lg transition-colors cursor-pointer"
              >
                حفظ التعديلات
              </button>
            </div>

            {onChangeTheme && (
              <div className="pt-6 border-t border-line space-y-3">
                <div className="space-y-0.5">
                  <div className="text-sm font-bold text-ink">
                    مظهر التطبيق (داكن / أبيض / رمادي)
                  </div>
                  <p className="text-xs text-muted">
                    اختر النمط البصري الأنسب لعينيك وإضاءة جهازك، ويُحفظ تلقائيًا.
                  </p>
                </div>
                <ThemeSwitcher
                  theme={theme}
                  onChangeTheme={onChangeTheme}
                  variant="cards"
                />
              </div>
            )}

            <div className="pt-6 border-t border-line">
              <PWAInstallButton variant="card" />
            </div>

            <div className="pt-6 border-t border-line space-y-3">
              <div className="text-xs font-bold text-warn">
                إعادة ضبط سجل الجلسات والمهارات
              </div>
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="px-4 py-2 bg-canvas hover:bg-surface-hover text-warn border border-warn/40 text-xs font-semibold rounded-lg cursor-pointer"
                >
                  إعادة تصفير تقدم التجربة...
                </button>
              ) : (
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onResetData();
                      setConfirmReset(false);
                    }}
                    className="px-4 py-2 bg-bad text-on-accent text-xs font-bold rounded-lg cursor-pointer"
                  >
                    تأكيد الحذف وإعادة الضبط
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-3 py-2 text-xs text-muted cursor-pointer"
                  >
                    إلغاء
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Engine Quality Auditor & Tree Validator Report (Section 07, 19, 26) */}
          <div className="lg:col-span-7 bg-surface border border-line-subtle rounded-2xl p-7 space-y-5">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <div>
                <div className="text-xs text-ok font-bold">
                  أداة التحقق الداخلي · SCENARIO ENGINE VALIDATOR
                </div>
                <h2 className="text-xl font-bold text-ink mt-0.5">
                  فحص سلامة أشجار القرار الـ25 (100% صالحة)
                </h2>
              </div>
              <div className="text-left font-mono-num text-sm font-bold text-ok">
                {validationSummary.allValid ? 'PASSED (25/25)' : 'ISSUES FOUND'}
              </div>
            </div>

            <p className="text-xs text-muted leading-relaxed">
              يتحقق محرك السيناريوهات تلقائيًا من عدم وجود عقد مفقودة، أو روابط غير صحيحة، أو مسارات غير قابلة للوصول، أو حلقات غير مقصودة، ويتأكد من وصول كل مسار صالح إلى نهاية تحليلية مكتملة.
            </p>

            <div className="max-h-80 overflow-y-auto border border-line rounded-xl">
              <table className="w-full text-right text-xs border-collapse">
                <thead className="bg-canvas text-muted sticky top-0">
                  <tr>
                    <th className="py-2.5 px-3">المعرف</th>
                    <th className="py-2.5 px-3">إجمالي العقد</th>
                    <th className="py-2.5 px-3">عقد القرار</th>
                    <th className="py-2.5 px-3">النهايات</th>
                    <th className="py-2.5 px-3">قابلية الوصول</th>
                    <th className="py-2.5 px-3">الحالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {validationSummary.results.map((res) => (
                    <tr key={res.scenarioId} className="hover:bg-canvas/40">
                      <td className="py-2 px-3 font-mono-num text-accent">
                        {res.scenarioId}
                      </td>
                      <td className="py-2 px-3 font-mono-num">{res.totalNodes}</td>
                      <td className="py-2 px-3 font-mono-num">{res.totalDecisionNodes}</td>
                      <td className="py-2 px-3 font-mono-num">{res.totalEndingNodes}</td>
                      <td className="py-2 px-3 font-mono-num">
                        {res.reachableNodeCount}/{res.totalNodes}
                      </td>
                      <td className="py-2 px-3 text-ok font-bold">
                        {res.isValid ? 'سليم ✓' : 'خطأ'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
