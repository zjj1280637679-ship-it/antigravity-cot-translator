import fs from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';

export const PLUGIN_ID = 'cot-translator';
export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Walk up from ANTIGRAVITY_EXECUTABLE_DATA_DIR or PLUGIN_DATA to find the active
 * ~/.gemini/<app> root (e.g. ~/.gemini/antigravity).
 */
export function resolveAppDataDirs() {
  const out = [];
  const execData = process.env.ANTIGRAVITY_EXECUTABLE_DATA_DIR || '';
  if (execData) {
    for (let d = path.resolve(execData); d !== path.dirname(d); d = path.dirname(d)) {
      if (path.basename(d) === 'sidecar_data') {
        out.push(path.dirname(d));
        break;
      }
    }
  }
  const pluginData = process.env.PLUGIN_DATA || '';
  if (pluginData) {
    for (let d = path.resolve(pluginData); d !== path.dirname(d); d = path.dirname(d)) {
      if (path.basename(d) === 'plugin_data') {
        out.push(path.dirname(d));
        break;
      }
    }
  }
  const root = path.join(homedir(), '.gemini');
  out.push(
    path.join(root, 'antigravity'),
    path.join(root, 'antigravity-ide'),
    path.join(root, 'antigravity-cli'),
  );
  return [...new Set(out)];
}

/**
 * Deterministic shared data directory used by BOTH lifecycle hooks and the sidecar.
 */
export function resolvePluginDataDir(pluginRoot = '') {
  if (process.env.COT_TRANSLATOR_DATA_DIR) {
    return path.resolve(process.env.COT_TRANSLATOR_DATA_DIR);
  }
  if (process.env.PLUGIN_DATA) {
    return path.resolve(process.env.PLUGIN_DATA);
  }
  const execData = process.env.ANTIGRAVITY_EXECUTABLE_DATA_DIR || '';
  if (execData) {
    for (let d = path.resolve(execData); d !== path.dirname(d); d = path.dirname(d)) {
      if (path.basename(d) === 'sidecar_data') {
        return path.join(path.dirname(d), 'plugin_data', PLUGIN_ID);
      }
    }
  }
  const candidates = [
    path.join(homedir(), '.gemini', 'antigravity', 'plugin_data', PLUGIN_ID),
    path.join(homedir(), '.gemini', 'antigravity-ide', 'plugin_data', PLUGIN_ID),
    pluginRoot ? path.join(pluginRoot, '.data') : null,
  ].filter(Boolean);
  for (const dir of candidates) {
    if (fs.existsSync(dir)) return dir;
  }
  return candidates[0];
}

export function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

/**
 * Atomic JSON writer with Windows EPERM/EBUSY rename retry fallback.
 */
export function atomicWriteJson(filePath, data, mode = 0o600) {
  ensureDir(path.dirname(filePath));
  const tmp = `${filePath}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 7)}.tmp`;
  const payload = JSON.stringify(data, null, 2);
  fs.writeFileSync(tmp, payload, { encoding: 'utf8', mode });
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      fs.renameSync(tmp, filePath);
      return;
    } catch {
      const waitUntil = Date.now() + 8 * (attempt + 1);
      while (Date.now() < waitUntil) {
        // short spin for transient Windows file handle lock
      }
    }
  }
  try {
    fs.writeFileSync(filePath, payload, { encoding: 'utf8', mode });
  } finally {
    try { fs.unlinkSync(tmp); } catch {}
  }
}

export function atomicWriteText(filePath, text, mode = 0o644) {
  ensureDir(path.dirname(filePath));
  const tmp = `${filePath}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 7)}.tmp`;
  fs.writeFileSync(tmp, text, { encoding: 'utf8', mode });
  try {
    fs.renameSync(tmp, filePath);
  } catch {
    fs.writeFileSync(filePath, text, { encoding: 'utf8', mode });
    try { fs.unlinkSync(tmp); } catch {}
  }
}

export function safeReadJson(filePath, fallback = null) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

/**
 * Lightweight cross-process directory lock with stale lock eviction.
 */
export function withFileLock(lockDir, fn) {
  ensureDir(path.dirname(lockDir));
  const deadline = Date.now() + 350;
  let acquired = false;
  while (Date.now() < deadline) {
    try {
      fs.mkdirSync(lockDir);
      acquired = true;
      break;
    } catch (err) {
      if (err && err.code === 'EEXIST') {
        try {
          const st = fs.statSync(lockDir);
          if (Date.now() - st.mtimeMs > 4000) {
            fs.rmdirSync(lockDir);
            continue;
          }
        } catch {}
        const waitUntil = Date.now() + 5;
        while (Date.now() < waitUntil) {}
      } else {
        break;
      }
    }
  }
  try {
    return fn(acquired);
  } finally {
    if (acquired) {
      try { fs.rmdirSync(lockDir); } catch {}
    }
  }
}
