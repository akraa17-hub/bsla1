/**
 * Central Evidence-Based Cognitive Scoring Engine (Order 07).
 *
 * Single source of truth for deriving new cognitive assessments.
 * Pure, deterministic, order-independent, UI-free, browser-storage-free, and external-AI-free.
 *
 * Enforces all Order 07 governing principles:
 * - No score without eligible evidence
 * - No evidence without an appropriate observation opportunity
 * - No mixing of `0_100` legacy scale with `rubric_level_0_4` ordinal levels
 * - No arithmetic mean or fake decimals on ordinal rubric levels
 * - No auto-MEASURED promotion at 3 attempts
 * - Shared response sources (e.g. `bl_la_01_o2` -> LA-01, LA-02, LA-05) grouped into 1 source unit
 * - Strict separation of performance level, evidence sufficiency, and measurement coverage
 * - Complete isolation of XP, SelfAssessment, regex justifications, and micro-games (BOU-024)
 * - Honest orphan/retention-loss detection (BOU-023) without deleting remaining records
 */

import {
  ASSESSMENT_RULES_VERSION,
  COGNITIVE_FRAMEWORK_VERSION,
  BASELINE_RUBRIC_VERSION,
  SCORING_POLICY_VERSION,
  VALID_SKILLS,
} from '../core/constants';
import { COGNITIVE_SKILL_REGISTRY } from '../core/cognitiveFramework';
import {
  COGNITIVE_INDICATOR_REGISTRY,
  type CognitiveIndicatorId,
  INDICATOR_ORDER,
} from '../core/cognitiveIndicators';
import { COGNITIVE_RUBRIC_REGISTRY } from '../core/cognitiveRubrics';
import {
  type BaselineAssessmentSession,
  RUBRIC_LEVEL_ARABIC_LABELS,
} from '../core/baselineAssessmentModel';
import type { ActivityRecord, CognitiveEvidence } from '../core/evidenceModel';
import type {
  AcademicKnowledgeSummary,
  AssessmentCoverage,
  AssessedRubricLevel,
  CognitiveScoringInput,
  CognitiveScoringResult,
  DecisionOutcomeQuadrant,
  DecisionProcessBehaviorObservation,
  DecisionProcessVsOutcomeEvaluation,
  EvidenceCategory,
  EvidenceEligibilityResult,
  EvidenceExclusionReasonCode,
  EvidenceGroup,
  EvidenceQualityAssessment,
  EvidenceQualityFactorScore,
  EvidenceSufficiencyStatus,
  IndicatorAssessment,
  IndicatorAssessmentStatus,
  LegacyAssessmentSummary,
  LegacyVsNewScoringComparison,
  MicrogamePerformanceSummary,
  OrdinalLevelDistribution,
  OrphanEvidenceAudit,
  PerformanceMode,
  ScoringExplanation,
  ScoringPolicy,
  ScoringRecommendation,
  SkillAssessment,
  TransferEvidenceSummary,
} from '../core/scoringModel';
import { ACADEMY_LESSONS } from '../data/academyData';
import { BASELINE_ASSESSMENT_BANK } from '../data/baselineAssessmentBank';
import { ALL_SCENARIOS } from '../data/scenarios';
import { THINKING_LAB_EXERCISES } from '../data/thinkingLabData';
import { calculateWeightedSkillScore } from './scoringEngine';
import type {
  CognitiveSkillId,
  MeasurementStatus,
  Scenario,
  ScenarioSession,
  UserProfile,
} from '../types/bousalah';

// ============================================================================
// Versioned Default Policy
// ============================================================================

export const DEFAULT_SCORING_POLICY: ScoringPolicy = {
  scoringPolicyVersion: SCORING_POLICY_VERSION,
  frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
  rubricVersion: BASELINE_RUBRIC_VERSION,
  assessmentRulesVersion: ASSESSMENT_RULES_VERSION,
  allowScaleMixing0to100And0to4: false,
  allowArithmeticMeanOfOrdinalLevels: false,
  allowAutoMeasuredAtThreeAttempts: false,
  allowMicrogameDirectSkillWrite: false,
  allowXpInCognitiveScoring: false,
  allowSelfAssessmentInCognitiveScoring: false,
  allowRegexJustificationInCognitiveScoring: false,
  conflictSpreadThresholdLevels: 2,
  recencyWindowDays: 90,
  sufficiencyRules: {
    limitedMinGroups: 1,
    developingMinGroups: 2,
    developingMinSessions: 2,
    sufficientMinGroups: 3,
    sufficientMinSessions: 2,
    sufficientMinContexts: 2,
    sufficientMinTasks: 2,
  },
  aggregationMethod: 'conservative_ordinal_median_lower_with_distribution',
  isClinicallyCalibrated: false,
};

const ORDINAL_TO_LEVEL: readonly AssessedRubricLevel[] = [
  'LEVEL_0',
  'LEVEL_1',
  'LEVEL_2',
  'LEVEL_3',
  'LEVEL_4',
] as const;

const VALID_SKILL_SET = new Set<string>(VALID_SKILLS);
const VALID_INDICATOR_SET = new Set<string>(INDICATOR_ORDER);

const SKILL_PREFIX_MAP: Readonly<Record<CognitiveSkillId, string>> = {
  logical_analysis: 'LA-',
  critical_thinking: 'CT-',
  alternative_generation: 'AG-',
  consequence_foresight: 'CF-',
  stakeholder_empathy: 'SE-',
  cognitive_flexibility: 'FL-',
};

/**
 * Indicators requiring open-ended production (`generation` or `transfer`) that
 * cannot validly be certified by a single closed multiple-choice selection alone.
 */
const GENERATION_REQUIRED_INDICATORS = new Set<CognitiveIndicatorId>(['AG-01', 'AG-05']);

/**
 * Canonical task -> performance mode map for all 12 Order 06 baseline tasks.
 */
export const BASELINE_TASK_PERFORMANCE_MODE: Readonly<Record<string, PerformanceMode>> = {
  bl_la_01: 'selection',
  bl_la_02: 'selection',
  bl_ct_01: 'selection',
  bl_ct_02: 'recognition',
  bl_ag_01: 'generation',
  bl_ag_02: 'selection',
  bl_cf_01: 'selection',
  bl_cf_02: 'recognition',
  bl_se_01: 'selection',
  bl_se_02: 'selection',
  bl_fl_01: 'revision',
  bl_fl_02: 'selection',
};

/**
 * Audit map of all 10 current Thinking Lab exercises -> true performance mode.
 * All 10 existing lab exercises are closed choice items (`recognition` or `selection`).
 */
export const THINKING_LAB_PERFORMANCE_MODE: Readonly<Record<string, PerformanceMode>> = {
  ex_fallacy_01: 'recognition',
  ex_assumption_01: 'recognition',
  ex_priority_01: 'selection',
  ex_alternative_01: 'selection',
  ex_root_01: 'recognition',
  ex_second_01: 'selection',
  ex_contra_01: 'recognition',
  ex_arg_01: 'recognition',
  ex_info_01: 'recognition',
  ex_persp_01: 'selection',
};

function createEmptyDistribution(): OrdinalLevelDistribution {
  return { LEVEL_0: 0, LEVEL_1: 0, LEVEL_2: 0, LEVEL_3: 0, LEVEL_4: 0 };
}

function getIndicatorsForSkill(skillId: CognitiveSkillId): CognitiveIndicatorId[] {
  const prefix = SKILL_PREFIX_MAP[skillId];
  return INDICATOR_ORDER.filter((id) => id.startsWith(prefix));
}

function isValidFiniteIntegerInRange(val: unknown, min: number, max: number): val is number {
  return (
    typeof val === 'number' &&
    Number.isFinite(val) &&
    !Number.isNaN(val) &&
    Number.isInteger(val) &&
    val >= min &&
    val <= max
  );
}

function resolveRecencyClassification(
  observedAt: string | undefined,
  referenceNowIso: string,
  windowDays: number
): 'recent' | 'historical' | 'unknown' {
  if (!observedAt) return 'unknown';
  const obsMs = Date.parse(observedAt);
  const refMs = Date.parse(referenceNowIso);
  if (!Number.isFinite(obsMs) || !Number.isFinite(refMs)) return 'unknown';
  const diffDays = (refMs - obsMs) / (1000 * 60 * 60 * 24);
  if (diffDays < 0) return 'recent';
  return diffDays <= windowDays ? 'recent' : 'historical';
}

function inferPerformanceMode(evidence: CognitiveEvidence): PerformanceMode | null {
  if (evidence.sourceType === 'initial_assessment') {
    return BASELINE_TASK_PERFORMANCE_MODE[evidence.sourceContentId] ?? 'selection';
  }
  if (evidence.sourceType === 'lab_exercise') {
    return THINKING_LAB_PERFORMANCE_MODE[evidence.sourceContentId] ?? 'selection';
  }
  if (evidence.sourceType === 'written_justification') {
    return 'explanation';
  }
  if (evidence.sourceType === 'scenario_simulation' || evidence.sourceType === 'decision_node_response') {
    return 'selection';
  }
  if (evidence.sourceType === 'learning_activity_check') {
    return 'recognition';
  }
  return null;
}

// ============================================================================
// Central Evidence Eligibility Gate (Order 07 Sections 9–11, 20, 34–35)
// ============================================================================

export interface EligibilityGateContext {
  policy: ScoringPolicy;
  referenceNowIso: string;
  activityById: Map<string, ActivityRecord>;
  baselineResponseById: Map<
    string,
    {
      session: BaselineAssessmentSession;
      assistanceStatus: string;
      requestedAdditionalInfo?: boolean;
      requestedClarification?: boolean;
      assessmentStatus: string;
      worldContext?: string;
    }
  >;
  scenarioDecisionIds: Set<string>;
  seenEvidenceIds: Set<string>;
}

/**
 * Evaluates a single `CognitiveEvidence` record against all eligibility criteria.
 * ALWAYS returns explicit reasons for acceptance or exclusion; never deletes records.
 */
