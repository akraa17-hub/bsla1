import {
  getPatternConfidenceLabel,
  THINKING_PATTERN_REGISTRY,
} from '../core/cognitiveFramework';
import {
  DetectedThinkingPattern,
  Scenario,
  ThinkingPatternType,
  UserProfile,
} from '../types/bousalah';

export const PATTERN_METADATA = THINKING_PATTERN_REGISTRY;
export const getPatternConfidence = getPatternConfidenceLabel;

/**
 * Analyzes user's decision history and pattern counts to detect recurring cognitive habits
 * without making rigid psychological diagnoses from a single scenario.
 */
export function analyzeUserThinkingPatterns(
  profile: UserProfile,
  allScenarios: Scenario[]
): DetectedThinkingPattern[] {
  const entries = Object.entries(profile.patternCounts) as [ThinkingPatternType, number][];
  const activePatterns = entries
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1]);

  return activePatterns.map(([type, count]) => {
    const meta = PATTERN_METADATA[type];
    const matchingScenario =
      allScenarios.find(
        (s) =>
          s.patternBreakerFor === type &&
          !profile.completedScenarioIds.includes(s.id)
      ) ||
      allScenarios.find((s) => s.patternBreakerFor === type) ||
      allScenarios.find((s) => s.id === meta.defaultScenarioId) ||
      allScenarios[0];

    return {
      type,
      title: meta.title,
      description: meta.description,
      occurrences: count,
      confidence: getPatternConfidence(count),
      educationalAdvice: meta.educationalAdvice,
      recommendedScenarioId: matchingScenario.id,
    };
  });
}

/**
 * Selects the optimal "Break Your Thinking Pattern" challenge scenario for the user.
 */
export function getBreakPatternChallenge(
  profile: UserProfile,
  allScenarios: Scenario[]
): {
  targetPattern: DetectedThinkingPattern | null;
  scenario: Scenario;
  challengeReason: string;
  isDiagnostic: boolean;
} {
  const detected = analyzeUserThinkingPatterns(profile, allScenarios);

  if (detected.length > 0) {
    const top = detected[0];
    const scenario =
      allScenarios.find((s) => s.id === top.recommendedScenarioId) || allScenarios[0];
    return {
      targetPattern: top,
      scenario,
      isDiagnostic: true,
      challengeReason: `بناءً على ظهور «${top.title}» (${top.confidence} · ${top.occurrences} مرات)، صُمم هذا الموقف ليضعك أمام معادلة تتطلب عكس هذا النمط المعتاد.`,
    };
  }

  // Brand new user with zero pattern evidence: return exploratory challenge without attributing any pattern
  const fallbackScenario =
    allScenarios.find((s) => s.patternBreakerFor === 'rushed_closure') || allScenarios[0];

  return {
    targetPattern: null,
    scenario: fallbackScenario,
    isDiagnostic: false,
    challengeReason:
      'لا تتوفر أدلة كافية لرصد أنماط التفكير بعد. هذا تحدٍ استكشافي اختياري لاكتساب أول قياس فعلي من قراراتك.',
  };
}
