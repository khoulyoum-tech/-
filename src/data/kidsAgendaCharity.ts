import {
  CharityCause,
  IslamicOccasionItem,
  KidsFundamental,
  KidsGoldenTip,
  KidsStory,
  Language,
} from '../types';
import { KIDS_100_STORIES } from './kids100Stories';
import { EXTRA_COMPLETE_STORIES } from './expandedFullStories';

export const KIDS_FUNDAMENTALS: KidsFundamental[] = [
  {
    id: 'kf-islam-pillars',
    pillarGroup: { ar: 'أركان الإسلام', fr: 'Piliers de l’Islam', en: 'Pillars of Islam' },
    title: {
      ar: 'أركان الإسلام الخمسة',
      fr: 'Les cinq piliers de l’Islam',
      en: 'The Five Pillars of Islam',
    },
    explanation: {
      ar: 'بُني الإسلام على خمس دعائم عظيمة يلتزم بها المسلم منذ صغره لينال محبة الله والجنة.',
      fr: 'L’Islam repose sur cinq fondations essentielles que chaque jeune musulman apprend avec joie.',
      en: 'Islam is built upon five great pillars that every young Muslim learns and loves to practice.',
    },
    keyPoints: {
      ar: [
        '1. شهادة أن لا إله إلا الله وأن محمداً رسول الله.',
        '2. إقام الصلاة خمس مرات في اليوم والليلة.',
        '3. إيتاء الزكاة لمساعدة الفقراء والأيتام.',
        '4. صوم شهر رمضان المبارك.',
        '5. حج بيت الله الحرام لمن استطاع إليه سبيلاً.',
      ],
      fr: [
        '1. Attester qu’il n’y a de divinité digne d’adoration qu’Allah et que Muhammad ﷺ est Son Messager.',
        '2. Accomplir les 5 prières quotidiennes.',
        '3. Verser la Zakat aux pauvres et orphelins.',
        '4. Jeûner le mois de Ramadan.',
        '5. Accomplir le Pèlerinage à La Mecque si possible.',
      ],
      en: [
        '1. Testifying there is no deity worthy of worship except Allah and Muhammad ﷺ is His Messenger.',
        '2. Performing the five daily prayers.',
        '3. Giving Zakat to support the poor and orphans.',
        '4. Fasting the blessed month of Ramadan.',
        '5. Performing Hajj to Makkah if able.',
      ],
    },
    quizQuestion: {
      ar: 'ما الركن الثاني من أركان الإسلام بعد الشهادتين؟',
      fr: 'Quel est le 2e pilier de l’Islam après la Shahada ?',
      en: 'What is the second pillar of Islam after the Shahada?',
    },
    quizOptions: {
      ar: ['إقام الصلاة', 'السفر للسياحة', 'جمع الألعاب'],
      fr: ['Accomplir la prière', 'Voyager', 'Collectionner'],
      en: ['Establishing Prayer', 'Traveling', 'Collecting games'],
    },
    correctOptionIndex: 0,
  },
  {
    id: 'kf-iman-pillars',
    pillarGroup: { ar: 'أركان الإيمان', fr: 'Piliers de la Foi', en: 'Pillars of Iman' },
    title: {
      ar: 'أركان الإيمان الستة',
      fr: 'Les six piliers de la Foi (Iman)',
      en: 'The Six Pillars of Faith (Iman)',
    },
    explanation: {
      ar: 'الإيمان مكانه القلب، ويجعل المسلم واثقاً بربه، مطمئناً في كل أحواله.',
      fr: 'La foi réside dans le cœur et apporte confiance, courage et sérénité à l’enfant.',
      en: 'Faith lives in the heart and fills a young believer with confidence, courage, and peace.',
    },
    keyPoints: {
      ar: [
        '1. الإيمان بالله وحده الخالق الرازق.',
        '2. الإيمان بالملائكة الكرام (جبريل، ميكائيل، إسرافيل...).',
        '3. الإيمان بالكتب السماوية وأعظمها القرآن الكريم.',
        '4. الإيمان بجميع الرسل والأنبياء عليهم السلام.',
        '5. الإيمان باليوم الآخر والجنة والنار.',
        '6. الإيمان بالقدر خيره وشره من الله تعالى.',
      ],
      fr: [
        '1. Croire en Allah Seul, Créateur de l’univers.',
        '2. Croire aux nobles Anges (Jibril, Mikail...).',
        '3. Croire aux Livres révélés, dont le Saint Coran.',
        '4. Croire à tous les Prophètes et Messagers.',
        '5. Croire au Jour dernier.',
        '6. Croire au Destin (Al-Qadar).',
      ],
      en: [
        '1. Belief in Allah alone as Creator and Sustainer.',
        '2. Belief in the noble Angels.',
        '3. Belief in the Revealed Books, headed by the Quran.',
        '4. Belief in all Prophets and Messengers.',
        '5. Belief in the Last Day.',
        '6. Belief in Divine Decree (Al-Qadar).',
      ],
    },
    quizQuestion: {
      ar: 'كم عدد أركان الإيمان؟',
      fr: 'Combien y a-t-il de piliers de la foi ?',
      en: 'How many pillars of Iman are there?',
    },
    quizOptions: {
      ar: ['ثلاثة أركان', 'ستة أركان', 'أربعة أركان'],
      fr: ['3 piliers', '6 piliers', '4 piliers'],
      en: ['3 pillars', '6 pillars', '4 pillars'],
    },
    correctOptionIndex: 1,
  },
  {
    id: 'kf-ihsan',
    pillarGroup: { ar: 'مرتبة الإحسان', fr: 'L’Excellence (Ihsan)', en: 'Excellence (Ihsan)' },
    title: {
      ar: 'الله يراني ويسمعني دائماً',
      fr: 'Allah me voit et m’entend à chaque instant',
      en: 'Allah Always Sees and Hears Me',
    },
    explanation: {
      ar: 'الإحسان هو أن تعبد الله كأنك تراه، فإن لم تكن تراه فإنه يراك؛ لذلك نصدق حتى لو لم يكن حولنا أحد.',
      fr: 'L’Ihsan est d’adorer Allah comme si tu Le voyais : ainsi l’enfant reste honnête même seul.',
      en: 'Ihsan is to worship Allah as if you see Him; so we choose honesty and kindness even when nobody else is watching.',
    },
    keyPoints: {
      ar: [
        'أقول الصدق في البيت والمدرسة واللعب.',
        'أحافظ على الأمانة ولا آخذ ما ليس لي.',
        'أتقن صلاتي وواجباتي المدرسية لأن الله يحب الإحسان.',
      ],
      fr: [
        'Dire la vérité à la maison, à l’école et en jouant.',
        'Respecter les affaires d’autrui.',
        'Soigner sa prière et ses devoirs scolaires.',
      ],
      en: [
        'Tell the truth at home, school, and play.',
        'Protect trusts and never take what belongs to others.',
        'Do prayer and schoolwork with care and excellence.',
      ],
    },
    quizQuestion: {
      ar: 'ماذا يعني أن الله يراك دائماً؟',
      fr: 'Que signifie le fait qu’Allah te voit toujours ?',
      en: 'What does knowing Allah sees you mean?',
    },
    quizOptions: {
      ar: ['أفعل الخير في السر والعلن', 'أخفي أخطائي فقط', 'لا أتعلم شيئاً'],
      fr: ['Faire le bien en secret et en public', 'Cacher ses fautes', 'Ne rien faire'],
      en: ['Do good both secretly and openly', 'Hide mistakes', 'Stop learning'],
    },
    correctOptionIndex: 0,
  },
  {
    id: 'kf-parents',
    pillarGroup: { ar: 'بر الوالدين', fr: 'Respect des Parents', en: 'Honoring Parents' },
    title: {
      ar: 'محبة الوالدين وطاعتهما بالمعروف',
      fr: 'Aimer et honorer ses parents',
      en: 'Loving and Honoring Parents',
    },
    explanation: {
      ar: 'أوصانا الله بالوالدين خيراً، وجعل الدعاء لهما والرفق بهما من أسرع الطرق إلى رضا الله والجنة.',
      fr: 'Allah a lié le respect des parents à Son adoration : leur parler doucement et les aider ouvre les portes du bien.',
      en: 'Allah placed kindness to parents right beside His worship; gentle words and helpful hands bring immense blessing.',
    },
    keyPoints: {
      ar: [
        'أخفض صوتي عند الحديث مع أمي وأبي.',
        'أدعو لهما: «رب ارحمهما كما ربياني صغيرا».',
        'أساعدهما في المنزل بابتسامة ونشاط.',
      ],
      fr: [
        'Parler doucement à maman et papa.',
        'Invoquer pour eux : « Seigneur, fais-leur miséricorde... »',
        'Aider à la maison avec le sourire.',
      ],
      en: [
        'Lower my voice politely when speaking to mom and dad.',
        'Pray for them: "My Lord, have mercy on them as they raised me."',
        'Help cheerfully with tasks around the home.',
      ],
    },
    quizQuestion: {
      ar: 'ما الدعاء القرآني الجميل للوالدين؟',
      fr: 'Quelle belle invocation coranique fait-on pour ses parents ?',
      en: 'What Quranic Dua do we make for our parents?',
    },
    quizOptions: {
      ar: ['رب ارحمهما كما ربياني صغيرا', 'لا شيء', 'أغضب عند التوجيه'],
      fr: ['Seigneur, fais-leur miséricorde comme ils m’ont élevé', 'Rien', 'Refuser d’aider'],
      en: ['My Lord, have mercy on them as they raised me', 'Nothing', 'Complain'],
    },
    correctOptionIndex: 0,
  },
];

