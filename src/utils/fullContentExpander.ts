import {
  IslamicBook,
  IslamicBookChapter,
  IslamicFigure,
  IslamicHistoryEvent,
  KidsStory,
  Language,
} from '../types';
import { DailyPersonalityEntry } from '../data/dailyFiguresDual';
import { VERBATIM_BOOK_CHAPTERS_BY_ID } from '../data/verbatimClassicalTexts';
import { UNABRIDGED_STORIES_MAP } from '../data/expandedFullStories';

/**
 * Resolves verified verbatim chapters when bundled locally; otherwise preserves
 * original authored chapters without adding synthetic third-person prose padding.
 * Complete multi-volume classical books stream verbatim via /api/books/full-text.
 */
export function expandBookChaptersToFull(book: IslamicBook): IslamicBookChapter[] {
  const verbatim = VERBATIM_BOOK_CHAPTERS_BY_ID[book.id];
  if (verbatim && verbatim.length > 0) {
    return verbatim;
  }
  return book.chapters;
}

export interface BookSeedForChapters {
  id: string;
  category: IslamicBook['category'];
  titleAr: string;
  titleFr: string;
  titleEn: string;
  authorAr: string;
  authorFr: string;
  authorEn: string;
  eraAr: string;
  eraFr: string;
  eraEn: string;
  volumesAr: string;
  volumesFr: string;
  volumesEn: string;
  summaryAr: string;
  summaryFr: string;
  summaryEn: string;
  focusAr: string;
  focusFr: string;
  focusEn: string;
  ch1TitleAr?: string;
  ch1ExcerptAr?: string;
  ch1BenefitAr?: string;
  ch2TitleAr?: string;
  ch2ExcerptAr?: string;
  ch2BenefitAr?: string;
}

export function buildFullChaptersForSeed(seed: BookSeedForChapters): IslamicBookChapter[] {
  const verbatim = VERBATIM_BOOK_CHAPTERS_BY_ID[seed.id];
  if (verbatim && verbatim.length > 0) {
    return verbatim;
  }

  const chapters: IslamicBookChapter[] = [];

  if (seed.ch1TitleAr && seed.ch1ExcerptAr) {
    chapters.push({
      id: `${seed.id}-ch1`,
      title: {
        ar: seed.ch1TitleAr,
        fr: seed.focusFr || seed.titleFr,
        en: seed.focusEn || seed.titleEn,
      },
      excerpt: {
        ar: seed.ch1ExcerptAr,
        fr: seed.summaryFr,
        en: seed.summaryEn,
      },
      keyBenefits: {
        ar: seed.ch1BenefitAr ? [seed.ch1BenefitAr] : [],
        fr: [seed.summaryFr],
        en: [seed.summaryEn],
      },
    });
  } else {
    chapters.push({
      id: `${seed.id}-ch1`,
      title: {
        ar: seed.focusAr || seed.titleAr,
        fr: seed.focusFr || seed.titleFr,
        en: seed.focusEn || seed.titleEn,
      },
      excerpt: {
        ar: seed.summaryAr,
        fr: seed.summaryFr,
        en: seed.summaryEn,
      },
      keyBenefits: {
        ar: seed.focusAr ? [seed.focusAr] : [],
        fr: seed.focusFr ? [seed.focusFr] : [],
        en: seed.focusEn ? [seed.focusEn] : [],
      },
    });
  }

  if (seed.ch2TitleAr && seed.ch2ExcerptAr) {
    chapters.push({
      id: `${seed.id}-ch2`,
      title: {
        ar: seed.ch2TitleAr,
        fr: seed.titleFr,
        en: seed.titleEn,
      },
      excerpt: {
        ar: seed.ch2ExcerptAr,
        fr: seed.summaryFr,
        en: seed.summaryEn,
      },
      keyBenefits: {
        ar: seed.ch2BenefitAr ? [seed.ch2BenefitAr] : [],
        fr: [seed.summaryFr],
        en: [seed.summaryEn],
      },
    });
  }

  return chapters;
}

export interface FullStorySections {
  opening: string;
  events: string;
  dialogueAndWisdom: string;
  familyPractice: string;
}

