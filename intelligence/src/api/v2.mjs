import os from 'node:os';
import path from 'node:path';
import net from 'node:net';
import { pathToFileURL } from 'node:url';
import { evidence, evaluateEvidence, detectEmbeddedInstructions } from '../core/evidence.mjs';
import { createExecutionPolicy, requireApproval } from '../core/approval.mjs';

export const API_INTELLIGENCE_VERSION = '2.0.0-expansion';
export const API_SOURCE = 'https://github.com/public-apis/public-apis';

export function defaultApiScript() {
  return process.env.API_INTELLIGENCE_SCRIPT || path.join(os.homedir(), '.agents', 'skills', 'api-intelligence', 'scripts', 'api-intelligence.mjs');
}

function approvedApiScript(script) {
  const resolved = path.resolve(script);
  const approvedRoot = path.resolve(os.homedir(), '.agents', 'skills', 'api-intelligence', 'scripts');
  return resolved.startsWith(`${approvedRoot}${path.sep}`) && path.basename(resolved) === 'api-intelligence.mjs';
}

export async function loadExistingApiIntelligence({ script = defaultApiScript() } = {}) {
  if (!approvedApiScript(script)) return { available: false, script, error: 'API_INTELLIGENCE_SCRIPT is outside the approved user-global skill path' };
  try {
    const base = await import(pathToFileURL(script).href);
    let qualityGate = null;
    const qualityPath = path.join(path.dirname(script), 'quality-gate.mjs');
    try { qualityGate = await import(pathToFileURL(qualityPath).href); } catch { /* optional because the base skill remains the authority */ }
    return { ...base, ...qualityGate, script, available: true };
  } catch (error) {
    return { available: false, script, error: error.message };
  }
}

function textOf(row) {
  return `${row.name || ''} ${row.description || ''} ${row.category || ''}`.toLowerCase();
}

export function classifyMetadata(row = {}) {
  const unknown = (value) => value === undefined || value === null || value === '' || String(value).toLowerCase() === 'unknown';
  const termsText = `${row.terms || ''} ${row.description || ''}`.toLowerCase();
  const commercialUse = !unknown(row.commercial_use) ? row.commercial_use : /non[- ]commercial|personal use only|no commercial/.test(termsText) ? 'no' : 'unknown';
  const pricing = !unknown(row.pricing) ? row.pricing : /paid[- ]only|subscription required/.test(termsText) ? 'paid_only' : 'unknown';
  const auth = !unknown(row.auth) ? row.auth : 'unknown';
  return {
    authentication: { value: auth, status: unknown(auth) ? 'unknown' : 'inferred' },
    pricing: { value: pricing, status: unknown(pricing) ? 'unknown' : 'inferred' },
    commercial_use: { value: commercialUse, status: unknown(commercialUse) ? 'unknown' : 'inferred' },
    rate_limits: { value: row.rate_limits ?? 'unknown', status: unknown(row.rate_limits) ? 'unknown' : 'verified' },
    privacy: { value: row.privacy ?? 'unknown', status: unknown(row.privacy) ? 'unknown' : 'verified' },
    license: { value: row.license ?? 'unknown', status: unknown(row.license) ? 'unknown' : 'verified' },
    availability: { value: row.availability ?? 'unknown', status: unknown(row.availability) ? 'unknown' : 'verified' },
  };
}