export const KIDS_STORIES: KidsStory[] = [
  // Prophets Stories
  {
    id: 'ks-prop-nuh',
    section: 'prophets',
    title: { ar: 'سفينة الصبر — قصة نبي الله نوح عليه السلام', fr: 'L’Arche de la Patience — Prophète Nuh', en: 'The Ark of Patience — Prophet Nuh (AS)' },
    heroName: { ar: 'نبي الله نوح عليه السلام', fr: 'Prophète Nuh (عليه السلام)', en: 'Prophet Nuh (Peace be upon him)' },
    ageNote: { ar: '6–12 سنة · قصص الأنبياء', fr: '6–12 ans · Prophètes', en: 'Ages 6–12 · Prophets' },
    story: {
      ar: 'دعا نبي الله نوح عليه السلام قومه إلى عبادة الله وحده تسعمائة وخمسين سنة بصبر عجيب! ولما كفر أكثرهم، أمره الله ببناء سفينة عظيمة وسط اليابسة، فكان يصبر على سخرية الساخرين وهو يثق بوعد الله. وحين جاء الطوفان، نجّى الله نوحاً والمؤمنين في السفينة التي جرت بهم في موج كالجبال.',
      fr: 'Le Prophète Nuh appela son peuple à l’Unicité d’Allah pendant 950 ans avec une patience exemplaire. Sur ordre divin, il construisit une grande arche et Allah sauva les croyants du déluge.',
      en: 'Prophet Nuh called his people to worship Allah alone for 950 years with extraordinary patience. By Allah’s command he built a great Ark, and Allah safely rescued the believers.',
    },
    moralLesson: {
      ar: 'الدرس المستفاد: الصبر والثقة بالله عاقبتهما النجاة والنصر مهما طال الطريق.',
      fr: 'Leçon : La patience et la confiance en Allah mènent toujours à la réussite.',
      en: 'Lesson: Patience and trust in Allah always lead to safety and success.',
    },
  },
  {
    id: 'ks-prop-ibrahim',
    section: 'prophets',
    title: { ar: 'خليل الله وبناء الكعبة — إبراهيم عليه السلام', fr: 'L’Ami d’Allah et la Kaaba — Ibrahim', en: 'The Friend of Allah & The Kaaba — Ibrahim (AS)' },
    heroName: { ar: 'نبي الله إبراهيم وإسماعيل عليهما السلام', fr: 'Ibrahim & Ismaïl (عليهما السلام)', en: 'Ibrahim & Ismail (AS)' },
    ageNote: { ar: '6–12 سنة · قصص الأنبياء', fr: '6–12 ans · Prophètes', en: 'Ages 6–12 · Prophets' },
    story: {
      ar: 'بحث الفتى إبراهيم عليه السلام بعقله النقي عن خالق النجوم والقمر والشمس، فأدرك أن الله الواحد هو خالق كل شيء. وبعد سنوات من البلاء والصبر، رفع مع ابنه إسماعيل قواعد الكعبة المشرفة في مكة وهما يدعوان: «ربنا تقبل منا إنك أنت السميع العليم».',
      fr: 'Le jeune Ibrahim médita sur les étoiles, la lune et le soleil et proclama l’Unicité d’Allah. Plus tard, avec son fils Ismaïl, il éleva les murs de la Sainte Kaaba en priant Allah d’agréer leur œuvre.',
      en: 'Young Ibrahim reflected upon the stars, moon, and sun and recognized Allah as the One Creator. Later, with his son Ismail, he raised the foundations of the Holy Kaaba while praying for Allah’s acceptance.',
    },
    moralLesson: {
      ar: 'الدرس المستفاد: أن يعمل المسلم الخير ويسأل الله القبول بتواضع.',
      fr: 'Leçon : Accomplir le bien avec sincérité et demander à Allah de l’accepter.',
      en: 'Lesson: Do good sincerely and humbly ask Allah to accept it.',
    },
  },
  {
    id: 'ks-prop-yusuf',
    section: 'prophets',
    title: { ar: 'أجمل العفو عند المقدرة — قصة يوسف عليه السلام', fr: 'Le Pardon Noble — Prophète Yusuf', en: 'Noble Forgiveness — Prophet Yusuf (AS)' },
    heroName: { ar: 'نبي الله يوسف عليه السلام', fr: 'Prophète Yusuf (عليه السلام)', en: 'Prophet Yusuf (AS)' },
    ageNote: { ar: '7–14 سنة · قصص الأنبياء', fr: '7–14 ans · Prophètes', en: 'Ages 7–14 · Prophets' },
    story: {
      ar: 'تعرّض يوسف عليه السلام للغدر في طفولته وأُلقي في البئر، ثم صبر في السجن وعفّ عن الحرام، فرفعه الله حتى صار أميناً على خزائن مصر. وعندما جاءه إخوته محتاجين، لم ينتقم منهم بل قال بكرم الأنبياء: «لا تثريب عليكم اليوم يغفر الله لكم».',
      fr: 'Éprouvé dès l’enfance, Yusuf resta patient, honnête et digne. Devenu ministre d’Égypte, il pardonna généreusement à ses frères.',
      en: 'Tested from childhood, Yusuf stayed patient, honest, and pure. When Allah elevated him in Egypt, he forgave his brothers with noble grace.',
    },
    moralLesson: {
      ar: 'الدرس المستفاد: العفو عند المقدرة مع التقوى والصبر يرفع شأن الإنسان.',
      fr: 'Leçon : Pardonner quand on le peut et rester honnête élèvent le croyant.',
      en: 'Lesson: Forgiving others and staying patient under hardship bring great honor.',
    },
  },
  {
    id: 'ks-prop-muhammad',
    section: 'prophets',
    title: { ar: 'الصادق الأمين ورحمته بالأطفال — محمد ﷺ', fr: 'Le Véridique et sa tendresse — Muhammad ﷺ', en: 'The Trustworthy & His Mercy to Kids — Muhammad ﷺ' },
    heroName: { ar: 'سيدنا محمد ﷺ', fr: 'Prophète Muhammad ﷺ', en: 'Prophet Muhammad ﷺ' },
    ageNote: { ar: 'كل الأعمار · السيرة النبوية', fr: 'Tous âges · Sira', en: 'All Ages · Seerah' },
    story: {
      ar: 'عُرف النبي ﷺ قبل النبوة وبعدها بالصادق الأمين، وكان يحب الأطفال كثيراً؛ يسلّم عليهم إذا مرّ بهم، ويمازح الصغير أنس بن مالك، ويلعب مع الحسن والحسين، وإذا سمع بكاء طفل في الصلاة خففها رحمةً بأمه.',
      fr: 'Connu comme le Véridique et Digne de confiance, le Prophète ﷺ saluait les enfants, jouait avec Al-Hassan et Al-Hussein et allégeait sa prière s’il entendait un bébé pleurer.',
      en: 'Known as Al-Sadiq Al-Amin, the Prophet ﷺ greeted children warmly, played with Hasan and Husayn, and shortened prayer when he heard a baby cry out of mercy for the mother.',
    },
    moralLesson: {
      ar: 'الدرس المستفاد: الرحمة والصدق والتواضع مع الصغار هي أخلاق نبينا ﷺ.',
      fr: 'Leçon : La bonté, la vérité et la douceur envers les enfants sont le modèle du Prophète ﷺ.',
      en: 'Lesson: Gentleness, truthfulness, and warmth toward children are the hallmarks of our Prophet ﷺ.',
    },
  },

  // Sahabah Stories for Kids
  {
    id: 'ks-sah-anas',
    section: 'sahabah',
    title: { ar: 'أنس بن مالك — عشر سنوات في خدمة النبي ﷺ', fr: 'Anas ibn Malik — 10 ans au service du Prophète ﷺ', en: 'Anas ibn Malik — Ten Years Serving the Prophet ﷺ' },
    heroName: { ar: 'الصحابي الجليل أنس بن مالك رضي الله عنه', fr: 'Anas ibn Malik (رضي الله عنه)', en: 'Anas ibn Malik (RA)' },
    ageNote: { ar: '6–12 سنة · قصص الصحابة', fr: '6–12 ans · Compagnons', en: 'Ages 6–12 · Sahabah' },
    story: {
      ar: 'جاءت أم سليم بابنها الصغير أنس (وعمره عشر سنين) ليخدم النبي ﷺ في المدينة. يحكي أنس رضي الله عنه بفخر: «خدمت رسول الله ﷺ عشر سنين، فما قال لي أفٍّ قط، ولا قال لشيء صنعته لِمَ صنعته، ولا لشيء تركته لِمَ تركته!». ودعا له النبي ﷺ بالبركة في ماله وولده وطول عمره في الخير.',
      fr: 'À dix ans, Anas servit le Prophète ﷺ durant dix années entières sans jamais entendre un reproche rude. Le Prophète ﷺ invoqua pour lui la bénédiction.',
      en: 'At age ten, Anas began serving the Prophet ﷺ for ten years and testified he never once received a harsh scolding. The Prophet ﷺ blessed him with a long, fruitful life.',
    },
    moralLesson: {
      ar: 'الدرس المستفاد: حفظ أسرار الأهل والأمانة وحسن الخلق تجلب بركة الدعاء.',
      fr: 'Leçon : La loyauté, la discrétion et la politesse attirent les bénédictions.',
      en: 'Lesson: Keeping trusts and serving cheerfully bring lifelong blessings.',
    },
  },
  {
    id: 'ks-sah-abbas',
    section: 'sahabah',
    title: { ar: 'حبر الأمة الفتى الذكي — عبد الله بن عباس', fr: 'Le jeune savant — Abdullah ibn Abbas', en: 'The Young Scholar — Abdullah ibn Abbas (RA)' },
    heroName: { ar: 'عبد الله بن عباس رضي الله عنهما', fr: 'Abdullah ibn Abbas (رضي الله عنهما)', en: 'Abdullah ibn Abbas (RA)' },
    ageNote: { ar: '8–14 سنة · قصص الصحابة', fr: '8–14 ans · Compagnons', en: 'Ages 8–14 · Sahabah' },
    story: {
      ar: 'كان ابن عباس فتىً يحب العلم والسؤال والتعلم؛ يحضر حلقات الصحابة الكبار ويحفظ حديث النبي ﷺ بعناية. وقد علّمه النبي ﷺ وصية ذهبية وهو يردفه خلفه: «يا غلام إني أعلمك كلمات: احفظ الله يحفظك، احفظ الله تجده تجاهك، إذا سألت فاسأل الله وإذا استعنت فاستعن بالله».',
      fr: 'Le Prophète ﷺ enseigna au jeune Ibn Abbas cette parole d’or : « Préserve Allah et Il te préservera ; lorsque tu demandes, demande à Allah. »',
      en: 'The Prophet ﷺ taught young Ibn Abbas these golden words: "Be mindful of Allah and He will protect you. When you ask, ask Allah."',
    },
    moralLesson: {
      ar: 'الدرس المستفاد: الشغف بالعلم النافع وحفظ أوامر الله يحفظان الفتى في حياته.',
      fr: 'Leçon : Aimer le savoir utile et garder Allah dans son cœur protègent toute la vie.',
      en: 'Lesson: Loving useful knowledge and honoring Allah’s limits protects us always.',
    },
  },
  {
    id: 'ks-sah-asma',
    section: 'sahabah',
    title: { ar: 'ذات النطاقين الشجاعة — أسماء بنت أبي بكر', fr: 'Asma bint Abi Bakr — Courage et générosité', en: 'Asma bint Abi Bakr — Courage & Generosity' },
    heroName: { ar: 'أسماء بنت أبي بكر رضي الله عنهما', fr: 'Asma bint Abi Bakr (رضي الله عنهما)', en: 'Asma bint Abi Bakr (RA)' },
    ageNote: { ar: '7–14 سنة · قصص الصحابة', fr: '7–14 ans · Compagnons', en: 'Ages 7–14 · Sahabah' },
    story: {
      ar: 'حين هاجر النبي ﷺ وأبو بكر واختبآ في غار ثور، كانت الفتاة الشجاعة أسماء تصعد الجبل ليلاً وتحمل لهما الطعام والماء، وشقت نطاقها نصفين لتربط به الزاد فلقبت بذات النطاقين. وكانت كريمة جداً لا تبقي مالاً إلا أنفقته على الفقراء.',
      fr: 'Lors de l’Hégire, la courageuse Asma portait de nuit vivres et eau à la grotte de Thawr et aidait les pauvres sans compter.',
      en: 'During the Hijrah, brave Asma climbed Mount Thawr by night bringing food and water to the cave, earning the title "She of the Two Waistbands".',
    },
    moralLesson: {
      ar: 'الدرس المستفاد: الشجاعة في الحق والكتمان والكرم صفات الأبطال في الإسلام.',
      fr: 'Leçon : Courage, discrétion et générosité font la grandeur du cœur.',
      en: 'Lesson: Courage, keeping secrets safe, and generosity are true heroism.',
    },
  },

  // Kids Moral Stories
  {
    id: 'ks-kid-shepherd',
    section: 'kids_stories',
    title: { ar: 'قصة الراعي الصغير الأمين', fr: 'Le jeune berger honnête', en: 'The Honest Little Shepherd' },
    heroName: { ar: 'راعي الغنم الأمين', fr: 'Le jeune berger', en: 'The Young Shepherd' },
    ageNote: { ar: '5–10 سنوات · قصص الأطفال', fr: '5–10 ans · Enfants', en: 'Ages 5–10 · Kids Story' },
    story: {
      ar: 'مرّ أمير المؤمنين عمر بن الخطاب رضي الله عنه بغلام يرعى غنماً في الصحراء، فأراد أن يختبر أمانته فقال: بعني شاةً من هذه الغنم وقل لصاحبها أكلها الذئب! فالتفت الغلام بعينين صافيتين وقال: فأين الله يا سيدي؟ فدمعت عينا عمر من إيمان الفتى، واشترى الغنم كلها وأعتق الغلام وأكرمه.',
      fr: 'Le calife Umar testa un jeune berger en lui proposant de vendre un mouton en disant que le loup l’avait mangé. Le garçon répondit : « Et où est Allah ? » Ému par sa sincérité, Umar le récompensa généreusement.',
      en: 'Caliph Umar tested a young shepherd by offering to buy a sheep and tell its owner a wolf took it. The boy replied: "Then where is Allah?" Moved by his integrity, Umar rewarded and honored him.',
    },
    moralLesson: {
      ar: 'الدرس المستفاد: راقب الله في كل مكان ولو لم يرك الناس، فالأمانة ترفعك.',
      fr: 'Leçon : L’honnêteté devant Allah vaut tous les trésors du monde.',
      en: 'Lesson: Honesty before Allah brings honor greater than any treasure.',
    },
  },
  {
    id: 'ks-kid-dates',
    section: 'kids_stories',
    title: { ar: 'تمرات المشاركة والبركة', fr: 'Les dattes partagées et la bénédiction', en: 'The Shared Dates & Barakah' },
    heroName: { ar: 'كريم وأخته سلمى', fr: 'Karim et Salma', en: 'Karim & Salma' },
    ageNote: { ar: '4–9 سنوات · قصص الأطفال', fr: '4–9 ans · Enfants', en: 'Ages 4–9 · Kids Story' },
    story: {
      ar: 'أعطت الجدة الحنونة في تبسة حفيدها كريم ثلاث تمرات دقلة نور، فرأى كريم صديقه اليتيم يوسف ينظر بابتسامة حياء، فتذكر حديث النبي ﷺ «أحب الناس إلى الله أنفعهم للناس»، فقسم تمراته مع يوسف وأخته سلمى. وعند المساء تفاجأ أن الله بارك له وعادت السلة مليئة بثمار الجيران الطيبين!',
      fr: 'Karim reçut trois dattes de sa grand-mère à Tébessa. Voyant son ami orphelin, il partagea aussitôt avec joie. Le soir venu, la bénédiction remplit toute la maison.',
      en: 'Karim received three sweet dates from his grandmother in Tebessa. Seeing his orphaned friend, he happily shared them—and by evening, Barakah filled their home.',
    },
    moralLesson: {
      ar: 'الدرس المستفاد: الصدقة والمشاركة لا تنقصان الرزق بل تزيدانه بركة وسروراً.',
      fr: 'Leçon : Partager avec les orphelins et amis attire toujours la bénédiction.',
      en: 'Lesson: Sharing kindly with others never decreases blessings—it multiplies joy.',
    },
  },
  {
    id: 'ks-kid-bismillah',
    section: 'kids_stories',
    title: { ar: 'سر كلمة «بسم الله» قبل كل عمل', fr: 'Le secret de « Bismillah »', en: 'The Secret of Saying Bismillah' },
    heroName: { ar: 'ياسين الصغير', fr: 'Le petit Yacine', en: 'Little Yacine' },
    ageNote: { ar: '4–8 سنوات · قصص الأطفال', fr: '4–8 ans · Enfants', en: 'Ages 4–8 · Kids Story' },
    story: {
      ar: 'لاحظ ياسين أن والده يقول «بسم الله» عند فتح الباب، وعند الأكل، وعند ركوب السيارة، وعند المذاكرة. فسأله: لماذا نكررها يا أبي؟ فأجابه: لأننا نستعين باسم الله العظيم فتتحول خطواتنا العادية إلى عبادة وحفظ وبركة!',
      fr: 'Yacine remarqua que son père disait toujours « Bismillah » avant de manger, étudier ou voyager. Son père lui expliqua que cela transforme chaque geste en bénédiction et protection.',
      en: 'Yacine noticed his father saying "Bismillah" before eating, studying, or driving. His father explained: invoking Allah’s name turns every ordinary action into worship and protection!',
    },
    moralLesson: {
      ar: 'الدرس المستفاد: لا تنسَ «بسم الله» عند الأكل والشرب والدراسة والخروج.',
      fr: 'Leçon : Commençons chaque bonne action par « Bismillah ».',
      en: 'Lesson: Begin every meal, study session, and journey with "Bismillah".',
    },
  },

  // Tarbiyah & Wisdom Stories
  {
    id: 'ks-wis-luqman',
    section: 'wisdom',
    title: { ar: 'وصايا لقمان الحكيم لابنه — منهج التربية الإسلامية', fr: 'Les conseils de Luqman le Sage à son fils', en: 'Luqman the Wise’s Advice to His Son' },
    heroName: { ar: 'لقمان الحكيم', fr: 'Luqman le Sage', en: 'Luqman the Wise' },
    ageNote: { ar: 'تربية وحكمة · سورة لقمان', fr: 'Éducation & Sagesse', en: 'Tarbiyah & Wisdom' },
    story: {
      ar: 'لخّص القرآن الكريم في سورة لقمان أرقى منهج تربوي حواري؛ بدأ بالرحمة والنداء اللطيف: «يا بني»، ثم ثبّت التوحيد، ثم بر الوالدين، ثم مراقبة الله، ثم الصلاة والأمر بالمعروف والصبر، وختم بالذوق والسمت: لا تتكبر على الناس، واقتصد في مشيك واغضض من صوتك.',
      fr: 'Dans la sourate Luqman, le sage père éduque avec tendresse (« Ô mon fils ») : Unicité, respect des parents, vigilance du cœur, prière, patience, humilité et douceur dans la voix.',
      en: 'Surah Luqman models loving Islamic parenting ("O my dear son"): pure faith, honoring parents, God-awareness, regular prayer, patience, humility, and gentle speech.',
    },
    moralLesson: {
      ar: 'الدرس المستفاد: التربية الناجحة تمزج بين الحوار الحاني وغرس العقيدة والأخلاق.',
      fr: 'Leçon : L’éducation réussie allie douceur du dialogue, foi solide et bonnes manières.',
      en: 'Lesson: Great upbringing blends loving dialogue with strong faith and refined manners.',
    },
  },
  {
    id: 'ks-wis-bukhari',
    section: 'wisdom',
    title: { ar: 'دعاء الأم الصالحة — قصة الإمام البخاري', fr: 'La prière d’une mère — L’Imam Al-Boukhari', en: 'A Mother’s Dua — Imam Al-Bukhari' },
    heroName: { ar: 'الإمام محمد بن إسماعيل البخاري وأمه', fr: 'Al-Boukhari et sa mère', en: 'Imam Al-Bukhari & His Mother' },
    ageNote: { ar: 'تربية وحكمة · قصص العلماء', fr: 'Éducation & Savants', en: 'Tarbiyah & Scholars' },
    story: {
      ar: 'نشأ محمد بن إسماعيل البخاري يتيماً وفقد بصره في صغره، فلم تيأس أمه الصالحة بل تضرعت إلى الله ليلاً ونهاراً بالبكاء والدعاء، فرأت إبراهيم عليه السلام في المنام يبشرها أن الله رد بصر ابنها لكثرة دعائها! فأصبح يتيماً عالماً جمع أصح كتاب بعد كتاب الله.',
      fr: 'Devenu orphelin et aveugle enfant, Al-Boukhari recouvra la vue par la grâce d’Allah après les prières nocturnes sincères de sa mère, et devint le plus grand savant du Hadith.',
      en: 'Orphaned and blind in childhood, young Al-Bukhari had his sight restored by Allah after his mother’s heartfelt night prayers, growing to compile Sahih al-Bukhari.',
    },
    moralLesson: {
      ar: 'الدرس المستفاد: اليتم ليس عجزاً؛ ودعاء الأم والاجتهاد يصنعان قادة الأمة.',
      fr: 'Leçon : La persévérance et les invocations des parents accomplissent des merveilles.',
      en: 'Lesson: Hardship never limits potential—a parent’s sincere Dua and dedication shape history.',
    },
  },
  {
    id: 'ks-wis-tongue',
    section: 'wisdom',
    title: { ar: 'حكمة صون اللسان والكلمة الطيبة', fr: 'La sagesse de préserver sa langue', en: 'Wisdom of Guarding the Tongue' },
    heroName: { ar: 'حكمة السلف الصالح', fr: 'Sagesse des pieux prédécesseurs', en: 'Wisdom of the Righteous' },
    ageNote: { ar: 'تربية وحكمة', fr: 'Éducation & Sagesse', en: 'Tarbiyah & Wisdom' },
    story: {
      ar: 'قيل لحكيم: ما بال الكلمة الجارحة لا تُنسى بينما يُنسى العتاب؟ فأخذ لوح خشب ودقّ فيه مسامير، ثم نزعها، وقال: الجرح قد يبرأ بالاعتذار، لكن أثر الكلمة القاسية يبقى كالثقب في الخشب! لذلك أمرنا النبي ﷺ: «والكلمة الطيبة صدقة».',
      fr: 'Un sage planta des clous dans une planche puis les retira pour montrer que si les excuses guérissent la faute, les paroles blessantes laissent une marque : d’où le Hadith « La bonne parole est une aumône ».',
      en: 'A wise teacher hammered nails into wood then pulled them out, explaining that harsh words leave marks even after apologies—so the Prophet ﷺ taught: "A kind word is charity."',
    },
    moralLesson: {
      ar: 'الدرس المستفاد: زن كلماتك قبل النطق، واختر الكلمة الطيبة التي تُدخل السرور.',
      fr: 'Leçon : Choisir toujours des paroles douces et bienveillantes.',
      en: 'Lesson: Weigh your words before speaking and choose kindness.',
    },
  },
  {
    id: 'ks-prop-yunus',
    section: 'prophets',
    title: { ar: 'النجاة بالتسبيح — نبي الله يونس عليه السلام في بطن الحوت', fr: 'Délivré par le Tasbih — Prophète Younous', en: 'Rescued Through Praise — Prophet Yunus (AS)' },
    heroName: { ar: 'نبي الله يونس عليه السلام', fr: 'Prophète Younous (عليه السلام)', en: 'Prophet Yunus (AS)' },
    ageNote: { ar: '7–14 سنة · قصص الأنبياء', fr: '7–14 ans · Prophètes', en: 'Ages 7–14 · Prophets' },
    story: {
      ar: 'ابتلع الحوت العظيم نبي الله يونس عليه السلام في ظلمات البحر الثلاث: ظلمة الليل، وظلمة البحر، وظلمة بطن الحوت! فلم يفقد الأمل بالله، بل أكثر من التسبيح والدعاء: «لا إله إلا أنت سبحانك إني كنت من الظالمين»، فاستجاب الله له وأمر الحوت أن يلفظه سالماً، وآمن قومه كلهم.',
      fr: 'Dans les ténèbres profondes, Younous invoqua Allah avec « La ilaha illa Anta Subhanaka inni kuntu mina az-zalimin ». Allah entendit son appel et le sauva.',
      en: 'Inside three layers of darkness in the deep sea, Yunus turned sincerely to Allah saying "La ilaha illa Anta Subhanaka inni kuntu minaz-zalimin," and Allah rescued him safely.',
    },
    moralLesson: {
      ar: 'الدرس المستفاد: ذكر الله والاعتراف بالتقصير يفتح أبواب الفرج في أشد الأزمات.',
      fr: 'Leçon : Le dhikr sincère éclaire même les moments les plus sombres.',
      en: 'Lesson: Sincere Tasbih and humility before Allah bring relief from any hardship.',
    },
  },
  {
    id: 'ks-prop-sulayman',
    section: 'prophets',
    title: { ar: 'ابتسامة النبي الملك والنملة الذكية — سليمان عليه السلام', fr: 'Le Roi Prophète et la petite fourmi — Soulayman', en: 'The Prophet-King & the Ant — Sulayman (AS)' },
    heroName: { ar: 'نبي الله سليمان عليه السلام', fr: 'Prophète Soulayman (عليه السلام)', en: 'Prophet Sulayman (AS)' },
    ageNote: { ar: '6–12 سنة · قصص الأنبياء', fr: '6–12 ans · Prophètes', en: 'Ages 6–12 · Prophets' },
    story: {
      ar: 'علّم الله نبيّه سليمان عليه السلام لغة الطير والحيوان، وبينما كان يسير في جيش عظيم، سمع نملةً تحذر أخواتها وتقول: ادخلوا مساكنكم لا يحطمنكم سليمان وجنوده وهم لا يشعرون! فتبسّم سليمان ضاحكاً وحمد الله: «رب أوزعني أن أشكر نعمتك»، وأمر جيشه أن يبتعد عن وادي النمل.',
      fr: 'Malgré son immense royaume, Soulayman sourit en entendant une fourmi, remercia Allah avec humilité et protégea ces minuscules créatures.',
      en: 'Despite his vast kingdom, Prophet Sulayman smiled upon hearing a tiny ant, thanked Allah humbly, and guided his army safely away.',
    },
    moralLesson: {
      ar: 'الدرس المستفاد: التواضع والرحمة بالكائنات الصغيرة والشكر الدائم لنعم الله.',
      fr: 'Leçon : Humilité, bonté envers toutes les créatures et gratitude.',
      en: 'Lesson: True greatness is humility, mercy to small creatures, and gratitude.',
    },
  },
  {
    id: 'ks-sah-suhayb',
    section: 'sahabah',
    title: { ar: 'ربح البيع أبا يحيى — تضحية صهيب الرومي في الهجرة', fr: 'Un commerce gagnant — Souhayb Ar-Roumi', en: 'A Profitable Trade — Suhayb ar-Rumi (RA)' },
    heroName: { ar: 'الصحابي الجليل صهيب الرومي رضي الله عنه', fr: 'Souhayb Ar-Roumi (RA)', en: 'Suhayb ar-Rumi (RA)' },
    ageNote: { ar: '8–14 سنة · قصص الصحابة', fr: '8–14 ans · Compagnons', en: 'Ages 8–14 · Sahabah' },
    story: {
      ar: 'لما أراد صهيب الهجرة إلى المدينة منعه بعض مشركي مكة وقالوا: أتيتنا فقيراً ثم تريد أخذ مالك؟ فقال لهم بشجاعة: أرأيتم لو تركت لكم مالي كله أتخلّون سبيلي؟ فدلّهم على ماله وانطلق نحو المدينة؛ فلما رآه النبي ﷺ بشّره قائلاً: «ربح البيع أبا يحيى، ربح البيع أبا يحيى!».',
      fr: 'Souhayb céda toute sa fortune pour rejoindre le Prophète ﷺ à Médine, qui l’accueillit par : « Quel commerce fructueux, ô Abou Yahya ! »',
      en: 'Suhayb willingly left all his wealth behind to migrate to Madinah, and the Prophet ﷺ greeted him: "A profitable transaction, O Abu Yahya!"',
    },
    moralLesson: {
      ar: 'الدرس المستفاد: الإيمان والجنة أغلى من المال الفاني، ومن ترك شيئاً لله عوضه الله خيراً.',
      fr: 'Leçon : La foi vaut plus que tous les biens matériels.',
      en: 'Lesson: Faith is worth more than worldly wealth, and Allah rewards every sacrifice.',
    },
  },
  {
    id: 'ks-wis-uwais',
    section: 'wisdom',
    title: { ar: 'كيف صار أويس القرني مستجاب الدعوة ببرّه لأمه؟', fr: 'Ouways Al-Qarani et la bénédiction de servir sa mère', en: 'Uwais al-Qarani & the Blessing of Honoring His Mother' },
    heroName: { ar: 'التابعي الصالح أويس القرني رحمه الله', fr: 'Ouways Al-Qarani', en: 'Uwais al-Qarani' },
    ageNote: { ar: 'تربية وحكمة · بر الوالدين', fr: 'Piété filiale', en: 'Tarbiyah & Filial Piety' },
    story: {
      ar: 'كان أويس القرني يشتاق كثيراً للسفر إلى المدينة لرؤية النبي ﷺ، لكن أمه العجوز كانت مريضة ولا معيل لها غيره، فآثر البقاء لخدمتها وبرّها. فأخبر النبي ﷺ أصحابه عن أويس وعظيم شأنه عند الله وقال لعمر وعلي: «إن استطعت أن يستغفر لك فافعل»، وما نال تلك المنزلة إلا ببره بوالدته!',
      fr: 'En restant dévoué au soin de sa mère âgée plutôt que de voyager, Ouways atteignit un rang si noble que le Prophète ﷺ recommanda de demander ses prières.',
      en: 'By staying to care for his elderly mother, Uwais gained such honor before Allah that the Prophet ﷺ advised Companions to seek his prayers.',
    },
    moralLesson: {
      ar: 'الدرس المستفاد: خدمة الأم والأب وطاعتهما بالمعروف طريق مختصر لرضا الله وعلو القدر.',
      fr: 'Leçon : Prendre soin de ses parents ouvre les plus hauts degrés de bénédiction.',
      en: 'Lesson: Loving service to parents is a direct path to Allah’s pleasure.',
    },
  },
  ...KIDS_100_STORIES,
  ...EXTRA_COMPLETE_STORIES,
];

