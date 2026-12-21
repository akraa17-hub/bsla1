import { AchievementDefinition, UserProfile } from '../types/bousalah';

export interface LevelInfo {
  level: number;
  title: string;
  minXp: number;
  nextLevelXp: number;
  description: string;
}

export const BOUSALAH_LEVELS: LevelInfo[] = [
  {
    level: 1,
    title: 'الملاحظ',
    minXp: 0,
    nextLevelXp: 150,
    description: 'بداية الوعي بتعدد زوايا الرؤية والتمييز بين الوقائع والانطباعات الأولية.',
  },
  {
    level: 2,
    title: 'المستكشف',
    minXp: 150,
    nextLevelXp: 350,
    description: 'البحث النشط عن المعلومات الناقصة وعدم الاكتفاء بالمعطيات السطحية.',
  },
  {
    level: 3,
    title: 'المحلل',
    minXp: 350,
    nextLevelXp: 650,
    description: 'تفكيك المواقف المركبة وفهم العلاقات السببية والمصالح المتعارضة.',
  },
  {
    level: 4,
    title: 'المفكر',
    minXp: 650,
    nextLevelXp: 1050,
    description: 'فحص الافتراضات الخفية وموازنة البدائل مع إدراك عدم اليقين.',
  },
  {
    level: 5,
    title: 'الاستراتيجي',
    minXp: 1050,
    nextLevelXp: 1600,
    description: 'استشراف نتائج الدرجة الثانية والثالثة وإدارة المخاطر طويلة الأمد.',
  },
  {
    level: 6,
    title: 'المفكر المتقدم',
    minXp: 1600,
    nextLevelXp: 2300,
    description: 'مرونة عالية في مراجعة القرارات وتكامل بين المنطق وفهم الطبيعة الإنسانية.',
  },
  {
    level: 7,
    title: 'الحكيم',
    minXp: 2300,
    nextLevelXp: 3500,
    description: 'اتزان عميق في المواقف الأخلاقية والاستراتيجية المعقدة التي لا تملك إجابة مثالية.',
  },
];

export const ACHIEVEMENTS_CATALOG: AchievementDefinition[] = [
  {
    id: 'badge_analyst',
    title: 'المحلل',
    subtitle: 'اتساق السبب والنتيجة',
    description: 'تحقيق تقييم 80% أو أعلى في مهارة التحليل المنطقي عبر 3 سيناريوهات.',
    category: 'badge',
    xpReward: 60,
    conditionDescription: 'متوسط التحليل المنطقي ≥ 80% بعد 3 سيناريوهات',
    iconName: 'Compass',
  },
  {
    id: 'badge_alternatives',
    title: 'صانع البدائل',
    subtitle: 'تجاوز الثنائيات الحادة',
    description: 'تحقيق تقييم 80% أو أعلى في مهارة توليد البدائل واختيار مسارات توازنية.',
    category: 'badge',
    xpReward: 60,
    conditionDescription: 'مهارة توليد البدائل ≥ 80%',
    iconName: 'GitBranch',
  },
  {
    id: 'badge_risk_reader',
    title: 'قارئ المخاطر',
    subtitle: 'بصيرة العواقب غير المباشرة',
    description: 'تحقيق تقييم 82% أو أعلى في مهارة استشراف النتائج.',
    category: 'badge',
    xpReward: 70,
    conditionDescription: 'مهارة استشراف النتائج ≥ 82%',
    iconName: 'ShieldAlert',
  },
  {
    id: 'badge_assumption_breaker',
    title: 'كاسر الافتراضات',
    subtitle: 'التحقق قبل الجزم',
    description: 'طلب معلومات إضافية وفحص الافتراضات الخفية في 3 مواقف مختلفة.',
    category: 'badge',
    xpReward: 65,
    conditionDescription: 'طلب معلومات إضافية أو إكمال تحدي كسر النمط',
    iconName: 'SearchCheck',
  },
  {
    id: 'badge_far_sighted',
    title: 'صاحب الرؤية البعيدة',
    subtitle: 'التفكير من الدرجة الثانية',
    description: 'إكمال سيناريوهين في عالم التفكير الاستراتيجي بجودة تفكير تفوق 78%.',
    category: 'badge',
    xpReward: 80,
    conditionDescription: 'إتمام سيناريوهين استراتيجيين بجودة ≥ 78%',
    iconName: 'Eye',
  },
  {
    id: 'badge_flexible_thinker',
    title: 'المتفكر المرن',
    subtitle: 'تعديل المسار عند ظهور الدليل',
    description: 'تحقيق تقييم 80% أو أعلى في مهارة المرونة الذهنية وإعادة استكشاف سيناريو.',
    category: 'badge',
    xpReward: 65,
    conditionDescription: 'مهارة المرونة الذهنية ≥ 80%',
    iconName: 'RefreshCw',
  },
  {
    id: 'badge_fallacy_hunter',
    title: 'مكتشف المغالطات',
    subtitle: 'يقظة التفكير النقدي',
    description: 'إكمال 4 تدريبات في مختبر التفكير ودرسَين في أكاديمية بوصلة.',
    category: 'badge',
    xpReward: 75,
    conditionDescription: 'إتمام 4 تدريبات في المختبر + درسين في الأكاديمية',
    iconName: 'FlaskConical',
  },
  {
    id: 'milestone_first_compass',
    title: 'ضبط البوصلة الأولى',
    subtitle: 'إتمام أول محاكاة قرار',
    description: 'أكملت أول سيناريو تفاعلي واستعرضت التقرير التحليلي الكامل.',
    category: 'milestone',
    xpReward: 40,
    conditionDescription: 'إتمام سيناريو واحد على الأقل',
    iconName: 'Award',
  },
  {
    id: 'milestone_five_worlds',
    title: 'رحالة العوالم الخمسة',
    subtitle: 'تنوع الخبرة السياقية',
    description: 'خوض مواقف في 3 عوالم مختلفة على الأقل.',
    category: 'milestone',
    xpReward: 100,
    conditionDescription: 'إتمام سيناريوهات في 3 عوالم أو أكثر',
    iconName: 'Globe',
  },
];

