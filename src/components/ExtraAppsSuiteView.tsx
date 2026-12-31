import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Flame,
  Plus,
  Scale,
  Search,
  Trash2,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits, stripTashkeel } from '../data/adhkar';
import { playTasbeehTap } from '../utils/sound';

// ============================================================================
// 1. ARABIC DICTIONARY & RHETORIC VIEW (المعجم العربي الشامل وبلاغة الكلمات)
// ============================================================================
type DictCategory = 'all' | 'quranic' | 'ethics' | 'science' | 'rhetoric';

interface LexiconEntry {
  id: string;
  word: string;
  root: string;
  category: Exclude<DictCategory, 'all'>;
  categoryLabel: string;
  plural?: string;
  synonym: string;
  antonym: string;
  meaning: string;
  witness: string;
}

const ARABIC_LEXICON_DB: LexiconEntry[] = [
  {
    id: 'lex-1',
    word: 'السَّكِينَة',
    root: 'س ك ن',
    category: 'quranic',
    categoryLabel: 'ألفاظ قرآنية',
    plural: 'سكائن',
    synonym: 'الطمأنينة، الوقار، الاستقرار',
    antonym: 'الاضطراب، القلق، الفزع',
    meaning: 'سكون القلب وطمأنينته وهدوء النفس عند الشدائد بذكر الله تعالى.',
    witness: 'قال تعالى: ﴿هُوَ الَّذِي أَنزَلَ السَّكِينَةَ فِي قُلُوبِ الْمُؤْمِنِينَ﴾.',
  },
  {
    id: 'lex-2',
    word: 'الفِطْرَة',
    root: 'ف ط ر',
    category: 'quranic',
    categoryLabel: 'ألفاظ قرآنية',
    plural: 'فِطَر',
    synonym: 'السجية السليمة، الجبلة الصافية',
    antonym: 'التكلف، الانحراف، التصنع',
    meaning: 'الخلقة الأولى والهيئة النقية التي أودعها الله في النفس البشرية لقبول الحق والخير.',
    witness: 'قال تعالى: ﴿فِطْرَتَ اللَّهِ الَّتِي فَطَرَ النَّاسَ عَلَيْهَا﴾.',
  },
  {
    id: 'lex-3',
    word: 'البَصِيرَة',
    root: 'ب ص ر',
    category: 'quranic',
    categoryLabel: 'ألفاظ قرآنية',
    plural: 'بصائر',
    synonym: 'الفهم النافذ، الحجة، اليقين',
    antonym: 'العمى القلبي، الغفلة',
    meaning: 'قوة الإدراك العقلي والقلبي التي يميز بها الإنسان بين الحق والباطل عن علم وبينة.',
    witness: 'قال تعالى: ﴿قُلْ هَٰذِهِ سَبِيلِي أَدْعُو إِلَى اللَّهِ عَلَىٰ بَصِيرَةٍ﴾.',
  },
  {
    id: 'lex-4',
    word: 'الأَوَّاب',
    root: 'أ و ب',
    category: 'quranic',
    categoryLabel: 'ألفاظ قرآنية',
    plural: 'أوّابون',
    synonym: 'التائب، الرجّاع إلى الله، المسبّح',
    antonym: 'المصرّ، المعرض، القانط',
    meaning: 'كثير الرجوع إلى طاعة الله والتوبة والاستغفار كلما غفل أو أذنب.',
    witness: 'قال تعالى: ﴿نِعْمَ الْعَبْدُ إِنَّهُ أَوَّابٌ﴾.',
  },
  {
    id: 'lex-5',
    word: 'الصَّفْح',
    root: 'ص ف ح',
    category: 'ethics',
    categoryLabel: 'الأخلاق والقيم',
    synonym: 'التجاوز، الإعراض عن اللوم، المغفرة',
    antonym: 'المؤاخذة، التثريب، الانتقام',
    meaning: 'ترك التثريب والعتاب بعد العفو حتى كأن الزلة لم تقع، وهي أعلى مراتب الحلم.',
    witness: 'قال تعالى: ﴿فَاصْفَحِ الصَّفْحَ الْجَمِيلَ﴾.',
  },
  {
    id: 'lex-6',
    word: 'الإِيثَار',
    root: 'أ ث ر',
    category: 'ethics',
    categoryLabel: 'الأخلاق والقيم',
    synonym: 'التفضيل، السخاء، البذل',
    antonym: 'الأثَرة، الأنانية، الشح',
    meaning: 'تقديم حاجة الغير ومصلحته على النفس رغم الحاجة والخصاصة.',
    witness: 'قال تعالى: ﴿وَيُؤْثِرُونَ عَلَىٰ أَنفُسِهِمْ وَلَوْ كَانَ بِهِمْ خَصَاصَةٌ﴾.',
  },
  {
    id: 'lex-7',
    word: 'المُرُوءَة',
    root: 'م ر أ',
    category: 'ethics',
    categoryLabel: 'الأخلاق والقيم',
    synonym: 'النبل، الشهامة، كمال الرجولة والأخلاق',
    antonym: 'اللؤم، الخسة، الدناءة',
    meaning: 'آداب نفسانية تحمل صاحبها على الوقوف عند محاسن الأخلاق واجتناب ما يشين.',
    witness: 'قيل: المروءة أن لا تفعل في السر أمراً تستحيي منه في العلانية.',
  },
  {
    id: 'lex-8',
    word: 'الْوَجَازَة',
    root: 'و ج ز',
    category: 'rhetoric',
    categoryLabel: 'الأدب والبلاغة',
    synonym: 'الإيجاز، البلاغة، الاختصار البليغ',
    antonym: 'الإسهاب، التطويل، الحشو',
    meaning: 'تأدية المعاني الكثيرة والعميقة بأقل عدد ممكن من الألفاظ الواضحة الفصيحة.',
    witness: 'قيل في وصف البلاغة: «أبلغ الكلام ما قلّ ودلّ ولم يملّ».',
  },
  {
    id: 'lex-9',
    word: 'الجِنَاس',
    root: 'ج ن س',
    category: 'rhetoric',
    categoryLabel: 'الأدب والبلاغة',
    synonym: 'التشابه اللفظي',
    antonym: 'التباين اللفظي',
    meaning: 'محسن بديعي يتفق فيه لفظان أو يتشابهان في النطق ويختلفان في المعنى.',
    witness: 'كقولهم: «صلّيتُ المغربَ في أرضِ المغربِ»، أو «الوقت من ذهبٍ وقد ذهبَ».',
  },
  {
    id: 'lex-10',
    word: 'السُّدُم',
    root: 'س د م',
    category: 'science',
    categoryLabel: 'العلوم والفلك',
    plural: 'مفردها سديم',
    synonym: 'السحابة الكونية المضيئة',
    antonym: 'الفراغ المحض',
    meaning: 'سحب هائلة في الفضاء تتألف من غازات متأينة وغبار كوني تولد فيها النجوم.',
    witness: 'من أشهرها سديم الجبار الذي يرى بالعين المجردة في سماء الشتاء.',
  },
  {
    id: 'lex-11',
    word: 'الأَسْطُرْلاب',
    root: 'س ط ر ل ب',
    category: 'science',
    categoryLabel: 'العلوم والفلك',
    plural: 'أسطرلابات',
    synonym: 'ذات الصفائح، مرصد الجيب الفلكي',
    antonym: '—',
    meaning: 'آلة فلكية عربية دقيقة قديماً تُستخدم لقياس ارتفاع الشمس والنجوم وتحديد المواقيت والقبلة.',
    witness: 'أبدع فيه الفلكيون المسلمون كمريم الإسطرلابية والزرقالي.',
  },
  {
    id: 'lex-12',
    word: 'الخَوَارِزْمِيَّة',
    root: 'خ و ر ز م',
    category: 'science',
    categoryLabel: 'العلوم والفلك',
    plural: 'خوارزميات',
    synonym: 'منهجية الحل المتسلسل',
    antonym: 'العشوائية',
    meaning: 'مجموعة خطوات رياضية ومنطقية محددة ومتتابعة لحل مسألة علمية أو حاسوبية.',
    witness: 'نُسب المصطلح عالمياً للعالم محمد بن موسى الخوارزمي.',
  },
  {
    id: 'lex-13',
    word: 'الصَّمْد',
    root: 'ص م د',
    category: 'quranic',
    categoryLabel: 'ألفاظ قرآنية',
    synonym: 'السيد المقصود في الحوائج كلها، الباقي',
    antonym: 'المحتاج، الفاني',
    meaning: 'الذي يُقصَد في كل حاجة ولا يفتقر إلى أحد، الكامل في سؤدده وعظمته.',
    witness: 'قال تعالى: ﴿قُلْ هُوَ اللَّهُ أَحَدٌ * اللَّهُ الصَّمَدُ﴾.',
  },
  {
    id: 'lex-14',
    word: 'الأَمَد',
    root: 'أ م د',
    category: 'rhetoric',
    categoryLabel: 'الأدب والبلاغة',
    plural: 'آماد',
    synonym: 'الغاية الزمنية، المدى، الأجل',
    antonym: 'البداية، المطلع',
    meaning: 'نهاية الشيء وغايته في الزمن المتطاول؛ والفرق بين الأمد والأبد أن الأمد له غاية والأبد بلا نهاية.',
    witness: 'قال تعالى: ﴿تَوَدُّ لَوْ أَنَّ بَيْنَهَا وَبَيْنَهُ أَمَدًا بَعِيدًا﴾.',
  },
  {
    id: 'lex-15',
    word: 'الكَلَف',
    root: 'ك ل ف',
    category: 'ethics',
    categoryLabel: 'الأخلاق والقيم',
    synonym: 'المشقة، شدة التعلق',
    antonym: 'اليسر، السماحة، الانفراج',
    meaning: 'الأمر الشاق الذي يُحمل على النفس بجهد، أو شدة الاعتناء بالشيء.',
    witness: 'ومن دعاء المسلم: رفع الكُلفة والمشقة واستحضار سماحة الشرع.',
  },
  {
    id: 'lex-16',
    word: 'القَسْطَاس',
    root: 'ق س ط',
    category: 'quranic',
    categoryLabel: 'ألفاظ قرآنية',
    plural: 'قساطيس',
    synonym: 'الميزان الأقوم والأعدل',
    antonym: 'الميل، الجور، التطفيف',
    meaning: 'الميزان العدل الدقيق الذي لا يظلم في وزن ولا كيل ولا حكم.',
    witness: 'قال تعالى: ﴿وَزِنُوا بِالْقِسْطَاسِ الْمُسْتَقِيمِ﴾.',
  },
  {
    id: 'lex-17',
    word: 'التَّؤَدَة',
    root: 'و أ د',
    category: 'ethics',
    categoryLabel: 'الأخلاق والقيم',
    synonym: 'الأناة، الرفق، التمهل الحكيم',
    antonym: 'العجلة، الطيش، التسرع',
    meaning: 'التمهل والتبصر في الأمور قبل الحكم والتنفيذ، وتُعدّ من خصال الأنبياء والحكماء.',
    witness: '«التؤدة والاقتصاد والسمت الحسن جزء من أربعة وعشرين جزءاً من النبوة».',
  },
  {
    id: 'lex-18',
    word: 'الطِّبَاق',
    root: 'ط ب ق',
    category: 'rhetoric',
    categoryLabel: 'الأدب والبلاغة',
    synonym: 'المقابلة، التضاد البلاغي',
    antonym: 'الترادف',
    meaning: 'الجمع بين الشيء وضده في الكلام لإبراز المعنى وتقويته في ذهن السامع.',
    witness: 'قال تعالى: ﴿وَتَحْسَبُهُمْ أَيْقَاظًا وَهُمْ رُقُودٌ﴾.',
  },
  {
    id: 'lex-19',
    word: 'المَجَرَّة',
    root: 'ج ر ر',
    category: 'science',
    categoryLabel: 'العلوم والفلك',
    plural: 'مجرات',
    synonym: 'أُم النجوم (درب التبانة)',
    antonym: '—',
    meaning: 'منظومة كونية عظيمة تضم مئات المليارات من النجوم والكواكب والغبار الفضائي.',
    witness: 'سُمّيت قديماً بالمجرة لأنها تبدو في السماء كأثر جَرّ التبن أو النهر الأبيض.',
  },
  {
    id: 'lex-20',
    word: 'الحِجَا',
    root: 'ح ج و',
    category: 'rhetoric',
    categoryLabel: 'الأدب والبلاغة',
    synonym: 'العقل، النُّهى، الفطنة',
    antonym: 'السفه، الجهل',
    meaning: 'العقل الرصين والحكمة التي تمنع صاحبها عن الوقوع في الزلل.',
    witness: 'قال تعالى: ﴿هَلْ فِي ذَٰلِكَ قَسَمٌ لِّذِي حِجْرٍ﴾ (وبمعناها الحِجا والنهى).',
  },
];

