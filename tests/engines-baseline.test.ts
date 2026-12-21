import { describe, expect, it } from 'vitest';
import { ALL_SCENARIOS } from '../src/data/scenarios';
import {
  BOUSALAH_LEVELS,
  evaluateNewAchievements,
  resolveLevelFromXp,
} from '../src/engines/achievementEngine';
import {
  createScenarioSession,
  requestAdditionalNodeInfo,
  submitNodeDecision,
} from '../src/engines/decisionEngine';
import {
  getPatternConfidence,
  getBreakPatternChallenge,
} from '../src/engines/patternEngine';
import {
  calculateWeightedSkillScore,
  COGNITIVE_SKILLS,
  evaluateDecisionStep,
  evaluateWrittenJustification,
  generateFinalAnalysisReport,
  SKILL_ORDER,
} from '../src/engines/scoringEngine';
import { createDefaultProfile } from '../src/services/storageService';

describe('نطاقات وسلامة المحركات المعرفية (Engine Baseline Bounds)', () => {
  it('تجمع أوزان المهارات المعرفية الست 1.00 بدقة', () => {
    const totalWeight = SKILL_ORDER.reduce(
      (sum, skillId) => sum + COGNITIVE_SKILLS[skillId].weight,
      0
    );
    expect(totalWeight).toBeCloseTo(1, 5);
  });

  it('يحسب calculateWeightedSkillScore القيم ضمن النطاق [0, 100]', () => {
    expect(
      calculateWeightedSkillScore({
        logical_analysis: 0,
        critical_thinking: 0,
        alternative_generation: 0,
        consequence_foresight: 0,
        stakeholder_empathy: 0,
        cognitive_flexibility: 0,
      })
    ).toBe(0);

    expect(
      calculateWeightedSkillScore({
        logical_analysis: 100,
        critical_thinking: 100,
        alternative_generation: 100,
        consequence_foresight: 100,
        stakeholder_empathy: 100,
        cognitive_flexibility: 100,
      })
    ).toBe(100);
  });

  it('يسقف evaluateWrittenJustification النقاط الإضافية عند 10 نقاط كحد أقصى', () => {
    const richText =
      'لأن القرار يؤثر على الفريق والعميل، ويجب التحقق من الافتراض ونقص المعلومات وموازنة البدائل والمقايضات لتفادي مخاطر المستقبل على المدى البعيد.';
    const result = evaluateWrittenJustification(richText);
    expect(result.bonusPoints).toBeGreaterThan(0);
    expect(result.bonusPoints).toBeLessThanOrEqual(10);
    expect(result.detectedSignals.length).toBeGreaterThan(0);
  });

  it('يحافظ evaluateDecisionStep على جميع درجات المهارات وجودة القرار ضمن [0, 100]', () => {
    const scenario = ALL_SCENARIOS[0];
    const decisionNode = Object.values(scenario.nodes).find(
      (n) => n.options && n.options.length > 0
    );
    expect(decisionNode).toBeDefined();

    const option = decisionNode!.options![0];
    const record = evaluateDecisionStep(
      decisionNode!,
      option,
      true,
      'لأن هناك افتراض غير واضح ومخاطر مستقبلية على الفريق والبدائل المتاحة.'
    );

    expect(record.decisionQuality).toBeGreaterThanOrEqual(0);
    expect(record.decisionQuality).toBeLessThanOrEqual(100);
    expect(record.outcomeQuality).toBeGreaterThanOrEqual(0);
    expect(record.outcomeQuality).toBeLessThanOrEqual(100);
    for (const skillId of SKILL_ORDER) {
      const score = record.skillScores[skillId];
      if (score !== null) {
        expect(score).toBeGreaterThanOrEqual(0);
        expect(score).toBeLessThanOrEqual(100);
      }
    }
  });

  it('يسير session من عقدة البداية حتى النهاية ويُنتج تقريرًا بدرجات ضمن [0, 100]', () => {
    const scenario = ALL_SCENARIOS[0];
    let session = createScenarioSession(scenario, 1);
    let safetyCounter = 0;

    while (session.status !== 'completed' && safetyCounter < 20) {
      safetyCounter++;
      const node = scenario.nodes[session.currentNodeId];
      if (node.additionalInfoAvailable) {
        session = requestAdditionalNodeInfo(scenario, session);
      }
      if (node.options && node.options.length > 0) {
        const res = submitNodeDecision(
          scenario,
          session,
          node.options[0].id,
          'بسبب الحاجة للتحقق من البدائل وأثرها على الفريق.'
        );
        session = res.updatedSession;
      } else if (node.nextNodeId) {
        session = {
          ...session,
          currentNodeId: node.nextNodeId,
          visitedNodeIds: [...session.visitedNodeIds, node.nextNodeId],
        };
      } else {
        break;
      }
    }

    expect(session.status).toBe('completed');
    const report = generateFinalAnalysisReport(scenario, session);
    expect(report.overallDecisionQuality).toBeGreaterThanOrEqual(0);
    expect(report.overallDecisionQuality).toBeLessThanOrEqual(100);
    expect(report.overallOutcomeQuality).toBeGreaterThanOrEqual(0);
    expect(report.overallOutcomeQuality).toBeLessThanOrEqual(100);
    expect(report.xpEarned).toBeGreaterThan(0);
    for (const skillId of SKILL_ORDER) {
      const score = report.skillBreakdown[skillId];
      if (score !== null) {
        expect(score).toBeGreaterThanOrEqual(0);
        expect(score).toBeLessThanOrEqual(100);
      }
    }
  });

  it('يصنف getPatternConfidence درجات الثقة حسب التكرار', () => {
    expect(getPatternConfidence(1)).toBe('مؤشر أولي');
    expect(getPatternConfidence(3)).toBe('نمط متكرر');
    expect(getPatternConfidence(5)).toBe('نمط مستقر نسبيًا');
  });

  it('يرجع resolveLevelFromXp المستوى المتوافق مع عتبات XP', () => {
    expect(resolveLevelFromXp(0).level).toBe(BOUSALAH_LEVELS[0].level);
    expect(resolveLevelFromXp(150).level).toBe(2);
    expect(resolveLevelFromXp(99999).level).toBe(BOUSALAH_LEVELS[BOUSALAH_LEVELS.length - 1].level);
  });
});

