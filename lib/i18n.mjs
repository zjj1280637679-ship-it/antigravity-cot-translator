/**
 * Pure ESM multi-language catalog, locale resolution, provider language code
 * normalization, and localized backend templates for cot-translator.
 * Zero external dependencies.
 */

export const UI_LANGUAGES = [
  'auto',
  'zh-CN',
  'zh-TW',
  'en',
  'ja',
  'ko',
  'fr',
  'de',
  'es',
  'ru',
  'pt',
  'vi',
  'ar',
];

export const UI_LANGUAGE_OPTIONS = [
  { code: 'auto', label: 'Follow Target Language', nativeLabel: 'Auto' },
  { code: 'zh-CN', label: 'Simplified Chinese', nativeLabel: '简体中文' },
  { code: 'zh-TW', label: 'Traditional Chinese', nativeLabel: '繁體中文' },
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'ja', label: 'Japanese', nativeLabel: '日本語' },
  { code: 'ko', label: 'Korean', nativeLabel: '한국어' },
  { code: 'fr', label: 'French', nativeLabel: 'Français' },
  { code: 'de', label: 'German', nativeLabel: 'Deutsch' },
  { code: 'es', label: 'Spanish', nativeLabel: 'Español' },
  { code: 'ru', label: 'Russian', nativeLabel: 'Русский' },
  { code: 'pt', label: 'Portuguese', nativeLabel: 'Português' },
  { code: 'vi', label: 'Vietnamese', nativeLabel: 'Tiếng Việt' },
  { code: 'ar', label: 'Arabic', nativeLabel: 'العربية' },
];

export const TARGET_LANGUAGE_PRESETS = [
  { code: 'zh-Hans', label: '简体中文 (zh-Hans)', nativeLabel: '简体中文', englishName: 'Simplified Chinese', bingCode: 'zh-Hans', googleCode: 'zh-CN', rtl: false },
  { code: 'zh-Hant', label: '繁體中文 (zh-Hant)', nativeLabel: '繁體中文', englishName: 'Traditional Chinese', bingCode: 'zh-Hant', googleCode: 'zh-TW', rtl: false },
  { code: 'en', label: 'English (en)', nativeLabel: 'English', englishName: 'English', bingCode: 'en', googleCode: 'en', rtl: false },
  { code: 'ja', label: '日本語 (ja)', nativeLabel: '日本語', englishName: 'Japanese', bingCode: 'ja', googleCode: 'ja', rtl: false },
  { code: 'ko', label: '한국어 (ko)', nativeLabel: '한국어', englishName: 'Korean', bingCode: 'ko', googleCode: 'ko', rtl: false },
  { code: 'fr', label: 'Français (fr)', nativeLabel: 'Français', englishName: 'French', bingCode: 'fr', googleCode: 'fr', rtl: false },
  { code: 'de', label: 'Deutsch (de)', nativeLabel: 'Deutsch', englishName: 'German', bingCode: 'de', googleCode: 'de', rtl: false },
  { code: 'es', label: 'Español (es)', nativeLabel: 'Español', englishName: 'Spanish', bingCode: 'es', googleCode: 'es', rtl: false },
  { code: 'ru', label: 'Русский (ru)', nativeLabel: 'Русский', englishName: 'Russian', bingCode: 'ru', googleCode: 'ru', rtl: false },
  { code: 'pt', label: 'Português (pt)', nativeLabel: 'Português', englishName: 'Portuguese', bingCode: 'pt', googleCode: 'pt', rtl: false },
  { code: 'vi', label: 'Tiếng Việt (vi)', nativeLabel: 'Tiếng Việt', englishName: 'Vietnamese', bingCode: 'vi', googleCode: 'vi', rtl: false },
  { code: 'ar', label: 'العربية (ar)', nativeLabel: 'العربية', englishName: 'Arabic', bingCode: 'ar', googleCode: 'ar', rtl: true },
];

export const SOURCE_LANGUAGE_PRESETS = [
  { code: 'auto', label: 'Auto Detect', nativeLabel: 'Auto', englishName: 'Auto Detect', bingCode: '', googleCode: 'auto', rtl: false },
  ...TARGET_LANGUAGE_PRESETS,
];