export function evaluateEvidenceEligibility(
  evidence: CognitiveEvidence,
  ctx: EligibilityGateContext
): EvidenceEligibilityResult {
  const reasonCodes: EvidenceExclusionReasonCode[] = [];
  const reasonsArabic: string[] = [];
  const evidenceId = evidence?.evidenceId ?? '';

  let category: EvidenceCategory = 'direct_appropriate';
  let rubricRef: string | null = null;
  const performanceMode = inferPerformanceMode(evidence);

  // Assistance classification (Section 35: never treat unknown as independent, never punish additional info)
  let assistanceClassification: EvidenceEligibilityResult['assistanceClassification'] = 'unknown';
  const linkedBaselineResp = evidence.decisionId
    ? ctx.baselineResponseById.get(evidence.decisionId)
    : undefined;

  if (linkedBaselineResp) {
    switch (linkedBaselineResp.assistanceStatus) {
      case 'none':
        assistanceClassification = 'independent';
        break;
      case 'clarification_requested':
        assistanceClassification = 'clarification_only';
        break;
      case 'hint_requested':
      case 'explanation_received':
        assistanceClassification = 'assisted';
        break;
      case 'solution_revealed':
        assistanceClassification = 'solution_revealed';
        break;
      case 'repeat_after_solution':
        assistanceClassification = 'repeat_after_solution';
        break;
      default:
        assistanceClassification = linkedBaselineResp.requestedAdditionalInfo
          ? 'additional_info_inquiry'
          : 'unknown';
        break;
    }
  } else if (evidence.requestedAssistance === true) {
    assistanceClassification = 'assisted';
  } else if (evidence.requestedAssistance === false) {
    assistanceClassification = 'independent';
  }

  const recencyClassification = resolveRecencyClassification(
    evidence.observedAt,
    ctx.referenceNowIso,
    ctx.policy.recencyWindowDays
  );

  // 1. Evidence ID & duplicate check
  if (!evidenceId || typeof evidenceId !== 'string' || evidenceId.trim() === '') {
    reasonCodes.push('MISSING_EVIDENCE_ID');
    reasonsArabic.push('معرّف الدليل مفقود أو غير صالح.');
  } else if (ctx.seenEvidenceIds.has(evidenceId)) {
    reasonCodes.push('DUPLICATE_EVIDENCE_ID');
    reasonsArabic.push('دليل مكرر بنفس المعرّف؛ تم استبعاد النسخة المكررة لمنع تضخيم الأدلة.');
  } else {
    ctx.seenEvidenceIds.add(evidenceId);
  }

  // 2. Source metadata & traceability
  if (!evidence.sourceType || !evidence.sourceContentId || !evidence.sourceContentVersion) {
    reasonCodes.push('MISSING_SOURCE_METADATA');
    reasonsArabic.push('بيانات مصدر الدليل أو نسخته غير مكتملة.');
  }
  if (!evidence.assessmentVersion) {
    reasonCodes.push('MISSING_ASSESSMENT_VERSION');
    reasonsArabic.push('إصدار قواعد التقييم غير مسجل على الدليل.');
  }
  if (!evidence.activityId) {
    reasonCodes.push('MISSING_LINKED_ACTIVITY');
    reasonsArabic.push('لا يوجد نشاط مرتبط بالدليل (activityId مفقود).');
  }

  // 3. Skill / Indicator / Rubric validation
  if (!VALID_SKILL_SET.has(evidence.skillId)) {
    reasonCodes.push('INVALID_SKILL_ID');
    reasonsArabic.push(`معرّف المهارة غير معتمد (${String(evidence.skillId)}).`);
  }

  if (!evidence.indicatorId || !VALID_INDICATOR_SET.has(evidence.indicatorId)) {
    reasonCodes.push('MISSING_OR_INVALID_INDICATOR_ID');
    reasonsArabic.push('الدليل غير مرتبط بمؤشر معرفي فرعي معتمد من المؤشرات الثلاثين.');
  } else {
    const indDef = COGNITIVE_INDICATOR_REGISTRY[evidence.indicatorId];
    const rubric = COGNITIVE_RUBRIC_REGISTRY[evidence.indicatorId];
    if (indDef && indDef.skillId !== evidence.skillId) {
      reasonCodes.push('MISSING_OR_INVALID_INDICATOR_ID');
      reasonsArabic.push(
        `عدم تطابق بين المؤشر (${evidence.indicatorId}) والمهارة (${evidence.skillId}).`
      );
    }
    if (!rubric) {
      reasonCodes.push('MISSING_RUBRIC_REFERENCE');
      reasonsArabic.push(`لا يوجد معيار أداء وصفي (Rubric) مرتبط بالمؤشر ${evidence.indicatorId}.`);
    } else {
      rubricRef = rubric.rubricId;
    }
  }

  // 4. Source-type & mappingStatus classification (Sections 10, 26–29, 34)
  if (evidence.sourceType === 'microgame_indirect') {
    category = 'not_suitable';
    reasonCodes.push('MICROGAME_UNVALIDATED_MAPPING');
    reasonsArabic.push(
      'نتائج الألعاب المصغرة (مثل impulse_radar) مفصولة عن القياس المعرفي المباشر حتى إعادة التحقق منها في الأوامر 30–36 (BOU-024).'
    );
  } else if (evidence.sourceType === 'self_assessment') {
    category = 'not_suitable';
    reasonCodes.push('SELF_ASSESSMENT_NOT_OBJECTIVE');
    reasonsArabic.push('التقييم الذاتي لا يُعامل كدليل أداء معرفي موضوعي.');
  } else if (evidence.sourceType === 'legacy_unverified' || evidence.evidenceStatus === 'LEGACY_UNVERIFIED') {
    category = 'legacy_unverified';
    reasonCodes.push('LEGACY_UNVERIFIED_SOURCE');
    reasonsArabic.push('دليل تاريخي غير متحقق منه؛ محفوظ للسجل ولا يدخل في القياس المعرفي الجديد.');
  } else if (evidence.mappingStatus === 'broad_rubric_estimate') {
    category = 'aggregate_estimate';
    reasonCodes.push('BROAD_AGGREGATE_SCENARIO_ESTIMATE');
    reasonsArabic.push(
      'تقدير تجميعي عام صادر من خيارات سيناريو قديمة تقيس المهارات الست معًا دون مؤشر فرعي محدد.'
    );
  } else if (evidence.mappingStatus === 'legacy_unvalidated_mapping') {
    category = 'not_suitable';
    reasonCodes.push('MICROGAME_UNVALIDATED_MAPPING');
    reasonsArabic.push('ارتباط قديم غير متحقق منه (legacy_unvalidated_mapping)؛ مستبعد من التقييم المعرفي الجديد.');
  } else if (linkedBaselineResp?.assessmentStatus === 'PENDING_ASSESSMENT') {
    category = 'pending_assessment';
    reasonCodes.push('PENDING_OPEN_ENDED_ASSESSMENT');
    reasonsArabic.push('استجابة مفتوحة تنتظر التقييم المناسب؛ لا تُمنح درجة تخمينية.');
  } else if (evidence.sourceType === 'learning_activity_check') {
    category = 'indirect';
    reasonCodes.push('NOT_SUITABLE_FOR_INDICATOR');
    reasonsArabic.push('إكمال الدروس والتحقق المفاهيمي يُصنف ضمن المعرفة التعليمية لا الأداء المعرفي المباشر.');
  } else if (evidence.sourceType === 'written_justification' && evidence.assessmentMethod.includes('regex')) {
    category = 'not_suitable';
    reasonCodes.push('NOT_SUITABLE_FOR_INDICATOR');
    reasonsArabic.push('التقييم القديم بالكلمات المفتاحية (regex) مستبعد من القياس المعرفي (مؤجل للأمر 08).');
  }

  // 5. Measurement scale compatibility guard (Section 20)
  if (evidence.measurementScale === '0_100') {
    if (category === 'direct_appropriate') {
      category = 'legacy_unverified';
    }
    reasonCodes.push('INCOMPATIBLE_SCALE_LEGACY_0_100');
    reasonsArabic.push(
      'المقياس القديم (0_100) غير متوافق مع المستويات الوصفية (rubric_level_0_4)؛ يُحفظ في المسار التاريخي ولا يُدمج أو يُحوّل تلقائيًا.'
    );
  } else if (evidence.measurementScale !== 'rubric_level_0_4') {
    category = 'not_suitable';
    reasonCodes.push('INVALID_MEASUREMENT_SCALE');
    reasonsArabic.push(`مقياس قياس غير معروف (${String(evidence.measurementScale)}).`);
  } else if (!isValidFiniteIntegerInRange(evidence.measurementValue, 0, 4)) {
    category = 'not_suitable';
    reasonCodes.push('INVALID_MEASUREMENT_VALUE');
    reasonsArabic.push(
      `قيمة القياس (${String(evidence.measurementValue)}) خارج النطاق الوصفي الصحيح (0 إلى 4).`
    );
  }

  // 6. Performance mode vs indicator suitability guard (Section 11)
  if (
    evidence.indicatorId &&
    GENERATION_REQUIRED_INDICATORS.has(evidence.indicatorId) &&
    (performanceMode === 'recognition' || performanceMode === 'selection')
  ) {
    category = 'not_suitable';
    reasonCodes.push('MISSING_GENERATION_OPPORTUNITY_IN_MCQ');
    reasonsArabic.push(
      `المؤشر (${evidence.indicatorId}) يتطلب إنتاجًا مفتوحًا ولا يمكن إثباته من اختيار متعدد فقط.`
    );
  }

  // 7. Repeat-after-solution exclusion from independent cognitive scoring (Section 36)
  if (assistanceClassification === 'repeat_after_solution') {
    reasonCodes.push('REPEAT_AFTER_SOLUTION_EXCLUDED');
    reasonsArabic.push(
      'محاولة مكررة بعد عرض الحل؛ محفوظة للتدريب لكنها لا تدخل في كفاية الأدلة أو مستوى الأداء المستقل.'
    );
  }

  // 8. Linked response traceability check for initial_assessment
  if (
    evidence.sourceType === 'initial_assessment' &&
    ctx.baselineResponseById.size > 0 &&
    (!evidence.decisionId || !ctx.baselineResponseById.has(evidence.decisionId))
  ) {
    reasonCodes.push('MISSING_LINKED_RESPONSE');
    reasonsArabic.push('لم يُعثر على استجابة التقييم الأولي المرتبطة بهذا الدليل.');
  }

  const eligible = reasonCodes.length === 0 && category === 'direct_appropriate';

  return {
    evidenceId,
    evidence,
    eligible,
    category,
    performanceMode,
    reasonCodes,
    reasonsArabic:
      eligible
        ? [
            `دليل مباشر ومؤهل مرتبط بالمؤشر ${evidence.indicatorId} (${rubricRef ?? 'rubric'}) عبر نمط أداء «${performanceMode ?? 'selection'}».`,
          ]
        : reasonsArabic,
    rubricRef,
    assistanceClassification,
    recencyClassification,
  };
}

