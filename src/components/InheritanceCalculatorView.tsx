import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  Copy,
  RotateCcw,
  Scale,
  Users,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';

interface InheritanceCalculatorViewProps {
  language: Language;
}

interface HeirShareRow {
  id: string;
  label: Record<Language, string>;
  count: number;
  fractionLabel: string;
  percentage: number;
  groupAmount: number;
  perPersonAmount: number;
  basis: Record<Language, string>;
}

interface BlockedHeirNote {
  label: Record<Language, string>;
  reason: Record<Language, string>;
}

export const InheritanceCalculatorView: React.FC<InheritanceCalculatorViewProps> = ({
  language,
}) => {
  const [grossEstate, setGrossEstate] = useState<number>(1200000);
  const [funeralCosts, setFuneralCosts] = useState<number>(0);
  const [debts, setDebts] = useState<number>(0);
  const [bequest, setBequest] = useState<number>(0);
  const [currencySym, setCurrencySym] = useState<string>('د.ج');

  const [deceasedGender, setDeceasedGender] = useState<'male' | 'female'>('male');
  const [hasSpouse, setHasSpouse] = useState<boolean>(true);
  const [wivesCount, setWivesCount] = useState<number>(1);
  const [hasFather, setHasFather] = useState<boolean>(true);
  const [hasMother, setHasMother] = useState<boolean>(true);
  const [hasGrandfather, setHasGrandfather] = useState<boolean>(false);
  const [hasGrandmother, setHasGrandmother] = useState<boolean>(false);

  const [sons, setSons] = useState<number>(1);
  const [daughters, setDaughters] = useState<number>(2);
  const [sonsOfSon, setSonsOfSon] = useState<number>(0);
  const [daughtersOfSon, setDaughtersOfSon] = useState<number>(0);

  const [fullBrothers, setFullBrothers] = useState<number>(0);
  const [fullSisters, setFullSisters] = useState<number>(0);
  const [paternalBrothers, setPaternalBrothers] = useState<number>(0);
  const [paternalSisters, setPaternalSisters] = useState<number>(0);
  const [maternalSiblings, setMaternalSiblings] = useState<number>(0);

  const [copiedReport, setCopiedReport] = useState(false);

  const calculation = useMemo(() => {
    const afterFuneralDebts = Math.max(0, grossEstate - funeralCosts - debts);
    const maxBequest = afterFuneralDebts / 3;
    const bequestExceeded = bequest > maxBequest && afterFuneralDebts > 0;
    const appliedBequest = Math.min(Math.max(0, bequest), maxBequest);
    const netEstate = Math.max(0, afterFuneralDebts - appliedBequest);

    // Effective presence flags after Hijb (Blocking Rules in Sunni Fara'id)
    const hasMaleDescendant = sons > 0 || sonsOfSon > 0;
    const hasAnyDescendant = sons > 0 || daughters > 0 || sonsOfSon > 0 || daughtersOfSon > 0;
    const totalSiblingsCount =
      fullBrothers + fullSisters + paternalBrothers + paternalSisters + maternalSiblings;

    const blocked: BlockedHeirNote[] = [];

    // Son's descendants blocked by Son
    const effSonsOfSon = sons > 0 ? 0 : sonsOfSon;
    const effDaughtersOfSon = sons > 0 ? 0 : daughtersOfSon;
    if (sons > 0 && (sonsOfSon > 0 || daughtersOfSon > 0)) {
      blocked.push({
        label: { ar: 'ابن الابن وبنت الابن', fr: 'Petits-enfants agnats', en: 'Son’s Children' },
        reason: { ar: 'محجوبون بالابن حجب حرمان', fr: 'Évincés par la présence du fils', en: 'Blocked by the presence of a Son' },
      });
    }

    // Paternal grandfather blocked by Father
    const effGrandfather = hasFather ? false : hasGrandfather;
    if (hasFather && hasGrandfather) {
      blocked.push({
        label: { ar: 'الجد لأب', fr: 'Grand-père paternel', en: 'Paternal Grandfather' },
        reason: { ar: 'محجوب بالأب', fr: 'Évincé par le père', en: 'Blocked by the Father' },
      });
    }

    // Grandmother blocked by Mother
    const effGrandmother = hasMother ? false : hasGrandmother;
    if (hasMother && hasGrandmother) {
      blocked.push({
        label: { ar: 'الجدة', fr: 'Grand-mère', en: 'Grandmother' },
        reason: { ar: 'محجوبة بالأم', fr: 'Évincée par la mère', en: 'Blocked by the Mother' },
      });
    }

    // Siblings blocked by Male Descendant or Father
    const blocksAllSiblings = hasMaleDescendant || hasFather;
    let effFullBro = blocksAllSiblings ? 0 : fullBrothers;
    let effFullSis = blocksAllSiblings ? 0 : fullSisters;
    let effPatBro = blocksAllSiblings || effFullBro > 0 ? 0 : paternalBrothers;
    let effPatSis = blocksAllSiblings || effFullBro > 0 ? 0 : paternalSisters;
    const effMatSib = blocksAllSiblings || effGrandfather || hasAnyDescendant ? 0 : maternalSiblings;

    if (blocksAllSiblings && totalSiblingsCount > 0) {
      blocked.push({
        label: { ar: 'الإخوة والأخوات', fr: 'Frères et sœurs', en: 'Siblings' },
        reason: {
          ar: hasMaleDescendant ? 'محجوبون بالفرع الوارث الذكر' : 'محجوبون بالأب',
          fr: hasMaleDescendant ? 'Évincés par le descendant mâle' : 'Évincés par le père',
          en: hasMaleDescendant ? 'Blocked by male descendant' : 'Blocked by the Father',
        },
      });
    } else {
      if (effFullBro > 0 && (paternalBrothers > 0 || paternalSisters > 0)) {
        blocked.push({
          label: { ar: 'الإخوة والأخوات لأب', fr: 'Frères/sœurs consanguins', en: 'Paternal Siblings' },
          reason: { ar: 'محجوبون بالأخ الشقيق', fr: 'Évincés par le frère germain', en: 'Blocked by Full Brother' },
        });
      }
      if (!blocksAllSiblings && (effGrandfather || hasAnyDescendant) && maternalSiblings > 0) {
        blocked.push({
          label: { ar: 'الإخوة والأخوات لأم', fr: 'Frères/sœurs utérins', en: 'Maternal Siblings' },
          reason: { ar: 'محجوبون بالفرع الوارث أو الجد', fr: 'Évincés par descendant ou grand-père', en: 'Blocked by descendant or grandfather' },
        });
      }
    }

    // Track fractional fixed shares (Fard) and residuary (Asabah) weights
    interface RawHeir {
      id: string;
      label: Record<Language, string>;
      count: number;
      fard: number; // fraction of estate (e.g. 0.5, 0.25)
      fardText: string;
      basis: Record<Language, string>;
      isSpouse?: boolean;
      asabahUnits?: number;
    }

    const rawHeirs: RawHeir[] = [];

    // 1. Spouse
    if (hasSpouse) {
      if (deceasedGender === 'female') {
        const share = hasAnyDescendant ? 0.25 : 0.5;
        rawHeirs.push({
          id: 'husband',
          label: { ar: 'الزوج', fr: 'Le Mari', en: 'Husband' },
          count: 1,
          fard: share,
          fardText: hasAnyDescendant ? '1/4' : '1/2',
          isSpouse: true,
          basis: {
            ar: hasAnyDescendant ? 'الربع لوجود الفرع الوارث (النساء: ١٢)' : 'النصف لعدم الفرع الوارث (النساء: ١٢)',
            fr: hasAnyDescendant ? '1/4 en présence de descendants (4:12)' : '1/2 sans descendants (4:12)',
            en: hasAnyDescendant ? '1/4 due to descendants (Quran 4:12)' : '1/2 with no descendants (Quran 4:12)',
          },
        });
      } else {
        const wCount = Math.max(1, Math.min(4, wivesCount));
        const share = hasAnyDescendant ? 0.125 : 0.25;
        rawHeirs.push({
          id: 'wives',
          label: { ar: wCount > 1 ? `الزوجات (${formatDigits(wCount)})` : 'الزوجة', fr: wCount > 1 ? `Épouses (${wCount})` : 'L’Épouse', en: wCount > 1 ? `Wives (${wCount})` : 'Wife' },
          count: wCount,
          fard: share,
          fardText: hasAnyDescendant ? '1/8' : '1/4',
          isSpouse: true,
          basis: {
            ar: hasAnyDescendant ? 'الثمن لوجود الفرع الوارث (النساء: ١٢)' : 'الربع لعدم الفرع الوارث (النساء: ١٢)',
            fr: hasAnyDescendant ? '1/8 en présence de descendants (4:12)' : '1/4 sans descendants (4:12)',
            en: hasAnyDescendant ? '1/8 due to descendants (Quran 4:12)' : '1/4 with no descendants (Quran 4:12)',
          },
        });
      }
    }

    // 2. Umariyyatan check (Spouse + Mother + Father only, no descendants, <2 siblings)
    const isUmariyyatan =
      hasSpouse &&
      hasMother &&
      hasFather &&
      !hasAnyDescendant &&
      totalSiblingsCount < 2;

    if (hasMother) {
      if (isUmariyyatan) {
        const spouseShare = deceasedGender === 'female' ? 0.5 : 0.25;
        const motherShare = (1 - spouseShare) / 3;
        rawHeirs.push({
          id: 'mother',
          label: { ar: 'الأم', fr: 'La Mère', en: 'Mother' },
          count: 1,
          fard: motherShare,
          fardText: '1/3 الباقي',
          basis: {
            ar: 'ثلث الباقي بعد فرض الزوجين (المسألة الغرّاوية — قضاء عمر والصحابة)',
            fr: '1/3 du reliquat (cas des Umariyyatayn)',
            en: '1/3 of remainder after spouse (Umariyyatan ruling)',
          },
        });
      } else {
        const getsSixth = hasAnyDescendant || totalSiblingsCount >= 2;
        rawHeirs.push({
          id: 'mother',
          label: { ar: 'الأم', fr: 'La Mère', en: 'Mother' },
          count: 1,
          fard: getsSixth ? 1 / 6 : 1 / 3,
          fardText: getsSixth ? '1/6' : '1/3',
          basis: {
            ar: getsSixth ? 'السدس لوجود الفرع الوارث أو جمع من الإخوة (النساء: ١١)' : 'الثلث لعدم الفرع والجمع من الإخوة (النساء: ١١)',
            fr: getsSixth ? '1/6 (descendants ou ≥2 frères/sœurs, 4:11)' : '1/3 (sans descendant ni ≥2 frères/sœurs, 4:11)',
            en: getsSixth ? '1/6 due to descendants or 2+ siblings (4:11)' : '1/3 with no descendants & <2 siblings (4:11)',
          },
        });
      }
    }

    // 3. Grandmother
    if (effGrandmother) {
      rawHeirs.push({
        id: 'grandmother',
        label: { ar: 'الجدة', fr: 'La Grand-mère', en: 'Grandmother' },
        count: 1,
        fard: 1 / 6,
        fardText: '1/6',
        basis: {
          ar: 'السدس للجدّة عند عدم الأم (السنة النبوية الصحيحة)',
          fr: '1/6 en l’absence de la mère (Sunnah authentique)',
          en: '1/6 in absence of Mother (Prophetic Sunnah)',
        },
      });
    }

    // 4. Father / Grandfather
    if (hasFather) {
      if (hasMaleDescendant) {
        rawHeirs.push({
          id: 'father',
          label: { ar: 'الأب', fr: 'Le Père', en: 'Father' },
          count: 1,
          fard: 1 / 6,
          fardText: '1/6',
          basis: {
            ar: 'السدس فرضاً لوجود الفرع الوارث الذكر (النساء: ١١)',
            fr: '1/6 en présence d’un descendant mâle (4:11)',
            en: '1/6 fixed share with male descendant (Quran 4:11)',
          },
        });
      } else if (hasAnyDescendant) {
        rawHeirs.push({
          id: 'father',
          label: { ar: 'الأب', fr: 'Le Père', en: 'Father' },
          count: 1,
          fard: 1 / 6,
          fardText: '1/6 + عصبة',
          asabahUnits: 1,
          basis: {
            ar: 'السدس فرضاً + الباقي تعصيباً لوجود البنات فقط (النساء: ١١)',
            fr: '1/6 + reliquat agnatique (Asabah) en présence de filles seules',
            en: '1/6 + residuary (Asabah) when only daughters exist',
          },
        });
      } else {
        rawHeirs.push({
          id: 'father',
          label: { ar: 'الأب', fr: 'Le Père', en: 'Father' },
          count: 1,
          fard: 0,
          fardText: 'عصبة',
          asabahUnits: 1,
          basis: {
            ar: 'عصبة بالنفس يأخذ الباقي بعد أصحاب الفروض (الحديث: ألحقوا الفرائض بأهلها)',
            fr: 'Héritier agnatique (Asabah) prenant le reliquat',
            en: 'Sole residuary (Asabah) taking remaining estate (Hadith)',
          },
        });
      }
    } else if (effGrandfather) {
      if (hasMaleDescendant) {
        rawHeirs.push({
          id: 'grandfather',
          label: { ar: 'الجد لأب', fr: 'Grand-père paternel', en: 'Paternal Grandfather' },
          count: 1,
          fard: 1 / 6,
          fardText: '1/6',
          basis: {
            ar: 'السدس مثل الأب لعدمه مع وجود الفرع الذكر',
            fr: '1/6 en l’absence du père avec descendant mâle',
            en: '1/6 in absence of Father with male descendant',
          },
        });
      } else if (hasAnyDescendant) {
        rawHeirs.push({
          id: 'grandfather',
          label: { ar: 'الجد لأب', fr: 'Grand-père paternel', en: 'Paternal Grandfather' },
          count: 1,
          fard: 1 / 6,
          fardText: '1/6 + عصبة',
          asabahUnits: 1,
          basis: {
            ar: 'السدس فرضاً + التعصيب بالباقي عند عدم الأب',
            fr: '1/6 + reliquat agnatique en l’absence du père',
            en: '1/6 + residuary share in absence of Father',
          },
        });
      } else {
        rawHeirs.push({
          id: 'grandfather',
          label: { ar: 'الجد لأب', fr: 'Grand-père paternel', en: 'Paternal Grandfather' },
          count: 1,
          fard: 0,
          fardText: 'عصبة',
          asabahUnits: 1,
          basis: {
            ar: 'عصبة عند عدم الأب والفرع الوارث',
            fr: 'Héritier agnatique (Asabah)',
            en: 'Residuary heir (Asabah)',
          },
        });
      }
    }

    // 5. Children (Sons & Daughters)
    if (sons > 0) {
      if (daughters > 0) {
        rawHeirs.push({
          id: 'sons',
          label: { ar: `الأبناء (${formatDigits(sons)})`, fr: `Fils (${sons})`, en: `Sons (${sons})` },
          count: sons,
          fard: 0,
          fardText: 'عصبة (للذكر مثل حظ الأنثيين)',
          asabahUnits: sons * 2,
          basis: {
            ar: 'للذكر مثل حظ الأنثيين تعصيباً بالغير (النساء: ١١)',
            fr: 'Part double de la fille en qualité d’Asabah (4:11)',
            en: 'Double female share as residuary heirs (Quran 4:11)',
          },
        });
        rawHeirs.push({
          id: 'daughters',
          label: { ar: `البنات (${formatDigits(daughters)})`, fr: `Filles (${daughters})`, en: `Daughters (${daughters})` },
          count: daughters,
          fard: 0,
          fardText: 'عصبة بالغير',
          asabahUnits: daughters,
          basis: {
            ar: 'عصبة بالابن للذكر مثل حظ الأنثيين (النساء: ١١)',
            fr: 'Co-héritière Asabah avec le fils (4:11)',
            en: 'Residuary co-heir alongside Sons (Quran 4:11)',
          },
        });
      } else {
        rawHeirs.push({
          id: 'sons',
          label: { ar: `الأبناء (${formatDigits(sons)})`, fr: `Fils (${sons})`, en: `Sons (${sons})` },
          count: sons,
          fard: 0,
          fardText: 'عصبة',
          asabahUnits: sons * 2,
          basis: {
            ar: 'الباقي تعصيباً بالتساوي بينهم (الحديث المتفق عليه)',
            fr: 'Héritiers agnatiques se partageant le reliquat à parts égales',
            en: 'Residuary heirs dividing remainder equally',
          },
        });
      }
    } else if (daughters > 0) {
      const fardVal = daughters === 1 ? 0.5 : 2 / 3;
      rawHeirs.push({
        id: 'daughters',
        label: { ar: daughters === 1 ? 'البنت' : `البنات (${formatDigits(daughters)})`, fr: daughters === 1 ? 'Fille' : `Filles (${daughters})`, en: daughters === 1 ? 'Daughter' : `Daughters (${daughters})` },
        count: daughters,
        fard: fardVal,
        fardText: daughters === 1 ? '1/2' : '2/3',
        basis: {
          ar: daughters === 1 ? 'النصف لانفرادها (النساء: ١١)' : 'الثلثان لاثنتين فأكثر (النساء: ١١)',
          fr: daughters === 1 ? '1/2 pour fille unique (4:11)' : '2/3 pour deux filles ou plus (4:11)',
          en: daughters === 1 ? '1/2 for single daughter (4:11)' : '2/3 shared by two+ daughters (4:11)',
        },
      });
    }

    // 6. Son's children (when no direct Sons)
    if (effSonsOfSon > 0) {
      rawHeirs.push({
        id: 'sonsOfSon',
        label: { ar: `أبناء الابن (${formatDigits(effSonsOfSon)})`, fr: `Petits-fils (${effSonsOfSon})`, en: `Son’s Sons (${effSonsOfSon})` },
        count: effSonsOfSon,
        fard: 0,
        fardText: 'عصبة',
        asabahUnits: effSonsOfSon * 2,
        basis: {
          ar: 'عصبة في مرتبة الابن عند عدمه',
          fr: 'Héritier agnatique (Asabah)',
          en: 'Residuary heir in absence of Son',
        },
      });
      if (effDaughtersOfSon > 0) {
        rawHeirs.push({
          id: 'daughtersOfSon',
          label: { ar: `بنات الابن (${formatDigits(effDaughtersOfSon)})`, fr: `Petites-filles (${effDaughtersOfSon})`, en: `Son’s Daughters (${effDaughtersOfSon})` },
          count: effDaughtersOfSon,
          fard: 0,
          fardText: 'عصبة بالغير',
          asabahUnits: effDaughtersOfSon,
          basis: {
            ar: 'عصبة بابن الابن للذكر مثل حظ الأنثيين',
            fr: 'Asabah avec le petit-fils',
            en: 'Residuary alongside Son’s Son',
          },
        });
      }
    } else if (effDaughtersOfSon > 0) {
      if (daughters === 0) {
        rawHeirs.push({
          id: 'daughtersOfSon',
          label: { ar: `بنات الابن (${formatDigits(effDaughtersOfSon)})`, fr: `Petites-filles (${effDaughtersOfSon})`, en: `Son’s Daughters (${effDaughtersOfSon})` },
          count: effDaughtersOfSon,
          fard: effDaughtersOfSon === 1 ? 0.5 : 2 / 3,
          fardText: effDaughtersOfSon === 1 ? '1/2' : '2/3',
          basis: {
            ar: 'تقوم مقام البنت عند عدم البنت والابن',
            fr: 'Part des filles en l’absence de celles-ci',
            en: 'Takes daughters’ share when no direct daughters exist',
          },
        });
      } else if (daughters === 1) {
        rawHeirs.push({
          id: 'daughtersOfSon',
          label: { ar: `بنات الابن (${formatDigits(effDaughtersOfSon)})`, fr: `Petites-filles (${effDaughtersOfSon})`, en: `Son’s Daughters (${effDaughtersOfSon})` },
          count: effDaughtersOfSon,
          fard: 1 / 6,
          fardText: '1/6 (تكملة الثلثين)',
          basis: {
            ar: 'السدس تكملة للثلثين مع البنت الواحدة (قضاء ابن مسعود رضي الله عنه)',
            fr: '1/6 en complément des 2/3 avec une fille unique',
            en: '1/6 completing the 2/3 share with one daughter',
          },
        });
      } else {
        blocked.push({
          label: { ar: 'بنات الابن', fr: 'Petites-filles', en: 'Son’s Daughters' },
          reason: { ar: 'استُغرق الثلثان بالبنتين فأكثر', fr: 'Les 2/3 étant épuisés par les filles', en: 'Two daughters exhausted the 2/3 share' },
        });
      }
    }

    // 7. Maternal Siblings (Kalalah)
    if (effMatSib > 0) {
      const fardVal = effMatSib === 1 ? 1 / 6 : 1 / 3;
      rawHeirs.push({
        id: 'maternalSiblings',
        label: { ar: effMatSib === 1 ? 'أخ / أخت لأم' : `الإخوة لأم (${formatDigits(effMatSib)})`, fr: `Frères/sœurs utérins (${effMatSib})`, en: `Maternal Siblings (${effMatSib})` },
        count: effMatSib,
        fard: fardVal,
        fardText: effMatSib === 1 ? '1/6' : '1/3 بالتساوي',
        basis: {
          ar: 'السدس للواحد والثلث للاثنين فأكثر بالسوية الذكر والأنثى (النساء: ١٢)',
          fr: effMatSib === 1 ? '1/6 pour un frère/sœur utérin (4:12)' : '1/3 à parts égales entre utérins (4:12)',
          en: effMatSib === 1 ? '1/6 for single maternal sibling (4:12)' : '1/3 shared equally by 2+ maternal siblings (4:12)',
        },
      });
    }

    // 8. Full Siblings (if not blocked and Grandfather not present)
    const hasFemaleDescendantOnly = (daughters > 0 || effDaughtersOfSon > 0) && !hasMaleDescendant;
    if (!blocksAllSiblings && !effGrandfather) {
      if (effFullBro > 0) {
        rawHeirs.push({
          id: 'fullBrothers',
          label: { ar: `الإخوة الأشقاء (${formatDigits(effFullBro)})`, fr: `Frères germains (${effFullBro})`, en: `Full Brothers (${effFullBro})` },
          count: effFullBro,
          fard: 0,
          fardText: 'عصبة',
          asabahUnits: effFullBro * 2,
          basis: {
            ar: 'عصبة يأخذون الباقي بعد الفروض (النساء: ١٧٦)',
            fr: 'Héritiers agnatiques (Asabah) (4:176)',
            en: 'Residuary heirs after fixed shares (Quran 4:176)',
          },
        });
        if (effFullSis > 0) {
          rawHeirs.push({
            id: 'fullSisters',
            label: { ar: `الأخوات الشقيقات (${formatDigits(effFullSis)})`, fr: `Sœurs germaines (${effFullSis})`, en: `Full Sisters (${effFullSis})` },
            count: effFullSis,
            fard: 0,
            fardText: 'عصبة بالغير',
            asabahUnits: effFullSis,
            basis: {
              ar: 'عصبة مع الأخ الشقيق للذكر مثل حظ الأنثيين (النساء: ١٧٦)',
              fr: 'Co-héritière Asabah avec frère germain (4:176)',
              en: 'Residuary co-heir alongside Full Brother (4:176)',
            },
          });
        }
      } else if (effFullSis > 0) {
        if (hasFemaleDescendantOnly) {
          rawHeirs.push({
            id: 'fullSisters',
            label: { ar: `الأخوات الشقيقات (${formatDigits(effFullSis)})`, fr: `Sœurs germaines (${effFullSis})`, en: `Full Sisters (${effFullSis})` },
            count: effFullSis,
            fard: 0,
            fardText: 'عصبة مع الغير',
            asabahUnits: effFullSis,
            basis: {
              ar: 'عصبة مع البنات لحديث: اجعلوا الأخوات مع البنات عصبة',
              fr: 'Asabah avec les filles (Hadith authentique)',
              en: 'Residuary alongside daughters (Prophetic Hadith)',
            },
          });
        } else {
          rawHeirs.push({
            id: 'fullSisters',
            label: { ar: effFullSis === 1 ? 'الأخت الشقيقة' : `الأخوات الشقيقات (${formatDigits(effFullSis)})`, fr: `Sœurs germaines (${effFullSis})`, en: `Full Sisters (${effFullSis})` },
            count: effFullSis,
            fard: effFullSis === 1 ? 0.5 : 2 / 3,
            fardText: effFullSis === 1 ? '1/2' : '2/3',
            basis: {
              ar: effFullSis === 1 ? 'النصف لانفرادها في الكلالة (النساء: ١٧٦)' : 'الثلثان لاثنتين فأكثر (النساء: ١٧٦)',
              fr: effFullSis === 1 ? '1/2 pour sœur germaine unique (4:176)' : '2/3 pour deux+ sœurs germaines (4:176)',
              en: effFullSis === 1 ? '1/2 for single full sister (4:176)' : '2/3 for 2+ full sisters (4:176)',
            },
          });
        }
      } else if (effPatBro > 0) {
        rawHeirs.push({
          id: 'paternalBrothers',
          label: { ar: `الإخوة لأب (${formatDigits(effPatBro)})`, fr: `Frères consanguins (${effPatBro})`, en: `Paternal Brothers (${effPatBro})` },
          count: effPatBro,
          fard: 0,
          fardText: 'عصبة',
          asabahUnits: effPatBro * 2,
          basis: {
            ar: 'عصبة بعد عدم الأشقاء',
            fr: 'Asabah en l’absence de germains',
            en: 'Residuary heir in absence of full siblings',
          },
        });
        if (effPatSis > 0) {
          rawHeirs.push({
            id: 'paternalSisters',
            label: { ar: `الأخوات لأب (${formatDigits(effPatSis)})`, fr: `Sœurs consanguines (${effPatSis})`, en: `Paternal Sisters (${effPatSis})` },
            count: effPatSis,
            fard: 0,
            fardText: 'عصبة بالغير',
            asabahUnits: effPatSis,
            basis: {
              ar: 'عصبة بالأخ لأب للذكر مثل حظ الأنثيين',
              fr: 'Asabah avec le frère consanguin',
              en: 'Residuary alongside Paternal Brother',
            },
          });
        }
      } else if (effPatSis > 0) {
        if (hasFemaleDescendantOnly) {
          rawHeirs.push({
            id: 'paternalSisters',
            label: { ar: `الأخوات لأب (${formatDigits(effPatSis)})`, fr: `Sœurs consanguines (${effPatSis})`, en: `Paternal Sisters (${effPatSis})` },
            count: effPatSis,
            fard: 0,
            fardText: 'عصبة مع الغير',
            asabahUnits: effPatSis,
            basis: {
              ar: 'عصبة مع البنات عند عدم الأخوات الشقيقات',
              fr: 'Asabah avec les filles',
              en: 'Residuary alongside daughters',
            },
          });
        } else if (effFullSis === 0) {
          rawHeirs.push({
            id: 'paternalSisters',
            label: { ar: `الأخوات لأب (${formatDigits(effPatSis)})`, fr: `Sœurs consanguines (${effPatSis})`, en: `Paternal Sisters (${effPatSis})` },
            count: effPatSis,
            fard: effPatSis === 1 ? 0.5 : 2 / 3,
            fardText: effPatSis === 1 ? '1/2' : '2/3',
            basis: {
              ar: effPatSis === 1 ? 'النصف عند عدم الشقيقة' : 'الثلثان لاثنتين فأكثر',
              fr: effPatSis === 1 ? '1/2 en l’absence de sœur germaine' : '2/3 pour deux+ sœurs consanguines',
              en: effPatSis === 1 ? '1/2 in absence of full sister' : '2/3 for 2+ paternal sisters',
            },
          });
        }
      }
    }

    // Compute Total Fard and Distribute Remainder (Awl / Asabah / Radd)
    const totalFard = rawHeirs.reduce((sum, h) => sum + h.fard, 0);
    const totalAsabahUnits = rawHeirs.reduce((sum, h) => sum + (h.asabahUnits || 0), 0);

    let modeNote: 'normal' | 'awl' | 'radd' = 'normal';
    const finalFractions: Record<string, number> = {};

    if (totalFard > 1.0001) {
      // Awl (proportional reduction of all fixed shares)
      modeNote = 'awl';
      for (const h of rawHeirs) {
        finalFractions[h.id] = h.fard / totalFard;
      }
    } else {
      const remainder = Math.max(0, 1 - totalFard);
      if (totalAsabahUnits > 0) {
        for (const h of rawHeirs) {
          const asabahShare = ((h.asabahUnits || 0) / totalAsabahUnits) * remainder;
          finalFractions[h.id] = h.fard + asabahShare;
        }
      } else if (remainder > 0.0001) {
        // Radd: redistribute remainder proportionally among non-spouse Fard heirs
        const nonSpouseFardSum = rawHeirs
          .filter((h) => !h.isSpouse)
          .reduce((sum, h) => sum + h.fard, 0);
        if (nonSpouseFardSum > 0) {
          modeNote = 'radd';
          for (const h of rawHeirs) {
            if (h.isSpouse) {
              finalFractions[h.id] = h.fard;
            } else {
              finalFractions[h.id] = h.fard + (h.fard / nonSpouseFardSum) * remainder;
            }
          }
        } else {
          // Only spouse exists
          for (const h of rawHeirs) {
            finalFractions[h.id] = h.fard;
          }
        }
      } else {
        for (const h of rawHeirs) {
          finalFractions[h.id] = h.fard;
        }
      }
    }

    const rows: HeirShareRow[] = rawHeirs.map((h) => {
      const frac = finalFractions[h.id] || 0;
      const groupAmount = frac * netEstate;
      return {
        id: h.id,
        label: h.label,
        count: h.count,
        fractionLabel: h.fardText,
        percentage: frac * 100,
        groupAmount,
        perPersonAmount: groupAmount / Math.max(1, h.count),
        basis: h.basis,
      };
    });

    return {
      netEstate,
      appliedBequest,
      bequestExceeded,
      modeNote,
      rows,
      blocked,
    };
  }, [
    grossEstate,
    funeralCosts,
    debts,
    bequest,
    deceasedGender,
    hasSpouse,
    wivesCount,
    hasFather,
    hasMother,
    hasGrandfather,
    hasGrandmother,
    sons,
    daughters,
    sonsOfSon,
    daughtersOfSon,
    fullBrothers,
    fullSisters,
    paternalBrothers,
    paternalSisters,
    maternalSiblings,
  ]);

  const fmtMoney = (n: number) =>
    `${formatDigits(Math.round(n).toLocaleString('en-US'))} ${currencySym}`;

  const handleReset = () => {
    setFuneralCosts(0);
    setDebts(0);
    setBequest(0);
    setHasSpouse(true);
    setWivesCount(1);
    setHasFather(true);
    setHasMother(true);
    setHasGrandfather(false);
    setHasGrandmother(false);
    setSons(1);
    setDaughters(2);
    setSonsOfSon(0);
    setDaughtersOfSon(0);
    setFullBrothers(0);
    setFullSisters(0);
    setPaternalBrothers(0);
    setPaternalSisters(0);
    setMaternalSiblings(0);
  };

  const handleCopyReport = async () => {
    const lines = [
      `=== ${language === 'ar' ? 'تقرير قسمة الميراث الشرعي' : 'Islamic Inheritance Report'} ===`,
      `${language === 'ar' ? 'صافي التركة القابلة للقسمة' : 'Net Distributable Estate'}: ${fmtMoney(calculation.netEstate)}`,
      '',
      ...calculation.rows.map(
        (r) =>
          `• ${r.label[language]}: ${r.percentage.toFixed(2)}% | ${fmtMoney(r.groupAmount)} (${r.count > 1 ? `${fmtMoney(r.perPersonAmount)} / فرد` : r.fractionLabel})`
      ),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedReport(true);
      window.setTimeout(() => setCopiedReport(false), 2000);
    } catch {
      // ignore
    }
  };

  const labels = {
    ar: {
      heading: 'قسم الميراث وحسابه وفق الكتاب والسنة',
      subheading: 'حاسبة شرعية لقسمة التركات وفق آيات المواريث في سورة النساء (١١، ١٢، ١٧٦) وأحكام الفروض والتعصيب والحجب والعول والرد.',
      verse: '﴿يُوصِيكُمُ اللَّهُ فِي أَوْلَادِكُمْ لِلذَّكَرِ مِثْلُ حَظِّ الْأُنثَيَيْنِ﴾ — سورة النساء ١١',
      estateTitle: '١. إجمالي التركة والحقوق المتعلقة بها',
      grossEstate: 'قيمة التركة الإجمالية',
      currency: 'العملة',
      funeral: 'مؤنة التجهيز والدفن',
      debts: 'الديون المستحقة على المتوفى',
      bequest: 'الوصية (بحد أقصى الثلث ١/٣ لغير وارث)',
      bequestWarning: 'تنبيه شرعي: الوصية الزائدة على الثلث موقوفة على إجازة الورثة، فتم اعتماد الثلث الشرعي تلقائياً.',
      heirsTitle: '٢. تحديد الورثة الأحياء',
      deceasedLabel: 'جنس المتوفى:',
      male: 'رجل (متوفى)',
      female: 'امرأة (متوفاة)',
      hasWife: 'توجد زوجة / زوجات',
      hasHusband: 'يوجد زوج',
      wivesCount: 'عدد الزوجات (١ إلى ٤)',
      hasFather: 'الأب حي',
      hasMother: 'الأم حية',
      hasGrandfather: 'الجد لأب حي',
      hasGrandmother: 'الجدة حية',
      sons: 'الأبناء الذكور',
      daughters: 'البنات',
      sonsOfSon: 'أبناء الابن',
      daughtersOfSon: 'بنات الابن',
      fullBros: 'الإخوة الأشقاء',
      fullSis: 'الأخوات الشقيقات',
      patBros: 'الإخوة لأب',
      patSis: 'الأخوات لأب',
      matSibs: 'الإخوة والأخوات لأم',
      resultsTitle: 'جدول القسمة الشرعية للتركة',
      netEstateLabel: 'صافي التركة المقسّمة',
      awlNote: 'المسألة فيها عول: زادت الفروض على أصل التركة فتم إنقاص الحصص بنسبة متعادلة.',
      raddNote: 'المسألة فيها ردّ: رُدّ الباقي على أصحاب الفروض غير الزوجين بنسب فروضهم.',
      perPerson: 'نصيب الفرد الواحد:',
      blockedTitle: 'الورثة المحجوبون شرعاً في هذه الحالة:',
      copyBtn: 'نسخ التقرير التفصيلي',
      copied: 'تم النسخ',
      resetBtn: 'إعادة ضبط',
      disclaimer: 'هذه الحاسبة تتبع قواعد علم الفرائض المجمع عليها؛ وفي المسائل المعقدة أو الخلافية يُستحسن مراجعة القاضي الشرعي أو لجنة الفتوى المعتمدة.',
    },
    fr: {
      heading: 'Calculateur de l’Héritage (Al-Mirath) selon le Coran et la Sunnah',
      subheading: 'Répartition successorale conforme aux versets de sourate An-Nisa (11, 12, 176) intégrant Fard, Asabah, Hijb, Awl et Radd.',
      verse: '« Voici ce qu’Allah vous enjoint au sujet de vos enfants : au fils, une part équivalente à celle de deux filles. » (Coran 4:11)',
      estateTitle: '1. Actif net et dettes préalables',
      grossEstate: 'Montant brut de la succession',
      currency: 'Devise',
      funeral: 'Frais funéraires',
      debts: 'Dettes du défunt',
      bequest: 'Testament licite (max 1/3 pour non-héritiers)',
      bequestWarning: 'Règle islamique : le testament excédant 1/3 nécessite l’accord des héritiers ; il a été plafonné à 1/3.',
      heirsTitle: '2. Héritiers survivants',
      deceasedLabel: 'Défunt :',
      male: 'Homme',
      female: 'Femme',
      hasWife: 'Épouse(s) présente(s)',
      hasHusband: 'Mari présent',
      wivesCount: 'Nombre d’épouses (1 à 4)',
      hasFather: 'Père vivant',
      hasMother: 'Mère vivante',
      hasGrandfather: 'Grand-père paternel',
      hasGrandmother: 'Grand-mère vivante',
      sons: 'Fils',
      daughters: 'Filles',
      sonsOfSon: 'Fils du fils',
      daughtersOfSon: 'Filles du fils',
      fullBros: 'Frères germains',
      fullSis: 'Sœurs germaines',
      patBros: 'Frères consanguins',
      patSis: 'Sœurs consanguines',
      matSibs: 'Frères/sœurs utérins',
      resultsTitle: 'Tableau de Répartition Islamique',
      netEstateLabel: 'Succession nette à partager',
      awlNote: 'Cas d’Awl appliqué : les parts fixes dépassant 100%, elles ont été ajustées proportionnellement.',
      raddNote: 'Cas de Radd appliqué : le reliquat est redistribué proportionnellement aux héritiers réservataires (hors conjoint).',
      perPerson: 'Part individuelle :',
      blockedTitle: 'Héritiers évincés (Hijb) dans cette configuration :',
      copyBtn: 'Copier le rapport',
      copied: 'Copié',
      resetBtn: 'Réinitialiser',
      disclaimer: 'Calcul conforme aux règles classiques des Faraïds. Pour les situations litigieuses, consultez un savant ou juriste qualifié.',
    },
    en: {
      heading: 'Islamic Inheritance (Al-Mirath) by Quran & Sunnah',
      subheading: 'Authentic Fara’id distribution following Surah An-Nisa (4:11, 12, 176) covering Fard, Asabah, Hijb, Awl, and Radd.',
      verse: '“Allah instructs you concerning your children: for the male, what is equal to the share of two females.” (Quran 4:11)',
      estateTitle: '1. Estate Value & Prior Obligations',
      grossEstate: 'Total Gross Estate',
      currency: 'Currency',
      funeral: 'Funeral Expenses',
      debts: 'Outstanding Debts',
      bequest: 'Valid Will / Wasiyyah (max 1/3 to non-heirs)',
      bequestWarning: 'Shariah rule: bequests above 1/3 require heirs’ consent; capped automatically at the 1/3 limit.',
      heirsTitle: '2. Surviving Heirs',
      deceasedLabel: 'Deceased:',
      male: 'Male',
      female: 'Female',
      hasWife: 'Surviving Wife / Wives',
      hasHusband: 'Surviving Husband',
      wivesCount: 'Number of Wives (1–4)',
      hasFather: 'Father Alive',
      hasMother: 'Mother Alive',
      hasGrandfather: 'Paternal Grandfather',
      hasGrandmother: 'Grandmother Alive',
      sons: 'Sons',
      daughters: 'Daughters',
      sonsOfSon: 'Son’s Sons',
      daughtersOfSon: 'Son’s Daughters',
      fullBros: 'Full Brothers',
      fullSis: 'Full Sisters',
      patBros: 'Paternal Brothers',
      patSis: 'Paternal Sisters',
      matSibs: 'Maternal Siblings',
      resultsTitle: 'Shariah Estate Distribution Table',
      netEstateLabel: 'Net Distributable Estate',
      awlNote: 'Awl applied: fixed shares exceeded 100%, so shares were reduced proportionally.',
      raddNote: 'Radd applied: surplus was returned proportionally to non-spouse Quranic heirs.',
      perPerson: 'Per Person:',
      blockedTitle: 'Heirs Blocked (Hijb) in this configuration:',
      copyBtn: 'Copy Report',
      copied: 'Copied',
      resetBtn: 'Reset',
      disclaimer: 'Follows consensus Sunni Fara’id rules. Consult a qualified Islamic scholar or court for complex family disputes.',
    },
  }[language];

  return (
    <section className="space-y-6">
      {/* Banner */}
      <div
        className="rounded-3xl p-6 sm:p-8 space-y-3"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <Scale className="w-5 h-5" style={{ color: 'var(--accent-gold)' }} />
              <h1 className="text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {labels.heading}
              </h1>
            </div>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
              {labels.subheading}
            </p>
            <p className="font-arabic-serif text-base sm:text-lg pt-1" style={{ color: 'var(--accent-gold)' }}>
              {labels.verse}
            </p>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="min-h-[42px] px-4 rounded-xl text-xs font-semibold flex items-center gap-1.5 self-start lg:self-center shrink-0"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              color: 'var(--text-secondary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{labels.resetBtn}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Inputs */}
        <div className="lg:col-span-6 space-y-5">
          {/* Estate & Obligations */}
          <div
            className="rounded-3xl p-6 space-y-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <h2 className="text-sm font-bold" style={{ color: 'var(--accent-primary)' }}>
              {labels.estateTitle}
            </h2>

            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  {labels.grossEstate}
                </label>
                <input
                  type="number"
                  min={0}
                  value={grossEstate || ''}
                  onChange={(e) => setGrossEstate(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full min-h-[42px] px-3.5 rounded-xl text-sm font-mono tabular-nums outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  {labels.currency}
                </label>
                <select
                  value={currencySym}
                  onChange={(e) => setCurrencySym(e.target.value)}
                  className="w-full min-h-[42px] px-2.5 rounded-xl text-xs font-semibold outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <option value="د.ج">د.ج</option>
                  <option value="€">€</option>
                  <option value="$">$</option>
                  <option value="ر.س">ر.س</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  {labels.funeral}
                </label>
                <input
                  type="number"
                  min={0}
                  value={funeralCosts || ''}
                  placeholder="0"
                  onChange={(e) => setFuneralCosts(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full min-h-[40px] px-3 rounded-xl text-sm font-mono outline-none"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  {labels.debts}
                </label>
                <input
                  type="number"
                  min={0}
                  value={debts || ''}
                  placeholder="0"
                  onChange={(e) => setDebts(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full min-h-[40px] px-3 rounded-xl text-sm font-mono outline-none"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  {labels.bequest}
                </label>
                <input
                  type="number"
                  min={0}
                  value={bequest || ''}
                  placeholder="0"
                  onChange={(e) => setBequest(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full min-h-[40px] px-3 rounded-xl text-sm font-mono outline-none"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
                />
              </div>
            </div>

            {calculation.bequestExceeded && (
              <div className="p-3 rounded-xl text-xs flex items-center gap-2" style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}>
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{labels.bequestWarning}</span>
              </div>
            )}
          </div>

          {/* Heirs Configuration */}
          <div
            className="rounded-3xl p-6 space-y-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--accent-gold)' }}>
              <Users className="w-4 h-4" />
              <span>{labels.heirsTitle}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                {labels.deceasedLabel}
              </span>
              {(['male', 'female'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setDeceasedGender(g)}
                  className="min-h-[36px] px-3.5 rounded-xl text-xs font-semibold"
                  style={{
                    backgroundColor: deceasedGender === g ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                    color: deceasedGender === g ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                  }}
                >
                  {g === 'male' ? labels.male : labels.female}
                </button>
              ))}
            </div>

            {/* Boolean Heirs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm">
              <label className="flex items-center gap-2.5 p-3 rounded-xl cursor-pointer" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                <input type="checkbox" checked={hasSpouse} onChange={(e) => setHasSpouse(e.target.checked)} className="w-4 h-4 accent-emerald-600" />
                <span>{deceasedGender === 'male' ? labels.hasWife : labels.hasHusband}</span>
              </label>
              {deceasedGender === 'male' && hasSpouse && (
                <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                  <span className="text-xs">{labels.wivesCount}</span>
                  <input
                    type="number"
                    min={1}
                    max={4}
                    value={wivesCount}
                    onChange={(e) => setWivesCount(Math.max(1, Math.min(4, Number(e.target.value) || 1)))}
                    className="w-16 min-h-[34px] px-2 rounded-lg text-center font-mono text-sm"
                    style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                  />
                </div>
              )}
              <label className="flex items-center gap-2.5 p-3 rounded-xl cursor-pointer" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                <input type="checkbox" checked={hasFather} onChange={(e) => setHasFather(e.target.checked)} className="w-4 h-4 accent-emerald-600" />
                <span>{labels.hasFather}</span>
              </label>
              <label className="flex items-center gap-2.5 p-3 rounded-xl cursor-pointer" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                <input type="checkbox" checked={hasMother} onChange={(e) => setHasMother(e.target.checked)} className="w-4 h-4 accent-emerald-600" />
                <span>{labels.hasMother}</span>
              </label>
              <label className="flex items-center gap-2.5 p-3 rounded-xl cursor-pointer" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                <input type="checkbox" checked={hasGrandfather} onChange={(e) => setHasGrandfather(e.target.checked)} className="w-4 h-4 accent-emerald-600" />
                <span>{labels.hasGrandfather}</span>
              </label>
              <label className="flex items-center gap-2.5 p-3 rounded-xl cursor-pointer" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                <input type="checkbox" checked={hasGrandmother} onChange={(e) => setHasGrandmother(e.target.checked)} className="w-4 h-4 accent-emerald-600" />
                <span>{labels.hasGrandmother}</span>
              </label>
            </div>

            {/* Count Heirs */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <CountStepper label={labels.sons} value={sons} onChange={setSons} />
              <CountStepper label={labels.daughters} value={daughters} onChange={setDaughters} />
              <CountStepper label={labels.sonsOfSon} value={sonsOfSon} onChange={setSonsOfSon} />
              <CountStepper label={labels.daughtersOfSon} value={daughtersOfSon} onChange={setDaughtersOfSon} />
              <CountStepper label={labels.fullBros} value={fullBrothers} onChange={setFullBrothers} />
              <CountStepper label={labels.fullSis} value={fullSisters} onChange={setFullSisters} />
              <CountStepper label={labels.patBros} value={paternalBrothers} onChange={setPaternalBrothers} />
              <CountStepper label={labels.patSis} value={paternalSisters} onChange={setPaternalSisters} />
              <CountStepper label={labels.matSibs} value={maternalSiblings} onChange={setMaternalSiblings} />
            </div>
          </div>
        </div>

        {/* Results */}
        <div
          className="lg:col-span-6 rounded-3xl p-6 sm:p-7 space-y-5 lg:sticky lg:top-24"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1.5px solid var(--accent-gold)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                {labels.resultsTitle}
              </h2>
              <div className="text-xs mt-1" style={{ color: 'var(--accent-primary)' }}>
                {labels.netEstateLabel}: <strong className="font-mono tabular-nums">{fmtMoney(calculation.netEstate)}</strong>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void handleCopyReport()}
              className="min-h-[38px] px-3.5 rounded-xl text-xs font-semibold flex items-center gap-1.5"
              style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
            >
              {copiedReport ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedReport ? labels.copied : labels.copyBtn}</span>
            </button>
          </div>

          {calculation.modeNote === 'awl' && (
            <div className="p-3 rounded-xl text-xs" style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}>
              {labels.awlNote}
            </div>
          )}
          {calculation.modeNote === 'radd' && (
            <div className="p-3 rounded-xl text-xs" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}>
              {labels.raddNote}
            </div>
          )}

          <div className="space-y-3">
            {calculation.rows.map((row) => (
              <div
                key={row.id}
                className="p-4 rounded-2xl space-y-2"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm sm:text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                      {row.label[language]}
                    </div>
                    <div className="text-xs font-semibold mt-0.5" style={{ color: 'var(--accent-gold)' }}>
                      {row.fractionLabel} · {formatDigits(row.percentage.toFixed(2))}%
                    </div>
                  </div>
                  <div className="text-end">
                    <div className="text-base sm:text-lg font-bold font-mono tabular-nums" style={{ color: 'var(--accent-primary)' }}>
                      {fmtMoney(row.groupAmount)}
                    </div>
                    {row.count > 1 && (
                      <div className="text-[11px] font-mono tabular-nums" style={{ color: 'var(--text-muted)' }}>
                        {labels.perPerson} {fmtMoney(row.perPersonAmount)}
                      </div>
                    )}
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-surface)' }}>
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.min(100, Math.max(2, row.percentage))}%`,
                      backgroundColor: 'var(--accent-primary)',
                    }}
                  />
                </div>

                <p className="text-[11px] flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                  <BookOpen className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent-gold)' }} />
                  <span>{row.basis[language]}</span>
                </p>
              </div>
            ))}
          </div>

          {calculation.blocked.length > 0 && (
            <div className="p-4 rounded-2xl space-y-2" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
              <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                {labels.blockedTitle}
              </div>
              <ul className="space-y-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                {calculation.blocked.map((b, idx) => (
                  <li key={idx}>
                    • <strong>{b.label[language]}:</strong> {b.reason[language]}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <p className="text-[11px] leading-relaxed pt-2" style={{ color: 'var(--text-muted)', borderTop: '1px solid var(--border-subtle)' }}>
            {labels.disclaimer}
          </p>
        </div>
      </div>
    </section>
  );
};

interface CountStepperProps {
  label: string;
  value: number;
  onChange: (v: number) => void;
}

const CountStepper: React.FC<CountStepperProps> = ({ label, value, onChange }) => (
  <div className="p-2.5 rounded-xl space-y-1.5" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
    <div className="text-[11px] font-semibold truncate" style={{ color: 'var(--text-secondary)' }}>
      {label}
    </div>
    <div className="flex items-center justify-between gap-1">
      <button
        type="button"
        onClick={() => onChange(Math.max(0, value - 1))}
        className="w-8 h-8 rounded-lg text-sm font-bold"
        style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
      >
        -
      </button>
      <span className="text-sm font-bold font-mono tabular-nums" style={{ color: 'var(--text-primary)' }}>
        {formatDigits(value)}
      </span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        className="w-8 h-8 rounded-lg text-sm font-bold"
        style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
      >
        +
      </button>
    </div>
  </div>
);
