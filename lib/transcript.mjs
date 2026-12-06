import fs from 'node:fs';
import path from 'node:path';
import { atomicWriteJson, resolveAppDataDirs, safeReadJson, UUID_RE, withFileLock } from './paths.mjs';

const MAX_ACTIVE_CONVS = 30;
const MAX_RETAINED_STEPS = 200;

/**
 * Prefer untruncated transcript_full.jsonl when available beside transcript.jsonl.
 */
export function preferFullTranscriptPath(transcriptPath) {
  if (!transcriptPath || typeof transcriptPath !== 'string') return '';
  const dir = path.dirname(transcriptPath);
  const base = path.basename(transcriptPath);
  if (base === 'transcript.jsonl') {
    const full = path.join(dir, 'transcript_full.jsonl');
    if (fs.existsSync(full)) return full;
  }
  return fs.existsSync(transcriptPath) ? transcriptPath : '';
}

export function resolveTranscriptForConv(convId, knownTranscriptPath = '') {
  if (knownTranscriptPath) {
    const p = preferFullTranscriptPath(knownTranscriptPath);
    if (p) return p;
  }
  if (!convId || !UUID_RE.test(convId)) return '';
  for (const appData of resolveAppDataDirs()) {
    const logsDir = path.join(appData, 'brain', convId, '.system_generated', 'logs');
    const full = path.join(logsDir, 'transcript_full.jsonl');
    if (fs.existsSync(full)) return full;
    const compact = path.join(logsDir, 'transcript.jsonl');
    if (fs.existsSync(compact)) return compact;
  }
  return '';
}

/**
 * Read active conversation state tracked by hooks (<dataDir>/active_state.json).
 */
export function readActiveState(dataDir) {
  const fp = path.join(dataDir, 'active_state.json');
  const raw = safeReadJson(fp, {});
  return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
}

export function updateActiveState(dataDir, convId, patch) {
  if (!convId) return;
  const fp = path.join(dataDir, 'active_state.json');
  const lockDir = path.join(dataDir, '.active_state.lock');
  withFileLock(lockDir, () => {
    const map = readActiveState(dataDir);
    const prev = map[convId] && typeof map[convId] === 'object' ? map[convId] : {};
    map[convId] = {
      ...prev,
      ...patch,
      conversationId: convId,
      updatedAt: Date.now(),
    };
    const entries = Object.entries(map);
    if (entries.length > MAX_ACTIVE_CONVS) {
      entries.sort((a, b) => (Number(b[1]?.updatedAt) || 0) - (Number(a[1]?.updatedAt) || 0));
      atomicWriteJson(fp, Object.fromEntries(entries.slice(0, MAX_ACTIVE_CONVS)), 0o600);
      return;
    }
    atomicWriteJson(fp, map, 0o600);
  });
}

/**
 * Discover recent conversations from active_state.json + brain directories.
 */
export function listRecentConversations(dataDir, limit = 15) {
  const byId = new Map();
  const state = readActiveState(dataDir);

  for (const [cid, rec] of Object.entries(state)) {
    if (!UUID_RE.test(cid)) continue;
    const tp = resolveTranscriptForConv(cid, rec?.transcriptPath || '');
    if (!tp) continue;
    let mtimeMs = Number(rec?.updatedAt) || 0;
    try { mtimeMs = Math.max(mtimeMs, fs.statSync(tp).mtimeMs); } catch {}
    byId.set(cid, {
      conversationId: cid,
      transcriptPath: tp,
      updatedAt: mtimeMs,
      status: rec?.status || 'idle',
      lastUserInput: String(rec?.lastUserInput || '').slice(0, 80),
      modelName: String(rec?.modelName || ''),
    });
  }

  for (const appData of resolveAppDataDirs()) {
    const brainDir = path.join(appData, 'brain');
    if (!fs.existsSync(brainDir)) continue;
    let dirs = [];
    try { dirs = fs.readdirSync(brainDir, { withFileTypes: true }); } catch { continue; }
    for (const ent of dirs) {
      if (!ent.isDirectory() || !UUID_RE.test(ent.name)) continue;
      if (byId.has(ent.name)) continue;
      const logsDir = path.join(brainDir, ent.name, '.system_generated', 'logs');
      const full = path.join(logsDir, 'transcript_full.jsonl');
      const compact = path.join(logsDir, 'transcript.jsonl');
      const tp = fs.existsSync(full) ? full : (fs.existsSync(compact) ? compact : '');
      if (!tp) continue;
      try {
        const st = fs.statSync(tp);
        if (st.size === 0) continue;
        byId.set(ent.name, {
          conversationId: ent.name,
          transcriptPath: tp,
          updatedAt: st.mtimeMs,
          status: 'idle',
          lastUserInput: '',
          modelName: '',
        });
      } catch {}
    }
  }

  const list = [...byId.values()];
  list.sort((a, b) => b.updatedAt - a.updatedAt);
  return list.slice(0, limit);
}

