import {
  CognitiveSkillId,
  DifficultyLevel,
  Scenario,
  ScenarioEnding,
  ScenarioNode,
  Stakeholder,
  ThinkingPatternType,
  WorldId,
} from '../../types/bousalah';

export interface BlueprintChoice {
  id: string;
  label: string;
  philosophy: string;
  decisionQualityScore: number;
  outcomeQualityScore: number;
  skillImpacts: Partial<Record<CognitiveSkillId, number>>;
  strengthPoint: string;
  improvementNote: string;
  unexaminedAssumption?: string;
  unanticipatedConsequence?: string;
  patternSignal?: ThinkingPatternType;
  leadsToBranch: 'A' | 'B' | 'C';
}

export interface BlueprintStage2Branch {
  branchKey: 'A' | 'B' | 'C';
  stageTitle: string;
  narrative: string;
  newInfoTitle: string;
  newInfoDetail: string;
  promptQuestion: string;
  options: {
    id: string;
    label: string;
    philosophy: string;
    decisionQualityScore: number;
    outcomeQualityScore: number;
    skillImpacts: Partial<Record<CognitiveSkillId, number>>;
    strengthPoint: string;
    improvementNote: string;
    unexaminedAssumption?: string;
    unanticipatedConsequence?: string;
    patternSignal?: ThinkingPatternType;
    endingKey: 'E1' | 'E2' | 'E3';
  }[];
}

export interface ScenarioBlueprint {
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
  stage1: {
    stageTitle: string;
    narrative: string;
    promptQuestion: string;
    additionalInfo: {
      buttonLabel: string;
      revealedText: string;
      costNote: string;
      skillBonus: Partial<Record<CognitiveSkillId, number>>;
    };
    options: BlueprintChoice[];
  };
  stage2Branches: BlueprintStage2Branch[];
  endings: {
    E1: ScenarioEnding;
    E2: ScenarioEnding;
    E3: ScenarioEnding;
  };
  alternativePathSuggestion: {
    title: string;
    explanation: string;
  };
  coreLesson: string;
  practicalExercise: {
    question: string;
    reflectionPrompts: string[];
  };
  relatedAcademyLessonIds: string[];
}

/**
 * Compiles a structured ScenarioBlueprint into a multi-node branching Scenario
 * with START -> DECISION (Stage 1) -> CHALLENGE/DECISION (Stage 2A/2B/2C) -> ENDING (E1/E2/E3).
 */
