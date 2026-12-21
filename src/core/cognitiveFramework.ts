/**
 * Central Cognitive Framework for BOUSALAH 2.0 (Order 05).
 *
 * Single authoritative source of truth for:
 * - Cognitive skills (names, definitions, sub-indicators, interim weights, educational links)
 * - Thinking patterns (names, non-clinical descriptions, educational advice, counter-skills)
 * - Measurement availability statuses (`UNMEASURED`, `PRELIMINARY`, `MEASURED`)
 * - Non-clinical educational terminology and interpretation limits
 *
 * NOTE:
 * - Scoring formula re-engineering is deferred to Order 07.
 * - Pattern detection engine re-engineering is deferred to Order 09.
 * - Initial diagnostic/baseline assessment is deferred to Order 06.
 */

import { COGNITIVE_FRAMEWORK_VERSION } from './constants';
import {
  COGNITIVE_INDICATOR_REGISTRY,
  COGNITIVE_OVERLAP_NOTES,
  EVIDENCE_QUALITY_FACTORS,
  getIndicatorDefinition,
  getIndicatorsForSkill,
  INDICATOR_ORDER,
  PERFORMANCE_DOMAIN_CONCEPTS,
  type CognitiveActivityCategory,
  type CognitiveIndicatorDefinition,
  type CognitiveIndicatorId,
  type CognitiveOverlapNote,
  type EvidenceQualityFactorDefinition,
  type EvidenceQualityFactorId,
  type PerformanceConceptDefinition,
  type PerformanceConceptId,
} from './cognitiveIndicators';
import {
  COGNITIVE_RUBRIC_REGISTRY,
  getAllRubrics,
  getRubricForIndicator,
  RUBRIC_LEVEL_ORDER,
  type CognitiveIndicatorRubric,
  type RubricLevelKey,
} from './cognitiveRubrics';
import {
  COGNITIVE_EVIDENCE_MATRIX,
  getEvidenceMatrixForIndicator,
  INTERIM_WEIGHT_AUDIT,
  type EvidenceMatrixEntry,
  type EvidenceRelationType,
  type IndependenceRequirement,
  type InterimWeightAuditEntry,
  type MappingUsageStatus,
} from './cognitiveEvidenceMatrix';
import type {
  CognitiveSkillDefinition,
  CognitiveSkillId,
  ConfidenceLevel,
  MeasurementStatus,
  SkillScoreValue,
  ThinkingPatternType,
} from '../types/bousalah';

export {
  COGNITIVE_INDICATOR_REGISTRY,
  COGNITIVE_OVERLAP_NOTES,
  EVIDENCE_QUALITY_FACTORS,
  getIndicatorDefinition,
  getIndicatorsForSkill,
  INDICATOR_ORDER,
  PERFORMANCE_DOMAIN_CONCEPTS,
  COGNITIVE_RUBRIC_REGISTRY,
  getAllRubrics,
  getRubricForIndicator,
  RUBRIC_LEVEL_ORDER,
  COGNITIVE_EVIDENCE_MATRIX,
  getEvidenceMatrixForIndicator,
  INTERIM_WEIGHT_AUDIT,
};
export type {
  CognitiveActivityCategory,
  CognitiveIndicatorDefinition,
  CognitiveIndicatorId,
  CognitiveOverlapNote,
  EvidenceQualityFactorDefinition,
  EvidenceQualityFactorId,
  PerformanceConceptDefinition,
  PerformanceConceptId,
  CognitiveIndicatorRubric,
  RubricLevelKey,
  EvidenceMatrixEntry,
  EvidenceRelationType,
  IndependenceRequirement,
  InterimWeightAuditEntry,
  MappingUsageStatus,
};

export interface FrameworkSkillEntry extends CognitiveSkillDefinition {
  englishName: string;
  operationalDefinition: string;
  whatItDoesNotMeasure: string;
  relatedPatterns: readonly ThinkingPatternType[];
  relatedAcademyLessonIds: readonly string[];
}

export interface FrameworkPatternEntry {
  id: ThinkingPatternType;
  title: string;
  englishName: string;
  description: string;
  educationalAdvice: string;
  defaultScenarioId: string;
  relatedSkills: readonly CognitiveSkillId[];
  relatedAcademyLessonIds: readonly string[];
  isClinicalDiagnosis: false;
  whatItDoesNotMean: string;
}

