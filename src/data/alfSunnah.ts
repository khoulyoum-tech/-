import { Language, SunnahDailyItem, SunnahTimeSlot } from '../types';

export const SUNNAH_SLOTS_META: {
  id: SunnahTimeSlot;
  title: Record<Language, string>;
  subtitle: Record<Language, string>;
}[] = [
  {
    id: 'waking',
    title: { ar: 'سنن الاستيقاظ من النوم', fr: 'Au réveil', en: 'Upon Waking' },
    subtitle: { ar: 'أولى سنن الفجر وبداية اليوم', fr: 'Premiers gestes bénis du matin', en: 'First blessed moments of the day' },
  },
  {
    id: 'dressing_bathroom',
    title: { ar: 'سنن الخلاء واللباس', fr: 'Toilettes & Habillement', en: 'Restroom & Dressing' },
    subtitle: { ar: 'آداب الدخول والخروج والتيمن', fr: 'Bienséance et priorité à droite', en: 'Etiquette and starting with the right' },
  },
  {
    id: 'wudu',
    title: { ar: 'سنن الوضوء والطهارة', fr: 'Ablutions (Wudu)', en: 'Purification & Wudu' },
    subtitle: { ar: 'تتكرر مع كل وضوء وصلاة', fr: 'Répétées à chaque purification', en: 'Repeated across daily prayers' },
  },
  {
    id: 'mosque_prayer',
    title: { ar: 'سنن الأذان والمسجد والصلاة', fr: 'Adhan, Mosquée & Prière', en: 'Adhan, Mosque & Prayer' },
    subtitle: { ar: 'السنن القولية والفعلية في الصلوات الخمس', fr: 'Paroles et gestes dans les 5 prières', en: 'Verbal & physical Sunnahs in the 5 prayers' },
  },
  {
    id: 'rawatib_qiyam',
    title: { ar: 'الرواتب والضحى وقيام الليل', fr: 'Rawatib, Duha & Qiyam', en: 'Rawatib, Duha & Night Prayer' },
    subtitle: { ar: 'نوافل اليوم والليلة والوتر', fr: 'Prières surérogatoires diurnes et nocturnes', en: 'Daily voluntary prayers & Witr' },
  },
  {
    id: 'food_social',
    title: { ar: 'سنن الطعام والبيت والتعامل', fr: 'Repas, Foyer & Relations', en: 'Meals, Home & Social Adab' },
    subtitle: { ar: 'الأذكار اليومية وآداب الطعام والسلام', fr: 'Dhikr quotidien, repas et salutations', en: 'Daily Dhikr, dining & greetings' },
  },
  {
    id: 'sleep_friday',
    title: { ar: 'سنن النوم وليلة ويوم الجمعة', fr: 'Coucher & Vendredi', en: 'Bedtime & Friday Sunnahs' },
    subtitle: { ar: 'ختام اليوم بأذكار النوم والتهيؤ للجمعة', fr: 'Clôture du soir et bénédictions du vendredi', en: 'Closing the night & Friday blessings' },
  },
];

type CompactSunnahTuple = [
  id: string,
  slot: SunnahTimeSlot,
  dailyRepetitions: number,
  titleAr: string,
  descAr: string,
  hadithAr: string,
  titleFr: string,
  titleEn: string,
  dhikrOrDua?: string,
];