export function buildScenarioFromBlueprint(bp: ScenarioBlueprint): Scenario {
  const nodes: Record<string, ScenarioNode> = {};

  // Node: start
  nodes['node_start'] = {
    id: 'node_start',
    type: 'START',
    stageTitle: 'مدخل الموقف والوقائع الأولية',
    narrative: bp.initialSituation,
    nextNodeId: 'node_stage1',
  };

  // Node: stage1 (First Major Decision)
  nodes['node_stage1'] = {
    id: 'node_stage1',
    type: 'DECISION',
    stageTitle: bp.stage1.stageTitle,
    narrative: bp.stage1.narrative,
    promptQuestion: bp.stage1.promptQuestion,
    allowJustification: true,
    justificationHint: 'اختياري: اكتب باختصار المنطق أو الهدف الذي بنيت عليه هذا الاختيار...',
    additionalInfoAvailable: {
      id: `info_${bp.id}_s1`,
      buttonLabel: bp.stage1.additionalInfo.buttonLabel,
      revealedText: bp.stage1.additionalInfo.revealedText,
      costNote: bp.stage1.additionalInfo.costNote,
      skillBonus: bp.stage1.additionalInfo.skillBonus,
    },
    options: bp.stage1.options.map((opt) => ({
      id: opt.id,
      label: opt.label,
      philosophy: opt.philosophy,
      nextNodeId: `node_branch_${opt.leadsToBranch}`,
      decisionQualityScore: opt.decisionQualityScore,
      outcomeQualityScore: opt.outcomeQualityScore,
      skillImpacts: opt.skillImpacts,
      immediateFeedback: {
        thinkingQualityLabel:
          opt.decisionQualityScore >= 78
            ? 'تفكير متزن وعميق'
            : opt.decisionQualityScore >= 62
            ? 'تفكير معقول بزاوية محددة'
            : 'تسرع أو إغفال لزاوية حرجة',
        strengthPoint: opt.strengthPoint,
        improvementNote: opt.improvementNote,
      },
      unexaminedAssumption: opt.unexaminedAssumption,
      unanticipatedConsequence: opt.unanticipatedConsequence,
      patternSignal: opt.patternSignal,
    })),
  };

  // Stage 2 Branches (A, B, C) with Surprise Information + Second Decision
  for (const branch of bp.stage2Branches) {
    const branchNodeId = `node_branch_${branch.branchKey}`;
    nodes[branchNodeId] = {
      id: branchNodeId,
      type: 'CHALLENGE',
      stageTitle: branch.stageTitle,
      narrative: branch.narrative,
      newInformation: {
        id: `info_${bp.id}_b_${branch.branchKey}`,
        title: branch.newInfoTitle,
        detail: branch.newInfoDetail,
      },
      promptQuestion: branch.promptQuestion,
      allowJustification: true,
      justificationHint: 'اختياري: كيف غيّرت المعلومة الجديدة حساباتك؟',
      options: branch.options.map((opt) => ({
        id: opt.id,
        label: opt.label,
        philosophy: opt.philosophy,
        nextNodeId: `node_ending_${opt.endingKey}`,
        decisionQualityScore: opt.decisionQualityScore,
        outcomeQualityScore: opt.outcomeQualityScore,
        skillImpacts: opt.skillImpacts,
        immediateFeedback: {
          thinkingQualityLabel:
            opt.decisionQualityScore >= 78
              ? 'تفكير متزن وعميق'
              : opt.decisionQualityScore >= 62
              ? 'تفكير معقول بزاوية محددة'
              : 'تسرع أو إغفال لزاوية حرجة',
          strengthPoint: opt.strengthPoint,
          improvementNote: opt.improvementNote,
        },
        unexaminedAssumption: opt.unexaminedAssumption,
        unanticipatedConsequence: opt.unanticipatedConsequence,
        patternSignal: opt.patternSignal,
      })),
    };
  }

  // Ending Nodes (E1, E2, E3)
  (['E1', 'E2', 'E3'] as const).forEach((eKey) => {
    const endingData = bp.endings[eKey];
    nodes[`node_ending_${eKey}`] = {
      id: `node_ending_${eKey}`,
      type: 'ENDING',
      stageTitle: endingData.title,
      narrative: endingData.summary,
      endingData,
    };
  });

  return {
    id: bp.id,
    worldId: bp.worldId,
    title: bp.title,
    subtitle: bp.subtitle,
    difficulty: bp.difficulty,
    estimatedMinutes: bp.estimatedMinutes,
    decisionType: bp.decisionType,
    targetSkills: bp.targetSkills,
    patternBreakerFor: bp.patternBreakerFor,
    isTimeLimited: bp.isTimeLimited,
    timeLimitSeconds: bp.timeLimitSeconds,
    initialSituation: bp.initialSituation,
    knownFacts: bp.knownFacts,
    missingInformation: bp.missingInformation,
    hiddenAssumptions: bp.hiddenAssumptions,
    stakeholders: bp.stakeholders,
    conflictingGoals: bp.conflictingGoals,
    startNodeId: 'node_start',
    nodes,
    alternativePathSuggestion: {
      title: bp.alternativePathSuggestion.title,
      explanation: bp.alternativePathSuggestion.explanation,
      recommendedPathNodeIds: ['node_start', 'node_stage1', 'node_branch_B', 'node_ending_E1'],
    },
    coreLesson: bp.coreLesson,
    practicalExercise: bp.practicalExercise,
    relatedAcademyLessonIds: bp.relatedAcademyLessonIds,
  };
}