export interface MeasurementStatusEntry {
  id: MeasurementStatus;
  label: string;
  shortDescription: string;
  interimRule: string;
}

export const SKILL_ORDER: readonly CognitiveSkillId[] = [
  'logical_analysis',
  'critical_thinking',
  'alternative_generation',
  'consequence_foresight',
  'stakeholder_empathy',
  'cognitive_flexibility',
] as const;

export const PATTERN_ORDER: readonly ThinkingPatternType[] = [
  'rushed_closure',
  'risk_aversion',
  'stakeholder_blindness',
  'sunk_cost_rigidity',
  'analysis_paralysis',
  'short_termism',
] as const;

/**
 * Interim operational thresholds pending statistical calibration in Orders 07 & 09.
 */
export const INTERIM_FRAMEWORK_THRESHOLDS = {
  measuredSkillMinEvidence: 3,
  recurringPatternMinOccurrences: 3,
  stablePatternMinOccurrences: 5,
  isClinicallyCalibrated: false,
} as const;

/**
 * Canonical registry of the 6 core cognitive skills.
 * Interim weights sum exactly to 1.00 (re-calibration deferred to Order 07).
 */
export const COGNITIVE_SKILL_REGISTRY: Readonly<Record<CognitiveSkillId, FrameworkSkillEntry>> = {
  logical_analysis: {
    id: 'logical_analysis',
    name: 'التحليل المنطقي',
    englishName: 'Logical Analysis',
    weight: 0.20,
    description: 'القدرة على ربط الأسباب بالنتائج وفهم بنية الموقف دون تناقض بين المقدمات والقرارات.',
    operationalDefinition:
      'اتساق الخيار والتبرير مع العلاقات السببية والوقائع المتاحة داخل عقدة القرار.',
    whatItDoesNotMeasure:
      'لا يقيس معدل الذكاء العام (IQ) ولا القدرة الرياضية المجردة خارج سياق القرارات.',
    subIndicators: [
      'اتساق الأسباب مع النتيجة المستهدفة',
      'فهم العلاقة السببية بين المتغيرات',
      'عدم التناقض بين القرارات المتتابعة',
      'التمييز الدقيق بين الوقائع الثابتة والآراء الشخصية',
    ],
    relatedPatterns: ['analysis_paralysis', 'sunk_cost_rigidity'],
    relatedAcademyLessonIds: ['acad_first_principles', 'acad_root_cause', 'acad_logical_fallacies'],
  },
  critical_thinking: {
    id: 'critical_thinking',
    name: 'التفكير النقدي',
    englishName: 'Critical Thinking',
    weight: 0.20,
    description: 'فحص الافتراضات المسبقة والتحقق من مصادر المعلومات واكتشاف الانحيازات قبل الجزم.',
    operationalDefinition:
      'طلب معلومات إضافية عند نقص الأدلة، وفحص الافتراضات غير المعلنة، وتجنب المغالطات.',
    whatItDoesNotMeasure:
      'لا يمثّل سمة شخصية ثابتة ولا يقيس الأداء الأكاديمي أو الكفاءة المهنية الكاملة.',
    subIndicators: [
      'فحص الافتراضات غير المعلنة',
      'التحقق من اكتمال وموثوقية المعلومات',
      'اكتشاف الانحيازات المعرفية والمغالطات',
      'النظر إلى الروايات المضادة بموضوعية',
    ],
    relatedPatterns: ['rushed_closure', 'sunk_cost_rigidity'],
    relatedAcademyLessonIds: ['acad_critical_thinking', 'acad_cognitive_biases', 'acad_logical_fallacies'],
  },
  alternative_generation: {
    id: 'alternative_generation',
    name: 'توليد البدائل',
    englishName: 'Alternative Generation',
    weight: 0.15,
    description: 'تجاوز الثنائيات الحادة والقدرة على صياغة خيارات وسطية أو مسارات مبتكرة تقلل الخسائر.',
    operationalDefinition:
      'اختيار مسارات مرحلية أو متوازنة تتجاوز ثنائية القبول المطلق أو الرفض المطلق.',
    whatItDoesNotMeasure:
      'لا يقيس الإبداع الفني أو القدرة على ابتكار أفكار غير مرتبطة بسياق القرار.',
    subIndicators: [
      'تنوع الخيارات المطروحة على الطاولة',
      'ابتكار حلول تتجاوز ثنائية (إما/أو)',
      'التفكير في الحلول المرحلية أو التجريبية',
      'إدراك متى يكون تأجيل القرار خيارًا استراتيجيًا',
    ],
    relatedPatterns: ['rushed_closure', 'risk_aversion'],
    relatedAcademyLessonIds: ['acad_opportunity_cost', 'acad_inversion'],
  },
  consequence_foresight: {
    id: 'consequence_foresight',
    name: 'استشراف النتائج',
    englishName: 'Consequence Foresight',
    weight: 0.20,
    description: 'تقدير الآثار المباشرة وغير المباشرة (الدرجة الثانية والثالثة) والمخاطر طويلة الأمد.',
    operationalDefinition:
      'مراعاة الأثر طويل الأمد والمخاطر غير المتماثلة وتداعيات القرار على النظام المحيط.',
    whatItDoesNotMeasure:
      'لا يقيس القدرة على التنبؤ بالغيب أو ضمان النتائج الخارجية للقرارات.',
    subIndicators: [
      'حساب النتائج المباشرة قصيرة الأجل',
      'توقع الآثار الجانبية من الدرجة الثانية',
      'تقييم المخاطر غير المتماثلة',
      'موازنة الأثر طويل الأمد مقابل المكسب السريع',
    ],
    relatedPatterns: ['short_termism', 'risk_aversion'],
    relatedAcademyLessonIds: ['acad_second_order', 'acad_probabilistic', 'acad_expected_value', 'acad_uncertainty'],
  },
  stakeholder_empathy: {
    id: 'stakeholder_empathy',
    name: 'فهم الأطراف الأخرى',
    englishName: 'Stakeholder Perspective-Taking',
    weight: 0.15,
    description: 'قراءة دوافع ومصالح ومخاوف الأطراف المعنية وتوقع ردود أفعالهم الواقعية.',
    operationalDefinition:
      'التمييز بين المواقف المعلنة والمصالح الفعلية وتوقع التفاعلات الدفاعية أو التعاونية.',
    whatItDoesNotMeasure:
      'لا يقيس الذكاء العاطفي السريري أو جودة العلاقات الشخصية في الواقع.',
    subIndicators: [
      'فهم المصالح الحقيقية خلف المواقف المعلنة',
      'توقع ردود الأفعال الدفاعية أو التعاونية',
      'إدراك اختلاف الأولويات بين الأطراف',
      'تجنب إسقاط الدوافع الشخصية على الآخرين',
    ],
    relatedPatterns: ['stakeholder_blindness'],
    relatedAcademyLessonIds: ['acad_game_theory', 'acad_systems_thinking'],
  },
  cognitive_flexibility: {
    id: 'cognitive_flexibility',
    name: 'المرونة الذهنية',
    englishName: 'Cognitive Flexibility',
    weight: 0.10,
    description: 'تعديل المسار عند ظهور معلومات جديدة وعدم التمسك بالقرار السابق بدافع الكبرياء أو التكلفة الغارقة.',
    operationalDefinition:
      'مراجعة الموقف الأولي عند ظهور معطى متناقض وتقبّل حدود المعرفة وعدم اليقين.',
    whatItDoesNotMeasure:
      'لا يقيس المرونة النفسية السريرية أو القدرة العامة على التكيف العاطفي.',
    subIndicators: [
      'الاستجابة المتزنة للمعلومات المفاجئة',
      'تعديل الموقف عند ظهور دليل يناقض التوقع الأول',
      'التحرر من فخ التكلفة الغارقة',
      'الاعتراف بحدود المعرفة وعدم اليقين',
    ],
    relatedPatterns: ['sunk_cost_rigidity', 'analysis_paralysis'],
    relatedAcademyLessonIds: ['acad_uncertainty', 'acad_inversion', 'acad_cost_benefit'],
  },
} as const;