const SUPPORTED_UI_LOCALES = new Set([
  'zh-CN',
  'zh-TW',
  'en',
  'ja',
  'ko',
  'fr',
  'de',
  'es',
  'ru',
  'pt',
  'vi',
  'ar',
]);
const RTL_BASE_CODES = new Set(['ar', 'he', 'iw', 'fa', 'ur', 'ps', 'sd', 'yi', 'ug', 'dv', 'ckb']);

const PRESET_BY_LOWER = new Map();
for (const preset of TARGET_LANGUAGE_PRESETS) {
  PRESET_BY_LOWER.set(preset.code.toLowerCase(), preset);
  PRESET_BY_LOWER.set(preset.bingCode.toLowerCase(), preset);
  PRESET_BY_LOWER.set(preset.googleCode.toLowerCase(), preset);
}

/**
 * Map a target language / BCP-47 tag to one of the 12 supported UI locales,
 * or null if it does not match any of the 12 presets.
 */
export function targetLangToUiLocale(targetLanguage) {
  const lower = String(targetLanguage || '').trim().toLowerCase().replace(/_/g, '-');
  if (!lower || lower === 'auto') return null;
  if (
    lower === 'zh-tw' ||
    lower === 'zh-hk' ||
    lower === 'zh-mo' ||
    lower === 'zh-hant' ||
    lower.startsWith('zh-hant-') ||
    lower.startsWith('zh-tw-') ||
    lower.startsWith('zh-hk-') ||
    lower.startsWith('zh-mo-')
  ) {
    return 'zh-TW';
  }
  if (lower === 'zh' || lower.startsWith('zh-')) return 'zh-CN';
  if (lower === 'en' || lower.startsWith('en-')) return 'en';
  if (lower === 'ja' || lower.startsWith('ja-')) return 'ja';
  if (lower === 'ko' || lower.startsWith('ko-')) return 'ko';
  if (lower === 'fr' || lower.startsWith('fr-')) return 'fr';
  if (lower === 'de' || lower.startsWith('de-')) return 'de';
  if (lower === 'es' || lower.startsWith('es-')) return 'es';
  if (lower === 'ru' || lower.startsWith('ru-')) return 'ru';
  if (lower === 'pt' || lower.startsWith('pt-')) return 'pt';
  if (lower === 'vi' || lower.startsWith('vi-')) return 'vi';
  if (lower === 'ar' || lower.startsWith('ar-')) return 'ar';
  return null;
}

/**
 * Resolve effective UI locale into one of the 12 supported UI locales.
 * Order:
 * 1) Explicit non-'auto' uiLanguage
 * 2) targetLanguage via targetLangToUiLocale() (when uiLanguage === 'auto' or empty)
 * 3) acceptLanguage fallback (only when targetLanguage is a custom tag outside the 12 presets)
 * 4) 'en' fallback
 */
export function resolveEffectiveUiLocale(uiLanguage, targetLanguage = 'zh-Hans', acceptLanguage = '') {
  const explicit = String(uiLanguage || 'auto').trim();
  if (SUPPORTED_UI_LOCALES.has(explicit)) return explicit;
  if (explicit && explicit !== 'auto') {
    const mapped = targetLangToUiLocale(explicit);
    if (mapped) return mapped;
  }

  const fromTarget = targetLangToUiLocale(targetLanguage);
  if (fromTarget) return fromTarget;

  if (typeof acceptLanguage === 'string' && acceptLanguage.trim()) {
    const parts = acceptLanguage.split(',');
    for (const part of parts) {
      const tag = part.split(';')[0].trim();
      const mapped = targetLangToUiLocale(tag);
      if (mapped) return mapped;
    }
  }

  return 'en';
}

/**
 * Normalize a language tag to a provider-specific language code.
 * Unknown custom BCP-47 tags pass through safely.
 */
