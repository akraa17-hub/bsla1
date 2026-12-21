import { Scenario, ScenarioValidationResult, ValidationIssue } from '../types/bousalah';

/**
 * Validates the structural and logical integrity of a scenario decision tree:
 * - No missing start node
 * - No broken target node references
 * - No unreachable nodes
 * - No unintended cycles
 * - Every valid path can reach at least one ENDING node
 */
export function validateScenarioTree(scenario: Scenario): ScenarioValidationResult {
  const issues: ValidationIssue[] = [];
  const nodeIds = Object.keys(scenario.nodes);

  if (!scenario.nodes[scenario.startNodeId]) {
    issues.push({
      scenarioId: scenario.id,
      severity: 'error',
      nodeId: scenario.startNodeId,
      message: `عقدة البداية (${scenario.startNodeId}) غير موجودة في شجرة السيناريو.`,
    });
  }

  let totalDecisionNodes = 0;
  let totalEndingNodes = 0;

  // Build adjacency list and check for missing target nodes
  const adjacency: Record<string, string[]> = {};

  for (const nodeId of nodeIds) {
    const node = scenario.nodes[nodeId];
    adjacency[nodeId] = [];

    if (node.type === 'DECISION' || node.type === 'QUESTION' || node.type === 'CHALLENGE' || node.type === 'REFLECTION') {
      if (node.options && node.options.length > 0) {
        totalDecisionNodes++;
        for (const opt of node.options) {
          if (!scenario.nodes[opt.nextNodeId]) {
            issues.push({
              scenarioId: scenario.id,
              severity: 'error',
              nodeId,
              message: `الخيار (${opt.id}) يشير إلى عقدة غير موجودة (${opt.nextNodeId}).`,
            });
          } else {
            adjacency[nodeId].push(opt.nextNodeId);
          }

          if (opt.conditionalTransitions) {
            for (const cond of opt.conditionalTransitions) {
              if (!scenario.nodes[cond.targetNodeId]) {
                issues.push({
                  scenarioId: scenario.id,
                  severity: 'error',
                  nodeId,
                  message: `شرط الانتقال في الخيار (${opt.id}) يشير إلى عقدة غير موجودة (${cond.targetNodeId}).`,
                });
              } else {
                adjacency[nodeId].push(cond.targetNodeId);
              }
            }
          }
        }
      }
    }

    if (node.nextNodeId) {
      if (!scenario.nodes[node.nextNodeId]) {
        issues.push({
          scenarioId: scenario.id,
          severity: 'error',
          nodeId,
          message: `الانتقال المباشر من العقدة (${nodeId}) يشير إلى عقدة غير موجودة (${node.nextNodeId}).`,
        });
      } else {
        adjacency[nodeId].push(node.nextNodeId);
      }
    }

    if (node.type === 'ENDING') {
      totalEndingNodes++;
      if (!node.endingData) {
        issues.push({
          scenarioId: scenario.id,
          severity: 'error',
          nodeId,
          message: `عقدة النهاية (${nodeId}) تفتقر إلى بيانات النهاية (endingData).`,
        });
      }
    } else if ((!node.options || node.options.length === 0) && !node.nextNodeId && node.type !== 'REVIEW') {
      issues.push({
        scenarioId: scenario.id,
        severity: 'error',
        nodeId,
        message: `العقدة (${nodeId}) ليست عقدة نهاية ولكن لا يوجد منها مخرج.`,
      });
    }
  }

  // BFS from startNodeId to find reachable nodes
  const reachable = new Set<string>();
  const queue: string[] = scenario.nodes[scenario.startNodeId] ? [scenario.startNodeId] : [];
  while (queue.length > 0) {
    const curr = queue.shift()!;
    if (reachable.has(curr)) continue;
    reachable.add(curr);
    for (const next of adjacency[curr] || []) {
      if (!reachable.has(next)) {
        queue.push(next);
      }
    }
  }

  for (const nodeId of nodeIds) {
    if (!reachable.has(nodeId)) {
      issues.push({
        scenarioId: scenario.id,
        severity: 'warning',
        nodeId,
        message: `العقدة (${nodeId}) غير قابلة للوصول من عقدة البداية.`,
      });
    }
  }

  // Cycle detection via DFS
  const visiting = new Set<string>();
  const visited = new Set<string>();

  function dfsCycleCheck(curr: string): void {
    visiting.add(curr);
    for (const next of adjacency[curr] || []) {
      if (visiting.has(next)) {
        issues.push({
          scenarioId: scenario.id,
          severity: 'error',
          nodeId: curr,
          message: `تم اكتشاف حلقة غير مقصودة بين (${curr}) و (${next}).`,
        });
      } else if (!visited.has(next)) {
        dfsCycleCheck(next);
      }
    }
    visiting.delete(curr);
    visited.add(curr);
  }

  if (scenario.nodes[scenario.startNodeId]) {
    dfsCycleCheck(scenario.startNodeId);
  }

  // Check that every reachable node can reach an ENDING node
  const canReachEnding = new Set<string>();
  for (const nodeId of nodeIds) {
    if (scenario.nodes[nodeId].type === 'ENDING') {
      canReachEnding.add(nodeId);
    }
  }

  let changed = true;
  while (changed) {
    changed = false;
    for (const nodeId of nodeIds) {
      if (canReachEnding.has(nodeId)) continue;
      const targets = adjacency[nodeId] || [];
      if (targets.some((t) => canReachEnding.has(t))) {
        canReachEnding.add(nodeId);
        changed = true;
      }
    }
  }

  for (const nodeId of reachable) {
    if (!canReachEnding.has(nodeId) && scenario.nodes[nodeId].type !== 'REVIEW') {
      issues.push({
        scenarioId: scenario.id,
        severity: 'error',
        nodeId,
        message: `المسار المار بالعقدة (${nodeId}) لا يصل إلى أي نهاية صالحة.`,
      });
    }
  }

  return {
    scenarioId: scenario.id,
    isValid: issues.filter((i) => i.severity === 'error').length === 0,
    totalNodes: nodeIds.length,
    totalDecisionNodes,
    totalEndingNodes,
    reachableNodeCount: reachable.size,
    issues,
  };
}

export function validateAllScenarios(scenarios: Scenario[]): {
  allValid: boolean;
  results: ScenarioValidationResult[];
} {
  const results = scenarios.map(validateScenarioTree);
  return {
    allValid: results.every((r) => r.isValid),
    results,
  };
}

export interface BrokenLessonReference {
  scenarioId: string;
  lessonId: string;
}

/**
 * Pure reference integrity guard ensuring scenario relatedAcademyLessonIds
 * map to actual academy lessons. Prevents new BOU-007-style broken references
 * caused by unsafe type assertions (`as string`).
 */
export function validateScenarioLessonReferences(
  scenarios: Scenario[],
  validLessonIds: ReadonlySet<string> | readonly string[]
): BrokenLessonReference[] {
  const validSet =
    validLessonIds instanceof Set ? validLessonIds : new Set(validLessonIds);
  const broken: BrokenLessonReference[] = [];

  for (const scenario of scenarios) {
    for (const lessonId of scenario.relatedAcademyLessonIds || []) {
      if (!validSet.has(lessonId)) {
        broken.push({ scenarioId: scenario.id, lessonId });
      }
    }
  }

  return broken;
}