/**
 * Canonical registry of the 6 thinking pattern indicators (non-clinical training habits).
 */
export const THINKING_PATTERN_REGISTRY: Readonly<
  Record<ThinkingPatternType, FrameworkPatternEntry>
> = {
  rushed_closure: {
    id: 'rushed_closure',
    title: 'تفضيل الحسم السريع وإغلاق الملفات مبكرًا',
    englishName: 'Rushed Closure',
    description:
      'الميل إلى اختيار الحلول الحاسمة المباشرة لإنهاء التوتر اللحظي دون استقصاء الأسباب الجذرية أو الآثار طويلة الأمد.',
    educationalAdvice:
      'جرب التوقف خطوة واحدة قبل القرار الحاسم للسؤال: ماذا لو كان العرض الظاهر مجرد نتيجة لسبب أعمق؟',
    defaultScenarioId: 'prof_01',
    relatedSkills: ['critical_thinking', 'alternative_generation'],
    relatedAcademyLessonIds: ['acad_critical_thinking', 'acad_root_cause'],
    isClinicalDiagnosis: false,
    whatItDoesNotMean: 'لا يعني أن المستخدم شخص متهور عمومًا؛ بل يصف اختيارات محددة داخل المحاكاة.',
  },
  risk_aversion: {
    id: 'risk_aversion',
    title: 'التحوط المفرط وتجنب المواجهة أو المخاطرة',
    englishName: 'Excessive Risk Aversion',
    description:
      'تفضيل الخيارات الآمنة أو تأجيل الحسم لتجنب الخسائر القريبة، حتى عندما يكون عدم التحرك أكثر تكلفة على المدى المتوسط.',
    educationalAdvice:
      'تذكر أن عدم اتخاذ قرار هو قرار بحد ذاته وله تكلفة فرصة بديلة ومخاطر متراكمة.',
    defaultScenarioId: 'strat_01',
    relatedSkills: ['consequence_foresight', 'alternative_generation'],
    relatedAcademyLessonIds: ['acad_expected_value', 'acad_opportunity_cost'],
    isClinicalDiagnosis: false,
    whatItDoesNotMean: 'لا يصف اضطراب قلق أو خوفًا مرضيًا، بل ميلًا متكررًا للخيار الأقل تعرضًا للمخاطرة.',
  },
  stakeholder_blindness: {
    id: 'stakeholder_blindness',
    title: 'التركيز على الكفاءة التقنية وإغفال دوافع الأطراف',
    englishName: 'Stakeholder Blindness',
    description:
      'التعامل مع المواقف كمعادلات رقمية أو إجرائية بحتة دون قراءة كافية لمخاوف ومصالح وردود أفعال الأطراف الإنسانية.',
    educationalAdvice:
      'أفضل خطة منطقية قد تفشل إذا شعر الطرف المنفذ بأنها تهدد مكانته أو تتجاهل ظروفه.',
    defaultScenarioId: 'fam_01',
    relatedSkills: ['stakeholder_empathy'],
    relatedAcademyLessonIds: ['acad_game_theory', 'acad_systems_thinking'],
    isClinicalDiagnosis: false,
    whatItDoesNotMean: 'لا يعني نقص التعاطف الإنساني، بل إغفال منظور طرف معيّن في سياق موقف محاكى.',
  },
  sunk_cost_rigidity: {
    id: 'sunk_cost_rigidity',
    title: 'التمسك بالمسار السابق (فخ التكلفة الغارقة)',
    englishName: 'Sunk Cost Rigidity',
    description:
      'صعوبة تعديل القرار بعد ظهور معطيات جديدة مناقضة للتوقع الأول بسبب الاستثمار العاطفي أو المالي السابق.',
    educationalAdvice:
      'قيّم القرار القادم بناءً على المكاسب والمخاطر المستقبلية فقط، لا على ما أنفقته في الماضي.',
    defaultScenarioId: 'daily_02',
    relatedSkills: ['cognitive_flexibility', 'critical_thinking'],
    relatedAcademyLessonIds: ['acad_cognitive_biases', 'acad_cost_benefit'],
    isClinicalDiagnosis: false,
    whatItDoesNotMean: 'لا يصف عنادًا شخصيًا ثابتًا؛ بل يشير إلى تمسك بخيار سابق في ضوء معلومات جديدة.',
  },
  analysis_paralysis: {
    id: 'analysis_paralysis',
    title: 'الإفراط في طلب المعلومات وتأجيل الحسم',
    englishName: 'Analysis Paralysis',
    description:
      'السعي إلى يقين كامل قبل التحرك، مما قد يؤدي إلى ضياع نافذة الفرصة في البيئات السريعة أو غير المكتملة.',
    educationalAdvice:
      'حدد الحد الأدنى الكافي من المعلومات لاتخاذ قرار قابل للتعديل بدلًا من انتظار يقين بنسبة 100%.',
    defaultScenarioId: 'strat_03',
    relatedSkills: ['logical_analysis', 'cognitive_flexibility'],
    relatedAcademyLessonIds: ['acad_uncertainty', 'acad_probabilistic'],
    isClinicalDiagnosis: false,
    whatItDoesNotMean: 'لا يصف ضعف الحسم في الحياة العامة، بل ميلًا لتأجيل الاختيار عند غموض المعطيات.',
  },
  short_termism: {
    id: 'short_termism',
    title: 'تغليب المكسب القريب على الاستدامة البعيدة',
    englishName: 'Short-Termism',
    description:
      'اختيار الحلول التي تمنح تهدئة فورية أو ربحًا سريعًا مع ترحيل التكلفة الحقيقية إلى المستقبل.',
    educationalAdvice:
      'اسأل نفسك دائمًا: ثم ماذا بعد؟ كيف سيبدو هذا القرار بعد ستة أشهر أو سنة؟',
    defaultScenarioId: 'phil_01',
    relatedSkills: ['consequence_foresight'],
    relatedAcademyLessonIds: ['acad_second_order', 'acad_systems_thinking'],
    isClinicalDiagnosis: false,
    whatItDoesNotMean: 'لا يُعد حكمًا أخلاقيًا على أولويات المستخدم؛ بل رصد لوزن الأفق الزمني في المحاكاة.',
  },
} as const;

