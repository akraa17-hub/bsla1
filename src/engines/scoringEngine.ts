import {
  COGNITIVE_SKILL_REGISTRY,
  getMeasurementStatusLabel,
  getSkillMeasurementStatus,
  SKILL_ORDER,
} from '../core/cognitiveFramework';
import { ASSESSMENT_RULES_VERSION } from '../core/constants';
import { generateEntityId } from '../core/idGenerator';
import {
  CognitiveSkillId,
  DecisionRecord,
  FinalAnalysisReport,
  Scenario,
  ScenarioNode,
  ScenarioOption,
  ScenarioSession,
  SkillScoreValue,
} from '../types/bousalah';

export const COGNITIVE_SKILLS = COGNITIVE_SKILL_REGISTRY;
export { SKILL_ORDER, getSkillMeasurementStatus, getMeasurementStatusLabel };

/**
 * LEGACY HELPER (pre-Order 07): Evaluates optional user-written justification using
 * regex keyword signals for backward compatibility and gamification/feedback notes.
 *
 * IMPORTANT (Order 07 Section 34): Keyword bonuses from this function are STRICTLY
 * EXCLUDED from the new evidence-based cognitive scoring engine (`evidenceScoringEngine.ts`).
 * Semantic justification analysis is deferred to Order 08.
 */
export function evaluateWrittenJustification(justificationText?: string): {
  bonusPoints: number;
  detectedSignals: string[];
  skillBonuses: Partial<Record<CognitiveSkillId, number>>;
  feedback: string;
} {
  if (!justificationText || justificationText.trim().length < 10) {
    return {
      bonusPoints: 0,
      detectedSignals: [],
      skillBonuses: {},
      feedback: '',
    };
  }

  const text = justificationText.trim();
  const detectedSignals: string[] = [];
  const skillBonuses: Partial<Record<CognitiveSkillId, number>> = {};
  let bonusPoints = 0;

  // 1. Causal & Logical Connectors
  if (/(لأن|بسبب|نتيجة|بالتالي|يؤدي إلى|بما أن|لكي|حتى لا)/.test(text)) {
    detectedSignals.push('ربط سببي واضح بين القرار والهدف');
    skillBonuses.logical_analysis = 5;
    bonusPoints += 3;
  }

  // 2. Critical Thinking & Uncertainty / Assumption awareness
  if (/(افتراض|معلومات|نتأكد|تحقق|قد يكون|احتمال|غير واضح|نقص|دليل)/.test(text)) {
    detectedSignals.push('وعي بنقص المعلومات أو فحص للافتراضات');
    skillBonuses.critical_thinking = 6;
    skillBonuses.cognitive_flexibility = 4;
    bonusPoints += 4;
  }

  // 3. Stakeholder Empathy
  if (/(الفريق|الطرف|الآخر|العميل|الأسرة|شعور|ثقة|مصلحة|علاقة|ردة فعل|الجميع)/.test(text)) {
    detectedSignals.push('مراعاة لمصالح الأطراف الأخرى وأثر القرار عليهم');
    skillBonuses.stakeholder_empathy = 6;
    bonusPoints += 3;
  }

  // 4. Foresight & Long-term thinking
  if (/(المستقبل|طويل الأمد|لاحقًا|مخاطر|عواقب|المدى البعيد|تأثير|استدامة)/.test(text)) {
    detectedSignals.push('استحضار للأثر طويل الأمد والمخاطر المستقبلية');
    skillBonuses.consequence_foresight = 6;
    bonusPoints += 4;
  }

  // 5. Alternative / Trade-off thinking
  if (/(بديل|توازن|حل وسط|مرحلي|خيار|مقايضة|بينما|عوضًا عن)/.test(text)) {
    detectedSignals.push('موازنة واعية بين البدائل والمقايضات');
    skillBonuses.alternative_generation = 5;
    bonusPoints += 3;
  }

  if (detectedSignals.length === 0 && text.length >= 20) {
    detectedSignals.push('توضيح صريح للدافع وراء الاختيار');
    skillBonuses.logical_analysis = 3;
    bonusPoints += 2;
  }

  const cappedBonus = Math.min(10, bonusPoints);
  const feedback =
    detectedSignals.length > 0
      ? `تحليل تبريرك المكتوب أظهر: ${detectedSignals.join(' · ')}. (+${cappedBonus} نقاط جودة تفكير)`
      : 'تم توثيق تبريرك لقرارك في سجل المراجعة.';

  return {
    bonusPoints: cappedBonus,
    detectedSignals,
    skillBonuses,
    feedback,
  };
}

/**
 * Evaluates a single decision step, combining option rubrics, additional info inquiries,
 * and written justification signals.
 */