/**
 * POST-ORDER-03 INTEGRITY TESTS + REMAINING CHARACTERIZATION TESTS.
 */
describe('تحقق نزاهة البيانات بعد الأمر 03 وتوصيف العيوب المتبقية للأوامر اللاحقة', () => {
  it('BOU-001 (Resolved): createDefaultProfile يبدأ فارغًا تمامًا بدون بيانات وهمية أو درجات افتراضية', () => {
    const profile = createDefaultProfile();
    expect(profile.name).toBe('');
    expect(profile.email).toBe('');
    expect(profile.roleTitle).toBe('');
    expect(profile.onboardingCompleted).toBe(false);
    expect(profile.completedScenarioIds).toEqual([]);
    expect(profile.completedLessonIds).toEqual([]);
    expect(profile.completedExerciseIds).toEqual([]);
    expect(profile.unlockedAchievementIds).toEqual([]);
    expect(profile.skillHistory).toEqual([]);
    expect(profile.xp).toBe(0);
    expect(profile.streakDays).toBe(0);
    expect(profile.lastActiveDate).toBeNull();
    expect(profile.cognitiveAssessmentStatus).toBe('UNMEASURED');
    for (const skillId of SKILL_ORDER) {
      expect(profile.cumulativeSkillScores[skillId]).toBeNull();
      expect(profile.skillEvidenceCounts?.[skillId]).toBe(0);
    }
    expect(Object.values(profile.patternCounts).every((c) => c === 0)).toBe(true);
  });

  it('BOU-004 (Future Order 51): evaluateNewAchievements لا يزال يعتمد على بادئة معرف السيناريو المولّد', () => {
    const profile = {
      ...createDefaultProfile(),
      completedScenarioIds: ['gen_adapt_1', 'gen_adapt_2', 'gen_adapt_3'],
      unlockedAchievementIds: [],
    };
    const unlocked = evaluateNewAchievements(profile).map((a) => a.id);
    // All 3 start with "gen_", so distinctPrefixes.size === 1 even if their worldIds differ
    expect(unlocked).not.toContain('milestone_five_worlds');
  });

  it('BOU-003 (Resolved): generateFinalAnalysisReport يرجع null لجميع المهارات عند غياب القرارات', () => {
    const scenario = ALL_SCENARIOS[0];
    const emptySession = createScenarioSession(scenario, 1);
    const report = generateFinalAnalysisReport(scenario, emptySession);
    for (const skillId of SKILL_ORDER) {
      expect(report.skillBreakdown[skillId]).toBeNull();
    }
  });

  it('BOU-005 (Resolved): getBreakPatternChallenge لا يختلق أنماطًا للمستخدم بدون قرارات', () => {
    const fresh = createDefaultProfile();
    const challenge = getBreakPatternChallenge(fresh, ALL_SCENARIOS);
    expect(challenge.targetPattern).toBeNull();
    expect(challenge.isDiagnostic).toBe(false);
    expect(challenge.challengeReason).toContain('لا تتوفر أدلة كافية');
  });
});
