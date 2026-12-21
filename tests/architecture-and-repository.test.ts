import fs from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';
import { STORAGE_KEYS } from '../src/core/constants';
import { StorageError } from '../src/core/errors';
import { ACADEMY_LESSONS } from '../src/data/academyData';
import { ALL_SCENARIOS } from '../src/data/scenarios';
import { evaluateMicroGameResult } from '../src/engines/microGameEngine';
import { validateScenarioLessonReferences } from '../src/engines/scenarioValidator';
import {
  KeyValueStorage,
  LocalStorageUserDataRepository,
} from '../src/repositories/localStorageUserDataRepository';
import { createDefaultProfile } from '../src/services/storageService';

function createMemoryStorage(initial: Record<string, string> = {}): KeyValueStorage {
  const map = new Map<string, string>(Object.entries(initial));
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

function collectTsFiles(dirPath: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectTsFiles(full));
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

function extractLocalImports(filePath: string): string[] {
  const content = fs.readFileSync(filePath, 'utf8');
  const matches = content.matchAll(
    /(?:import|export)\s+(?:type\s+)?(?:[\s\S]*?from\s+)?['"]([^'"]+)['"]/g
  );
  return Array.from(matches, (m) => m[1]);
}

describe('Architecture boundary checks', () => {
  it('ensures all engines remain pure without UI, storage, DOM, or Gemini imports', () => {
    const enginesDir = path.resolve('src/engines');
    const engineFiles = collectTsFiles(enginesDir);
    expect(engineFiles.length).toBeGreaterThanOrEqual(5);

    const forbiddenTokens = [
      'from \'react\'',
      'from "react"',
      'from \'react-dom\'',
      'from "react-dom"',
      '@google/genai',
      'localStorage',
      'document.',
      'window.',
      '../components/',
    ];

    for (const file of engineFiles) {
      const content = fs.readFileSync(file, 'utf8');
      for (const token of forbiddenTokens) {
        expect(content, `${path.basename(file)} must not reference ${token}`).not.toContain(
          token
        );
      }
    }
  });

  it('has no circular dependencies across core, engines, repositories, and services', () => {
    const roots = ['src/core', 'src/engines', 'src/repositories', 'src/services'];
    const allFiles = roots.flatMap((r) => collectTsFiles(path.resolve(r)));
    const fileSet = new Set(allFiles);

    const adjacency = new Map<string, string[]>();
    for (const file of allFiles) {
      const deps: string[] = [];
      for (const spec of extractLocalImports(file)) {
        if (!spec.startsWith('.')) continue;
        const resolvedBase = path.resolve(path.dirname(file), spec);
        const candidates = [
          resolvedBase,
          `${resolvedBase}.ts`,
          `${resolvedBase}.tsx`,
          path.join(resolvedBase, 'index.ts'),
        ];
        const found = candidates.find((c) => fileSet.has(c));
        if (found) deps.push(found);
      }
      adjacency.set(file, deps);
    }

    const visiting = new Set<string>();
    const visited = new Set<string>();
    const cycles: string[] = [];

    const dfs = (node: string, stack: string[]) => {
      visiting.add(node);
      for (const next of adjacency.get(node) || []) {
        if (visiting.has(next)) {
          cycles.push([...stack, node, next].map((p) => path.relative(process.cwd(), p)).join(' -> '));
        } else if (!visited.has(next)) {
          dfs(next, [...stack, node]);
        }
      }
      visiting.delete(node);
      visited.add(node);
    };

    for (const file of allFiles) {
      if (!visited.has(file)) dfs(file, []);
    }

    expect(cycles).toEqual([]);
  });
});

describe('LocalStorageUserDataRepository', () => {
  it('preserves exact legacy localStorage keys on read and write', () => {
    const mem = createMemoryStorage();
    const repo = new LocalStorageUserDataRepository(mem);
    const profile = createDefaultProfile('u_legacy_test');

    repo.setActiveUserId(profile.id);
    repo.saveProfilesMap({ [profile.id]: profile });
    repo.saveSessions(profile.id, []);
    repo.saveGeneratedScenarios(profile.id, []);

    expect(mem.getItem(STORAGE_KEYS.ACTIVE_USER_ID)).toBe('u_legacy_test');
    expect(mem.getItem(STORAGE_KEYS.PROFILES_MAP)).toContain('u_legacy_test');
    expect(mem.getItem(`${STORAGE_KEYS.SESSIONS_MAP}_u_legacy_test`)).toBe('[]');
    expect(mem.getItem(`${STORAGE_KEYS.GENERATED_SCENARIOS}_u_legacy_test`)).toBe('[]');
  });

  it('throws typed StorageError on corrupt JSON or quota failure', () => {
    const corrupt = createMemoryStorage({
      [STORAGE_KEYS.PROFILES_MAP]: '{bad-json',
    });
    const corruptRepo = new LocalStorageUserDataRepository(corrupt);
    expect(() => corruptRepo.loadProfilesMap()).toThrow(StorageError);

    const fullStorage: KeyValueStorage = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
      removeItem: () => {},
    };
    const fullRepo = new LocalStorageUserDataRepository(fullStorage);
    expect(() => fullRepo.setActiveUserId('u1')).toThrow(StorageError);
  });

  it('clears only the targeted user sessions and generated scenarios', () => {
    const mem = createMemoryStorage();
    const repo = new LocalStorageUserDataRepository(mem);
    repo.saveSessions('user_a', []);
    repo.saveGeneratedScenarios('user_a', []);
    repo.saveSessions('user_b', []);

    repo.clearUserRecords('user_a');
    expect(mem.getItem(`${STORAGE_KEYS.SESSIONS_MAP}_user_a`)).toBeNull();
    expect(mem.getItem(`${STORAGE_KEYS.GENERATED_SCENARIOS}_user_a`)).toBeNull();
    expect(mem.getItem(`${STORAGE_KEYS.SESSIONS_MAP}_user_b`)).toBe('[]');
  });
});