export function evaluateApiCandidate(row, requirement = {}, { trustedCatalog = false } = {}) {
  const metadata = classifyMetadata(row);
  const reasons = [];
  const corpus = textOf(row);
  const exclusions = requirement.explicit_exclusions || [];
  for (const exclusion of exclusions) if (corpus.includes(String(exclusion).toLowerCase())) reasons.push(`matches explicit exclusion: ${exclusion}`);
  if (!row.docs_url) reasons.push('missing official documentation URL');
  if (requirement.commercial_use === 'must allow commercial use' && metadata.commercial_use.value === 'no') reasons.push('commercial use is incompatible or prohibited');
  if (requirement.budget === 'free-only until approved' && metadata.pricing.value === 'paid_only') reasons.push('paid-only candidate is incompatible with the budget gate');
  if (requirement.privacy === 'local-only') reasons.push('third-party API is incompatible with local-only privacy');
  const rejected = reasons.length > 0;
  const matchTerms = String(requirement.query || '').toLowerCase().split(/\s+/).filter(Boolean);
  const lexical = matchTerms.filter((term) => corpus.includes(term)).length;
  const verified = trustedCatalog && (row.verification_status === 'docs-checked' || row.verification_status === 'live-checked');
  return {
    id: row.id,
    name: row.name,
    docs_url: row.docs_url || null,
    rejected,
    rejection_reasons: reasons,
    metadata,
    provisional_score: lexical + (verified ? 1 : 0),
    recommendation_tier: rejected ? 'reject' : verified ? 'primary' : 'conditional',
    evidence: [
      evidence({ claim: 'catalog capability match', source: API_SOURCE, sourceType: 'catalog', status: 'verified', confidence: lexical ? 0.7 : 0.2 }),
      evidence({ claim: 'official documentation availability', source: row.docs_url || API_SOURCE, sourceType: 'catalog', status: row.docs_url ? (trustedCatalog ? 'verified' : 'inferred') : 'unknown', confidence: row.docs_url ? (trustedCatalog ? 0.8 : 0.3) : 0, limitation: trustedCatalog ? null : 'candidate row was not attested by the existing catalogue' }),
    ],
    confidence: verified ? 0.7 : 0.35,
  };
}

export function recommendApisFromRows(rows = [], requirement = {}, { trustedCatalog = false } = {}) {
  const candidates = rows.map((row) => evaluateApiCandidate(row, requirement, { trustedCatalog }));
  const rejected = candidates.filter((candidate) => candidate.rejected).sort((a, b) => b.provisional_score - a.provisional_score);
  const accepted = candidates.filter((candidate) => !candidate.rejected).sort((a, b) => b.provisional_score - a.provisional_score);
  const primary = accepted.filter((candidate) => candidate.recommendation_tier === 'primary');
  const requiredFacts = ['commercial_use', 'pricing', 'privacy', 'rate_limits', 'availability'];
  const fullyVerified = primary.filter((candidate) => requiredFacts.every((fact) => candidate.metadata[fact].status === 'verified' && candidate.metadata[fact].value !== 'unknown'));
  const decision = fullyVerified.length && requirement.approve_api_integration === true ? 'integrate_api' : 'local_library_or_internal_until_approved';
  return {
    version: API_INTELLIGENCE_VERSION,
    requirement,
    best_matches: accepted,
    rejected_candidates: rejected,
    decision,
    fallback_strategy: accepted.length ? ['compare at least two candidates', 'verify official terms and limits', 'keep a local/mock fallback'] : ['implement internally or use a local library'],
    provenance: { catalogue: API_SOURCE, authority: 'existing user-global api-intelligence skill', duplicate_catalogue_built: false },
    evidence_review: evaluateEvidence({ evidenceItems: candidates.flatMap((candidate) => candidate.evidence), requiredClaims: ['catalog capability match'] }),
  };
}

export async function recommendApis(requirement = {}, { provider } = {}) {
  const base = provider || await loadExistingApiIntelligence();
  if (!base.available && !base.searchCatalog) return { version: API_INTELLIGENCE_VERSION, decision: 'BLOCKED', blocker: 'existing API-INTELLIGENCE skill unavailable', script: base.script };
  const policy = requirement.policy || createExecutionPolicy();
  for (const effect of provider?.side_effects || []) requireApproval(effect, policy);
  const rows = base.searchCatalog ? base.searchCatalog(requirement.query || '', { limit: requirement.limit || 20 }, requirement.catalog_home) : await base.search(requirement);
  const result = recommendApisFromRows(rows, requirement, { trustedCatalog: Boolean(base.searchCatalog) });
  if (typeof base.runQualityGate === 'function') {
    try { result.quality_gate = base.runQualityGate({ requirements: requirement, home: requirement.catalog_home }); }
    catch (error) { result.quality_gate = { status: 'BLOCKED', error: error.message }; }
  }
  return result;
}

