import crypto from 'node:crypto';
import { getCachedTranslation, makeCacheKey, setCachedTranslation } from './cache.mjs';
import { isAlreadyInTargetLanguage, splitReasoningFragments } from './chunker.mjs';
import { describeTargetLanguage, normalizeProviderLangCode } from './i18n.mjs';

const MAX_RESPONSE_BYTES = 1024 * 1024;

export const PROVIDER_META = {
  bing: { id: 'bing', label: 'Bing (Edge 免密)', kind: 'anonymous' },
  google: { id: 'google', label: 'Google (免密)', kind: 'anonymous' },
  deepseek: { id: 'deepseek', label: 'DeepSeek API', kind: 'llm' },
  'openai-compat': { id: 'openai-compat', label: 'OpenAI 兼容接口', kind: 'llm' },
};

const STYLE_INSTRUCTIONS = {
  fluent: 'Style instruction: Translate into natural, idiomatic, fluent prose in the target language while staying faithful to the technical meaning.',
  concise: 'Style instruction: Be concise and direct, trimming repetitive filler while preserving every technical detail, reasoning step, and conclusion.',
};

export function buildLlmSystemPrompt(settings) {
  let prompt = String(settings.provider.customPrompt || '')
    .replace(/\{\{targetLanguage\}\}/g, describeTargetLanguage(settings.targetLanguage))
    .replace(/\{\{sourceLanguage\}\}/g, settings.sourceLanguage || 'auto');

  const style = settings.translationStyle || 'literal';
  if (style === 'fluent' || style === 'concise') {
    prompt += `\n\n${STYLE_INSTRUCTIONS[style]}`;
  }

  const glossary = String(settings.glossaryTerms || '').trim();
  if (glossary) {
    prompt += `\n\nPreserve these exact technical/domain terms untranslated: ${glossary}`;
  }

  return prompt;
}

export function resolveApiKeyFor(providerId, settings) {
  if (providerId === 'deepseek') {
    const cfg = settings.provider.deepseek;
    if (cfg.apiKey && cfg.apiKey.trim()) return cfg.apiKey.trim();
    if (cfg.apiKeyEnv && process.env[cfg.apiKeyEnv]) return String(process.env[cfg.apiKeyEnv]).trim();
    return '';
  }
  if (providerId === 'openai-compat') {
    const cfg = settings.provider.openaiCompat;
    if (cfg.apiKey && cfg.apiKey.trim()) return cfg.apiKey.trim();
    if (cfg.apiKeyEnv && process.env[cfg.apiKeyEnv]) return String(process.env[cfg.apiKeyEnv]).trim();
    return '';
  }
  return '';
}

export function getProviderReadiness(settings) {
  const dsKey = resolveApiKeyFor('deepseek', settings);
  const oaKey = resolveApiKeyFor('openai-compat', settings);
  const oaIsLocal = /^https?:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?/i.test(settings.provider.openaiCompat.baseUrl || '');

  return {
    bing: {
      id: 'bing',
      label: PROVIDER_META.bing.label,
      kind: 'anonymous',
      ready: true,
      detail: '无需 API Key',
    },
    google: {
      id: 'google',
      label: PROVIDER_META.google.label,
      kind: 'anonymous',
      ready: true,
      detail: '无需 API Key',
    },
    deepseek: {
      id: 'deepseek',
      label: PROVIDER_META.deepseek.label,
      kind: 'llm',
      ready: Boolean(dsKey),
      model: settings.provider.deepseek.model,
      detail: dsKey ? `已就绪 (${settings.provider.deepseek.model})` : `未配置 Key（可填 Key 或设置环境变量 ${settings.provider.deepseek.apiKeyEnv}）`,
    },
    'openai-compat': {
      id: 'openai-compat',
      label: settings.provider.openaiCompat.label || PROVIDER_META['openai-compat'].label,
      kind: 'llm',
      ready: Boolean(oaKey || oaIsLocal),
      model: settings.provider.openaiCompat.model,
      detail: oaKey || oaIsLocal
        ? `已就绪 (${settings.provider.openaiCompat.model})`
        : `未配置 Key（本地 Ollama/vLLM 无需 Key，云端需填 Key 或 ${settings.provider.openaiCompat.apiKeyEnv}）`,
    },
  };
}

