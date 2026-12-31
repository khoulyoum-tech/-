/**
 * Content safety filters: completely exclude Israeli channels, outlets, and news headlines
 * from TV channels, radio stations, and breaking news tickers.
 */

export function normalizeArabicForFilter(text: string): string {
  return text
    .normalize('NFKC')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .toLowerCase();
}

export const ISRAELI_BLOCK_PATTERN =
  /(?:اسرائيل|الاسرائيلي(?:ه|ين|ون|ان|ات)?|اسرائيلي(?:ه|ين|ون|ان|ات)?|الاحتلال\s+الاسرائيلي|حكومه\s+الاحتلال|جيش\s+الاحتلال|الوزراء\s+الاسرائيليه|الكنيست|تل\s*ابيب|نتنياهو|ايزنكوت|غالانت|بن\s*غفير|سموتريتش|هاليفي|لابيد|لبيد|غانتس|هرتسوغ|هرتزوغ|موساد|القناه\s*(?:11|12|13|14)\s*الاسرائيليه|i24\s*news|i24news|kan\s*11|kan11|keshet\s*12|keshet|reshet\s*13|reshet|channel\s*(?:11|12|13|14)|israel|israeli|israelis|tel\s*aviv|netanyahu|eisenkot|gallant|smotrich|ben[\s-]*gvir|mossad|idf|\.il(?:\/|$|\?))/i;

export function isBlockedIsraeliText(text?: string | null): boolean {
  if (!text) return false;
  const normalized = normalizeArabicForFilter(text);
  return ISRAELI_BLOCK_PATTERN.test(normalized);
}

export function isBlockedIsraeliChannel(ch: {
  id?: string;
  name?: string;
  country?: string;
  officialUrl?: string;
  streamUrl?: string;
}): boolean {
  if (!ch) return false;
  const c = (ch.country || '').trim().toUpperCase();
  if (c === 'IL' || c === 'ISR') return true;
  if (
    isBlockedIsraeliText(ch.name) ||
    isBlockedIsraeliText(ch.country) ||
    isBlockedIsraeliText(ch.officialUrl) ||
    isBlockedIsraeliText(ch.streamUrl) ||
    isBlockedIsraeliText(ch.id)
  ) {
    return true;
  }
  return false;
}

export function filterCleanHeadlines<
  T extends { title?: string; source?: string; url?: string }
>(items: T[]): T[] {
  return items.filter(
    (item) =>
      !isBlockedIsraeliText(item.title) &&
      !isBlockedIsraeliText(item.source) &&
      !isBlockedIsraeliText(item.url)
  );
}
