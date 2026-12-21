import { SKILL_ORDER } from '../core/cognitiveFramework';
import { CURRENT_DATA_SCHEMA_VERSION, VALID_PATTERNS } from '../core/constants';
import { StorageError } from '../core/errors';
import { resolveLevelFromXp } from '../engines/achievementEngine';
import type { UserDataRepository } from '../repositories/userDataRepository';
import type {
  BehavioralTelemetryProfile,
  CognitiveSkillId,
  LegacyUnverifiedSnapshot,
  MeasurementStatus,
  MicroGameTelemetryResult,
  Scenario,
  ScenarioSession,
  SkillScoreValue,
  ThinkingPatternType,
  UserProfile,
} from '../types/bousalah';

/**
 * Exact pre-Order-03 seed defaults extracted from Order 01 baseline audit.
 * Used ONLY in conjunction with zero verifiable activity records — never
 * to judge a single numeric value in isolation.
 */
export const LEGACY_SEED_SIGNATURE = {
  NAME: 'أكرم المنصور',
  EMAIL: 'akram@bousalah.io',
  ROLE: 'قائد مشاريع استراتيجية',
  XP: 220,
  STREAK: 4,
  LESSONS: ['acad_first_principles'] as readonly string[],
  SKILLS: {
    logical_analysis: 74,
    critical_thinking: 72,
    alternative_generation: 70,
    consequence_foresight: 68,
    stakeholder_empathy: 75,
    cognitive_flexibility: 71,
  } as Readonly<Record<CognitiveSkillId, number>>,
  PATTERNS: {
    rushed_closure: 2,
    risk_aversion: 1,
    stakeholder_blindness: 1,
    sunk_cost_rigidity: 1,
    analysis_paralysis: 1,
    short_termism: 1,
  } as Readonly<Record<ThinkingPatternType, number>>,
} as const;

export type LegacyMigrationReason =
  | 'already_current'
  | 'migrated_proven_fabricated'
  | 'migrated_mixed_rebuilt'
  | 'migrated_unverified_isolated';

export interface LegacyMigrationResult {
  migrated: boolean;
  reason: LegacyMigrationReason;
  fromSchemaVersion: number;
  toSchemaVersion: number;
  profile: UserProfile;
  backupCreated: boolean;
}

function createEmptySkillScores(): Record<CognitiveSkillId, SkillScoreValue> {
  return {
    logical_analysis: null,
    critical_thinking: null,
    alternative_generation: null,
    consequence_foresight: null,
    stakeholder_empathy: null,
    cognitive_flexibility: null,
  };
}

function createZeroEvidenceCounts(): Record<CognitiveSkillId, number> {
  return {
    logical_analysis: 0,
    critical_thinking: 0,
    alternative_generation: 0,
    consequence_foresight: 0,
    stakeholder_empathy: 0,
    cognitive_flexibility: 0,
  };
}

function createZeroPatternCounts(): Record<ThinkingPatternType, number> {
  return {
    rushed_closure: 0,
    risk_aversion: 0,
    stakeholder_blindness: 0,
    sunk_cost_rigidity: 0,
    analysis_paralysis: 0,
    short_termism: 0,
  };
}

function resolveAssessmentStatus(
  evidenceCounts: Record<CognitiveSkillId, number>
): MeasurementStatus {
  const counts = Object.values(evidenceCounts);
  if (counts.every((c) => c === 0)) return 'UNMEASURED';
  if (counts.some((c) => c >= 3)) return 'MEASURED';
  return 'PRELIMINARY';
}

function skillsMatchExactSeedVector(
  scores: Partial<Record<CognitiveSkillId, SkillScoreValue>> | undefined
): boolean {
  if (!scores) return false;
  return SKILL_ORDER.every((skillId) => scores[skillId] === LEGACY_SEED_SIGNATURE.SKILLS[skillId]);
}