// ============================================================================
// Evidence Grouping (Order 07 Section 12 — prevents bl_la_01_o2 inflation)
// ============================================================================

function resolveGroupWorldContext(
  evidence: CognitiveEvidence,
  baselineResponseById: EligibilityGateContext['baselineResponseById'],
  scenarioById: Map<string, Scenario>
): string | null {
  if (evidence.decisionId && baselineResponseById.has(evidence.decisionId)) {
    return baselineResponseById.get(evidence.decisionId)?.worldContext ?? null;
  }
  if (evidence.sourceType === 'initial_assessment') {
    const task = BASELINE_ASSESSMENT_BANK.find((t) => t.id === evidence.sourceContentId);
    return task?.worldContext ?? null;
  }
  const sc = scenarioById.get(evidence.sourceContentId);
  return sc?.worldId ?? null;
}

/**
 * Groups eligible evidences that originated from ONE response/decision/activity
 * so 3 indicator mappings from `bl_la_01_o2` count as 1 independent source unit.
 */
export function groupEligibleEvidenceBySource(
  eligibleResults: readonly EvidenceEligibilityResult[],
  ctx: EligibilityGateContext,
  scenarioById: Map<string, Scenario>
): EvidenceGroup[] {
  const buckets = new Map<string, EvidenceEligibilityResult[]>();

  const sorted = [...eligibleResults].sort((a, b) =>
    a.evidenceId.localeCompare(b.evidenceId)
  );

  for (const res of sorted) {
    const ev = res.evidence;
    let groupKey: string;
    if (ev.decisionId) {
      groupKey = `grp_resp_${ev.decisionId}`;
    } else if (ev.activityId) {
      groupKey = `grp_act_${ev.activityId}`;
    } else {
      groupKey = `grp_single_${ev.evidenceId}`;
    }
    const existing = buckets.get(groupKey);
    if (existing) {
      existing.push(res);
    } else {
      buckets.set(groupKey, [res]);
    }
  }

  const groups: EvidenceGroup[] = [];
  for (const [evidenceGroupId, items] of [...buckets.entries()].sort(([a], [b]) =>
    a.localeCompare(b)
  )) {
    const first = items[0];
    const ev = first.evidence;
    const indicatorSet = new Set<CognitiveIndicatorId>();
    for (const item of items) {
      if (item.evidence.indicatorId) {
        indicatorSet.add(item.evidence.indicatorId);
      }
    }
    const sourceKind: EvidenceGroup['sourceKind'] = ev.decisionId
      ? ev.sourceType === 'initial_assessment'
        ? 'baseline_response'
        : 'decision_step'
      : ev.activityId
      ? 'activity'
      : 'unlinked_single';

    groups.push({
      evidenceGroupId,
      sourceKind,
      responseOrDecisionId: ev.decisionId ?? null,
      activityId: ev.activityId,
      sessionId: ev.sessionId ?? null,
      sourceContentId: ev.sourceContentId,
      sourceType: ev.sourceType,
      worldContext: resolveGroupWorldContext(ev, ctx.baselineResponseById, scenarioById),
      observedAt: ev.observedAt,
      isRepeatAttempt: items.some((i) => i.evidence.isRepeatAttempt === true),
      assistanceClassification: first.assistanceClassification,
      memberEvidenceIds: items.map((i) => i.evidenceId),
      coveredIndicatorIds: [...indicatorSet].sort(),
      eligibleEvidenceCount: items.length,
      independentResponseUnitCount: 1,
    });
  }

  return groups;
}

// ============================================================================
// 9 Evidence Quality Factors (Order 07 Section 14 — zero invented weights)
// ============================================================================

export function assessEvidenceQuality(
  groups: readonly EvidenceGroup[],
  memberResults: readonly EvidenceEligibilityResult[],
  policy: ScoringPolicy
): EvidenceQualityAssessment {
  const uniqueSessions = new Set(groups.map((g) => g.sessionId).filter(Boolean)).size;
  const uniqueContexts = new Set(groups.map((g) => g.worldContext).filter(Boolean)).size;
  const uniqueTasks = new Set(groups.map((g) => g.sourceContentId).filter(Boolean)).size;
  const hasDifficultyData = memberResults.some(
    (r) => typeof r.evidence.activityDifficulty === 'number'
  );
  const assistanceKnown = memberResults.some(
    (r) => r.assistanceClassification !== 'unknown'
  );
  const anyAssisted = memberResults.some(
    (r) =>
      r.assistanceClassification === 'assisted' ||
      r.assistanceClassification === 'solution_revealed'
  );
  const anyRepeat = groups.some((g) => g.isRepeatAttempt);
  const anyRecent = memberResults.some((r) => r.recencyClassification === 'recent');
  const anyHistorical = memberResults.some((r) => r.recencyClassification === 'historical');
  const allComplete =
    groups.length > 0 &&
    memberResults.every(
      (r) =>
        Boolean(r.evidence.activityId) &&
        Boolean(r.evidence.sourceContentVersion) &&
        Boolean(r.rubricRef)
    );

  const factors: EvidenceQualityFactorScore[] = [
    {
      factorId: 'relevance',
      status: groups.length > 0 ? 'known' : 'not_applicable',
      operationalRating: groups.length > 0 ? 'high' : undefined,
      note:
        groups.length > 0
          ? 'جميع الأدلة المقبولة مرتبطة مباشرة بمؤشر ومعيار أداء محدد.'
          : 'لا توجد أدلة مؤهلة لتقييم الملاءمة.',
    },
    {
      factorId: 'specificity',
      status: memberResults.length > 0 ? 'known' : 'not_applicable',
      operationalRating:
        memberResults.length === 0
          ? undefined
          : groups.some((g) => g.eligibleEvidenceCount > 1)
          ? 'moderate'
          : 'high',
      note:
        groups.some((g) => g.eligibleEvidenceCount > 1)
          ? 'بعض الاستجابات تنتج أكثر من مؤشر واحد من نفس الخيار؛ تم تجميعها لمنع التضخيم.'
          : 'كل دليل يرتبط باستجابة محددة أو مؤشر مستقل.',
    },
    {
      factorId: 'independence',
      status: groups.length > 0 ? 'known' : 'not_applicable',
      operationalRating:
        groups.length >= 3 && uniqueSessions >= 2
          ? 'high'
          : groups.length >= 2
          ? 'moderate'
          : groups.length === 1
          ? 'limited'
          : undefined,
      note: `${groups.length} مصدر استجابة مستقل تشغيليًا عبر ${uniqueSessions} جلسة/جلسات.`,
    },
    {
      factorId: 'diversity',
      status: groups.length > 0 ? 'known' : 'not_applicable',
      operationalRating:
        uniqueContexts >= 2 && uniqueTasks >= 2
          ? 'high'
          : uniqueTasks >= 2
          ? 'moderate'
          : 'limited',
      note: `تنوع المهام: ${uniqueTasks}، تنوع السياقات: ${uniqueContexts}.`,
    },
    {
      factorId: 'recency',
      status: anyRecent || anyHistorical ? 'known' : 'unknown',
      operationalRating: anyRecent ? (anyHistorical ? 'moderate' : 'high') : anyHistorical ? 'limited' : undefined,
      note: anyRecent
        ? `تتوفر أدلة حديثة ضمن نافذة ${policy.recencyWindowDays} يومًا.`
        : anyHistorical
        ? 'الأدلة المتوفرة تاريخية وقد تحتاج إلى تحديث.'
        : 'تاريخ الملاحظة غير متوفر أو غير قابل للتحقق.',
    },
    {
      factorId: 'task_difficulty',
      status: hasDifficultyData ? 'known' : 'unknown',
      operationalRating: hasDifficultyData ? 'moderate' : undefined,
      note: hasDifficultyData
        ? 'مستوى صعوبة المهمة مسجل على الدليل.'
        : 'مستوى صعوبة المهمة غير مسجل لبعض أو كل الأدلة.',
    },
    {
      factorId: 'assistance',
      status: assistanceKnown ? 'known' : 'unknown',
      operationalRating: !assistanceKnown ? undefined : anyAssisted ? 'limited' : 'high',
      note: !assistanceKnown
        ? 'حالة المساعدة غير معروفة؛ لا تُفترض تلقائيًا استقلالية تامة.'
        : anyAssisted
        ? 'تضمنت بعض الأدلة تلميحًا أو مساعدة.'
        : 'لا توجد مساعدة مؤثرة على الإجابة مسجلة في هذه الأدلة.',
    },
    {
      factorId: 'repeat_attempt',
      status: groups.length > 0 ? 'known' : 'not_applicable',
      operationalRating: anyRepeat ? 'limited' : 'high',
      note: anyRepeat
        ? 'توجد محاولات إعادة لا تُحتسب لتضخيم كفاية الأدلة.'
        : 'الأدلة من محاولات أولى غير مكررة.',
    },
    {
      factorId: 'evidence_completeness',
      status: groups.length > 0 ? 'known' : 'not_applicable',
      operationalRating: allComplete ? 'high' : 'limited',
      note: allComplete
        ? 'سجلات الأدلة مكتملة المراجع والإصدارات.'
        : 'بعض المراجع أو الإصدارات غير مكتملة.',
    },
  ];

  const knownFactorsCount = factors.filter((f) => f.status === 'known').length;
  const unknownFactorsCount = factors.filter((f) => f.status === 'unknown').length;
  const notApplicableFactorsCount = factors.filter((f) => f.status === 'not_applicable').length;

  return {
    factors,
    knownFactorsCount,
    unknownFactorsCount,
    notApplicableFactorsCount,
    summaryNote: `عوامل معروفة: ${knownFactorsCount}/9 · غير معروفة: ${unknownFactorsCount} · غير منطبقة: ${notApplicableFactorsCount} (دون أوزان معايرة علميًا).`,
  };
}

