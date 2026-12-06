/**
 * Paragraph-aware UTF-16 safe text chunker (ported from DeepSeek Harness
 * @deepseek-ai/dsh-experimental-client-ui-cot-translation/src/client/translation.ts)
 * plus multi-script language heuristics so reasoning already written in the
 * target language can optionally skip redundant translation.
 */

const PARAGRAPH_SEP_RE = /\r?\n(?:[\t ]*\r?\n)+/g;

// Exclusive Traditional-only vs Simplified-only high-frequency CJK characters (disjoint sets)
const TRAD_ONLY_RE = /[體國語學開關點線設譯這為與發後經實當過還進應將從會對說時來無書寫聽讀見觀題問機構統檢驗測試檔資庫網頁覽運執載儲顯隱飾調換簡個們麼裡鐘長門東車馬鳥魚電腦軟處備複雜難確認證輯碼編錯誤終結續級類項標籤記錄數據態狀變動啟閉選擇環連斷響請獲創刪舊雙單層屬導轉輸濾鍵盤圖畫風顏號寬邊滾條鏈徑夾權鑰緩競鎖異並]/g;
const SIMP_ONLY_RE = /[体国语学开关点线设译这为与发后经实当过还进应将从会对说时来无书写听读见观题问机构统检验测试档资库网页览运执载储显隐饰调换简个们么里钟长门东车马鸟鱼电脑软处备复杂难确认证辑码编错误终结续级类项标签记录数据态状变动启闭选择环连断响请获创删旧双单层属导转输滤键盘图画风颜号宽边滚条链径夹权钥缓竞锁异并]/g;

const EN_FUNCTION_WORDS_RE = /\b(the|and|to|of|in|is|for|that|with|we|let)\b/i;
const EN_EXCLUSIVE_RE = /\b(the|and|for|into|are|not|can|was|were|your|our|about|before|after|this|that|with|from|which|should|would|because|through|where|their|there|these|those|have|been|will)\b/gi;