function patternsMatchExactSeedVector(
  patterns: Partial<Record<ThinkingPatternType, number>> | undefined
): boolean {
  if (!patterns) return false;
  return VALID_PATTERNS.every(
    (pat) => patterns[pat] === LEGACY_SEED_SIGNATURE.PATTERNS[pat]
  );
}

function lessonsMatchExactSeed(lessons: string[] | undefined): boolean {
  if (!Array.isArray(lessons)) return false;
  return (
    lessons.length === LEGACY_SEED_SIGNATURE.LESSONS.length &&
    lessons[0] === LEGACY_SEED_SIGNATURE.LESSONS[0]
  );
}

function isValidFiniteNumber(val: unknown): val is number {
  return typeof val === 'number' && Number.isFinite(val) && !Number.isNaN(val);
}

/**
 * Classifies and validates the schemaVersion stored on a raw profile object.
 * - undefined / null / 1 -> legacy version 1
 * - CURRENT_DATA_SCHEMA_VERSION (2) -> current
 * - anything else (0, negative, float, > 2, non-number) -> throws typed StorageError
 */
export function detectProfileSchemaVersion(rawProfile: unknown): number {
  if (!rawProfile || typeof rawProfile !== 'object' || Array.isArray(rawProfile)) {
    throw new StorageError('تعذرت قراءة بنية ملف المستخدم المحلي (كائن غير صالح).', undefined, {
      reason: 'invalid_profile_shape',
    });
  }

  const version = (rawProfile as Record<string, unknown>).schemaVersion;
  if (version === undefined || version === null) {
    return 1;
  }

  if (
    typeof version !== 'number' ||
    !Number.isInteger(version) ||
    version < 1 ||
    version > CURRENT_DATA_SCHEMA_VERSION
  ) {
    throw new StorageError(
      `تم العثور على بيانات محلية بإصدار غير معروف (${String(version)}). لم تُعدَّل البيانات لحماية تقدمك.`,
      undefined,
      { reason: 'unknown_schema_version', schemaVersion: version }
    );
  }

  return version;
}

function rebuildTelemetryFromVerifiedResults(
  results: MicroGameTelemetryResult[],
  existingTriadDates: string[]
): BehavioralTelemetryProfile | undefined {
  if (results.length === 0 && existingTriadDates.length === 0) {
    return undefined;
  }

  // Chronological order so EMA matches actual play order
  const chronological = [...results].sort((a, b) => a.timestamp.localeCompare(b.timestamp));

  const gamesPlayedByType: Partial<Record<MicroGameTelemetryResult['gameType'], number>> = {};
  let reactionSum = 0;
  let reactionCount = 0;
  let impulseControlScore: number | null = null;
  let workingMemoryScore: number | null = null;
  let analyticalFilterScore: number | null = null;
  let lastDiagnosis = '';

  for (const r of chronological) {
    gamesPlayedByType[r.gameType] = (gamesPlayedByType[r.gameType] ?? 0) + 1;

    if (isValidFiniteNumber(r.avgReactionTimeMs)) {
      reactionSum += r.avgReactionTimeMs;
      reactionCount += 1;
    }

    if (r.gameType === 'impulse_radar' && isValidFiniteNumber(r.impulsivityIndex)) {
      const measured = Math.round(100 - r.impulsivityIndex);
      impulseControlScore =
        impulseControlScore === null
          ? measured
          : Math.round(impulseControlScore * 0.6 + measured * 0.4);
    }

    if (r.gameType === 'stakeholder_matrix' && isValidFiniteNumber(r.workingMemoryRetention)) {
      const measured = Math.round(r.workingMemoryRetention);
      workingMemoryScore =
        workingMemoryScore === null
          ? measured
          : Math.round(workingMemoryScore * 0.6 + measured * 0.4);
    }

    if (r.gameType === 'fact_filter' && isValidFiniteNumber(r.accuracyRate)) {
      const measured = Math.round(r.accuracyRate);
      analyticalFilterScore =
        analyticalFilterScore === null
          ? measured
          : Math.round(analyticalFilterScore * 0.6 + measured * 0.4);
    }

    lastDiagnosis = r.diagnosticSummary || lastDiagnosis;
  }

  return {
    totalGamesPlayed: chronological.length,
    gamesPlayedByType,
    avgReactionTimeMs: reactionCount > 0 ? Math.round(reactionSum / reactionCount) : null,
    impulseControlScore,
    workingMemoryScore,
    analyticalFilterScore,
    completedDailyTriadDates: Array.isArray(existingTriadDates) ? [...existingTriadDates] : [],
    lastTelemetryDiagnosis: lastDiagnosis,
    recentResults: [...chronological].reverse().slice(0, 12),
  };
}

