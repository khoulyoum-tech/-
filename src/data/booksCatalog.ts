import { IslamicBook } from '../types';
import { BOOKS_IBN_TAYMIYYAH_AND_QAYYIM } from './booksIbnTaymiyyahAndQayyim';
import { BOOKS_HADITH_AND_HISTORY } from './booksHadithAndHistory';
import { BOOKS_TAFSIR_FIQH_TAZKIYAH } from './booksTafsirFiqhTazkiyah';
import { BOOKS_FAWZAN_ALBANI_AND_MORE } from './booksFawzanAlbaniAndMore';
import { BOOKS_EXTENDED_2027 } from './booksExtended2027';

// 316+ curated trilingual Islamic books including 2027 Tawhid, Asma al-Husna & Creed editions
export const EXTENDED_ISLAMIC_BOOKS: IslamicBook[] = [
  ...BOOKS_EXTENDED_2027,
  ...BOOKS_IBN_TAYMIYYAH_AND_QAYYIM,
  ...BOOKS_HADITH_AND_HISTORY,
  ...BOOKS_TAFSIR_FIQH_TAZKIYAH,
  ...BOOKS_FAWZAN_ALBANI_AND_MORE,
];