export function recipeForProvider(providerId, settings) {
  if (providerId === 'bing') {
    return `bing-edge-v1:${crypto.createHash('sha1').update(settings.provider.bingEndpoint).digest('hex').slice(0, 12)}`;
  }
  if (providerId === 'google') {
    return `google-gtx-v1:${crypto.createHash('sha1').update(settings.provider.googleEndpoint).digest('hex').slice(0, 12)}`;
  }
  const promptHash = crypto.createHash('sha1').update(settings.provider.customPrompt || '').digest('hex').slice(0, 12);
  const style = settings.translationStyle || 'literal';
  const glossary = String(settings.glossaryTerms || '').trim();
  const extraSuffix = style !== 'literal' || glossary
    ? `:${crypto.createHash('sha1').update(JSON.stringify([style, glossary])).digest('hex').slice(0, 10)}`
    : '';
  if (providerId === 'deepseek') {
    const c = settings.provider.deepseek;
    return `deepseek-v1:${c.baseUrl}:${c.model}:${promptHash}${extraSuffix}`;
  }
  const c = settings.provider.openaiCompat;
  return `openai-compat-v1:${c.baseUrl}:${c.model}:${promptHash}${extraSuffix}`;
}

async function readBoundedText(response, maxBytes = MAX_RESPONSE_BYTES) {
  if (!response.body) throw new Error('Empty HTTP response body');
  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        throw new Error(`Response exceeds ${maxBytes} bytes`);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  return Buffer.concat(chunks).toString('utf8');
}

async function callBing(text, settings, signal) {
  const url = new URL(settings.provider.bingEndpoint);
  const src = normalizeProviderLangCode(settings.sourceLanguage || 'auto', 'bing', true);
  const tgt = normalizeProviderLangCode(settings.targetLanguage || 'zh-Hans', 'bing', false);
  if (src) url.searchParams.set('from', src);
  else url.searchParams.delete('from');
  url.searchParams.set('to', tgt);
  url.searchParams.set('isEnterpriseClient', 'false');

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify([text]),
    redirect: 'error',
    credentials: 'omit',
    signal,
  });
  if (!res.ok) {
    await res.body?.cancel();
    throw new Error(`Bing HTTP ${res.status}`);
  }
  const payload = JSON.parse(await readBoundedText(res));
  const out = payload?.[0]?.translations?.[0]?.text;
  if (typeof out !== 'string') throw new Error('Bing returned unexpected payload');
  return { text: out, model: 'edge-translate' };
}

async function callGoogle(text, settings, signal) {
  const url = new URL(settings.provider.googleEndpoint);
  const src = normalizeProviderLangCode(settings.sourceLanguage || 'auto', 'google', true);
  const tgt = normalizeProviderLangCode(settings.targetLanguage || 'zh-Hans', 'google', false);
  const form = new URLSearchParams({
    client: 'gtx',
    sl: src,
    tl: tgt,
    dt: 't',
    q: text,
  });
  for (const k of form.keys()) url.searchParams.delete(k);

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: form.toString(),
    redirect: 'error',
    credentials: 'omit',
    signal,
  });
  if (!res.ok) {
    await res.body?.cancel();
    throw new Error(`Google HTTP ${res.status}`);
  }
  const payload = JSON.parse(await readBoundedText(res));
  if (!Array.isArray(payload) || !Array.isArray(payload[0])) {
    throw new Error('Google returned unexpected payload');
  }
  const joined = payload[0]
    .map((seg) => (Array.isArray(seg) && typeof seg[0] === 'string' ? seg[0] : ''))
    .join('');
  if (!joined && text.trim()) throw new Error('Google returned empty translation');
  return { text: joined, model: 'google-gtx' };
}