/**
 * Pure, deterministic, idempotent migration from legacy pre-Order-03 profile (v1)
 * to evidence-based local profile (v2).
 *
 * Rules:
 * - Never deletes real user-entered identity (name, email, roleTitle).
 * - Never subtracts 220 XP blindly from mixed accounts.
 * - Never discards a real skill score simply because its number matches an old default (e.g. 74).
 * - Isolates unverified legacy skill/pattern values in `legacyUnverifiedSnapshot`
 *   instead of presenting them as verified cognitive measurements.
 */
export function migrateLegacyProfile(
  rawProfile: UserProfile,
  sessions: ScenarioSession[],
  scenarios: Scenario[],
  options?: { nowIso?: string }
): LegacyMigrationResult {
  const fromSchemaVersion = detectProfileSchemaVersion(rawProfile);

  if (fromSchemaVersion === CURRENT_DATA_SCHEMA_VERSION) {
    return {
      migrated: false,
      reason: 'already_current',
      fromSchemaVersion,
      toSchemaVersion: CURRENT_DATA_SCHEMA_VERSION,
      profile: rawProfile,
      backupCreated: false,
    };
  }

  const nowIso = options?.nowIso ?? new Date().toISOString();
  const safeSessions = Array.isArray(sessions) ? sessions : [];
  const completedSessions = safeSessions.filter((s) => s && s.status === 'completed');
  const historyEntries = Array.isArray(rawProfile.skillHistory) ? rawProfile.skillHistory : [];
  const rawMicroGameResults = Array.isArray(rawProfile.behavioralTelemetry?.recentResults)
    ? rawProfile.behavioralTelemetry!.recentResults.filter(
        (r): r is MicroGameTelemetryResult => Boolean(r && r.id && r.gameType)
      )
    : [];
  const completedScenarioIds = Array.isArray(rawProfile.completedScenarioIds)
    ? [...rawProfile.completedScenarioIds]
    : [];
  const completedExerciseIds = Array.isArray(rawProfile.completedExerciseIds)
    ? [...rawProfile.completedExerciseIds]
    : [];
  const completedLessonIds = Array.isArray(rawProfile.completedLessonIds)
    ? [...rawProfile.completedLessonIds]
    : [];
  const unlockedAchievementIds = Array.isArray(rawProfile.unlockedAchievementIds)
    ? [...rawProfile.unlockedAchievementIds]
    : [];

  const safeXp = isValidFiniteNumber(rawProfile.xp) && rawProfile.xp >= 0 ? Math.round(rawProfile.xp) : 0;
  const safeStreak =
    isValidFiniteNumber(rawProfile.streakDays) && rawProfile.streakDays >= 0
      ? Math.round(rawProfile.streakDays)
      : 0;

  const hasVerifiableActivity =
    completedSessions.length > 0 ||
    historyEntries.length > 0 ||
    rawMicroGameResults.length > 0 ||
    completedExerciseIds.length > 0 ||
    completedScenarioIds.length > 0;

  const exactSkillsSeed = skillsMatchExactSeedVector(rawProfile.cumulativeSkillScores);
  const exactPatternsSeed = patternsMatchExactSeedVector(rawProfile.patternCounts);
  const exactLessonsSeed = lessonsMatchExactSeed(completedLessonIds);
  const isProvenFabricatedOnly =
    !hasVerifiableActivity &&
    exactSkillsSeed &&
    exactPatternsSeed &&
    exactLessonsSeed &&
    safeXp === LEGACY_SEED_SIGNATURE.XP &&
    safeStreak === LEGACY_SEED_SIGNATURE.STREAK;

  // CASE B: Zero verifiable activity + exact full legacy seed signature
  if (isProvenFabricatedOnly) {
    const keepUserName = rawProfile.name !== LEGACY_SEED_SIGNATURE.NAME ? rawProfile.name : '';
    const keepUserEmail = rawProfile.email !== LEGACY_SEED_SIGNATURE.EMAIL ? rawProfile.email : '';
    const keepUserRole = rawProfile.roleTitle !== LEGACY_SEED_SIGNATURE.ROLE ? rawProfile.roleTitle : '';

    const snapshot: LegacyUnverifiedSnapshot = {
      migratedAt: nowIso,
      fromSchemaVersion,
      classification: 'proven_fabricated',
      notes:
        'تم اكتشاف أن هذا الملف يطابق بالكامل بيانات التهيئة الافتراضية القديمة دون أي أنشطة فعلية مسجلة، فصُفِّرت المؤشرات النشطة مع حفظ أي بيانات هوية عدّلها المستخدم.',
    };

    const migratedProfile: UserProfile = {
      ...rawProfile,
      schemaVersion: CURRENT_DATA_SCHEMA_VERSION,
      name: keepUserName,
      email: keepUserEmail,
      roleTitle: keepUserRole,
      onboardingCompleted: keepUserName !== '' || Boolean(rawProfile.onboardingCompleted && keepUserEmail !== ''),
      xp: 0,
      level: resolveLevelFromXp(0).level,
      levelTitle: resolveLevelFromXp(0).title,
      streakDays: 0,
      lastActiveDate: null,
      cognitiveAssessmentStatus: 'UNMEASURED',
      completedScenarioIds: [],
      completedLessonIds: [],
      completedExerciseIds: [],
      unlockedAchievementIds: [],
      processedSessionIds: [],
      processedMicroGameIds: [],
      cumulativeSkillScores: createEmptySkillScores(),
      skillEvidenceCounts: createZeroEvidenceCounts(),
      skillHistory: [],
      patternCounts: createZeroPatternCounts(),
      behavioralTelemetry: undefined,
      legacyUnverifiedSnapshot: snapshot,
    };

    return {
      migrated: true,
      reason: 'migrated_proven_fabricated',
      fromSchemaVersion,
      toSchemaVersion: CURRENT_DATA_SCHEMA_VERSION,
      profile: migratedProfile,
      backupCreated: false,
    };
  }

  // CASES A & C: Mixed or unverified legacy profiles — preserve real data, rebuild only from evidence
  const rebuiltSkills = createEmptySkillScores();
  const rebuiltEvidenceCounts = createZeroEvidenceCounts();
  const rebuiltPatterns = createZeroPatternCounts();

  // 1) Rebuild skills from verifiable skillHistory entries (or completed sessions with finalSkillScores)
  const historySources: Array<Partial<Record<CognitiveSkillId, SkillScoreValue>>> =
    historyEntries.length > 0
      ? historyEntries.map((h) => h.skills || {})
      : completedSessions
          .filter((s) => Boolean(s.finalSkillScores))
          .map((s) => s.finalSkillScores || {});

  for (const sourceSkills of historySources) {
    for (const skillId of SKILL_ORDER) {
      const curr = sourceSkills[skillId];
      if (!isValidFiniteNumber(curr)) continue;
      const prev = rebuiltSkills[skillId];
      rebuiltSkills[skillId] =
        prev === null ? Math.round(curr) : Math.round(prev * 0.65 + curr * 0.35);
      rebuiltEvidenceCounts[skillId] += 1;
    }
  }

  // 2) Rebuild micro-game telemetry strictly from verifiable recentResults.
  // BOU-024 FIX (Order 07): Do NOT inject unvalidated micro-game scores into
  // cumulativeSkillScores or skillEvidenceCounts during legacy migration.
  const dedupedGames = Array.from(
    new Map(rawMicroGameResults.map((r) => [r.id, r])).values()
  );
  const chronologicalGames = [...dedupedGames].sort((a, b) =>
    a.timestamp.localeCompare(b.timestamp)
  );
  for (const game of chronologicalGames) {
    if (isValidFiniteNumber(game.impulsivityIndex) && game.impulsivityIndex >= 50) {
      rebuiltPatterns.rushed_closure += 1;
    }
  }

  const rebuiltTelemetry = rebuildTelemetryFromVerifiedResults(
    chronologicalGames,
    rawProfile.behavioralTelemetry?.completedDailyTriadDates ?? []
  );

  // 3) Rebuild pattern counts strictly from completed sessions' chosen options
  const scenariosById = new Map(scenarios.map((s) => [s.id, s]));
  for (const sess of completedSessions) {
    const scenario = scenariosById.get(sess.scenarioId);
    if (!scenario || !Array.isArray(sess.decisions)) continue;
    for (const dec of sess.decisions) {
      const node = scenario.nodes[dec.nodeId];
      const opt = node?.options?.find((o) => o.id === dec.optionId);
      if (opt?.patternSignal) {
        rebuiltPatterns[opt.patternSignal] += 1;
      }
    }
  }

  // 4) Collect any unverified legacy skill/pattern values that could NOT be rebuilt from evidence
  const isolatedSkills: Partial<Record<CognitiveSkillId, number>> = {};
  for (const skillId of SKILL_ORDER) {
    const rawVal = rawProfile.cumulativeSkillScores?.[skillId];
    if (rebuiltSkills[skillId] === null && isValidFiniteNumber(rawVal)) {
      isolatedSkills[skillId] = rawVal;
    }
  }

  const isolatedPatternCounts: Partial<Record<ThinkingPatternType, number>> = {};
  for (const pat of VALID_PATTERNS) {
    const rawCount = rawProfile.patternCounts?.[pat];
    if (rebuiltPatterns[pat] === 0 && isValidFiniteNumber(rawCount) && rawCount > 0) {
      isolatedPatternCounts[pat] = rawCount;
    }
  }

  const hasIsolatedSkills = Object.keys(isolatedSkills).length > 0;
  const hasIsolatedPatterns = Object.keys(isolatedPatternCounts).length > 0;
  const isolatedLessons = completedLessonIds.includes('acad_first_principles') && !hasVerifiableActivity
    ? ['acad_first_principles']
    : undefined;

  const hasAnyRebuiltEvidence =
    Object.values(rebuiltEvidenceCounts).some((c) => c > 0) ||
    Object.values(rebuiltPatterns).some((c) => c > 0) ||
    Boolean(rebuiltTelemetry);

  const classification: LegacyUnverifiedSnapshot['classification'] = hasAnyRebuiltEvidence
    ? 'mixed_rebuilt'
    : 'unverified_isolated';

  const snapshot: LegacyUnverifiedSnapshot = {
    migratedAt: nowIso,
    fromSchemaVersion,
    classification,
    notes: hasAnyRebuiltEvidence
      ? 'تم الحفاظ على هويتك وتقدمك ونقاطك، وإعادة بناء المؤشرات المعرفية النشطة من السجلات الموثقة فقط، مع عزل القيم القديمة غير الموثقة.'
      : 'لا تتوفر سجلات جلسات أو ألعاب كافية لإعادة بناء المؤشرات المعرفية؛ حُفظت هويتك وتقدمك كما هما وعُزلت الأرقام القديمة غير الموثقة عن القياس النشط.',
    ...(hasIsolatedSkills ? { isolatedSkills } : {}),
    ...(hasIsolatedPatterns ? { isolatedPatternCounts } : {}),
    ...(isolatedLessons ? { isolatedLessons } : {}),
    ...(!hasVerifiableActivity && safeXp > 0 ? { isolatedXp: safeXp } : {}),
    ...(!hasVerifiableActivity && safeStreak > 0 ? { isolatedStreakDays: safeStreak } : {}),
  };

  // Keep user identity, preferences, XP (never blind -220), lessons, exercises, achievements intact
  const lvlInfo = resolveLevelFromXp(safeXp);
  const migratedProfile: UserProfile = {
    ...rawProfile,
    schemaVersion: CURRENT_DATA_SCHEMA_VERSION,
    name: rawProfile.name ?? '',
    email: rawProfile.email ?? '',
    roleTitle: rawProfile.roleTitle ?? '',
    xp: safeXp,
    level: lvlInfo.level,
    levelTitle: lvlInfo.title,
    streakDays: safeStreak,
    lastActiveDate: hasVerifiableActivity ? rawProfile.lastActiveDate ?? null : null,
    cognitiveAssessmentStatus: resolveAssessmentStatus(rebuiltEvidenceCounts),
    completedScenarioIds,
    completedLessonIds,
    completedExerciseIds,
    unlockedAchievementIds,
    processedSessionIds: completedSessions.map((s) => s.id),
    processedMicroGameIds: chronologicalGames.map((g) => g.id),
    cumulativeSkillScores: rebuiltSkills,
    skillEvidenceCounts: rebuiltEvidenceCounts,
    skillHistory: historyEntries,
    patternCounts: rebuiltPatterns,
    behavioralTelemetry: rebuiltTelemetry,
    legacyUnverifiedSnapshot: snapshot,
  };

  return {
    migrated: true,
    reason:
      classification === 'mixed_rebuilt'
        ? 'migrated_mixed_rebuilt'
        : 'migrated_unverified_isolated',
    fromSchemaVersion,
    toSchemaVersion: CURRENT_DATA_SCHEMA_VERSION,
    profile: migratedProfile,
    backupCreated: false,
  };
}

