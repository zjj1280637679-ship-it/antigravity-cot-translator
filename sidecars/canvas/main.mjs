import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SidecarApp, Response } from 'sidecar_sdk';
import { clearTranslationCache, getCacheStats } from '../../lib/cache.mjs';
import { resolveExportPath, writeMarkdownArchive } from '../../lib/exporter.mjs';
import {
  SOURCE_LANGUAGE_PRESETS,
  TARGET_LANGUAGE_PRESETS,
  UI_LANGUAGE_OPTIONS,
} from '../../lib/i18n.mjs';
import { resolvePluginDataDir, UUID_RE } from '../../lib/paths.mjs';
import {
  BILINGUAL_LAYOUTS,
  createDefaultSettings,
  DEFAULT_LLM_SYSTEM_PROMPT,
  FONT_SCALES,
  loadSettings,
  PROVIDER_IDS,
  sanitizeSettingsForUi,
  saveSettings,
  THEMES,
  TRANSLATION_STYLES,
} from '../../lib/settings.mjs';
import {
  clearConversationWatermark,
  clearTrackedHistory,
  countExportedArchives,
  getConversationWatermark,
  listRecentConversations,
  readActiveState,
  readThinkingSteps,
  resolveTranscriptForConv,
  setConversationWatermark,
} from '../../lib/transcript.mjs';
import {
  getProviderReadiness,
  lookupCachedReasoning,
  PROVIDER_META,
  testProviderConnectivity,
  translateReasoning,
} from '../../lib/translator.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT = path.resolve(__dirname, '..', '..');
const DATA_DIR = resolvePluginDataDir(PLUGIN_ROOT);
const NO_CACHE = { 'Cache-Control': 'no-store' };

const STATIC = {
  '/styles.css': ['styles.css', 'text/css; charset=utf-8'],
  '/i18n-ui.js': ['i18n-ui.js', 'application/javascript; charset=utf-8'],
  '/app.js': ['app.js', 'application/javascript; charset=utf-8'],
};

const CATALOG = {
  uiLanguages: UI_LANGUAGE_OPTIONS,
  targetLanguages: TARGET_LANGUAGE_PRESETS,
  sourceLanguages: SOURCE_LANGUAGE_PRESETS,
  themes: THEMES,
  bilingualLayouts: BILINGUAL_LAYOUTS,
  fontScales: FONT_SCALES,
  translationStyles: TRANSLATION_STYLES,
};

const MAX_CONCURRENCY = 2;
const AUTO_QUEUE_WINDOW = 24;

let settingsRev = 1;
const pendingQueue = [];
const queuedKeys = new Set();
const inFlight = new Map(); // jobKey -> { startedAt, progress, provider }
const failedJobs = new Map(); // jobKey -> { error, at, provider }
let activeWorkers = 0;

let latestTestJob = null;

function jsonRes(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    contentType: 'application/json; charset=utf-8',
    headers: NO_CACHE,
  });
}

function makeJobKey(convId, stepIdx, slot, rev, forcedProvider = '') {
  return `${convId}:${stepIdx}:${slot}:${rev}:${forcedProvider}`;
}

function maybeSyncMarkdownExport(convId, transcriptPath, settings) {
  if (!settings?.paths?.markdownExport?.enabled || !convId || !transcriptPath) return;
  try {
    const wm = getConversationWatermark(DATA_DIR, convId);
  const maxSteps = Number(settings?.paths?.sidebar?.maxRetainedSteps) || 0;
  const parsed = readThinkingSteps(transcriptPath, { maxSteps, afterStepIdx: wm ? wm.afterStepIdx : -1 });
    const records = parsed.steps.map((s) => {
      const hit = lookupCachedReasoning(DATA_DIR, s.thinking, settings);
      return {
        stepIdx: s.stepIdx,
        turnIndex: s.turnIndex,
        userPromptPreview: s.userPromptPreview,
        model: s.model,
        original: s.thinking,
        translated: hit.hit ? hit.text : '',
        provider: hit.hit ? hit.provider : '',
      };
    });
    writeMarkdownArchive(DATA_DIR, convId, records, settings);
  } catch {}
}