// ============================================================================
// Evidence Sufficiency (Order 07 Section 16 — decoupled from performance)
// ============================================================================

export function determineEvidenceSufficiency(
  groups: readonly EvidenceGroup[],
  policy: ScoringPolicy
): EvidenceSufficiencyStatus {
  if (groups.length === 0) return 'NO_EVIDENCE';

  // Only non-repeat, non-solution-revealed groups count toward raising sufficiency beyond LIMITED
  const independentNonRepeat = groups.filter(
    (g) =>
      !g.isRepeatAttempt &&
      g.assistanceClassification !== 'repeat_after_solution' &&
      g.assistanceClassification !== 'solution_revealed' &&
      g.assistanceClassification !== 'assisted'
  );

  const uniqueSessions = new Set(independentNonRepeat.map((g) => g.sessionId).filter(Boolean)).size;
  const uniqueContexts = new Set(independentNonRepeat.map((g) => g.worldContext).filter(Boolean)).size;
  const uniqueTasks = new Set(independentNonRepeat.map((g) => g.sourceContentId).filter(Boolean)).size;

  const r = policy.sufficiencyRules;
  if (
    independentNonRepeat.length >= r.sufficientMinGroups &&
    uniqueSessions >= r.sufficientMinSessions &&
    uniqueContexts >= r.sufficientMinContexts &&
    uniqueTasks >= r.sufficientMinTasks
  ) {
    return 'SUFFICIENT_FOR_TRAINING';
  }

  if (
    independentNonRepeat.length >= r.developingMinGroups &&
    (uniqueSessions >= r.developingMinSessions || uniqueTasks >= 2)
  ) {
    return 'DEVELOPING';
  }

  return 'LIMITED';
}

// ============================================================================
// Conservative Ordinal Rubric Aggregation (Order 07 Sections 19 & 37)
// ============================================================================

export function aggregateOrdinalLevels(
  entries: readonly { ordinal: number; context: string | null }[],
  conflictSpreadThreshold = 2
): {
  summaryLevel: AssessedRubricLevel | null;
  distribution: OrdinalLevelDistribution;
  hasContextConflict: boolean;
  conflictSummary?: string;
} {
  const distribution = createEmptyDistribution();
  if (entries.length === 0) {
    return {
      summaryLevel: null,
      distribution,
      hasContextConflict: false,
    };
  }

  const ordinals: number[] = [];
  for (const e of entries) {
    if (!isValidFiniteIntegerInRange(e.ordinal, 0, 4)) continue;
    ordinals.push(e.ordinal);
    distribution[ORDINAL_TO_LEVEL[e.ordinal]] += 1;
  }

  if (ordinals.length === 0) {
    return {
      summaryLevel: null,
      distribution,
      hasContextConflict: false,
    };
  }

  ordinals.sort((a, b) => a - b);
  const minOrd = ordinals[0];
  const maxOrd = ordinals[ordinals.length - 1];
  const spread = maxOrd - minOrd;

  // Lower conservative median — NEVER arithmetic mean with fake decimals
  const medianLowerIndex = Math.floor((ordinals.length - 1) / 2);
  const summaryLevel = ORDINAL_TO_LEVEL[ordinals[medianLowerIndex]];

  const hasContextConflict = spread >= conflictSpreadThreshold;
  let conflictSummary: string | undefined;
  if (hasContextConflict) {
    const distinctContexts = [...new Set(entries.map((e) => e.context ?? 'غير محدد'))].sort();
    conflictSummary = `تباين ملحوظ في الأداء (${ORDINAL_TO_LEVEL[minOrd]} إلى ${ORDINAL_TO_LEVEL[maxOrd]}) عبر السياقات: ${distinctContexts.join('، ')}. لا يُخفى التباين بمتوسط رقمي.`;
  }

  return {
    summaryLevel,
    distribution,
    hasContextConflict,
    conflictSummary,
  };
}

function mapSufficiencyToMeasurementStatus(
  level: AssessedRubricLevel | null,
  sufficiency: EvidenceSufficiencyStatus
): MeasurementStatus {
  if (level === null || sufficiency === 'NO_EVIDENCE') return 'UNMEASURED';
  if (sufficiency === 'SUFFICIENT_FOR_TRAINING') return 'MEASURED';
  return 'PRELIMINARY';
}

// ============================================================================
// Decision Process vs Outcome (Order 07 Sections 22–23)
// ============================================================================

function classifyQuadrant(
  processScore: number,
  outcomeScore: number,
  declaredOutcomeType?: string
): { quadrant: DecisionOutcomeQuadrant; label: string } {
  if (declaredOutcomeType === 'good_decision_good_outcome') {
    return { quadrant: 'good_process_good_outcome', label: 'عملية تفكير جيدة ونتيجة جيدة' };
  }
  if (declaredOutcomeType === 'good_decision_bad_outcome') {
    return { quadrant: 'good_process_bad_outcome', label: 'عملية تفكير جيدة ونتيجة سلبية' };
  }
  if (declaredOutcomeType === 'weak_decision_good_outcome') {
    return { quadrant: 'weak_process_good_outcome', label: 'عملية تفكير ضعيفة ونتيجة إيجابية' };
  }
  if (declaredOutcomeType === 'weak_decision_bad_outcome') {
    return { quadrant: 'weak_process_bad_outcome', label: 'عملية تفكير ضعيفة ونتيجة سلبية' };
  }
  const goodProcess = processScore >= 70;
  const goodOutcome = outcomeScore >= 70;
  if (goodProcess && goodOutcome) {
    return { quadrant: 'good_process_good_outcome', label: 'عملية تفكير جيدة ونتيجة جيدة' };
  }
  if (goodProcess && !goodOutcome) {
    return { quadrant: 'good_process_bad_outcome', label: 'عملية تفكير جيدة ونتيجة سلبية' };
  }
  if (!goodProcess && goodOutcome) {
    return { quadrant: 'weak_process_good_outcome', label: 'عملية تفكير ضعيفة ونتيجة إيجابية' };
  }
  return { quadrant: 'weak_process_bad_outcome', label: 'عملية تفكير ضعيفة ونتيجة سلبية' };
}

export function evaluateDecisionProcessVsOutcome(
  scenario: Scenario,
  session: ScenarioSession
): DecisionProcessVsOutcomeEvaluation {
  const endingNode = scenario.nodes[session.currentNodeId];
  const ending = endingNode?.endingData;
  const decisions = session.decisions ?? [];

  const avgStepProcess =
    decisions.length > 0
      ? Math.round(decisions.reduce((sum, d) => sum + d.decisionQuality, 0) / decisions.length)
      : ending?.decisionQuality ?? 0;
  const endingDecisionQuality = ending?.decisionQuality ?? avgStepProcess;
  const outcomeScore = ending?.outcomeQuality ?? 0;
  const { quadrant, label } = classifyQuadrant(avgStepProcess, outcomeScore, ending?.outcomeType);
  const thresholdResult = classifyQuadrant(avgStepProcess, outcomeScore, undefined);
  const quadrantSource: DecisionProcessVsOutcomeEvaluation['quadrantSource'] =
    ending?.outcomeType &&
    [
      'good_decision_good_outcome',
      'good_decision_bad_outcome',
      'weak_decision_good_outcome',
      'weak_decision_bad_outcome',
    ].includes(ending.outcomeType)
      ? 'declared_ending_type'
      : 'score_threshold';
  const hasQuadrantScoreMismatch =
    quadrantSource === 'declared_ending_type' && thresholdResult.quadrant !== quadrant;
  const quadrantMismatchNote = hasQuadrantScoreMismatch
    ? `تباين موثّق: التصنيف المُعلن للنهاية هو (${quadrant}) بناءً على ending.outcomeType='${ending?.outcomeType}' (درجة نهاية القرار المعلنة: ${endingDecisionQuality})، بينما متوسط درجات الخطوات الفعلي (${avgStepProcess}) والنتيجة (${outcomeScore}) يقابلان عتبة (${thresholdResult.quadrant}).`
    : undefined;

  const requestedInfoCount = decisions.filter((d) => d.requestedAdditionalInfo).length;
  const infoOpportunityAvailable = Object.values(scenario.nodes).some((n) =>
    Boolean(n.additionalInfoAvailable)
  );
  const writtenJustificationCount = decisions.filter(
    (d) => Boolean(d.justificationText && d.justificationText.trim().length > 0)
  ).length;
  const changedCourseCount = decisions.filter((d, idx) =>
    idx > 0 && d.nodeId.includes('branch')
  ).length;

  const observedBehaviors: DecisionProcessBehaviorObservation[] = [
    {
      behaviorKey: 'problem_framing',
      labelArabic: 'تحديد المشكلة',
      observed: false,
      opportunityAvailable: false,
      note: 'لا تسجل المحاكاة الحالية هيكلة المشكلة كخطوة منفصلة (لا يُستنتج سلوك غير مسجل).',
    },
    {
      behaviorKey: 'information_seeking',
      labelArabic: 'فحص المعلومات الإضافية',
      observed: requestedInfoCount > 0,
      opportunityAvailable: infoOpportunityAvailable,
      note: infoOpportunityAvailable
        ? `طُلبت معلومات إضافية في ${requestedInfoCount} من أصل ${decisions.length} قرارات.`
        : 'لم يتضمن هذا السيناريو فرصة مسجلة لطلب معلومات إضافية.',
    },
    {
      behaviorKey: 'fact_assumption_separation',
      labelArabic: 'التمييز بين الحقائق والافتراضات',
      observed: false,
      opportunityAvailable: false,
      note: 'يُقيّم عبر محرك التحليل الدلالي للتبرير (الأمر 08) فقط؛ لا يُستنتج من regex.',
    },
    {
      behaviorKey: 'alternative_exploration',
      labelArabic: 'توليد أو استكشاف البدائل',
      observed: false,
      opportunityAvailable: false,
      note: 'تقديم خيارات جاهزة يقيس الاختيار لا توليد بدائل حرة.',
    },
    {
      behaviorKey: 'constraint_consideration',
      labelArabic: 'مراعاة القيود',
      observed: false,
      opportunityAvailable: false,
      note: 'غير معزول في سجل المحاكاة الحالي.',
    },
    {
      behaviorKey: 'risk_analysis',
      labelArabic: 'تحليل المخاطر',
      observed: false,
      opportunityAvailable: false,
      note: 'غير معزول في سجل المحاكاة الحالي.',
    },
    {
      behaviorKey: 'stakeholder_consideration',
      labelArabic: 'مراعاة الأطراف المعنية',
      observed: false,
      opportunityAvailable: false,
      note: 'تُعرض ردود الأطراف كنتيجة في النهاية، لا كقياس مستقل للعملية.',
    },
    {
      behaviorKey: 'conclusion_revision',
      labelArabic: 'مراجعة الاستنتاج عند مستجد',
      observed: changedCourseCount > 0 && decisions.some((d) => d.decisionQuality >= 80),
      opportunityAvailable: changedCourseCount > 0,
      note:
        changedCourseCount > 0
          ? 'تضمن المسار عقدة تحدٍ متفرعة تتيح التعديل أو التصلب.'
          : 'لم يصل المسار إلى عقدة مراجعة.',
    },
  ];

  const explanation =
    quadrant === 'good_process_bad_outcome'
      ? 'العملية الملاحظة كانت مناسبة، لكن النتيجة الظرفية جاءت سلبية؛ لا يُعاقب المستخدم معرفيًا على نتيجة غير متوقعة.'
      : quadrant === 'weak_process_good_outcome'
      ? 'النتيجة الظرفية بدت إيجابية أو مقبولة، لكن عملية التفكير المسجلة كانت محدودة؛ لا تُعد النتيجة الإيجابية دليلًا كافيًا على جودة التفكير.'
      : ending?.decisionVsOutcomeExplanation ??
        `فُصلت عملية القرار (${avgStepProcess}/100 في نطاق المحاكاة) عن نتيجتها (${outcomeScore}/100).`;

  return {
    scenarioId: scenario.id,
    sessionId: session.id,
    endingId: ending?.id ?? session.currentNodeId,
    quadrant,
    quadrantLabelArabic: label,
    processScoreLegacy0to100: avgStepProcess,
    endingDecisionQualityLegacy0to100: endingDecisionQuality,
    outcomeScoreLegacy0to100: outcomeScore,
    outcomeTypeDeclared: ending?.outcomeType ?? 'unspecified',
    quadrantSource,
    hasQuadrantScoreMismatch,
    quadrantMismatchNote,
    requestedInfoCount,
    totalDecisions: decisions.length,
    writtenJustificationCount,
    observedBehaviors,
    processVsOutcomeExplanation: explanation,
    cognitiveInterpretationLimit:
      'درجات العملية والنتيجة خاصة بنطاق المحاكاة القديمة (0_100) ولا تُدمج تلقائيًا في مستويات Rubric المعرفية (0_4).',
  };
}

