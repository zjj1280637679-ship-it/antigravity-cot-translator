import path from 'node:path';
import { isRtlLanguage, resolveEffectiveUiLocale, tBackend } from './i18n.mjs';
import { atomicWriteText, ensureDir } from './paths.mjs';

export function resolveExportPath(dataDir, convId, settings) {
  const customDir = settings?.paths?.markdownExport?.outputDir?.trim();
  const baseDir = customDir ? path.resolve(customDir) : path.join(dataDir, 'exports');
  const safeId = String(convId || 'conversation').replace(/[^a-zA-Z0-9_-]/g, '_');
  return path.join(baseDir, `${safeId}.md`);
}

/**
 * Write a clean, readable bilingual Markdown log of translated thinking steps
 * for Path 4 (optional stackable local Markdown export).
 */
export function writeMarkdownArchive(dataDir, convId, stepRecords, settings) {
  if (!settings?.paths?.markdownExport?.enabled) return null;
  if (!convId || !Array.isArray(stepRecords) || stepRecords.length === 0) return null;

  const outPath = resolveExportPath(dataDir, convId, settings);
  ensureDir(path.dirname(outPath));
  const includeOriginal = settings.paths.markdownExport.includeOriginal !== false;
  const locale = resolveEffectiveUiLocale(settings.uiLanguage, settings.targetLanguage);
  const rtlTarget = isRtlLanguage(settings.targetLanguage);
  const updatedAt = new Date().toLocaleString(locale, { hour12: false });

  const lines = [
    `# ${tBackend(locale, 'exportTitle', { convId })}`,
    '',
    `- ${tBackend(locale, 'exportTargetLang')}: \`${settings.targetLanguage}\``,
    `- ${tBackend(locale, 'exportUpdatedAt')}: ${updatedAt}`,
    `- ${tBackend(locale, 'exportStepCount', { count: stepRecords.length })}`,
    '',
    '---',
    '',
  ];

  for (const item of stepRecords) {
    const meta = [
      tBackend(locale, 'stepLabel', { stepIdx: item.stepIdx }),
      item.turnIndex ? tBackend(locale, 'turnLabel', { turnIndex: item.turnIndex }) : '',
      item.model || '',
      item.provider ? `${tBackend(locale, 'exportProvider')}: ${item.provider}` : '',
    ].filter(Boolean).join(' · ');

    lines.push(`## ${meta}`);
    if (item.userPromptPreview) {
      lines.push(`> ${tBackend(locale, 'exportPrompt')}: ${item.userPromptPreview}`);
      lines.push('');
    }
    if (item.translated) {
      lines.push(`### ${tBackend(locale, 'translatedLabel')}`);
      lines.push('');
      if (rtlTarget) {
        lines.push('<div dir="auto">', '', item.translated, '', '</div>');
      } else {
        lines.push(item.translated);
      }
      lines.push('');
    }
    if (includeOriginal && item.original && item.original !== item.translated) {
      lines.push(`### ${tBackend(locale, 'originalLabel')}`);
      lines.push('');
      lines.push(item.original);
      lines.push('');
    }
    lines.push('---', '');
  }

  atomicWriteText(outPath, lines.join('\n'), 0o644);
  return outPath;
}