function enqueueJob(job, priority = false) {
  if (inFlight.has(job.key) || queuedKeys.has(job.key)) return false;
  queuedKeys.add(job.key);
  if (priority) pendingQueue.unshift(job);
  else pendingQueue.push(job);
  pumpQueue();
  return true;
}

function pumpQueue() {
  while (activeWorkers < MAX_CONCURRENCY && pendingQueue.length > 0) {
    const job = pendingQueue.shift();
    if (!job) break;
    queuedKeys.delete(job.key);
    if (job.rev !== settingsRev && !job.manual) continue;

    activeWorkers += 1;
    failedJobs.delete(job.key);
    inFlight.set(job.key, {
      startedAt: Date.now(),
      provider: job.forcedProvider || job.settings.provider.primary,
      progress: null,
    });

    translateReasoning(DATA_DIR, job.text, job.settings, {
      forcedProvider: job.forcedProvider || null,
      bypassCache: Boolean(job.bypassCache),
      force: Boolean(job.force),
      onProgress: (prog) => {
        const cur = inFlight.get(job.key);
        if (cur) {
          cur.provider = prog.provider;
          cur.progress = prog;
        }
      },
    })
      .then(() => {
        failedJobs.delete(job.key);
        if (job.slot === 'primary') {
          maybeSyncMarkdownExport(job.convId, job.transcriptPath, loadSettings(DATA_DIR));
        }
      })
      .catch((err) => {
        failedJobs.set(job.key, {
          error: err?.message || String(err),
          at: Date.now(),
          provider: job.forcedProvider || job.settings.provider.primary,
        });
      })
      .finally(() => {
        inFlight.delete(job.key);
        activeWorkers -= 1;
        pumpQueue();
      });
  }
}

function buildSlotView(convId, step, slot, settings, forcedProvider, autoEnqueue, transcriptPath) {
  const key = makeJobKey(convId, step.stepIdx, slot, settingsRev, forcedProvider || '');
  const hit = lookupCachedReasoning(DATA_DIR, step.thinking, settings, forcedProvider || null);

  if (hit.hit) {
    return {
      status: hit.skipped ? 'skipped' : 'ready',
      text: hit.text,
      provider: hit.provider,
      providerLabel: PROVIDER_META[hit.provider]?.label || hit.provider,
      model: hit.model || '',
      segments: hit.segments || [],
      skipReason: hit.skipReason || '',
      error: '',
    };
  }

  const running = inFlight.get(key);
  if (running) {
    return {
      status: 'translating',
      text: running.progress?.partialText || '',
      provider: running.provider,
      providerLabel: PROVIDER_META[running.provider]?.label || running.provider,
      model: '',
      segments: [],
      progress: running.progress
        ? { done: running.progress.doneFragments, total: running.progress.totalFragments }
        : null,
      error: '',
    };
  }

  if (queuedKeys.has(key)) {
    return {
      status: 'pending',
      text: '',
      provider: forcedProvider || settings.provider.primary,
      providerLabel: PROVIDER_META[forcedProvider || settings.provider.primary]?.label || '',
      model: '',
      segments: [],
      error: '',
    };
  }

  const failed = failedJobs.get(key);
  if (failed) {
    return {
      status: 'error',
      text: '',
      provider: failed.provider,
      providerLabel: PROVIDER_META[failed.provider]?.label || failed.provider,
      model: '',
      segments: [],
      error: failed.error,
    };
  }

  if (autoEnqueue) {
    enqueueJob({
      key,
      convId,
      stepIdx: step.stepIdx,
      slot,
      rev: settingsRev,
      text: step.thinking,
      settings,
      forcedProvider: forcedProvider || null,
      transcriptPath,
      manual: false,
    });
    return {
      status: 'pending',
      text: '',
      provider: forcedProvider || settings.provider.primary,
      providerLabel: PROVIDER_META[forcedProvider || settings.provider.primary]?.label || '',
      model: '',
      segments: [],
      error: '',
    };
  }

  return {
    status: 'idle',
    text: '',
    provider: forcedProvider || settings.provider.primary,
    providerLabel: PROVIDER_META[forcedProvider || settings.provider.primary]?.label || '',
    model: '',
    segments: [],
    error: '',
  };
}