// Per-file mtime+size cache for parsed transcript thinking steps
const parseCache = new Map();

function summarizeUserInput(raw) {
  const s = String(raw || '')
    .replace(/<ADDITIONAL_METADATA>[\s\S]*?<\/ADDITIONAL_METADATA>/gi, '')
    .replace(/<USER_SETTINGS_CHANGE>[\s\S]*?<\/USER_SETTINGS_CHANGE>/gi, '')
    .replace(/<USER_REQUEST>\s*/gi, '')
    .replace(/\s*<\/USER_REQUEST>/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  return s.length > 90 ? `${s.slice(0, 89)}…` : s;
}

/**
 * Parse a transcript JSONL file and extract every PLANNER_RESPONSE with non-empty thinking,
 * grouped by user turn index, plus metadata about the latest turn.
 */
export function readThinkingSteps(transcriptPath) {
  const resolved = preferFullTranscriptPath(transcriptPath);
  if (!resolved) {
    return { transcriptPath: '', steps: [], latestUserInput: '', latestTurnIndex: 0, totalLines: 0 };
  }

  try {
    const st = fs.statSync(resolved);
    const hit = parseCache.get(resolved);
    if (hit && hit.mtimeMs === st.mtimeMs && hit.size === st.size) {
      return hit.result;
    }

    const raw = fs.readFileSync(resolved, 'utf8');
    const lines = raw.split('\n');
    const steps = [];
    let turnIndex = 0;
    let currentUserInput = '';
    let latestUserStepIdx = -1;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      let obj;
      try { obj = JSON.parse(line); } catch { continue; }
      if (!obj || typeof obj !== 'object') continue;

      if (obj.type === 'USER_INPUT') {
        turnIndex += 1;
        currentUserInput = summarizeUserInput(obj.content || '');
        if (typeof obj.step_index === 'number') latestUserStepIdx = obj.step_index;
        continue;
      }

      if (obj.type === 'PLANNER_RESPONSE') {
        const thinking = typeof obj.thinking === 'string' ? obj.thinking.trim() : '';
        if (!thinking) continue;
        const toolCalls = Array.isArray(obj.tool_calls) ? obj.tool_calls : [];
        steps.push({
          stepIdx: typeof obj.step_index === 'number' ? obj.step_index : i,
          turnIndex,
          userPromptPreview: currentUserInput,
          createdAt: obj.created_at || '',
          model: String(obj.model || ''),
          status: String(obj.status || 'DONE'),
          thinking,
          hasToolCalls: toolCalls.length > 0,
          toolNames: toolCalls.map((tc) => String(tc?.name || '')).filter(Boolean).slice(0, 6),
          hasFinalResponse: typeof obj.response === 'string' && obj.response.trim().length > 0,
        });
      }
    }

    const trimmed = steps.length > MAX_RETAINED_STEPS ? steps.slice(-MAX_RETAINED_STEPS) : steps;
    const result = {
      transcriptPath: resolved,
      steps: trimmed,
      latestUserInput: currentUserInput,
      latestUserStepIdx,
      latestTurnIndex: turnIndex,
      totalLines: lines.length,
    };

    parseCache.set(resolved, { mtimeMs: st.mtimeMs, size: st.size, result });
    if (parseCache.size > 16) {
      const oldest = parseCache.keys().next().value;
      parseCache.delete(oldest);
    }
    return result;
  } catch {
    return { transcriptPath: resolved, steps: [], latestUserInput: '', latestTurnIndex: 0, totalLines: 0 };
  }
}
