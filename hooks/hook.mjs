import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeMarkdownArchive } from '../lib/exporter.mjs';
import { resolveEffectiveUiLocale, tBackend } from '../lib/i18n.mjs';
import { atomicWriteJson, resolvePluginDataDir, safeReadJson, withFileLock } from '../lib/paths.mjs';
import { loadSettings } from '../lib/settings.mjs';
import { readThinkingSteps, resolveTranscriptForConv, updateActiveState } from '../lib/transcript.mjs';
import { lookupCachedReasoning, PROVIDER_META, translateReasoning } from '../lib/translator.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT = path.resolve(__dirname, '..');

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function readCursorMap(dataDir) {
  const fp = path.join(dataDir, 'inline_cursors.json');
  const raw = safeReadJson(fp, {});
  return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
}

function markStepsInjected(dataDir, convId, stepIdxs) {
  if (!convId || !stepIdxs.length) return;
  const fp = path.join(dataDir, 'inline_cursors.json');
  const lockDir = path.join(dataDir, '.inline_cursors.lock');
  withFileLock(lockDir, () => {
    const map = readCursorMap(dataDir);
    const prev = Array.isArray(map[convId]?.injectedSteps) ? map[convId].injectedSteps : [];
    const merged = [...new Set([...prev, ...stepIdxs])].slice(-300);
    map[convId] = {
      injectedSteps: merged,
      updatedAt: Date.now(),
    };
    const entries = Object.entries(map);
    if (entries.length > 40) {
      entries.sort((a, b) => (Number(b[1]?.updatedAt) || 0) - (Number(a[1]?.updatedAt) || 0));
      atomicWriteJson(fp, Object.fromEntries(entries.slice(0, 40)), 0o600);
      return;
    }
    atomicWriteJson(fp, map, 0o600);
  });
}

function asBlockquote(text) {
  return String(text || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => (line.trim() ? `> ${line}` : '>'))
    .join('\n');
}

function compactText(text, maxChars = 420) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxChars) return clean;
  return `${clean.slice(0, maxChars - 1)}…`;
}

function providerBadge(providerId, model = '', locale = 'zh-CN') {
  const base = PROVIDER_META[providerId]?.label || providerId || tBackend(locale, 'providerFallbackLabel');
  return model && (providerId === 'deepseek' || providerId === 'openai-compat') ? `${base} · ${model}` : base;
}

function formatSingleInlineMarkdown(step, result, format, locale = 'zh-CN') {
  const title = tBackend(locale, 'inlineHeader', { stepIdx: step.stepIdx });
  const header = `**💭 ${title}** \`${providerBadge(result.provider, result.model, locale)}\``;
  const translated = result.text.trim();
  const original = step.thinking.trim();
  const origLabel = tBackend(locale, 'originalLabel');

  if (format === 'compact') {
    return `> ${header}\n>\n> ${compactText(translated, 420)}`;
  }

  if (format === 'bilingual') {
    const segs = Array.isArray(result.segments) && result.segments.length > 0
      ? result.segments
      : [{ original, translated, suffix: '' }];
    const body = segs
      .filter((s) => (s.translated || s.original || '').trim())
      .map((s) => `${asBlockquote(s.translated.trim())}\n>\n> *${origLabel}: ${compactText(s.original, 280)}*`)
      .join('\n>\n');
    return `> ${header}\n>\n${body}`;
  }

  // Default: 'quote'
  return `> ${header}\n>\n${asBlockquote(translated)}`;
}

function formatTurnSummaryMarkdown(items, format, locale = 'zh-CN') {
  if (items.length === 1) {
    return formatSingleInlineMarkdown(items[0].step, items[0].result, format, locale);
  }
  const firstProvider = items[items.length - 1]?.result?.provider || '';
  const firstModel = items[items.length - 1]?.result?.model || '';
  const summaryTitle = tBackend(locale, 'turnSummaryHeader', { count: items.length });
  const toolsLabel = tBackend(locale, 'toolsLabel');
  const origLabel = tBackend(locale, 'originalLabel');
  const lines = [
    `> **💭 ${summaryTitle}** \`${providerBadge(firstProvider, firstModel, locale)}\``,
    '>',
  ];
  for (const { step, result } of items) {
    const toolsTag = step.toolNames.length > 0 ? ` · ${toolsLabel}: ${step.toolNames.slice(0, 3).join(', ')}` : '';
    lines.push(`> **${tBackend(locale, 'stepLabel', { stepIdx: step.stepIdx })}${toolsTag}**`);
    if (format === 'compact') {
      lines.push(`> ${compactText(result.text, 260)}`);
    } else if (format === 'bilingual') {
      lines.push(asBlockquote(result.text.trim()));
      lines.push(`> *${origLabel}: ${compactText(step.thinking, 220)}*`);
    } else {
      lines.push(asBlockquote(result.text.trim()));
    }
    lines.push('>');
  }
  return lines.join('\n').replace(/\n>$/, '');
}

