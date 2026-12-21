import type {
  CognitiveSkillId,
  DifficultyLevel,
  ThinkingPatternType,
  WorldId,
} from '../types/bousalah';
import type {
  AnalysisProvenance,
  AnalysisValidationIssue,
  MinimizedReasoningApiPayload,
  RawProviderReasoningOutput,
  ReasoningAnalysisResult,
} from './reasoningAnalysisModel';

export type ScenarioGenerationMode = 'adaptive_ai' | 'real_life_dilemma';

export interface ScenarioGenerationRequest {
  mode: ScenarioGenerationMode;
  worldId: WorldId;
  difficulty: DifficultyLevel;
  weakestSkills: CognitiveSkillId[];
  dominantPattern: ThinkingPatternType;
  dominantPatternTitle?: string;
  calibrationReason?: string;
  behavioralTelemetryBrief?: string;
  dilemmaDescription?: string;
  stakeholdersInvolved?: string;
  coreFearOrConstraint?: string;
}

export interface ScenarioGenerationResponse {
  blueprint: Record<string, unknown>;
}

export interface ReasoningAnalyzeRequest extends MinimizedReasoningApiPayload {}

export interface ReasoningAnalyzeResponse {
  ok: true;
  rawOutput?: RawProviderReasoningOutput;
  result: ReasoningAnalysisResult;
  provenance: AnalysisProvenance;
  validationIssues: AnalysisValidationIssue[];
}

export interface ApiErrorResponse {
  error: string;
  code: string;
  retryable?: boolean;
}
