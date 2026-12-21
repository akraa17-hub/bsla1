import React, { useState } from 'react';
import { WORLDS_DATA } from '../data/worlds';
import { DifficultyLevel, UserProfile, WorldId } from '../types/bousalah';

interface LandingAndOnboardingProps {
  profile: UserProfile;
  onCompleteOnboarding: (updatedProfile: UserProfile) => void;
  onStartImmediateScenario: () => void;
  onStartBaselineAssessment?: () => void;
  onCloseModal?: () => void;
}

export const LandingAndOnboarding: React.FC<LandingAndOnboardingProps> = ({
  profile,
  onCompleteOnboarding,
  onStartImmediateScenario,
  onStartBaselineAssessment,
  onCloseModal,
}) => {
  const [mode, setMode] = useState<'landing' | 'auth' | 'onboarding'>('landing');
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [roleTitle, setRoleTitle] = useState(profile.roleTitle);
  const [selectedWorlds, setSelectedWorlds] = useState<WorldId[]>(
    profile.preferences.preferredWorlds
  );
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(
    profile.preferences.preferredDifficulty
  );
  const [sessionMinutes, setSessionMinutes] = useState<number>(
    profile.preferences.sessionMinutes
  );
  const [selectedGoals, setSelectedGoals] = useState<string[]>(
    profile.preferences.goals
  );

  const availableGoals = [
    'تطوير التفكير من الدرجة الثانية واستشراف العواقب',
    'كسر الافتراضات الخفية قبل الحسم السريع',
    'الموازنة بين الكفاءة المهنية ومصالح الأطراف',
    'إدارة القرارات في ظل عدم اليقين ونقص المعلومات',
    'اكتشاف المغالطات المنطقية والانحيازات المعرفية',
  ];

  const toggleWorld = (wId: WorldId) => {
    setSelectedWorlds((prev) =>
      prev.includes(wId) ? prev.filter((id) => id !== wId) : [...prev, wId]
    );
  };

  const toggleGoal = (goal: string) => {
    setSelectedGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
    );
  };

  const handleSaveAndEnter = () => {
    const updated: UserProfile = {
      ...profile,
      name: name.trim(),
      email: email.trim(),
      roleTitle: roleTitle.trim(),
      onboardingCompleted: true,
      preferences: {
        preferredWorlds: selectedWorlds,
        preferredDifficulty: difficulty,
        sessionMinutes,
        goals: selectedGoals,
      },
    };
    onCompleteOnboarding(updated);
  };

  return (
    <div className="min-h-[calc(100vh-70px)] bg-canvas text-ink py-12 px-6">
      <div className="max-w-5xl mx-auto">
        {mode === 'landing' && (
          <div className="space-y-14">
            {/* Hero Section */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch bg-surface border border-line-subtle rounded-2xl p-8 lg:p-12">
              <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="text-xs text-accent font-semibold">
                    منصة ذكاء القرارات وتطوير التفكير · 5 عوالم تفاعلية · 25 محاكاة متفرعة
                  </div>
                  <h1
                    className="text-3xl lg:text-5xl font-extrabold text-ink leading-tight"
                    style={{ textWrap: 'balance' }}
                  >
                    فكّر أبعد، اختر بوعي، وافهم أعمق.
                  </h1>
                  <p className="text-base lg:text-lg text-muted leading-relaxed max-w-2xl">
                    بوصلة ليست تطبيق اختبارات تقليديًا يبحث عن إجابة نموذجية محفوظة، بل بيئة محاكاة تفاعلية تضعك داخل مواقف الحياة المهنية والأسرية واليومية والاستراتيجية والفلسفية لتقييم جودة تفكيرك، وفصل جودة القرار عن مصادفات النتيجة.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={onStartImmediateScenario}
                    className="px-6 py-3 bg-accent hover:bg-accent-hover text-on-accent font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    خُض أول محاكاة قرار الآن
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('onboarding')}
                    className="px-5 py-3 bg-canvas hover:bg-elevated text-ink border border-line-strong font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    تخصيص البوصلة الشخصية
                  </button>
                  {onStartBaselineAssessment && (
                    <button
                      type="button"
                      onClick={onStartBaselineAssessment}
                      className="px-5 py-3 bg-canvas hover:bg-elevated text-accent border border-accent/60 font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      التقييم الأولي الاستكشافي
                    </button>
                  )}
                  {onCloseModal && (
                    <button
                      type="button"
                      onClick={onCloseModal}
                      className="px-4 py-3 text-sm text-muted hover:text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      العودة للوحة القيادة
                    </button>
                  )}
                </div>
              </div>

              {/* Right Column: Decision vs Outcome Philosophy Matrix */}
              <div className="lg:col-span-5 bg-canvas border border-line-subtle rounded-xl p-6 flex flex-col justify-between space-y-5">
                <div>
                  <h2 className="text-lg font-bold text-accent mb-2">
                    المبدأ التأسيسي لمنصة بوصلة
                  </h2>
                  <p className="text-sm text-muted leading-relaxed">
                    النتيجة الجيدة لا تعني دائمًا أن القرار كان جيدًا، والنتيجة السيئة لا تعني دائمًا أن القرار كان سيئًا. نحن نقيس جودة عملية التفكير عبر 6 مهارات معرفية موزونة:
                  </p>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between py-2 border-b border-elevated">
                    <span className="text-ink">01. التحليل المنطقي وفهم السببية</span>
                    <span className="font-mono-num text-accent font-semibold">20%</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-elevated">
                    <span className="text-ink">02. التفكير النقدي وفحص الافتراضات</span>
                    <span className="font-mono-num text-accent font-semibold">20%</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-elevated">
                    <span className="text-ink">03. استشراف نتائج الدرجة الثانية</span>
                    <span className="font-mono-num text-accent font-semibold">20%</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-elevated">
                    <span className="text-ink">04. توليد البدائل وتجاوز الثنائيات</span>
                    <span className="font-mono-num text-accent font-semibold">15%</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-elevated">
                    <span className="text-ink">05. فهم دوافع ومصالح الأطراف</span>
                    <span className="font-mono-num text-accent font-semibold">15%</span>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <span className="text-ink">06. المرونة الذهنية ومراجعة القرار</span>
                    <span className="font-mono-num text-accent font-semibold">10%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 5 Worlds Preview */}
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-ink">
                    العوالم الخمسة لمحاكاة القرارات
                  </h2>
                  <p className="text-sm text-muted">
                    كل عالم يختبر زوايا تفكيرك في سياق واقعي مختلف بتفرعات منطقية ومعلومات تظهر تدريجيًا.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMode('auth')}
                  className="text-sm text-accent hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  إعداد الملف الشخصي المحلي ←
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                {WORLDS_DATA.map((w) => (
                  <div
                    key={w.id}
                    className="bg-surface border border-line-subtle rounded-xl p-5 flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-2">
                      <div className="text-xs font-mono-num text-accent">
                        {w.number} · {w.englishTitle}
                      </div>
                      <h3 className="text-lg font-bold text-ink">{w.title}</h3>
                      <p className="text-xs text-muted leading-relaxed">
                        {w.description}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-line text-xs text-ink/90">
                      {w.philosophicalQuestion}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {(mode === 'onboarding' || mode === 'auth') && (
          <div className="max-w-3xl mx-auto bg-surface border border-line-subtle rounded-2xl p-8 space-y-8">
            <div className="flex items-center justify-between border-b border-line pb-5">
              <div>
                <h2 className="text-2xl font-bold text-ink">
                  {mode === 'auth' ? 'إعداد الملف الشخصي المحلي' : 'ضبط بوصلتك المعرفية (Onboarding)'}
                </h2>
                <p className="text-sm text-muted">
                  خطوات سريعة لتخصيص السيناريوهات والتحديات بما يناسب اهتماماتك — يمكنك التخطي في أي لحظة.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSaveAndEnter}
                className="text-xs text-accent hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                تخطي والدخول مباشرة ←
              </button>
            </div>

            {/* Identity Fields */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-muted mb-1.5">الاسم الكامل</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-canvas border border-line-strong rounded-lg text-sm text-ink focus:outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="block text-xs text-muted mb-1.5">البريد الإلكتروني</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-canvas border border-line-strong rounded-lg text-sm text-ink focus:outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="block text-xs text-muted mb-1.5">الدور المهني أو الاهتمام</label>
                <input
                  type="text"
                  value={roleTitle}
                  onChange={(e) => setRoleTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-canvas border border-line-strong rounded-lg text-sm text-ink focus:outline-none focus:border-accent"
                />
              </div>
            </div>

            {/* 1. Preferred Domains */}
            <div className="space-y-3">
              <label className="block text-sm font-bold text-ink">
                01. ما المجالات التي تود التركيز عليها أولًا؟
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {WORLDS_DATA.map((w) => {
                  const active = selectedWorlds.includes(w.id);
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => toggleWorld(w.id)}
                      className={`p-3.5 rounded-xl border text-right transition-colors cursor-pointer ${
                        active
                          ? 'bg-canvas border-accent text-ink'
                          : 'bg-canvas/50 border-line text-muted hover:border-line-hover'
                      }`}
                    >
                      <div className="text-sm font-bold">{w.title}</div>
                      <div className="text-xs text-muted mt-1">{w.englishTitle}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Preferred Difficulty & 3. Session Duration */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <label className="block text-sm font-bold text-ink">
                  02. مستوى عمق وصعوبة المواقف المفضل
                </label>
                <div className="flex items-center gap-2">
                  {([1, 2, 3, 4, 5] as DifficultyLevel[]).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setDifficulty(lvl)}
                      className={`flex-1 py-2.5 rounded-lg border text-sm font-mono-num font-bold transition-colors cursor-pointer ${
                        difficulty === lvl
                          ? 'bg-accent text-on-accent border-accent'
                          : 'bg-canvas text-muted border-line'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-muted">
                  1: تمهيدي مباشر · 3: متوسط متشابك · 5: معقد متعدد الأطراف
                </p>
              </div>

              <div className="space-y-3">
                <label className="block text-sm font-bold text-ink">
                  03. المدة المفضلة للجلسة اليومية
                </label>
                <div className="flex items-center gap-2">
                  {[5, 10, 15, 25].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setSessionMinutes(mins)}
                      className={`flex-1 py-2.5 rounded-lg border text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        sessionMinutes === mins
                          ? 'bg-accent text-on-accent border-accent'
                          : 'bg-canvas text-muted border-line'
                      }`}
                    >
                      <span className="font-mono-num">{mins}</span> دقائق
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 4. Platform Goals */}
            <div className="space-y-3">
              <label className="block text-sm font-bold text-ink">
                04. أهدافك الأساسية من منصة بوصلة
              </label>
              <div className="space-y-2">
                {availableGoals.map((g) => {
                  const checked = selectedGoals.includes(g);
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => toggleGoal(g)}
                      className={`w-full p-3 rounded-lg border text-right text-sm transition-colors flex items-center justify-between cursor-pointer ${
                        checked
                          ? 'bg-canvas border-accent text-ink'
                          : 'bg-canvas/40 border-line text-muted'
                      }`}
                    >
                      <span>{g}</span>
                      <span className="text-xs font-bold text-accent">
                        {checked ? 'محدد ✓' : 'اختيار'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-line">
              <button
                type="button"
                onClick={() => setMode('landing')}
                className="px-4 py-2.5 text-sm text-muted hover:text-ink cursor-pointer"
              >
                رجوع للواجهة التعريفية
              </button>
              <button
                type="button"
                onClick={handleSaveAndEnter}
                className="px-6 py-2.5 bg-accent hover:bg-accent-hover text-on-accent font-bold rounded-lg transition-colors cursor-pointer"
              >
                حفظ الإعدادات والدخول للوحة القيادة
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