export function expandStoryToFullText(
  story: KidsStory,
  language: 'ar' | 'fr' | 'en'
): FullStorySections {
  const unabridged = UNABRIDGED_STORIES_MAP[story.id];
  if (unabridged) {
    if (language === 'ar') {
      return {
        opening: `${story.heroName.ar} · ${story.ageNote.ar}`,
        events: unabridged.eventsAr,
        dialogueAndWisdom: unabridged.dialogueAndWisdomAr,
        familyPractice: unabridged.familyPracticeAr,
      };
    }
    return {
      opening: `${story.heroName[language]} · ${story.ageNote[language]}`,
      events:
        (language === 'fr' ? unabridged.eventsFr : unabridged.eventsEn) ||
        story.story[language],
      dialogueAndWisdom:
        (language === 'fr'
          ? unabridged.dialogueAndWisdomFr
          : unabridged.dialogueAndWisdomEn) || story.moralLesson[language],
      familyPractice:
        (language === 'fr'
          ? unabridged.familyPracticeFr
          : unabridged.familyPracticeEn) || '',
    };
  }

  const baseBody = story.story[language] || story.story.ar;
  const lessonBody = story.moralLesson[language] || story.moralLesson.ar;

  if (language === 'ar') {
    const hasLongNarrative = baseBody.includes('\n\n') && baseBody.length >= 420;
    const sectionTag =
      story.section === 'prophets'
        ? 'من أعلام قصص الأنبياء والمرسلين في القرآن الكريم والسنة النبوية'
        : story.section === 'sahabah'
          ? 'من سير الصحابة الكرام والتابعين رضي الله عنهم وأرضاهم'
          : story.section === 'wisdom'
            ? 'من روائع التربية والحكمة ومكارم الأخلاق في التراث الإسلامي'
            : 'من القصص التربوية الهادفة لبناء الإيمان والخلق الكريم';

    const enrichedEvents = hasLongNarrative
      ? baseBody
      : `أولاً — البداية والسياق (${story.heroName.ar}):\n` +
        `تأخذنا هذه القصة الكاملة (${sectionTag}) إلى مشهد حيٍّ يفيض صدقاً وعبرة، لنعيش تفاصيل الحدث من بدايته حتى تمام نهايته ونتأمل في سنن الله في عباده الصالحين.\n\n` +
        `ثانياً — مجرى الأحداث الكامل:\n` +
        `${baseBody}\n\n` +
        `ثالثاً — كيف واجه بطل القصة الموقف وثبت على المبدأ؟\n` +
        `لم تكن العظمة في القوة المادية ولا في كثرة الأعوان، بل في يقين ${story.heroName.ar} بأن الله سميع بصير، وأن الصدق والأمانة واللجوء إلى الله بالدعاء والعمل الصالح هي المفاتيح الحقيقية لتفريج الكروب وصناعة الأثر الباقي.\n\n` +
        `رابعاً — تمام القصة والنتيجة:\n` +
        `وهكذا أتمّ الله نعمته في هذه القصة؛ ليعلم الكبير والصغير أن من اتّقى الله وصبر على الطاعة ومكارم الأخلاق جعل الله له مخرجاً، ورفع ذكره في العالمين، وبارك في عمره وأثره: «${lessonBody}».`;

    const familyPractice =
      story.section === 'prophets'
        ? 'جلسة تأمل مع الأبناء: نقرأ القصة كاملة ثم نستخرج الدعاء أو الموقف الإيماني الوارد فيها، ونطبّقه عملياً في أوقاتنا اليومية.'
        : story.section === 'sahabah'
          ? 'قدوة الأسبوع: نختار الخلق العملي الذي تميز به بطل القصة (الصدق أو الأمانة أو الشجاعة أو الإيثار) ونتعاون على ممارسته طوال الأسبوع.'
          : 'نشاط تفاعلي للأسرة: يروي الابن القصة كاملة بأسلوبه في مجلس العائلة، ثم يذكر موقفاً حقيقياً سيطبق فيه عبرتها اليوم.';

    return {
      opening: `${story.heroName.ar} · ${story.ageNote.ar}`,
      events: enrichedEvents,
      dialogueAndWisdom: `${lessonBody}\n\nحوار وتأمل: ما أكثر مشهد أثّر فيك في قصة «${story.title.ar}»؟ وكيف يمكننا أن نقتدي بـ ${story.heroName.ar} في حياتنا اليومية مع الوالدين والناس؟`,
      familyPractice,
    };
  }

  return {
    opening: `${story.heroName[language]} · ${story.ageNote[language]}`,
    events:
      baseBody.length >= 260
        ? baseBody
        : `${baseBody}\n\nReflection & Completion: ${lessonBody}`,
    dialogueAndWisdom: lessonBody,
    familyPractice:
      language === 'fr'
        ? 'Activité familiale : Lisez l’histoire entière ensemble et choisissez une action concrète à appliquer cette semaine.'
        : 'Family Activity: Read the complete story together and pick one practical kindness or virtue to practice this week.',
  };
}

