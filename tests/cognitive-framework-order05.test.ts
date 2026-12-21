import { describe, expect, it } from 'vitest';
import {
  APPLICATION_VERSION,
  ASSESSMENT_RULES_VERSION,
  COGNITIVE_FRAMEWORK_VERSION,
  CONTENT_BASELINE_VERSION,
  CURRENT_DATA_SCHEMA_VERSION,
  ENGINE_VERSION,
} from '../src/core/constants';
import {
  COGNITIVE_SKILL_REGISTRY,
  COGNITIVE_TERMINOLOGY,
  INTERIM_FRAMEWORK_THRESHOLDS,
  MEASUREMENT_STATUS_REGISTRY,
  PATTERN_ORDER,
  SKILL_ORDER,
  THINKING_PATTERN_REGISTRY,
  getMeasurementStatusLabel,
  getPatternConfidenceLabel,
  getPatternDefinition,
  getSkillDefinition,
  getSkillMeasurementStatus,
  validateCognitiveFrameworkIntegrity,
} from '../src/core/cognitiveFramework';
import {
  COGNITIVE_SKILLS,
  SKILL_ORDER as SCORING_SKILL_ORDER,
  getMeasurementStatusLabel as scoringGetMeasurementStatusLabel,
  getSkillMeasurementStatus as scoringGetSkillMeasurementStatus,
} from '../src/engines/scoringEngine';
import {
  PATTERN_METADATA,
  getPatternConfidence,
} from '../src/engines/patternEngine';
import { MICRO_GAMES_CATALOG } from '../src/engines/microGameEngine';
import { ACADEMY_LESSONS } from '../src/data/academyData';
import { ALL_SCENARIOS } from '../src/data/scenarios';