// ============================================================================
// BOU-023 Orphan & Incomplete Evidence Audit (Order 07 Section 39)
// ============================================================================

export function auditOrphanAndIncompleteEvidence(params: {
  allEvidence: readonly CognitiveEvidence[];
  protectedBaselineEvidence: readonly CognitiveEvidence[];
  activityRecords: readonly ActivityRecord[];
  baselineResponseIds: Set<string>;
  legacyEvidenceCounts?: Record<CognitiveSkillId, number>;
}): OrphanEvidenceAudit {
  const activityIds = new Set(params.activityRecords.map((a) => a.activityId));
  const orphanActivityRefEvidenceIds: string[] = [];
  const missingResponseRefEvidenceIds: string[] = [];

  for (const ev of params.allEvidence) {
    if (
      ev.activityId &&
      params.activityRecords.length > 0 &&
      !activityIds.has(ev.activityId) &&
      ev.sourceType !== 'initial_assessment'
    ) {
      orphanActivityRefEvidenceIds.push(ev.evidenceId);
    }
    if (
      ev.sourceType === 'initial_assessment' &&
      ev.decisionId &&
      params.baselineResponseIds.size > 0 &&
      !params.baselineResponseIds.has(ev.decisionId)
    ) {
      missingResponseRefEvidenceIds.push(ev.evidenceId);
    }
  }

  const countMismatches: OrphanEvidenceAudit['countMismatches'] = [];
  if (params.legacyEvidenceCounts) {
    for (const skillId of VALID_SKILLS) {
      const stored = params.legacyEvidenceCounts[skillId] ?? 0;
      const actual = params.allEvidence.filter((e) => e.skillId === skillId).length;
      if (stored > actual) {
        countMismatches.push({
          skillId,
          storedSkillEvidenceCount: stored,
          actualTraceableEvidenceCount: actual,
        });
      }
    }
  }

  const notes: string[] = [];
  if (orphanActivityRefEvidenceIds.length > 0) {
    notes.push(
      `تم اكتشاف ${orphanActivityRefEvidenceIds.length} دليل/أدلة تشير إلى نشاط غير موجود في السجل الحالي (احتمال حذف FIFO ضمن BOU-023).`
    );
  }
  if (missingResponseRefEvidenceIds.length > 0) {
    notes.push(
      `تم اكتشاف ${missingResponseRefEvidenceIds.length} دليل تقييم أولي بلا استجابة مرتبطة.`
    );
  }
  if (countMismatches.length > 0) {
    notes.push(
      `يوجد تباين بين العدد التجميعي القديم (skillEvidenceCounts) وعدد الأدلة المتوفرة القابلة للتتبع في ${countMismatches.length} مهارة/مهارات؛ إعادة الاشتقاق جزئية.`
    );
  }
  if (notes.length === 0) {
    notes.push('جميع مراجع الأدلة الحالية متماسكة، مع بقاء معالجة حدود التخزين العامة (BOU-023) مفتوحة للأوامر 54–56.');
  }

  const isRecordHistoryComplete =
    orphanActivityRefEvidenceIds.length === 0 &&
    missingResponseRefEvidenceIds.length === 0 &&
    countMismatches.length === 0;

  return {
    isRecordHistoryComplete,
    totalEvidenceRecordsInspected: params.allEvidence.length,
    protectedBaselineEvidenceCount: params.protectedBaselineEvidence.length,
    orphanActivityRefEvidenceIds: [...new Set(orphanActivityRefEvidenceIds)].sort(),
    missingResponseRefEvidenceIds: [...new Set(missingResponseRefEvidenceIds)].sort(),
    countMismatches,
    partialRebuildOnly: !isRecordHistoryComplete,
    notes,
  };
}

// ============================================================================
// Validated Limited Recommendations (Order 07 Section 45)
// ============================================================================

const SKILL_CONTENT_REFS: Readonly<
  Record<CognitiveSkillId, { lessonId?: string; exerciseId?: string; scenarioId?: string }>
> = {
  logical_analysis: { lessonId: 'acad_root_cause', exerciseId: 'ex_root_01', scenarioId: 'prof_01' },
  critical_thinking: { lessonId: 'acad_critical_thinking', exerciseId: 'ex_fallacy_01', scenarioId: 'daily_05' },
  alternative_generation: { lessonId: 'acad_first_principles', exerciseId: 'ex_alternative_01', scenarioId: 'prof_02' },
  consequence_foresight: { lessonId: 'acad_second_order', exerciseId: 'ex_second_01', scenarioId: 'strat_01' },
  stakeholder_empathy: { lessonId: 'acad_game_theory', exerciseId: 'ex_persp_01', scenarioId: 'fam_01' },
  cognitive_flexibility: { lessonId: 'acad_uncertainty', scenarioId: 'strat_03' },
};

function buildLimitedRecommendations(
  skills: Record<CognitiveSkillId, SkillAssessment>
): ScoringRecommendation[] {
  const lessonMap = new Map(ACADEMY_LESSONS.map((l) => [l.id, l]));
  const exerciseMap = new Map(THINKING_LAB_EXERCISES.map((e) => [e.id, e]));
  const scenarioMap = new Map(ALL_SCENARIOS.map((s) => [s.id, s]));
  const recs: ScoringRecommendation[] = [];

  for (const skillId of VALID_SKILLS) {
    if (recs.length >= 4) break;
    const sk = skills[skillId];
    const refs = SKILL_CONTENT_REFS[skillId];

    if (
      sk.summaryPerformanceLevel === 'LEVEL_0' ||
      sk.summaryPerformanceLevel === 'LEVEL_1'
    ) {
      if (refs.exerciseId && exerciseMap.has(refs.exerciseId)) {
        const ex = exerciseMap.get(refs.exerciseId)!;
        recs.push({
          id: `rec_sc_${skillId}_improve`,
          kind: 'improve_observed_performance',
          kindLabelArabic: 'تحسين أداء ظهر في الأدلة',
          targetType: 'exercise',
          targetId: ex.id,
          title: ex.title,
          skillId,
          reason: `ظهرت أدلة أداء محدودة في مهارة «${sk.skillNameArabic}»؛ هذا التمرين يساعد على معالجة الفرصة الملاحظة.`,
          validatedReference: true,
        });
        continue;
      }
    }

    if (sk.evidenceSufficiency === 'NO_EVIDENCE' || sk.assessedIndicatorIds.length === 0) {
      if (refs.scenarioId && scenarioMap.has(refs.scenarioId)) {
        const sc = scenarioMap.get(refs.scenarioId)!;
        recs.push({
          id: `rec_sc_${skillId}_coverage`,
          kind: 'expand_coverage',
          kindLabelArabic: 'توسيع تغطية القياس',
          targetType: 'scenario',
          targetId: sc.id,
          title: sc.title,
          skillId,
          reason: `لم تُقس مهارة «${sk.skillNameArabic}» بعد؛ هذا لا يعني ضعفها، ويوصى بهذا النشاط لتوفير فرصة قياس.`,
          validatedReference: true,
        });
        continue;
      }
    } else if (sk.evidenceSufficiency === 'LIMITED' || sk.evidenceSufficiency === 'DEVELOPING') {
      if (refs.scenarioId && scenarioMap.has(refs.scenarioId)) {
        const sc = scenarioMap.get(refs.scenarioId)!;
        recs.push({
          id: `rec_sc_${skillId}_more`,
          kind: 'gather_more_evidence',
          kindLabelArabic: 'جمع أدلة إضافية',
          targetType: 'scenario',
          targetId: sc.id,
          title: sc.title,
          skillId,
          reason: `تحتاج مهارة «${sk.skillNameArabic}» إلى أدلة متنوعة إضافية لرفع كفاية الأدلة.`,
          validatedReference: true,
        });
        continue;
      }
    } else if (refs.lessonId && lessonMap.has(refs.lessonId)) {
      const lesson = lessonMap.get(refs.lessonId)!;
      recs.push({
        id: `rec_sc_${skillId}_concept`,
        kind: 'learn_concept',
        kindLabelArabic: 'تعلم مفهوم',
        targetType: 'lesson',
        targetId: lesson.id,
        title: lesson.title,
        skillId,
        reason: `لتوسيع الفهم المفاهيمي لمهارة «${sk.skillNameArabic}».`,
        validatedReference: true,
      });
    }
  }

  return recs;
}