export const KIDS_GOLDEN_TIPS: KidsGoldenTip[] = [
  {
    id: 'gt-1',
    number: 1,
    title: { ar: 'الصلاة في وقتها سر النجاح', fr: 'La prière à l’heure : clé de la réussite', en: 'Praying on Time Is the Key to Success' },
    advice: {
      ar: 'اترك اللعب أو الهاتف فور سماع «الله أكبر»، وتوضأ بهدوء وصلِّ بخشوع؛ فمن حفظ صلاته حفظ الله يومه ودراسته.',
      fr: 'Pose tes jeux dès l’Adhan et prie calmement ; celui qui préserve sa prière voit Allah bénir toute sa journée.',
      en: 'Pause games as soon as you hear the Adhan and pray calmly; Allah blesses the whole day of one who guards prayer.',
    },
    evidence: { ar: '﴿إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا مَّوْقُوتًا﴾', fr: 'Coran 4:103', en: 'Quran 4:103' },
  },
  {
    id: 'gt-2',
    number: 2,
    title: { ar: 'اقرأ ولو صفحة من القرآن كل يوم', fr: 'Lis ne serait-ce qu’une page du Coran chaque jour', en: 'Read at Least One Quran Page Daily' },
    advice: {
      ar: 'القرآن نور في القلب وذكاء في العقل وبركة في اللسان؛ اجعل لك ورداً ثابتاً لا تتركه أبداً.',
      fr: 'Le Coran illumine le cœur et aiguise l’esprit : garde une lecture quotidienne régulière.',
      en: 'The Quran brightens the heart and sharpens the mind; never let a day pass without reciting.',
    },
    evidence: { ar: '«خيركم من تعلّم القرآن وعلّمه» — البخاري', fr: 'Sahih Al-Boukhari', en: 'Sahih al-Bukhari' },
  },
  {
    id: 'gt-3',
    number: 3,
    title: { ar: 'الصدق ينجيك دائماً', fr: 'La vérité te sauvera toujours', en: 'Truthfulness Always Saves You' },
    advice: {
      ar: 'لا تكذب حتى في المزاح، وإذا أخطأت فاعترف بشجاعة واعتذر؛ فالمسلم شجاع لا يعرف الكذب.',
      fr: 'Ne mens jamais, même pour plaisanter. Reconnaître son erreur avec courage est une grande noblesse.',
      en: 'Never lie, even when joking. Admitting a mistake bravely is a sign of noble character.',
    },
    evidence: { ar: '«إن الصدق يهدي إلى البر وإن البر يهدي إلى الجنة»', fr: 'Boukhari & Mouslim', en: 'Bukhari & Muslim' },
  },
  {
    id: 'gt-4',
    number: 4,
    title: { ar: 'برّ أمك وأباك واسمع نصيحتهما', fr: 'Honore ta mère et ton père', en: 'Honor Your Mother & Father' },
    advice: {
      ar: 'قبّل يد أمك وأبيك، وافرح بطلباتهما، وتذكر أن دعاءهما لك مستجاب بإذن الله.',
      fr: 'Écoute tes parents avec respect et souviens-toi que leurs invocations pour toi sont exaucées.',
      en: 'Serve your parents cheerfully and remember their loving prayers for you are answered by Allah.',
    },
    evidence: { ar: '«رضا الرب في رضا الوالد» — الترمذي', fr: 'At-Tirmidhi', en: 'At-Tirmidhi' },
  },
  {
    id: 'gt-5',
    number: 5,
    title: { ar: 'ارحم اليتيم والمسكين والحيوان', fr: 'Sois doux envers l’orphelin, le pauvre et les animaux', en: 'Be Merciful to Orphans, the Poor & Animals' },
    advice: {
      ar: 'شارك طعامك ومصروفك مع اليتامى والمحتاجين، ولا تؤذِ قطةً أو طيراً أبداً.',
      fr: 'Partage avec les orphelins et nécessiteux et respecte toutes les créatures d’Allah.',
      en: 'Share warmly with orphans and the needy, and never harm any animal or bird.',
    },
    evidence: { ar: '«الراحمون يرحمهم الرحمن» — أبو داود والترمذي', fr: 'Abou Dawoud & Tirmidhi', en: 'Abu Dawud & Tirmidhi' },
  },
  {
    id: 'gt-6',
    number: 6,
    title: { ar: 'اختر الصحبة الصالحة', fr: 'Choisis de bons amis', en: 'Choose Good, Righteous Friends' },
    advice: {
      ar: 'الصديق الصالح يذكّرك بالصلاة والاجتهاد والأدب، ويأخذ بيدك إلى الجنة.',
      fr: 'Le bon compagnon t’encourage à la prière, à l’étude et aux belles manières.',
      en: 'A righteous friend reminds you of prayer, diligence, and kindness.',
    },
    evidence: { ar: '«المرء على دين خليله فلينظر أحدكم من يخالل»', fr: 'Abou Dawoud', en: 'Abu Dawud' },
  },
];

