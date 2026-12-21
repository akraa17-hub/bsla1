import {
  ASSESSMENT_RULES_VERSION,
  CONTENT_BASELINE_VERSION,
  ENGINE_VERSION,
} from '../core/constants';
import { generateEntityId } from '../core/idGenerator';
import {
  Scenario,
  ScenarioNode,
  ScenarioOption,
  ScenarioSession,
  TransitionCondition,
  UserProfile,
} from '../types/bousalah';
import { evaluateDecisionStep, generateFinalAnalysisReport } from './scoringEngine';

export interface BranchMapNode {
  id: string;
  stageTitle: string;
  type: ScenarioNode['type'];
  wasVisited: boolean;
  isCurrentEnding: boolean;
  depth: number;
  outgoingEdges: {
    optionId?: string;
    optionLabel: string;
    philosophy?: string;
    targetNodeId: string;
    wasChosen: boolean;
    decisionQuality?: number;
  }[];
}

/**
 * Starts a fresh or replay session for a given scenario.
 * Uses canonical entity ID generation with provenance metadata.
 */
export function createScenarioSession(
  scenario: Scenario,
  attemptNumber = 1,
  userId?: string
): ScenarioSession {
  const id = generateEntityId('session', scenario.id);
  return {
    id,
    scenarioId: scenario.id,
    scenarioVersion: scenario.contentVersion ?? CONTENT_BASELINE_VERSION,
    userId,
    worldId: scenario.worldId,
    status: 'in_progress',
    currentNodeId: scenario.startNodeId,
    visitedNodeIds: [scenario.startNodeId],
    acquiredInfoIds: [],
    decisions: [],
    startedAt: new Date().toISOString(),
    engineVersion: ENGINE_VERSION,
    assessmentVersion: ASSESSMENT_RULES_VERSION,
    idempotencyKey: `scenario_completed:${id}`,
    attemptNumber,
  };
}

/**
 * Evaluates conditional transitions on an option based on:
 * - choice
 * - previous_value (option chosen in an earlier step)
 * - acquired_info (whether user unlocked an information item)
 * - user_level
 * - previous_score (skill score from earlier steps)
 */
export function resolveTargetNodeId(
  option: ScenarioOption,
  session: ScenarioSession,
  userProfile?: UserProfile
): string {
  if (!option.conditionalTransitions || option.conditionalTransitions.length === 0) {
    return option.nextNodeId;
  }

  for (const cond of option.conditionalTransitions) {
    if (matchesCondition(cond, session, userProfile)) {
      return cond.targetNodeId;
    }
  }

  return option.nextNodeId;
}

function matchesCondition(
  cond: TransitionCondition,
  session: ScenarioSession,
  userProfile?: UserProfile
): boolean {
  switch (cond.type) {
    case 'acquired_info':
      return Boolean(
        cond.requiredInfoId && session.acquiredInfoIds.includes(cond.requiredInfoId)
      );
    case 'previous_value':
      return Boolean(
        cond.requiredPreviousOptionId &&
          session.decisions.some((d) => d.optionId === cond.requiredPreviousOptionId)
      );
    case 'user_level':
      return Boolean(
        userProfile && cond.minUserLevel && userProfile.level >= cond.minUserLevel
      );
    case 'previous_score': {
      if (!cond.minSkillScore || session.decisions.length === 0) return false;
      const measured = session.decisions
        .map((d) => d.skillScores[cond.minSkillScore!.skill])
        .filter((v): v is number => v !== null && v !== undefined && !Number.isNaN(v));
      if (measured.length === 0) return false;
      const avgSkill = measured.reduce((acc, v) => acc + v, 0) / measured.length;
      return avgSkill >= cond.minSkillScore.score;
    }
    case 'choice':
    default:
      return true;
  }
}

/**
 * Records that the user requested additional information on the current node
 * ("أحتاج إلى معلومات إضافية قبل اتخاذ القرار").
 */
export function requestAdditionalNodeInfo(
  scenario: Scenario,
  session: ScenarioSession
): ScenarioSession {
  const currentNode = scenario.nodes[session.currentNodeId];
  if (!currentNode?.additionalInfoAvailable) {
    return session;
  }

  const infoId = currentNode.additionalInfoAvailable.id;
  if (session.acquiredInfoIds.includes(infoId)) {
    return session;
  }

  return {
    ...session,
    acquiredInfoIds: [...session.acquiredInfoIds, infoId],
  };
}

/**
 * Advances a non-choice node (START, INFORMATION, CONSEQUENCE) to its next node.
 */
export function advanceLinearNode(
  scenario: Scenario,
  session: ScenarioSession
): ScenarioSession {
  const currentNode = scenario.nodes[session.currentNodeId];
  if (!currentNode || !currentNode.nextNodeId) {
    return session;
  }

  const nextNode = scenario.nodes[currentNode.nextNodeId];
  if (!nextNode) {
    return session;
  }

  const newAcquired = [...session.acquiredInfoIds];
  if (nextNode.newInformation && !newAcquired.includes(nextNode.newInformation.id)) {
    newAcquired.push(nextNode.newInformation.id);
  }

  const isEnding = nextNode.type === 'ENDING';

  const updated: ScenarioSession = {
    ...session,
    currentNodeId: nextNode.id,
    visitedNodeIds: session.visitedNodeIds.includes(nextNode.id)
      ? session.visitedNodeIds
      : [...session.visitedNodeIds, nextNode.id],
    acquiredInfoIds: newAcquired,
    status: isEnding ? 'completed' : 'in_progress',
    completedAt: isEnding ? new Date().toISOString() : undefined,
    endingId: isEnding ? nextNode.endingData?.id || nextNode.id : undefined,
  };

  if (isEnding) {
    const report = generateFinalAnalysisReport(scenario, updated);
    updated.finalDecisionQuality = report.overallDecisionQuality;
    updated.finalOutcomeQuality = report.overallOutcomeQuality;
    updated.finalSkillScores = report.skillBreakdown;
  }

  return updated;
}