export function normalizeProviderLangCode(langTag, providerId, isSource = false) {
  const trimmed = String(langTag ?? '').trim();
  const lower = trimmed.toLowerCase().replace(/_/g, '-');

  if (!trimmed || lower === 'auto' || lower === 'auto-detect') {
    if (isSource) {
      if (providerId === 'bing') return '';
      return 'auto';
    }
    return providerId === 'google' ? 'zh-CN' : 'zh-Hans';
  }

  if (
    lower === 'zh' ||
    lower === 'zh-cn' ||
    lower === 'zh-sg' ||
    lower === 'zh-hans' ||
    lower.startsWith('zh-hans-')
  ) {
    return providerId === 'google' ? 'zh-CN' : 'zh-Hans';
  }

  if (
    lower === 'zh-tw' ||
    lower === 'zh-hk' ||
    lower === 'zh-mo' ||
    lower === 'zh-hant' ||
    lower.startsWith('zh-hant-')
  ) {
    return providerId === 'google' ? 'zh-TW' : 'zh-Hant';
  }

  const preset = PRESET_BY_LOWER.get(lower);
  if (preset) {
    return providerId === 'google' ? preset.googleCode : preset.bingCode;
  }

  // Pass through custom BCP-47 tags safely
  return trimmed;
}

/**
 * Human-readable target language description for LLM system prompts.
 */
export function describeTargetLanguage(langTag) {
  const trimmed = String(langTag || 'zh-Hans').trim();
  const lower = trimmed.toLowerCase().replace(/_/g, '-');
  let preset = PRESET_BY_LOWER.get(lower);
  if (!preset) {
    if (lower === 'zh' || lower === 'zh-sg' || lower.startsWith('zh-hans-')) {
      preset = PRESET_BY_LOWER.get('zh-hans');
    } else if (lower === 'zh-hk' || lower === 'zh-mo' || lower.startsWith('zh-hant-')) {
      preset = PRESET_BY_LOWER.get('zh-hant');
    } else {
      const base = lower.split('-')[0];
      preset = PRESET_BY_LOWER.get(base);
    }
  }
  if (!preset) return trimmed;
  if (preset.englishName === preset.nativeLabel) {
    return `${preset.englishName} (${preset.code})`;
  }
  return `${preset.englishName} / ${preset.nativeLabel} (${preset.code})`;
}

/**
 * Whether a target language is predominantly right-to-left (RTL).
 */
export function isRtlLanguage(langTag) {
  const lower = String(langTag || '').trim().toLowerCase().replace(/_/g, '-');
  if (!lower) return false;
  const preset = PRESET_BY_LOWER.get(lower);
  if (preset) return Boolean(preset.rtl);
  const base = lower.split('-')[0];
  return RTL_BASE_CODES.has(base);
}