export function buildSyncPlan({ currentSourceCommit = null, latestSourceCommit = null } = {}) {
  return {
    mode: 'incremental',
    source: API_SOURCE,
    from_commit: currentSourceCommit,
    to_commit: latestSourceCommit,
    steps: ['fetch README and LICENSE', 'parse and normalize rows', 'upsert by canonical docs URL/name', 'record additions, changes, removals', 'preserve manually verified fields', 'emit provenance run record'],
    network: 'approval_required',
  };
}

function blockedDocumentationHostname(hostname) {
  const normalized = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (normalized === 'localhost' || normalized.endsWith('.localhost') || normalized.endsWith('.local')) return true;
  if (net.isIP(normalized) === 4) {
    const octets = normalized.split('.').map(Number);
    return octets[0] === 0 || octets[0] === 10 || octets[0] === 127 ||
      (octets[0] === 169 && octets[1] === 254) ||
      (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31) ||
      (octets[0] === 192 && octets[1] === 168);
  }
  if (net.isIP(normalized) === 6) {
    return normalized === '::' || normalized === '::1' ||
      /^(?:fc|fd)[0-9a-f]{2}:/.test(normalized) ||
      /^fe[89ab][0-9a-f]:/.test(normalized) ||
      /^::ffff:/.test(normalized);
  }
  return false;
}

export function generateIntegrationStub(candidate, { language = 'javascript' } = {}) {
  if (!candidate?.docs_url) throw new TypeError('candidate must include docs_url');
  const url = new URL(candidate.docs_url);
  if (url.protocol !== 'https:') throw new TypeError('integration stubs require an HTTPS documentation URL');
  if (url.username || url.password) throw new TypeError('documentation URL must not contain embedded credentials');
  if (blockedDocumentationHostname(url.hostname)) throw new TypeError('private, link-local, or loopback documentation URL is not allowed');
  const safeUrl = JSON.stringify(candidate.docs_url);
  if (language !== 'javascript') throw new TypeError('only javascript stub generation is supported');
  return `// Generated offline; review auth, privacy, pricing, limits, and terms before use.\nexport async function callApi(fetchImpl) {\n  if (typeof fetchImpl !== 'function') throw new TypeError('inject a mock or approved fetch implementation');\n  const response = await fetchImpl(${safeUrl}, { method: 'GET', redirect: 'error', signal: AbortSignal.timeout(8000), headers: { accept: 'application/json' } });\n  if (!response.ok) throw new Error(\`provider returned HTTP \${response.status}\`);\n  return { status: response.status, data: await response.json() };\n}\n`;
}

export function contractTestPlan(candidate) {
  return {
    candidate: candidate?.name || null,
    tests: ['does not send credentials by default', 'enforces timeout and bounded retries', 'redacts secrets from errors', 'handles 401/403/429/5xx', 'does not claim operational availability from docs-only evidence'],
    live_calls: 'disabled_by_default',
  };
}

export function assessMcpCompatibility(candidate = {}) {
  const hasDocs = Boolean(candidate.docs_url);
  const hasOpenApi = Boolean(candidate.openapi_url || candidate.openapi);
  return { status: hasOpenApi ? 'candidate' : 'unknown', reasons: [hasDocs ? 'official docs are present' : 'official docs are missing', hasOpenApi ? 'OpenAPI reference supplied' : 'OpenAPI specification not supplied'], mcp: hasOpenApi ? 'adapter may be generated after review' : 'manual adapter assessment required' };
}

export function inspectExternalText(text) {
  return detectEmbeddedInstructions(text);
}
