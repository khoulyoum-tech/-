import React from 'react';
import { Language } from '../types';

export type TajweedRuleKind = 'waqf' | 'madd' | 'iqlab' | 'ghunnah';

export interface TajweedPalette {
  waqf: string;
  madd: string;
  iqlab: string;
  ghunnah: string;
}

export const TAJWEED_COLORS_DAY: TajweedPalette = {
  waqf: '#0E8A6D',     // Royal Emerald / Teal for Waqf stop marks
  madd: '#C82838',     // Ruby Crimson for Madd elongation
  iqlab: '#7C3AED',    // Royal Violet for Iqlab (Noon -> Meem before Ba)
  ghunnah: '#0284C7',  // Deep Azure for Ghunnah (Noon/Meem Mushaddadah)
};

export const TAJWEED_COLORS_NIGHT: TajweedPalette = {
  waqf: '#34D399',
  madd: '#FB7185',
  iqlab: '#C084FC',
  ghunnah: '#38BDF8',
};

const WAQF_CHAR_DESC: Record<string, Record<Language, string>> = {
  '\u06D6': { ar: 'صلے (الوصل أولى مع جواز الوقف)', fr: 'Sila (continuer préférable)', en: 'Sila (continuing preferred)' },
  '\u06D7': { ar: 'قلے (الوقف أولى مع جواز الوصل)', fr: 'Qila (pause préférable)', en: 'Qila (pausing preferred)' },
  '\u06D8': { ar: 'مـ (وقف لازم)', fr: 'Waqf Lazim (pause obligatoire)', en: 'Waqf Lazim (mandatory pause)' },
  '\u06D9': { ar: 'لا (لا تقف هنا)', fr: 'La Waqf (ne pas s’arrêter)', en: 'La Waqf (do not stop)' },
  '\u06DA': { ar: 'ج (وقف جائز مستوي الطرفين)', fr: 'Jim (pause facultative)', en: 'Jim (permissible pause)' },
  '\u06DB': { ar: 'ۛ (وقف المعانقة — يوقف على أحد الموضعين)', fr: 'Mu’anaqah (pause à l’un des deux)', en: 'Mu’anaqah (stop at one of the two)' },
  '\u06DC': { ar: 'سكتة لطيفة أو علامة وقف', fr: 'Saktah / signe de pause', en: 'Saktah / pause mark' },
};

const WAQF_REGEX = /([\u06D6-\u06DC])/g;
const WAQF_TEST = /[\u06D6-\u06DC]/;
const IQLAB_SMALL_MEEM = /[\u06E2\u06ED]/;
const MADD_TRIGGER = /\u0653|[\u0627\u0648\u064A\u0670\u06E5\u06E6]\s*[\u0621\u0623\u0625\u0624\u0626]|[\u0627\u0648\u064A\u0670][^\s]*\u0651/;
const GHUNNAH_TRIGGER = /[\u0646\u0645]\u0651/;

// Strip Arabic diacritics slightly to check cross-word Iqlab (Noon Sakinah or Tanween followed by Ba)
const TANWEEN_OR_NOON_END = /(\u0646\u0652|\u0646|\u064B|\u064C|\u064D)[\u06D6-\u06ED]*$/;
const STARTS_WITH_BA = /^\u0628/;

export interface AyahTajweedAnalysis {
  waqfCount: number;
  maddCount: number;
  iqlabCount: number;
  ghunnahCount: number;
  waqfDetails: string[];
}

export function analyzeAyahTajweed(text: string, language: Language): AyahTajweedAnalysis {
  const tokens = text.trim().split(/\s+/);
  let waqfCount = 0;
  let maddCount = 0;
  let iqlabCount = 0;
  let ghunnahCount = 0;
  const waqfSet = new Set<string>();

  for (let i = 0; i < tokens.length; i++) {
    const word = tokens[i];
    const nextWord = tokens[i + 1] || '';

    for (const ch of word) {
      if (WAQF_CHAR_DESC[ch]) {
        waqfCount++;
        waqfSet.add(WAQF_CHAR_DESC[ch][language]);
      }
    }

    const hasInlineIqlab =
      IQLAB_SMALL_MEEM.test(word) ||
      /\u0646\u0652?\u0628/.test(word) ||
      (TANWEEN_OR_NOON_END.test(word) && STARTS_WITH_BA.test(nextWord));
    if (hasInlineIqlab) iqlabCount++;

    if (MADD_TRIGGER.test(word)) maddCount++;
    if (GHUNNAH_TRIGGER.test(word)) ghunnahCount++;
  }

  return {
    waqfCount,
    maddCount,
    iqlabCount,
    ghunnahCount,
    waqfDetails: Array.from(waqfSet),
  };
}

