import { evidence, evaluateEvidence, detectEmbeddedInstructions } from '../core/evidence.mjs';

export const PRODUCT_INTELLIGENCE_VERSION = '0.1.0';

function range(value) {
  if (!value) return { status: 'unknown', value: null };
  if (typeof value === 'object' && Number.isFinite(value.low) && Number.isFinite(value.high) && value.low >= 0 && value.high >= value.low) return { status: 'verified', value: { low: value.low, high: value.high } };
  return { status: 'unknown', value: null };
}

export function portfolioReuseInventory() {
  return [
    { component: 'AGENT//FACTORY role catalog and governed workflow contracts', repository: 'https://github.com/Jeevan-0508/agent-factory', license: 'Apache-2.0', reuse: 'adapter or role selection', status: 'source-verified, runtime-not imported here' },
    { component: 'CODEX//FORGE local skill porting and hash validation', repository: 'https://github.com/Jeevan-0508/codex-forge', license: 'MIT', reuse: 'native skill packaging patterns', status: 'source-verified, runtime-not imported here' },
    { component: 'RISK//SWARM disagreement and red-team review concepts', repository: 'https://github.com/Jeevan-0508/risk-swarm', license: 'MIT', reuse: 'evaluation fixture and review boundary', status: 'source-verified, integration adapter only' },
    { component: 'POLICY//AUDIT regulation-control-evidence-gap model', repository: 'https://github.com/Jeevan-0508/policy-audit', license: 'MIT', reuse: 'governance evidence shape', status: 'source-verified, integration adapter only' },
    { component: 'AGENT//RECEIPT portable authorization/outcome evidence model', repository: 'https://github.com/Jeevan-0508/agent-receipt', license: 'MIT', reuse: 'approval and provenance receipt shape', status: 'source-verified, integration adapter only' },
    { component: 'Job Apply Engine privacy-sensitive workflow', repository: 'https://github.com/Jeevan-0508/job-apply-engine', license: 'NOASSERTION', reuse: 'case-study only unless owner-approved', status: 'reuse restricted pending license review' },
  ];
}

export function validationExperiment({ hypothesis, customer, behavior, successMetric, budget = 'not provided' } = {}) {
  return {
    hypothesis: hypothesis || null,
    target_customer: customer || null,
    behavior: behavior || 'interview or observe the target workflow',
    success_metric: successMetric || 'not specified',
    budget,
    guardrails: ['no fabricated demand', 'no paid acquisition without approval', 'do not collect sensitive data unnecessarily'],
    status: hypothesis && customer && successMetric ? 'ready_for_manual_validation' : 'NEEDS EVIDENCE',
  };
}

export function evaluateOpportunity(input = {}) {
  const evidenceItems = (input.evidence || []).map((item) => evidence({
    claim: item.claim,
    source: item.source || item.url || 'user_input',
    sourceType: item.sourceType || 'user_input',
    status: item.status || 'unknown',
    confidence: item.confidence ?? 0.3,
    limitation: item.limitation,
  }));
  const untrustedInput = detectEmbeddedInstructions({ problemStatement: input.problemStatement, targetCustomer: input.targetCustomer, evidence: input.evidence, alternatives: input.alternatives });
  const blocked = input.sourceBlocked === true || untrustedInput.suspicious;
  const rejection = input.reject === true;
  const review = evaluateEvidence({
    evidenceItems,
    requiredClaims: ['problem evidence', 'customer evidence', 'alternative evidence'],
    blocked,
    rejection,
  });
  const development = range(input.developmentEffort);
  const operating = range(input.operatingCost);
  const revenue = range(input.revenueScenario);
  const verdict = review.verdict === 'PASS' && development.status === 'verified' ? 'PASS WITH CONDITIONS' : review.verdict;
  return {
    version: PRODUCT_INTELLIGENCE_VERSION,
    problem_statement: input.problemStatement || null,
    target_customer: input.targetCustomer || null,
    evidence_of_demand: evidenceItems.filter((item) => /demand|problem|customer/i.test(item.claim)),
    alternatives: input.alternatives || [],
    competitor_pricing: input.competitorPricing || { status: 'unknown', entries: [] },
    proposed_differentiation: input.differentiation || null,
    reusable_components: input.reusableComponents || portfolioReuseInventory(),
    mvp_scope: input.mvpScope || [],
    estimated_development_effort: development,
    estimated_operating_cost: operating,
    revenue_scenarios: revenue,
    major_failure_risks: input.failureRisks || ['insufficient customer evidence', 'maintenance burden', 'regulatory or licensing mismatch'],
    validation_experiment: validationExperiment(input.validationExperiment || {}),
    untrusted_input: untrustedInput,
    verdict,
    evidence_review: review,
    limitations: ['No market size, revenue, demand, or profitability is invented when source evidence is absent.'],
  };
}