const ARABIC_PROVERBS = [
  { text: 'مَنْ جَدَّ وَجَدَ، وَمَنْ زَرَعَ حَصَدَ، وَمَنْ سَارَ عَلَى الدَّرْبِ وَصَلَ.', note: 'في المثابرة وطلب العُلا' },
  { text: 'الْكَلِمَةُ الطَّيِّبَةُ جَوَازُ مُرُورٍ إِلَى كُلِّ الْقُلُوبِ.', note: 'في حسن الخلق والمنطق' },
  { text: 'لا خَيْرَ فِي حَسَبٍ إِذَا لَمْ يَحْمِهِ أَدَبٌ وَفِعْلٌ صَالِحٌ.', note: 'في قيمة العمل والأخلاق' },
  { text: 'لِسَانُ الْعَاقِلِ وَرَاءَ قَلْبِهِ، وَقَلْبُ الأَحْمَقِ وَرَاءَ لِسَانِهِ.', note: 'حكمة في التثبت قبل الكلام' },
  { text: 'الْوَقْتُ كَالسَّيْفِ إِنْ لَمْ تَقْطَعْهُ قَطَعَكَ.', note: 'في اغتنام الأوقات' },
  { text: 'عِنْدَ الشَّدَائِدِ تُعْرَفُ مَعَادِنُ الرِّجَالِ.', note: 'في الصدق والوفاء' },
];

