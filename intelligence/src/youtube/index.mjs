import { execFile } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { evidence, evaluateEvidence, detectEmbeddedInstructions } from '../core/evidence.mjs';
import { ApprovalRequiredError, requireApproval } from '../core/approval.mjs';

const spawnFileAsync = promisify(execFile);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const VENDOR = path.resolve(HERE, '../../vendor/youtube-agent-skill/skills');
const VENDOR_ROOT = path.resolve(HERE, '../../vendor/youtube-agent-skill');
const MAX_UTILITY_INPUT_BYTES = 10 * 1024 * 1024;
const ALLOWED_PYTHON_COMMANDS = new Set(['python', 'python3', 'python.exe', 'python3.exe']);

function isWithin(root, candidate) {
  return candidate === root || candidate.startsWith(`${root}${path.sep}`);
}

function resolveApprovedPython(command) {
  if (typeof command !== 'string' || !ALLOWED_PYTHON_COMMANDS.has(command.toLowerCase())) {
    throw new TypeError('utility interpreter must be a bare allowlisted Python command resolved from PATH');
  }

  const workspaceRoot = path.resolve(process.cwd());
  const candidates = [];
  for (const entry of (process.env.PATH || '').split(path.delimiter)) {
    const directory = path.resolve(entry || '.');
    candidates.push(path.join(directory, command));
    if (process.platform === 'win32' && !path.extname(command)) {
      for (const extension of (process.env.PATHEXT || '.EXE;.CMD;.BAT').split(';')) {
        candidates.push(path.join(directory, `${command}${extension.toLowerCase()}`));
      }
    }
  }

  for (const candidate of candidates) {
    try {
      const realPath = fs.realpathSync(candidate);
      if (!fs.statSync(realPath).isFile()) continue;
      const name = path.basename(realPath).toLowerCase();
      if (!/^python(?:3(?:\.\d+)?)?(?:\.exe)?$/.test(name)) continue;
      if (isWithin(workspaceRoot, realPath) || isWithin(VENDOR_ROOT, realPath)) continue;
      return realPath;
    } catch {
      // Continue searching PATH entries; a missing or inaccessible candidate is not usable.
    }
  }
  throw new Error('an approved Python interpreter was not found on PATH');
}

export const YOUTUBE_CAPABILITIES = Object.freeze([
  ['yt-audit', 'channel and packaging audit'],
  ['yt-chapters', 'transcript to validated chapters'],
  ['yt-comment', 'comment triage and reply drafting'],
  ['yt-edit', 'transcript to edit decision list'],
  ['yt-package', 'title and thumbnail pairing'],
  ['yt-plan', 'capacity-aware content calendar'],
  ['yt-retention', 'retention export analysis'],
  ['yt-script', 'script and hook scoring'],
  ['yt-seo', 'metadata and query planning'],
  ['yt-shorts', 'long-form to Shorts candidates'],
  ['yt-viral', 'within-channel outlier research'],
].map(([id, purpose]) => ({ id, purpose, publishes: false, evidence_gated: true })));

export const SUPPORTED_UTILITY_SCRIPTS = Object.freeze({
  hookscore: ['yt-script', 'hookscore.py'],
  title: ['yt-package', 'title.py'],
  deadair: ['yt-edit', 'deadair.py'],
  chapters: ['yt-chapters', 'chapters.py'],
  retention: ['yt-retention', 'retention.py'],
  swipe: ['yt-viral', 'swipe.py'],
});

export function listCapabilities() {
  return YOUTUBE_CAPABILITIES.map((capability) => ({ ...capability }));
}

export function createCreatorProfile(input = {}) {
  const profile = {
    id: input.id || 'creator-profile-draft',
    name: input.name || 'Unnamed creator',
    audience: input.audience || null,
    topics: Array.isArray(input.topics) ? [...new Set(input.topics.map(String))] : [],
    voice: input.voice || { status: 'unknown', source: null, notes: [] },
    constraints: Array.isArray(input.constraints) ? [...input.constraints] : [],
    analytics: input.analytics || { status: 'not_provided' },
    transcripts: input.transcripts || { status: 'not_provided' },
    source: input.source || 'user_input',
  };
  return {
    ...profile,
    evidence: [evidence({ claim: 'creator identity and preferences', source: profile.source, status: 'verified', confidence: 0.7 })],
    invented_personal_data: false,
  };
}