/**
 * Executes a user decision at a choice node, evaluates cognitive quality,
 * and transitions to the resulting node.
 */
export function submitNodeDecision(
  scenario: Scenario,
  session: ScenarioSession,
  optionId: string,
  justificationText?: string,
  userProfile?: UserProfile
): {
  updatedSession: ScenarioSession;
  decisionRecord: ReturnType<typeof evaluateDecisionStep>;
  nextNode: ScenarioNode;
} {
  const currentNode = scenario.nodes[session.currentNodeId];
  if (!currentNode || !currentNode.options) {
    throw new Error(`العقدة الحالية (${session.currentNodeId}) لا تحتوي على خيارات قرار.`);
  }

  const chosenOption = currentNode.options.find((o) => o.id === optionId);
  if (!chosenOption) {
    throw new Error(`الخيار (${optionId}) غير موجود في العقدة (${currentNode.id}).`);
  }

  const requestedInfo = Boolean(
    currentNode.additionalInfoAvailable &&
      session.acquiredInfoIds.includes(currentNode.additionalInfoAvailable.id)
  );

  const decisionRecord = evaluateDecisionStep(
    currentNode,
    chosenOption,
    requestedInfo,
    justificationText
  );

  const targetNodeId = resolveTargetNodeId(chosenOption, session, userProfile);
  const nextNode = scenario.nodes[targetNodeId];
  if (!nextNode) {
    throw new Error(`العقدة المستهدفة (${targetNodeId}) غير موجودة.`);
  }

  const newAcquired = [...session.acquiredInfoIds];
  if (chosenOption.unlocksInfoId && !newAcquired.includes(chosenOption.unlocksInfoId)) {
    newAcquired.push(chosenOption.unlocksInfoId);
  }
  if (nextNode.newInformation && !newAcquired.includes(nextNode.newInformation.id)) {
    newAcquired.push(nextNode.newInformation.id);
  }

  const isEnding = nextNode.type === 'ENDING';

  const updatedSession: ScenarioSession = {
    ...session,
    currentNodeId: nextNode.id,
    visitedNodeIds: session.visitedNodeIds.includes(nextNode.id)
      ? session.visitedNodeIds
      : [...session.visitedNodeIds, nextNode.id],
    acquiredInfoIds: newAcquired,
    decisions: [...session.decisions, decisionRecord],
    status: isEnding ? 'completed' : 'in_progress',
    completedAt: isEnding ? new Date().toISOString() : undefined,
    endingId: isEnding ? nextNode.endingData?.id || nextNode.id : undefined,
  };

  if (isEnding) {
    const report = generateFinalAnalysisReport(scenario, updatedSession);
    updatedSession.finalDecisionQuality = report.overallDecisionQuality;
    updatedSession.finalOutcomeQuality = report.overallOutcomeQuality;
    updatedSession.finalSkillScores = report.skillBreakdown;
  }

  return {
    updatedSession,
    decisionRecord,
    nextNode,
  };
}

/**
 * Builds the complete interactive Branch Map structure after scenario completion,
 * showing both the user's chosen path and all unchosen branches.
 */
export function buildScenarioBranchMap(
  scenario: Scenario,
  session: ScenarioSession
): BranchMapNode[] {
  const depthMap: Record<string, number> = { [scenario.startNodeId]: 0 };
  const queue: string[] = [scenario.startNodeId];
  const visitedBfs = new Set<string>([scenario.startNodeId]);

  while (queue.length > 0) {
    const currId = queue.shift()!;
    const currNode = scenario.nodes[currId];
    if (!currNode) continue;
    const currDepth = depthMap[currId] ?? 0;

    const nextIds: string[] = [];
    if (currNode.nextNodeId) nextIds.push(currNode.nextNodeId);
    if (currNode.options) {
      for (const opt of currNode.options) {
        nextIds.push(opt.nextNodeId);
      }
    }

    for (const nId of nextIds) {
      if (scenario.nodes[nId] && !visitedBfs.has(nId)) {
        visitedBfs.add(nId);
        depthMap[nId] = currDepth + 1;
        queue.push(nId);
      }
    }
  }

  const chosenOptionIds = new Set(session.decisions.map((d) => d.optionId));

  return Object.values(scenario.nodes)
    .map((node) => {
      const outgoingEdges: BranchMapNode['outgoingEdges'] = [];

      if (node.options && node.options.length > 0) {
        for (const opt of node.options) {
          outgoingEdges.push({
            optionId: opt.id,
            optionLabel: opt.label,
            philosophy: opt.philosophy,
            targetNodeId: opt.nextNodeId,
            wasChosen: chosenOptionIds.has(opt.id),
            decisionQuality: opt.decisionQualityScore,
          });
        }
      } else if (node.nextNodeId) {
        outgoingEdges.push({
          optionLabel: 'انتقال تتابعي',
          targetNodeId: node.nextNodeId,
          wasChosen:
            session.visitedNodeIds.includes(node.id) &&
            session.visitedNodeIds.includes(node.nextNodeId),
        });
      }

      return {
        id: node.id,
        stageTitle: node.stageTitle,
        type: node.type,
        wasVisited: session.visitedNodeIds.includes(node.id),
        isCurrentEnding: node.type === 'ENDING' && session.currentNodeId === node.id,
        depth: depthMap[node.id] ?? 0,
        outgoingEdges,
      };
    })
    .sort((a, b) => a.depth - b.depth);
}
