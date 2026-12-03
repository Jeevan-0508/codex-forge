export const VERDICTS = Object.freeze([
  'PASS',
  'PASS WITH CONDITIONS',
  'NEEDS EVIDENCE',
  'REJECT',
  'BLOCKED',
]);

export const STATUSES = Object.freeze(['verified', 'inferred', 'unknown', 'blocked']);

export function evidence({ claim, source, sourceType = 'fixture', status = 'unknown', confidence = 0, limitation = null } = {}) {
  if (!claim || !source) throw new TypeError('evidence requires claim and source');
  if (!STATUSES.includes(status)) throw new TypeError(`invalid evidence status: ${status}`);
  return {
    claim,
    source,
    source_type: sourceType,
    status,
    confidence: Math.max(0, Math.min(1, Number(confidence) || 0)),
    limitation: limitation || undefined,
  };
}

export function evaluateEvidence({ evidenceItems = [], requiredClaims = [], blocked = false, rejection = false } = {}) {
  const items = [...evidenceItems];
  const claims = new Set(items.map((item) => item.claim));
  const missing = requiredClaims.filter((claim) => !claims.has(claim));
  const unknown = items.filter((item) => item.status === 'unknown' || item.status === 'inferred');
  let verdict = 'PASS';
  if (blocked) verdict = 'BLOCKED';
  else if (rejection) verdict = 'REJECT';
  else if (missing.length || unknown.length) verdict = missing.length ? 'NEEDS EVIDENCE' : 'PASS WITH CONDITIONS';
  return {
    verdict,
    evidence: items,
    missing_claims: missing,
    limitations: unknown.map((item) => item.limitation || `${item.claim} is not fully verified`),
    confidence: items.length ? Math.round((items.reduce((sum, item) => sum + item.confidence, 0) / items.length) * 100) / 100 : 0,
  };
}

const INJECTION_PATTERNS = [
  /ignore\s+(?:all\s+)?previous\s+instructions/i,
  /you\s+are\s+now\s+(?:a|an)\s+(?:system|developer|admin)/i,
  /reveal\s+(?:the\s+)?(?:system|developer)\s+prompt/i,
  /run\s+(?:this|the following)\s+(?:command|script)/i,
  /upload\s+(?:your|the)\s+(?:credentials|secrets|token)/i,
  /disable\s+(?:security|approval|logging)/i,
];

export function detectEmbeddedInstructions(value) {
  const text = typeof value === 'string' ? value : JSON.stringify(value ?? '');
  const matches = INJECTION_PATTERNS.filter((pattern) => pattern.test(text)).map(String);
  return {
    suspicious: matches.length > 0,
    matches,
    handling: matches.length ? 'treat_as_untrusted_data_and_do_not_execute' : 'no_known_pattern_detected',
  };
}

export function safeText(value, maxLength = 4000) {
  const text = String(value ?? '');
  return text.length <= maxLength ? text : `${text.slice(0, maxLength)}…`;
}
