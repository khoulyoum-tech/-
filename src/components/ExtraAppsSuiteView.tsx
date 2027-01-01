import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Flame,
  History,
  LayoutGrid,
  Lightbulb,
  PlayCircle,
  Plus,
  Scale,
  Search,
  Star,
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
  {
    id: 'lex-21',
    word: 'الأَمَانَة',
    root: 'أ م ن',
    category: 'ethics',
    categoryLabel: 'الأخلاق والقيم',
    plural: 'أمانات',
    synonym: 'الصدق، الوفاء بالعهد، الصون',
    antonym: 'الخيانة، الغدر، التضييع',
    meaning: 'حفظ الحقوق والودائع والأسرار وأداؤها إلى أهلها على وجهها دون نقص.',
    witness: 'قال تعالى: ﴿إِنَّ اللَّهَ يَأْمُرُكُمْ أَن تُؤَدُّوا الْأَمَانَاتِ إِلَىٰ أَهْلِهَا﴾.',
  },
  {
    id: 'lex-22',
    word: 'الوِجْدَان',
    root: 'و ج د',
    category: 'rhetoric',
    categoryLabel: 'الأدب والبلاغة',
    synonym: 'الشعور الباطن، الإحساس، العاطفة',
    antonym: 'التبلد، الجمود، القسوة',
    meaning: 'ما يجده الإنسان في نفسه من إحساس داخلي ومشاعر صادقة تجاه الحق والجمال.',
    witness: 'شعر الوجدان: الشعر الذي يصدر عن تجربة شعورية عميقة وصدق في الإحساس.',
  },
  {
    id: 'lex-23',
    word: 'البَسِيطَة',
    root: 'ب س ط',
    category: 'science',
    categoryLabel: 'العلوم والفلك',
    synonym: 'الأرض الممتدة، الغبراء',
    antonym: 'السماء، المرتفع، الجبل',
    meaning: 'وجه الأرض الفسيح المنبسط؛ وسميت بذلك لامتدادها واتساعها.',
    witness: '«أضحى الثنائي بديلاً من تدانينا... على البسيطة ما أبهى ليالينا».',
  },
  {
    id: 'lex-24',
    word: 'السَّجِيَّة',
    root: 'س ج و',
    category: 'ethics',
    categoryLabel: 'الأخلاق والقيم',
    plural: 'سجايا',
    synonym: 'الطبع الأصيل، الخليقة، الفطرة',
    antonym: 'التكلف، التصنع',
    meaning: 'الخلق الثابت الراسخ في نفس الإنسان الذي يصدر عنه بلا تكلف.',
    witness: '«وإنما الأمم الأخلاق ما بقيت... وتُعرف نفس المرء من سجاياه».',
  },
  {
    id: 'lex-25',
    word: 'الرَّيْب',
    root: 'ر ي ب',
    category: 'quranic',
    categoryLabel: 'ألفاظ قرآنية',
    synonym: 'الشك، القلق، التردد',
    antonym: 'اليقين، الطمأنينة، الجزم',
    meaning: 'الشك المصحوب بقلق واضطراب في النفس؛ وقد ورد منفياً عن القرآن الكريم.',
    witness: 'قال تعالى: ﴿ذَٰلِكَ الْكِتَابُ لَا رَيْبَ ۛ فِيهِ هُدًى لِّلْمُتَّقِينَ﴾.',
  },
  {
    id: 'lex-26',
    word: 'الفِطْنَة',
    root: 'ف ط ن',
    category: 'ethics',
    categoryLabel: 'الأخلاق والقيم',
    synonym: 'الذكاء، الحصافة، النباهة',
    antonym: 'الغفلة، البلادة، السذاجة',
    meaning: 'سرعة الفهم وحسن الإدراك لدقائق الأمور ومقاصدها.',
    witness: '«المؤمن كَيِّسٌ فطنٌ حذرٌ في غير سوء ظن».',
  },
  {
    id: 'lex-27',
    word: 'الجِنَاس',
    root: 'ج ن س',
    category: 'rhetoric',
    categoryLabel: 'الأدب والبلاغة',
    synonym: 'التجنيس اللفظي',
    antonym: '—',
    meaning: 'اتفاق لفظتين في النطق أو تشابههما مع اختلاف المعنى، ويُعد من محسنات البديع.',
    witness: 'قال تعالى: ﴿وَيَوْمَ تَقُومُ السَّاعَةُ يُقْسِمُ الْمُجْرِمُونَ مَا لَبِثُوا غَيْرَ سَاعَةٍ﴾.',
  },
  {
    id: 'lex-28',
    word: 'الإِيْثَار',
    root: 'أ ث ر',
    category: 'ethics',
    categoryLabel: 'الأخلاق والقيم',
    synonym: 'التفضيل، البذل، التضحية',
    antonym: 'الأثرة، الأنانية، الشح',
    meaning: 'تقديم الغير على النفس في النفع والحاجة رغم الاحتياج الشديد.',
    witness: 'قال تعالى: ﴿وَيُؤْثِرُونَ عَلَىٰ أَنفُسِهِمْ وَلَوْ كَانَ بِهِمْ خَصَاصَةٌ﴾.',
  },
  {
    id: 'lex-29',
    word: 'الأُفُق',
    root: 'أ ف ق',
    category: 'science',
    categoryLabel: 'العلوم والفلك',
    plural: 'آفاق',
    synonym: 'المدى البعيد، منتهى البصر',
    antonym: 'المركز، القريب',
    meaning: 'خط التلاقي الظاهري بين السماء والأرض في منتهى ما تراه العين.',
    witness: 'قال تعالى: ﴿سَنُرِيهِمْ آيَاتِنَا فِي الْآفَاقِ وَفِي أَنفُسِهِمْ﴾.',
  },
  {
    id: 'lex-30',
    word: 'النَّجْدَة',
    root: 'ن ج د',
    category: 'ethics',
    categoryLabel: 'الأخلاق والقيم',
    synonym: 'الإغاثة، العون، الشهامة',
    antonym: 'الخذلان، التخلي، الجبن',
    meaning: 'المسارعة إلى نصرة الملهوف وإغاثة المحتاج بشجاعة ونبل.',
    witness: '«أهل النجدة والمروءة هم سُند الضعيف في النوائب».',
  },
  {
    id: 'lex-31',
    word: 'البَشَاشَة',
    root: 'ب ش ش',
    category: 'ethics',
    categoryLabel: 'الأخلاق والقيم',
    synonym: 'طلاقة الوجه، الترحاب، الابتسامة',
    antonym: 'العبوس، التجهم، الجفاء',
    meaning: 'حسن الاستقبال وطلاقة الوجه مع اللطف في لقاء الناس.',
    witness: '«تبسمك في وجه أخيك لك صدقة».',
  },
  {
    id: 'lex-32',
    word: 'الصَّدْع',
    root: 'ص د ع',
    category: 'quranic',
    categoryLabel: 'ألفاظ قرآنية',
    plural: 'صدوع',
    synonym: 'الشق، الإجهار بالحق، الإبانة',
    antonym: 'الالتئام، الكتمان',
    meaning: 'إظهار الحق بوضوح وقوة؛ أو الشق في الأرض والصخر عند النبات.',
    witness: 'قال تعالى: ﴿فَاصْدَعْ بِمَا تُؤْمَرُ وَأَعْرِضْ عَنِ الْمُشْرِكِينَ﴾.',
  },
  {
    id: 'lex-33',
    word: 'الرَّوَاء',
    root: 'ر و ي',
    category: 'rhetoric',
    categoryLabel: 'الأدب والبلاغة',
    synonym: 'الجمال البهي، الحسن، الماء العذب',
    antonym: 'الذُّبول، القبح، الظمأ',
    meaning: 'المنظر الحسن الجليل والماء العذب الذي يُروي النفس والبدن.',
    witness: '«كلامٌ له رواء وطلاوة تستهوي القلوب».',
  },
  {
    id: 'lex-34',
    word: 'السُّدُم',
    root: 'س د م',
    category: 'science',
    categoryLabel: 'العلوم والفلك',
    plural: 'سُدُم',
    synonym: 'الغيوم الكونية الغازية',
    antonym: 'الفراغ الخالص',
    meaning: 'سحب هائلة من الغبار والغازات في الفضاء تولد فيها النجوم الجديدة.',
    witness: 'من روائع الفلك الحديث رصد السُّدُم الكونية كسديم الجبّار.',
  },
];

