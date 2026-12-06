import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';
import { clearTranslationCache, getCacheStats } from '../lib/cache.mjs';
import { isAlreadyInTargetLanguage, splitReasoningFragments } from '../lib/chunker.mjs';
import { writeMarkdownArchive } from '../lib/exporter.mjs';
import {
  describeTargetLanguage,
  isRtlLanguage,
  normalizeProviderLangCode,
  resolveEffectiveUiLocale,
  SOURCE_LANGUAGE_PRESETS,
  TARGET_LANGUAGE_PRESETS,
  targetLangToUiLocale,
  tBackend,
  UI_LANGUAGE_OPTIONS,
  UI_LANGUAGES,
} from '../lib/i18n.mjs';
import {
  BILINGUAL_LAYOUTS,
  createDefaultSettings,
  FONT_SCALES,
  loadSettings,
  sanitizeSettingsForUi,
  saveSettings,
  THEMES,
  TRANSLATION_STYLES,
} from '../lib/settings.mjs';
import { readThinkingSteps } from '../lib/transcript.mjs';
import {
  buildLlmSystemPrompt,
  lookupCachedReasoning,
  recipeForProvider,
  translateReasoning,
} from '../lib/translator.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT = path.resolve(__dirname, '..');
const OFFLINE = process.argv.includes('--offline') || process.env.COT_TEST_OFFLINE === '1';
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cot-translator-test-'));

function mockTranslateText(text, targetLang) {
  const clean = String(text || '').trim();
  const tl = String(targetLang || 'zh-Hans').toLowerCase();
  if (tl.startsWith('ja')) return `テスト翻訳：${clean}`;
  if (tl.startsWith('en')) return `Translated: ${clean}`;
  if (tl.startsWith('ar')) return `ترجمة تجريبية: ${clean}`;
  return `离线模拟译文：${clean}`;
}

function runHookAsync(hookScript, env, inputStr) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [hookScript], { env, stdio: ['pipe', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (c) => { stdout += c.toString('utf8'); });
    child.stderr.on('data', (c) => { stderr += c.toString('utf8'); });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code !== 0) reject(new Error(`hook exited ${code}: ${stderr}`));
      else resolve(stdout);
    });
    child.stdin.end(inputStr, 'utf8');
  });
}

/**
 * Deterministic local HTTP mock server implementing both Bing Edge and Google GTX
 * translation endpoints for CI (--offline / COT_TEST_OFFLINE=1).
 */
async function startMockTranslateServer() {
  const server = http.createServer((req, res) => {
    const parsed = new URL(req.url || '/', 'http://127.0.0.1');
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const bodyStr = Buffer.concat(chunks).toString('utf8');
      if (parsed.pathname === '/translate/translatetext' && req.method === 'POST') {
        const to = parsed.searchParams.get('to') || 'zh-Hans';
        let arr = [];
        try { arr = JSON.parse(bodyStr); } catch {}
        const out = (Array.isArray(arr) ? arr : [String(bodyStr)]).map((item) => ({
          translations: [{ text: mockTranslateText(item, to), to }],
        }));
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(out));
        return;
      }
      if (parsed.pathname === '/translate_a/single') {
        const params = req.method === 'POST' ? new URLSearchParams(bodyStr) : parsed.searchParams;
        const tl = params.get('tl') || parsed.searchParams.get('tl') || 'zh-CN';
        const q = params.get('q') || parsed.searchParams.get('q') || '';
        const translated = mockTranslateText(q, tl);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify([[[translated, q, null, null, 0]]]));
        return;
      }
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not Found');
    });
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  return {
    bingEndpoint: `http://127.0.0.1:${port}/translate/translatetext`,
    googleEndpoint: `http://127.0.0.1:${port}/translate_a/single`,
    close: () => new Promise((resolve) => server.close(() => resolve())),
  };
}

/**
 * Boot sidecars/canvas/main.mjs against an isolated temp DATA_DIR using an
 * in-temp mock sidecar_sdk ESM loader hook (never touches live Antigravity sidecar).
 */
