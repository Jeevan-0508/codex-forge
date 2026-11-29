export const SIDE_EFFECTS = Object.freeze(['external_network', 'credentials', 'paid_usage', 'publishing', 'destructive_write']);

export class ApprovalRequiredError extends Error {
  constructor(action) {
    super(`explicit approval required for ${action}`);
    this.name = 'ApprovalRequiredError';
    this.action = action;
  }
}

export function createExecutionPolicy(overrides = {}) {
  const policy = {
    external_network: false,
    credentials: false,
    paid_usage: false,
    publishing: false,
    destructive_write: false,
  };
  for (const [action, value] of Object.entries(overrides)) {
    if (!SIDE_EFFECTS.includes(action)) throw new TypeError(`unknown side effect: ${action}`);
    if (typeof value !== 'boolean') throw new TypeError(`approval for ${action} must be boolean`);
    policy[action] = value;
  }
  return policy;
}

export function requireApproval(action, policy = createExecutionPolicy()) {
  if (!SIDE_EFFECTS.includes(action)) throw new TypeError(`unknown side effect: ${action}`);
  if (policy[action] !== true) throw new ApprovalRequiredError(action);
  return true;
}

export function approvalSummary(policy = createExecutionPolicy()) {
  return {
    policy,
    allowed: SIDE_EFFECTS.filter((action) => Boolean(policy[action])),
    blocked_by_default: SIDE_EFFECTS.filter((action) => !policy[action]),
  };
}
