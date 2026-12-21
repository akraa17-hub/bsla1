import type {
  ActivityRecord,
  AiGenerationMetadata,
  AuthLinkReference,
  CognitiveEvidence,
  PatternObservation,
  XpTransaction,
} from '../core/evidenceModel';
import type { ProtectedReasoningStore } from '../core/reasoningAnalysisModel';
import type {
  ProtectedBaselineStore,
  SelfAssessmentRecord,
} from '../core/baselineAssessmentModel';

export type WorldId =
  | 'professional'
  | 'family'
  | 'daily'
  | 'strategic'
  | 'philosophy';

export type DifficultyLevel = 1 | 2 | 3 | 4 | 5;

export type NodeType =
  | 'START'
  | 'INFORMATION'
  | 'DECISION'
  | 'QUESTION'
  | 'CONSEQUENCE'
  | 'CHALLENGE'
  | 'REFLECTION'
  | 'ENDING'
  | 'REVIEW';

export type CognitiveSkillId =
  | 'logical_analysis'
  | 'critical_thinking'
  | 'alternative_generation'
  | 'consequence_foresight'
  | 'stakeholder_empathy'
  | 'cognitive_flexibility';

export type ThinkingPatternType =
  | 'rushed_closure'
  | 'risk_aversion'
  | 'stakeholder_blindness'
  | 'sunk_cost_rigidity'
  | 'analysis_paralysis'
  | 'short_termism';

export type ConfidenceLevel = 'مؤشر أولي' | 'نمط متكرر' | 'نمط مستقر نسبيًا';

export type MeasurementStatus = 'UNMEASURED' | 'PRELIMINARY' | 'MEASURED';

export type SkillScoreValue = number | null;

export interface CognitiveSkillDefinition {
  id: CognitiveSkillId;
  name: string;
  weight: number; // e.g. 0.20
  description: string;
  subIndicators: string[];
}

export interface TransitionCondition {
  type:
    | 'choice'
    | 'previous_value'
    | 'acquired_info'
    | 'user_level'
    | 'previous_score';
  targetNodeId: string;
  optionId?: string;
  requiredInfoId?: string;
  requiredPreviousOptionId?: string;
  minUserLevel?: number;
  minSkillScore?: {
    skill: CognitiveSkillId;
    score: number;
  };
}

export interface OptionSkillImpact {
  logical_analysis?: number; // 0 to 100
  critical_thinking?: number;
  alternative_generation?: number;
  consequence_foresight?: number;
  stakeholder_empathy?: number;
  cognitive_flexibility?: number;
}

export interface ScenarioOption {
  id: string;
  label: string;
  philosophy: string; // e.g. "المواجهة المباشرة والحسم السريع"
  nextNodeId: string;
  conditionalTransitions?: TransitionCondition[];
  decisionQualityScore: number; // 0 - 100 (Quality of reasoning at time of decision)
  outcomeQualityScore: number; // 0 - 100 (Favorability of immediate/final result)
  skillImpacts: OptionSkillImpact;
  immediateFeedback: {
    thinkingQualityLabel: 'تفكير متزن وعميق' | 'تفكير معقول بزاوية محددة' | 'تسرع أو إغفال لزاوية حرجة';
    strengthPoint: string;
    improvementNote: string;
  };
  unexaminedAssumption?: string;
  unanticipatedConsequence?: string;
  patternSignal?: ThinkingPatternType;
  unlocksInfoId?: string;
  isInfoRequest?: boolean;
}

export interface ScenarioNode {
  id: string;
  type: NodeType;
  stageTitle: string;
  narrative: string;
  newInformation?: {
    id: string;
    title: string;
    detail: string;
  };
  promptQuestion?: string;
  allowJustification?: boolean;
  justificationHint?: string;
  additionalInfoAvailable?: {
    id: string;
    buttonLabel: string;
    revealedText: string;
    costNote: string;
    skillBonus: Partial<Record<CognitiveSkillId, number>>;
  };
  options?: ScenarioOption[];
  nextNodeId?: string; // For non-choice nodes like START, INFORMATION, CONSEQUENCE
  endingData?: ScenarioEnding;
}

export interface ScenarioEnding {
  id: string;
  title: string;
  summary: string;
  outcomeType:
    | 'good_decision_good_outcome'
    | 'good_decision_bad_outcome'
    | 'weak_decision_good_outcome'
    | 'weak_decision_bad_outcome'
    | 'balanced_tradeoff';
  decisionQuality: number;
  outcomeQuality: number;
  decisionVsOutcomeExplanation: string;
  longTermImpact: string;
  stakeholderReactions: {
    stakeholder: string;
    reaction: string;
  }[];
}

export interface Stakeholder {
  name: string;
  role: string;
  hiddenInterest: string;
  declaredPosition: string;
}