export function renderTajweedText(
  text: string,
  palette: TajweedPalette,
  language: Language,
  options?: { showTajweed?: boolean; showWaqf?: boolean; colorizeHarakat?: boolean }
): React.ReactNode {
  const showTajweed = options?.showTajweed ?? true;
  const showWaqf = options?.showWaqf ?? true;
  const colorizeHarakat = options?.colorizeHarakat ?? false;

  if (!showTajweed && !showWaqf && !colorizeHarakat) {
    return text.replace(WAQF_REGEX, '');
  }

  const words = text.split(/(\s+)/);
  const nonSpaceWords = text.trim().split(/\s+/);
  let wordIndex = -1;

  return words.map((segment, idx) => {
    if (!segment) return null;
    if (/^\s+$/.test(segment)) {
      return <React.Fragment key={idx}>{segment}</React.Fragment>;
    }

    wordIndex++;
    const nextWord = nonSpaceWords[wordIndex + 1] || '';

    // Split standalone Waqf marks so they can be shown/hidden or styled independently
    if (WAQF_TEST.test(segment)) {
      const parts = segment.split(WAQF_REGEX);
      return (
        <React.Fragment key={idx}>
          {parts.map((part, pIdx) => {
            if (!part) return null;
            if (WAQF_CHAR_DESC[part]) {
              if (!showWaqf) return null;
              return (
                <span
                  key={`${idx}-w-${pIdx}`}
                  title={WAQF_CHAR_DESC[part][language]}
                  className="font-bold mx-0.5 select-none"
                  style={{ color: showTajweed ? palette.waqf : 'inherit' }}
                >
                  {part}
                </span>
              );
            }
            return (
              <React.Fragment key={`${idx}-t-${pIdx}`}>
                {showTajweed || colorizeHarakat
                  ? colorWordByRule(part, nextWord, palette, language, { showTajweed, colorizeHarakat })
                  : part}
              </React.Fragment>
            );
          })}
        </React.Fragment>
      );
    }

    return (
      <React.Fragment key={idx}>
        {showTajweed || colorizeHarakat
          ? colorWordByRule(segment, nextWord, palette, language, { showTajweed, colorizeHarakat })
          : segment}
      </React.Fragment>
    );
  });
}

const HARAKAT_SPLIT_REGEX = /([\u064B-\u0655\u0670\u06E5\u06E6]+)/g;
const HARAKAT_CHAR_REGEX = /^[\u064B-\u0655\u0670\u06E5\u06E6]+$/;

function renderColoredHarakat(word: string, palette: TajweedPalette): React.ReactNode {
  const parts = word.split(HARAKAT_SPLIT_REGEX);
  return parts.map((p, i) => {
    if (!p) return null;
    if (!HARAKAT_CHAR_REGEX.test(p)) return p;
    const isMaddMark = /[\u0653\u0670\u06E5\u06E6]/.test(p);
    const isShadda = p.includes('\u0651');
    const isTanween = /[\u064B-\u064D]/.test(p);
    const color = isMaddMark
      ? palette.madd
      : isShadda
        ? palette.iqlab
        : isTanween
          ? palette.waqf
          : palette.ghunnah;
    return (
      <span key={i} style={{ color, fontWeight: 700 }}>
        {p}
      </span>
    );
  });
}

function colorWordByRule(
  word: string,
  nextWord: string,
  palette: TajweedPalette,
  language: Language,
  opts?: { showTajweed?: boolean; colorizeHarakat?: boolean }
): React.ReactNode {
  const showTajweed = opts?.showTajweed ?? true;
  const colorizeHarakat = opts?.colorizeHarakat ?? false;
  const renderedContent = colorizeHarakat ? renderColoredHarakat(word, palette) : word;

  if (!showTajweed) {
    return renderedContent;
  }

  const hasIqlab =
    IQLAB_SMALL_MEEM.test(word) ||
    /\u0646\u0652?\u0628/.test(word) ||
    (TANWEEN_OR_NOON_END.test(word) && STARTS_WITH_BA.test(nextWord));

  if (hasIqlab) {
    return (
      <span
        style={{
          color: palette.iqlab,
          textDecoration: 'underline',
          textDecorationStyle: 'dotted',
          textUnderlineOffset: '5px',
        }}
        title={
          language === 'ar'
            ? 'حكم الإقلاب (قلب النون الساكنة أو التنوين ميماً مخفاة بغنة عند الباء)'
            : language === 'fr'
              ? 'Iqlab (transformation en Mim devant Ba)'
              : 'Iqlab (Noor/Tanween merges into Meem before Ba)'
        }
      >
        {renderedContent}
      </span>
    );
  }

  if (MADD_TRIGGER.test(word)) {
    return (
      <span
        style={{ color: palette.madd }}
        title={
          language === 'ar'
            ? 'مد واجب / جائز / لازم (يمد 4–6 حركات)'
            : language === 'fr'
              ? 'Madd (prolongation 4–6 temps)'
              : 'Madd (Elongation 4–6 counts)'
        }
      >
        {renderedContent}
      </span>
    );
  }

  if (GHUNNAH_TRIGGER.test(word)) {
    return (
      <span
        style={{ color: palette.ghunnah }}
        title={
          language === 'ar'
            ? 'غنة النون والميم المشددتين (حركتان)'
            : language === 'fr'
              ? 'Ghounnah (nasalisation 2 temps)'
              : 'Ghunnah (nasal resonance 2 counts)'
        }
      >
        {renderedContent}
      </span>
    );
  }

  return renderedContent;
}