// ============================================================================
// Main Central Scoring Entry Point
// ============================================================================

export function computeCognitiveScoring(
  input: CognitiveScoringInput
): CognitiveScoringResult {
  const policy = input.policy ?? DEFAULT_SCORING_POLICY;
  const computedAt = input.referenceNowIso ?? new Date().toISOString();
  const scenarios = input.scenarios ?? ALL_SCENARIOS;
  const scenarioById = new Map(scenarios.map((s) => [s.id, s]));
  const activityRecords = input.activityRecords ?? [];
  const activityById = new Map(activityRecords.map((a) => [a.activityId, a]));
  const baselineSessions = input.baselineSessions ?? [];
  const protectedBaselineEvidence = input.protectedBaselineEvidence ?? [];

  // Index baseline responses cleanly for traceability & pending open-ended detection
  const baselineResponseById: EligibilityGateContext['baselineResponseById'] = new Map();
  const pendingIndicatorIds = new Set<CognitiveIndicatorId>();
  const taskMap = new Map(BASELINE_ASSESSMENT_BANK.map((t) => [t.id, t]));

  for (const bs of baselineSessions) {
    for (const resp of bs.responses) {
      const task = taskMap.get(resp.taskId);
      baselineResponseById.set(resp.responseId, {
        session: bs,
        assistanceStatus: resp.assistanceStatus,
        requestedAdditionalInfo: resp.requestedAdditionalInfo,
        requestedClarification: resp.requestedClarification,
        assessmentStatus: resp.assessmentStatus,
        worldContext: task?.worldContext,
      });
      if (resp.assessmentStatus === 'PENDING_ASSESSMENT' && task) {
        for (const indId of task.targetIndicatorIds) {
          pendingIndicatorIds.add(indId);
        }
      }
    }
  }

  const scenarioDecisionIds = new Set<string>();
  for (const ss of input.scenarioSessions ?? []) {
    for (const dec of ss.decisions ?? []) {
      if (dec.decisionId) {
        scenarioDecisionIds.add(dec.decisionId);
      }
    }
  }

  // Merge protected baseline evidence + general evidenceRecords WITHOUT losing or duplicating
  const combinedRawEvidence = [...protectedBaselineEvidence, ...input.evidenceRecords].sort(
    (a, b) => (a.evidenceId || '').localeCompare(b.evidenceId || '')
  );

  const gateCtx: EligibilityGateContext = {
    policy,
    referenceNowIso: computedAt,
    activityById,
    baselineResponseById,
    scenarioDecisionIds,
    seenEvidenceIds: new Set<string>(),
  };

  const eligibilityResults = combinedRawEvidence.map((ev) =>
    evaluateEvidenceEligibility(ev, gateCtx)
  );
  const eligibleResults = eligibilityResults.filter((r) => r.eligible);
  const excludedResults = eligibilityResults.filter((r) => !r.eligible);

  // Deduplicate group membership across shared response/decision sources
  const evidenceGroups = groupEligibleEvidenceBySource(eligibleResults, gateCtx, scenarioById);
  const groupByEvidenceId = new Map<string, EvidenceGroup>();
  for (const grp of evidenceGroups) {
    for (const memberId of grp.memberEvidenceIds) {
      groupByEvidenceId.set(memberId, grp);
    }
  }

  // Build IndicatorAssessments for ALL 30 canonical indicators
  const indicators = {} as Record<CognitiveIndicatorId, IndicatorAssessment>;
  for (const indicatorId of INDICATOR_ORDER) {
    const indDef = COGNITIVE_INDICATOR_REGISTRY[indicatorId];
    const rubric = COGNITIVE_RUBRIC_REGISTRY[indicatorId];
    const matchingEligible = eligibleResults.filter((r) => r.evidence.indicatorId === indicatorId);
    const matchingExcluded = excludedResults.filter((r) => r.evidence.indicatorId === indicatorId);

    const indGroupMap = new Map<string, EvidenceGroup>();
    const levelEntries: { ordinal: number; context: string | null }[] = [];
    const modesSet = new Set<PerformanceMode>();
    const sessionIds = new Set<string>();
    const contextSet = new Set<string>();
    const taskSet = new Set<string>();
    const activitySet = new Set<string>();
    let latestEvidenceAt: string | null = null;

    for (const r of matchingEligible) {
      const grp = groupByEvidenceId.get(r.evidenceId);
      if (grp) {
        indGroupMap.set(grp.evidenceGroupId, grp);
        if (grp.sessionId) sessionIds.add(grp.sessionId);
        if (grp.worldContext) contextSet.add(grp.worldContext);
      }
      if (r.performanceMode) modesSet.add(r.performanceMode);
      taskSet.add(r.evidence.sourceContentId);
      if (r.evidence.activityId) activitySet.add(r.evidence.activityId);
      levelEntries.push({
        ordinal: r.evidence.measurementValue,
        context: grp?.worldContext ?? null,
      });
      if (
        r.evidence.observedAt &&
        (!latestEvidenceAt || r.evidence.observedAt > latestEvidenceAt)
      ) {
        latestEvidenceAt = r.evidence.observedAt;
      }
    }

    const indGroups = [...indGroupMap.values()].sort((a, b) =>
      a.evidenceGroupId.localeCompare(b.evidenceGroupId)
    );
    const sufficiency = determineEvidenceSufficiency(indGroups, policy);
    const agg = aggregateOrdinalLevels(levelEntries, policy.conflictSpreadThresholdLevels);
    const qualityAssessment = assessEvidenceQuality(indGroups, matchingEligible, policy);

    let assessmentStatus: IndicatorAssessmentStatus;
    if (matchingEligible.length > 0) {
      assessmentStatus = 'ASSESSED';
    } else if (pendingIndicatorIds.has(indicatorId)) {
      assessmentStatus = 'PENDING_ASSESSMENT';
    } else if (matchingExcluded.length > 0) {
      assessmentStatus = 'INVALID_EVIDENCE';
    } else {
      assessmentStatus = 'NOT_ASSESSED';
    }

    const performanceLevel = matchingEligible.length > 0 ? agg.summaryLevel : null;
    const measurementStatus = mapSufficiencyToMeasurementStatus(performanceLevel, sufficiency);

    const indicatorExplanation: ScoringExplanation = {
      summary:
        performanceLevel !== null
          ? `المستوى الوصفي الملاحظ: ${performanceLevel} (${RUBRIC_LEVEL_ARABIC_LABELS[performanceLevel]}) مع كفاية أدلة «${sufficiency}» من ${indGroups.length} مصدر/مصادر استجابة.`
          : assessmentStatus === 'PENDING_ASSESSMENT'
          ? 'توجد استجابة مفتوحة مرتبطة بهذا المؤشر وتنتظر التقييم المناسب.'
          : assessmentStatus === 'INVALID_EVIDENCE'
          ? 'توجد سجلات مرتبطة بهذا المؤشر لكنها استُبعدت عبر بوابة صلاحية الأدلة.'
          : 'لم تتوفر فرصة قياس مؤهلة لهذا المؤشر بعد؛ لا يعني ذلك ضعفًا.',
      usedEvidenceReasons: matchingEligible.map((r) => `${r.evidenceId}: ${r.reasonsArabic[0]}`),
      excludedEvidenceReasons: matchingExcluded.map((r) => ({
        evidenceId: r.evidenceId,
        reasons: r.reasonsArabic,
      })),
      assessedIndicators: performanceLevel !== null ? [indicatorId] : [],
      unassessedIndicators: performanceLevel === null ? [indicatorId] : [],
      limits: [
        'المستويات 0–4 وصفية مرتبة وليست مقياسًا فاصلًا أو نسبة مئوية.',
        ...(agg.hasContextConflict && agg.conflictSummary ? [agg.conflictSummary] : []),
      ],
      nextEvidenceNeeded:
        sufficiency === 'SUFFICIENT_FOR_TRAINING'
          ? []
          : [
              GENERATION_REQUIRED_INDICATORS.has(indicatorId)
                ? 'يتطلب هذا المؤشر مهمة إنتاج مفتوح وتقييمًا مناسبًا (الأمر 08).'
                : 'يحتاج إلى استجابات إضافية متنوعة عبر مهام وسياقات مختلفة لرفع كفاية الأدلة.',
            ],
    };

    indicators[indicatorId] = {
      indicatorId,
      skillId: indDef.skillId,
      rubricRef: rubric.rubricId,
      performanceLevel,
      performanceLevelArabic: performanceLevel
        ? RUBRIC_LEVEL_ARABIC_LABELS[performanceLevel]
        : assessmentStatus === 'PENDING_ASSESSMENT'
        ? 'ينتظر التقييم'
        : 'لم يُقيّم بعد',
      levelDistribution: agg.distribution,
      assessmentStatus,
      measurementStatus,
      evidenceSufficiency: sufficiency,
      hasContextConflict: agg.hasContextConflict,
      conflictSummary: agg.conflictSummary,
      eligibleEvidenceCount: matchingEligible.length,
      distinctEvidenceGroupCount: indGroups.length,
      distinctSessionCount: sessionIds.size,
      distinctContextCount: contextSet.size,
      distinctTaskCount: taskSet.size,
      sourceActivityCount: activitySet.size,
      performanceModesObserved: [...modesSet].sort(),
      evidenceReferences: matchingEligible.map((r) => r.evidenceId),
      excludedEvidenceReferences: matchingExcluded.map((r) => r.evidenceId),
      latestEvidenceAt,
      scoringPolicyVersion: policy.scoringPolicyVersion,
      qualityAssessment,
      explanation: indicatorExplanation,
    };
  }

  // Build SkillAssessments strictly from child indicators (NO coverage penalty multiplication!)
  const skills = {} as Record<CognitiveSkillId, SkillAssessment>;
  let totalAssessedIndicators = 0;
  let totalPendingIndicators = 0;
  let totalConflictingIndicators = 0;
  let skillsWithAnyEvidence = 0;

  for (const skillId of VALID_SKILLS) {
    const skillDef = COGNITIVE_SKILL_REGISTRY[skillId];
    const childIds = getIndicatorsForSkill(skillId);
    const childAssessments = childIds.map((id) => indicators[id]);

    const assessedChild = childAssessments.filter((i) => i.performanceLevel !== null);
    const pendingChild = childAssessments.filter(
      (i) => i.assessmentStatus === 'PENDING_ASSESSMENT'
    );
    const notAssessedChild = childAssessments.filter(
      (i) => i.performanceLevel === null && i.assessmentStatus !== 'PENDING_ASSESSMENT'
    );
    const conflictingChild = childAssessments.filter((i) => i.hasContextConflict);

    totalAssessedIndicators += assessedChild.length;
    totalPendingIndicators += pendingChild.length;
    totalConflictingIndicators += conflictingChild.length;
    if (assessedChild.length > 0) skillsWithAnyEvidence += 1;

    // Group distinct response units across this skill's assessed indicators
    const skillGroupMap = new Map<string, EvidenceGroup>();
    const skillLevelEntries: { ordinal: number; context: string | null }[] = [];
    for (const child of assessedChild) {
      for (const evId of child.evidenceReferences) {
        const grp = groupByEvidenceId.get(evId);
        if (grp) skillGroupMap.set(grp.evidenceGroupId, grp);
      }
      if (child.performanceLevel !== null) {
        skillLevelEntries.push({
          ordinal: ORDINAL_TO_LEVEL.indexOf(child.performanceLevel),
          context: child.indicatorId,
        });
      }
    }

    const skillGroups = [...skillGroupMap.values()];
    const skillSufficiency = determineEvidenceSufficiency(skillGroups, policy);
    const skillAgg = aggregateOrdinalLevels(
      skillLevelEntries,
      policy.conflictSpreadThresholdLevels
    );

    const summaryPerformanceLevel =
      assessedChild.length > 0 ? skillAgg.summaryLevel : null;
    const measurementStatus = mapSufficiencyToMeasurementStatus(
      summaryPerformanceLevel,
      skillSufficiency
    );

    const hasContextConflict =
      conflictingChild.length > 0 || skillAgg.hasContextConflict;

    const skillExplanation: ScoringExplanation = {
      summary:
        summaryPerformanceLevel !== null
          ? `تغطية المهارة: ${assessedChild.length} من ${childIds.length} مؤشرات · المستوى الوصفي المحافظ: ${summaryPerformanceLevel} (${RUBRIC_LEVEL_ARABIC_LABELS[summaryPerformanceLevel]}) · كفاية الأدلة: ${skillSufficiency}.`
          : `لا توجد أدلة مؤهلة كافية لمهارة «${skillDef.name}» بعد (${assessedChild.length} من ${childIds.length}). عدم القياس لا يعني ضعفًا.`,
      usedEvidenceReasons: assessedChild.map(
        (c) => `${c.indicatorId}: ${c.performanceLevel} (${c.distinctEvidenceGroupCount} مصدر استجابة)`
      ),
      excludedEvidenceReasons: childAssessments
        .flatMap((c) => c.explanation.excludedEvidenceReasons)
        .slice(0, 12),
      assessedIndicators: assessedChild.map((c) => c.indicatorId),
      unassessedIndicators: notAssessedChild.map((c) => c.indicatorId),
      limits: [
        'نسبة التغطية (مثل 2 من 5) تُعرض بصورة منفصلة ولا تُضرب في مستوى الأداء.',
        ...(hasContextConflict ? ['توجد تباينات بين المؤشرات أو السياقات داخل هذه المهارة.'] : []),
      ],
      nextEvidenceNeeded: notAssessedChild.map((c) => `توفير فرصة قياس مناسبة للمؤشر ${c.indicatorId}.`),
    };

    skills[skillId] = {
      skillId,
      skillNameArabic: skillDef.name,
      summaryPerformanceLevel,
      summaryPerformanceLevelArabic: summaryPerformanceLevel
        ? RUBRIC_LEVEL_ARABIC_LABELS[summaryPerformanceLevel]
        : pendingChild.length > 0
        ? 'بانتظار تقييم استجابة مفتوحة'
        : 'لم تُقيّم بعد',
      measurementStatus,
      evidenceSufficiency: skillSufficiency,
      assessedIndicatorIds: assessedChild.map((c) => c.indicatorId),
      pendingIndicatorIds: pendingChild.map((c) => c.indicatorId),
      notAssessedIndicatorIds: notAssessedChild.map((c) => c.indicatorId),
      conflictingIndicatorIds: conflictingChild.map((c) => c.indicatorId),
      totalSkillIndicators: childIds.length,
      coverageRatioLabel: `${assessedChild.length} من ${childIds.length}`,
      hasContextConflict,
      indicators: childAssessments,
      explanation: skillExplanation,
    };
  }

  // Overall measurement status
  const skillStatuses = VALID_SKILLS.map((id) => skills[id].measurementStatus);
  const overallMeasurementStatus: MeasurementStatus = skillStatuses.every((s) => s === 'UNMEASURED')
    ? 'UNMEASURED'
    : skillStatuses.some((s) => s === 'MEASURED')
    ? 'MEASURED'
    : 'PRELIMINARY';

  const coverage: AssessmentCoverage = {
    totalFrameworkIndicators: INDICATOR_ORDER.length,
    assessedIndicatorsCount: totalAssessedIndicators,
    pendingIndicatorsCount: totalPendingIndicators,
    notAssessedIndicatorsCount: Math.max(
      0,
      INDICATOR_ORDER.length - totalAssessedIndicators - totalPendingIndicators
    ),
    conflictingIndicatorsCount: totalConflictingIndicators,
    skillsWithAnyEvidenceCount: skillsWithAnyEvidence,
    skillsTotalCount: VALID_SKILLS.length,
    coverageLabel: `${totalAssessedIndicators} من ${INDICATOR_ORDER.length}`,
  };

  // Decision Process vs Outcome for completed scenario sessions
  const decisionProcessEvaluations: DecisionProcessVsOutcomeEvaluation[] = [];
  for (const sess of input.scenarioSessions ?? []) {
    if (sess.status !== 'completed') continue;
    const sc = scenarioById.get(sess.scenarioId);
    if (sc) {
      decisionProcessEvaluations.push(evaluateDecisionProcessVsOutcome(sc, sess));
    }
  }

  // Separated Academic Knowledge
  const completedLessons = [...new Set(input.completedLessonIds ?? [])];
  const completedExercises = [...new Set(input.completedExerciseIds ?? [])];
  const academicKnowledge: AcademicKnowledgeSummary = {
    completedLessonIds: completedLessons,
    completedLessonCount: completedLessons.length,
    completedExerciseIds: completedExercises,
    completedExerciseCount: completedExercises.length,
    note: 'إكمال الدروس والتمارين يُصنف ضمن المعرفة التعليمية والتدريب، ولا يرفع درجات المهارات المعرفية تلقائيًا.',
  };

  // Separated Microgame Performance (BOU-024)
  const tel = input.behavioralTelemetry;
  const microgamePerformance: MicrogamePerformanceSummary = {
    totalGamesPlayed: tel?.totalGamesPlayed ?? 0,
    gamesPlayedByType: { ...(tel?.gamesPlayedByType ?? {}) },
    avgReactionTimeMs: tel?.avgReactionTimeMs ?? null,
    impulseControlScore: tel?.impulseControlScore ?? null,
    workingMemoryScore: tel?.workingMemoryScore ?? null,
    analyticalFilterScore: tel?.analyticalFilterScore ?? null,
    recentResultsCount: tel?.recentResults?.length ?? 0,
    excludedFromCognitiveScoring: true,
    note: 'جميع نتائج الألعاب المصغرة (مثل impulse_radar) محفوظة هنا ومفصولة بالكامل عن القياس المعرفي المباشر.',
  };

  // Separated Transfer Evidence (none fabricated)
  const transferEvidence: TransferEvidenceSummary = {
    transferEvidenceCount: 0,
    evidenceIds: [],
    note: 'لم تُسجّل أدلة انتقال تعلم في سياقات واقعية مستقلة بعد.',
  };

  // Preserved Legacy 0_100 summary (never mixed)
  const legacy0to100Count = combinedRawEvidence.filter(
    (e) => e.measurementScale === '0_100'
  ).length;
  const legacyScores = input.legacySnapshot?.cumulativeSkillScores ?? {
    logical_analysis: null,
    critical_thinking: null,
    alternative_generation: null,
    consequence_foresight: null,
    stakeholder_empathy: null,
    cognitive_flexibility: null,
  };
  const legacyCounts = input.legacySnapshot?.skillEvidenceCounts ?? {
    logical_analysis: 0,
    critical_thinking: 0,
    alternative_generation: 0,
    consequence_foresight: 0,
    stakeholder_empathy: 0,
    cognitive_flexibility: 0,
  };
  const hasLegacySkillScores = VALID_SKILLS.some(
    (id) => typeof legacyScores[id] === 'number' && Number.isFinite(legacyScores[id])
  );
  const legacyAssessmentSummary: LegacyAssessmentSummary = {
    hasLegacySkillScores,
    legacySkillScores: { ...legacyScores },
    legacyEvidenceCounts: { ...legacyCounts },
    legacyCognitiveAssessmentStatus: input.legacySnapshot?.cognitiveAssessmentStatus ?? 'UNMEASURED',
    legacyScale0to100EvidenceCount: legacy0to100Count,
    excludedFromNewRubricScoring: true,
    note: 'النتائج التاريخية على مقياس 0–100 محفوظة هنا للتوافق الرجعي فقط، ولا تُدمج أو تُحوّل إلى مستويات Rubric (0–4).',
  };

  // BOU-023 Orphan / incomplete history audit
  const orphanAudit = auditOrphanAndIncompleteEvidence({
    allEvidence: combinedRawEvidence,
    protectedBaselineEvidence,
    activityRecords,
    baselineResponseIds: new Set(baselineResponseById.keys()),
    legacyEvidenceCounts: input.legacySnapshot?.skillEvidenceCounts,
  });

  const recommendations = buildLimitedRecommendations(skills);

  const globalExplanation: ScoringExplanation = {
    summary: `أدلة مؤهلة: ${eligibleResults.length} ضمن ${evidenceGroups.length} مصدر/مصادر استجابة مستقلة · مستبعدة: ${excludedResults.length} · التغطية: ${coverage.coverageLabel} مؤشرات.`,
    usedEvidenceReasons: eligibleResults
      .slice(0, 10)
      .map((r) => `${r.evidenceId}: ${r.reasonsArabic[0]}`),
    excludedEvidenceReasons: excludedResults.slice(0, 15).map((r) => ({
      evidenceId: r.evidenceId,
      reasons: r.reasonsArabic,
    })),
    assessedIndicators: INDICATOR_ORDER.filter((id) => indicators[id].performanceLevel !== null),
    unassessedIndicators: INDICATOR_ORDER.filter((id) => indicators[id].performanceLevel === null),
    limits: [
      'تقييم تدريبي غير سريري ولا يمثل اختبار ذكاء أو تشخيصًا نفسيًا.',
      'المستويات 0–4 وصفية مرتبة ولا تُجمع بالمتوسط الحسابي العشري.',
      'المقياسان 0–100 و0–4 مفصولان بالكامل ولا يُحوَّل أحدهما للآخر تلقائيًا.',
      ...(orphanAudit.partialRebuildOnly
        ? ['إعادة الاشتقاق جزئية لوجود سجلات ناقصة أو مراجع يتيمة (BOU-023).']
        : []),
    ],
    nextEvidenceNeeded: VALID_SKILLS.filter(
      (id) => skills[id].evidenceSufficiency !== 'SUFFICIENT_FOR_TRAINING'
    ).map((id) => `${COGNITIVE_SKILL_REGISTRY[id].name}: ${skills[id].evidenceSufficiency}`),
  };

  return {
    userId: input.userId,
    computedAt,
    scoringPolicyVersion: policy.scoringPolicyVersion,
    frameworkVersion: policy.frameworkVersion,
    rubricVersion: policy.rubricVersion,
    assessmentRulesVersion: policy.assessmentRulesVersion,
    policy,
    overallMeasurementStatus,
    coverage,
    skills,
    indicators,
    evidenceEligibilityResults: eligibilityResults,
    eligibleEvidenceIds: eligibleResults.map((r) => r.evidenceId),
    excludedEvidenceIds: excludedResults.map((r) => r.evidenceId),
    evidenceGroups,
    decisionProcessEvaluations,
    academicKnowledge,
    microgamePerformance,
    transferEvidence,
    legacyAssessmentSummary,
    orphanAudit,
    recommendations,
    explanation: globalExplanation,
    invariants: {
      noOverallIqScore: true,
      noScaleMixingPerformed: true,
      noCoveragePenaltyApplied: true,
      xpIsolated: true,
      selfAssessmentIsolated: true,
      microgamesExcludedFromCognitiveSkills: true,
      regexJustificationExcludedFromCognitiveSkills: true,
      isPartialRederivation: orphanAudit.partialRebuildOnly,
    },
  };
}