export interface Scenario {
  id: string;
  worldId: WorldId;
  title: string;
  subtitle: string;
  difficulty: DifficultyLevel;
  estimatedMinutes: number;
  decisionType: string;
  targetSkills: CognitiveSkillId[];
  patternBreakerFor?: ThinkingPatternType;
  isTimeLimited?: boolean;
  timeLimitSeconds?: number;
  initialSituation: string;
  knownFacts: string[];
  missingInformation: string[];
  hiddenAssumptions: string[];
  stakeholders: Stakeholder[];
  conflictingGoals: string[];
  startNodeId: string;
  nodes: Record<string, ScenarioNode>;
  alternativePathSuggestion: {
    title: string;
    explanation: string;
    recommendedPathNodeIds: string[];
  };
  coreLesson: string;
  practicalExercise: {
    question: string;
    reflectionPrompts: string[];
  };
  relatedAcademyLessonIds: string[];
  contentVersion?: string;
  aiGenerationMeta?: AiGenerationMetadata;
  generationSource?: 'foundational' | 'adaptive_ai' | 'real_life_dilemma';
  generationContext?: {
    createdAt: string;
    targetedPattern?: ThinkingPatternType;
    targetedSkills?: CognitiveSkillId[];
    userDilemmaBrief?: string;
    calibrationReason?: string;
  };
}

export interface DecisionRecord {
  decisionId?: string;
  nodeId: string;
  stageTitle: string;
  optionId: string;
  optionLabel: string;
  optionPhilosophy: string;
  availableOptionIds?: string[];
  assessmentVersion?: string;
  justificationText?: string;
  requestedAdditionalInfo: boolean;
  timestamp: string;
  decisionQuality: number;
  outcomeQuality: number;
  skillScores: Record<CognitiveSkillId, SkillScoreValue>;
  immediateStrength: string;
  immediateImprovement: string;
  justificationBonus?: {
    bonusPoints: number;
    detectedSignals: string[];
    feedback: string;
  };
  /** Order 08: Optional link to versioned semantic reasoning record (never alters justificationText). */
  semanticAnalysisRefId?: string;
}

export interface ScenarioSession {
  id: string;
  scenarioId: string;
  scenarioVersion?: string;
  userId?: string;
  worldId: WorldId;
  status: 'in_progress' | 'completed';
  currentNodeId: string;
  visitedNodeIds: string[];
  acquiredInfoIds: string[];
  decisions: DecisionRecord[];
  startedAt: string;
  completedAt?: string;
  endingId?: string;
  finalDecisionQuality?: number;
  finalOutcomeQuality?: number;
  finalSkillScores?: Record<CognitiveSkillId, SkillScoreValue>;
  engineVersion?: string;
  assessmentVersion?: string;
  idempotencyKey?: string;
  attemptNumber: number;
}

export interface FinalAnalysisReport {
  sessionId: string;
  scenario: Scenario;
  ending: ScenarioEnding;
  pathSummary: string;
  decisions: DecisionRecord[];
  overallDecisionQuality: number;
  overallOutcomeQuality: number;
  skillBreakdown: Record<CognitiveSkillId, SkillScoreValue>;
  strengths: string[];
  weaknesses: string[];
  unexaminedAssumptions: string[];
  unanticipatedConsequences: string[];
  unchosenAlternatives: {
    nodeStage: string;
    optionLabel: string;
    philosophy: string;
    whatWouldHaveHappened: string;
  }[];
  suggestedAlternativePath: {
    title: string;
    explanation: string;
  };
  coreLesson: string;
  practicalExercise: {
    question: string;
    reflectionPrompts: string[];
  };
  xpEarned: number;
}

export interface WorldDefinition {
  id: WorldId;
  number: string;
  title: string;
  englishTitle: string;
  description: string;
  philosophicalQuestion: string;
  topics: string[];
  primarySkills: CognitiveSkillId[];
  requiredLevelToUnlock: number;
  accentColor: string;
}

export interface AcademyLesson {
  id: string;
  title: string;
  englishTerm: string;
  category: string;
  readSeconds: number;
  simpleDefinition: string;
  shortExplanation: string;
  realLifeExample: string;
  scenarioApplication: {
    scenarioId: string;
    scenarioTitle: string;
    howItApplies: string;
  };
  miniExercise: {
    situation: string;
    prompt: string;
  };
  checkQuestion: {
    question: string;
    options: {
      id: string;
      text: string;
      isCorrect: boolean;
      explanation: string;
    }[];
  };
}

export type ExerciseCategory =
  | 'fallacy_detection'
  | 'hidden_assumption'
  | 'priority_ranking'
  | 'best_alternative'
  | 'root_cause'
  | 'second_order_outcome'
  | 'contradiction_detection'
  | 'argument_strength'
  | 'missing_info'
  | 'other_perspective';

export interface ThinkingExercise {
  id: string;
  category: ExerciseCategory;
  categoryLabel: string;
  title: string;
  durationMinutes: number;
  difficulty: DifficultyLevel;
  targetSkill: CognitiveSkillId;
  context: string;
  statementOrClaim: string;
  question: string;
  options: {
    id: string;
    text: string;
    qualityScore: number; // 0 - 100
    isOptimal: boolean;
    analysis: string;
    cognitivePrinciple: string;
  }[];
  deepTakeaway: string;
}

