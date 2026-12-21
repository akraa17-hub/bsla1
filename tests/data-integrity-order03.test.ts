import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { STORAGE_KEYS } from '../src/core/constants';
import { ALL_SCENARIOS } from '../src/data/scenarios';
import { evaluateNewAchievements } from '../src/engines/achievementEngine';
import { createScenarioSession } from '../src/engines/decisionEngine';
import {
  buildBehavioralTelemetryBrief,
  evaluateMicroGameResult,
} from '../src/engines/microGameEngine';
import { getBreakPatternChallenge } from '../src/engines/patternEngine';
import {
  calculateWeightedSkillScore,
  getSkillMeasurementStatus,
  SKILL_ORDER,
} from '../src/engines/scoringEngine';
import {
  KeyValueStorage,
  LocalStorageUserDataRepository,
} from '../src/repositories/localStorageUserDataRepository';
import {
  createDefaultProfile,
  loadActiveProfile,
  recordCompletedScenarioImpact,
  recordMicroGameResult,
  resetAllUserData,
  saveProfile,
  setUserDataRepository,
} from '../src/services/storageService';
import type { FinalAnalysisReport, UserProfile } from '../src/types/bousalah';

function createMemoryStorage(): KeyValueStorage {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

describe('Order 03 — Evidence-Based Data Integrity & Initialization', () => {
  let originalRepo: ReturnType<typeof LocalStorageUserDataRepository.prototype.loadProfilesMap> | null = null;
  let memoryStorage: KeyValueStorage;

  beforeEach(() => {
    void originalRepo;
    memoryStorage = createMemoryStorage();
    setUserDataRepository(new LocalStorageUserDataRepository(memoryStorage));
  });

  afterEach(() => {
    setUserDataRepository(new LocalStorageUserDataRepository());
  });

  it('initializes and resets user profile strictly empty without XP, streaks, dates, scores, or patterns', () => {
    const loaded = loadActiveProfile();
    expect(loaded.name).toBe('');
    expect(loaded.email).toBe('');
    expect(loaded.roleTitle).toBe('');
    expect(loaded.onboardingCompleted).toBe(false);
    expect(loaded.preferences.preferredWorlds).toEqual([]);
    expect(loaded.preferences.goals).toEqual([]);
    expect(loaded.xp).toBe(0);
    expect(loaded.level).toBe(1);
    expect(loaded.streakDays).toBe(0);
    expect(loaded.lastActiveDate).toBeNull();
    expect(loaded.cognitiveAssessmentStatus).toBe('UNMEASURED');
    expect(loaded.completedScenarioIds).toEqual([]);
    expect(loaded.completedLessonIds).toEqual([]);
    expect(loaded.completedExerciseIds).toEqual([]);
    expect(loaded.unlockedAchievementIds).toEqual([]);
    expect(loaded.skillHistory).toEqual([]);
    expect(evaluateNewAchievements(loaded)).toEqual([]);

    for (const sk of SKILL_ORDER) {
      expect(loaded.cumulativeSkillScores[sk]).toBeNull();
      expect(loaded.skillEvidenceCounts?.[sk]).toBe(0);
    }

    // Mutate profile with fake progress then reset
    const polluted: UserProfile = {
      ...loaded,
      xp: 500,
      streakDays: 9,
      lastActiveDate: '2026-12-20',
      completedScenarioIds: ['prof_01'],
      unlockedAchievementIds: ['first_step'],
    };
    saveProfile(polluted, { markActivity: false });

    const reset = resetAllUserData(loaded.id);
    expect(reset.xp).toBe(0);
    expect(reset.streakDays).toBe(0);
    expect(reset.lastActiveDate).toBeNull();
    expect(reset.completedScenarioIds).toEqual([]);
    expect(reset.unlockedAchievementIds).toEqual([]);
    expect(reset.cognitiveAssessmentStatus).toBe('UNMEASURED');
    expect(memoryStorage.getItem(STORAGE_KEYS.ACTIVE_USER_ID)).toBe(loaded.id);
  });

  it('distinguishes UNMEASURED (null) from a real score of 0 and renormalizes weights only across measured skills', () => {
    expect(
      calculateWeightedSkillScore({
        logical_analysis: null,
        critical_thinking: null,
        alternative_generation: null,
        consequence_foresight: null,
        stakeholder_empathy: null,
        cognitive_flexibility: null,
      })
    ).toBeNull();

    // Only logical_analysis measured with genuine 0 -> overall must be 0, NOT null or 70
    expect(
      calculateWeightedSkillScore({
        logical_analysis: 0,
        critical_thinking: null,
        alternative_generation: null,
        consequence_foresight: null,
        stakeholder_empathy: null,
        cognitive_flexibility: null,
      })
    ).toBe(0);

    // logical_analysis (weight 0.2) = 80, critical_thinking (weight 0.2) = 60 -> weighted avg = 70
    expect(
      calculateWeightedSkillScore({
        logical_analysis: 80,
        critical_thinking: 60,
        alternative_generation: null,
        consequence_foresight: null,
        stakeholder_empathy: null,
        cognitive_flexibility: null,
      })
    ).toBe(70);

    expect(getSkillMeasurementStatus(null, 0)).toBe('UNMEASURED');
    expect(getSkillMeasurementStatus(0, 1)).toBe('PRELIMINARY');
    expect(getSkillMeasurementStatus(0, 3)).toBe('MEASURED');
  });

  it('records first scenario measurement directly without blending with 70 and upgrades status at 3 evidences', () => {
    const scenario = ALL_SCENARIOS[0];
    const session1 = createScenarioSession(scenario, 1);
    const session2 = createScenarioSession(scenario, 2);
    const session3 = createScenarioSession(scenario, 3);
    let profile = createDefaultProfile('u_evidence');

    const makeReport = (sessionId: string, score: number): FinalAnalysisReport => ({
      sessionId,
      scenario,
      ending: scenario.nodes[Object.keys(scenario.nodes).find((k) => scenario.nodes[k].type === 'ENDING')!].endingData!,
      overallDecisionQuality: score,
      overallOutcomeQuality: score,
      xpEarned: 40,
      decisions: [],
      skillBreakdown: {
        logical_analysis: score,
        critical_thinking: null,
        alternative_generation: null,
        consequence_foresight: null,
        stakeholder_empathy: null,
        cognitive_flexibility: null,
      },
      strengths: [],
      weaknesses: [],
      unexaminedAssumptions: [],
      unanticipatedConsequences: [],
      unchosenAlternatives: [],
      suggestedAlternativePath: { title: '', explanation: '' },
      coreLesson: '',
      practicalExercise: { question: '', reflectionPrompts: [] },
      pathSummary: '',
    });

    // 1st evidence: real score 60 must be stored as 60 (NOT 70*0.65 + 60*0.35 = 67)
    profile = recordCompletedScenarioImpact(profile, scenario, session1, makeReport(session1.id, 60));
    expect(profile.cumulativeSkillScores.logical_analysis).toBe(60);
    expect(profile.cumulativeSkillScores.critical_thinking).toBeNull();
    expect(profile.skillEvidenceCounts?.logical_analysis).toBe(1);
    expect(profile.cognitiveAssessmentStatus).toBe('PRELIMINARY');
    expect(profile.lastActiveDate).not.toBeNull();

    // 2nd evidence (distinct session): EMA blends 60*0.65 + 80*0.35 = 67
    profile = recordCompletedScenarioImpact(profile, scenario, session2, makeReport(session2.id, 80));
    expect(profile.cumulativeSkillScores.logical_analysis).toBe(67);
    expect(profile.skillEvidenceCounts?.logical_analysis).toBe(2);
    expect(profile.cognitiveAssessmentStatus).toBe('PRELIMINARY');

    // 3rd evidence (distinct session) promotes overall cognitiveAssessmentStatus to MEASURED
    profile = recordCompletedScenarioImpact(profile, scenario, session3, makeReport(session3.id, 80));
    expect(profile.skillEvidenceCounts?.logical_analysis).toBe(3);
    expect(profile.cognitiveAssessmentStatus).toBe('MEASURED');
  });

  it('records only the metric measured by the played micro-game without seeding artificial telemetry', () => {
    const start = createDefaultProfile('u_game');
    const radarResult = evaluateMicroGameResult({
      gameType: 'impulse_radar',
      mode: 'warmup',
      accuracyRate: 100,
      reactionTimes: [1100, 1300],
      impulsivityIndex: 0,
      workingMemoryRetention: null,
    });

    const afterRadar = recordMicroGameResult(start, radarResult, false);
    expect(afterRadar.behavioralTelemetry?.totalGamesPlayed).toBe(1);
    expect(afterRadar.behavioralTelemetry?.gamesPlayedByType?.impulse_radar).toBe(1);
    expect(afterRadar.behavioralTelemetry?.avgReactionTimeMs).toBe(1200);
    expect(afterRadar.behavioralTelemetry?.impulseControlScore).toBe(100);
    // Unplayed games MUST stay strictly null (never 72/74/73/1450)
    expect(afterRadar.behavioralTelemetry?.workingMemoryScore).toBeNull();
    expect(afterRadar.behavioralTelemetry?.analyticalFilterScore).toBeNull();
    // BOU-024 FIX (Order 07): micro-games MUST NOT write directly into cognitive skill scores or evidence counts.
    // Raw telemetry, recentResults, XP, and legacy-tagged indirectEvidence remain preserved.
    expect(afterRadar.cumulativeSkillScores.critical_thinking).toBeNull();
    expect(afterRadar.skillEvidenceCounts?.critical_thinking).toBe(0);
    expect(afterRadar.cognitiveAssessmentStatus).toBe('UNMEASURED');
    expect(afterRadar.cumulativeSkillScores.stakeholder_empathy).toBeNull();
    expect(afterRadar.lastActiveDate).not.toBeNull();

    const brief = buildBehavioralTelemetryBrief(afterRadar.behavioralTelemetry);
    expect(brief).toContain('ضبط الاندفاع = 100%');
    expect(brief).not.toContain('الذاكرة العاملة للأطراف');
    expect(brief).not.toContain('فرز الحقائق');
  });

  it('returns non-diagnostic exploratory challenge when no patterns are evidenced', () => {
    const fresh = createDefaultProfile('u_pat');
    const challenge = getBreakPatternChallenge(fresh, ALL_SCENARIOS);
    expect(challenge.targetPattern).toBeNull();
    expect(challenge.isDiagnostic).toBe(false);
    expect(challenge.scenario).toBeDefined();
    expect(challenge.challengeReason).toContain('لا تتوفر أدلة كافية');
  });
});
