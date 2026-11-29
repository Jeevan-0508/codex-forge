import { approvalSummary, createExecutionPolicy, requireApproval } from './core/approval.mjs';
import { detectEmbeddedInstructions } from './core/evidence.mjs';

const KEYWORDS = {
  youtube: /youtube|video|channel|script|shorts|thumbnail|retention|transcript|content calendar/i,
  api: /\bapis?\b|provider|endpoint|geocod|payment|ocr|jobs|live data|integration/i,
  product: /product|saas|market|customer|pricing|mvp|revenue|business|commercial/i,
  review: /evidence|assumption|validate|security|privacy|risk|governance|license|critical/i,
};

export function classifyIntent(requirement = '') {
  const text = typeof requirement === 'string' ? requirement : JSON.stringify(requirement);
  const modules = Object.entries(KEYWORDS).filter(([, pattern]) => pattern.test(text)).map(([name]) => name);
  return modules.length ? modules : ['review'];
}

export function routeRequirement(requirement, { policy = createExecutionPolicy() } = {}) {
  const normalizedPolicy = createExecutionPolicy(policy);
  const modules = classifyIntent(requirement);
  return {
    requirement,
    modules,
    minimum_capabilities: modules,
    rationale: modules.map((module) => `${module} selected by explicit intent signal`),
    untrusted_input: detectEmbeddedInstructions(requirement),
    approvals: approvalSummary(normalizedPolicy),
    external_actions: { network: 'disabled_by_default', credentials: 'disabled_by_default', publishing: 'disabled_by_default', paid: 'disabled_by_default' },
  };
}

export async function executeWorkflow(requirement, { modules = routeRequirement(requirement).modules, handlers = {}, policy = createExecutionPolicy() } = {}) {
  const normalizedPolicy = createExecutionPolicy(policy);
  const route = routeRequirement(requirement, { policy: normalizedPolicy });
  if (route.untrusted_input.suspicious) return { route, outputs: { review: { status: 'BLOCKED', reason: 'suspicious instructions must be reviewed as data before any handler runs' } }, side_effects: [] };
  const outputs = {};
  const sideEffects = [];
  for (const module of modules) {
    const descriptor = handlers[module];
    const run = typeof descriptor === 'function' ? descriptor : descriptor?.run;
    const declaredEffects = typeof descriptor === 'function' ? (descriptor.side_effects || []) : (descriptor?.side_effects || []);
    if (!run) {
      outputs[module] = { status: 'not_implemented_in_runner', module };
      continue;
    }
    for (const effect of declaredEffects) requireApproval(effect, normalizedPolicy);
    outputs[module] = await run(requirement);
    sideEffects.push(...declaredEffects);
  }
  return { route, outputs, side_effects: [...new Set(sideEffects)] };
}

export function architectureRecommendation(requirement) {
  const modules = classifyIntent(requirement);
  return {
    entry: 'user requirement',
    stages: ['intent classification', 'existing capability discovery', ...modules, 'shared critical evaluation', 'implementation plan', 'human approval gate'],
    selected_modules: modules,
    rule: 'invoke the minimum relevant capabilities; do not run every module automatically',
    side_effect_boundary: 'all external calls, credentials, paid usage, and publishing require explicit approval',
  };
}