describe('Extracted pure micro-game scoring engine', () => {
  it('calculates exact scores and XP for all three micro-games and keeps unmeasured metrics null', () => {
    const radar = evaluateMicroGameResult({
      gameType: 'impulse_radar',
      mode: 'warmup',
      accuracyRate: 100,
      reactionTimes: [1200, 1400],
      impulsivityIndex: 0,
      workingMemoryRetention: null,
      id: 'mg_test_1',
      timestamp: '2026-12-21T00:00:00.000Z',
    });
    expect(radar.score).toBe(93);
    expect(radar.avgReactionTimeMs).toBe(1300);
    expect(radar.impulsivityIndex).toBe(0);
    expect(radar.workingMemoryRetention).toBeNull();
    expect(radar.xpEarned).toBe(30);
    expect(radar.targetSkill).toBe('critical_thinking');

    const matrix = evaluateMicroGameResult({
      gameType: 'stakeholder_matrix',
      mode: 'daily_triad',
      accuracyRate: 66.6,
      reactionTimes: [],
      impulsivityIndex: null,
      workingMemoryRetention: 66.6,
    });
    expect(matrix.avgReactionTimeMs).toBeNull();
    expect(matrix.impulsivityIndex).toBeNull();
    expect(matrix.workingMemoryRetention).toBe(67);
    expect(matrix.xpEarned).toBe(25);
    expect(matrix.targetSkill).toBe('stakeholder_empathy');

    const clampedLow = evaluateMicroGameResult({
      gameType: 'fact_filter',
      mode: 'corrective',
      accuracyRate: 0,
      reactionTimes: [5000],
      impulsivityIndex: null,
      workingMemoryRetention: null,
    });
    expect(clampedLow.score).toBe(42);
    expect(clampedLow.impulsivityIndex).toBeNull();
    expect(clampedLow.workingMemoryRetention).toBeNull();
    expect(clampedLow.targetSkill).toBe('logical_analysis');
  });
});

describe('Scenario academy lesson reference guard (BOU-007 prevention)', () => {
  it('detects the 2 remaining missing legacy references (after fixing daily_05 typo) and passes clean references', () => {
    const validIds = new Set(ACADEMY_LESSONS.map((l) => l.id));
    const broken = validateScenarioLessonReferences(ALL_SCENARIOS, validIds);
    expect(broken).toHaveLength(2);
    expect(broken).toEqual(
      expect.arrayContaining([
        { scenarioId: 'fam_04', lessonId: 'acad_alternative_generation' },
        { scenarioId: 'phil_03', lessonId: 'acad_stakeholder_empathy' },
      ])
    );

    const cleanFixture = [
      {
        ...ALL_SCENARIOS[0],
        relatedAcademyLessonIds: ['acad_first_principles', 'acad_second_order'],
      },
    ];
    expect(validateScenarioLessonReferences(cleanFixture, validIds)).toEqual([]);
  });
});
