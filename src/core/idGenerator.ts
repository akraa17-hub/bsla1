/**
 * Canonical Entity ID Generator & Validator for BOUSALAH 2.0.
 *
 * Uses Web Crypto `crypto.randomUUID()` when available, then `crypto.getRandomValues`,
 * and falls back to monotonic sequence + timestamp + random hex in constrained runtimes.
 *
 * NOTE: Client-side IDs are stable and non-PII, and suitable for local scope.
 * Absolute global uniqueness across devices/tabs requires server/database constraints
 * (deferred to Orders 54–55).
 */

export type EntityIdKind =
  | 'user'
  | 'scenario'
  | 'scenario_version'
  | 'session'
  | 'decision'
  | 'activity'
  | 'evidence'
  | 'lesson'
  | 'exercise'
  | 'microgame'
  | 'game_attempt'
  | 'achievement'
  | 'pattern_observation'
  | 'xp_transaction';

export const ENTITY_ID_PREFIXES: Readonly<Record<EntityIdKind, string>> = {
  user: 'usr',
  scenario: 'scn',
  scenario_version: 'scnv',
  session: 'sess',
  decision: 'dec',
  activity: 'act',
  evidence: 'evd',
  lesson: 'acad',
  exercise: 'ex',
  microgame: 'mgdef',
  game_attempt: 'mga',
  achievement: 'ach',
  pattern_observation: 'patobs',
  xp_transaction: 'xptx',
} as const;

let localMonotonicSequence = 0;

function generateUuidPart(): string {
  const g = typeof globalThis !== 'undefined' ? (globalThis as { crypto?: Crypto }) : undefined;
  if (g?.crypto && typeof g.crypto.randomUUID === 'function') {
    return g.crypto.randomUUID().replace(/-/g, '').slice(0, 16);
  }
  if (g?.crypto && typeof g.crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(8);
    g.crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  localMonotonicSequence += 1;
  const ts = Date.now().toString(36);
  const seq = localMonotonicSequence.toString(36);
  const rand = Math.random().toString(36).slice(2, 8);
  return `${ts}${seq}${rand}`;
}

/**
 * Generates a prefixed, non-PII, stable entity identifier.
 * Optional `scopeHint` (e.g. scenarioId) is sanitized to alphanumeric/underscore/hyphen only.
 */
export function generateEntityId(kind: EntityIdKind, scopeHint?: string): string {
  const prefix = ENTITY_ID_PREFIXES[kind];
  const unique = generateUuidPart();
  if (scopeHint) {
    const safeHint = scopeHint.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
    if (safeHint.length > 0) {
      return `${prefix}_${safeHint}_${unique}`;
    }
  }
  return `${prefix}_${unique}`;
}

const VALID_ID_REGEX = /^[a-zA-Z0-9][a-zA-Z0-9_-]{1,127}$/;

/**
 * Validates that an entity ID is non-empty, bounded, URL/storage-safe, and free of whitespace or PII email syntax.
 */
export function isValidEntityId(id: unknown): id is string {
  if (typeof id !== 'string') return false;
  if (id.includes('@')) return false;
  return VALID_ID_REGEX.test(id);
}