const BACKEND_STRINGS = {
  'zh-CN': {
    inlineHeader: '思考译文 · Step {{stepIdx}}',
    turnSummaryHeader: '本回合思考译文汇总（共 {{count}} 步）',
    originalLabel: '原文',
    translatedLabel: '译文',
    toolsLabel: '工具',
    stepLabel: 'Step {{stepIdx}}',
    turnLabel: 'Turn {{turnIndex}}',
    providerFallbackLabel: '译文',
    exportTitle: '思考过程翻译归档 ({{convId}})',
    exportTargetLang: '目标语言',
    exportUpdatedAt: '更新时间',
    exportStepCount: '共 {{count}} 个思考步骤',
    exportProvider: '译源',
    exportPrompt: '提问',
  },
  'zh-TW': {
    inlineHeader: '思考譯文 · Step {{stepIdx}}',
    turnSummaryHeader: '本回合思考譯文彙總（共 {{count}} 步）',
    originalLabel: '原文',
    translatedLabel: '譯文',
    toolsLabel: '工具',
    stepLabel: 'Step {{stepIdx}}',
    turnLabel: 'Turn {{turnIndex}}',
    providerFallbackLabel: '譯文',
    exportTitle: '思考過程翻譯歸檔 ({{convId}})',
    exportTargetLang: '目標語言',
    exportUpdatedAt: '更新時間',
    exportStepCount: '共 {{count}} 個思考步驟',
    exportProvider: '譯源',
    exportPrompt: '提問',
  },
  en: {
    inlineHeader: 'Thinking Translation · Step {{stepIdx}}',
    turnSummaryHeader: 'Turn Thinking Summary ({{count}} steps)',
    originalLabel: 'Original',
    translatedLabel: 'Translation',
    toolsLabel: 'Tools',
    stepLabel: 'Step {{stepIdx}}',
    turnLabel: 'Turn {{turnIndex}}',
    providerFallbackLabel: 'Translated',
    exportTitle: 'Thinking Translation Archive ({{convId}})',
    exportTargetLang: 'Target Language',
    exportUpdatedAt: 'Updated At',
    exportStepCount: '{{count}} thinking steps total',
    exportProvider: 'Provider',
    exportPrompt: 'Prompt',
  },
  ja: {
    inlineHeader: '思考翻訳 · Step {{stepIdx}}',
    turnSummaryHeader: '今ターンの思考翻訳まとめ（全 {{count}} ステップ）',
    originalLabel: '原文',
    translatedLabel: '翻訳',
    toolsLabel: 'ツール',
    stepLabel: 'Step {{stepIdx}}',
    turnLabel: 'Turn {{turnIndex}}',
    providerFallbackLabel: '翻訳',
    exportTitle: '思考プロセス翻訳アーカイブ ({{convId}})',
    exportTargetLang: '翻訳先言語',
    exportUpdatedAt: '更新日時',
    exportStepCount: '全 {{count}} 思考ステップ',
    exportProvider: 'エンジン',
    exportPrompt: '質問',
  },
  ko: {
    inlineHeader: '사고 번역 · Step {{stepIdx}}',
    turnSummaryHeader: '이번 턴 사고 번역 요약 (총 {{count}}단계)',
    originalLabel: '원문',
    translatedLabel: '번역',
    toolsLabel: '도구',
    stepLabel: 'Step {{stepIdx}}',
    turnLabel: 'Turn {{turnIndex}}',
    providerFallbackLabel: '번역',
    exportTitle: '사고 과정 번역 아카이브 ({{convId}})',
    exportTargetLang: '대상 언어',
    exportUpdatedAt: '업데이트 시각',
    exportStepCount: '총 {{count}}개 사고 단계',
    exportProvider: '번역 엔진',
    exportPrompt: '질문',
  },
  fr: {
    inlineHeader: 'Traduction de réflexion · Étape {{stepIdx}}',
    turnSummaryHeader: 'Résumé de réflexion du tour ({{count}} étapes)',
    originalLabel: 'Original',
    translatedLabel: 'Traduction',
    toolsLabel: 'Outils',
    stepLabel: 'Étape {{stepIdx}}',
    turnLabel: 'Tour {{turnIndex}}',
    providerFallbackLabel: 'Traduit',
    exportTitle: 'Archive de traduction de réflexion ({{convId}})',
    exportTargetLang: 'Langue cible',
    exportUpdatedAt: 'Mis à jour le',
    exportStepCount: '{{count}} étapes de réflexion au total',
    exportProvider: 'Moteur',
    exportPrompt: 'Question',
  },
  de: {
    inlineHeader: 'Denkprozess-Übersetzung · Schritt {{stepIdx}}',
    turnSummaryHeader: 'Denkprozess-Zusammenfassung ({{count}} Schritte)',
    originalLabel: 'Original',
    translatedLabel: 'Übersetzung',
    toolsLabel: 'Werkzeuge',
    stepLabel: 'Schritt {{stepIdx}}',
    turnLabel: 'Runde {{turnIndex}}',
    providerFallbackLabel: 'Übersetzt',
    exportTitle: 'Denkprozess-Übersetzungsarchiv ({{convId}})',
    exportTargetLang: 'Zielsprache',
    exportUpdatedAt: 'Aktualisiert am',
    exportStepCount: 'Insgesamt {{count}} Denkschritte',
    exportProvider: 'Anbieter',
    exportPrompt: 'Anfrage',
  },
  es: {
    inlineHeader: 'Traducción de razonamiento · Paso {{stepIdx}}',
    turnSummaryHeader: 'Resumen de razonamiento del turno ({{count}} pasos)',
    originalLabel: 'Original',
    translatedLabel: 'Traducción',
    toolsLabel: 'Herramientas',
    stepLabel: 'Paso {{stepIdx}}',
    turnLabel: 'Turno {{turnIndex}}',
    providerFallbackLabel: 'Traducido',
    exportTitle: 'Archivo de traducción de razonamiento ({{convId}})',
    exportTargetLang: 'Idioma de destino',
    exportUpdatedAt: 'Actualizado el',
    exportStepCount: '{{count}} pasos de razonamiento en total',
    exportProvider: 'Proveedor',
    exportPrompt: 'Consulta',
  },
  ru: {
    inlineHeader: 'Перевод размышлений · Шаг {{stepIdx}}',
    turnSummaryHeader: 'Сводка размышлений хода (всего {{count}} шагов)',
    originalLabel: 'Оригинал',
    translatedLabel: 'Перевод',
    toolsLabel: 'Инструменты',
    stepLabel: 'Шаг {{stepIdx}}',
    turnLabel: 'Ход {{turnIndex}}',
    providerFallbackLabel: 'Перевод',
    exportTitle: 'Архив переводов размышлений ({{convId}})',
    exportTargetLang: 'Целевой язык',
    exportUpdatedAt: 'Обновлено',
    exportStepCount: 'Всего шагов размышлений: {{count}}',
    exportProvider: 'Провайдер',
    exportPrompt: 'Запрос',
  },
  pt: {
    inlineHeader: 'Tradução de raciocínio · Etapa {{stepIdx}}',
    turnSummaryHeader: 'Resumo do raciocínio do turno ({{count}} etapas)',
    originalLabel: 'Original',
    translatedLabel: 'Tradução',
    toolsLabel: 'Ferramentas',
    stepLabel: 'Etapa {{stepIdx}}',
    turnLabel: 'Turno {{turnIndex}}',
    providerFallbackLabel: 'Traduzido',
    exportTitle: 'Arquivo de tradução de raciocínio ({{convId}})',
    exportTargetLang: 'Idioma de destino',
    exportUpdatedAt: 'Atualizado em',
    exportStepCount: '{{count}} etapas de raciocínio no total',
    exportProvider: 'Provedor',
    exportPrompt: 'Pergunta',
  },
  vi: {
    inlineHeader: 'Bản dịch suy luận · Bước {{stepIdx}}',
    turnSummaryHeader: 'Tóm tắt suy luận lượt này ({{count}} bước)',
    originalLabel: 'Bản gốc',
    translatedLabel: 'Bản dịch',
    toolsLabel: 'Công cụ',
    stepLabel: 'Bước {{stepIdx}}',
    turnLabel: 'Lượt {{turnIndex}}',
    providerFallbackLabel: 'Đã dịch',
    exportTitle: 'Lưu trữ bản dịch suy luận ({{convId}})',
    exportTargetLang: 'Ngôn ngữ đích',
    exportUpdatedAt: 'Cập nhật lúc',
    exportStepCount: 'Tổng cộng {{count}} bước suy luận',
    exportProvider: 'Nguồn dịch',
    exportPrompt: 'Câu hỏi',
  },
  ar: {
    inlineHeader: 'ترجمة التفكير · الخطوة {{stepIdx}}',
    turnSummaryHeader: 'ملخص تفكير الجولة ({{count}} خطوات)',
    originalLabel: 'الأصل',
    translatedLabel: 'الترجمة',
    toolsLabel: 'الأدوات',
    stepLabel: 'الخطوة {{stepIdx}}',
    turnLabel: 'الجولة {{turnIndex}}',
    providerFallbackLabel: 'مترجم',
    exportTitle: 'أرشيف ترجمة التفكير ({{convId}})',
    exportTargetLang: 'اللغة المستهدفة',
    exportUpdatedAt: 'وقت التحديث',
    exportStepCount: 'إجمالي {{count}} خطوة تفكير',
    exportProvider: 'المزوّد',
    exportPrompt: 'السؤال',
  },
};

/**
 * Localized string formatter for hooks/hook.mjs and lib/exporter.mjs.
 */
export function tBackend(locale, key, vars = {}) {
  const effective = SUPPORTED_UI_LOCALES.has(locale) ? locale : resolveEffectiveUiLocale(locale);
  const table = BACKEND_STRINGS[effective] || BACKEND_STRINGS.en;
  const raw = table[key] ?? BACKEND_STRINGS.en[key] ?? key;
  return String(raw).replace(/\{\{(\w+)\}\}/g, (_, k) => (vars && vars[k] !== undefined && vars[k] !== null ? String(vars[k]) : ''));
}
