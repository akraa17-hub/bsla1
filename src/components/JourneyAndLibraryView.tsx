import React, { useMemo, useState } from 'react';
import { WORLDS_DATA } from '../data/worlds';
import { COGNITIVE_SKILLS, SKILL_ORDER } from '../engines/scoringEngine';
import {
  CognitiveSkillId,
  Scenario,
  ScenarioSession,
  UserProfile,
  WorldId,
} from '../types/bousalah';

interface JourneyAndLibraryViewProps {
  profile: UserProfile;
  scenarios: Scenario[];
  sessions: ScenarioSession[];
  onStartScenario: (scenarioId: string, forceNewAttempt?: boolean) => void;
  onOpenGenerator?: (tab: 'adaptive' | 'real_life' | 'vault') => void;
}

export const JourneyAndLibraryView: React.FC<JourneyAndLibraryViewProps> = ({
  profile,
  scenarios,
  sessions,
  onStartScenario,
  onOpenGenerator,
}) => {
  const [viewMode, setViewMode] = useState<'worlds' | 'library'>('worlds');
  const [selectedWorldId, setSelectedWorldId] = useState<WorldId>('professional');
  const [inspectedScenario, setInspectedScenario] = useState<Scenario | null>(null);

  // Library Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [domainFilter, setDomainFilter] = useState<WorldId | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<number | 'all'>('all');
  const [skillFilter, setSkillFilter] = useState<CognitiveSkillId | 'all'>('all');
  const [durationFilter, setDurationFilter] = useState<'all' | 'short' | 'deep'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'in_progress' | 'unplayed'>('all');

  const selectedWorld =
    WORLDS_DATA.find((w) => w.id === selectedWorldId) || WORLDS_DATA[0];

  const worldScenarios = useMemo(
    () => scenarios.filter((s) => s.worldId === selectedWorldId),
    [scenarios, selectedWorldId]
  );

  const getScenarioStatus = (scenarioId: string) => {
    const inProg = sessions.find(
      (sess) => sess.scenarioId === scenarioId && sess.status === 'in_progress'
    );
    if (inProg) return 'in_progress';
    if (profile.completedScenarioIds.includes(scenarioId)) return 'completed';
    return 'unplayed';
  };

  const getScenarioBestSession = (scenarioId: string) => {
    const completed = sessions.filter(
      (s) => s.scenarioId === scenarioId && s.status === 'completed'
    );
    if (completed.length === 0) return null;
    return completed.sort(
      (a, b) => (b.finalDecisionQuality || 0) - (a.finalDecisionQuality || 0)
    )[0];
  };

  const filteredLibraryScenarios = useMemo(() => {
    return scenarios.filter((s) => {
      if (domainFilter !== 'all' && s.worldId !== domainFilter) return false;
      if (difficultyFilter !== 'all' && s.difficulty !== difficultyFilter) return false;
      if (skillFilter !== 'all' && !s.targetSkills.includes(skillFilter)) return false;
      if (durationFilter === 'short' && s.estimatedMinutes > 4) return false;
      if (durationFilter === 'deep' && s.estimatedMinutes <= 4) return false;

      const status = getScenarioStatus(s.id);
      if (statusFilter !== 'all' && status !== statusFilter) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const matchTitle = s.title.toLowerCase().includes(q);
        const matchSub = s.subtitle.toLowerCase().includes(q);
        const matchType = s.decisionType.toLowerCase().includes(q);
        if (!matchTitle && !matchSub && !matchType) return false;
      }

      return true;
    });
  }, [
    scenarios,
    domainFilter,
    difficultyFilter,
    skillFilter,
    durationFilter,
    statusFilter,
    searchQuery,
    sessions,
    profile.completedScenarioIds,
  ]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      {/* Header & Mode Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-line pb-6">
        <div className="space-y-1">
          <h1 className="text-2xl lg:text-3xl font-extrabold text-ink">
            رحلة القرارات ومكتبة السيناريوهات
          </h1>
          <p className="text-sm text-muted">
            استكشف العوالم الخمسة بتدرجها المعرفي، أو ابحث وصفِّ بين جميع الحالات الـ25 حسب المهارة والصعوبة والوقت.
          </p>
        </div>

        {/* Interactive Mode Segmented Control + AI Generator Button */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {onOpenGenerator && (
            <button
              type="button"
              onClick={() => onOpenGenerator('real_life')}
              className="px-4 py-2.5 bg-canvas hover:bg-surface-hover text-accent border border-accent/60 text-xs font-bold rounded-xl transition-colors whitespace-nowrap cursor-pointer"
            >
              + توليد سيناريو ذكي / محاكاة مشكلة واقعية
            </button>
          )}
          <div className="flex items-center gap-1 p-1 bg-surface border border-line-subtle rounded-xl shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('worlds')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'worlds'
                  ? 'bg-accent text-on-accent'
                  : 'text-muted hover:text-ink'
              }`}
            >
              العوالم الخمسة ({WORLDS_DATA.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode('library')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'library'
                  ? 'bg-accent text-on-accent'
                  : 'text-muted hover:text-ink'
              }`}
            >
              مكتبة السيناريوهات الشاملة ({scenarios.length})
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'worlds' ? (
        <div className="space-y-8">
          {/* 5 Worlds Selector Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {WORLDS_DATA.map((world) => {
              const isSelected = world.id === selectedWorldId;
              const worldTotal = scenarios.filter((s) => s.worldId === world.id).length;
              const worldDone = scenarios.filter(
                (s) =>
                  s.worldId === world.id &&
                  profile.completedScenarioIds.includes(s.id)
              ).length;

              return (
                <button
                  key={world.id}
                  type="button"
                  onClick={() => setSelectedWorldId(world.id)}
                  className={`p-5 rounded-2xl border text-right transition-all flex flex-col justify-between space-y-4 cursor-pointer ${
                    isSelected
                      ? 'bg-surface border-accent shadow-sm'
                      : 'bg-surface/60 border-line hover:border-line-hover'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="text-xs font-mono-num text-accent">
                      العالم {world.number} · {world.englishTitle}
                    </div>
                    <div className="text-lg font-extrabold text-ink">
                      {world.title}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-line flex items-center justify-between text-xs text-muted">
                    <span>الإنجاز</span>
                    <span className="font-mono-num text-ink font-bold">
                      {worldDone} / {worldTotal}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected World Details Banner */}
          <div className="bg-surface border border-line-subtle rounded-2xl p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-3">
              <div className="text-xs text-accent font-semibold">
                العالم {selectedWorld.number} · {selectedWorld.englishTitle}
              </div>
              <h2 className="text-2xl font-extrabold text-ink">
                {selectedWorld.title}
              </h2>
              <p className="text-sm text-muted leading-relaxed">
                {selectedWorld.description}
              </p>
              <div className="text-xs text-ink/90 pt-1">
                السؤال المحوري: «{selectedWorld.philosophicalQuestion}»
              </div>
            </div>

            <div className="lg:col-span-4 bg-canvas border border-line rounded-xl p-5 space-y-3">
              <div className="text-xs font-bold text-accent">
                المهارات المعرفية المستهدفة في هذا العالم:
              </div>
              <div className="space-y-2 text-xs text-ink">
                {selectedWorld.primarySkills.map((sk) => (
                  <div key={sk} className="flex items-center justify-between">
                    <span>{COGNITIVE_SKILLS[sk].name}</span>
                    <span className="font-mono-num text-muted">
                      {profile.cumulativeSkillScores[sk] !== null
                        ? `مستواك: ${profile.cumulativeSkillScores[sk]}%`
                        : 'غير مقاس'}
                    </span>
                  </div>
                ))}
              </div>
              <div className="pt-2 border-t border-elevated text-xs text-muted">
                الموضوعات: {selectedWorld.topics.join(' · ')}
              </div>
            </div>
          </div>

          {/* Scenarios Grid in Selected World */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {worldScenarios.map((scenario, idx) => {
              const status = getScenarioStatus(scenario.id);
              const bestSession = getScenarioBestSession(scenario.id);

              return (
                <div
                  key={scenario.id}
                  className="bg-surface border border-line-subtle hover:border-accent/60 rounded-2xl p-6 flex flex-col justify-between space-y-5 transition-colors"
                >
                  <div className="space-y-3">
                    {/* Unboxed Metadata Line */}
                    <div className="flex items-center justify-between text-xs text-muted">
                      <span>
                        المحطة <span className="font-mono-num">0{idx + 1}</span> · صعوبة{' '}
                        <span className="font-mono-num">{scenario.difficulty}/5</span> ·{' '}
                        <span className="font-mono-num">{scenario.estimatedMinutes}</span> د
                      </span>
                      <span
                        className={
                          status === 'completed'
                            ? 'text-ok font-bold'
                            : status === 'in_progress'
                            ? 'text-warn font-bold'
                            : 'text-muted'
                        }
                      >
                        {status === 'completed'
                          ? 'مكتمل ✓'
                          : status === 'in_progress'
                          ? 'قيد التقدم'
                          : 'متاح للبدء'}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-ink leading-snug">
                      {scenario.title}
                    </h3>
                    <p className="text-xs text-accent">{scenario.subtitle}</p>
                    <p className="text-sm text-muted line-clamp-3 leading-relaxed">
                      {scenario.initialSituation}
                    </p>
                  </div>

                  <div className="space-y-4 pt-3 border-t border-line">
                    <div className="text-xs text-muted">
                      المهارات:{' '}
                      {scenario.targetSkills
                        .map((sk) => COGNITIVE_SKILLS[sk].name)
                        .join(' · ')}
                    </div>

                    {bestSession && (
                      <div className="flex items-center justify-between text-xs bg-canvas px-3 py-2 rounded-lg">
                        <span className="text-muted">أفضل جودة تفكير سابقة:</span>
                        <span className="font-mono-num font-bold text-ok">
                          {bestSession.finalDecisionQuality}% (النتيجة: {bestSession.finalOutcomeQuality}%)
                        </span>
                      </div>
                    )}

                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onStartScenario(scenario.id)}
                        className="flex-1 py-2.5 bg-accent hover:bg-accent-hover text-on-accent text-xs font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        {status === 'in_progress'
                          ? 'متابعة الحالة'
                          : status === 'completed'
                          ? 'إعادة اللعب واستكشاف الفروع'
                          : 'بدء المحاكاة'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setInspectedScenario(scenario)}
                        className="px-3.5 py-2.5 bg-canvas hover:bg-surface-hover text-ink border border-line-strong text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        تفاصيل الحالة
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Scenario Library View with Full Search & Multi-Faceted Filtering */
        <div className="space-y-6">
          <div className="bg-surface border border-line-subtle rounded-2xl p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {/* Search Input */}
              <div className="lg:col-span-2">
                <label className="block text-xs text-muted mb-1.5">
                  بحث بالاسم أو نوع القرار
                </label>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث في 25 سيناريو..."
                  className="w-full px-3.5 py-2 bg-canvas border border-line-strong rounded-lg text-sm text-ink focus:outline-none focus:border-accent"
                />
              </div>

              {/* Domain Filter */}
              <div>
                <label className="block text-xs text-muted mb-1.5">العالم / المجال</label>
                <select
                  value={domainFilter}
                  onChange={(e) => setDomainFilter(e.target.value as WorldId | 'all')}
                  className="w-full px-3 py-2 bg-canvas border border-line-strong rounded-lg text-sm text-ink focus:outline-none focus:border-accent"
                >
                  <option value="all">جميع العوالم (5)</option>
                  {WORLDS_DATA.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Skill Filter */}
              <div>
                <label className="block text-xs text-muted mb-1.5">المهارة المستهدفة</label>
                <select
                  value={skillFilter}
                  onChange={(e) =>
                    setSkillFilter(e.target.value as CognitiveSkillId | 'all')
                  }
                  className="w-full px-3 py-2 bg-canvas border border-line-strong rounded-lg text-sm text-ink focus:outline-none focus:border-accent"
                >
                  <option value="all">جميع المهارات الست</option>
                  {SKILL_ORDER.map((sk) => (
                    <option key={sk} value={sk}>
                      {COGNITIVE_SKILLS[sk].name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Difficulty Filter */}
              <div>
                <label className="block text-xs text-muted mb-1.5">مستوى الصعوبة</label>
                <select
                  value={difficultyFilter}
                  onChange={(e) =>
                    setDifficultyFilter(
                      e.target.value === 'all' ? 'all' : Number(e.target.value)
                    )
                  }
                  className="w-full px-3 py-2 bg-canvas border border-line-strong rounded-lg text-sm text-ink focus:outline-none focus:border-accent"
                >
                  <option value="all">جميع المستويات (1–5)</option>
                  <option value={1}>مستوى 1 (تمهيدي)</option>
                  <option value={2}>مستوى 2 (متوسط)</option>
                  <option value={3}>مستوى 3 (متقدم)</option>
                  <option value={4}>مستوى 4 (مركب)</option>
                  <option value={5}>مستوى 5 (عميق جدًا)</option>
                </select>
              </div>

              {/* Completion Status Filter */}
              <div>
                <label className="block text-xs text-muted mb-1.5">حالة الإنجاز</label>
                <select
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(
                      e.target.value as 'all' | 'completed' | 'in_progress' | 'unplayed'
                    )
                  }
                  className="w-full px-3 py-2 bg-canvas border border-line-strong rounded-lg text-sm text-ink focus:outline-none focus:border-accent"
                >
                  <option value="all">الكل ({scenarios.length})</option>
                  <option value="unplayed">غير مكتملة</option>
                  <option value="in_progress">قيد التقدم</option>
                  <option value="completed">مكتملة</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-line text-xs text-muted">
              <div>
                عدد النتائج المطابقة:{' '}
                <span className="font-mono-num text-ink font-bold">
                  {filteredLibraryScenarios.length}
                </span>{' '}
                سيناريو
              </div>
              <div className="flex items-center gap-3">
                <span>مدة اللعب:</span>
                <button
                  type="button"
                  onClick={() => setDurationFilter('all')}
                  className={`cursor-pointer ${
                    durationFilter === 'all' ? 'text-accent font-bold' : ''
                  }`}
                >
                  الكل
                </button>
                <span>·</span>
                <button
                  type="button"
                  onClick={() => setDurationFilter('short')}
                  className={`cursor-pointer ${
                    durationFilter === 'short' ? 'text-accent font-bold' : ''
                  }`}
                >
                  سريعة (3–4 د)
                </button>
                <span>·</span>
                <button
                  type="button"
                  onClick={() => setDurationFilter('deep')}
                  className={`cursor-pointer ${
                    durationFilter === 'deep' ? 'text-accent font-bold' : ''
                  }`}
                >
                  عميقة (5–7 د)
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredLibraryScenarios.map((scenario) => {
              const status = getScenarioStatus(scenario.id);
              const worldObj = WORLDS_DATA.find((w) => w.id === scenario.worldId);

              return (
                <div
                  key={scenario.id}
                  className="bg-surface border border-line-subtle rounded-2xl p-6 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2.5">
                    <div className="text-xs text-muted">
                      {worldObj?.title} · {scenario.decisionType} · صعوبة{' '}
                      <span className="font-mono-num">{scenario.difficulty}/5</span> ·{' '}
                      <span className="font-mono-num">{scenario.estimatedMinutes}</span> د
                    </div>
                    <h3 className="text-lg font-bold text-ink">{scenario.title}</h3>
                    <p className="text-xs text-accent">{scenario.subtitle}</p>
                    <p className="text-sm text-muted line-clamp-3 leading-relaxed">
                      {scenario.initialSituation}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-line flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onStartScenario(scenario.id)}
                      className="flex-1 py-2.5 bg-accent hover:bg-accent-hover text-on-accent text-xs font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {status === 'in_progress'
                        ? 'متابعة'
                        : status === 'completed'
                        ? 'إعادة اللعب'
                        : 'بدء السيناريو'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setInspectedScenario(scenario)}
                      className="px-3.5 py-2.5 bg-canvas hover:bg-surface-hover text-ink border border-line-strong text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      التفاصيل
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Scenario Details Drawer / Modal */}
      {inspectedScenario && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-surface border border-accent/60 rounded-2xl max-w-3xl w-full p-7 space-y-6 my-8">
            <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
              <div>
                <div className="text-xs text-accent font-semibold">
                  بطاقة تعريف الحالة · {inspectedScenario.decisionType} · الصعوبة{' '}
                  <span className="font-mono-num">{inspectedScenario.difficulty}/5</span>
                </div>
                <h2 className="text-2xl font-extrabold text-ink mt-1">
                  {inspectedScenario.title}
                </h2>
                <p className="text-sm text-muted">{inspectedScenario.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setInspectedScenario(null)}
                className="px-3 py-1.5 bg-canvas text-xs text-muted hover:text-ink rounded-lg border border-line cursor-pointer"
              >
                إغلاق ✕
              </button>
            </div>

            <div className="space-y-4 text-sm">
              <div className="bg-canvas border border-line rounded-xl p-4 space-y-2">
                <div className="text-xs font-bold text-accent">وصف الموقف الأولي:</div>
                <p className="text-ink leading-relaxed">
                  {inspectedScenario.initialSituation}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-canvas border border-line rounded-xl p-4 space-y-2">
                  <div className="text-xs font-bold text-ok">الحقائق المعروفة:</div>
                  <ul className="space-y-1.5 text-xs text-muted list-disc list-inside">
                    {inspectedScenario.knownFacts.map((fact, i) => (
                      <li key={i}>{fact}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-canvas border border-line rounded-xl p-4 space-y-2">
                  <div className="text-xs font-bold text-warn">الأهداف المتعارضة:</div>
                  <ul className="space-y-1.5 text-xs text-muted list-disc list-inside">
                    {inspectedScenario.conflictingGoals.map((goal, i) => (
                      <li key={i}>{goal}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="bg-canvas border border-line rounded-xl p-4 space-y-2">
                <div className="text-xs font-bold text-accent">الأطراف ذات العلاقة (Stakeholders):</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {inspectedScenario.stakeholders.map((st, i) => (
                    <div key={i} className="border border-elevated rounded-lg p-3">
                      <div className="text-xs font-bold text-ink">
                        {st.name} · <span className="text-muted font-normal">{st.role}</span>
                      </div>
                      <div className="text-xs text-muted mt-1">
                        الموقف المعلن: {st.declaredPosition}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-line">
              <button
                type="button"
                onClick={() => setInspectedScenario(null)}
                className="px-4 py-2.5 text-xs text-muted hover:text-ink cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={() => {
                  const id = inspectedScenario.id;
                  setInspectedScenario(null);
                  onStartScenario(id, true);
                }}
                className="px-6 py-2.5 bg-accent hover:bg-accent-hover text-on-accent text-xs font-bold rounded-lg transition-colors cursor-pointer"
              >
                بدء محاكاة هذا السيناريو الآن
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