function resolveTargetConversation(data, settings, app) {
  const recent = listRecentConversations(DATA_DIR, 20);
  const pinned = data?.pinned === '1' || data?.pinned === 'true';
  const requested = typeof data?.conversationId === 'string' && UUID_RE.test(data.conversationId)
    ? data.conversationId
    : '';
  const hostConv = typeof app?.config?.conversationId === 'string' && UUID_RE.test(app.config.conversationId)
    ? app.config.conversationId
    : '';

  let convId = '';
  if (pinned && requested) {
    convId = requested;
  } else if (requested) {
    convId = requested;
  } else if (hostConv) {
    convId = hostConv;
  } else if (recent.length > 0) {
    convId = recent[0].conversationId;
  }

  // If followLatest is enabled and the host didn't give us a valid transcript yet, fall back to latest active
  const activeMap = readActiveState(DATA_DIR);
  const knownTp = convId ? (activeMap[convId]?.transcriptPath || '') : '';
  let transcriptPath = convId ? resolveTranscriptForConv(convId, knownTp) : '';

  if (!transcriptPath && !pinned && settings.paths.sidebar.followLatest && recent.length > 0) {
    convId = recent[0].conversationId;
    transcriptPath = recent[0].transcriptPath;
  }

  return {
    convId,
    transcriptPath,
    recent,
    agentStatus: convId ? (activeMap[convId]?.status || 'idle') : 'idle',
  };
}

function handleGetState(data, app) {
  const settings = loadSettings(DATA_DIR);
  const { convId, transcriptPath, recent, agentStatus } = resolveTargetConversation(data, settings, app);
  const wm = convId ? getConversationWatermark(DATA_DIR, convId) : null;
  const maxSteps = Number(settings?.paths?.sidebar?.maxRetainedSteps) || 0;
  const parsed = transcriptPath
    ? readThinkingSteps(transcriptPath, { maxSteps, afterStepIdx: wm ? wm.afterStepIdx : -1 })
    : {
        steps: [],
        totalStepsInTranscript: 0,
        latestStepIdx: -1,
        hiddenByClearCount: 0,
        trimmedByLimitCount: 0,
        latestUserInput: '',
        latestTurnIndex: 0,
      };

  const sidebarOn = settings.paths.sidebar.enabled;
  const autoTranslate = sidebarOn && settings.paths.sidebar.autoTranslate;
  const isDual = settings.provider.mode === 'dual_compare';
  const primaryForced = isDual ? settings.provider.primary : null;
  const secondaryForced = isDual && settings.provider.secondary !== settings.provider.primary
    ? settings.provider.secondary
    : null;

  const totalSteps = parsed.steps.length;
  const stepsOut = [];

  // Process newest steps first for auto-enqueue priority, then preserve chronological order in output
  const autoEligibleIdx = new Set();
  if (autoTranslate) {
    const start = Math.max(0, totalSteps - AUTO_QUEUE_WINDOW);
    for (let i = totalSteps - 1; i >= start; i--) {
      autoEligibleIdx.add(i);
    }
  }

  // Enqueue newest first
  const slotResults = new Array(totalSteps);
  for (let i = totalSteps - 1; i >= 0; i--) {
    const step = parsed.steps[i];
    const shouldAuto = autoEligibleIdx.has(i);
    const primary = buildSlotView(convId, step, 'primary', settings, primaryForced, shouldAuto, transcriptPath);
    const secondary = secondaryForced
      ? buildSlotView(convId, step, 'secondary', settings, secondaryForced, shouldAuto, transcriptPath)
      : null;
    slotResults[i] = { primary, secondary };
  }

  for (let i = 0; i < totalSteps; i++) {
    const step = parsed.steps[i];
    stepsOut.push({
      stepIdx: step.stepIdx,
      turnIndex: step.turnIndex,
      userPromptPreview: step.userPromptPreview,
      createdAt: step.createdAt,
      model: step.model,
      hasToolCalls: step.hasToolCalls,
      toolNames: step.toolNames,
      original: step.thinking,
      primary: slotResults[i].primary,
      secondary: slotResults[i].secondary,
    });
  }

  return jsonRes({
    conversationId: convId || null,
    transcriptFound: Boolean(transcriptPath),
    agentStatus,
    latestUserInput: parsed.latestUserInput || '',
    latestTurnIndex: parsed.latestTurnIndex || 0,
    conversations: recent.map((c) => ({
      conversationId: c.conversationId,
      updatedAt: c.updatedAt,
      status: c.status,
      lastUserInput: c.lastUserInput,
      modelName: c.modelName,
    })),
    settings: sanitizeSettingsForUi(settings),
    catalog: CATALOG,
    providerReadiness: getProviderReadiness(settings),
    providerMeta: PROVIDER_META,
    cacheStats: getCacheStats(DATA_DIR),
    historyInfo: {
      totalStepsInTranscript: parsed.totalStepsInTranscript || 0,
      hiddenByClearCount: parsed.hiddenByClearCount || 0,
      trimmedByLimitCount: parsed.trimmedByLimitCount || 0,
      maxRetainedSteps: maxSteps,
      clearedAt: wm?.clearedAt || 0,
      exportArchiveCount: countExportedArchives(DATA_DIR),
    },
    exportPath: convId ? resolveExportPath(DATA_DIR, convId, settings) : '',
    queueStats: {
      active: activeWorkers,
      queued: pendingQueue.length,
    },
    steps: stepsOut,
    testJob: latestTestJob,
  });
}