const ARABIC_PROVERBS = [
  { text: 'مَنْ جَدَّ وَجَدَ، وَمَنْ زَرَعَ حَصَدَ، وَمَنْ سَارَ عَلَى الدَّرْبِ وَصَلَ.', note: 'في المثابرة وطلب العُلا' },
  { text: 'الْكَلِمَةُ الطَّيِّبَةُ جَوَازُ مُرُورٍ إِلَى كُلِّ الْقُلُوبِ.', note: 'في حسن الخلق والمنطق' },
  { text: 'لا خَيْرَ فِي حَسَبٍ إِذَا لَمْ يَحْمِهِ أَدَبٌ وَفِعْلٌ صَالِحٌ.', note: 'في قيمة العمل والأخلاق' },
  { text: 'لِسَانُ الْعَاقِلِ وَرَاءَ قَلْبِهِ، وَقَلْبُ الأَحْمَقِ وَرَاءَ لِسَانِهِ.', note: 'حكمة في التثبت قبل الكلام' },
  { text: 'الْوَقْتُ كَالسَّيْفِ إِنْ لَمْ تَقْطَعْهُ قَطَعَكَ.', note: 'في اغتنام الأوقات' },
  { text: 'عِنْدَ الشَّدَائِدِ تُعْرَفُ مَعَادِنُ الرِّجَالِ.', note: 'في الصدق والوفاء' },
  { text: 'الْعَقْلُ زِينَةُ الْفَتَى، وَالأَدَبُ تَاجُهُ، وَالصَّدْقُ عِنْوَانُهُ.', note: 'في كمال الشخصية' },
  { text: 'مَا طَارَ طَيْرٌ وَارْتَفَعَ، إِلَّا كَمَا طَارَ وَقَعَ.', note: 'في التواضع واجتناب الكِبر' },
  { text: 'الصَّبْرُ مِفْتَاحُ الْفَرَجِ، وَالْيَقِينُ زَادُ الْمُؤْمِنِ.', note: 'في الثبات والأمل' },
  { text: 'خَيْرُ الْكَلامِ مَا قَلَّ وَدَلَّ.', note: 'في الإيجاز والبلاغة' },
];