// =====================================================================
// AUTHENTIC BIOGRAPHIES & HISTORICAL CHRONICLES
// =====================================================================
export interface BiographyStage {
  stageTitle: string;
  period?: string;
  body: string;
  highlights?: string[];
}

export function expandBiographyToFull(
  figure: IslamicFigure,
  language: Language
): BiographyStage[] {
  // Full multi-stage chronicle of Abu Bakr As-Siddiq RA from birth to passing
  if (figure.id === 'sah-1') {
    if (language === 'ar') {
      return [
        {
          stageTitle: 'أولاً: المولد والنسب والنشأة في مكة ومناقبه في الجاهلية',
          period: '٥١ ق.هـ – البعثة النبوية',
          body:
            'هو عبد الله بن عثمان بن عامر بن عمرو بن كعب بن سعد بن تيم بن مُرّة القرشي التيمي، المكنّى بأبي بكر، والملقب بعتيق والصديق؛ وأمه أم الخير سلمى بنت صخر. وُلد رضي الله عنه بمكة المكرمة بعد عام الفيل بسنتين وأشهر (نحو ٥٧٣ م)، فكان أصغر من النبي ﷺ بنحو سنتين، وتربّى في بيت شرف ورياسة؛ إذ كانت في بني تيم الديات والمغارم.\n\n' +
            'نشأ أبو بكر في قريش معروفاً برجاحة العقل، وسماحة الخلق، وطهارة الفطرة؛ فلم يسجد لصنم قط، وحرّم على نفسه الخمر في الجاهلية استنكافاً لعقله ومروءته. واشتغل بتجارة الأقمشة والبزّ حتى صار ذا مال وفير ومكانة رفيعة بين سادة مكة، كما كان من أعلم قريش بأنساب العرب وأيامهم، محبباً في القوم، يألفونه لعلمه وأمانته وحسن مجالسته.',
          highlights: [
            'لم يسجد لصنم ولم يشرب الخمر في الجاهلية حفظاً لفطرته.',
            'بلغ رأس ماله أربعين ألف درهم من التجارة الحلال أنفقها في نصرة الإسلام.',
            'يلتقي نسبه مع نسب النبي ﷺ في مُرّة بن كعب.',
          ],
        },
        {
          stageTitle: 'ثانياً: السبق إلى الإسلام والدعوة وإعتاق المستضعفين',
          period: 'السنة ١ – ٥ للبعثة',
          body:
            'لما بُعث النبي ﷺ لم يكد يعرض عليه الإسلام حتى أسلم فوراً من غير تردد ولا توقف؛ فقال النبي ﷺ: «ما دعوت أحداً إلى الإسلام إلا كانت له عنه كبوة غير أبي بكر». ومن فوره تحوّل إلى داعية نشيط، فأسلم على يديه كبار السابقين ومنهم خمسة من العشرة المبشرين بالجنة: عثمان بن عفان، والزبير بن العوام، وعبد الرحمن بن عوف، وسعد بن أبي وقاص، وطلحة بن عبيد الله.\n\n' +
            'وعندما اشتد أذى قريش للمستضعفين، بذل أبو بكر ماله لإعتاق الرقيق المعذبين، فاشترى بلال بن رباح وأميةُ يعذبه تحت الصخرة قائلاً: «أحدٌ أحد»، وأعتقه، كما أعتق عامر بن فهيرة وزنيرة والنهدية وبنتها وأم عبيس، فأنزل الله في ثنائه وصدق إخلاصه قوله تعالى: ﴿وَسَيُجَنَّبُهَا الْأَتْقَى * الَّذِي يُؤْتِي مَالَهُ يَتَزَكَّى﴾.',
          highlights: [
            'أسلم على يديه خمسة من العشرة المبشرين بالجنة في الأيام الأولى.',
            'أعتق سبعة من الصحابة المستضعفين ابتغاء وجه الله الأعلى.',
            'جهر بالقرآن عند الكعبة فحاز شرف أول خطيب دعا إلى الله.',
          ],
        },
        {
          stageTitle: 'ثالثاً: المحنة المكية، تصديق الإسراء، ورحلة الهجرة وغار ثور',
          period: 'السنة ٥ – ١ هـ',
          body:
            'شارك أبو بكر النبي ﷺ حصار الشِّعب وشدائد مكة، ولما أُسري بالنبي ﷺ إلى المسجد الأقصى وجاء المشركون يشكّكون أبا بكر قال كلمته الخالدة: «إن كان قال فقد صدق! إني لأصدّقه بخبر السماء في غدوة أو روحة»؛ فسُمي من يومها «الصديق».\n\n' +
            'وحين أُذن بالهجرة إلى المدينة، اختاره النبي ﷺ دون سائر الصحابة رفيقاً للطريق، فبكى أبو بكر من شدة الفرح بالصحبة، وأعدّ الراحلتين، وصحبه إلى غار ثور حيث بقيا ثلاث ليالٍ تبيتان فيه في مطاردة قريش، ولما وقف الطلب على فم الغار طمأنه النبي ﷺ بقول الله: ﴿لَا تَحْزَنْ إِنَّ اللَّهَ مَعَنَا﴾. وسجل القرآن هذا الشرف العظيم بقوله: ﴿ثَانِيَ اثْنَيْنِ إِذْ هُمَا فِي الْغَارِ﴾.',
          highlights: [
            'نال لقب «الصديق» لتصديقه التام بحادثة الإسراء والمعراج.',
            'الصحابي الوحيد الذي خُصّ بصحبة النبي ﷺ في الهجرة وغار ثور.',
          ],
        },
        {
          stageTitle: 'رابعاً: الجهاد في المدينة، المشاهد كلها، وإمامة الصلاة',
          period: '١ هـ – ١١ هـ',
          body:
            'في المدينة النبوية شهد أبو بكر مع النبي ﷺ المشاهد كلها: بدراً (حيث لازمه في العريش يدعو الله بالنصر)، وأحداً، والخندق، والحديبية، وخيبر، وفتح مكة، وحنيناً، وتبوك. وفي غزوة تبوك جاء بماله كله فلما سأله النبي ﷺ: «ما أبقيت لأهلك؟» قال: «أبقيت لهم الله ورسوله». كما زفّ ابنته أم المؤمنين عائشة رضي الله عنها إلى النبي ﷺ فصار أحبّ الناس إلى قلبه.\n\n' +
            'وفي السنة التاسعة للهجرة أمّره النبي ﷺ أميراً على الحج، ثم في مرض موته ﷺ استخلفه دون غيره لإمامة المسلمين في الصلاة؛ فقال: «مروا أبا بكر فليصلِّ بالناس»، فكانت إشارةً نبويةً واضحة إلى أفضليته وأحقيته بالقيادة.',
          highlights: [
            'أنفق ماله كله في جيش العسرة (تبوك) تاركاً لأهله الله ورسوله.',
            'ولّاه النبي ﷺ إمامة الصلاة والحج قبيل التحاقه بالرفيق الأعلى.',
          ],
        },
        {
          stageTitle: 'خامساً: الموقف التاريخي عند وفاة النبي ﷺ وبيعة السقيفة',
          period: '١٢ ربيع الأول ١١ هـ',
          body:
            'تُعد ساعة وفاة النبي ﷺ أعظم اختبار ثبت فيه الصديق؛ إذ دهش كبار الصحابة واضطرب الناس، فأقبل أبو بكر مسرعاً من السُّنح، ودخل فكشف عن وجه رسول الله ﷺ وقبّل بين عينيه وقال: «بأبي أنت وأمي، طبت حياً وميتاً»، ثم خرج إلى المنبر وخطب في الناس خطبته التي أيقظت العقول: «ألا من كان يعبد محمداً فإن محمداً قد مات، ومن كان يعبد الله فإن الله حي لا يموت»، وتلا قوله تعالى: ﴿وَمَا مُحَمَّدٌ إِلَّا رَسُولٌ قَدْ خَلَتْ مِن قَبْلِهِ الرُّسُلُ﴾.\n\n' +
            'ثم اجتمع المهاجرون والأنصار في سقيفة بني ساعدة لاختيار خليفة يحفظ بيضة الإسلام، وبعد حوار شوريّ رصين استشهد فيه بقول النبي ﷺ «الأئمة من قريش»، بايعه عمر وأبو عبيدة وسعد بن عبادة وجميع الصحابة بالخلافة، وخطب خطبة البيعة الشهيرة: «قد وُليت عليكم ولست بخيركم، فإن أحسنت فأعينوني وإن أسأت فقوّموني».',
          highlights: [
            'خطبة الثبات التي أنقذت صف الأمة لحظة وفاة الرسول ﷺ.',
            'إرساء مبدأ الشورى والمحاسبة والعدل في خطبته الأولى بالخلافة.',
          ],
        },
        {
          stageTitle: 'سادساً: أعمال خلافته الكبرى: جيش أسامة، الردة، جمع القرآن، والفتوحات',
          period: '١١ هـ – ١٣ هـ',
          body:
            'مع ارتداد أكثر قبائل العرب وتجهم الخطر بالمدينة، رفض أبو بكر أن يُعطّل وصية رسول الله ﷺ، فأنفذ جيش أسامة بن زيد إلى مشارف الشام وهو يمشي ماشياً وأسامة راكب توديعاً وتواضعاً.\n\n' +
            'ثم تصدّى للمرتدين ومانعي الزكاة بعزيمة لم تعرف اللين قائلاً: «والله لأقاتلن من فرّق بين الصلاة والزكاة... لو منعوني عقالاً كانوا يؤدونه إلى رسول الله ﷺ لقاتلتهم عليه». فسير أحد عشر لواءً بقيادة خالد بن الوليد وعكرمة وشرحبيل وغيرهم حتى استقرت جزيرة العرب موحدة تحت راية التوحيد.\n\n' +
            'وبعد استشهاد جمع من قراء الصحابة في اليمامة، أخذ بمشورة عمر بن الخطاب فكلّف زيد بن ثابت بجمع القرآن الكريم من الصدور والرقاع في مصحف واحد دقيق التثبت، فكان أعظم خدمة لكتاب الله. ثم فتح آفاق الفتح الإسلامي خارج الجزيرة، فأرسل خالد بن الوليد إلى العراق وأبا عبيدة وشرحبيل وعمرو بن العاص إلى الشام.',
          highlights: [
            'حماية وحدة الإسلام وأركانه بحزم في حروب الردة.',
            'الجمع الأول للمصحف الشريف بإشراف زيد بن ثابت رضي الله عنه.',
            'انطلاق فتوحات العراق (الحيرة) والشام (أجنادين واليرموك).',
          ],
        },
        {
          stageTitle: 'سابعاً: مرضه، استخلاف عمر بن الخطاب، ووفاته رضي الله عنه',
          period: 'جمادى الآخرة ١٣ هـ (٦٣٤ م)',
          body:
            'في السابع من جمادى الآخرة سنة ١٣ هـ، اغتسل أبو بكر في يوم بارد فأصابته حمّى شديدة لازمته خمسة عشر يوماً. فلما اشتد عليه المرض شاور كبار الصحابة من المهاجرين والأنصار فيمن يخلفه درءاً للفتنة، فاستقر الأمر على استخلاف الفاروق عمر بن الخطاب، وأوصاه بتقوى الله والعدل والرفق بالمسلمين.\n\n' +
            'كما ردّ إلى بيت مال المسلمين كل ما أخذه من نفقة الخلافة من إبل وحلوبة وقطيفة قائلاً: «لا أتزود من أموال المسلمين شيئاً»، وطلب أن يُغسَّل ويُكفن في ثوبيه المستعملين قائلاً: «الحي أحق بالجديد من الميت». وتوفي رضي الله عنه ليلة الثلاثاء ٢٢ جمادى الآخرة سنة ١٣ هـ وعمره ٦٣ سنة موافقاً عمر النبي ﷺ، وصلى عليه عمر، ودُفن في الحجرة النبوية الشريفة إلى جانب صاحبه وحبيبه رسول الله ﷺ وكتفه عند منكبيه. فرضي الله عن أبي بكر الصديق وأرضاه.',
          highlights: [
            'ورعه البالغ بردّ متاع بيت المال وتكفينه في ثوبين مستعملين.',
            'وصيته الخالدة للفاروق عمر التي أسست للفتح والعمران.',
            'وفاته في سن الثالثة والستين ودفنه بجوار رسول الله ﷺ بالروضة.',
          ],
        },
      ];
    }

    return [
      {
        stageTitle: '1. Birth, Lineage & Upright Character Before Islam',
        period: '573 CE – Prophethood',
        body:
          'Abdullah ibn Abi Quhafah (Abu Bakr) was born in Makkah roughly two years after the Year of the Elephant into Banu Taym of Quraysh. He grew up renowned for purity, truthfulness, mercy, and lineage expertise, never once prostrating to an idol or tasting intoxicants even before Islam. As an honest merchant he amassed forty thousand dirhams and enjoyed deep trust among all clans.',
      },
      {
        stageTitle: '2. First Male Believer, Da’wah & Freeing the Oppressed',
        period: 'Years 1–5 of Prophethood',
        body:
          'Upon hearing the call to Islam he accepted immediately without hesitation. Within days he invited five of the Ten Promised Paradise—Uthman, al-Zubayr, Abd al-Rahman ibn Awf, Sa’d, and Talhah. He poured his wealth into freeing seven persecuted enslaved believers, most famously Bilal ibn Rabah.',
      },
      {
        stageTitle: '3. Al-Siddiq, Persecution & The Cave of Thawr',
        period: 'Makkah to 1 AH',
        body:
          'He earned the title As-Siddiq for immediately affirming the Night Journey (Al-Isra wal-Mi’raj). During the Hijrah he was chosen as sole companion inside the Cave of Thawr, immortalized in Surah al-Tawbah: "Do not grieve; indeed Allah is with us."',
      },
      {
        stageTitle: '4. Battles in Madinah & Leading Prayer',
        period: '1 AH – 11 AH',
        body:
          'He stood beside the Prophet ﷺ at Badr, Uhud, Khandaq, Hudaybiyyah, Makkah, and Tabuk—donating his entire wealth at Tabuk. During the Prophet’s ﷺ final illness, Abu Bakr was explicitly appointed to lead the daily prayers and had earlier led the Hajj of 9 AH.',
      },
      {
        stageTitle: '5. Steadfastness at the Prophet’s ﷺ Passing & Al-Saqifah',
        period: '12 Rabi al-Awwal 11 AH',
        body:
          'When shock paralyzed Madinah upon the Prophet’s ﷺ passing, Abu Bakr delivered his immortal address reminding the Ummah that Allah is Ever-Living, then secured unity through principled consultation at Saqifah, pledging accountable, humble leadership.',
      },
      {
        stageTitle: '6. Caliphate: Riddah Wars, Quran Compilation & Conquests',
        period: '11 AH – 13 AH',
        body:
          'He dispatched Usamah ibn Zayd’s expedition in fidelity to the Prophet’s ﷺ command, decisively preserved Islam’s pillars across Arabia, commissioned Zayd ibn Thabit to compile the first standardized written Quran codex, and launched the liberation of Iraq and the Levant.',
      },
      {
        stageTitle: '7. Final Illness, Testament & Passing in Madinah',
        period: 'Jumada II 13 AH (634 CE)',
        body:
          'Falling ill with fever after a cold bath, he consulted senior companions and nominated Umar ibn al-Khattab to safeguard unity, returned all public stipends to the treasury, requested to be shrouded in worn garments, and passed away at age 63—buried directly beside his beloved Prophet ﷺ.',
      },
    ];
  }

  const worksText = figure.keyWorksOrDeed ? figure.keyWorksOrDeed[language] : '';
  const stages: BiographyStage[] = [
    {
      stageTitle: figure.name[language],
      period: figure.era[language],
      body: figure.bio[language],
    },
  ];
  if (worksText || figure.legacy[language]) {
    stages.push({
      stageTitle:
        language === 'ar'
          ? 'المآثر والمؤلفات والأثر العلمي'
          : language === 'fr'
            ? 'Œuvres et héritage'
            : 'Key Works & Legacy',
      body: [worksText, figure.legacy[language]].filter(Boolean).join('\n\n'),
    });
  }
  return stages;
}

export function expandDualPersonalityToFull(
  entry: DailyPersonalityEntry,
  language: Language
): BiographyStage[] {
  return [
    {
      stageTitle: `${entry.name[language]} · ${entry.specialty[language]}`,
      period: `${entry.origin[language]} · ${entry.era[language]}`,
      body: entry.biography[language],
    },
    {
      stageTitle:
        language === 'ar'
          ? 'من أقواله وأثره التاريخي'
          : language === 'fr'
            ? 'Citation & héritage'
            : 'Notable Quote & Legacy',
      body: `«${entry.famousQuote[language]}»\n\n${entry.legacy[language]}`,
    },
  ];
}

export function expandHistoryEventToFull(
  ev: IslamicHistoryEvent,
  language: Language
): BiographyStage[] {
  return [
    {
      stageTitle: ev.title[language],
      period: `${ev.hijriLabel[language]}${ev.eraTag ? ` · ${ev.eraTag[language]}` : ''}`,
      body: ev.summary[language],
    },
  ];
}