function handleGetSettings() {
  const settings = loadSettings(DATA_DIR);
  return jsonRes({
    settings: sanitizeSettingsForUi(settings),
    catalog: CATALOG,
    providerReadiness: getProviderReadiness(settings),
    providerMeta: PROVIDER_META,
    cacheStats: getCacheStats(DATA_DIR),
    exportArchiveCount: countExportedArchives(DATA_DIR),
    defaultPrompt: DEFAULT_LLM_SYSTEM_PROMPT,
    dataDir: DATA_DIR,
  });
}

function handlePostSettings(data) {
  try {
    const next = saveSettings(DATA_DIR, data || {});
    settingsRev += 1;
    failedJobs.clear();
    return jsonRes({
      ok: true,
      settings: sanitizeSettingsForUi(next),
      providerReadiness: getProviderReadiness(next),
      cacheStats: getCacheStats(DATA_DIR),
    });
  } catch (err) {
    return jsonRes({ ok: false, error: err?.message || '保存设置失败' }, 400);
  }
}

function handleResetSettings(data) {
  const clearApiKeys = Boolean(data?.clearApiKeys);
  const defaults = createDefaultSettings();
  if (clearApiKeys) {
    defaults.provider.deepseek.clearApiKey = true;
    defaults.provider.openaiCompat.clearApiKey = true;
  }
  const fresh = saveSettings(DATA_DIR, defaults);
  settingsRev += 1;
  failedJobs.clear();
  return jsonRes({
    ok: true,
    settings: sanitizeSettingsForUi(fresh),
    catalog: CATALOG,
    providerReadiness: getProviderReadiness(fresh),
    cacheStats: getCacheStats(DATA_DIR),
  });
}