describe('Order 05: Central Cognitive Framework', () => {
  const validLessonIds = ACADEMY_LESSONS.map((lesson) => lesson.id);
  const validScenarioIds = ALL_SCENARIOS.map((scenario) => scenario.id);

  it('maintains a distinct COGNITIVE_FRAMEWORK_VERSION separate from schema, content, engine, rules, and app versions', () => {
    expect(COGNITIVE_FRAMEWORK_VERSION).toBe('1.0.0');
    expect(COGNITIVE_FRAMEWORK_VERSION).not.toBe(String(CURRENT_DATA_SCHEMA_VERSION));
    expect(COGNITIVE_FRAMEWORK_VERSION).not.toBe(CONTENT_BASELINE_VERSION);
    expect(COGNITIVE_FRAMEWORK_VERSION).not.toBe(ENGINE_VERSION);
    expect(COGNITIVE_FRAMEWORK_VERSION).not.toBe(ASSESSMENT_RULES_VERSION);
    expect(COGNITIVE_FRAMEWORK_VERSION).not.toBe(APPLICATION_VERSION);
    expect(COGNITIVE_TERMINOLOGY.frameworkVersion).toBe(COGNITIVE_FRAMEWORK_VERSION);
  });

  it('passes full framework integrity check against actual academy lessons and scenarios', () => {
    const report = validateCognitiveFrameworkIntegrity(validLessonIds, validScenarioIds);
    expect(report.version).toBe(COGNITIVE_FRAMEWORK_VERSION);
    expect(report.valid).toBe(true);
    expect(report.weightSum).toBe(1);
    expect(report.issues).toEqual([]);
  });

  it('defines all 6 cognitive skills and all 6 thinking patterns with non-clinical educational boundaries', () => {
    expect(SKILL_ORDER).toHaveLength(6);
    expect(PATTERN_ORDER).toHaveLength(6);

    for (const skillId of SKILL_ORDER) {
      const skill = getSkillDefinition(skillId);
      expect(skill.id).toBe(skillId);
      expect(skill.name.trim().length).toBeGreaterThan(0);
      expect(skill.englishName.trim().length).toBeGreaterThan(0);
      expect(skill.description.trim().length).toBeGreaterThan(0);
      expect(skill.operationalDefinition.trim().length).toBeGreaterThan(0);
      expect(skill.whatItDoesNotMeasure.trim().length).toBeGreaterThan(0);
      expect(skill.subIndicators.length).toBeGreaterThanOrEqual(3);
      expect(skill.relatedPatterns.length).toBeGreaterThanOrEqual(1);
      expect(skill.relatedAcademyLessonIds.length).toBeGreaterThanOrEqual(1);
      expect(skill.weight).toBeGreaterThan(0);
    }

    for (const patternId of PATTERN_ORDER) {
      const pattern = getPatternDefinition(patternId);
      expect(pattern.id).toBe(patternId);
      expect(pattern.title.trim().length).toBeGreaterThan(0);
      expect(pattern.englishName.trim().length).toBeGreaterThan(0);
      expect(pattern.description.trim().length).toBeGreaterThan(0);
      expect(pattern.educationalAdvice.trim().length).toBeGreaterThan(0);
      expect(pattern.whatItDoesNotMean.trim().length).toBeGreaterThan(0);
      expect(pattern.isClinicalDiagnosis).toBe(false);
      expect(pattern.relatedSkills.length).toBeGreaterThanOrEqual(1);
      expect(pattern.relatedAcademyLessonIds.length).toBeGreaterThanOrEqual(1);
      expect(validScenarioIds).toContain(pattern.defaultScenarioId);
    }
  });

  it('keeps scoringEngine and patternEngine re-exports strictly identical to the central registry', () => {
    expect(COGNITIVE_SKILLS).toBe(COGNITIVE_SKILL_REGISTRY);
    expect(SCORING_SKILL_ORDER).toBe(SKILL_ORDER);
    expect(scoringGetSkillMeasurementStatus).toBe(getSkillMeasurementStatus);
    expect(scoringGetMeasurementStatusLabel).toBe(getMeasurementStatusLabel);
    expect(PATTERN_METADATA).toBe(THINKING_PATTERN_REGISTRY);
    expect(getPatternConfidence).toBe(getPatternConfidenceLabel);
  });

  it('applies interim measurement status and pattern confidence thresholds accurately', () => {
    expect(INTERIM_FRAMEWORK_THRESHOLDS.isClinicallyCalibrated).toBe(false);
    expect(INTERIM_FRAMEWORK_THRESHOLDS.measuredSkillMinEvidence).toBe(3);
    expect(INTERIM_FRAMEWORK_THRESHOLDS.recurringPatternMinOccurrences).toBe(3);
    expect(INTERIM_FRAMEWORK_THRESHOLDS.stablePatternMinOccurrences).toBe(5);

    expect(getSkillMeasurementStatus(null, 0)).toBe('UNMEASURED');
    expect(getSkillMeasurementStatus(undefined as unknown as null, 5)).toBe('UNMEASURED');
    expect(getSkillMeasurementStatus(Number.NaN, 5)).toBe('UNMEASURED');
    expect(getSkillMeasurementStatus(60, 0)).toBe('PRELIMINARY');
    expect(getSkillMeasurementStatus(0, 1)).toBe('PRELIMINARY');
    expect(getSkillMeasurementStatus(72, 2)).toBe('PRELIMINARY');
    expect(getSkillMeasurementStatus(72, 3)).toBe('MEASURED');

    expect(getMeasurementStatusLabel('UNMEASURED')).toBe(MEASUREMENT_STATUS_REGISTRY.UNMEASURED.label);
    expect(getMeasurementStatusLabel('PRELIMINARY')).toBe(MEASUREMENT_STATUS_REGISTRY.PRELIMINARY.label);
    expect(getMeasurementStatusLabel('MEASURED')).toBe(MEASUREMENT_STATUS_REGISTRY.MEASURED.label);

    expect(getPatternConfidenceLabel(0)).toBe('مؤشر أولي');
    expect(getPatternConfidenceLabel(1)).toBe('مؤشر أولي');
    expect(getPatternConfidenceLabel(2)).toBe('مؤشر أولي');
    expect(getPatternConfidenceLabel(3)).toBe('نمط متكرر');
    expect(getPatternConfidenceLabel(4)).toBe('نمط متكرر');
    expect(getPatternConfidenceLabel(5)).toBe('نمط مستقر نسبيًا');
  });

  it('contains zero prohibited clinical or neuro-diagnostic terms in framework copy and micro-game catalog', () => {
    const frameworkCorpus = [
      COGNITIVE_TERMINOLOGY.skillIndicatorLabel,
      COGNITIVE_TERMINOLOGY.journeyLevelLabel,
      COGNITIVE_TERMINOLOGY.quickExerciseSummaryLabel,
      COGNITIVE_TERMINOLOGY.exploratoryChallengeLabel,
      ...Object.values(MEASUREMENT_STATUS_REGISTRY).flatMap((entry) => [
        entry.label,
        entry.shortDescription,
        entry.interimRule,
      ]),
    ].join(' ');

    const microGamesCorpus = Object.values(MICRO_GAMES_CATALOG)
      .flatMap((game) => [game.title, game.cognitivePurpose, game.instructions])
      .join(' ');

    for (const term of COGNITIVE_TERMINOLOGY.prohibitedTerms) {
      expect(frameworkCorpus).not.toContain(term);
      expect(microGamesCorpus).not.toContain(term);
    }
  });

  it('detects missing lesson and scenario cross-references during integrity validation', () => {
    const incompleteLessons = new Set(['acad_first_principles']);
    const incompleteScenarios = new Set(['prof_01']);

    const report = validateCognitiveFrameworkIntegrity(incompleteLessons, incompleteScenarios);
    expect(report.valid).toBe(false);
    expect(report.issues.some((issue) => issue.includes('missing academy lesson'))).toBe(true);
    expect(report.issues.some((issue) => issue.includes('missing default scenario'))).toBe(true);
  });
});