export const ISLAMIC_AGENDA_EVENTS: IslamicOccasionItem[] = [
  {
    id: 'occ-muharram-1',
    category: 'season',
    hijriMonth: 1,
    hijriDay: 1,
    hijriDateLabel: { ar: '1 محرم', fr: '1er Mouharram', en: '1st Muharram' },
    title: { ar: 'رأس السنة الهجرية المباركة', fr: 'Nouvel An Hégirien', en: 'Islamic Hijri New Year' },
    virtue: {
      ar: 'ذكرى الهجرة النبوية وبداية العام الهجري في شهر الله المحرم الذي يسن فيه الإكثار من الصيام.',
      fr: 'Commémoration de l’Hégire et début du mois sacré de Mouharram, propice au jeûne surérogatoire.',
      en: 'Marks the blessed Hijrah and the start of Allah’s sacred month Muharram, recommended for voluntary fasting.',
    },
    sunnahActions: {
      ar: ['استحضار دروس الهجرة والتوكل على الله.', 'تجديد التوبة وخطط الطاعة للعام الجديد.', 'صيام أيام من شهر محرم (أفضل الصيام بعد رمضان).'],
      fr: ['Méditer les leçons de l’Hégire.', 'Renouveler les bonnes résolutions spirituelles.', 'Jeûner quelques jours de Mouharram.'],
      en: ['Reflect on the lessons of the Hijrah.', 'Renew spiritual goals for the new year.', 'Fast voluntary days in Muharram.'],
    },
  },
  {
    id: 'occ-ashura',
    category: 'fasting',
    hijriMonth: 1,
    hijriDay: 10,
    hijriDateLabel: { ar: '9 و10 محرم', fr: '9 et 10 Mouharram', en: '9th & 10th Muharram' },
    title: { ar: 'صيام تاسوعاء وعاشوراء', fr: 'Jeûne de Tasu’a et Achoura', en: 'Fasting Tasu’a & Ashura' },
    virtue: {
      ar: 'اليوم الذي نجّى الله فيه موسى عليه السلام وقومه؛ وصيامه يكفّر ذنوب السنة الماضية.',
      fr: 'Jour où Allah sauva Moïse (عليه السلام) : son jeûne expie les péchés mineurs de l’année écoulée.',
      en: 'The day Allah saved Prophet Musa (AS); fasting it expiates the minor sins of the previous year.',
    },
    sunnahActions: {
      ar: ['صيام اليوم التاسع مع العاشر مخالفةً لأهل الكتاب.', 'شكر الله على نعمه وصلة الأهل بالمعروف.'],
      fr: ['Jeûner le 9 et le 10 Mouharram.', 'Remercier Allah et rester bienveillant envers sa famille.'],
      en: ['Fast the 9th together with the 10th of Muharram.', 'Show gratitude and kindness to family.'],
    },
  },
  {
    id: 'occ-rajab',
    category: 'season',
    hijriMonth: 7,
    hijriDay: 1,
    hijriDateLabel: { ar: '1 رجب', fr: '1er Rajab', en: '1st Rajab' },
    title: { ar: 'دخول شهر رجب الحرام', fr: 'Entrée du mois sacré de Rajab', en: 'Beginning of Sacred Month of Rajab' },
    virtue: {
      ar: 'أحد الأشهر الحرم الأربعة التي تعظم فيها الحرمات وتتهيأ فيها القلوب لاستقبال رمضان.',
      fr: 'L’un des quatre mois sacrés, propice au repentir et à la préparation du cœur avant Ramadan.',
      en: 'One of the four sacred months—a prime season to purify the heart ahead of Ramadan.',
    },
    sunnahActions: {
      ar: ['ترك الظلم والمعاصي تعظيماً للشهر الحرام.', 'البدء بتعويد النفس على الصيام وتلاوة القرآن.'],
      fr: ['S’éloigner de toute injustice.', 'Habituer son cœur à la lecture du Coran.'],
      en: ['Guard against wrongdoing during sacred time.', 'Build steady Quran and prayer habits.'],
    },
  },
  {
    id: 'occ-shaban',
    category: 'fasting',
    hijriMonth: 8,
    hijriDay: 15,
    hijriDateLabel: { ar: 'شهر شعبان', fr: 'Mois de Cha’ban', en: 'Month of Sha’ban' },
    title: { ar: 'الإكثار من الصيام في شعبان', fr: 'Multiplication du jeûne en Cha’ban', en: 'Abundant Fasting in Sha’ban' },
    virtue: {
      ar: 'شهر تُرفع فيه الأعمال إلى رب العالمين، وكان النبي ﷺ يكثر الصيام فيه كله أو أكثره.',
      fr: 'Mois où les œuvres sont élevées vers Allah et durant lequel le Prophète ﷺ jeûnait abondamment.',
      en: 'Month in which deeds are raised to the Lord of the Worlds; the Prophet ﷺ fasted most of it.',
    },
    sunnahActions: {
      ar: ['صيام الإثنين والخميس والأيام البيض.', 'مراجعة حفظ القرآن وتهيئة البيت لرمضان.'],
      fr: ['Jeûner les lundis, jeudis et jours blancs.', 'Préparer le foyer pour le mois béni de Ramadan.'],
      en: ['Fast Mondays, Thursdays, and the White Days.', 'Prepare one’s Quran routine for Ramadan.'],
    },
  },
  {
    id: 'occ-ramadan',
    category: 'season',
    hijriMonth: 9,
    hijriDay: 1,
    hijriDateLabel: { ar: '1 رمضان', fr: '1er Ramadan', en: '1st Ramadan' },
    title: { ar: 'غرة شهر رمضان المبارك', fr: 'Début du mois béni de Ramadan', en: 'Start of Blessed Ramadan' },
    virtue: {
      ar: 'شهر القرآن والصيام والقيام والرحمة والمغفرة والعتق من النار، فيه تفتح أبواب الجنة.',
      fr: 'Mois du Coran, du jeûne, des prières nocturnes Tarawih et de la miséricorde immense.',
      en: 'Month of the Quran, fasting, Tarawih, mercy, forgiveness, and open gates of Paradise.',
    },
    sunnahActions: {
      ar: ['عقد النية الصادقة وصيام النهار وقيام الليل.', 'ختم القرآن وتفطير الصائمين وإكرام الأيتام.'],
      fr: ['Prendre une intention sincère pour le jeûne et le Qiyam.', 'Offrir l’Iftar aux jeûneurs et aider les orphelins.'],
      en: ['Renew sincere intention for fasting and night prayer.', 'Complete the Quran and feed the fasting & orphans.'],
    },
  },
  {
    id: 'occ-qadr',
    category: 'season',
    hijriMonth: 9,
    hijriDay: 21,
    hijriDateLabel: { ar: '21–29 رمضان', fr: '21–29 Ramadan', en: '21st–29th Ramadan' },
    title: { ar: 'العشر الأواخر وليلة القدر', fr: 'Les 10 dernières nuits & Laylat al-Qadr', en: 'Last 10 Nights & Laylatul Qadr' },
    virtue: {
      ar: 'أعظم ليالي العام؛ فيها ليلة القدر خيرٌ من ألف شهر، من قامها إيماناً واحتساباً غفر له ما تقدم من ذنبه.',
      fr: 'Les nuits les plus bénies de l’année abritant Laylat al-Qadr, meilleure que mille mois.',
      en: 'The greatest nights of the year containing Laylatul Qadr—better than a thousand months.',
    },
    sunnahActions: {
      ar: ['إحياء الليل بالقيام والاعتكاف والدعاء: «اللهم إنك عفو تحب العفو فاعف عني».', 'إخراج الصدقات في كل ليلة من العشر.'],
      fr: ['Veiller en prière et répéter : « Allahumma innaka ‘Afuwwun... »', 'Donner l’aumône chaque nuit.'],
      en: ['Spend nights in Qiyam and recite: "O Allah, You are Pardoning and love to pardon, so pardon me."', 'Give charity every single night.'],
    },
  },
  {
    id: 'occ-eid-fitr',
    category: 'eid',
    hijriMonth: 10,
    hijriDay: 1,
    hijriDateLabel: { ar: '1 شوال', fr: '1er Chawwal', en: '1st Shawwal' },
    title: { ar: 'عيد الفطر المبارك وزكاة الفطر', fr: 'Aïd el-Fitr & Zakat al-Fitr', en: 'Eid al-Fitr & Zakat al-Fitr' },
    virtue: {
      ar: 'يوم فرح المؤمنين بتمام الصيام وطاعتهم لربهم، ويوم صلة الرحم والتوسعة على الأيتام والفقراء.',
      fr: 'Jour de joie pour l’accomplissement du jeûne, de visites familiales et de partage avec les orphelins.',
      en: 'Day of joy celebrating completed Ramadan worship, family ties, and generosity toward orphans.',
    },
    sunnahActions: {
      ar: ['إخراج زكاة الفطر قبل صلاة العيد.', 'الاغتسال ولبس أحسن الثياب وأكل تمرات وتراً قبل الخروج.', 'التكبير وصلة الأرحام ومعايدة الجيران.'],
      fr: ['Verser Zakat al-Fitr avant la prière de l’Aïd.', 'Manger un nombre impair de dattes, prononcer le Takbir et visiter ses proches.'],
      en: ['Pay Zakat al-Fitr before Eid prayer.', 'Eat odd number of dates, recite Takbir, and visit family.'],
    },
  },
  {
    id: 'occ-shawwal-6',
    category: 'fasting',
    hijriMonth: 10,
    hijriDay: 2,
    hijriDateLabel: { ar: 'شهر شوال', fr: 'Mois de Chawwal', en: 'Month of Shawwal' },
    title: { ar: 'صيام الست من شوال', fr: 'Les six jours de jeûne de Chawwal', en: 'Fasting Six Days of Shawwal' },
    virtue: {
      ar: '«من صام رمضان ثم أتبعه ستاً من شوال كان كصيام الدهر» — رواه مسلم.',
      fr: '« Celui qui jeûne Ramadan puis le fait suivre de six jours de Chawwal obtient la récompense d’une année entière » — Mouslim.',
      en: '"Whoever fasts Ramadan and follows it with six days of Shawwal, it is as if he fasted a lifetime" — Muslim.',
    },
    sunnahActions: {
      ar: ['قضاء ما فات من رمضان أولاً ثم صيام الست متتابعة أو متفرقة.'],
      fr: ['Rattraper d’abord les jours manqués puis jeûner 6 jours consécutifs ou séparés.'],
      en: ['Make up missed Ramadan days first, then fast 6 days consecutively or spaced out.'],
    },
  },
  {
    id: 'occ-dhulhijjah-10',
    category: 'season',
    hijriMonth: 12,
    hijriDay: 1,
    hijriDateLabel: { ar: '1–9 ذي الحجة', fr: '1–9 Dhoul-Hijja', en: '1st–9th Dhul Hijjah' },
    title: { ar: 'العشر المباركة من ذي الحجة', fr: 'Les dix jours bénis de Dhoul-Hijja', en: 'First Ten Days of Dhul Hijjah' },
    virtue: {
      ar: 'أفضل أيام الدنيا على الإطلاق؛ العمل الصالح فيها أحب إلى الله من سائر الأيام.',
      fr: 'Les meilleurs jours de l’année auprès d’Allah où chaque bonne action est décuplée.',
      en: 'The best days of the entire year—righteous deeds in them are most beloved to Allah.',
    },
    sunnahActions: {
      ar: ['الإكثار من التكبير والتحميد والتهليل.', 'صيام التسع الأوائل والصدقة والبر.'],
      fr: ['Multiplier Takbir, Tahlil et Tahmid.', 'Jeûner et multiplier les aumônes.'],
      en: ['Increase Takbir, Tahlil, and Tahmid.', 'Fast, recite Quran, and give charity.'],
    },
  },
  {
    id: 'occ-arafah',
    category: 'fasting',
    hijriMonth: 12,
    hijriDay: 9,
    hijriDateLabel: { ar: '9 ذي الحجة', fr: '9 Dhoul-Hijja', en: '9th Dhul Hijjah' },
    title: { ar: 'يوم عرفة المبارك', fr: 'Le Jour d’Arafah', en: 'The Day of Arafah' },
    virtue: {
      ar: 'يوم إكمال الدين وإتمام النعمة، وصيامه لغير الحاج يكفر سنتين: السنة الماضية والسنة القابلة.',
      fr: 'Le jeûne du jour d’Arafah (pour les non-pèlerins) expie l’année passée et l’année à venir.',
      en: 'Fasting the Day of Arafah (for non-pilgrims) expiates the sins of the previous year and the coming year.',
    },
    sunnahActions: {
      ar: ['صيام يوم عرفة والتفرغ للدعاء: «لا إله إلا الله وحده لا شريك له...».'],
      fr: ['Jeûner ce jour et multiplier l’invocation d’Arafah.'],
      en: ['Fast the day and devote yourself to Dua and Dhikr.'],
    },
  },
  {
    id: 'occ-eid-adha',
    category: 'eid',
    hijriMonth: 12,
    hijriDay: 10,
    hijriDateLabel: { ar: '10–13 ذي الحجة', fr: '10–13 Dhoul-Hijja', en: '10th–13th Dhul Hijjah' },
    title: { ar: 'عيد الأضحى المبارك وأيام التشريق', fr: 'Aïd el-Adha et jours de Tachriq', en: 'Eid al-Adha & Days of Tashriq' },
    virtue: {
      ar: 'يوم الحج الأكبر وأعظم أيام الله؛ فيه شكر الله بذبح الأضحية وإطعام الفقراء والأيتام وصلة الأهل.',
      fr: 'Le grand Aïd du sacrifice, du partage de la viande avec les nécessiteux et du Takbir.',
      en: 'The greatest day of Allah: honoring the sacrifice, feeding orphans and the needy, and celebrating with family.',
    },
    sunnahActions: {
      ar: ['صلاة العيد والإمساك حتى الأكل من الأضحية.', 'توزيع ثلث الأضحية على الفقراء والأيتام والمعوزين.', 'التكبير المقيد دبر الصلوات حتى عصر ثالث أيام التشريق.'],
      fr: ['Prière de l’Aïd, partage généreux avec les pauvres et orphelins.', 'Takbir après chaque prière pendant les jours de Tachriq.'],
      en: ['Attend Eid prayer, share sacrifice meat with orphans and needy families.', 'Recite Takbir after prayers through the 13th.'],
    },
  },
];