export function evaluateDecisionStep(
  node: ScenarioNode,
  option: ScenarioOption,
  requestedAdditionalInfo: boolean,
  justificationText?: string
): DecisionRecord {
  const justificationEval = evaluateWrittenJustification(justificationText);
  const infoBonus = requestedAdditionalInfo && node.additionalInfoAvailable
    ? node.additionalInfoAvailable.skillBonus
    : {};

  const finalSkills: Record<CognitiveSkillId, SkillScoreValue> = {
    logical_analysis: null,
    critical_thinking: null,
    alternative_generation: null,
    consequence_foresight: null,
    stakeholder_empathy: null,
    cognitive_flexibility: null,
  };

  for (const skillId of SKILL_ORDER) {
    const impact = option.skillImpacts[skillId];
    const jBonus = justificationEval.skillBonuses[skillId];
    const iBonus = infoBonus[skillId];
    const hasEvidence =
      impact !== undefined || jBonus !== undefined || iBonus !== undefined;
    if (!hasEvidence) {
      finalSkills[skillId] = null;
      continue;
    }
    const base = impact !== undefined ? impact : option.decisionQualityScore;
    finalSkills[skillId] = Math.min(
      100,
      Math.max(0, Math.round(base + (jBonus ?? 0) + (iBonus ?? 0)))
    );
  }

  const infoDecisionBonus = requestedAdditionalInfo ? 4 : 0;
  const decisionQuality = Math.min(
    100,
    Math.round(option.decisionQualityScore + justificationEval.bonusPoints + infoDecisionBonus)
  );

  return {
    decisionId: generateEntityId('decision', node.id),
    nodeId: node.id,
    stageTitle: node.stageTitle,
    optionId: option.id,
    optionLabel: option.label,
    optionPhilosophy: option.philosophy,
    availableOptionIds: node.options?.map((o) => o.id),
    assessmentVersion: ASSESSMENT_RULES_VERSION,
    justificationText: justificationText?.trim() || undefined,
    requestedAdditionalInfo,
    timestamp: new Date().toISOString(),
    decisionQuality,
    outcomeQuality: option.outcomeQualityScore,
    skillScores: finalSkills,
    immediateStrength: option.immediateFeedback.strengthPoint,
    immediateImprovement: option.immediateFeedback.improvementNote,
    justificationBonus:
      justificationEval.bonusPoints > 0
        ? {
            bonusPoints: justificationEval.bonusPoints,
            detectedSignals: justificationEval.detectedSignals,
            feedback: justificationEval.feedback,
          }
        : undefined,
  };
}

/**
 * Calculates the weighted overall thinking quality score using only measured skills.
 * Returns null when no skill has been measured yet (never substitutes 0 or 70).
 */
export function calculateWeightedSkillScore(
  skills: Record<CognitiveSkillId, SkillScoreValue>
): number | null {
  let weightedSum = 0;
  let totalWeight = 0;
  for (const skillId of SKILL_ORDER) {
    const val = skills[skillId];
    if (val !== null && val !== undefined && !Number.isNaN(val)) {
      const w = COGNITIVE_SKILLS[skillId].weight;
      weightedSum += val * w;
      totalWeight += w;
    }
  }
  if (totalWeight === 0) return null;
  return Math.round(weightedSum / totalWeight);
}

/**
 * Generates the comprehensive 12-section Final Analysis Report (A through L)
 * separating Decision Quality from Outcome Quality and linking every observation to actual decisions.
 */