async function callOpenAiStyle(providerId, text, settings, signal) {
  const cfg = providerId === 'deepseek' ? settings.provider.deepseek : settings.provider.openaiCompat;
  const apiKey = resolveApiKeyFor(providerId, settings);
  const isLocal = /^https?:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?/i.test(cfg.baseUrl || '');
  if (!apiKey && !isLocal) {
    throw new Error(`${providerId} 未配置 API Key`);
  }

  const endpoint = `${cfg.baseUrl.replace(/\/+$/, '')}/chat/completions`;
  const systemPrompt = buildLlmSystemPrompt(settings);

  const headers = { 'content-type': 'application/json' };
  if (apiKey) headers.authorization = `Bearer ${apiKey}`;

  const body = {
    model: cfg.model,
    temperature: 0.1,
    max_tokens: cfg.maxTokens || 4096,
    stream: false,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: text },
    ],
  };

  const res = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
    signal,
  });
  if (!res.ok) {
    let errText = '';
    try { errText = (await readBoundedText(res, 2048)).slice(0, 200); } catch {}
    throw new Error(`${providerId} HTTP ${res.status}${errText ? `: ${errText}` : ''}`);
  }
  const payload = JSON.parse(await readBoundedText(res));
  const content = payload?.choices?.[0]?.message?.content;
  if (typeof content !== 'string' || !content.trim()) {
    throw new Error(`${providerId} returned empty response`);
  }
  return { text: content.trim(), model: cfg.model };
}

async function invokeSingleProvider(providerId, fragmentText, settings, timeoutOverrideMs = null, externalSignal = null) {
  const isLlm = providerId === 'deepseek' || providerId === 'openai-compat';
  const ms = timeoutOverrideMs || (isLlm ? settings.llmTimeoutMs : settings.timeoutMs);
  const timeoutSignal = AbortSignal.timeout(ms);
  const signal = externalSignal ? AbortSignal.any([externalSignal, timeoutSignal]) : timeoutSignal;

  if (providerId === 'bing') return await callBing(fragmentText, settings, signal);
  if (providerId === 'google') return await callGoogle(fragmentText, settings, signal);
  if (providerId === 'deepseek' || providerId === 'openai-compat') {
    return await callOpenAiStyle(providerId, fragmentText, settings, signal);
  }
  throw new Error(`Unsupported provider: ${providerId}`);
}

/**
 * Determine ordered candidate provider list for a translation request.
 */
export function resolveProviderOrder(settings, forcedProvider = null) {
  if (forcedProvider) return [forcedProvider];
  const primary = settings.provider.primary || 'bing';
  if (settings.provider.mode === 'primary_only') {
    return [primary];
  }
  const readiness = getProviderReadiness(settings);
  const ordered = [primary, ...(settings.provider.fallbackOrder || [])];
  const deduped = [...new Set(ordered)].filter((id) => PROVIDER_META[id]);
  // Always keep primary first, skip unconfigured secondary LLM providers in fallback
  return deduped.filter((id, idx) => idx === 0 || readiness[id]?.ready);
}

/**
 * Synchronous disk-cache probe for a full reasoning text under a specific provider.
 * Returns { hit: true, text, provider, model, segments } or { hit: false, segments, missingCount }.
 */
export function lookupCachedReasoning(dataDir, rawText, settings, providerId = null) {
  const text = String(rawText ?? '');
  if (!text.trim()) {
    return { hit: true, text: '', skipped: true, provider: 'none', model: '', segments: [] };
  }
  if (settings.skipIfTargetLang && isAlreadyInTargetLanguage(text, settings.targetLanguage)) {
    return {
      hit: true,
      text,
      skipped: true,
      skipReason: 'already_target_language',
      provider: 'native',
      model: '',
      segments: [{ original: text, translated: text, suffix: '' }],
    };
  }

  const candidates = resolveProviderOrder(settings, providerId);
  const fragments = splitReasoningFragments(text, settings.maxTextChars);

  for (const pid of candidates) {
    const recipe = recipeForProvider(pid, settings);
    let allHit = true;
    let model = '';
    const segments = [];

    for (const frag of fragments) {
      if (!frag.text.trim()) {
        segments.push({ original: frag.text, translated: frag.text, suffix: frag.suffix });
        continue;
      }
      const key = makeCacheKey({
        provider: pid,
        recipe,
        sourceLanguage: settings.sourceLanguage || 'auto',
        targetLanguage: settings.targetLanguage,
        text: frag.text,
      });
      const cached = getCachedTranslation(dataDir, key);
      if (!cached) {
        allHit = false;
        break;
      }
      if (!model && cached.model) model = cached.model;
      segments.push({ original: frag.text, translated: cached.text, suffix: frag.suffix });
    }

    if (allHit) {
      return {
        hit: true,
        text: segments.map((s) => s.translated + s.suffix).join(''),
        skipped: false,
        provider: pid,
        model,
        segments,
      };
    }
  }

  return { hit: false, totalFragments: fragments.filter((f) => f.text.trim()).length };
}