export function learnWithJeevanProfile() {
  return createCreatorProfile({
    id: 'learn-with-jeevan-template',
    name: 'Learn With Jeevan',
    source: 'https://github.com/Jeevan-0508/Learn-with-Jeevan',
    topics: ['AI and emerging technology', 'software development', 'GitHub demonstrations', 'risk management', 'AI governance', 'educational tutorials', 'LinkedIn technical content'],
    voice: { status: 'template_only', source: null, notes: ['Collect approved examples before inferring voice.'] },
    analytics: { status: 'not_provided' },
    transcripts: { status: 'not_provided' },
    constraints: ['Do not invent personal transcripts, audience analytics, or performance claims.'],
  });
}

export function buildContentBrief({ topic, audience, goal, sources = [], creator = createCreatorProfile() } = {}) {
  const sourceItems = sources.map((source) => evidence({
    claim: source.claim || `source for ${topic || 'topic'}`,
    source: source.url || source.source || 'user_input',
    sourceType: source.sourceType || 'user_input',
    status: source.status || 'unknown',
    confidence: source.confidence ?? 0.3,
    limitation: source.limitation,
  }));
  const untrustedInput = detectEmbeddedInstructions({ topic, audience, goal, sources });
  return {
    topic: topic || null,
    audience: audience || creator.audience,
    goal: goal || 'educate',
    creator_profile: creator.id,
    sources: sourceItems,
    untrusted_input: untrustedInput,
    evidence_review: evaluateEvidence({ evidenceItems: sourceItems, requiredClaims: topic ? [] : ['topic'], blocked: untrustedInput.suspicious }),
    approval: { publishing_required: true, status: 'not_requested' },
    output_types: ['script', 'hook_options', 'title_options', 'thumbnail_brief', 'metadata', 'calendar_slot'],
  };
}

export function publishingDecision({ approved = false } = {}) {
  if (approved !== true) return { allowed: false, status: 'approval_required', reason: 'external publishing is never automatic' };
  return { allowed: true, status: 'approved_for_manual_handoff', action: 'copy_or_upload_manually' };
}

export async function runLocalUtility(name, args = [], { python = process.env.PYTHON || 'python' } = {}) {
  const mapping = SUPPORTED_UTILITY_SCRIPTS[name];
  if (!mapping) throw new TypeError(`unsupported YouTube utility: ${name}`);
  if (!Array.isArray(args) || args.some((arg) => typeof arg !== 'string')) throw new TypeError('utility args must be strings');
  if (JSON.stringify(args).length > 20000) throw new RangeError('utility arguments are too large');
  const interpreter = resolveApprovedPython(python);
  const script = path.join(VENDOR, mapping[0], mapping[1]);
  const integrityPath = path.join(VENDOR_ROOT, 'INTEGRITY.json');
  if (!fs.existsSync(integrityPath)) throw new Error('vendored utility integrity manifest is missing');
  const integrity = JSON.parse(fs.readFileSync(integrityPath, 'utf8'));
  const relativeScript = path.relative(VENDOR_ROOT, script).split(path.sep).join('/');
  const actualHash = crypto.createHash('sha256').update(fs.readFileSync(script)).digest('hex');
  if (integrity[relativeScript] !== actualHash) throw new Error(`vendored utility integrity mismatch: ${relativeScript}`);
  const workspaceRoot = path.resolve(process.cwd());
  for (const arg of args) {
    if (!fs.existsSync(arg)) continue;
    const resolved = path.resolve(arg);
    const insideWorkspace = resolved === workspaceRoot || resolved.startsWith(`${workspaceRoot}${path.sep}`);
    const insideVendor = resolved.startsWith(`${VENDOR_ROOT}${path.sep}`);
    if (!insideWorkspace && !insideVendor) throw new Error('utility input must be inside the current workspace or reviewed vendor directory');
    if (fs.statSync(resolved).isFile() && fs.statSync(resolved).size > MAX_UTILITY_INPUT_BYTES) throw new RangeError('utility input exceeds the 10 MB safety limit');
  }
  const result = await spawnFileAsync(interpreter, [script, ...args], { windowsHide: true, maxBuffer: 1024 * 1024, timeout: 15000 });
  return { stdout: result.stdout, stderr: result.stderr, script, side_effects: [] };
}

export function assertNoPublishing() {
  try { requireApproval('publishing'); } catch (error) { if (error instanceof ApprovalRequiredError) return { allowed: false, error: error.message }; throw error; }
  return { allowed: true };
}