function handleManualTranslate(data, app) {
  const settings = loadSettings(DATA_DIR);
  const { convId, transcriptPath } = resolveTargetConversation(data, settings, app);
  if (!convId || !transcriptPath) {
    return jsonRes({ ok: false, error: '当前没有可读取的会话日志' }, 404);
  }
  const wm = getConversationWatermark(DATA_DIR, convId);
  const maxSteps = Number(settings?.paths?.sidebar?.maxRetainedSteps) || 0;
  const parsed = readThinkingSteps(transcriptPath, { maxSteps, afterStepIdx: wm ? wm.afterStepIdx : -1 });
  const bypassCache = Boolean(data?.bypassCache);
  const force = data?.force !== false;
  const forcedProvider = PROVIDER_IDS.includes(data?.provider) ? data.provider : null;
  const slot = data?.slot === 'secondary' ? 'secondary' : 'primary';

  let queued = 0;
  if (data?.all) {
    for (let i = parsed.steps.length - 1; i >= 0; i--) {
      const step = parsed.steps[i];
      const key = makeJobKey(convId, step.stepIdx, slot, settingsRev, forcedProvider || '');
      failedJobs.delete(key);
      if (enqueueJob({
        key,
        convId,
        stepIdx: step.stepIdx,
        slot,
        rev: settingsRev,
        text: step.thinking,
        settings,
        forcedProvider,
        bypassCache,
        force,
        transcriptPath,
        manual: true,
      }, false)) {
        queued += 1;
      }
    }
    return jsonRes({ ok: true, queued });
  }

  const targetStepIdx = Number(data?.stepIdx);
  const step = parsed.steps.find((s) => s.stepIdx === targetStepIdx);
  if (!step) {
    return jsonRes({ ok: false, error: `未找到 Step ${targetStepIdx}` }, 404);
  }

  const isDual = settings.provider.mode === 'dual_compare';
  const effPrimary = forcedProvider || (isDual ? settings.provider.primary : null);
  const key = makeJobKey(convId, step.stepIdx, slot, settingsRev, effPrimary || '');
  failedJobs.delete(key);
  enqueueJob({
    key,
    convId,
    stepIdx: step.stepIdx,
    slot,
    rev: settingsRev,
    text: step.thinking,
    settings,
    forcedProvider: effPrimary,
    bypassCache,
    force,
    transcriptPath,
    manual: true,
  }, true);

  if (isDual && !forcedProvider && slot === 'primary' && settings.provider.secondary !== settings.provider.primary) {
    const secKey = makeJobKey(convId, step.stepIdx, 'secondary', settingsRev, settings.provider.secondary);
    failedJobs.delete(secKey);
    enqueueJob({
      key: secKey,
      convId,
      stepIdx: step.stepIdx,
      slot: 'secondary',
      rev: settingsRev,
      text: step.thinking,
      settings,
      forcedProvider: settings.provider.secondary,
      bypassCache,
      force,
      transcriptPath,
      manual: true,
    }, true);
  }

  return jsonRes({ ok: true, queued: 1 });
}