const NON_ASCII_LATIN_DIACRITIC_RE = /[àâçéèêëîïôûùüÿñáíóúäößãõăđêôơưÀÂÇÉÈÊËÎÏÔÛÙÜŸÑÁÍÓÚÄÖÃÕĂĐÊÔƠƯàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/g;

const FR_STOPWORDS_RE = /\b(le|la|les|des|du|un|une|est|sont|pour|avec|dans|sur|nous|vous|que|qui|pas|mais|cette|ce|aux|être|avoir|très|aussi|donc|vérifier|fichier)\b/gi;
const FR_DIACRITICS_RE = /[àâçéèêëîïôûùüÿœæÀÂÇÉÈÊËÎÏÔÛÙÜŸŒÆ]/g;

const DE_STOPWORDS_RE = /\b(der|die|das|und|ist|sind|für|mit|auf|ein|eine|nicht|wir|sie|ich|auch|aber|oder|werden|wird|kann|über|nach|bei|vom|zum|zur|prüfen|datei)\b/gi;
const DE_DIACRITICS_RE = /[äöüßÄÖÜ]/g;

const ES_STOPWORDS_RE = /\b(el|la|los|las|de|del|que|en|por|para|con|una|uno|unos|es|son|como|pero|más|este|esta|estos|también|puede|debemos|vamos|verificar|archivo)\b/gi;
const ES_DIACRITICS_RE = /[ñáéíóúü¿¡ÑÁÉÍÓÚÜ]/g;

const PT_STOPWORDS_RE = /\b(os|as|de|do|da|dos|das|em|para|com|não|que|uma|um|por|como|mais|mas|também|está|estão|pode|vamos|isso|este|esta|verificar|arquivo)\b/gi;
const PT_DIACRITICS_RE = /[ãõçáàâéêíóôúÃÕÇÁÀÂÉÊÍÓÔÚ]/g;

const VI_STOPWORDS_RE = /\b(của|và|là|trong|cho|với|không|được|này|các|một|những|khi|để|nhưng|theo|đã|đang|sẽ|kiểm|tra|tệp)\b/gi;
const VI_DIACRITICS_RE = /[ăđơưĂĐƠƯảãạằắẳẵặầấẩẫậẻẽẹềếểễệỉĩịỏõọồốổỗộờớởỡợủũụừứửữựỳýỷỹỵ]/g;

/**
 * Split reasoning text into whitespace-preserving paragraphs and request-sized chunks.
 * Never slices inside a UTF-16 surrogate pair.
 * @param {string} text
 * @param {number} maxTextChars
 * @returns {Array<{ text: string, suffix: string }>}
 */
export function splitReasoningFragments(text, maxTextChars = 4000) {
  const source = String(text ?? '');
  if (!source) return [];
  const limit = Math.max(200, Number(maxTextChars) || 4000);
  const result = [];
  const separator = new RegExp(PARAGRAPH_SEP_RE.source, 'g');
  let start = 0;

  while (true) {
    const match = separator.exec(source);
    let remaining = source.slice(start, match ? match.index : source.length);

    while (remaining.length > limit) {
      let cut = limit;
      if (/[\uD800-\uDBFF]/.test(remaining.charAt(cut - 1))) {
        cut -= 1;
      }
      const whitespace = remaining.slice(0, cut).search(/\s+\S*$/);
      if (whitespace > 0) cut = whitespace;
      const chunk = remaining.slice(0, cut);
      remaining = remaining.slice(cut);
      const suffix = remaining.match(/^\s+/)?.[0] ?? '';
      remaining = remaining.slice(suffix.length);
      result.push({ text: chunk, suffix });
    }

    result.push({ text: remaining, suffix: match ? match[0] : '' });
    if (match === null) return result;
    start = match.index + match[0].length;
  }
}

function stripTechnicalNoise(text) {
  return String(text ?? '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]+`/g, ' ')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/\b[A-Za-z]:\\[^\s"'`<>|]+/g, ' ')
    .replace(/(?:^|[\s([{"'])(?:\.{0,2}\/[\w.@\-/]+|[\w.-]+\/[\w.@\-/]+)/g, ' ')
    .trim();
}

function countMatches(str, re) {
  const m = str.match(re);
  return m ? m.length : 0;
}

/**
 * Multi-script heuristic check: is the text already predominantly in the target language?
 * Strips code blocks, inline code, URLs, and file paths first so technical identifiers
 * do not skew script ratio measurements.
 */
export function isAlreadyInTargetLanguage(text, targetLanguage) {
  const cleaned = stripTechnicalNoise(text);
  if (!cleaned) return true;

  const totalLetters = countMatches(cleaned, /\p{L}/gu);
  if (totalLetters === 0) return true;

  const lang = String(targetLanguage || 'zh-Hans').trim().toLowerCase().replace(/_/g, '-');

  const cjk = countMatches(cleaned, /[\u4E00-\u9FFF\u3400-\u4DBF]/g);
  const kana = countMatches(cleaned, /[\u3040-\u30FF]/g);
  const hangul = countMatches(cleaned, /[\uAC00-\uD7AF]/g);
  const cyrillic = countMatches(cleaned, /[\u0400-\u04FF]/g);
  const arabic = countMatches(cleaned, /[\u0600-\u06FF]/g);
  const asciiLatin = countMatches(cleaned, /[A-Za-z]/g);
  const latinWords = countMatches(cleaned, /[A-Za-z]{2,}/g);

  // Chinese (Simplified vs Traditional aware)
  if (lang === 'zh' || lang.startsWith('zh-')) {
    // Japanese prose contains kana + kanji; do not confuse with Chinese
    if (kana / totalLetters >= 0.08) return false;

    const cjkRatio = cjk / totalLetters;
    const isPredominantlyCjk =
      cjkRatio >= 0.35 ||
      (cjk >= 8 && cjk >= latinWords * 1.4) ||
      (cjk > 0 && latinWords <= 2 && cjkRatio >= 0.25);

    if (!isPredominantlyCjk) return false;

    const tradCount = countMatches(cleaned, TRAD_ONLY_RE);
    const simpCount = countMatches(cleaned, SIMP_ONLY_RE);
    const isTargetTrad =
      lang === 'zh-hant' ||
      lang === 'zh-tw' ||
      lang === 'zh-hk' ||
      lang === 'zh-mo' ||
      lang.startsWith('zh-hant-') ||
      lang.startsWith('zh-tw-') ||
      lang.startsWith('zh-hk-') ||
      lang.startsWith('zh-mo-');

    if (isTargetTrad) {
      // If text has Simplified-specific characters, do NOT skip so it translates to Traditional
      if (simpCount > 0 && simpCount >= tradCount) return false;
      return true;
    }

    // Target is Simplified Chinese: if text has Traditional-specific characters, do NOT skip
    if (tradCount > 0 && tradCount >= simpCount) return false;
    return true;
  }

  // Japanese
  if (lang === 'ja' || lang.startsWith('ja-')) {
    return kana / totalLetters >= 0.08;
  }

  // Korean
  if (lang === 'ko' || lang.startsWith('ko-')) {
    return hangul / totalLetters >= 0.15;
  }

  // Russian
  if (lang === 'ru' || lang.startsWith('ru-')) {
    return cyrillic / totalLetters >= 0.25;
  }

  // Arabic
  if (lang === 'ar' || lang.startsWith('ar-')) {
    return arabic / totalLetters >= 0.25;
  }

  // English
  if (lang === 'en' || lang.startsWith('en-')) {
    const nonLatinRatio = (cjk + kana + hangul + cyrillic + arabic) / totalLetters;
    const diacriticRatio = countMatches(cleaned, NON_ASCII_LATIN_DIACRITIC_RE) / totalLetters;
    const asciiRatio = asciiLatin / totalLetters;
    return (
      nonLatinRatio < 0.03 &&
      diacriticRatio < 0.01 &&
      asciiRatio >= 0.7 &&
      latinWords >= 3 &&
      EN_FUNCTION_WORDS_RE.test(cleaned)
    );
  }

  // Latin-script European & Vietnamese languages: conservative checks so English CoT is never falsely skipped
  const nonLatinRatio = (cjk + kana + hangul + cyrillic + arabic) / totalLetters;
  if (nonLatinRatio >= 0.05) return false;
  const enExclusiveCount = countMatches(cleaned, EN_EXCLUSIVE_RE);

  if (lang === 'fr' || lang.startsWith('fr-')) {
    const frStop = countMatches(cleaned, FR_STOPWORDS_RE);
    const frDia = countMatches(cleaned, FR_DIACRITICS_RE);
    return frStop >= 2 && (frDia >= 1 || frStop >= 3) && enExclusiveCount < frStop;
  }

  if (lang === 'de' || lang.startsWith('de-')) {
    const deStop = countMatches(cleaned, DE_STOPWORDS_RE);
    const deDia = countMatches(cleaned, DE_DIACRITICS_RE);
    return deStop >= 2 && (deDia >= 1 || deStop >= 3) && enExclusiveCount < deStop;
  }

  if (lang === 'es' || lang.startsWith('es-')) {
    const esStop = countMatches(cleaned, ES_STOPWORDS_RE);
    const esDia = countMatches(cleaned, ES_DIACRITICS_RE);
    return esStop >= 2 && (esDia >= 1 || esStop >= 3) && enExclusiveCount < esStop;
  }

  if (lang === 'pt' || lang.startsWith('pt-')) {
    const ptStop = countMatches(cleaned, PT_STOPWORDS_RE);
    const ptDia = countMatches(cleaned, PT_DIACRITICS_RE);
    return ptStop >= 2 && (ptDia >= 1 || ptStop >= 3) && enExclusiveCount < ptStop;
  }

  if (lang === 'vi' || lang.startsWith('vi-')) {
    const viStop = countMatches(cleaned, VI_STOPWORDS_RE);
    const viDia = countMatches(cleaned, VI_DIACRITICS_RE);
    return (viDia >= 2 && enExclusiveCount <= viDia) || (viDia >= 1 && viStop >= 2 && enExclusiveCount < viStop);
  }

  return false;
}
