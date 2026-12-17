import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { atomicWriteJson, ensureDir, safeReadJson, withFileLock } from './paths.mjs';

const MAX_ENTRIES_PER_BUCKET = 2500;
const BUCKET_COUNT = 16;

export function makeCacheKey({ provider, recipe, sourceLanguage, targetLanguage, text }) {
  return crypto
    .createHash('sha256')
    .update(JSON.stringify([provider, recipe, sourceLanguage, targetLanguage, text]))
    .digest('hex');
}

function bucketPath(dataDir, key) {
  const bucket = key.slice(0, 1); // 0-f -> 16 bounded buckets
  return path.join(dataDir, 'cache', `bucket_${bucket}.json`);
}

// Fast in-process read-through cache validated by mtime
const memBuckets = new Map();

function readBucket(filePath) {
  try {
    if (!fs.existsSync(filePath)) return {};
    const st = fs.statSync(filePath);
    const hit = memBuckets.get(filePath);
    if (hit && hit.mtimeMs === st.mtimeMs && hit.size === st.size) {
      return hit.data;
    }
    const data = safeReadJson(filePath, {});
    const valid = data && typeof data === 'object' && !Array.isArray(data) ? data : {};
    memBuckets.set(filePath, { mtimeMs: st.mtimeMs, size: st.size, data: valid });
    return valid;
  } catch {
    return {};
  }
}

export function getCachedTranslation(dataDir, key) {
  const fp = bucketPath(dataDir, key);
  const bucket = readBucket(fp);
  const entry = bucket[key];
  if (!entry || typeof entry.text !== 'string') return null;
  return entry;
}

export function setCachedTranslation(dataDir, key, value) {
  const fp = bucketPath(dataDir, key);
  const lockDir = path.join(dataDir, 'cache', `.lock_${key.slice(0, 1)}`);
  ensureDir(path.dirname(fp));

  withFileLock(lockDir, () => {
    const bucket = { ...(safeReadJson(fp, {}) || {}) };
    bucket[key] = {
      text: String(value.text ?? ''),
      provider: String(value.provider ?? ''),
      model: String(value.model ?? ''),
      targetLanguage: String(value.targetLanguage ?? ''),
      ts: Date.now(),
    };

    const keys = Object.keys(bucket);
    if (keys.length > MAX_ENTRIES_PER_BUCKET) {
      keys.sort((a, b) => (Number(bucket[b]?.ts) || 0) - (Number(bucket[a]?.ts) || 0));
      const trimmed = {};
      for (const k of keys.slice(0, MAX_ENTRIES_PER_BUCKET)) {
        trimmed[k] = bucket[k];
      }
      atomicWriteJson(fp, trimmed, 0o600);
      memBuckets.delete(fp);
      return;
    }

    atomicWriteJson(fp, bucket, 0o600);
    memBuckets.delete(fp);
  });
}

export function clearTranslationCache(dataDir) {
  const dir = path.join(dataDir, 'cache');
  memBuckets.clear();
  if (!fs.existsSync(dir)) return 0;
  let removed = 0;
  for (const name of fs.readdirSync(dir)) {
    if (!name.startsWith('bucket_') || !name.endsWith('.json')) continue;
    try {
      fs.unlinkSync(path.join(dir, name));
      removed += 1;
    } catch {}
  }
  return removed;
}

export function getCacheStats(dataDir) {
  const dir = path.join(dataDir, 'cache');
  if (!fs.existsSync(dir)) return { entries: 0, bytes: 0, buckets: BUCKET_COUNT };
  let entries = 0;
  let bytes = 0;
  for (const name of fs.readdirSync(dir)) {
    if (!name.startsWith('bucket_') || !name.endsWith('.json')) continue;
    const fp = path.join(dir, name);
    try {
      bytes += fs.statSync(fp).size;
      const b = readBucket(fp);
      entries += Object.keys(b).length;
    } catch {}
  }
  return { entries, bytes, buckets: BUCKET_COUNT };
}