export const MEASUREMENT_STATUS_REGISTRY: Readonly<
  Record<MeasurementStatus, MeasurementStatusEntry>
> = {
  UNMEASURED: {
    id: 'UNMEASURED',
    label: 'غير مقاس بعد',
    shortDescription: 'لا تتوفر أدلة فعلية مسجلة لهذه المهارة حتى الآن.',
    interimRule: '0 دليل فعلي مسجل',
  },
  PRELIMINARY: {
    id: 'PRELIMINARY',
    label: 'قياس أولي',
    shortDescription: 'قراءة مبدئية مبنية على أدلة محدودة وقابلة للتغير مع الممارسة.',
    interimRule: '1–2 دليل فعلي (قاعدة تشغيلية مؤقتة)',
  },
  MEASURED: {
    id: 'MEASURED',
    label: 'مقاس بأدلة متكررة',
    shortDescription: 'توفرت عدة أدلة تدريبية؛ لا يعني ذلك إتقانًا نهائيًا أو اعتمادًا نفسيًا.',
    interimRule: `${INTERIM_FRAMEWORK_THRESHOLDS.measuredSkillMinEvidence} أدلة فعلية أو أكثر (قاعدة تشغيلية مؤقتة)`,
  },
} as const;

/**
 * Approved non-clinical educational terminology (Order 05).
 */
