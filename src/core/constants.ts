import type {
  CognitiveSkillId,
  DifficultyLevel,
  ThinkingPatternType,
  WorldId,
} from '../types/bousalah';

export const VALID_SKILLS: readonly CognitiveSkillId[] = [
  'logical_analysis',
  'critical_thinking',
  'alternative_generation',
  'consequence_foresight',
  'stakeholder_empathy',
  'cognitive_flexibility',
] as const;

export const VALID_PATTERNS: readonly ThinkingPatternType[] = [
  'rushed_closure',
  'risk_aversion',
  'stakeholder_blindness',
  'sunk_cost_rigidity',
  'analysis_paralysis',
  'short_termism',
] as const;

export const VALID_WORLDS: readonly WorldId[] = [
  'professional',
  'family',
  'daily',
  'strategic',
  'philosophy',
] as const;

export const DIFFICULTY_LEVELS: readonly DifficultyLevel[] = [1, 2, 3, 4, 5] as const;

/**
 * Legacy localStorage keys preserved strictly for backward compatibility
 * with existing user data stored in the browser.
 */
/**
 * Distinct version identifiers (Order 04 Section 27).
 * Never reuse one single number for schema, content, engine, assessment, and app versions.
 *
 * Local profile schema version:
 * - missing / 1: legacy pre-Order-03 data (may include seeded defaults)
 * - 2: Order 03 / 03-A / 04 evidence-based local profile schema (Order 04 fields are additive & optional)
 */
export const CURRENT_DATA_SCHEMA_VERSION = 2;
export const COGNITIVE_FRAMEWORK_VERSION = '1.0.0';
export const CONTENT_BASELINE_VERSION = '2026.12.1';
export const ENGINE_VERSION = '0.4.0';
export const ASSESSMENT_RULES_VERSION = '0.3.1';
export const BASELINE_ASSESSMENT_VERSION = '1.0.0';
export const BASELINE_RUBRIC_VERSION = '1.0.0';
export const SCORING_POLICY_VERSION = '1.0.0';
export const SEMANTIC_ANALYSIS_POLICY_VERSION = '1.0.0';
export const REASONING_PROMPT_VERSION = '1.0.0';
export const REASONING_OUTPUT_SCHEMA_VERSION = '1.0.0';
export const APPLICATION_VERSION = '2.0.0-alpha';
export const LEGACY_UNKNOWN_VERSION = 'LEGACY_UNKNOWN';

export const APP_IDENTITY = {
  appName: 'BOUSALAH',
  displayName: 'بوصلة',
  /** Provisional Android Application ID — requires owner confirmation before store publishing. */
  applicationId: 'com.bousalah.app',
  versionName: '0.8.0',
  versionCode: 1,
  isProvisionalAppId: true,
} as const;

export const STORAGE_KEYS = {
  ACTIVE_USER_ID: 'bousalah_active_user_id_v1',
  PROFILES_MAP: 'bousalah_profiles_map_v1',
  SESSIONS_MAP: 'bousalah_sessions_map_v1',
  GENERATED_SCENARIOS: 'bousalah_generated_scenarios_v1',
  LEGACY_BACKUP_PREFIX: 'bousalah_legacy_backup_v1',
  THEME: 'bousalah_theme_v1',
} as const;

/**
 * Shared configurable limits for scenario generation API requests.
 */
export const API_LIMITS = {
  MAX_JSON_BODY: '64kb',
  MIN_DILEMMA_LENGTH: 20,
  MAX_DILEMMA_LENGTH: 2000,
  MAX_STAKEHOLDERS_LENGTH: 500,
  MAX_FEAR_LENGTH: 500,
  MAX_PATTERN_TITLE_LENGTH: 200,
  MAX_CALIBRATION_REASON_LENGTH: 500,
  MAX_TELEMETRY_BRIEF_LENGTH: 1000,
  MAX_WEAKEST_SKILLS: 3,
  MIN_REASONING_TEXT_LENGTH: 1,
  MAX_REASONING_TEXT_LENGTH: 3000,
  MAX_REASONING_CONTEXT_LENGTH: 2000,
  MAX_REASONING_ITEM_LENGTH: 500,
  MAX_REASONING_ARRAY_ITEMS: 10,
  MAX_REASONING_ALLOWED_INDICATORS: 6,
} as const;
