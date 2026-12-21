import { Scenario, WorldId } from '../../types/bousalah';
import { DAILY_SCENARIOS } from './dailyScenarios';
import { FAMILY_SCENARIOS } from './familyScenarios';
import { PHILOSOPHY_SCENARIOS } from './philosophyScenarios';
import { PROFESSIONAL_SCENARIOS } from './professionalScenarios';
import { STRATEGIC_SCENARIOS } from './strategicScenarios';

export const ALL_SCENARIOS: Scenario[] = [
  ...PROFESSIONAL_SCENARIOS, // 6 scenarios
  ...FAMILY_SCENARIOS,       // 5 scenarios
  ...DAILY_SCENARIOS,        // 5 scenarios
  ...STRATEGIC_SCENARIOS,    // 5 scenarios
  ...PHILOSOPHY_SCENARIOS,   // 4 scenarios
]; // Total: 25 original branching scenarios

export function getScenarioById(id: string): Scenario | undefined {
  return ALL_SCENARIOS.find((s) => s.id === id);
}

export function getScenariosByWorld(worldId: WorldId): Scenario[] {
  return ALL_SCENARIOS.filter((s) => s.worldId === worldId);
}