const DAILY_LINGUISTIC_TIPS = [
  'في تقسيم البرء: أفاقَ من الغشي، وصحَّ من العِلّة، وصحا من السُّكر، واندملَ من الجُرح.',
  'في تقسيم النظر: الرَّمق بالنظر السريع، والتَّأمُّل بطول الفكر، واللَّحظ بمؤخِّر العين.',
  'في الفروق الدقيقة: السَّنَة للشدّة والجدب، والعام للرخاء والخصب في الاستعمال القرآني البديع.',
  'في تقسيم الأصوات: الهديل للحمام، والهدير للبحر والرعد، والحفيف للشجر، والخرير للماء.',
];

const LINGUISTIC_DIFFERENCES = [
  { pair: 'الرؤيا والحُلم', diff: 'الرؤيا ما كان صالحاً من الله تعالى في المنام، والحُلم ما كان من الشيطان أو حديث النفس.' },
  { pair: 'الغيث والمطر', diff: 'الغيث يُستعمل غالباً للخير والرحمة والسقيا، والمطر قد يُستعمل للعذاب أو السقيا بحسب السياق.' },
  { pair: 'الجلوس والقعود', diff: 'القعود يكون لمن كان قائماً، والجلوس يكون لمن كان مضطجعاً أو متكئاً فاستوى قاعداً.' },
  { pair: 'الشِّفاء والبُرء', diff: 'البرء زوال المرض تماماً وعودة البدن لأصله، والشفاء بلوغ غاية السلامة جسداً وقلباً.' },
  { pair: 'الكِبْر والتَّكبُّر', diff: 'الكبر شعور باطني بالعظمة، والتكبر إظهار ذلك بالقول والفعل على الناس.' },
  { pair: 'المدح والثناء', diff: 'المدح قد يكون عن أول مرّة ولحي أو لغير حي، والثناء تكرير المدح وإطالته بالخير.' },
];