export const CHARITY_CAUSES: CharityCause[] = [
  {
    id: 'cause-orphan-kafala',
    title: {
      ar: 'كفالة يتيم مسلم ورعايته الشهرية',
      fr: 'Parrainage mensuel d’un orphelin',
      en: 'Monthly Muslim Orphan Sponsorship',
    },
    category: { ar: 'رعاية الأيتام', fr: 'Orphelins', en: 'Orphan Care' },
    description: {
      ar: 'تغطية الحاجات الأساسية من طعام وكسوة وتعليم ليتيم متعفف، لنيل رفقة النبي ﷺ في الجنة.',
      fr: 'Couvrir nourriture, vêtements et scolarité d’un enfant orphelin avec dignité.',
      en: 'Covering essential food, clothing, and schooling for a needy Muslim orphan.',
    },
    suggestedAmountDzd: 5000,
    impactUnit: { ar: 'كفالة شهرية ليتيم', fr: '1 mois de parrainage', en: '1 month sponsorship' },
  },
  {
    id: 'cause-food-basket',
    title: {
      ar: 'سلة غذائية لعائلة معوزة أو أرملة',
      fr: 'Panier alimentaire pour famille nécessiteuse',
      en: 'Food Basket for Needy Families & Widows',
    },
    category: { ar: 'إطعام الطعام', fr: 'Alimentation', en: 'Food Aid' },
    description: {
      ar: 'توفير المؤونة الغذائية الأساسية (دقيق، زيت، بقوليات، تمر، حليب) للأسر المحتاجة في تبسة والجزائر وسائر بلاد المسلمين.',
      fr: 'Fournir les denrées essentielles aux familles modestes et veuves à Tébessa et au-delà.',
      en: 'Providing staple food supplies to vulnerable households and widows in Tebessa and beyond.',
    },
    suggestedAmountDzd: 4000,
    impactUnit: { ar: 'قفة شهرية لعائلة', fr: '1 colis familial', en: '1 family food box' },
  },
  {
    id: 'cause-school-kit',
    title: {
      ar: 'محفظة ولباس مدرسي لأبناء الأيتام',
      fr: 'Cartable et fournitures pour enfants orphelins',
      en: 'School Kit & Uniform for Orphans',
    },
    category: { ar: 'تعليم الأيتام', fr: 'Éducation', en: 'Education' },
    description: {
      ar: 'إدخال السرور على قلب تلميذ يتيم وتجهيزه بالكتب والأدوات والملابس المدرسية.',
      fr: 'Offrir fournitures scolaires et vêtements neufs à un élève orphelin.',
      en: 'Equipping orphaned students with school bags, books, and clothing.',
    },
    suggestedAmountDzd: 3000,
    impactUnit: { ar: 'تجهيز تلميذ يتيم', fr: '1 élève équipé', en: '1 student equipped' },
  },
  {
    id: 'cause-eid-clothing',
    title: {
      ar: 'كسوة العيد وفرحة الأيتام',
      fr: 'Vêtements de l’Aïd pour les orphelins',
      en: 'Eid Clothing & Joy for Orphans',
    },
    category: { ar: 'كسوة وإحسان', fr: 'Vêtements', en: 'Clothing' },
    description: {
      ar: 'إهداء لباس جديد وحذاء للطفل اليتيم والمعوز في الأعياد وفصل الشتاء.',
      fr: 'Offrir des habits neufs de fête ou d’hiver aux enfants dans le besoin.',
      en: 'Providing fresh Eid or warm winter clothes for orphans and needy children.',
    },
    suggestedAmountDzd: 3500,
    impactUnit: { ar: 'كسوة طفل يتيم', fr: '1 tenue complète', en: '1 full outfit' },
  },
  {
    id: 'cause-medical',
    title: {
      ar: 'رعاية صحية ودواء للمعوزين وكبار السن',
      fr: 'Aide médicale et médicaments pour les nécessiteux',
      en: 'Medical Aid & Medicine for the Needy',
    },
    category: { ar: 'الدواء والعلاج', fr: 'Santé', en: 'Healthcare' },
    description: {
      ar: 'المساهمة في ثمن الوصفات الطبية والتحاليل والنظارات للمرضى الفقراء الذين لا يملكون تغطية.',
      fr: 'Financer médicaments, soins et examens pour les malades démunis.',
      en: 'Helping needy patients afford essential prescriptions, checkups, and care.',
    },
    suggestedAmountDzd: 2500,
    impactUnit: { ar: 'مساهمة علاجية', fr: '1 aide médicale', en: '1 medical support' },
  },
  {
    id: 'cause-water-sadaqah',
    title: {
      ar: 'سقيا الماء — صدقة جارية عن الوالدين',
      fr: 'Accès à l’eau potable — Sadaqa Jariya',
      en: 'Clean Water — Ongoing Charity (Sadaqah Jariyah)',
    },
    category: { ar: 'صدقة جارية', fr: 'Sadaqa Jariya', en: 'Sadaqah Jariyah' },
    description: {
      ar: 'أفضل الصدقة سقي الماء؛ بنية الصدقة الجارية عن الوالدين عبد الله وعبد الكريم وجميع موتى المسلمين.',
      fr: '« La meilleure aumône est d’offrir de l’eau », en Sadaqa Jariya pour les parents et les défunts.',
      en: '"The best charity is giving water," dedicated as Sadaqah Jariyah for parents and loved ones.',
    },
    suggestedAmountDzd: 2000,
    impactUnit: { ar: 'سهم سقيا ماء', fr: '1 part d’accès à l’eau', en: '1 water share' },
  },
];