export const COGNITIVE_TERMINOLOGY = {
  frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
  skillIndicatorLabel: 'مؤشر تدريبي مبني على الأدلة',
  journeyLevelLabel: 'مستوى الرحلة (تحفيزي)',
  quickExerciseSummaryLabel: 'ملخص أداء التمارين السريعة',
  exploratoryChallengeLabel: 'تحدٍ استكشافي اختياري',
  clinicalDisclaimer:
    'تعكس مؤشرات بوصلة أداءك التدريبي داخل السيناريوهات والتمارين فقط، ولا تمثل تشخيصًا نفسيًا أو طبيًا أو اختبار ذكاء معتمدًا.',
  prohibitedTerms: [
    'القشرة الجبهية',
    'التشخيص السلوكي',
    'القراءة العصبية',
    'تشخيص نفسي معتمد',
    'اختبار ذكاء معتمد',
  ] as readonly string[],
} as const;

export function getSkillDefinition(skillId: CognitiveSkillId): FrameworkSkillEntry {
  return COGNITIVE_SKILL_REGISTRY[skillId];
}

export function getPatternDefinition(patternId: ThinkingPatternType): FrameworkPatternEntry {
  return THINKING_PATTERN_REGISTRY[patternId];
}

export function getSkillMeasurementStatus(
  score: SkillScoreValue,
  evidenceCount = 0
): MeasurementStatus {
  if (score === null || score === undefined || Number.isNaN(score)) {
    return 'UNMEASURED';
  }
  return evidenceCount >= INTERIM_FRAMEWORK_THRESHOLDS.measuredSkillMinEvidence
    ? 'MEASURED'
    : 'PRELIMINARY';
}