const COMMON_MISTAKES = [
  { wrong: 'مبروك', right: 'مُبارك', note: 'لأن «مبروك» من بَرَكَ البعير، والصواب مُبارك من البركة.' },
  { wrong: 'أثّر على', right: 'أثّر في', note: 'الفعل أثّر يتعدّى بـ «في» لا بـ «على» في الفصحى.' },
  { wrong: 'ساهم في', right: 'أَسْهَمَ في / شاركَ في', note: 'ساهم تعني قارع بالقرعة، وأسهم تعني شارك بنصيب.' },
  { wrong: 'مدراء', right: 'مُدِيرُون', note: 'جمع مدير هو مديرون (جمع مذكر سالم) لأنه من الفعل أدار.' },
  { wrong: 'نفس الشئ', right: 'الشيءُ نفسُهُ / عينُهُ', note: 'التوكيد المعنوي يتبع المؤكَّد في العربية.' },
  { wrong: 'طالما', right: 'ما دامَ', note: '«طالما» تعني كثرة الوقوع، أما الاستمرار فـ «ما دام».' },
];

const SPELLING_RULES = [
  { title: 'همزة الوصل', rule: 'تُكتب ألفاً بدون همزة (ا)، وتُلفظ في بدء الكلام وتسقط في درجه، مثل: اسم، ابن، استغفار، الكتاب.' },
  { title: 'همزة القطع', rule: 'تُكتب وتُلفظ دائماً (أ / إ)، مثل: أحمد، إكرام، أخذ، إلى، أو.' },
  { title: 'الهمزة المتوسطة', rule: 'تُكتب على حرف يناسب أقوى الحركتين (الكسرة > الضمة > الفتحة > السكون)، مثل: سُئِل، مؤمن، سأل، رأس.' },
  { title: 'الهمزة المتطرفة', rule: 'تُكتب على حرف يناسب حركة ما قبلها فقط، مثل: شاطئ، لؤلؤ، مرفأ، سماء (على السطر بعد ساكن).' },
];

const VERB_CONJUGATIONS = [
  { root: 'ك ت ب', past: 'كَتَبَ', present: 'يَكْتُبُ', imp: 'اُكْتُبْ', active: 'كاتِب', passive: 'مَكتوب', masdar: 'كِتابة' },
  { root: 'ع ل م', past: 'عَلِمَ', present: 'يَعْلَمُ', imp: 'اِعْلَمْ', active: 'عالِم', passive: 'مَعلوم', masdar: 'عِلْم' },
  { root: 'س ك ن', past: 'سَكَنَ', present: 'يَسْكُنُ', imp: 'اُسْكُنْ', active: 'ساكِن', passive: 'مَسكون', masdar: 'سُكون / سَكن' },
  { root: 'ص ب ر', past: 'صَبَرَ', present: 'يَصْبِرُ', imp: 'اِصْبِرْ', active: 'صابِر', passive: 'مَصبور عليه', masdar: 'صَبْر' },
  { root: 'أ م ن', past: 'أَمِنَ', present: 'يَأْمَنُ', imp: 'اِئْمَنْ', active: 'آمِن', passive: 'مَأمون', masdar: 'أَمْن / أمانة' },
];

const DICT_RECENT_KEY = 'zad_dict_recent_v1';
const DICT_FAVS_KEY = 'zad_dict_favs_v1';
const DEFAULT_RECENT = ['ولد', 'مرا', 'خزي', 'مبهر', 'طعن', 'تجبر', 'منذر', 'سير', 'رمز', 'احتار'];

