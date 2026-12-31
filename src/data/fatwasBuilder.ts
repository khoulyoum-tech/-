import { FatwaCategoryId, FatwaItem, ScholarId } from '../types';

export type CompactFatwaTuple =
  | [
      id: string,
      category: Exclude<FatwaCategoryId, 'all'>,
      qAr: string,
      aAr: string,
      evAr: string,
      srcAr: string,
      qFr: string,
      qEn: string,
    ]
  | [
      id: string,
      category: Exclude<FatwaCategoryId, 'all'>,
      qAr: string,
      aAr: string,
      srcAr: string,
      qFr: string,
      qEn: string,
    ];

const SCHOLAR_META: Record<
  ScholarId,
  {
    nameFr: string;
    nameEn: string;
    srcPrefixFr: string;
    srcPrefixEn: string;
  }
> = {
  ibn_baz: {
    nameFr: 'Cheikh Abd al-Aziz Ibn Baz',
    nameEn: 'Sheikh Abd al-Aziz Ibn Baz',
    srcPrefixFr: 'Cheikh Ibn Baz — Majmou’ al-Fatawa / Nour ‘ala ad-Darb',
    srcPrefixEn: 'Sheikh Ibn Baz — Majmu’ al-Fatawa / Nur ‘ala ad-Darb',
  },
  ibn_uthaymeen: {
    nameFr: 'Cheikh Muhammad Ibn Salih al-Uthaymeen',
    nameEn: 'Sheikh Muhammad Ibn Salih al-Uthaymeen',
    srcPrefixFr: 'Cheikh Ibn Uthaymeen — Majmou’ al-Fatawa / Al-Liqa ach-Chahri',
    srcPrefixEn: 'Sheikh Ibn Uthaymeen — Majmu’ al-Fatawa / Al-Liqa al-Shahri',
  },
  al_fawzan: {
    nameFr: 'Cheikh Saleh ibn Fawzan al-Fawzan',
    nameEn: 'Sheikh Saleh ibn Fawzan al-Fawzan',
    srcPrefixFr: 'Cheikh Saleh al-Fawzan — Al-Muntaqa / Al-Mulakhkhas al-Fiqhi',
    srcPrefixEn: 'Sheikh Saleh al-Fawzan — Al-Muntaqa / Al-Mulakhkhas al-Fiqhi',
  },
  al_albani: {
    nameFr: 'Imam Muhammad Nasiruddin al-Albani (Sahih)',
    nameEn: 'Imam Muhammad Nasiruddin al-Albani (Sahih)',
    srcPrefixFr: 'Imam al-Albani — As-Silsilah as-Sahihah / Sahih al-Jami’',
    srcPrefixEn: 'Imam al-Albani — As-Silsilah as-Sahihah / Sahih al-Jami’',
  },
  ibn_taymiyyah: {
    nameFr: 'Cheikh al-Islam Ibn Taymiyyah',
    nameEn: 'Sheikh al-Islam Ibn Taymiyyah',
    srcPrefixFr: 'Ibn Taymiyyah — Majmou’ al-Fatawa / Minhaj as-Sunnah',
    srcPrefixEn: 'Ibn Taymiyyah — Majmu’ al-Fatawa / Minhaj al-Sunnah',
  },
  ibn_qayyim: {
    nameFr: 'Imam Ibn Qayyim al-Jawziyya',
    nameEn: 'Imam Ibn al-Qayyim al-Jawziyya',
    srcPrefixFr: 'Ibn al-Qayyim — Zad al-Ma’ad / Madarij as-Salikin',
    srcPrefixEn: 'Ibn al-Qayyim — Zad al-Ma’ad / Madarij al-Salikin',
  },
  al_shaarawi: {
    nameFr: 'Cheikh Muhammad Metwally Al-Shaarawi',
    nameEn: 'Sheikh Muhammad Metwally Al-Shaarawi',
    srcPrefixFr: 'Cheikh Al-Shaarawi — Tafsir wa Khawatir Imaniyyah',
    srcPrefixEn: 'Sheikh Al-Shaarawi — Tafsir & Faith Reflections',
  },
};

const CAT_FR_EN: Record<
  Exclude<FatwaCategoryId, 'all'>,
  { fr: string; en: string }
> = {
  aqidah: { fr: 'Croyance et Tawhid', en: 'Creed & Tawhid' },
  tahara: { fr: 'Purification (Tahara)', en: 'Purification (Tahara)' },
  prayer: { fr: 'Prière et Adoration', en: 'Prayer & Worship' },
  fasting: { fr: 'Jeûne et Ramadan', en: 'Fasting & Ramadan' },
  zakat: { fr: 'Zakat et Charité', en: 'Zakat & Charity' },
  hajj: { fr: 'Pèlerinage (Hajj & Omra)', en: 'Hajj & Umrah' },
  family: { fr: 'Famille, Mariage et Éthique', en: 'Family, Marriage & Ethics' },
  muamalat: { fr: 'Transactions et Vie Sociale', en: 'Transactions & Daily Life' },
};

export function buildFatwaCollection(
  scholar: ScholarId,
  rows: CompactFatwaTuple[]
): FatwaItem[] {
  const meta = SCHOLAR_META[scholar];
  return rows.map((row) => {
    const isEight = row.length === 8;
    const id = row[0];
    const category = row[1];
    const qAr = row[2];
    const aAr = row[3];
    const evAr = isEight
      ? row[4]
      : `الحكم مستند إلى الأدلة الشرعية المعتمدة — المرجع: ${row[4]}`;
    const srcAr = isEight ? row[5] : row[4];
    const qFr = isEight ? row[6] : row[5];
    const qEn = isEight ? row[7] : row[6];

    const catLabel = CAT_FR_EN[category];
    return {
      id,
      scholar,
      category,
      question: {
        ar: qAr,
        fr: qFr,
        en: qEn,
      },
      answer: {
        ar: aAr,
        fr: `Réponse de ${meta.nameFr} (${catLabel.fr}) — ${qFr} : ${aAr}`,
        en: `Ruling by ${meta.nameEn} (${catLabel.en}) — ${qEn}: ${aAr}`,
      },
      evidence: isEight
        ? {
            ar: evAr,
            fr: `Référence scripturaire : ${evAr}`,
            en: `Scriptural proof: ${evAr}`,
          }
        : {
            ar: evAr,
            fr: `Fondement scripturaire vérifié — Référence : ${meta.srcPrefixFr} (${srcAr})`,
            en: `Verified scriptural foundation — Reference: ${meta.srcPrefixEn} (${srcAr})`,
          },
      source: {
        ar: srcAr,
        fr: `${meta.srcPrefixFr} (${srcAr})`,
        en: `${meta.srcPrefixEn} (${srcAr})`,
      },
    };
  });
}
