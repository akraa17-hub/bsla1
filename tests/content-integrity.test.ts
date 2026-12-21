import { describe, expect, it } from 'vitest';
import { ACADEMY_LESSONS } from '../src/data/academyData';
import { ALL_SCENARIOS } from '../src/data/scenarios';
import { THINKING_LAB_EXERCISES } from '../src/data/thinkingLabData';
import { WORLDS_DATA } from '../src/data/worlds';
import { ACHIEVEMENTS_CATALOG } from '../src/engines/achievementEngine';
import {
  FACT_FILTER_ITEMS,
  IMPULSE_RADAR_CHALLENGES,
  STAKEHOLDER_MATRIX_CHALLENGE,
} from '../src/engines/microGameEngine';
import { validateAllScenarios, validateScenarioTree } from '../src/engines/scenarioValidator';

function findDuplicates(ids: string[]): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) duplicates.add(id);
    seen.add(id);
  }
  return [...duplicates];
}

describe('سلامة المحتوى التأسيسي (Baseline Content Integrity)', () => {
  it('يحتوي على معرفات فريدة غير مكررة للسيناريوهات', () => {
    expect(ALL_SCENARIOS.length).toBeGreaterThan(0);
    expect(findDuplicates(ALL_SCENARIOS.map((s) => s.id))).toEqual([]);
  });

  it('يحتوي على معرفات فريدة غير مكررة للعوالم', () => {
    expect(WORLDS_DATA.length).toBeGreaterThan(0);
    expect(findDuplicates(WORLDS_DATA.map((w) => w.id))).toEqual([]);
  });

  it('يحتوي على معرفات فريدة غير مكررة لدروس الأكاديمية', () => {
    expect(ACADEMY_LESSONS.length).toBeGreaterThan(0);
    expect(findDuplicates(ACADEMY_LESSONS.map((l) => l.id))).toEqual([]);
  });

  it('يحتوي على معرفات فريدة غير مكررة لتدريبات مختبر التفكير', () => {
    expect(THINKING_LAB_EXERCISES.length).toBeGreaterThan(0);
    expect(findDuplicates(THINKING_LAB_EXERCISES.map((e) => e.id))).toEqual([]);
  });

  it('يحتوي على معرفات فريدة غير مكررة لكتالوج الأوسمة', () => {
    expect(ACHIEVEMENTS_CATALOG.length).toBeGreaterThan(0);
    expect(findDuplicates(ACHIEVEMENTS_CATALOG.map((a) => a.id))).toEqual([]);
  });

  it('يحتوي على معرفات فريدة لعناصر الألعاب المصغرة', () => {
    expect(findDuplicates(FACT_FILTER_ITEMS.map((i) => i.id))).toEqual([]);
    expect(findDuplicates(STAKEHOLDER_MATRIX_CHALLENGE.stakeholders.map((s) => s.id))).toEqual([]);
    expect(findDuplicates(STAKEHOLDER_MATRIX_CHALLENGE.questions.map((q) => q.id))).toEqual([]);
    for (const challenge of IMPULSE_RADAR_CHALLENGES) {
      expect(findDuplicates(challenge.signals.map((s) => s.id))).toEqual([]);
    }
  });

  it('يربط كل سيناريو بعالم معرف وموجود فعليًا', () => {
    const worldIds = new Set(WORLDS_DATA.map((w) => w.id));
    for (const scenario of ALL_SCENARIOS) {
      expect(worldIds.has(scenario.worldId), `سيناريو ${scenario.id} -> ${scenario.worldId}`).toBe(true);
    }
  });

  it('يربط كل درس في الأكاديمية بسيناريو تطبيقي موجود فعليًا', () => {
    const scenarioIds = new Set(ALL_SCENARIOS.map((s) => s.id));
    for (const lesson of ACADEMY_LESSONS) {
      expect(
        scenarioIds.has(lesson.scenarioApplication.scenarioId),
        `درس ${lesson.id} -> ${lesson.scenarioApplication.scenarioId}`
      ).toBe(true);
    }
  });

  it('يجتاز جميع السيناريوهات فحص الشجرة (الروابط، الوصول، النهايات، عدم وجود حلقات)', () => {
    const result = validateAllScenarios(ALL_SCENARIOS);
    expect(result.allValid).toBe(true);
    for (const item of result.results) {
      expect(item.isValid, `فشل التحقق للسيناريو ${item.scenarioId}`).toBe(true);
      expect(item.totalEndingNodes).toBeGreaterThan(0);
      expect(item.reachableNodeCount).toBe(item.totalNodes);
      expect(item.issues.filter((i) => i.severity === 'error')).toEqual([]);
    }
  });

  it('يرصد المحقق الهيكلي (validateScenarioTree) الأخطاء عند إعطائه عقدة بداية مفقودة', () => {
    const sample = { ...ALL_SCENARIOS[0], startNodeId: 'non_existent_node' };
    const result = validateScenarioTree(sample);
    expect(result.isValid).toBe(false);
    expect(result.issues.some((i) => i.severity === 'error')).toBe(true);
  });

  // KNOWN DEFECT (BOU-007): daily_05 casing typo was fixed in Order 04.
  // 2 genuinely missing academy lessons remain pending content creation.
  it('توصيف عيب معروف (BOU-007): يرصد مرجعين مفقودين بعد تصحيح خطأ حالة الأحرف في daily_05', () => {
    const lessonIds = new Set(ACADEMY_LESSONS.map((l) => l.id));
    const brokenRefs = ALL_SCENARIOS.flatMap((s) =>
      (s.relatedAcademyLessonIds || [])
        .filter((lid) => !lessonIds.has(lid))
        .map((lid) => `${s.id}->${lid}`)
    );

    expect(brokenRefs).toEqual([
      'fam_04->acad_alternative_generation',
      'phil_03->acad_stakeholder_empathy',
    ]);
  });
});