export function getMeasurementStatusLabel(status: MeasurementStatus): string {
  return MEASUREMENT_STATUS_REGISTRY[status].label;
}

export function getPatternConfidenceLabel(occurrences: number): ConfidenceLevel {
  if (occurrences >= INTERIM_FRAMEWORK_THRESHOLDS.stablePatternMinOccurrences) {
    return 'نمط مستقر نسبيًا';
  }
  if (occurrences >= INTERIM_FRAMEWORK_THRESHOLDS.recurringPatternMinOccurrences) {
    return 'نمط متكرر';
  }
  return 'مؤشر أولي';
}

export interface FrameworkIntegrityReport {
  version: string;
  valid: boolean;
  weightSum: number;
  indicatorCount: number;
  rubricCount: number;
  matrixEntryCount: number;
  issues: string[];
}

/**
 * Pure self-consistency check ensuring weights sum to 1.00, all cross-references
 * resolve to valid IDs, and no prohibited clinical/neuro phrases appear in framework copy.
 */
export function validateCognitiveFrameworkIntegrity(
  validLessonIds?: ReadonlySet<string> | readonly string[],
  validScenarioIds?: ReadonlySet<string> | readonly string[]
): FrameworkIntegrityReport {
  const issues: string[] = [];
  const lessonSet = validLessonIds
    ? validLessonIds instanceof Set
      ? validLessonIds
      : new Set(validLessonIds)
    : null;
  const scenarioSet = validScenarioIds
    ? validScenarioIds instanceof Set
      ? validScenarioIds
      : new Set(validScenarioIds)
    : null;

  const weightSum = Number(
    SKILL_ORDER.reduce((acc, id) => acc + COGNITIVE_SKILL_REGISTRY[id].weight, 0).toFixed(4)
  );
  if (Math.abs(weightSum - 1) > 0.0001) {
    issues.push(`Skill weights sum to ${weightSum}, expected 1.00`);
  }

  const patternSet = new Set(PATTERN_ORDER);
  const skillSet = new Set(SKILL_ORDER);

  for (const skillId of SKILL_ORDER) {
    const entry = COGNITIVE_SKILL_REGISTRY[skillId];
    for (const pat of entry.relatedPatterns) {
      if (!patternSet.has(pat)) {
        issues.push(`Skill ${skillId} references unknown pattern ${pat}`);
      }
    }
    if (lessonSet) {
      for (const lid of entry.relatedAcademyLessonIds) {
        if (!lessonSet.has(lid)) {
          issues.push(`Skill ${skillId} references missing academy lesson ${lid}`);
        }
      }
    }
    const textBlob = `${entry.name} ${entry.description} ${entry.operationalDefinition} ${entry.whatItDoesNotMeasure}`;
    for (const term of COGNITIVE_TERMINOLOGY.prohibitedTerms) {
      if (textBlob.includes(term)) {
        issues.push(`Skill ${skillId} contains prohibited clinical/neuro term: ${term}`);
      }
    }
  }

  for (const patId of PATTERN_ORDER) {
    const entry = THINKING_PATTERN_REGISTRY[patId];
    if (entry.isClinicalDiagnosis !== false) {
      issues.push(`Pattern ${patId} must have isClinicalDiagnosis === false`);
    }
    for (const sk of entry.relatedSkills) {
      if (!skillSet.has(sk)) {
        issues.push(`Pattern ${patId} references unknown skill ${sk}`);
      }
    }
    if (scenarioSet && !scenarioSet.has(entry.defaultScenarioId)) {
      issues.push(`Pattern ${patId} references missing default scenario ${entry.defaultScenarioId}`);
    }
    if (lessonSet) {
      for (const lid of entry.relatedAcademyLessonIds) {
        if (!lessonSet.has(lid)) {
          issues.push(`Pattern ${patId} references missing academy lesson ${lid}`);
        }
      }
    }
    const textBlob = `${entry.title} ${entry.description} ${entry.educationalAdvice} ${entry.whatItDoesNotMean}`;
    for (const term of COGNITIVE_TERMINOLOGY.prohibitedTerms) {
      if (textBlob.includes(term)) {
        issues.push(`Pattern ${patId} contains prohibited clinical/neuro term: ${term}`);
      }
    }
  }

  const indicatorSet = new Set(INDICATOR_ORDER);
  if (indicatorSet.size !== 30 || INDICATOR_ORDER.length !== 30) {
    issues.push(`Expected 30 unique indicators, found ${indicatorSet.size}`);
  }

  for (const indId of INDICATOR_ORDER) {
    const ind = COGNITIVE_INDICATOR_REGISTRY[indId];
    if (!ind) {
      issues.push(`Missing indicator definition for ${indId}`);
      continue;
    }
    if (!skillSet.has(ind.skillId)) {
      issues.push(`Indicator ${indId} references unknown skill ${ind.skillId}`);
    }
    if (ind.rubricRef !== `RUBRIC-${indId}`) {
      issues.push(`Indicator ${indId} has mismatched rubricRef ${ind.rubricRef}`);
    }
    const rubric = COGNITIVE_RUBRIC_REGISTRY[indId];
    if (!rubric) {
      issues.push(`Missing rubric for indicator ${indId}`);
    } else {
      const seenDescriptions = new Set<string>();
      for (const lvl of RUBRIC_LEVEL_ORDER) {
        const desc = rubric.levels[lvl]?.trim() ?? '';
        if (!desc) {
          issues.push(`Rubric ${rubric.rubricId} is missing level ${lvl}`);
        } else if (seenDescriptions.has(desc)) {
          issues.push(`Rubric ${rubric.rubricId} duplicates description at level ${lvl}`);
        } else {
          seenDescriptions.add(desc);
        }
      }
      const rubricBlob = RUBRIC_LEVEL_ORDER.map((lvl) => rubric.levels[lvl]).join(' ');
      for (const term of COGNITIVE_TERMINOLOGY.prohibitedTerms) {
        if (rubricBlob.includes(term)) {
          issues.push(`Rubric ${rubric.rubricId} contains prohibited term: ${term}`);
        }
      }
    }
    const indBlob = `${ind.arabicName} ${ind.operationalDefinition} ${ind.interpretationLimits}`;
    for (const term of COGNITIVE_TERMINOLOGY.prohibitedTerms) {
      if (indBlob.includes(term)) {
        issues.push(`Indicator ${indId} contains prohibited term: ${term}`);
      }
    }
    const matrixLinks = COGNITIVE_EVIDENCE_MATRIX.filter((e) => e.indicatorId === indId);
    if (matrixLinks.length === 0) {
      issues.push(`Indicator ${indId} has no evidence matrix entry`);
    }
  }

  for (const entry of COGNITIVE_EVIDENCE_MATRIX) {
    if (!indicatorSet.has(entry.indicatorId)) {
      issues.push(`Evidence matrix references unknown indicator ${entry.indicatorId}`);
    }
  }

  for (const audit of INTERIM_WEIGHT_AUDIT) {
    const skill = COGNITIVE_SKILL_REGISTRY[audit.skillId];
    if (!skill || skill.weight !== audit.weight) {
      issues.push(`Interim weight audit mismatch for skill ${audit.skillId}`);
    }
  }

  return {
    version: COGNITIVE_FRAMEWORK_VERSION,
    valid: issues.length === 0,
    weightSum,
    indicatorCount: INDICATOR_ORDER.length,
    rubricCount: Object.keys(COGNITIVE_RUBRIC_REGISTRY).length,
    matrixEntryCount: COGNITIVE_EVIDENCE_MATRIX.length,
    issues,
  };
}