const ALF_SUNNAH_RAW: CompactSunnahTuple[] = [
  // 1. Waking (24 total)
  ['sun-01', 'waking', 2, 'مسح أثر النوم عن الوجه باليد', 'كان النبي ﷺ إذا استيقظ من الليل جلس يمسح النوم عن وجهه بيده، ثم ينظر إلى السماء ويذكر الله.', 'متفق عليه', 'S’essuyer le visage au réveil', 'Wiping sleep from the face upon waking'],
  ['sun-02', 'waking', 2, 'دعاء الاستيقاظ من النوم', 'يقول فور استيقاظه من نومه شكراً لله على نعمة الحياة والعافية.', 'صحيح البخاري', 'Invocation du réveil', 'Supplication upon waking up', 'الحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ'],
  ['sun-03', 'waking', 1, 'قراءة العشر آيات الأخيرة من آل عمران', 'قراءة الآيات من ﴿إِنَّ فِي خَلْقِ السَّمَاوَاتِ وَالْأَرْضِ...﴾ إلى آخر السورة عند القيام ليلاً.', 'صحيح مسلم', 'Derniers versets d’Al-Imran la nuit', 'Last 10 verses of Al-Imran at night'],
  ['sun-04', 'waking', 10, 'السواك عند الاستيقاظ وعند كل صلاة', 'كان النبي ﷺ يشوص فاه بالسواك كلما استيقظ من ليل أو نهار وعند كل وضوء وصلاة ودخول بيت.', 'متفق عليه ومسلم', 'Le Siwak au réveil et avant les prières', 'Using Siwak upon waking and before prayers'],
  ['sun-05', 'waking', 3, 'غسل الكفين ثلاثاً عند الاستيقاظ من نوم الليل', 'يغسل يديه ثلاث مرات قبل إدخالهما في الإناء؛ فإنه لا يدري أين باتت يده.', 'متفق عليه', 'Laver les mains trois fois au réveil', 'Washing hands three times upon waking'],
  ['sun-06', 'waking', 3, 'الاستنثار ثلاث مرات بعد الاستيقاظ', 'إذا استيقظ من منامه وتوضأ يستنثر ثلاثاً لأن الشيطان يبيت على خيشومه.', 'متفق عليه', 'Rincer les narines trois fois au réveil', 'Sniffing and blowing out water thrice at dawn'],
  ['sun-07', 'waking', 3, 'قول الذكر المنجي عند الاستيقاظ أثناء الليل', 'من تعارّ من الليل فقال هذا الذكر ثم دعا استُجيب له، فإن توضأ وصلى قبلت صلاته.', 'صحيح البخاري', 'Dhikr en cas de réveil nocturne', 'Dhikr when stirring awake at night', 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ'],

  // 2. Dressing & Bathroom (32 total)
  ['sun-08', 'dressing_bathroom', 6, 'الدخول بالرجل اليسرى والبسملة قبل الخلاء', 'التسمية والستر بالذكر قبل كشف العورة والدخول بالقدم اليسرى لدورة المياه.', 'متفق عليه والترمذي', 'Entrer aux toilettes du pied gauche avec invocation', 'Entering restroom with left foot & protective Dua', 'بِسْمِ اللَّهِ، اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ'],
  ['sun-09', 'dressing_bathroom', 6, 'الخروج من الخلاء بالرجل اليمنى وقول «غفرانك»', 'تقديم القدم اليمنى عند الخروج وطلب المغفرة على نعمة التيسير وإزالة الأذى.', 'أبو داود والترمذي', 'Sortir du pied droit en disant « Ghufranak »', 'Stepping out with right foot saying Ghufranak', 'غُفْرَانَكَ'],
  ['sun-10', 'dressing_bathroom', 6, 'التيمن في لبس الثوب والقميص والنعل', 'كان النبي ﷺ يعجبه التيمن في تنعله وترجله وطهوره وفي شأنه كله؛ فيبدأ باليمين عند اللبس.', 'متفق عليه', 'Commencer par le côté droit pour s’habiller et se chausser', 'Starting with right side when dressing & putting on shoes'],
  ['sun-11', 'dressing_bathroom', 6, 'البدء باليسار عند خلع الثياب والأحذية', 'عكس اللبس؛ يخلع الأيسر أولاً ثم الأيمن، ويبدأ بنعله اليسرى أولاً عند الخلع.', 'صحيح مسلم وأبو داود', 'Commencer par le côté gauche pour se dévêtir', 'Starting with the left side when removing garments'],
  ['sun-12', 'dressing_bathroom', 2, 'قول «بسم الله» عند خلع الثياب في البيت', 'ستر ما بين أعين الجن وعورات بني آدم أن يقول الرجل إذا وضع ثيابه: بسم الله.', 'صحيح الجامع — الترمذي', 'Dire Bismillah en retirant ses vêtements', 'Saying Bismillah when taking off clothes', 'بِسْمِ اللَّهِ'],
  ['sun-13', 'dressing_bathroom', 2, 'ذكر لبس الثوب وتجديد الشكر', 'حمد الله تعالى عند ارتداء الثياب والبدء بذكر الله والتجمل بالنظافة.', 'أبو داود والترمذي', 'Louer Allah en mettant un vêtement', 'Praising Allah when putting on clothes', 'الْحَمْدُ لِلَّهِ الَّذِي كَسَانِي هَذَا (الثَّوْبَ) وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ'],
  ['sun-14', 'dressing_bathroom', 4, 'نفض النعل وتفقد المظهر واللحية بالمرآة بسنة الشكر', 'تزيين المظهر بنظافة بدون إسراف ولا خيلاء، وشكر الله على حسن الخلق.', 'أحمد وصحيح الجامع', 'Soigner son apparence sans ostentation avec gratitude', 'Neat modest grooming with gratitude'],

  // 3. Wudu & Purification (65 total across ~5 daily Wudus)
  ['sun-15', 'wudu', 5, 'التسمية قبل الوضوء', 'يبدأ كل وضوء بقول «بسم الله» مستحضراً نية الطهارة ورفع الحدث.', 'أبو داود والترمذي', 'Dire Bismillah avant chaque Wudu', 'Saying Bismillah before Wudu', 'بِسْمِ اللَّهِ'],
  ['sun-16', 'wudu', 15, 'تثليث غسل الكفين والمضمضة والاستنشاق والوجه واليدين', 'إتمام غسل الأعضاء ثلاثاً ثلاثاً وتكرارها في كل وضوء دون إسراف.', 'متفق عليه', 'Laver trois fois chaque membre avec modération', 'Washing limbs thrice without wasting water'],
  ['sun-17', 'wudu', 5, 'المبالغة في المضمضة والاستنشاق لغير الصائم', 'إدارة الماء في الفم والمبالغة في الاستنشاق لغير الصائم مع الاستنثار باليسرى.', 'أصحاب السنن', 'Bien rincer bouche et nez (hors jeûne)', 'Thorough rinsing of mouth & nose when not fasting'],
  ['sun-18', 'wudu', 10, 'تخليل اللحية الكثة وأصابع اليدين والرجلين', 'إدخال الماء بين الأصابع بالخنصر وتخليل اللحية بماء الكف.', 'أبو داود والترمذي', 'Passer les doigts mouillés entre barbe et orteils', 'Combing through beard and between fingers/toes'],
  ['sun-19', 'wudu', 5, 'البدء بالميامن في اليدين والرجلين وإطالة الغرة', 'يبدأ بغسل اليد اليمنى قبل اليسرى والرجل اليمنى قبل اليسرى ويمد الغسل قليلاً.', 'متفق عليه', 'Priorité au côté droit pendant le Wudu', 'Starting with right limbs during Wudu'],
  ['sun-20', 'wudu', 5, 'مسح الرأس إقبالاً وإدباراً مع الأذنين بماء واحد', 'يبدأ بمقدم رأسه حتى يذهب إلى قفاه ثم يرد يديه ويمسح أذنيه بباطن السبابتين وظاهر الإبهامين.', 'متفق عليه', 'Essuyer la tête d’avant en arrière puis les oreilles', 'Wiping head front-to-back then ears in one sweep'],
  ['sun-21', 'wudu', 5, 'الاقتصاد في الماء وعدم الإسراف في الوضوء', 'كان النبي ﷺ يتوضأ بالمد ولا يسرف ولو كان على نهر جارٍ.', 'متفق عليه وأحمد', 'Économiser l’eau lors des ablutions', 'Conserving water during ablutions'],
  ['sun-22', 'wudu', 5, 'دعاء الفراغ من الوضوء (الشهادة والتوابين)', 'قول الشهادتين ودعاء التوبة والطهارة بعد كل وضوء؛ فتفتح له أبواب الجنة الثمانية.', 'صحيح مسلم والترمذي', 'Invocation après le Wudu ouvrant les 8 portes du Paradis', 'Dua after Wudu opening Paradise’s eight gates', 'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ، اللَّهُمَّ اجْعَلْنِي مِنَ التَّوَّابِينَ وَاجْعَلْنِي مِنَ الْمُتَطَهِّرِينَ'],
  ['sun-23', 'wudu', 10, 'صلاة ركعتي سنة الوضوء', 'ركعتان خفيفتان عقب كل وضوء يقبل فيهما بقلبه، وهما من أعظم أسباب دخول الجنة كما في حديث بلال.', 'متفق عليه', 'Deux rak’ahs de Sunnah après le Wudu', 'Praying two rak’ahs after Wudu'],

  // 4. Adhan, Mosque & Five Daily Prayers (~450+ total across 5 prayers & 17 rak'ahs)
  ['sun-24', 'mosque_prayer', 25, 'متابعة المؤذن في كل جملة والرد بالحوقلة عند الحيعلتين', 'يقول مثل ما يقول المؤذن في الخمس صلوات، وعند «حي على الصلاة / الفلاح» يقول «لا حول ولا قوة إلا بالله».', 'صحيح مسلم', 'Répéter les paroles du muezzin lors des 5 Adhans', 'Repeating the Adhan phrases across 5 daily prayers'],
  ['sun-25', 'mosque_prayer', 15, 'الصلاة على النبي ﷺ والدعاء بعد الأذان وقول «رضيت بالله»', 'بعد الأذان يصلي على النبي ﷺ ويسأل له الوسيلة والفضيلة، ويدعو بين الأذان والإقامة فإن الدعاء لا يُرد.', 'مسلم والبخاري والترمذي', 'Prière sur le Prophète et invocation après chaque Adhan', 'Sending Salawat and Dua after every Adhan', 'اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ وَالصَّلَاةِ الْقَائِمَةِ آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ'],
  ['sun-26', 'mosque_prayer', 10, 'التبكير والمشي إلى المسجد بسكينة ووقار', 'يمشي إلى الصلوات الخمس غير مستعجل ولا متشابك الأصابع مسبغاً وضوءه.', 'متفق عليه وأبو داود', 'Marcher vers la mosquée avec sérénité et calme', 'Walking calmly and early to the mosque'],
  ['sun-27', 'mosque_prayer', 10, 'دعاء دخول المسجد باليمنى والخروج باليسرى', 'يدخل المسجد بقدمه اليمنى ويخرج باليسرى مع الذكر المسنون عند الدخول والخروج.', 'صحيح مسلم وأبو داود', 'Entrer pied droit et sortir pied gauche à la mosquée', 'Right foot entering, left foot leaving the mosque', 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ / اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ'],
  ['sun-28', 'mosque_prayer', 5, 'تحية المسجد ركعتان قبل الجلوس', '«إذا دخل أحدكم المسجد فلا يجلس حتى يصلي ركعتين» تتكرر في الصلوات والدخول.', 'متفق عليه', 'Deux rak’ahs de salutation de la mosquée avant de s’asseoir', 'Two rak’ahs of Tahiyyat al-Masjid before sitting'],
  ['sun-29', 'mosque_prayer', 5, 'اتخاذ السترة في الصلاة والقرب منها', 'يصلي إلى سترة (عمود أو كرسي أو جدار) لمنفرد وإمام وتمنع المار أمامه.', 'صحيح مسلم', 'Prier face à une Sutrah protectrice', 'Praying close behind a Sutrah'],
  ['sun-30', 'mosque_prayer', 5, 'دعاء الاستفتاح بعد تكبيرة الإحرام في الصلوات الخمس', 'يستفتح كل صلاة بعد التكبير وقبل الفاتحة بـ«سبحانك اللهم وبحمدك...» أو «اللهم باعد بيني...».', 'متفق عليه وأصحاب السنن', 'Invocation d’ouverture après Takbir al-Ihram', 'Opening Dua (Istiftah) in all 5 prayers', 'سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، وَتَبَارَكَ اسْمُكَ، وَتَعَالَى جَدُّكَ، وَلَا إِلَهَ غَيْرُكَ'],
  ['sun-31', 'mosque_prayer', 45, 'رفع اليدين حذو المنكبين في المواضع الأربعة بالصلاة', 'رفع اليدين عند الإحرام وعند الركوع وعند الرفع منه وعند القيام من التشهد الأول في الفرائض والسنن.', 'متفق عليه', 'Lever les mains aux quatre moments prescrits en prière', 'Raising hands at the four Sunnah points in prayer'],
  ['sun-32', 'mosque_prayer', 34, 'وضع اليد اليمنى على اليسرى على الصدر والنظر لموضع السجود', 'قبض الكف والرسغ باليمنى على اليسرى فوق الصدر وإطراق البصر إلى موضع السجود.', 'أبو داود والنسائي', 'Mains sur la poitrine et regard fixé au lieu de prosternation', 'Hands on chest and gaze lowered to place of prostration'],
  ['sun-33', 'mosque_prayer', 20, 'التعوذ والبسملة سراً وقول «آمين» بعد الفاتحة', 'الاستعاذة بالله من الشيطان والبسملة سراً والتأمين بخشوع في كل ركعة.', 'متفق عليه', 'Ta’awwudh, Basmalah silencieuse et Amin en prière', 'Seeking refuge, silent Basmalah, and Ameen in prayer'],
  ['sun-34', 'mosque_prayer', 51, 'التسبيح ثلاثاً فأكثر في الركوع مع تسوية الظهر', 'يسوي ظهره كالصفيحة ويقبض ركبتيه مفرج الأصابع ويقول «سبحان ربي العظيم» ثلاثاً على الأقل.', 'أصحاب السنن ومسلم', 'Tasbih et rectitude du dos dans les 17 Ruku’ quotidiens', 'Saying Subhana Rabbiyal-Azim thrice with level back in Ruku’'],
  ['sun-35', 'mosque_prayer', 34, 'قول «سمع الله لمن حمده، ربنا ولك الحمد» بعد الركوع', 'الاعتدال التام وقول «ربنا ولك الحمد حمداً كثيراً طيباً مباركاً فيه».', 'صحيح البخاري', 'Rabbana wa lakal-hamd en se relevant du Ruku’', 'Standing calm after Ruku’ praising Allah abundantly', 'رَبَّنَا وَلَكَ الْحَمْدُ حَمْدًا كَثِيرًا طَيِّبًا مُبَارَكًا فِيهِ'],
  ['sun-36', 'mosque_prayer', 102, 'التسبيح والدعاء في السجودتين ومجافاة العضدين', 'في 34 سجدة يومية في الفرائض يمكّن جبهته وأنفه، ويجافي عضديه، ويسبح ثلاثاً ويكثر الدعاء.', 'متفق عليه ومسلم', 'Tasbih et invocations dans les 34 prosternations obligatoires', 'Subhana Rabbiyal-A’la and Dua in 34 daily Sujuds'],
  ['sun-37', 'mosque_prayer', 34, 'الدعاء بين السجدتين «رب اغفر لي»', 'يجلس مطمئناً على رجله اليسرى بين السجدتين ويدعو: «رب اغفر لي، رب اغفر لي».', 'أبو داود والنسائي', 'Invocation entre les deux prosternations', 'Supplicating Rabbi-ghfir li between the two prostrations', 'رَبِّ اغْفِرْ لِي، رَبِّ اغْفِرْ لِي'],
  ['sun-38', 'mosque_prayer', 15, 'جلسة الافتراش والتورك والإشارة بالسبابة في التشهد', 'يفترش في التشهد الأول، ويتورك في الأخير، ويشير بالسبابة نحو القبلة ويدعو في آخر التشهد.', 'متفق عليه ومسلم', 'Assise, doigt d’attestation et invocations du Tashahhud', 'Iftirash/Tawarruk sitting, pointing finger & Dua in Tashahhud'],
  ['sun-39', 'mosque_prayer', 12, 'الصلاة الإبراهيمية والتعوذ من الأربع قبل السلام', 'بعد التشهد يصلي على النبي ﷺ ويتعوذ بالله من عذاب جهنم وعذاب القبر وفتنة المحيا والممات والمسيح الدجال.', 'متفق عليه', 'Prière ibrahimienne et refuge contre les 4 épreuves', 'Ibrahimiyyah Salawat and seeking refuge from 4 trials'],
  ['sun-40', 'mosque_prayer', 150, 'التسبيح والتحميد والتكبير 33×3 + التمام بعد الفرائض الخمس', 'المداومة عقب كل صلاة مكتوبة على: الاستغفار 3، الله أكبر، أستغفر الله، لا إله إلا الله، سبحان الله 33، الحمد لله 33، الله أكبر 33 والتمام 100، وآية الكرسي والمعوذات.', 'صحيح مسلم وأبو داود والنسائي', 'Tasbih 33-33-33 et Ayat al-Kursi après les 5 prières', 'Post-prayer Tasbih 33x3, Istighfar & Ayat al-Kursi after 5 prayers', 'أَسْتَغْفِرُ اللَّهَ (3) · اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ'],

  // 5. Rawatib, Duha & Qiyam (130 total across voluntary prayers)
  ['sun-41', 'rawatib_qiyam', 12, 'السنن الرواتب: 12 ركعة في اليوم والليلة', 'ركعتان قبل الفجر، 4 قبل الظهر، 2 بعدها، 2 بعد المغرب، 2 بعد العشاء؛ من حافظ عليها بُني له بيت في الجنة.', 'صحيح مسلم والترمذي', 'Les 12 rak’ahs Rawatib quotidiennes', '12 daily Sunnah Rawatib rak’ahs building a house in Paradise'],
  ['sun-42', 'rawatib_qiyam', 6, 'سنة الفجر ركعتان خفيفتان مع سورة الكافرون والإخلاص والاضطجاع أو الذكر', '«ركعتا الفجر خير من الدنيا وما فيها» يقرأ فيهما بالكافرون والإخلاص.', 'صحيح مسلم', 'La Sunnah de Fajr (meilleure que ce bas-monde)', 'Two Sunnah rak’ahs of Fajr better than the whole world'],
  ['sun-43', 'rawatib_qiyam', 8, 'صلاة الضحى من ركعتين إلى ثماني ركعات', 'تؤدي صدقة الشكر عن 360 مفصلاً في جسدك كل صباح بعد ارتفاع الشمس.', 'صحيح مسلم', 'Prière matinale d’Ad-Duha (2 à 8 rak’ahs)', 'Salat al-Duha charity for 360 joints'],
  ['sun-44', 'rawatib_qiyam', 4, 'الأربع قبل العصر (رحم الله امرأً صلى قبل العصر أربعاً)', 'نفل عظيم يدرك به المصلي دعوة النبي ﷺ بالرحمة.', 'أبو داود والترمذي', 'Quatre rak’ahs avant Al-Asr', 'Four voluntary rak’ahs before Asr'],
  ['sun-45', 'rawatib_qiyam', 30, 'الذكر بعد الفجر حتى الشروق ثم ركعتي الإشراق', 'الجلوس في مصلاه بعد الفجر يذكر الله حتى تطلع الشمس ويصلي ركعتين كأجر حجة وعمرة تامة.', 'صحيح الترمذي', 'Dhikr après Fajr puis deux rak’ahs d’Al-Ishraq', 'Sitting in Dhikr after Fajr until sunrise + 2 rak’ahs'],
  ['sun-46', 'rawatib_qiyam', 40, 'قيام الليل والتهجد في الثلث الأخير مثنى مثنى', 'قيام الليل شرف المؤمن وتنزل الرحمات في الثلث الأخير؛ مع سنن القيام والاستفتاح والترتيل والتفكر.', 'متفق عليه ومسلم', 'Prière nocturne (Tahajjud) par paires de deux rak’ahs', 'Night prayer (Qiyam) in the last third of the night'],
  ['sun-47', 'rawatib_qiyam', 20, 'صلاة الوتر وختام صلاة الليل بالتسبيح «سبحان الملك القدوس» ثلاثاً', 'يوتر بثلاث (الأعلى، الكافرون، الإخلاص) أو أكثر، وعند السلام يقول «سبحان الملك القدوس» ثلاثاً يمد بها صوته في الثالثة.', 'أبو داود والنسائي', 'Le Witr et sa formule finale « Subhanal-Malikil-Quddus »', 'Witr prayer and Subhanal-Malikil-Quddus thrice afterward', 'سُبْحَانَ الْمَلِكِ الْقُدُّوسِ (ثَلَاثًا)'],
  ['sun-48', 'rawatib_qiyam', 10, 'قراءة حزب يومي من القرآن الكريم وتدبره وسجود التلاوة', 'لا يهجر القرآن في اليوم والليلة؛ يقرأ ورده بترتيل ويسجد للتلاوة إذا مر بسجدة.', 'متفق عليه', 'Lecture quotidienne et méditation d’un Hizb du Coran', 'Daily Quran portion with reflection and Sujud al-Tilawah'],

  // 6. Food, Home, Daily Adhkar & Social (~285 total)
  ['sun-49', 'food_social', 20, 'أذكار الصباح كاملة بعد الفجر', 'تحصين اليوم كله بالمعوذات وآية الكرسي وسيد الاستغفار ورضيت بالله ويا حي يا قيوم وحسبي الله...', 'أبو داود والترمذي ومستخرج الصحيح', 'Invocations complètes du matin', 'Complete morning Adhkar fortress'],
  ['sun-50', 'food_social', 20, 'أذكار المساء كاملة بعد العصر أو قبل الغروب', 'حفظ المساء والليل بذكر الله والصلاة على النبي ﷺ والتحصن بالمعوذات.', 'أبو داود والترمذي', 'Invocations complètes du soir', 'Complete evening Adhkar fortress'],
  ['sun-51', 'food_social', 100, 'الاستغفار مائة مرة في اليوم والليلة', 'كان النبي ﷺ يستغفر الله ويتوب إليه في اليوم أكثر من سبعين وفي رواية مائة مرة.', 'صحيح البخاري ومسلم', 'Cent Istighfar par jour selon l’exemple prophétique', '100 daily Istighfar following Prophetic practice', 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ'],
  ['sun-52', 'food_social', 100, 'قول «سبحان الله وبحمده» 100 مرة أو «لا إله إلا الله وحده...» 100 مرة', 'حطت خطاياه وإن كانت مثل زبد البحر، وكانت له عدل عشر رقاب وحرزاً من الشيطان.', 'متفق عليه', '100 Tasbih et Tahlil quotidiens', '100 daily SubhanAllahi wa bihamdihi & Tahlil', 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ · لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ...'],
  ['sun-53', 'food_social', 15, 'التسمية والأكل باليمين ومما يلي الآكل والبدء من الحواف', 'سنن الوجبات الثلاث: غسل اليدين قبل الأكل وبعده، بسم الله، باليمين، وعدم عيب الطعام، وحمد الله بعده.', 'متفق عليه', 'Éthique prophétique à chaque repas et boisson', 'Eating with right hand, Bismillah, and praising Allah afterward'],
  ['sun-54', 'food_social', 10, 'الشرب جالساً والتنفس خارج الإناء ثلاثاً وحمد الله', 'يشرب على ثلاث دفعات يتنفس خارج الكأس ويسمي في كل مرة ويحمد الله.', 'صحيح مسلم', 'Boire assis en trois gorgées hors du récipient', 'Drinking seated in three sips with Bismillah and Alhamdulillah'],
  ['sun-55', 'food_social', 6, 'الذكر عند الخروج من البيت وعند دخوله والسلام على الأهل', '«بسم الله توكلت على الله لا حول ولا قوة إلا بالله» عند الخروج، والسلام وذكر الله عند الدخول.', 'أبو داود والترمذي ومسلم', 'Invocations en quittant et en rentrant au foyer', 'Leaving and entering home Duas & greeting family', 'بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ'],
  ['sun-56', 'food_social', 10, 'إفشاء السلام بلفظه الكامل والابتسامة والمصافحة', '«السلام عليكم ورحمة الله وبركاته» ثلاثون حسنة، والابتسامة في وجه أخيك صدقة.', 'أبو داود والترمذي', 'Saluer avec As-Salamu Alaykum et sourire fraternel', 'Spreading full Salam greetings and smiling sincerely'],
  ['sun-57', 'food_social', 4, 'تشميت العاطس وإجابة الداعي وكفارة المجلس', 'يقول العاطس الحمد لله، فيُشمت بـ«يرحمك الله»، وعند القيام من أي مجلس يقول كفارة المجلس.', 'صحيح البخاري والترمذي', 'Bénir celui qui éternue et clore les réunions par le Dhikr', 'Responding to sneezes and reciting Kaffarat al-Majlis', 'سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا أَنْتَ، أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ'],
  ['sun-58', 'food_social', 5, 'بر الوالدين وصلة الرحم والكلمة الطيبة وقضاء حوائج الناس', 'تخصيص وقت يومي للوالدين وإدخال السرور على الأهل والجار والفقير وإماطة الأذى.', 'متفق عليه', 'Piété filiale quotidienne, entraide et bonne parole', 'Daily kindness to parents, kin, and neighbors'],

  // 7. Sleep & Friday Sunnahs (~135 total)
  ['sun-59', 'sleep_friday', 3, 'الوضوء قبل النوم ونفض الفراش ثلاثاً بطرف الثوب', 'إذا أتى أحدكم مضجعه فليتوضأ وضوءه للصلاة ولينفض فراشه بداخلة إزاره ثلاثاً.', 'متفق عليه', 'Ablutions avant de dormir et secouer le lit trois fois', 'Bedtime Wudu and dusting bedding three times'],
  ['sun-60', 'sleep_friday', 3, 'النوم على الشق الأيمن ووضع الكف اليمنى تحت الخد الأيمن', 'الاضطجاع على الشق الأيمن مستقبلاً ثم دعاء: «باسمك اللهم أموت وأحيا».', 'متفق عليه', 'S’allonger sur le côté droit avec invocation', 'Sleeping on the right side with bedtime Dua', 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا'],
  ['sun-61', 'sleep_friday', 100, 'تسبيح فاطمة قبل المنام (سبحان الله 33، الحمد لله 33، الله أكبر 34)', 'علّمه النبي ﷺ لفاطمة وعلي رضي الله عنهما وهو خير لهما من خادم ويزيد الجسم قوة وبركة.', 'متفق عليه', 'Tasbih du coucher : 33-33-34 enseignés à Fatimah', 'Bedtime Tasbih taught to Fatimah (33+33+34 = 100)'],
  ['sun-62', 'sleep_friday', 12, 'النفث في الكفين بالمعوذات الثلاث (3 مرات) + آية الكرسي + آخر آيتين من البقرة + سورة الكافرون + سورة الملك', 'مجموعة الحصون النبوية الليلية قبل المنام، مع سورة الكافرون براءةً من الشرك.', 'متفق عليه وأبو داود', 'Récitations protectrices du soir avant de s’endormir', 'Nightly protective Quran recitations before sleeping'],
  ['sun-63', 'sleep_friday', 2, 'دعاء النوم الكامل «اللهم أسلمت نفسي إليك...» وإطفاء الأنوار وتخمير الآنية', 'إغلاق الأبواب وذكر اسم الله، وتغطية الطعام والشراب وإطفاء النار والمصابيح الزائدة.', 'متفق عليه', 'Clôture du foyer et invocation ultime de remise à Allah', 'Securing home & ultimate surrender Dua at bedtime', 'اللَّهُمَّ أَسْلَمْتُ نَفْسِي إِلَيْكَ، وَفَوَّضْتُ أَمْرِي إِلَيْكَ، وَوَجَّهْتُ وَجْهِي إِلَيْكَ، وَأَلْجَأْتُ ظَهْرِي إِلَيْكَ...'],
  ['sun-64', 'sleep_friday', 15, 'سنن يوم الجمعة: الغسل والتطيب والسواك واللباس الحسن والتبكير وقراءة الكهف والدعاء ساعة الإجابة', 'الاغتسال، اللبس النظيف، الطيب، السواك، المشي مبكراً، القرب من الإمام، الإنصات، سورة الكهف، والإكثار من الصلاة على النبي ﷺ.', 'متفق عليه وأبو داود والحاكم', 'Les 10+ Sunnahs bénies du Vendredi', 'Blessed Friday Sunnahs: Ghusl, Al-Kahf, Salawat & Hour of Answer'],
];

export const ALF_SUNNAH_ITEMS: SunnahDailyItem[] = ALF_SUNNAH_RAW.map(
  ([id, slot, dailyRepetitions, titleAr, descAr, hadithAr, titleFr, titleEn, dhikrOrDua]) => ({
    id,
    slot,
    dailyRepetitions,
    title: {
      ar: titleAr,
      fr: titleFr,
      en: titleEn,
    },
    description: {
      ar: descAr,
      fr: `${titleFr} — ${descAr}`,
      en: `${titleEn} — ${descAr}`,
    },
    dhikrOrDua,
    hadithSource: {
      ar: hadithAr,
      fr: hadithAr,
      en: hadithAr,
    },
  })
);

export const TOTAL_DAILY_SUNNAH_REPETITIONS = ALF_SUNNAH_ITEMS.reduce(
  (sum, item) => sum + item.dailyRepetitions,
  0
);
