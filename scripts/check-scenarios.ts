// Every scenario must name the tests that prove it.
import { report } from './lib/report.ts';
import { currentScenarios, proposedScenarios, scenariosWithoutTestIds } from './lib/specs.ts';

const scenarios = [...currentScenarios(), ...proposedScenarios()];
report(scenariosWithoutTestIds(scenarios), `${scenarios.length} scenarios name their tests`);