/**
 * Convenience helper to derive the central scoring result directly from a `UserProfile`.
 * Never mutates the profile.
 */
export function scoreUserProfile(
  profile: UserProfile,
  options?: {
    scenarioSessions?: readonly ScenarioSession[];
    scenarios?: readonly Scenario[];
    referenceNowIso?: string;
    policy?: ScoringPolicy;
  }
): CognitiveScoringResult {
  const baselineSessions = profile.baselineAssessment?.sessions ?? [];
  const protectedBaselineEvidence = profile.baselineAssessment?.protectedEvidence ?? [];

  return computeCognitiveScoring({
    userId: profile.id,
    evidenceRecords: profile.evidenceRecords ?? [],
    activityRecords: profile.activityRecords ?? [],
    baselineSessions,
    protectedBaselineEvidence,
    scenarioSessions: options?.scenarioSessions ?? [],
    scenarios: options?.scenarios ?? ALL_SCENARIOS,
    completedLessonIds: profile.completedLessonIds ?? [],
    completedExerciseIds: profile.completedExerciseIds ?? [],
    behavioralTelemetry: profile.behavioralTelemetry,
    legacySnapshot: {
      cumulativeSkillScores: profile.cumulativeSkillScores,
      skillEvidenceCounts: profile.skillEvidenceCounts ?? {
        logical_analysis: 0,
        critical_thinking: 0,
        alternative_generation: 0,
        consequence_foresight: 0,
        stakeholder_empathy: 0,
        cognitive_flexibility: 0,
      },
      cognitiveAssessmentStatus: profile.cognitiveAssessmentStatus ?? 'UNMEASURED',
    },
    referenceNowIso: options?.referenceNowIso,
    policy: options?.policy,
  });
}