export function generateFinalAnalysisReport(
  scenario: Scenario,
  session: ScenarioSession
): FinalAnalysisReport {
  const endingNode = scenario.nodes[session.currentNodeId];
  const ending = endingNode?.endingData || {
    id: 'default_ending',
    title: 'نهاية المسار',
    summary: endingNode?.narrative || 'اكتمل المسار.',
    outcomeType: 'balanced_tradeoff' as const,
    decisionQuality: 75,
    outcomeQuality: 75,
    decisionVsOutcomeExplanation: 'تم تقييم قراراتك بناءً على المعطيات المتاحة في كل مرحلة.',
    longTermImpact: 'تظهر آثار القرارات المتتالية على المدى المتوسط والبعيد.',
    stakeholderReactions: [],
  };

  const decisions = session.decisions;
  const skillBreakdown: Record<CognitiveSkillId, SkillScoreValue> = {
    logical_analysis: null,
    critical_thinking: null,
    alternative_generation: null,
    consequence_foresight: null,
    stakeholder_empathy: null,
    cognitive_flexibility: null,
  };

  if (decisions.length > 0) {
    for (const skillId of SKILL_ORDER) {
      const measuredValues = decisions
        .map((d) => d.skillScores[skillId])
        .filter((v): v is number => v !== null && v !== undefined && !Number.isNaN(v));
      if (measuredValues.length > 0) {
        const avg =
          measuredValues.reduce((acc, v) => acc + v, 0) / measuredValues.length;
        skillBreakdown[skillId] = Math.round(avg);
      }
    }
  }

  const avgDecisionStepQuality =
    decisions.length > 0
      ? decisions.reduce((acc, d) => acc + d.decisionQuality, 0) / decisions.length
      : ending.decisionQuality;

  const weightedSkills = calculateWeightedSkillScore(skillBreakdown);
  const overallDecisionQuality =
    weightedSkills !== null
      ? Math.round(
          avgDecisionStepQuality * 0.65 +
            weightedSkills * 0.25 +
            ending.decisionQuality * 0.1
        )
      : Math.round(avgDecisionStepQuality * 0.85 + ending.decisionQuality * 0.15);

  const overallOutcomeQuality = ending.outcomeQuality;

  // Extract evidence-linked strengths & weaknesses
  const strengths: string[] = [];
  const weaknesses: string[] = [];
  const unexaminedAssumptions: string[] = [];
  const unanticipatedConsequences: string[] = [];
  const unchosenAlternatives: {
    nodeStage: string;
    optionLabel: string;
    philosophy: string;
    whatWouldHaveHappened: string;
  }[] = [];

  for (const d of decisions) {
    if (d.decisionQuality >= 72) {
      strengths.push(`في مرحلة «${d.stageTitle}»: ${d.immediateStrength}`);
    } else {
      weaknesses.push(`في مرحلة «${d.stageTitle}»: ${d.immediateImprovement}`);
    }

    if (d.requestedAdditionalInfo) {
      strengths.push(`في مرحلة «${d.stageTitle}»: طلبت معلومات إضافية قبل التسرع في الحسم.`);
    }

    const node = scenario.nodes[d.nodeId];
    if (node && node.options) {
      const chosenOpt = node.options.find((o) => o.id === d.optionId);
      if (chosenOpt?.unexaminedAssumption) {
        unexaminedAssumptions.push(chosenOpt.unexaminedAssumption);
      }
      if (chosenOpt?.unanticipatedConsequence) {
        unanticipatedConsequences.push(chosenOpt.unanticipatedConsequence);
      }

      for (const altOpt of node.options) {
        if (altOpt.id !== d.optionId) {
          unchosenAlternatives.push({
            nodeStage: node.stageTitle,
            optionLabel: altOpt.label,
            philosophy: altOpt.philosophy,
            whatWouldHaveHappened: altOpt.immediateFeedback.strengthPoint,
          });
        }
      }
    }
  }

  const measuredBreakdownIds = SKILL_ORDER.filter(
    (id) => skillBreakdown[id] !== null && skillBreakdown[id] !== undefined
  );

  if (strengths.length === 0 && measuredBreakdownIds.length > 0) {
    const topSkill = [...measuredBreakdownIds].sort(
      (a, b) => (skillBreakdown[b] as number) - (skillBreakdown[a] as number)
    )[0];
    strengths.push(
      `حافظت على مؤشر جيد في «${COGNITIVE_SKILLS[topSkill].name}» (${skillBreakdown[topSkill]}%) عبر مراحل الموقف.`
    );
  }

  if (weaknesses.length === 0 && measuredBreakdownIds.length > 0) {
    const lowestSkill = [...measuredBreakdownIds].sort(
      (a, b) => (skillBreakdown[a] as number) - (skillBreakdown[b] as number)
    )[0];
    weaknesses.push(
      `يمكنك تعميق زاوية «${COGNITIVE_SKILLS[lowestSkill].name}» (${skillBreakdown[lowestSkill]}%) عبر فحص أثر القرار من الدرجة الثانية.`
    );
  }

  if (unexaminedAssumptions.length === 0) {
    unexaminedAssumptions.push(...scenario.hiddenAssumptions.slice(0, 2));
  }

  if (unanticipatedConsequences.length === 0) {
    unanticipatedConsequences.push(ending.longTermImpact);
  }

  const pathSummary = `بدأت الموقف في «${scenario.title}» واتخذت ${decisions.length} قرارات متتابعة انتهت إلى مسار «${ending.title}». بلغت جودة عملية التفكير ${overallDecisionQuality}% مقارنة بجودة النتيجة الظرفية البالغة ${overallOutcomeQuality}%.`;

  const xpEarned = Math.round(
    45 + scenario.difficulty * 15 + overallDecisionQuality * 0.4
  );

  return {
    sessionId: session.id,
    scenario,
    ending,
    pathSummary,
    decisions,
    overallDecisionQuality,
    overallOutcomeQuality,
    skillBreakdown,
    strengths,
    weaknesses,
    unexaminedAssumptions,
    unanticipatedConsequences,
    unchosenAlternatives: unchosenAlternatives.slice(0, 5),
    suggestedAlternativePath: scenario.alternativePathSuggestion,
    coreLesson: scenario.coreLesson,
    practicalExercise: scenario.practicalExercise,
    xpEarned,
  };
}