function handleTestProvider(data) {
  const settings = loadSettings(DATA_DIR);
  const providerId = PROVIDER_IDS.includes(data?.provider) ? data.provider : settings.provider.primary;
  const jobId = `test-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  latestTestJob = {
    jobId,
    provider: providerId,
    status: 'running',
    startedAt: Date.now(),
    latencyMs: null,
    sampleOutput: '',
    model: '',
    error: '',
  };

  testProviderConnectivity(providerId, settings)
    .then((res) => {
      if (latestTestJob?.jobId !== jobId) return;
      latestTestJob = {
        ...latestTestJob,
        status: 'ok',
        latencyMs: res.latencyMs,
        sampleOutput: res.sampleOutput,
        model: res.model,
        error: '',
      };
    })
    .catch((err) => {
      if (latestTestJob?.jobId !== jobId) return;
      latestTestJob = {
        ...latestTestJob,
        status: 'error',
        latencyMs: Date.now() - latestTestJob.startedAt,
        error: err?.message || String(err),
      };
    });

  return jsonRes({ ok: true, testJob: latestTestJob });
}

function handleClearCache() {
  const removed = clearTranslationCache(DATA_DIR);
  failedJobs.clear();
  settingsRev += 1;
  return jsonRes({ ok: true, removed, cacheStats: getCacheStats(DATA_DIR) });
}

function purgeQueuedForConv(convId) {
  for (let i = pendingQueue.length - 1; i >= 0; i--) {
    if (!convId || pendingQueue[i]?.convId === convId) {
      queuedKeys.delete(pendingQueue[i].key);
      pendingQueue.splice(i, 1);
    }
  }
  for (const k of [...failedJobs.keys()]) {
    if (!convId || k.startsWith(`${convId}:`)) {
      failedJobs.delete(k);
    }
  }
}

function handleClearHistory(data, app) {
  const settings = loadSettings(DATA_DIR);
  const scope = data?.scope === 'all' ? 'all' : 'current';
  const { convId, transcriptPath } = resolveTargetConversation(data, settings, app);

  let hiddenCount = 0;
  let clearedCache = 0;
  let trackedStats = { clearedActiveConvs: 0, removedExports: 0, clearedWatermarks: 0 };

  if (scope === 'all') {
    const clearCacheFlag = data?.clearCache !== false;
    const clearExportsFlag = data?.clearExports !== false;
    trackedStats = clearTrackedHistory(DATA_DIR, {
      clearActiveState: true,
      clearExports: clearExportsFlag,
      clearWatermarks: false,
    });
    if (clearCacheFlag) {
      clearedCache = clearTranslationCache(DATA_DIR);
    }
    purgeQueuedForConv('');
    settingsRev += 1;
  }

  if (convId && transcriptPath) {
    const full = readThinkingSteps(transcriptPath, { maxSteps: 0, afterStepIdx: -1 });
    if (full.latestStepIdx >= 0) {
      setConversationWatermark(DATA_DIR, convId, full.latestStepIdx);
      hiddenCount = full.totalStepsInTranscript;
    }
    if (scope === 'current') {
      purgeQueuedForConv(convId);
      if (data?.clearCache === true) {
        clearedCache = clearTranslationCache(DATA_DIR);
        settingsRev += 1;
      }
    }
  }

  return jsonRes({
    ok: true,
    scope,
    conversationId: convId || null,
    hiddenCount,
    clearedCache,
    ...trackedStats,
    cacheStats: getCacheStats(DATA_DIR),
    exportArchiveCount: countExportedArchives(DATA_DIR),
  });
}

function handleRestoreHistory(data, app) {
  const settings = loadSettings(DATA_DIR);
  const { convId } = resolveTargetConversation(data, settings, app);
  if (!convId) {
    return jsonRes({ ok: false, error: '当前没有可恢复的会话' }, 404);
  }
  const restored = clearConversationWatermark(DATA_DIR, convId);
  return jsonRes({ ok: true, conversationId: convId, restored });
}

function handleManualExport(data, app) {
  const settings = loadSettings(DATA_DIR);
  const { convId, transcriptPath } = resolveTargetConversation(data, settings, app);
  if (!convId || !transcriptPath) {
    return jsonRes({ ok: false, error: '当前没有可导出的会话' }, 404);
  }
  const wm = getConversationWatermark(DATA_DIR, convId);
  const maxSteps = Number(settings?.paths?.sidebar?.maxRetainedSteps) || 0;
  const parsed = readThinkingSteps(transcriptPath, { maxSteps, afterStepIdx: wm ? wm.afterStepIdx : -1 });
  const records = parsed.steps.map((s) => {
    const hit = lookupCachedReasoning(DATA_DIR, s.thinking, settings);
    return {
      stepIdx: s.stepIdx,
      turnIndex: s.turnIndex,
      userPromptPreview: s.userPromptPreview,
      model: s.model,
      original: s.thinking,
      translated: hit.hit ? hit.text : '',
      provider: hit.hit ? hit.provider : '',
    };
  });
  const forcedSettings = {
    ...settings,
    paths: {
      ...settings.paths,
      markdownExport: { ...settings.paths.markdownExport, enabled: true },
    },
  };
  const outPath = writeMarkdownArchive(DATA_DIR, convId, records, forcedSettings);
  return jsonRes({ ok: true, path: outPath, count: records.length });
}

const app = new SidecarApp();

app.page('/', () => new Response(readFileSync(path.join(__dirname, 'index.html'), 'utf8'), {
  contentType: 'text/html; charset=utf-8',
  headers: NO_CACHE,
}));

for (const [route, [file, contentType]] of Object.entries(STATIC)) {
  app.api(
    route,
    () => new Response(readFileSync(path.join(__dirname, file), 'utf8'), { contentType, headers: NO_CACHE }),
    'GET',
  );
}

app.api('/api/state', (data) => handleGetState(data, app), 'GET');
app.api('/api/settings', () => handleGetSettings(), 'GET');
app.api('/api/settings', (data) => handlePostSettings(data), 'POST');
app.api('/api/settings/reset', (data) => handleResetSettings(data), 'POST');
app.api('/api/translate', (data) => handleManualTranslate(data, app), 'POST');
app.api('/api/test-provider', (data) => handleTestProvider(data), 'POST');
app.api('/api/cache/clear', () => handleClearCache(), 'POST');
app.api('/api/history/clear', (data) => handleClearHistory(data, app), 'POST');
app.api('/api/history/restore', (data) => handleRestoreHistory(data, app), 'POST');
app.api('/api/export', (data) => handleManualExport(data, app), 'POST');

console.log(`[cot-translator] data dir: ${DATA_DIR}`);
app.run();