export const ArabicDictionaryView: React.FC<{ language: Language }> = ({ language }) => {
  const isFr = language === 'fr';
  const [tab, setTab] = useState<'lexicon' | 'proverbs'>('lexicon');
  const [cat, setCat] = useState<DictCategory>('all');
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredEntries = useMemo(() => {
    const q = stripTashkeel(query.trim().toLowerCase());
    return ARABIC_LEXICON_DB.filter((item) => {
      if (cat !== 'all' && item.category !== cat) return false;
      if (!q) return true;
      const hay = stripTashkeel(
        `${item.word} ${item.root} ${item.meaning} ${item.synonym} ${item.antonym} ${item.witness}`.toLowerCase()
      );
      return hay.includes(q);
    });
  }, [cat, query]);

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard?.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div dir="rtl" className="space-y-5">
      <div
        className="rounded-3xl p-5 sm:p-6 space-y-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-emerald-600 text-white flex items-center justify-center shadow">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[var(--text-primary)]">
                {isFr ? 'Dictionnaire Arabe & Rhétorique' : 'المعجم العربي الشامل وبلاغة الكلمات'}
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                الجذور اللغوية، المعاني الدقيقة، المترادفات والأضداد، والشواهد من القرآن والشعر
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab('lexicon')}
              className="min-h-[42px] px-4 rounded-xl text-xs font-extrabold whitespace-nowrap cursor-pointer transition"
              style={{
                backgroundColor: tab === 'lexicon' ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: tab === 'lexicon' ? 'var(--accent-contrast)' : 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              معجم الجذور والألفاظ ({formatDigits(ARABIC_LEXICON_DB.length)})
            </button>
            <button
              type="button"
              onClick={() => setTab('proverbs')}
              className="min-h-[42px] px-4 rounded-xl text-xs font-extrabold whitespace-nowrap cursor-pointer transition"
              style={{
                backgroundColor: tab === 'proverbs' ? 'var(--accent-gold)' : 'var(--bg-surface-alt)',
                color: tab === 'proverbs' ? '#111827' : 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              الأمثال والحكم البليغة
            </button>
          </div>
        </div>

        {tab === 'lexicon' && (
          <div className="space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute start-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ابحث عن كلمة، جذر (مثل: س ك ن)، مرادف أو شاهد..."
                className="w-full min-h-[44px] ps-10 pe-4 rounded-2xl text-sm outline-none"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'all', label: 'جميع الألفاظ' },
                  { id: 'quranic', label: 'ألفاظ قرآنية' },
                  { id: 'ethics', label: 'الأخلاق والقيم' },
                  { id: 'rhetoric', label: 'الأدب والبلاغة' },
                  { id: 'science', label: 'العلوم والفلك' },
                ] as const
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCat(c.id)}
                  className="min-h-[38px] px-3.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer border"
                  style={{
                    backgroundColor: cat === c.id ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                    borderColor: cat === c.id ? 'var(--accent-primary)' : 'var(--border-subtle)',
                    color: cat === c.id ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  }}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {tab === 'lexicon' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredEntries.map((item) => (
            <article
              key={item.id}
              className="rounded-3xl p-5 space-y-3"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-arabic-serif text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                    {item.word}
                  </h3>
                  <div className="text-xs font-semibold text-[var(--accent-primary)]">
                    الجذر: ({item.root}) {item.plural ? `· الجمع: ${item.plural}` : ''} · {item.categoryLabel}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void copyText(item.id, `${item.word}: ${item.meaning}\n${item.witness}`)}
                  className="min-h-[38px] px-3 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  {copiedId === item.id ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedId === item.id ? 'نُسخ' : 'نسخ'}</span>
                </button>
              </div>

              <p className="text-sm leading-relaxed text-[var(--text-primary)]">{item.meaning}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl p-2.5 bg-[var(--bg-surface-alt)]">
                  <span className="font-bold text-emerald-600">المرادف: </span>
                  <span className="text-[var(--text-secondary)]">{item.synonym}</span>
                </div>
                <div className="rounded-xl p-2.5 bg-[var(--bg-surface-alt)]">
                  <span className="font-bold text-rose-600">الضد: </span>
                  <span className="text-[var(--text-secondary)]">{item.antonym}</span>
                </div>
              </div>

              <div className="rounded-2xl p-3 text-xs font-arabic-serif leading-relaxed bg-[var(--gold-soft)] text-[var(--text-primary)] border border-[var(--accent-gold)]/40">
                {item.witness}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ARABIC_PROVERBS.map((prov, idx) => (
            <div
              key={idx}
              className="rounded-3xl p-5 space-y-2.5"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div className="text-xs font-bold text-[var(--accent-gold)]">{prov.note}</div>
              <p className="font-arabic-serif text-lg font-bold text-[var(--text-primary)] leading-loose">
                «{prov.text}»
              </p>
              <button
                type="button"
                onClick={() => void copyText(`prov-${idx}`, prov.text)}
                className="min-h-[36px] px-3 rounded-xl bg-[var(--bg-surface-alt)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copiedId === `prov-${idx}` ? 'تم النسخ ✓' : 'نسخ الحكمة'}</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 2. DAILY HABIT BUILDER & PROGRESS TRACKER (متتبع العادات والإنجاز اليومي)
// ============================================================================
interface HabitItem {
  id: string;
  title: string;
  category: 'worship' | 'knowledge' | 'health' | 'skills';
  streak: number;
  lastCheckedDate: string | null;
}

const HABITS_STORAGE_KEY = 'maalem_habits_builder_v1';

const DEFAULT_HABITS: HabitItem[] = [
  { id: 'hb-1', title: 'ورد القرآن اليومي (صفحتان فأكثر)', category: 'worship', streak: 3, lastCheckedDate: null },
  { id: 'hb-2', title: 'أذكار الصباح والمساء كاملة', category: 'worship', streak: 5, lastCheckedDate: null },
  { id: 'hb-3', title: 'قراءة ١٥ صفحة من كتاب نافع', category: 'knowledge', streak: 2, lastCheckedDate: null },
  { id: 'hb-4', title: 'المشي السريع أو الرياضة ٣٠ دقيقة', category: 'health', streak: 1, lastCheckedDate: null },
  { id: 'hb-5', title: 'شرب ٨ أكواب من الماء النقي', category: 'health', streak: 4, lastCheckedDate: null },
  { id: 'hb-6', title: 'مراجعة مهارة مهنية أو حفظ ٣ مفردات جديدة', category: 'skills', streak: 2, lastCheckedDate: null },
];

function getTodayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export const HabitBuilderView: React.FC<{ language: Language }> = ({ language }) => {
  const isFr = language === 'fr';
  const today = getTodayIso();

  const [habits, setHabits] = useState<HabitItem[]>(() => {
    try {
      const raw = localStorage.getItem(HABITS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as HabitItem[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return DEFAULT_HABITS;
  });

  const [newTitle, setNewTitle] = useState('');
  const [newCat, setNewCat] = useState<HabitItem['category']>('worship');
  const [filterCat, setFilterCat] = useState<'all' | HabitItem['category']>('all');

  useEffect(() => {
    try {
      localStorage.setItem(HABITS_STORAGE_KEY, JSON.stringify(habits));
    } catch {
      // ignore
    }
  }, [habits]);

  const toggleHabitToday = (id: string) => {
    playTasbeehTap(true);
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== id) return h;
        const alreadyDoneToday = h.lastCheckedDate === today;
        return {
          ...h,
          lastCheckedDate: alreadyDoneToday ? null : today,
          streak: alreadyDoneToday ? Math.max(0, h.streak - 1) : h.streak + 1,
        };
      })
    );
  };

  const addHabit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newTitle.trim();
    if (!clean) return;
    playTasbeehTap(true);
    setHabits((prev) => [
      { id: `hb-${Date.now()}`, title: clean, category: newCat, streak: 0, lastCheckedDate: null },
      ...prev,
    ]);
    setNewTitle('');
  };

  const removeHabit = (id: string) => {
    setHabits((prev) => prev.filter((h) => h.id !== id));
  };

  const doneCount = habits.filter((h) => h.lastCheckedDate === today).length;
  const pct = habits.length > 0 ? Math.round((doneCount / habits.length) * 100) : 0;
  const visible = habits.filter((h) => filterCat === 'all' || h.category === filterCat);

  const catLabels: Record<HabitItem['category'], string> = {
    worship: 'عبادات وطاعات',
    knowledge: 'قراءة وعلم',
    health: 'صحة ولياقة',
    skills: 'تطوير ومهارات',
  };

  return (
    <div dir="rtl" className="space-y-5">
      <div
        className="rounded-3xl p-5 sm:p-6 space-y-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white flex items-center justify-center shadow">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[var(--text-primary)]">
                {isFr ? 'Suivi des Habitudes Quotidiennes' : 'متتبع العادات والإنجاز اليومي'}
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                أنجزت اليوم {formatDigits(doneCount)} من أصل {formatDigits(habits.length)} عادات ({formatDigits(pct)}%)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-extrabold">
            <span className="px-3 py-2 rounded-xl bg-amber-500/15 text-amber-600 inline-flex items-center gap-1.5">
              <Flame className="w-4 h-4" />
              <span>أطول سلسلة: {formatDigits(Math.max(0, ...habits.map((h) => h.streak)))} يوم</span>
            </span>
          </div>
        </div>

        {/* Daily Progress Bar */}
        <div className="w-full h-3 rounded-full bg-[var(--bg-surface-alt)] overflow-hidden border border-[var(--border-subtle)]">
          <div
            className="h-full transition-all duration-300 rounded-full"
            style={{
              width: `${pct}%`,
              background: 'linear-gradient(90deg, #10b981 0%, #059669 60%, #f59e0b 100%)',
            }}
          />
        </div>

        {/* Add Custom Habit */}
        <form onSubmit={addHabit} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 pt-1">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="أضف عادة يومية جديدة (مثال: صلاة الضحى، تعلم ١٠ كلمات...)"
            className="sm:col-span-7 min-h-[44px] px-4 rounded-xl text-sm outline-none"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />
          <select
            value={newCat}
            onChange={(e) => setNewCat(e.target.value as HabitItem['category'])}
            className="sm:col-span-3 min-h-[44px] px-3 rounded-xl text-xs font-bold outline-none"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <option value="worship">عبادات وطاعات</option>
            <option value="knowledge">قراءة وعلم</option>
            <option value="health">صحة ولياقة</option>
            <option value="skills">تطوير ومهارات</option>
          </select>
          <button
            type="submit"
            className="sm:col-span-2 min-h-[44px] px-4 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] font-extrabold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة</span>
          </button>
        </form>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-2">
          {(['all', 'worship', 'knowledge', 'health', 'skills'] as const).map((cid) => (
            <button
              key={cid}
              type="button"
              onClick={() => setFilterCat(cid)}
              className="min-h-[36px] px-3 rounded-xl text-xs font-bold cursor-pointer border"
              style={{
                backgroundColor: filterCat === cid ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                borderColor: filterCat === cid ? 'var(--accent-primary)' : 'var(--border-subtle)',
                color: filterCat === cid ? 'var(--accent-primary)' : 'var(--text-secondary)',
              }}
            >
              {cid === 'all' ? 'الكل' : catLabels[cid]}
            </button>
          ))}
        </div>
      </div>

      {/* Habits List */}
      <div className="space-y-2.5">
        {visible.map((h) => {
          const isDone = h.lastCheckedDate === today;
          return (
            <div
              key={h.id}
              className="rounded-2xl p-4 flex items-center justify-between gap-3 transition"
              style={{
                backgroundColor: isDone ? 'var(--accent-soft)' : 'var(--bg-surface)',
                border: `1px solid ${isDone ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <button
                type="button"
                onClick={() => toggleHabitToday(h.id)}
                className="flex-1 flex items-center gap-3 text-start cursor-pointer"
              >
                <span
                  className="w-8 h-8 rounded-xl border-2 flex items-center justify-center shrink-0 transition"
                  style={{
                    backgroundColor: isDone ? 'var(--accent-primary)' : 'transparent',
                    borderColor: isDone ? 'var(--accent-primary)' : 'var(--text-muted)',
                    color: '#FFFFFF',
                  }}
                >
                  {isDone && <Check className="w-4 h-4 stroke-[3]" />}
                </span>
                <div>
                  <div
                    className={`font-bold text-sm sm:text-base ${isDone ? 'line-through opacity-80' : ''}`}
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {h.title}
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)]">
                    {catLabels[h.category]} · سلسلتك المتواصلة: {formatDigits(h.streak)} يوم
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => removeHabit(h.id)}
                aria-label="حذف العادة"
                className="w-10 h-10 rounded-xl bg-[var(--bg-surface-alt)] hover:bg-rose-500/15 hover:text-rose-600 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================================
// 3. SHARIA & SCIENTIFIC UNIT CONVERTER (محوّل الوحدات والمقاييس الشرعية والعلمية)
// ============================================================================
type UnitDomainId = 'sharia_volume' | 'sharia_weight' | 'length' | 'mass' | 'temperature' | 'speed';

interface UnitOption {
  id: string;
  label: string;
  toBase: (v: number) => number;
  fromBase: (b: number) => number;
}

const UNIT_DOMAINS: Record<UnitDomainId, { title: string; subtitle: string; units: UnitOption[] }> = {
  sharia_volume: {
    title: 'المكاييل الشرعية والحجوم',
    subtitle: 'التحويل الدقيق بين الصاع النبوي، المد، الوسق، واللتر (الجمهور ~2.4 لتر)',
    units: [
      { id: 'liter', label: 'لتر (L)', toBase: (v) => v, fromBase: (b) => b },
      { id: 'saa', label: 'صاع نبوي (٤ أمداد ≈ ٢.٤ لتر)', toBase: (v) => v * 2.4, fromBase: (b) => b / 2.4 },
      { id: 'mudd', label: 'مدّ نبوي (ملء الكفين ≈ ٠.٦ لتر)', toBase: (v) => v * 0.6, fromBase: (b) => b / 0.6 },
      { id: 'wasq', label: 'وَسْق (٦٠ صاعاً ≈ ١٤٤ لتر)', toBase: (v) => v * 144, fromBase: (b) => b / 144 },
      { id: 'ml', label: 'ملليلتر (mL)', toBase: (v) => v / 1000, fromBase: (b) => b * 1000 },
    ],
  },
  sharia_weight: {
    title: 'الموازين الشرعية (الذهب والزكاة)',
    subtitle: 'المثقال والدينار الإسلامي والدرهم الفضي مقابل الغرام والكيلوغرام',
    units: [
      { id: 'gram', label: 'غرام (g)', toBase: (v) => v, fromBase: (b) => b },
      { id: 'kg', label: 'كيلوغرام (kg)', toBase: (v) => v * 1000, fromBase: (b) => b / 1000 },
      { id: 'mithqal', label: 'مثقال / دينار ذهبي (٤.٢٥ غ)', toBase: (v) => v * 4.25, fromBase: (b) => b / 4.25 },
      { id: 'dirham', label: 'درهم فضي شرعي (٢.٩٧٥ غ)', toBase: (v) => v * 2.975, fromBase: (b) => b / 2.975 },
      { id: 'nisab_gold', label: 'نصاب الذهب (٨٥ غ)', toBase: (v) => v * 85, fromBase: (b) => b / 85 },
      { id: 'nisab_silver', label: 'نصاب الفضة (٥٩٥ غ)', toBase: (v) => v * 595, fromBase: (b) => b / 595 },
    ],
  },
  length: {
    title: 'المسافات والأطوال',
    subtitle: 'المتر، الكيلومتر، الميل، البرد والفرسخ الشرعي',
    units: [
      { id: 'km', label: 'كيلومتر (km)', toBase: (v) => v * 1000, fromBase: (b) => b / 1000 },
      { id: 'meter', label: 'متر (m)', toBase: (v) => v, fromBase: (b) => b },
      { id: 'mile', label: 'ميل بري دولي (Mile)', toBase: (v) => v * 1609.344, fromBase: (b) => b / 1609.344 },
      { id: 'farsakh', label: 'فرسخ شرعي (≈ ٥.٥٤ كم)', toBase: (v) => v * 5544, fromBase: (b) => b / 5544 },
      { id: 'marhala', label: 'مرحلة سفر / قصر الصلاة (≈ ٨٠ كم)', toBase: (v) => v * 80640, fromBase: (b) => b / 80640 },
    ],
  },
  mass: {
    title: 'الكتل والأوزان العلمية',
    subtitle: 'الطن، الكيلوغرام، الغرام، الرطل (البوند) والأونصة',
    units: [
      { id: 'kg', label: 'كيلوغرام (kg)', toBase: (v) => v, fromBase: (b) => b },
      { id: 'gram', label: 'غرام (g)', toBase: (v) => v / 1000, fromBase: (b) => b * 1000 },
      { id: 'ton', label: 'طن متري (t)', toBase: (v) => v * 1000, fromBase: (b) => b / 1000 },
      { id: 'lb', label: 'باوند / رطل دولي (lb)', toBase: (v) => v * 0.453592, fromBase: (b) => b / 0.453592 },
      { id: 'oz', label: 'أونصة (oz)', toBase: (v) => v * 0.0283495, fromBase: (b) => b / 0.0283495 },
    ],
  },
  temperature: {
    title: 'درجات الحرارة',
    subtitle: 'مئوية (سيلسيوس)، فهرنهايت، وكلفن العلمية',
    units: [
      { id: 'c', label: 'مئوية (°C)', toBase: (v) => v, fromBase: (b) => b },
      { id: 'f', label: 'فهرنهايت (°F)', toBase: (v) => ((v - 32) * 5) / 9, fromBase: (b) => (b * 9) / 5 + 32 },
      { id: 'k', label: 'كلفن (K)', toBase: (v) => v - 273.15, fromBase: (b) => b + 273.15 },
    ],
  },
  speed: {
    title: 'السرعة والملاحة',
    subtitle: 'كم/ساعة، م/ث، العقدة البحرية والجوية (Knot)',
    units: [
      { id: 'kmh', label: 'كيلومتر/ساعة (km/h)', toBase: (v) => v, fromBase: (b) => b },
      { id: 'ms', label: 'متر/ثانية (m/s)', toBase: (v) => v * 3.6, fromBase: (b) => b / 3.6 },
      { id: 'knot', label: 'عقدة بحرية/جوية (Knot)', toBase: (v) => v * 1.852, fromBase: (b) => b / 1.852 },
      { id: 'mph', label: 'ميل/ساعة (mph)', toBase: (v) => v * 1.60934, fromBase: (b) => b / 1.60934 },
    ],
  },
};

export const ScienceUnitConverterView: React.FC<{ language: Language }> = ({ language }) => {
  const isFr = language === 'fr';
  const [domain, setDomain] = useState<UnitDomainId>('sharia_volume');
  const currentDomain = UNIT_DOMAINS[domain];
  const [fromId, setFromId] = useState(currentDomain.units[1].id);
  const [toId, setToId] = useState(currentDomain.units[0].id);
  const [inputVal, setInputVal] = useState('1');

  const switchDomain = (next: UnitDomainId) => {
    setDomain(next);
    const units = UNIT_DOMAINS[next].units;
    setFromId(units[1]?.id || units[0].id);
    setToId(units[0].id);
    setInputVal('1');
  };

  const fromUnit = currentDomain.units.find((u) => u.id === fromId) || currentDomain.units[0];
  const toUnit = currentDomain.units.find((u) => u.id === toId) || currentDomain.units[0];

  const numericInput = Number(inputVal);
  const baseValue = Number.isFinite(numericInput) ? fromUnit.toBase(numericInput) : 0;
  const convertedVal = Number.isFinite(numericInput) ? toUnit.fromBase(baseValue) : 0;

  return (
    <div dir="rtl" className="space-y-5">
      <div
        className="rounded-3xl p-5 sm:p-6 space-y-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-600 to-indigo-700 text-white flex items-center justify-center shadow">
            <Scale className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[var(--text-primary)]">
              {isFr ? 'Convertisseur Universel & Mesures Islamiques' : 'محوّل الوحدات والمقاييس الشرعية والعلمية'}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {currentDomain.subtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {(Object.keys(UNIT_DOMAINS) as UnitDomainId[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => switchDomain(key)}
              className="min-h-[40px] px-3.5 rounded-xl text-xs font-extrabold whitespace-nowrap cursor-pointer border transition"
              style={{
                backgroundColor: domain === key ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                borderColor: domain === key ? 'var(--accent-primary)' : 'var(--border-subtle)',
                color: domain === key ? 'var(--accent-contrast)' : 'var(--text-primary)',
              }}
            >
              {UNIT_DOMAINS[key].title}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-center pt-2">
          <div className="md:col-span-5 rounded-2xl p-4 space-y-2.5 bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)]">
            <label className="text-xs font-bold text-[var(--text-secondary)]">من وحدة:</label>
            <select
              value={fromUnit.id}
              onChange={(e) => setFromId(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-xl text-xs font-bold outline-none bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)]"
            >
              {currentDomain.units.map((u) => (
                <option key={u.id} value={u.id}>{u.label}</option>
              ))}
            </select>
            <input
              type="number"
              step="any"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              className="w-full min-h-[48px] px-3 rounded-xl text-xl font-black tabular-nums outline-none bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--accent-primary)]/40"
              dir="ltr"
            />
          </div>

          <div className="md:col-span-1 flex justify-center">
            <button
              type="button"
              onClick={() => {
                setFromId(toUnit.id);
                setToId(fromUnit.id);
              }}
              aria-label="تبديل الوحدات"
              className="w-11 h-11 rounded-full bg-[var(--accent-primary)] text-[var(--accent-contrast)] flex items-center justify-center shadow cursor-pointer hover:scale-105 transition"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>
          </div>

          <div className="md:col-span-5 rounded-2xl p-4 space-y-2.5 bg-[var(--accent-soft)] border border-[var(--accent-primary)]/40">
            <label className="text-xs font-bold text-[var(--text-secondary)]">إلى وحدة:</label>
            <select
              value={toUnit.id}
              onChange={(e) => setToId(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-xl text-xs font-bold outline-none bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)]"
            >
              {currentDomain.units.map((u) => (
                <option key={u.id} value={u.id}>{u.label}</option>
              ))}
            </select>
            <div
              className="w-full min-h-[48px] px-3 rounded-xl text-xl font-black tabular-nums flex items-center bg-[var(--bg-surface)] text-[var(--accent-primary)] border border-[var(--border-subtle)]"
              dir="ltr"
            >
              {Number.isFinite(convertedVal)
                ? Number(convertedVal.toFixed(4)).toString()
                : '0'}
            </div>
          </div>
        </div>

        {/* All Equivalents Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2">
          {currentDomain.units.map((u) => (
            <div
              key={u.id}
              className="rounded-xl p-3 bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] space-y-0.5"
            >
              <div className="text-[11px] font-bold text-[var(--text-secondary)]">{u.label}</div>
              <div className="text-sm font-black text-[var(--text-primary)] tabular-nums" dir="ltr">
                {Number(u.fromBase(baseValue).toFixed(4))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