/**
 * Safely migrates and persists a legacy profile using a single-backup-first + read-back
 * verification protocol.
 *
 * NOTE: Browser localStorage does NOT support multi-key atomic transactions.
 * If backup or profile write fails, a typed StorageError is thrown and no completion
 * flag (schemaVersion: 2) is stamped.
 */
export function runLegacyMigrationIfNeeded(
  repo: UserDataRepository,
  userId: string,
  rawProfile: UserProfile,
  scenarios: Scenario[],
  options?: { nowIso?: string }
): LegacyMigrationResult {
  const sessions = repo.loadSessions(userId);
  const result = migrateLegacyProfile(rawProfile, sessions, scenarios, options);

  if (!result.migrated) {
    return result;
  }

  // Step 1: Write single recovery backup ONLY if one does not already exist
  let backupCreated = false;
  if (repo.loadLegacyBackup(userId) === null) {
    repo.saveLegacyBackup(userId, rawProfile);
    backupCreated = true;
  }

  // Step 2: Persist migrated profile (throws StorageError on quota/write failure)
  const map = repo.loadProfilesMap();
  map[userId] = result.profile;
  repo.saveProfilesMap(map);

  // Step 3: Read-back verification before marking migration successful
  const verifyMap = repo.loadProfilesMap();
  const persisted = verifyMap[userId];
  if (!persisted || persisted.schemaVersion !== CURRENT_DATA_SCHEMA_VERSION) {
    throw new StorageError(
      'فشل التحقق من سلامة البيانات بعد الترحيل. لم تُحذف نسخة الاستعادة الاحتياطية.',
      undefined,
      { reason: 'migration_verification_failed', userId }
    );
  }

  return {
    ...result,
    backupCreated,
  };
}