async function startMockSidecarServer(dataDir, convId = '') {
  const shimDir = fs.mkdtempSync(path.join(tmpDir, 'sidecar-shim-'));
  const mockSdkPath = path.join(shimDir, 'mock-sidecar-sdk.mjs');
  const loaderPath = path.join(shimDir, 'register-loader.mjs');

  fs.writeFileSync(
    mockSdkPath,
    `
import http from 'node:http';

export class Response {
  constructor(body, opts = {}) {
    this.body = body ?? '';
    this.status = opts.status || 200;
    this.contentType = opts.contentType || 'text/plain; charset=utf-8';
    this.headers = opts.headers || {};
  }
}

export class SidecarApp {
  constructor() {
    this.config = { conversationId: process.env.MOCK_SIDECAR_CONV_ID || '' };
    this.routes = [];
  }
  page(route, handler) {
    this.routes.push({ method: 'GET', route, handler });
  }
  api(route, handler, method = 'GET') {
    this.routes.push({ method: String(method || 'GET').toUpperCase(), route, handler });
  }
  run() {
    const server = http.createServer((req, res) => {
      const parsed = new URL(req.url || '/', 'http://127.0.0.1');
      const pathname = parsed.pathname;
      const method = (req.method || 'GET').toUpperCase();

      if (pathname === '/preload.js' && method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8' });
        res.end('window.sidecar = { conversationId: ' + JSON.stringify(this.config.conversationId) + ' };');
        return;
      }

      const match = this.routes.find((r) => r.method === method && r.route === pathname);
      if (!match) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found');
        return;
      }

      const finish = (rawBody) => {
        try {
          let data = {};
          if (method === 'GET') {
            data = Object.fromEntries(parsed.searchParams.entries());
          } else if (rawBody) {
            try { data = JSON.parse(rawBody); } catch { data = {}; }
          }
          const out = match.handler(data);
          const status = out?.status || 200;
          const headers = {
            'Content-Type': out?.contentType || 'text/plain; charset=utf-8',
            ...(out?.headers || {}),
          };
          res.writeHead(status, headers);
          res.end(typeof out?.body === 'string' ? out.body : String(out?.body ?? ''));
        } catch (err) {
          res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ ok: false, error: err?.message || String(err) }));
        }
      };

      if (method === 'POST' || method === 'PUT' || method === 'PATCH') {
        let raw = '';
        req.on('data', (c) => { raw += c; });
        req.on('end', () => finish(raw));
      } else {
        finish('');
      }
    });

    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      process.stdout.write('MOCK_SIDECAR_READY http://127.0.0.1:' + addr.port + '\\n');
    });
  }
}
`,
    'utf8',
  );

  const mockSdkUrl = pathToFileURL(mockSdkPath).href;
  fs.writeFileSync(
    loaderPath,
    `
import { registerHooks } from 'node:module';
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'sidecar_sdk') {
      return { url: ${JSON.stringify(mockSdkUrl)}, shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
});
`,
    'utf8',
  );

  const mainPath = path.join(PLUGIN_ROOT, 'sidecars', 'canvas', 'main.mjs');
  const child = spawn(process.execPath, ['--import', pathToFileURL(loaderPath).href, mainPath], {
    env: {
      ...process.env,
      COT_TRANSLATOR_DATA_DIR: dataDir,
      MOCK_SIDECAR_CONV_ID: convId,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  const baseUrl = await new Promise((resolve, reject) => {
    let stdoutBuf = '';
    let stderrBuf = '';
    const timer = setTimeout(() => {
      reject(new Error(`Mock sidecar startup timed out. stdout=${stdoutBuf} stderr=${stderrBuf}`));
    }, 8000);

    child.stdout.on('data', (chunk) => {
      stdoutBuf += chunk.toString('utf8');
      const m = stdoutBuf.match(/MOCK_SIDECAR_READY (http:\/\/127\.0\.0\.1:\d+)/);
      if (m) {
        clearTimeout(timer);
        resolve(m[1]);
      }
    });
    child.stderr.on('data', (chunk) => {
      stderrBuf += chunk.toString('utf8');
    });
    child.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Mock sidecar exited early (${code}). stderr=${stderrBuf}`));
    });
  });

  return {
    baseUrl,
    stop: () => {
      try { child.kill(); } catch {}
    },
  };
}

let mockTranslateSrv = null;
try {
  if (OFFLINE) {
    mockTranslateSrv = await startMockTranslateServer();
    console.log('[verify] Running in deterministic --offline mode with local mock Bing/Google server.');
  }
  const providerEndpoints = mockTranslateSrv
    ? { bingEndpoint: mockTranslateSrv.bingEndpoint, googleEndpoint: mockTranslateSrv.googleEndpoint }
    : {};

  console.log('1. Testing chunker & multi-script language detection...');
  const emojiLong = 'hello '.repeat(700) + '🚀' + ' world '.repeat(200);
  const frags = splitReasoningFragments(emojiLong, 2000);
  assert.ok(frags.length >= 2, 'Should split long paragraph');
  const rejoined = frags.map((f) => f.text + f.suffix).join('');
  assert.equal(rejoined, emojiLong, 'Rejoined fragments must preserve exact text and surrogate pairs');

  // Simplified vs Traditional Chinese distinction
  assert.equal(isAlreadyInTargetLanguage('这是一段纯简体中文思考内容，用于验证自动跳过。', 'zh-Hans'), true);
  assert.equal(isAlreadyInTargetLanguage('这是一段纯简体中文思考内容，用于验证自动跳过。', 'zh-Hant'), false);
  assert.equal(isAlreadyInTargetLanguage('這是一段純繁體中文思考內容，用於驗證自動跳過並確認翻譯設定。', 'zh-Hant'), true);
  assert.equal(isAlreadyInTargetLanguage('這是一段純繁體中文思考內容，用於驗證自動跳過並確認翻譯設定。', 'zh-Hans'), false);

  // Non-Latin scripts + English
  assert.equal(isAlreadyInTargetLanguage('Inspecting Antigravity plugin architecture and verifying translation flow.', 'zh-Hans'), false);
  assert.equal(isAlreadyInTargetLanguage('Inspecting the Antigravity plugin architecture and verifying translation flow.', 'en'), true);
  assert.equal(isAlreadyInTargetLanguage('プラグインの設定ファイルを確認して、翻訳パイプラインを検証します。', 'ja'), true);
  assert.equal(isAlreadyInTargetLanguage('プラグインの設定ファイルを確認して、翻訳パイプラインを検証します。', 'zh-Hans'), false);
  assert.equal(isAlreadyInTargetLanguage('플러그인 설정 파일을 확인하고 번역 파이프라인을 검증합니다.', 'ko'), true);
  assert.equal(isAlreadyInTargetLanguage('Проверяем конфигурацию плагина и тестируем цепочку перевода.', 'ru'), true);
  assert.equal(isAlreadyInTargetLanguage('نتحقق من إعدادات الإضافة ونتأكد من أن الترجمة تعمل بشكل صحيح.', 'ar'), true);

  // Technical noise stripping (code blocks, inline code, URLs, Windows/Unix paths)
  assert.equal(
    isAlreadyInTargetLanguage('检查 `settings.mjs` 路径 C:\\Users\\dev\\app.js 和 https://example.com/test 后确认配置正确。', 'zh-Hans'),
    true,
  );

  // Critical: English CoT must NEVER be falsely skipped when translating into fr / de / es / pt / vi
  const englishSamples = [
    'Inspecting the workspace files and checking the settings configuration before applying changes.',
    'Create a new file in a folder and check a test.',
    'Read a config, parse a string, return a result.',
    'Let me run a command on a server to inspect a log.',
  ];
  for (const target of ['fr', 'de', 'es', 'pt', 'vi']) {
    for (const sample of englishSamples) {
      assert.equal(
        isAlreadyInTargetLanguage(sample, target),
        false,
        `English CoT must not be skipped for target=${target}: "${sample}"`,
      );
    }
  }

  // Positive detection for European + Vietnamese targets
  assert.equal(isAlreadyInTargetLanguage('Nous devons vérifier les fichiers de configuration avec cette méthode très simple.', 'fr'), true);
  assert.equal(isAlreadyInTargetLanguage('Wir prüfen die Konfigurationsdatei und können diese Änderung über das Menü speichern.', 'de'), true);
  assert.equal(isAlreadyInTargetLanguage('Debemos verificar el archivo de configuración para que esta función también funcione.', 'es'), true);
  assert.equal(isAlreadyInTargetLanguage('Vamos verificar o arquivo de configuração para garantir que não haja erro.', 'pt'), true);
  assert.equal(isAlreadyInTargetLanguage('Chúng ta cần kiểm tra tệp cấu hình để đảm bảo hệ thống hoạt động ổn định.', 'vi'), true);
  console.log('   OK');

  console.log('2. Testing 12-locale i18n catalog, targetLang lockstep, provider lang normalization & LLM prompt/cache recipe...');
  const ALL_12_LOCALES = ['zh-CN', 'zh-TW', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'ru', 'pt', 'vi', 'ar'];
  assert.deepEqual(UI_LANGUAGES, ['auto', ...ALL_12_LOCALES]);
  assert.equal(UI_LANGUAGE_OPTIONS.length, 13);
  assert.equal(TARGET_LANGUAGE_PRESETS.length, 12);
  assert.equal(SOURCE_LANGUAGE_PRESETS.length, 13);
  assert.equal(isRtlLanguage('ar'), true);
  assert.equal(isRtlLanguage('zh-Hans'), false);

  // targetLangToUiLocale mapping across all 12 presets
  assert.equal(targetLangToUiLocale('zh-Hans'), 'zh-CN');
  assert.equal(targetLangToUiLocale('zh-Hant'), 'zh-TW');
  assert.equal(targetLangToUiLocale('fr'), 'fr');
  assert.equal(targetLangToUiLocale('ar'), 'ar');
  assert.equal(targetLangToUiLocale('it'), null);

  // Bing provider codes
  assert.equal(normalizeProviderLangCode('zh-Hans', 'bing'), 'zh-Hans');
  assert.equal(normalizeProviderLangCode('zh-CN', 'bing'), 'zh-Hans');
  assert.equal(normalizeProviderLangCode('zh-Hant', 'bing'), 'zh-Hant');
  assert.equal(normalizeProviderLangCode('zh-TW', 'bing'), 'zh-Hant');
  assert.equal(normalizeProviderLangCode('en', 'bing'), 'en');
  assert.equal(normalizeProviderLangCode('ja', 'bing'), 'ja');
  assert.equal(normalizeProviderLangCode('ar', 'bing'), 'ar');
  assert.equal(normalizeProviderLangCode('auto', 'bing', true), '');
  assert.equal(normalizeProviderLangCode('it', 'bing'), 'it');

  // Google provider codes
  assert.equal(normalizeProviderLangCode('zh-Hans', 'google'), 'zh-CN');
  assert.equal(normalizeProviderLangCode('zh-Hant', 'google'), 'zh-TW');
  assert.equal(normalizeProviderLangCode('ja', 'google'), 'ja');
  assert.equal(normalizeProviderLangCode('ko', 'google'), 'ko');
  assert.equal(normalizeProviderLangCode('auto', 'google', true), 'auto');
  assert.equal(normalizeProviderLangCode('nl', 'google'), 'nl');

  // Locale resolution: auto MUST follow targetLanguage first, then acceptLanguage for unknown custom tags!
  assert.equal(resolveEffectiveUiLocale('ja', 'zh-Hans'), 'ja');
  assert.equal(resolveEffectiveUiLocale('auto', 'zh-Hant'), 'zh-TW');
  assert.equal(resolveEffectiveUiLocale('auto', 'fr', 'en-US,en;q=0.9'), 'fr');
  assert.equal(resolveEffectiveUiLocale('auto', 'ar', 'zh-CN'), 'ar');
  assert.equal(resolveEffectiveUiLocale('auto', 'it', 'ja-JP,ja;q=0.9'), 'ja');
  assert.equal(resolveEffectiveUiLocale('auto', 'it', ''), 'en');
  assert.ok(describeTargetLanguage('ja').includes('Japanese'));

  // Verify tBackend covers all 12 locales with zero uninterpolated placeholders
  for (const loc of ALL_12_LOCALES) {
    const hdr = tBackend(loc, 'inlineHeader', { stepIdx: 2 });
    const exp = tBackend(loc, 'exportTitle', { convId: 'abc' });
    assert.ok(hdr && !hdr.includes('{{') && hdr.includes('2'), `Invalid inlineHeader for ${loc}: ${hdr}`);
    assert.ok(exp && !exp.includes('{{') && exp.includes('abc'), `Invalid exportTitle for ${loc}: ${exp}`);
  }

  const baseDef = createDefaultSettings();
  const baseRecipe = recipeForProvider('deepseek', baseDef);
  const fluentSettings = { ...baseDef, targetLanguage: 'ja', translationStyle: 'fluent', glossaryTerms: 'Antigravity, SidecarApp' };
  const fluentPrompt = buildLlmSystemPrompt(fluentSettings);
  assert.ok(fluentPrompt.includes('Japanese'), 'LLM prompt must include descriptive target language');
  assert.ok(fluentPrompt.includes('natural, idiomatic, fluent'), 'LLM prompt must include fluent style instruction');
  assert.ok(fluentPrompt.includes('Antigravity, SidecarApp'), 'LLM prompt must include glossaryTerms');
  assert.notEqual(recipeForProvider('deepseek', fluentSettings), baseRecipe, 'Style/glossary must isolate cache key');
  console.log('   OK');

  console.log('3. Testing settings schema, validation, API key masking & clamping...');
  assert.deepEqual(THEMES, ['auto', 'dark', 'light', 'sepia']);
  assert.deepEqual(TRANSLATION_STYLES, ['literal', 'fluent', 'concise']);
  assert.deepEqual(BILINGUAL_LAYOUTS, ['stacked', 'side_by_side']);
  assert.deepEqual(FONT_SCALES, ['compact', 'comfortable', 'relaxed']);

  let s = saveSettings(tmpDir, {
    uiLanguage: 'ja',
    translationStyle: 'concise',
    glossaryTerms: '  Antigravity, CoT  ',
    provider: {
      deepseek: { apiKey: 'test-key-1234567890abcdef' },
    },
    paths: {
      sidebar: {
        enabled: true,
        viewMode: 'bilingual',
        theme: 'sepia',
        bilingualLayout: 'side_by_side',
        fontScale: 'relaxed',
        autoCollapseChars: 1200,
      },
      inlinePostInvocation: { enabled: true, format: 'quote' },
      inlineTurnEnd: { enabled: true, mode: 'all_turn' },
      markdownExport: { enabled: true },
    },
  });
  assert.equal(s.uiLanguage, 'ja');
  assert.equal(s.translationStyle, 'concise');
  assert.equal(s.glossaryTerms, 'Antigravity, CoT');
  assert.equal(s.paths.sidebar.theme, 'sepia');
  assert.equal(s.paths.sidebar.bilingualLayout, 'side_by_side');
  assert.equal(s.paths.sidebar.fontScale, 'relaxed');
  assert.equal(s.paths.sidebar.autoCollapseChars, 1200);

  // Clamping edge cases for autoCollapseChars and glossaryTerms length
  const clamped = saveSettings(tmpDir, {
    glossaryTerms: 'x'.repeat(1500),
    paths: { sidebar: { autoCollapseChars: 150 } },
  });
  assert.equal(clamped.glossaryTerms.length, 1000);
  assert.equal(clamped.paths.sidebar.autoCollapseChars, 0, 'autoCollapseChars < 200 must disable (0)');
  const clampedHigh = saveSettings(tmpDir, { paths: { sidebar: { autoCollapseChars: 99999 } } });
  assert.equal(clampedHigh.paths.sidebar.autoCollapseChars, 8000, 'autoCollapseChars > 8000 must clamp to 8000');

  const uiSafe = sanitizeSettingsForUi(clampedHigh);
  assert.equal(uiSafe.provider.deepseek.apiKey, '', 'Raw key must not leak to UI');
  assert.equal(uiSafe.provider.deepseek.hasStoredKey, true);
  assert.ok(uiSafe.provider.deepseek.apiKeyMasked.includes('••••'));
  // Updating unrelated field must preserve stored API key
  s = saveSettings(tmpDir, { targetLanguage: 'zh-Hans', provider: { deepseek: { apiKey: 'test••••cdef' } } });
  assert.equal(loadSettings(tmpDir).provider.deepseek.apiKey, 'test-key-1234567890abcdef');
  // Explicit clear removes it
  s = saveSettings(tmpDir, { provider: { deepseek: { clearApiKey: true } } });
  assert.equal(loadSettings(tmpDir).provider.deepseek.apiKey, '');
  console.log('   OK');

  console.log(`4. Testing ${OFFLINE ? 'offline mock' : 'live'} Bing + Google + fallback chain + shared cache...`);
  const sampleEn = 'Checking plugin manifests and validating sidecar discovery paths.\n\nNext, we verify hook injection.';
  const bingSettings = saveSettings(tmpDir, {
    ...createDefaultSettings(),
    provider: { mode: 'primary_only', primary: 'bing', ...providerEndpoints },
  });
  const rBing = await translateReasoning(tmpDir, sampleEn, bingSettings);
  assert.equal(rBing.provider, 'bing');
  assert.equal(rBing.fromCache, false);
  assert.ok(/[\u4E00-\u9FFF]/.test(rBing.text), `Expected Chinese output from Bing, got: ${rBing.text}`);

  const cachedProbe = lookupCachedReasoning(tmpDir, sampleEn, bingSettings);
  assert.equal(cachedProbe.hit, true, 'Sync lookupCachedReasoning must hit disk cache');
  assert.equal(cachedProbe.text, rBing.text);

  const rBing2 = await translateReasoning(tmpDir, sampleEn, bingSettings);
  assert.equal(rBing2.fromCache, true, 'Second translate call must hit cache');
  assert.ok(getCacheStats(tmpDir).entries >= 2);

  // Test fallback chain: break Bing endpoint -> must fall back to Google seamlessly
  const fallbackSettings = saveSettings(tmpDir, {
    ...createDefaultSettings(),
    provider: {
      mode: 'fallback_chain',
      primary: 'bing',
      fallbackOrder: ['bing', 'google'],
      ...providerEndpoints,
      bingEndpoint: 'http://127.0.0.1:1/unreachable',
    },
    timeoutMs: 8000,
  });
  const rFallback = await translateReasoning(tmpDir, 'Verifying automatic fallback from Bing to Google.', fallbackSettings);
  assert.equal(rFallback.provider, 'google', `Expected fallback to google, got ${rFallback.provider}`);
  assert.ok(/[\u4E00-\u9FFF]/.test(rFallback.text), `Expected Chinese output from Google fallback, got: ${rFallback.text}`);
  console.log(`   OK (Bing: "${rBing.text.split('\n')[0]}" | Fallback Google: "${rFallback.text}")`);

  console.log('5. Testing localized lifecycle hooks & Markdown exporter across zh-CN / en / ja / ar...');
  const fakeTranscript = path.join(tmpDir, 'transcript_full.jsonl');
  const lines = [
    JSON.stringify({ step_index: 0, type: 'USER_INPUT', content: 'Please check the plugin setup.' }),
    JSON.stringify({
      step_index: 1,
      type: 'PLANNER_RESPONSE',
      model: 'gemini-test',
      status: 'DONE',
      thinking: 'First inspecting the workspace files to verify all plugin components exist.',
      tool_calls: [{ name: 'read_file', args: { Path: 'plugin.json' } }],
    }),
    JSON.stringify({
      step_index: 3,
      type: 'PLANNER_RESPONSE',
      model: 'gemini-test',
      status: 'DONE',
      thinking: 'Everything looks valid and ready to report back to the user clearly.',
      response: 'Done!',
    }),
  ];
  fs.writeFileSync(fakeTranscript, lines.join('\n') + '\n', 'utf8');
  const parsed = readThinkingSteps(fakeTranscript);
  assert.equal(parsed.steps.length, 2);

  const hookEnv = { ...process.env, PLUGIN_DATA: tmpDir };
  const hookScript = path.join(PLUGIN_ROOT, 'hooks', 'hook.mjs');

  const localeExpectations = [
    { uiLanguage: 'zh-CN', convId: '11111111-2222-3333-4444-555555555551', hookHeader: '思考译文', exportHeader: '思考过程翻译归档' },
    { uiLanguage: 'en', convId: '11111111-2222-3333-4444-555555555552', hookHeader: 'Thinking Translation', exportHeader: 'Thinking Translation Archive' },
    { uiLanguage: 'ja', convId: '11111111-2222-3333-4444-555555555553', hookHeader: '思考翻訳', exportHeader: '思考プロセス翻訳アーカイブ' },
  ];

  for (const loc of localeExpectations) {
    saveSettings(tmpDir, {
      ...createDefaultSettings(),
      uiLanguage: loc.uiLanguage,
      targetLanguage: 'zh-Hans',
      provider: { mode: 'fallback_chain', primary: 'bing', fallbackOrder: ['bing', 'google'], ...providerEndpoints },
      paths: {
        sidebar: { enabled: true },
        inlinePostInvocation: { enabled: true, format: 'quote', timeoutMs: 8000, minChars: 10 },
        inlineTurnEnd: { enabled: true, mode: 'all_turn', format: 'bilingual', timeoutMs: 10000, dedupeWithStepInline: true },
        markdownExport: { enabled: true, outputDir: path.join(tmpDir, 'md_out'), includeOriginal: true },
      },
    });

    const outRaw = await runHookAsync(
      hookScript,
      hookEnv,
      JSON.stringify({
        hookEventName: 'PostInvocation',
        conversationId: loc.convId,
        transcriptPath: fakeTranscript,
        modelName: 'gemini-test',
        lastUserInput: 'Please check the plugin setup.',
      }),
    );
    const out = JSON.parse(outRaw);
    assert.ok(Array.isArray(out.injectSteps) && out.injectSteps.length === 2, `Expected 2 stacked injectSteps for ${loc.uiLanguage}`);
    for (const step of out.injectSteps) {
      assert.equal(step.systemMessage.systemMessage, '', 'Model must never see injected translation');
      assert.ok(step.systemMessage.metadata.user_markdown.includes(loc.hookHeader), `Expected localized hook header "${loc.hookHeader}" for ${loc.uiLanguage}`);
    }

    // Second run on same transcript must dedupe cleanly
    const out2Raw = await runHookAsync(
      hookScript,
      hookEnv,
      JSON.stringify({
        hookEventName: 'PostInvocation',
        conversationId: loc.convId,
        transcriptPath: fakeTranscript,
      }),
    );
    assert.equal(JSON.parse(out2Raw).injectSteps, undefined, `Repeated PostInvocation must dedupe for ${loc.uiLanguage}`);

    const exportFile = path.join(tmpDir, 'md_out', `${loc.convId}.md`);
    assert.ok(fs.existsSync(exportFile), `Export file must exist for ${loc.uiLanguage}`);
    const mdContent = fs.readFileSync(exportFile, 'utf8');
    assert.ok(mdContent.includes(loc.exportHeader), `Expected localized export header "${loc.exportHeader}" for ${loc.uiLanguage}`);
  }

  // Verify RTL wrapping in Arabic Markdown archive
  const arOut = writeMarkdownArchive(
    tmpDir,
    'rtl-test-conv',
    [{ stepIdx: 1, turnIndex: 1, model: 'gemini', original: 'Check config.', translated: 'تحقق من الإعدادات.', provider: 'bing' }],
    {
      ...createDefaultSettings(),
      uiLanguage: 'en',
      targetLanguage: 'ar',
      paths: { ...createDefaultSettings().paths, markdownExport: { enabled: true, outputDir: path.join(tmpDir, 'md_out'), includeOriginal: true } },
    },
  );
  const arMd = fs.readFileSync(arOut, 'utf8');
  assert.ok(arMd.includes('<div dir="auto">'), 'Arabic export must wrap RTL content in <div dir="auto">');

  // Verify cache clear
  const removed = clearTranslationCache(tmpDir);
  assert.ok(removed >= 1);
  assert.equal(getCacheStats(tmpDir).entries, 0);
  console.log('   OK');

  console.log('6. Testing mock sidecar HTTP server, static assets, catalog & non-destructive reset...');
  const sidecarDataDir = fs.mkdtempSync(path.join(tmpDir, 'sidecar-data-'));
  const server = await startMockSidecarServer(sidecarDataDir);
  try {
    const htmlRes = await fetch(`${server.baseUrl}/`);
    assert.equal(htmlRes.status, 200);
    const htmlText = await htmlRes.text();
    assert.ok(htmlText.indexOf('/i18n-ui.js') > 0 && htmlText.indexOf('/i18n-ui.js') < htmlText.indexOf('/app.js'), 'i18n-ui.js must load before app.js');
    assert.ok(htmlText.includes('/styles.css?v=7') && htmlText.includes('/i18n-ui.js?v=7') && htmlText.includes('/app.js?v=7'), 'v2.3.3 ?v=7 cache-bust query strings must be present');
    assert.ok(htmlText.includes('id="quickTargetLangSelect"'));
    assert.ok(htmlText.includes('id="quickUiLangSelect"'));
    assert.ok(htmlText.includes('id="quickThemeBtn"'));
    assert.ok(htmlText.includes('id="toolsDrawer"'));
    assert.ok(htmlText.includes('class="status-footer"'));
    assert.ok(htmlText.includes('id="commandPalette"'));
    assert.ok(htmlText.includes('id="exitZenBtn"'));
    assert.ok(htmlText.includes('id="jumpLatestPill"'));

    const cssRes = await fetch(`${server.baseUrl}/styles.css`);
    assert.equal(cssRes.status, 200);
    const cssText = await cssRes.text();
    assert.ok(cssText.includes('[data-theme="sepia"]'));
    assert.ok(cssText.includes('#f5f4ed') && cssText.includes('#c96442'), 'Editorial Atelier Warm Parchment tokens must be present');
    assert.ok(cssText.includes('#1b1a18'), 'Claude Dark Atelier espresso token must be present');
    assert.ok(cssText.includes('prefers-reduced-motion'));
    assert.ok(cssText.includes(':focus-visible'));
    assert.ok(cssText.includes('bilingual-layout-side_by_side'));
    assert.ok(cssText.includes('bilingual-shared-code'));
    assert.ok(cssText.includes('dual-aligned-row'));
    assert.ok(cssText.includes('step-status-dot') || cssText.includes('timeline-item'));
    assert.ok(cssText.includes('740px') || cssText.includes('74ch'));

    const i18nRes = await fetch(`${server.baseUrl}/i18n-ui.js`);
    assert.equal(i18nRes.status, 200);
    const i18nCode = await i18nRes.text();

    const appRes = await fetch(`${server.baseUrl}/app.js`);
    assert.equal(appRes.status, 200);
    const appCode = await appRes.text();

    // Verify all 5 UI locales cover every key referenced in index.html & app.js
    const i18nCtx = { window: {}, navigator: { language: 'en-US' } };
    vm.runInNewContext(i18nCode, i18nCtx);
    const i18nObj = i18nCtx.window.COT_I18N;
    const usedKeys = new Set();
    for (const m of appCode.matchAll(/\bt\(\s*'([^']+)'/g)) usedKeys.add(m[1]);
    for (const m of htmlText.matchAll(/data-i18n(?:-[a-z]+)?="([^"]+)"/g)) usedKeys.add(m[1]);
    for (const th of ['auto', 'dark', 'light', 'sepia']) usedKeys.add(`theme.${th}`);
    for (const pk of ['bing', 'google', 'deepseek', 'openaiCompat']) usedKeys.add(`provider.${pk}`);
    for (const loc of ALL_12_LOCALES) {
      for (const k of usedKeys) {
        const val = i18nObj.t(loc, k);
        assert.ok(val && val !== k, `Missing i18n key "${k}" in locale "${loc}"`);
      }
      if (!loc.startsWith('zh')) {
        for (const pk of ['bing', 'google', 'deepseek', 'openaiCompat']) {
          const pv = i18nObj.t(loc, `provider.${pk}`);
          assert.ok(!pv.includes('免密') && !pv.includes('兼容接口'), `Unlocalized Chinese provider label in ${loc}: ${pv}`);
        }
      }
    }

    // Verify inline zero-restart 12-locale FALLBACK_DICTS in app.js when /i18n-ui.js returns 404
    const fbStart = appCode.indexOf('const FALLBACK_DICTS');
    const fbEnd = appCode.indexOf('const I18N =');
    assert.ok(fbStart > 0 && fbEnd > fbStart, 'Inline FALLBACK_DICTS must exist in app.js');
    const fbObj = vm.runInNewContext(appCode.slice(fbStart, fbEnd) + '\nFALLBACK_I18N;', { navigator: { language: 'zh-CN' } });
    for (const loc of ALL_12_LOCALES) {
      for (const k of usedKeys) {
        const val = fbObj.t(loc, k);
        assert.ok(val && val !== k, `Missing inline fallback key "${k}" in locale "${loc}"`);
      }
    }

    // Verify /api/state includes catalog
    const stateRes = await fetch(`${server.baseUrl}/api/state`);
    assert.equal(stateRes.status, 200);
    const stateJson = await stateRes.json();
    assert.ok(stateJson.catalog, '/api/state must include catalog');
    assert.equal(stateJson.catalog.uiLanguages.length, 13);
    assert.equal(stateJson.catalog.targetLanguages.length, 12);
    assert.equal(stateJson.catalog.sourceLanguages.length, 13);
    assert.deepEqual(stateJson.catalog.themes, ['auto', 'dark', 'light', 'sepia']);
    assert.deepEqual(stateJson.catalog.bilingualLayouts, ['stacked', 'side_by_side']);
    assert.deepEqual(stateJson.catalog.fontScales, ['compact', 'comfortable', 'relaxed']);
    assert.deepEqual(stateJson.catalog.translationStyles, ['literal', 'fluent', 'concise']);

    // POST /api/settings with new preferences + DeepSeek API key
    const saveRes = await fetch(`${server.baseUrl}/api/settings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        uiLanguage: 'en',
        targetLanguage: 'ar',
        translationStyle: 'fluent',
        glossaryTerms: 'SidecarApp, Antigravity',
        provider: { deepseek: { apiKey: 'test-key-preserve-99998888' } },
        paths: { sidebar: { theme: 'dark', bilingualLayout: 'side_by_side', fontScale: 'relaxed', autoCollapseChars: 900 } },
      }),
    });
    assert.equal(saveRes.status, 200);
    const saveJson = await saveRes.json();
    assert.equal(saveJson.ok, true);
    assert.equal(saveJson.settings.uiLanguage, 'en');
    assert.equal(saveJson.settings.targetLanguage, 'ar');
    assert.equal(saveJson.settings.paths.sidebar.theme, 'dark');
    assert.equal(saveJson.settings.provider.deepseek.hasStoredKey, true);
    assert.equal(saveJson.settings.provider.deepseek.apiKey, '');

    // GET /api/settings confirms persistence
    const getSetRes = await fetch(`${server.baseUrl}/api/settings`);
    const getSetJson = await getSetRes.json();
    assert.equal(getSetJson.settings.paths.sidebar.bilingualLayout, 'side_by_side');
    assert.equal(getSetJson.settings.provider.deepseek.hasStoredKey, true);

    // POST /api/settings/reset preserves stored API keys by default and restores 'sepia' Editorial default!
    const resetRes = await fetch(`${server.baseUrl}/api/settings/reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(resetRes.status, 200);
    const resetJson = await resetRes.json();
    assert.equal(resetJson.ok, true);
    assert.equal(resetJson.settings.uiLanguage, 'auto');
    assert.equal(resetJson.settings.targetLanguage, 'zh-Hans');
    assert.equal(resetJson.settings.translationStyle, 'literal');
    assert.equal(resetJson.settings.glossaryTerms, '');
    assert.equal(resetJson.settings.paths.sidebar.theme, 'sepia');
    assert.equal(resetJson.settings.paths.sidebar.bilingualLayout, 'stacked');
    assert.equal(resetJson.settings.provider.deepseek.hasStoredKey, true, 'Default reset MUST preserve stored API keys');
    assert.ok(resetJson.settings.provider.deepseek.apiKeyMasked.includes('••••'));

    // Explicit clearApiKeys: true clears stored API keys
    const hardResetRes = await fetch(`${server.baseUrl}/api/settings/reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clearApiKeys: true }),
    });
    const hardResetJson = await hardResetRes.json();
    assert.equal(hardResetJson.settings.provider.deepseek.hasStoredKey, false, 'clearApiKeys:true must remove stored API keys');

    // XSS Security Audit of app.js Markdown + search <mark> renderer
    console.log('7. Auditing app.js Markdown & search highlight renderer for XSS safety...');
    const escapeBlock = appCode.slice(
      appCode.indexOf('function escapeHtml'),
      appCode.indexOf('async function apiGet'),
    );
    const mdBlock = appCode.slice(
      appCode.indexOf('function renderInline'),
      appCode.indexOf('// ---------- Quick Switchers Population ----------'),
    );
    const xssHarness = `
      ${escapeBlock}
      ${mdBlock}
      ({ renderMarkdown, highlightHtml });
    `;
    const renderer = vm.runInNewContext(xssHarness, {});
    const xssPayload = [
      '# Heading <img src=x onerror=alert(1)>',
      '',
      'Click [x](javascript:alert(1)) or [y](data:text/html,<script>alert(1)</script>)',
      'Safe link [docs](https://example.com/a?x=1&y=2) and trick [bad](https://a.com" onclick="alert(1))',
      '- Bullet <script>alert(1)</script> with `<code>`',
      '> Quote <svg onload=alert(1)>',
    ].join('\n');
    const rendered = renderer.renderMarkdown(xssPayload, 'alert');
    assert.ok(!/<img\b/i.test(rendered), 'Raw <img> tag must never appear in rendered HTML');
    assert.ok(!/<script\b/i.test(rendered), 'Raw <script> tag must never appear in rendered HTML');
    assert.ok(!/<svg\b/i.test(rendered), 'Raw <svg> tag must never appear in rendered HTML');
    assert.ok(!/href\s*=\s*"javascript:/i.test(rendered), 'javascript: href must never be rendered');
    assert.ok(!/href\s*=\s*"data:/i.test(rendered), 'data: href must never be rendered');
    assert.ok(!/<[^>]*\son[a-z]+\s*=/i.test(rendered), 'No HTML tag may ever contain an inline event handler attribute');
    assert.ok(rendered.includes('<h1 class="cot-h1">'), 'Heading must render');
    assert.ok(rendered.includes('<ul class="cot-ul">'), 'List must render');
    assert.ok(rendered.includes('<blockquote class="cot-blockquote">'), 'Blockquote must render');
    assert.ok(rendered.includes('<mark class="search-hit">alert</mark>'), 'Search highlight <mark> must render');
    assert.ok(rendered.includes('href="https://example.com/a?x=1&amp;y=2"'), 'Safe HTTPS link must render');

    // Also test malicious search query
    const renderedEvilQuery = renderer.renderMarkdown('Normal text </mark><img src=x onerror=alert(1)>', '</mark><img');
    assert.ok(!/<img\b/i.test(renderedEvilQuery), 'Malicious search query must never inject raw HTML tags');
    console.log('   OK');
  } finally {
    server.stop();
  }

  // Optional spec JSON check when running inside workspace mirror containing specs/
  const specPath = path.join(PLUGIN_ROOT, 'specs', 'usability-targets.json');
  if (fs.existsSync(specPath)) {
    console.log('8. Validating specs/usability-targets.json...');
    const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
    assert.equal(spec.pluginId, 'cot-translator');
    assert.equal(spec.categories.length, 5);
    assert.equal(spec.targets.length, 16);
    assert.equal(spec.i18nContract.targetLanguagePresets.length, 12);
    console.log('   OK');
  }

  console.log('\nALL TESTS PASSED!');
} finally {
  if (mockTranslateSrv) await mockTranslateSrv.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