/**
 * Produces an exact side-by-side comparison between legacy 0–100 scoring and the new
 * evidence-based rubric scoring engine on identical inputs (Order 07 Sections 25 & 52).
 */
export function compareLegacyVsNewScoring(params: {
  subjectLabel: string;
  profile: UserProfile;
  scenarioSessions?: readonly ScenarioSession[];
  scenarios?: readonly Scenario[];
  referenceNowIso?: string;
}): LegacyVsNewScoringComparison {
  const newResult = scoreUserProfile(params.profile, {
    scenarioSessions: params.scenarioSessions,
    scenarios: params.scenarios,
    referenceNowIso: params.referenceNowIso,
  });

  const legacyCounts = params.profile.skillEvidenceCounts ?? {
    logical_analysis: 0,
    critical_thinking: 0,
    alternative_generation: 0,
    consequence_foresight: 0,
    stakeholder_empathy: 0,
    cognitive_flexibility: 0,
  };

  const skillSummaries = {} as LegacyVsNewScoringComparison['newEngine']['skillSummaries'];
  const differencesAndReasons: string[] = [];

  for (const skillId of VALID_SKILLS) {
    const legacyVal = params.profile.cumulativeSkillScores[skillId];
    const newSkill = newResult.skills[skillId];
    skillSummaries[skillId] = {
      summaryPerformanceLevel: newSkill.summaryPerformanceLevel,
      measurementStatus: newSkill.measurementStatus,
      evidenceSufficiency: newSkill.evidenceSufficiency,
      coverageRatioLabel: newSkill.coverageRatioLabel,
      eligibleEvidenceCount: newSkill.indicators.reduce(
        (sum, ind) => sum + ind.eligibleEvidenceCount,
        0
      ),
    };

    if (legacyVal !== null && newSkill.summaryPerformanceLevel === null) {
      differencesAndReasons.push(
        `${COGNITIVE_SKILL_REGISTRY[skillId].name}: أعطى المحرك القديم درجة (${legacyVal}%) بينما أبقى المحرك الجديد المهارة غير مقاسة لعدم وجود أدلة rubric_level_0_4 مؤهلة.`
      );
    }
  }

  const excludedLegacyArtifacts: string[] = [];
  if (newResult.legacyAssessmentSummary.legacyScale0to100EvidenceCount > 0) {
    excludedLegacyArtifacts.push(
      `${newResult.legacyAssessmentSummary.legacyScale0to100EvidenceCount} دليل/أدلة بمقياس قديم (0_100) مستبعدة من التجميع الوصفي الجديد.`
    );
  }
  const excludedGames = newResult.evidenceEligibilityResults.filter((r) =>
    r.reasonCodes.includes('MICROGAME_UNVALIDATED_MAPPING')
  ).length;
  if (excludedGames > 0) {
    excludedLegacyArtifacts.push(
      `${excludedGames} دليل/أدلة ألعاب مصغرة غير محققة (BOU-024) مستبعدة من المهارات المعرفية.`
    );
  }
  const excludedBroad = newResult.evidenceEligibilityResults.filter((r) =>
    r.reasonCodes.includes('BROAD_AGGREGATE_SCENARIO_ESTIMATE')
  ).length;
  if (excludedBroad > 0) {
    excludedLegacyArtifacts.push(
      `${excludedBroad} تقدير/تقديرات تجميعية واسعة من سيناريوهات قديمة مستبعدة من القياس الفرعي المباشر.`
    );
  }

  return {
    subjectLabel: params.subjectLabel,
    legacyEngine: {
      cumulativeSkillScores: { ...params.profile.cumulativeSkillScores },
      skillEvidenceCounts: { ...legacyCounts },
      cognitiveAssessmentStatus: params.profile.cognitiveAssessmentStatus ?? 'UNMEASURED',
      weightedOverallScore: calculateWeightedSkillScore(params.profile.cumulativeSkillScores),
      notes: [
        'الدرجات القديمة تعتمد على متوسطات 0–100 وخيارات سيناريو تصدر لجميع المهارات الست مع مكافآت regex.',
      ],
    },
    newEngine: {
      scoringPolicyVersion: newResult.scoringPolicyVersion,
      overallMeasurementStatus: newResult.overallMeasurementStatus,
      skillSummaries,
      eligibleEvidenceCount: newResult.eligibleEvidenceIds.length,
      excludedEvidenceCount: newResult.excludedEvidenceIds.length,
      evidenceGroupCount: newResult.evidenceGroups.length,
    },
    differencesAndReasons,
    excludedLegacyArtifacts,
    interpretationLimits: [
      'اختلاف الأرقام بين المحركين لا يُقاس بالارتفاع أو الانخفاض بل بتحسن نزاهة القياس وقابلية التفسير.',
      'لم تُحوّل الدرجات القديمة (0_100) إلى مستويات Rubric (0_4) ولم تُدمج معها.',
    ],
  };
}