async function handlePostInvocation(dataDir, convId, transcriptPath, settings) {
  const ip = settings.paths.inlinePostInvocation;
  const it = settings.paths.inlineTurnEnd;
  const me = settings.paths.markdownExport;
  const locale = resolveEffectiveUiLocale(settings.uiLanguage, settings.targetLanguage);

  if (!ip.enabled && !it.enabled && !me.enabled) {
    return {};
  }

  const resolvedTp = resolveTranscriptForConv(convId, transcriptPath);
  if (!resolvedTp) return {};

  const parsed = readThinkingSteps(resolvedTp);
  if (!parsed.steps.length) return {};

  const latestStep = parsed.steps[parsed.steps.length - 1];
  const cursorMap = readCursorMap(dataDir);
  const injectedSet = new Set(Array.isArray(cursorMap[convId]?.injectedSteps) ? cursorMap[convId].injectedSteps : []);
  const injectSteps = [];
  const newlyInjected = [];

  // Path 2: Per-step inline injection (PostInvocation)
  if (ip.enabled) {
    const eligible =
      latestStep.thinking.length >= ip.minChars &&
      !injectedSet.has(latestStep.stepIdx) &&
      (!ip.skipToolSteps || !latestStep.hasToolCalls);

    if (eligible) {
      try {
        const res = await translateReasoning(dataDir, latestStep.thinking, settings, {
          timeoutMs: ip.timeoutMs,
        });
        if (!res.skipped && res.text.trim()) {
          injectSteps.push({
            systemMessage: {
              systemMessage: '',
              metadata: {
                user_markdown: formatSingleInlineMarkdown(latestStep, res, ip.format, locale),
              },
            },
          });
          injectedSet.add(latestStep.stepIdx);
          newlyInjected.push(latestStep.stepIdx);
        }
      } catch {
        // Timeout or upstream failure must never block the agent loop
      }
    }
  }

  // Path 3: Turn-end summary inline injection (fires on final response step when no tool calls)
  if (it.enabled && !latestStep.hasToolCalls) {
    const turnSteps = it.mode === 'latest'
      ? [latestStep]
      : parsed.steps.filter((s) => s.turnIndex === latestStep.turnIndex);

    const targets = turnSteps.filter((s) => {
      if (s.thinking.length < 8) return false;
      if (it.dedupeWithStepInline && injectedSet.has(s.stepIdx)) return false;
      return true;
    });

    if (targets.length > 0) {
      const deadlineAt = Date.now() + it.timeoutMs;
      const translatedItems = [];
      for (const step of targets) {
        const remaining = deadlineAt - Date.now();
        if (remaining < 600) break;
        try {
          const res = await translateReasoning(dataDir, step.thinking, settings, {
            timeoutMs: remaining,
          });
          if (!res.skipped && res.text.trim()) {
            translatedItems.push({ step, result: res });
            injectedSet.add(step.stepIdx);
            newlyInjected.push(step.stepIdx);
          }
        } catch {
          // Skip individual failures gracefully
        }
      }

      if (translatedItems.length > 0) {
        injectSteps.push({
          systemMessage: {
            systemMessage: '',
            metadata: {
              user_markdown: formatTurnSummaryMarkdown(translatedItems, it.format, locale),
            },
          },
        });
      }
    }
  }

  if (newlyInjected.length > 0) {
    markStepsInjected(dataDir, convId, newlyInjected);
  }

  // Path 4: Local Markdown bilingual archive mirror (fast, uses cache + translates latest if missing)
  if (me.enabled) {
    try {
      const records = parsed.steps.map((s) => {
        const hit = lookupCachedReasoning(dataDir, s.thinking, settings);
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
      writeMarkdownArchive(dataDir, convId, records, settings);
    } catch {}
  }

  if (injectSteps.length > 0) {
    return { injectSteps };
  }
  return {};
}

async function main() {
  const raw = readStdin().trim();
  if (!raw) return {};

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    return {};
  }

  const dataDir = resolvePluginDataDir(PLUGIN_ROOT);
  const settings = loadSettings(dataDir);
  const event = String(payload?.hookEventName || '');
  const convId = String(payload?.conversationId || '');
  const transcriptPath = typeof payload?.transcriptPath === 'string' ? payload.transcriptPath : '';
  const modelName = typeof payload?.modelName === 'string' ? payload.modelName : '';
  const lastUserInput = typeof payload?.lastUserInput === 'string' ? payload.lastUserInput : '';

  if (convId) {
    const status = event === 'Stop' ? 'stopped' : 'running';
    updateActiveState(dataDir, convId, {
      status,
      lastEvent: event,
      ...(transcriptPath ? { transcriptPath } : {}),
      ...(modelName ? { modelName } : {}),
      ...(lastUserInput ? { lastUserInput: lastUserInput.slice(0, 120) } : {}),
    });
  }

  if (event === 'SessionStart') {
    return { injectSteps: [] };
  }

  if (event === 'PostInvocation') {
    return await handlePostInvocation(dataDir, convId, transcriptPath, settings);
  }

  if (event === 'Stop' && settings.paths.markdownExport.enabled && convId) {
    try {
      const resolvedTp = resolveTranscriptForConv(convId, transcriptPath);
      if (resolvedTp) {
        const parsed = readThinkingSteps(resolvedTp);
        const records = parsed.steps.map((s) => {
          const hit = lookupCachedReasoning(dataDir, s.thinking, settings);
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
        writeMarkdownArchive(dataDir, convId, records, settings);
      }
    } catch {}
  }

  return {};
}

main()
  .then((out) => {
    process.stdout.write(JSON.stringify(out || {}));
  })
  .catch(() => {
    process.stdout.write('{}');
  });