export const CHARITY_HADITHS: { text: Record<Language, string>; source: Record<Language, string> }[] = [
  {
    text: {
      ar: '«أنا وكافل اليتيم في الجنة هكذا» وأشار بالسبابة والوسطى وفرّج بينهما.',
      fr: '« Moi et celui qui prend en charge l’orphelin serons au Paradis comme ceci », en joignant l’index et le majeur.',
      en: '"Myself and the caretaker of an orphan will be in Paradise like this," holding his index and middle fingers together.',
    },
    source: { ar: 'صحيح البخاري', fr: 'Sahih Al-Boukhari', en: 'Sahih al-Bukhari' },
  },
  {
    text: {
      ar: '«الساعي على الأرملة والمسكين كالمجاهد في سبيل الله، أو القائم الليل الصائم النهار».',
      fr: '« Celui qui vient en aide à la veuve et au pauvre est semblable à celui qui prie la nuit et jeûne le jour. »',
      en: '"The one who strives to help a widow or a needy person is like one who prays all night and fasts all day."',
    },
    source: { ar: 'متفق عليه', fr: 'Boukhari & Mouslim', en: 'Bukhari & Muslim' },
  },
  {
    text: {
      ar: '«ما نقصت صدقةٌ من مال، وما زاد الله عبداً بعفو إلا عزّاً».',
      fr: '« Jamais une aumône n’a diminué une richesse. »',
      en: '"Charity never decreases wealth."',
    },
    source: { ar: 'صحيح مسلم', fr: 'Sahih Mouslim', en: 'Sahih Muslim' },
  },
];