export function resolveLevelFromXp(xp: number): LevelInfo {
  let current = BOUSALAH_LEVELS[0];
  for (const lvl of BOUSALAH_LEVELS) {
    if (xp >= lvl.minXp) {
      current = lvl;
    }
  }
  return current;
}

/**
 * Evaluates which new achievements should be unlocked without duplicating existing ones.
 */
export function evaluateNewAchievements(profile: UserProfile): AchievementDefinition[] {
  const newlyUnlocked: AchievementDefinition[] = [];
  const alreadySet = new Set(profile.unlockedAchievementIds);

  const checkAndAdd = (id: string, condition: boolean) => {
    if (condition && !alreadySet.has(id)) {
      const def = ACHIEVEMENTS_CATALOG.find((a) => a.id === id);
      if (def) {
        newlyUnlocked.push(def);
        alreadySet.add(id);
      }
    }
  };

  checkAndAdd('milestone_first_compass', profile.completedScenarioIds.length >= 1);

  const distinctPrefixes = new Set(
    profile.completedScenarioIds.map((id) => id.split('_')[0])
  );
  checkAndAdd('milestone_five_worlds', distinctPrefixes.size >= 3);

  const skillAtLeast = (skill: keyof UserProfile['cumulativeSkillScores'], min: number): boolean => {
    const value = profile.cumulativeSkillScores[skill];
    return value !== null && value !== undefined && value >= min;
  };

  checkAndAdd(
    'badge_analyst',
    profile.completedScenarioIds.length >= 2 && skillAtLeast('logical_analysis', 78)
  );

  checkAndAdd(
    'badge_alternatives',
    profile.completedScenarioIds.length >= 1 && skillAtLeast('alternative_generation', 78)
  );

  checkAndAdd(
    'badge_risk_reader',
    profile.completedScenarioIds.length >= 1 && skillAtLeast('consequence_foresight', 80)
  );

  checkAndAdd(
    'badge_assumption_breaker',
    profile.completedScenarioIds.length >= 2 && skillAtLeast('critical_thinking', 78)
  );

  const stratCompleted = profile.completedScenarioIds.filter((id) =>
    id.startsWith('strat_')
  ).length;
  checkAndAdd('badge_far_sighted', stratCompleted >= 2);

  checkAndAdd(
    'badge_flexible_thinker',
    profile.completedScenarioIds.length >= 1 && skillAtLeast('cognitive_flexibility', 78)
  );

  checkAndAdd(
    'badge_fallacy_hunter',
    profile.completedExerciseIds.length >= 3 ||
      profile.completedLessonIds.length >= 2
  );

  return newlyUnlocked;
}