/**
 * Translate a full reasoning block with paragraph chunking, shared durable cache,
 * and configurable fallback chain.
 */
export async function translateReasoning(dataDir, rawText, settings, opts = {}) {
  const text = String(rawText ?? '');
  if (!text.trim()) {
    return { text: '', skipped: true, provider: 'none', model: '', segments: [], fromCache: true };
  }
  if (!opts.force && settings.skipIfTargetLang && isAlreadyInTargetLanguage(text, settings.targetLanguage)) {
    return {
      text,
      skipped: true,
      skipReason: 'already_target_language',
      provider: 'native',
      model: '',
      segments: [{ original: text, translated: text, suffix: '' }],
      fromCache: true,
    };
  }

  const candidates = resolveProviderOrder(settings, opts.forcedProvider || null);
  const fragments = splitReasoningFragments(text, settings.maxTextChars);
  const totalWork = fragments.filter((f) => f.text.trim()).length;
  const errors = [];

  for (const pid of candidates) {
    const recipe = recipeForProvider(pid, settings);
    const segments = [];
    let allFromCache = true;
    let model = '';
    let doneCount = 0;

    try {
      for (const frag of fragments) {
        if (!frag.text.trim()) {
          segments.push({ original: frag.text, translated: frag.text, suffix: frag.suffix });
          continue;
        }
        const key = makeCacheKey({
          provider: pid,
          recipe,
          sourceLanguage: settings.sourceLanguage || 'auto',
          targetLanguage: settings.targetLanguage,
          text: frag.text,
        });
        let cached = opts.bypassCache ? null : getCachedTranslation(dataDir, key);
        if (cached) {
          model = model || cached.model || '';
          segments.push({ original: frag.text, translated: cached.text, suffix: frag.suffix });
        } else {
          allFromCache = false;
          const res = await invokeSingleProvider(pid, frag.text, settings, opts.timeoutMs || null, opts.signal || null);
          model = model || res.model || '';
          setCachedTranslation(dataDir, key, {
            text: res.text,
            provider: pid,
            model: res.model,
            targetLanguage: settings.targetLanguage,
          });
          segments.push({ original: frag.text, translated: res.text, suffix: frag.suffix });
        }
        doneCount += 1;
        if (typeof opts.onProgress === 'function') {
          opts.onProgress({
            provider: pid,
            doneFragments: doneCount,
            totalFragments: totalWork,
            partialText: segments.map((s) => s.translated + s.suffix).join(''),
          });
        }
      }

      return {
        text: segments.map((s) => s.translated + s.suffix).join(''),
        skipped: false,
        provider: pid,
        model,
        segments,
        fromCache: allFromCache,
        attemptedErrors: errors,
      };
    } catch (err) {
      errors.push(`${pid}: ${err?.message || String(err)}`);
      if (opts.signal?.aborted) break;
    }
  }

  throw new Error(errors.join(' | ') || 'Translation failed');
}

/**
 * Connectivity & quality smoke test for a specific provider (used by Settings UI).
 */
export async function testProviderConnectivity(providerId, settings) {
  const sample = 'Checking workspace configuration and validating translation pipeline before applying updates.';
  const started = Date.now();
  const res = await invokeSingleProvider(providerId, sample, settings, 12000);
  return {
    provider: providerId,
    model: res.model,
    latencyMs: Date.now() - started,
    sampleInput: sample,
    sampleOutput: res.text,
  };
}