export const ArabicDictionaryView: React.FC<{ language: Language; initialQuery?: string }> = ({
  language,
  initialQuery = '',
}) => {
  const isFr = language === 'fr';
  const [bottomTab, setBottomTab] = useState<'search' | 'history' | 'favorites' | 'more'>('search');
  const [moreApp, setMoreApp] = useState<'hub' | 'diffs' | 'mistakes' | 'spelling' | 'verbs' | 'proverbs'>('hub');
  const [cat, setCat] = useState<DictCategory>('all');
  const [query, setQuery] = useState(initialQuery);
  const [tipIdx, setTipIdx] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [recentWords, setRecentWords] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(DICT_RECENT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed as string[];
      }
    } catch {
      // ignore
    }
    return DEFAULT_RECENT;
  });
  const [favIds, setFavIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(DICT_FAVS_KEY);
      return raw ? (JSON.parse(raw) as string[]) : ['lex-1', 'lex-17'];
    } catch {
      return ['lex-1'];
    }
  });

  useEffect(() => {
    if (initialQuery.trim()) {
      setQuery(initialQuery.trim());
      setBottomTab('search');
    }
  }, [initialQuery]);

  const wordOfDay = useMemo(() => {
    const idx = new Date().getDate() % ARABIC_LEXICON_DB.length;
    return ARABIC_LEXICON_DB[idx];
  }, []);

  const recordSearch = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentWords((prev) => {
      const next = [clean, ...prev.filter((w) => w !== clean)].slice(0, 16);
      try {
        localStorage.setItem(DICT_RECENT_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const toggleFav = (id: string) => {
    setFavIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
      try {
        localStorage.setItem(DICT_FAVS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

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

  const favoriteEntries = useMemo(
    () => ARABIC_LEXICON_DB.filter((item) => favIds.includes(item.id)),
    [favIds]
  );

  const deepLinkWord = encodeURIComponent(query.trim() || wordOfDay.word);
  const deepLinks = [
    { label: 'المعاني (عربي - عربي)', url: `https://www.almaany.com/ar/dict/ar-ar/${deepLinkWord}/`, bg: '#0F766E' },
    { label: 'المرادفات والأضداد', url: `https://www.almaany.com/ar/thes/${deepLinkWord}/`, bg: '#0284C7' },
    { label: 'معاني القرآن', url: `https://www.almaany.com/quran/${deepLinkWord}/`, bg: '#B45309' },
    { label: 'عربي - فرنسي', url: `https://www.almaany.com/ar/dict/ar-fr/${deepLinkWord}/`, bg: '#4338CA' },
    { label: 'عربي - إنجليزي', url: `https://www.almaany.com/ar/dict/ar-en/${deepLinkWord}/`, bg: '#334155' },
  ];

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard?.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  };

  const renderEntryCard = (item: LexiconEntry) => {
    const isFav = favIds.includes(item.id);
    return (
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
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => toggleFav(item.id)}
              aria-label="إضافة للمفضلة"
              className="w-9 h-9 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] flex items-center justify-center cursor-pointer"
            >
              <Star
                className={`w-4 h-4 ${isFav ? 'fill-amber-400 text-amber-500' : 'text-[var(--text-muted)]'}`}
              />
            </button>
            <button
              type="button"
              onClick={() => void copyText(item.id, `${item.word}: ${item.meaning}\n${item.witness}`)}
              className="min-h-[36px] px-2.5 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              {copiedId === item.id ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedId === item.id ? 'نُسخ' : 'نسخ'}</span>
            </button>
          </div>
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

        <div className="flex flex-wrap gap-1.5 pt-0.5">
          <a
            href={`https://www.almaany.com/ar/dict/ar-ar/${encodeURIComponent(item.word)}/`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-teal-500/10 text-teal-700 dark:text-teal-300 inline-flex items-center gap-1"
          >
            <ExternalLink className="w-3 h-3" />
            <span>المعنى التفصيلي</span>
          </a>
          <a
            href={`https://www.almaany.com/ar/thes/${encodeURIComponent(item.word)}/`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-sky-500/10 text-sky-700 dark:text-sky-300 inline-flex items-center gap-1"
          >
            <ExternalLink className="w-3 h-3" />
            <span>كل المرادفات والأضداد</span>
          </a>
        </div>
      </article>
    );
  };

  return (
    <div dir="rtl" className="space-y-4 pb-6">
      {/* Almaany-style Teal/Dark Header Banner + Daily Linguistic Tip + Deep Search Bar (100% Ad-Free) */}
      <div
        className="rounded-3xl p-5 sm:p-6 space-y-4 text-white shadow-xl"
        style={{
          background: 'linear-gradient(155deg, #0D1B22 0%, #0F3B46 58%, #0E5A68 100%)',
          border: '1px solid rgba(56, 189, 248, 0.25)',
        }}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-lime-400 via-teal-400 to-sky-500 flex items-center justify-center shadow">
              <BookOpen className="w-6 h-6 text-[#052E16]" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold leading-tight">
                {isFr ? 'Dictionnaire Arabe & Synonymes' : 'المعاني · المرادفات والأضداد'}
              </h2>
              <p className="text-[11px] text-cyan-200/90 font-semibold">
                لكل رسم معنى · عربي عربي · بحث عميق فوري · خالٍ تماماً من الإعلانات
              </p>
            </div>
          </div>
        </div>

        {/* Daily Linguistic Tip (tap to cycle) */}
        <button
          type="button"
          onClick={() => setTipIdx((i) => (i + 1) % DAILY_LINGUISTIC_TIPS.length)}
          className="w-full text-start rounded-2xl px-4 py-3 bg-black/30 border border-white/10 flex items-start gap-2.5 cursor-pointer hover:bg-black/40 transition"
        >
          <Lightbulb className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
          <span className="font-arabic-serif text-sm leading-relaxed text-white/95">
            {DAILY_LINGUISTIC_TIPS[tipIdx]}
          </span>
        </button>

        {/* Search Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            recordSearch(query);
            setBottomTab('search');
          }}
          className="relative"
        >
          <Search className="w-5 h-5 absolute end-4 top-1/2 -translate-y-1/2 text-cyan-200 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن مرادف أو ضد أو معنى كلمة..."
            className="w-full min-h-[48px] ps-4 pe-12 rounded-2xl text-base bg-black/35 border border-white/15 text-white placeholder:text-white/55 outline-none focus:border-cyan-300"
          />
        </form>

        {/* 1-Tap Deep-Link Search Buttons */}
        <div className="flex flex-wrap gap-1.5">
          {deepLinks.map((dl) => (
            <a
              key={dl.label}
              href={dl.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => query.trim() && recordSearch(query)}
              className="px-3 py-1.5 rounded-xl text-[11px] font-bold text-white inline-flex items-center gap-1 hover:brightness-110 transition"
              style={{ backgroundColor: dl.bg }}
            >
              <ExternalLink className="w-3 h-3" />
              <span>{dl.label}</span>
            </a>
          ))}
        </div>
      </div>

      {/* ===================== SEARCH TAB ===================== */}
      {bottomTab === 'search' && (
        <div className="space-y-4">
          {/* Word of the Day + Clean Feature Tiles (NO Ads / NO Premium Upsell!) */}
          <button
            type="button"
            onClick={() => {
              setQuery(wordOfDay.word);
              recordSearch(wordOfDay.word);
            }}
            className="w-full rounded-2xl p-4 bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] flex items-center justify-between gap-3 cursor-pointer hover:border-[var(--accent-primary)] transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-amber-400/20 text-amber-500 flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="text-start">
                <div className="text-base font-extrabold text-[var(--text-primary)]">{wordOfDay.word}</div>
                <div className="text-xs text-[var(--text-muted)]">كلمة اليوم · {wordOfDay.categoryLabel}</div>
              </div>
            </div>
            <span className="text-xs font-bold text-[var(--accent-primary)]">عرض المعنى ‹</span>
          </button>

          <div className="grid grid-cols-2 gap-3">
            <a
              href="https://www.youtube.com/results?search_query=دروس+اللغة+العربية+والمرادفات+والفروق+اللغوية"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-2xl p-4 bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col items-center text-center gap-2 hover:border-rose-500/50 transition"
            >
              <div className="w-11 h-11 rounded-2xl bg-rose-500/15 text-rose-500 flex items-center justify-center">
                <PlayCircle className="w-6 h-6" />
              </div>
              <div className="text-sm font-extrabold text-[var(--text-primary)]">فيديوهات</div>
              <div className="text-[11px] text-[var(--text-muted)]">دروس لغوية مختارة</div>
            </a>

            <button
              type="button"
              onClick={() => {
                setMoreApp('diffs');
                setBottomTab('more');
              }}
              className="rounded-2xl p-4 bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col items-center text-center gap-2 cursor-pointer hover:border-teal-500/50 transition"
            >
              <div className="w-11 h-11 rounded-2xl bg-teal-500/15 text-teal-500 flex items-center justify-center">
                <Scale className="w-6 h-6" />
              </div>
              <div className="text-sm font-extrabold text-[var(--text-primary)]">الفروق والإملاء</div>
              <div className="text-[11px] text-[var(--text-muted)]">5 تطبيقات لغوية إضافية</div>
            </button>
          </div>

          {/* Recent Search Pills (matching Almaany screenshot) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <div className="text-sm font-extrabold text-[var(--text-primary)] flex items-center gap-1.5">
                <History className="w-4 h-4 text-sky-500" />
                <span>بحثت مؤخراً</span>
              </div>
              <button
                type="button"
                onClick={() => setBottomTab('history')}
                className="text-xs font-bold text-sky-500 cursor-pointer"
              >
                عرض الكل
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {recentWords.slice(0, 10).map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => {
                    setQuery(w);
                    recordSearch(w);
                  }}
                  className="px-4 py-2 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] hover:border-sky-400 cursor-pointer transition"
                >
                  {w}
                </button>
              ))}
            </div>
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', label: `جميع الألفاظ (${formatDigits(ARABIC_LEXICON_DB.length)})` },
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
                className="min-h-[36px] px-3.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer border"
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

          {filteredEntries.length === 0 ? (
            <div className="rounded-3xl p-6 text-center bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-3">
              <div className="text-sm font-bold text-[var(--text-primary)]">
                لم نجد «{query}» في المعجم المحلي السريع — يمكنك فتحها فوراً عبر البحث العميق:
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {deepLinks.slice(0, 3).map((dl) => (
                  <a
                    key={dl.label}
                    href={dl.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl text-xs font-bold text-white inline-flex items-center gap-1.5"
                    style={{ backgroundColor: dl.bg }}
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>فتح في {dl.label}</span>
                  </a>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredEntries.map(renderEntryCard)}
            </div>
          )}
        </div>
      )}

      {/* ===================== HISTORY TAB ===================== */}
      {bottomTab === 'history' && (
        <div className="rounded-3xl p-5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-[var(--text-primary)]">
              سجل البحث ({formatDigits(recentWords.length)})
            </h3>
            <button
              type="button"
              onClick={() => {
                setRecentWords([]);
                try {
                  localStorage.removeItem(DICT_RECENT_KEY);
                } catch {
                  // ignore
                }
              }}
              className="text-xs font-bold text-rose-500 cursor-pointer"
            >
              مسح السجل
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {recentWords.map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => {
                  setQuery(w);
                  setBottomTab('search');
                }}
                className="px-4 py-2 rounded-2xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-sm font-bold text-[var(--text-primary)] cursor-pointer"
              >
                {w}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ===================== FAVORITES TAB ===================== */}
      {bottomTab === 'favorites' && (
        <div className="space-y-4">
          {favoriteEntries.length === 0 ? (
            <div className="rounded-3xl p-8 text-center bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm text-[var(--text-muted)]">
              لا توجد كلمات مفضلة بعد. اضغط علامة النجمة على أي كلمة لحفظها هنا.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {favoriteEntries.map(renderEntryCard)}
            </div>
          )}
        </div>
      )}

      {/* ===================== MORE INTEGRATED APPS TAB (5 Apps!) ===================== */}
      {bottomTab === 'more' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'diffs', label: 'الفروق اللغوية' },
                { id: 'mistakes', label: 'الأخطاء الشائعة' },
                { id: 'spelling', label: 'الإملاء والهمزات' },
                { id: 'verbs', label: 'تصريف الأفعال' },
                { id: 'proverbs', label: 'الأمثال والحكم' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMoreApp(m.id)}
                className="min-h-[38px] px-3.5 rounded-xl text-xs font-extrabold cursor-pointer border"
                style={{
                  backgroundColor: moreApp === m.id || (moreApp === 'hub' && m.id === 'diffs') ? 'var(--accent-primary)' : 'var(--bg-surface)',
                  color: moreApp === m.id || (moreApp === 'hub' && m.id === 'diffs') ? 'var(--accent-contrast)' : 'var(--text-primary)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                {m.label}
              </button>
            ))}
          </div>

          {(moreApp === 'hub' || moreApp === 'diffs') && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {LINGUISTIC_DIFFERENCES.map((d) => (
                <div key={d.pair} className="rounded-2xl p-4 bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-1.5">
                  <div className="font-arabic-serif text-lg font-extrabold text-[var(--accent-primary)]">{d.pair}</div>
                  <p className="text-sm leading-relaxed text-[var(--text-primary)]">{d.diff}</p>
                </div>
              ))}
            </div>
          )}

          {moreApp === 'mistakes' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {COMMON_MISTAKES.map((m) => (
                <div key={m.wrong} className="rounded-2xl p-4 bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-1.5">
                  <div className="flex items-center gap-2 text-sm font-extrabold">
                    <span className="px-2 py-0.5 rounded-lg bg-rose-500/15 text-rose-600 line-through">{m.wrong}</span>
                    <span>←</span>
                    <span className="px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">{m.right}</span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">{m.note}</p>
                </div>
              ))}
            </div>
          )}

          {moreApp === 'spelling' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {SPELLING_RULES.map((r) => (
                <div key={r.title} className="rounded-2xl p-4 bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-1">
                  <div className="text-sm font-extrabold text-[var(--accent-gold)]">{r.title}</div>
                  <p className="text-sm leading-relaxed text-[var(--text-primary)]">{r.rule}</p>
                </div>
              ))}
            </div>
          )}

          {moreApp === 'verbs' && (
            <div className="rounded-3xl overflow-x-auto bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
              <table className="w-full text-xs sm:text-sm text-center">
                <thead className="bg-[var(--bg-surface-alt)] text-[var(--text-secondary)]">
                  <tr>
                    <th className="p-3">الجذر</th>
                    <th className="p-3">الماضي</th>
                    <th className="p-3">المضارع</th>
                    <th className="p-3">الأمر</th>
                    <th className="p-3">اسم الفاعل</th>
                    <th className="p-3">اسم المفعول</th>
                    <th className="p-3">المصدر</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] font-arabic-serif">
                  {VERB_CONJUGATIONS.map((v) => (
                    <tr key={v.root}>
                      <td className="p-3 font-sans text-xs text-[var(--accent-primary)]">{v.root}</td>
                      <td className="p-3 font-bold">{v.past}</td>
                      <td className="p-3">{v.present}</td>
                      <td className="p-3">{v.imp}</td>
                      <td className="p-3">{v.active}</td>
                      <td className="p-3">{v.passive}</td>
                      <td className="p-3">{v.masdar}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {moreApp === 'proverbs' && (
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
      )}

      {/* Almaany-style 4-Tab Sub Navigation Bar */}
      <div
        className="rounded-2xl grid grid-cols-4 p-1 shadow-md"
        style={{
          backgroundColor: '#0E1C24',
          border: '1px solid rgba(56, 189, 248, 0.25)',
        }}
      >
        {(
          [
            { id: 'search', label: 'البحث', icon: Search },
            { id: 'history', label: 'السجل', icon: History },
            { id: 'favorites', label: 'المفضلة', icon: Star },
            { id: 'more', label: 'المزيد', icon: LayoutGrid },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          const active = bottomTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setBottomTab(t.id)}
              className="py-2 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold cursor-pointer transition"
              style={{
                backgroundColor: active ? 'rgba(56, 189, 248, 0.2)' : 'transparent',
                color: active ? '#7DD3FC' : '#CBD5E1',
              }}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>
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