export interface AchievementDefinition {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  category: 'badge' | 'milestone' | 'challenge';
  xpReward: number;
  conditionDescription: string;
  iconName: string;
}

export interface DetectedThinkingPattern {
  type: ThinkingPatternType;
  title: string;
  description: string;
  occurrences: number;
  confidence: ConfidenceLevel;
  educationalAdvice: string;
  recommendedScenarioId: string;
}

export type MicroGameType = 'impulse_radar' | 'stakeholder_matrix' | 'fact_filter';

export type MicroGameContextMode = 'warmup' | 'corrective' | 'daily_triad';

export interface MicroGameTelemetryResult {
  id: string;
  gameType: MicroGameType;
  mode: MicroGameContextMode;
  score: number; // 0 - 100
  accuracyRate: number; // 0 - 100
  avgReactionTimeMs: number | null;
  impulsivityIndex: number | null; // 0 - 100 (lower is better impulse control), null if game doesn't measure it
  workingMemoryRetention: number | null; // 0 - 100, null if game doesn't measure it
  xpEarned: number;
  targetSkill: CognitiveSkillId;
  targetedPattern: ThinkingPatternType;
  diagnosticSummary: string;
  timestamp: string;
}

export interface BehavioralTelemetryProfile {
  totalGamesPlayed: number;
  gamesPlayedByType?: Partial<Record<MicroGameType, number>>;
  avgReactionTimeMs: number | null;
  impulseControlScore: number | null; // 0 - 100 or null when unmeasured
  workingMemoryScore: number | null; // 0 - 100 or null when unmeasured
  analyticalFilterScore: number | null; // 0 - 100 or null when unmeasured
  completedDailyTriadDates: string[];
  lastTelemetryDiagnosis: string;
  recentResults: MicroGameTelemetryResult[];
}

export interface LegacyUnverifiedSnapshot {
  migratedAt: string;
  fromSchemaVersion: number;
  classification: 'proven_fabricated' | 'mixed_rebuilt' | 'unverified_isolated';
  notes: string;
  isolatedSkills?: Partial<Record<CognitiveSkillId, number>>;
  isolatedPatternCounts?: Partial<Record<ThinkingPatternType, number>>;
  isolatedLessons?: string[];
  isolatedXp?: number;
  isolatedStreakDays?: number;
}

export interface UserProfile {
  id: string;
  schemaVersion?: number;
  name: string;
  email: string;
  roleTitle: string;
  onboardingCompleted: boolean;
  preferences: {
    preferredWorlds: WorldId[];
    preferredDifficulty: DifficultyLevel;
    sessionMinutes: number;
    goals: string[];
  };
  xp: number;
  level: number;
  levelTitle: string;
  streakDays: number;
  lastActiveDate: string | null;
  cognitiveAssessmentStatus?: MeasurementStatus;
  completedScenarioIds: string[];
  completedLessonIds: string[];
  completedExerciseIds: string[];
  unlockedAchievementIds: string[];
  processedSessionIds?: string[];
  processedMicroGameIds?: string[];
  cumulativeSkillScores: Record<CognitiveSkillId, SkillScoreValue>;
  skillEvidenceCounts?: Record<CognitiveSkillId, number>;
  skillHistory: {
    date: string;
    sessionId?: string;
    scenarioId: string;
    scenarioTitle: string;
    decisionQuality: number;
    outcomeQuality: number;
    skills: Record<CognitiveSkillId, SkillScoreValue>;
  }[];
  patternCounts: Record<ThinkingPatternType, number>;
  behavioralTelemetry?: BehavioralTelemetryProfile;
  legacyUnverifiedSnapshot?: LegacyUnverifiedSnapshot;
  /** Order 04 additive, backward-compatible unified data model records. */
  identityLink?: AuthLinkReference;
  activityRecords?: ActivityRecord[];
  evidenceRecords?: CognitiveEvidence[];
  patternObservations?: PatternObservation[];
  xpTransactions?: XpTransaction[];
  /** Order 06: Self-assessment saved strictly separately from objective performance evidence. */
  selfAssessment?: SelfAssessmentRecord;
  /** Order 06: Protected baseline store immune to appendWithCap FIFO eviction (BOU-023). */
  baselineAssessment?: ProtectedBaselineStore;
  /** Order 08: Protected semantic reasoning records immune to FIFO eviction (BOU-023). */
  reasoningAnalyses?: ProtectedReasoningStore;
}

export interface ValidationIssue {
  scenarioId: string;
  severity: 'error' | 'warning';
  nodeId?: string;
  message: string;
}

export interface ScenarioValidationResult {
  scenarioId: string;
  isValid: boolean;
  totalNodes: number;
  totalDecisionNodes: number;
  totalEndingNodes: number;
  reachableNodeCount: number;
  issues: ValidationIssue[];
}

