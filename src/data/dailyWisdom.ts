import { DailyBenefit, IslamicFigure, IslamicHistoryEvent } from '../types';

export const ISLAMIC_HISTORY_EVENTS: IslamicHistoryEvent[] = [
  {
    id: 'hist-1',
    hijriLabel: { ar: '1 محرم', fr: '1er Mouharram', en: '1st Muharram' },
    eraTag: { ar: 'العهد النبوي والخلافة الراشدة', fr: 'Époque Prophétique', en: 'Prophetic Era' },
    title: {
      ar: 'بداية التقويم الهجري وهجرة المصطفى ﷺ',
      fr: 'Début de l’Hégire et du calendrier islamique',
      en: 'Beginning of the Hijri Calendar & Migration',
    },
    summary: {
      ar: 'انطلاق التاريخ الهجري الذي أرّخه الصحابة في عهد عمر بن الخطاب بهجرة النبي ﷺ من مكة إلى المدينة لبناء مجتمع الإسلام.',
      fr: 'Point de départ du calendrier hégirien institué sous Omar ibn Al-Khattab autour de l’émigration bénie vers Médine.',
      en: 'Foundational era of the Islamic calendar commemorating the Prophet’s ﷺ migration from Makkah to Madinah.',
    },
  },
  {
    id: 'hist-2',
    hijriLabel: { ar: '10 محرم', fr: '10 Mouharram', en: '10th Muharram' },
    eraTag: { ar: 'تاريخ الأنبياء', fr: 'Histoire des Prophètes', en: 'Prophetic History' },
    title: {
      ar: 'يوم عاشوراء — نجاة موسى عليه السلام',
      fr: 'Jour d’Achoura — Sauvetage de Moussa',
      en: 'Day of Ashura — Deliverance of Musa',
    },
    summary: {
      ar: 'نجّى الله فيه نبيه موسى وقومه من فرعون، فصامه النبي ﷺ شكراً لله وأوصى بصيامه مع يوم قبله أو بعده.',
      fr: 'Jour où Allah sauva Moussa et son peuple ; le Prophète ﷺ le jeûna en signe de gratitude.',
      en: 'The day Allah saved Musa and his people; the Prophet ﷺ fasted it in gratitude.',
    },
  },
  {
    id: 'hist-3',
    hijriLabel: { ar: '12 ربيع الأول', fr: '12 Rabi’ al-Awwal', en: '12th Rabi’ al-Awwal' },
    eraTag: { ar: 'السيرة النبوية', fr: 'Sira Prophétique', en: 'Prophetic Biography' },
    title: {
      ar: 'وصول النبي ﷺ إلى المدينة وبناء مسجد قباء',
      fr: 'Arrivée à Médine et fondation de Quba',
      en: 'Arrival in Madinah & Quba Mosque',
    },
    summary: {
      ar: 'تأسيس أول مسجد في الإسلام (مسجد قباء)، والمؤاخاة التاريخية بين المهاجرين والأنصار وكتابة وثيقة المدينة.',
      fr: 'Fondation de la première mosquée de l’Islam et pacte de fraternité entre Mouhajiroun et Ansar.',
      en: 'Establishment of Islam’s first mosque and the historic brotherhood between Muhajirun and Ansar.',
    },
  },
  {
    id: 'hist-4',
    hijriLabel: { ar: '27 رجب', fr: '27 Rajab', en: '27th Rajab' },
    eraTag: { ar: 'الأقصى المبارك', fr: 'Al-Quds', en: 'Al-Aqsa History' },
    title: {
      ar: 'تحرير بيت المقدس في عهد صلاح الدين الأيوبي',
      fr: 'Libération de Jérusalem par Saladin',
      en: 'Liberation of Al-Quds under Salahuddin',
    },
    summary: {
      ar: 'استعاد المسلمون المسجد الأقصى سنة 583 هـ بعد معركة حطين، مع معاملة إنسانية راقية ضربت المثل في الرحمة والوفاء.',
      fr: 'En 583 H, Al-Aqsa fut libérée avec une clémence et une justice exemplaires.',
      en: 'In 583 AH, Al-Aqsa was restored alongside an enduring example of chivalry and mercy.',
    },
  },
  {
    id: 'hist-5',
    hijriLabel: { ar: '15 شعبان', fr: '15 Chaabane', en: '15th Sha’ban' },
    eraTag: { ar: 'السنة الثانية للهجرة', fr: 'An 2 de l’Hégire', en: '2 AH' },
    title: {
      ar: 'تحويل القبلة إلى الكعبة المشرفة',
      fr: 'Changement de la Qibla vers La Mecque',
      en: 'Change of Qiblah toward the Ka’bah',
    },
    summary: {
      ar: 'استجابةً لرغبة النبي ﷺ: «فَوَلِّ وَجْهَكَ شَطْرَ الْمَسْجِدِ الْحَرَامِ»، فتوحّدت وجهة المسلمين في مشارق الأرض ومغاربها.',
      fr: 'Orientation des prières vers la Ka’bah en l’an 2 H, unifiant la direction spirituelle des musulmans.',
      en: 'Direction of prayer turned toward Masjid al-Haram in 2 AH, uniting Muslims toward Makkah.',
    },
  },
  {
    id: 'hist-6',
    hijriLabel: { ar: '4 شعبان 1349 هـ', fr: '4 Chaabane 1349 H', en: '4th Sha’ban 1349 AH' },
    eraTag: { ar: 'تاريخ الجزائر وتبسة', fr: 'Algérie & Tébessa', en: 'Algeria & Tebessa' },
    title: {
      ar: 'انبعاث جمعية العلماء المسلمين الجزائريين',
      fr: 'Rayonnement des Oulémas Algériens',
      en: 'Algerian Muslim Scholars Association Revival',
    },
    summary: {
      ar: 'في الجزائر (ومنها حواضر قسنطينة وتبسة)، قاد العلماء بقيادة ابن باديس والعربي التبسي حركة الإصلاح والتعليم وحفظ الهوية.',
      fr: 'En Algérie, Ben Badis et Larbi Tébessi ont guidé la renaissance éducative et religieuse.',
      en: 'In Algeria, Ben Badis and Larbi Tebessi led a historic educational and spiritual revival.',
    },
  },
  {
    id: 'hist-7',
    hijriLabel: { ar: '1 رمضان', fr: '1er Ramadan', en: '1st Ramadan' },
    eraTag: { ar: 'السنة الأولى والثانية', fr: 'Début du Ramadan', en: 'Early Islam' },
    title: {
      ar: 'بدء نزول الوحي وتشريع صيام رمضان (2 هـ)',
      fr: 'Révélation du Coran et jeûne du Ramadan',
      en: 'Revelation of the Quran & Fasting Prescribed',
    },
    summary: {
      ar: 'شهر أنزل فيه القرآن هدى للناس، وفي السنة الثانية للهجرة فُرض صيامه ليكون مدرسة للتقوى والتكافل.',
      fr: 'Mois sacré de la révélation du Saint Coran et de l’institution du jeûne obligatoire.',
      en: 'Sacred month of Quranic revelation and the prescription of fasting as a school of Taqwa.',
    },
  },
  {
    id: 'hist-8',
    hijriLabel: { ar: '17 رمضان', fr: '17 Ramadan', en: '17th Ramadan' },
    eraTag: { ar: 'السنة الثانية للهجرة', fr: 'An 2 de l’Hégire', en: '2 AH' },
    title: {
      ar: 'غزوة بدر الكبرى (يوم الفرقان)',
      fr: 'Bataille de Badr (Le Jour du Discernement)',
      en: 'Battle of Badr (Day of Criterion)',
    },
    summary: {
      ar: 'يوم أعزّ الله فيه الإسلام ونصر فيه عباده المؤمنين في السنة الثانية للهجرة، وأيّدهم بالملائكة والثبات.',
      fr: 'Victoire décisive des croyants en l’an 2 de l’Hégire, marquant le triomphe de la foi.',
      en: 'A pivotal milestone in 2 AH when Allah granted decisive victory to the believers.',
    },
  },
  {
    id: 'hist-9',
    hijriLabel: { ar: '20 رمضان', fr: '20 Ramadan', en: '20th Ramadan' },
    eraTag: { ar: 'السنة الثامنة للهجرة', fr: 'An 8 de l’Hégire', en: '8 AH' },
    title: {
      ar: 'فتح مكة المكرمة',
      fr: 'La Conquête pacifique de La Mecque',
      en: 'The Peaceful Opening of Makkah',
    },
    summary: {
      ar: 'دخل النبي ﷺ مكة مطأطئاً رأسه شاكراً لله، وطهّر الكعبة وعفا عن أهلها قائلاً: «اذهبوا فأنتم الطلقاء».',
      fr: 'Le Prophète ﷺ entra à La Mecque avec humilité et accorda une amnistie générale.',
      en: 'The Prophet ﷺ entered Makkah with humility, purified the Ka’bah, and granted general amnesty.',
    },
  },
  {
    id: 'hist-10',
    hijriLabel: { ar: '25 رمضان 658 هـ', fr: '25 Ramadan 658 H', en: '25th Ramadan 658 AH' },
    eraTag: { ar: 'التاريخ الإسلامي', fr: 'Histoire Islamique', en: 'Islamic History' },
    title: {
      ar: 'انتصار عين جالوت',
      fr: 'Victoire d’Aïn Djalout',
      en: 'Victory at Ain Jalut',
    },
    summary: {
      ar: 'وقفة تاريخية بقيادة سيف الدين قطز والظاهر بيبرس حفظ الله بها العالم الإسلامي وحضارته من الزوال.',
      fr: 'Victoire décisive qui protégea la civilisation islamique et ses foyers de savoir.',
      en: 'Historic turning point under Qutuz and Baybars that safeguarded Islamic civilization.',
    },
  },
  {
    id: 'hist-11',
    hijriLabel: { ar: '1 شوال', fr: '1er Chawwal', en: '1st Shawwal' },
    eraTag: { ar: 'الأعياد والشعائر', fr: 'Fêtes Islamiques', en: 'Islamic Festivals' },
    title: {
      ar: 'أول عيد فطر في الإسلام (2 هـ)',
      fr: 'Premier Aïd al-Fitr en Islam',
      en: 'First Eid al-Fitr in Islam',
    },
    summary: {
      ar: 'خرج النبي ﷺ بالمسلمين إلى المصلى بعد تمام صيام أول رمضان، مُرسياً سنة التكبير وزكاة الفطر وصلة الأرحام.',
      fr: 'Célébration de la joie après le jeûne, marquée par la Zakat al-Fitr et la fraternité.',
      en: 'Celebrating gratitude after fasting with Zakat al-Fitr, Takbir, and family ties.',
    },
  },
  {
    id: 'hist-12',
    hijriLabel: { ar: 'ذو القعدة 6 هـ', fr: 'Dhoul Qi’da 6 H', en: 'Dhul-Qi’dah 6 AH' },
    eraTag: { ar: 'السيرة النبوية', fr: 'Sira Prophétique', en: 'Prophetic Era' },
    title: {
      ar: 'صلح الحديبية (الفتح المبين)',
      fr: 'Traité de Houdaybiya',
      en: 'Treaty of Hudaybiyyah',
    },
    summary: {
      ar: 'أثمر الصلح أمناً وانتشاراً واسعاً لدعوة الإسلام في الجزيرة العربية وما حولها، وسماه القرآن «فتحاً مبيناً».',
      fr: 'Accord de paix sage qui ouvrit la voie à la diffusion sereine de l’Islam.',
      en: 'A wise peace accord that opened the door for peaceful outreach and rapid growth.',
    },
  },
  {
    id: 'hist-13',
    hijriLabel: { ar: '9 ذو الحجة', fr: '9 Dhoul Hijja', en: '9th Dhul-Hijjah' },
    eraTag: { ar: 'السنة العاشرة للهجرة', fr: 'An 10 de l’Hégire', en: '10 AH' },
    title: {
      ar: 'خطبة حجة الوداع في عرفة',
      fr: 'Sermon d’Adieu à Arafat',
      en: 'The Farewell Sermon at Arafah',
    },
    summary: {
      ar: 'رسّخ فيها النبي ﷺ مبادئ المساواة وحرمة الدماء والأموال والحقوق، ونزلت آية إتمام الدين وإكمال النعمة.',
      fr: 'Discours universel consacrant la dignité humaine, la justice et l’achèvement du message.',
      en: 'Historic address affirming human dignity, justice, and completion of the message.',
    },
  },
  {
    id: 'hist-14',
    hijriLabel: { ar: '1 رمضان 245 هـ', fr: '245 H', en: '245 AH' },
    eraTag: { ar: 'المغرب الإسلامي', fr: 'Maghreb Islamique', en: 'Islamic Maghreb' },
    title: {
      ar: 'تأسيس جامع وجامعة القرويين',
      fr: 'Fondation d’Al-Qarawiyyin',
      en: 'Founding of Al-Qarawiyyin',
    },
    summary: {
      ar: 'أسستها السيدة فاطمة الفهرية بمالها الحلال في المغرب الإسلامي، لتصبح أقدم جامعة مستمرة في العالم.',
      fr: 'Fondée par Fatima Al-Fihriya, devenue la plus ancienne université encore active au monde.',
      en: 'Founded by Fatima al-Fihri, becoming the oldest continually operating university in the world.',
    },
  },
  {
    id: 'hist-15',
    hijriLabel: { ar: '15 جمادى الأولى 13 هـ', fr: '15 Joumada I 13 H', en: '15th Jumada I 13 AH' },
    eraTag: { ar: 'الفتوحات', fr: 'Histoire Islamique', en: 'Early Caliphate' },
    title: {
      ar: 'معركة أجنادين وفتح الشام',
      fr: 'Bataille d’Ajnadayn',
      en: 'Battle of Ajnadayn',
    },
    summary: {
      ar: 'أظهر فيها الصحابة بقيادة خالد بن الوليد وأبي عبيدة بن الجراح التوكل والثبات والانضباط الإيماني.',
      fr: 'Témoignage de courage et d’organisation exemplaire des Compagnons au Levant.',
      en: 'A testament to discipline and faith led by Khalid ibn al-Walid and Abu Ubaydah.',
    },
  },
];

// --- رجال حول الرسول ﷺ (Companions) ---
export const SAHABAH_FIGURES: IslamicFigure[] = [
  {
    id: 'sah-1',
    category: 'companion',
    name: {
      ar: 'أبو بكر الصديق رضي الله عنه (٥١ ق.هـ – ١٣ هـ)',
      fr: 'Abou Bakr As-Siddiq (RA) (573 – 634)',
      en: 'Abu Bakr As-Siddiq (RA) (573 – 634 CE)',
    },
    era: {
      ar: 'صاحب الغار · أول الخلفاء الراشدين · الصديق',
      fr: 'Compagnon de la grotte · 1er Calife · As-Siddiq',
      en: 'Companion of the Cave · 1st Caliph · As-Siddiq',
    },
    bio: {
      ar: 'عبد الله بن أبي قحافة التيمي القرشي؛ وُلد بمكة عام الفيل بنحو عامين ونصف، ونشأ شريفاً عفيفاً لم يسجد لصنم قط ولم يشرب خمراً في الجاهلية، وكان تاجراً أميناً وعالماً بأنساب العرب. هو أول من أسلم من الرجال الأحرار دون تردد، فدعا على يديه خمسة من العشرة المبشرين بالجنة، وأنفق ماله لإعتاق بلال بن رباح وسبعة من المستضعفين. لازم النبي ﷺ في الشعب وفي غار ثور ليلة الهجرة، وشهد معه المشاهد كلها من بدر إلى تبوك، وأناب عنه النبي ﷺ في إمامة الصلاة والحج. ولما تُوفي رسول الله ﷺ ثبّت الأمة بخطبته الخالدة، وبُويع بالخلافة في السقيفة، فأنفذ جيش أسامة، وقاد حروب الردة، وجمع القرآن الكريم في صحف موحدة، ووجّه الجيوش لفتح العراق والشام، ثم استخلف عمر بن الخطاب ومات شهيداً بالحمّى في جمادى الآخرة سنة ١٣ هـ ودُفن بجانب النبي ﷺ.',
      fr: 'Abdallah ibn Abi Qouhafa : né à La Mecque peu après l’année de l’Éléphant, commerçant intègre qui ne se prosterna jamais devant une idole. Premier homme libre à embrasser l’Islam, il affranchit Bilal, accompagna le Prophète ﷺ dans la grotte de Thawr, le soutint dans toutes les batailles, stabilisa la Oumma après son décès, organisa la compilation du Coran et s’éteignit en 13 H à Médine.',
      en: 'Abdullah ibn Abi Quhafah of Quraysh, born in Makkah shortly after the Year of the Elephant, grew up upright, never worshipping idols. First free adult male to embrace Islam, he freed Bilal and persecuted believers, stood as sole companion in the Cave of Thawr, fought alongside the Prophet ﷺ, rallied the Ummah upon his passing, initiated Quran compilation, opened Iraq and Sham, and passed peacefully in Madinah in 13 AH.',
    },
    legacy: {
      ar: 'التصديق المطلق والسباق إلى الخيرات والثبات عند الشدائد وحفظ القرآن ووحدة الأمة.',
      fr: 'Véracité absolue, constance dans les épreuves et préservation de l’unité et du Coran.',
      en: 'Unwavering truthfulness, courage in crisis, and preservation of unity and the Quran.',
    },
    keyWorksOrDeed: {
      ar: 'رفقة الغار، إعتاق المستضعفين، حروب الردة، وجمع القرآن الكريم في عهده.',
      fr: 'Compagnon de la grotte, affranchissement de Bilal et compilation officielle du Coran.',
      en: 'Companion of the Cave, freeing Bilal, protecting the Caliphate, and compiling the Quran.',
    },
  },
  {
    id: 'sah-2',
    category: 'companion',
    name: {
      ar: 'عمر بن الخطاب رضي الله عنه (٤٠ ق.هـ – ٢٣ هـ)',
      fr: 'Omar ibn Al-Khattab (RA)',
      en: 'Umar ibn al-Khattab (RA)',
    },
    era: { ar: 'الفاروق · ثاني الخلفاء الراشدين', fr: 'Al-Farouq · 2e Calife', en: 'Al-Faruq · 2nd Caliph' },
    bio: {
      ar: 'وُلد بمكة ونشأ سفيراً لقريش، وأسلم في السنة السادسة للبعثة فأعزّ الله به الإسلام وأُعلن الجهر بالصلاة عند الكعبة. هاجر علناً وشهد المشاهد كلها، ثم تولّى الخلافة بعهد أبي بكر عشر سنوات ونصف، ففتح بلاد الشام ومصر والعراق وفارس، وأنشأ الدواوين وبيت المال والتقويم الهجري، واشتهر بتفقّد الرعية ليلاً، حتى استشهد في صلاة الفجر سنة ٢٣ هـ.',
      fr: 'Instaura le calendrier hégirien et la justice sociale, veillant personnellement sur les nécessiteux.',
      en: 'Established the Hijri calendar and civic justice, famously patrolling at night to care for the poor.',
    },
    legacy: {
      ar: 'العدل والهيبة مع التواضع والخشية من الله.',
      fr: 'Justice impartiale alliée à l’humilité devant Allah.',
      en: 'Impartial justice paired with deep humility before Allah.',
    },
    keyWorksOrDeed: {
      ar: 'العهدة العمرية في بيت المقدس وإنشاء بيت المال.',
      fr: 'Charte d’Omar à Jérusalem et trésor public.',
      en: 'Assurance of safety in Jerusalem and public treasury.',
    },
  },
  {
    id: 'sah-3',
    category: 'companion',
    name: {
      ar: 'عثمان بن عفان رضي الله عنه (٤٧ ق.هـ – ٣٥ هـ)',
      fr: 'Othman ibn Affan (RA)',
      en: 'Uthman ibn Affan (RA)',
    },
    era: { ar: 'ذو النورين · ثالث الخلفاء الراشدين', fr: 'Dhou-l-Nourayn · 3e Calife', en: 'Dhul-Nurayn · 3rd Caliph' },
    bio: {
      ar: 'تزوج ابنتي النبي ﷺ رقية وأم كلثوم، وهاجر الهجرتين إلى الحبشة والمدينة، وجهّز جيش العسرة بألف دينار وبعير، واشترى بئر رومة للمسلمين، وجمع الأمة في خلافته على مصحف إمام واحد لا يزال يُقرأ به اليوم، وصبر صابراً محتسباً حتى استشهد صائماً يتلو القرآن سنة ٣٥ هـ.',
      fr: 'Épousa deux filles du Prophète ﷺ, finança le puits de Rouma et unifia la copie du Saint Coran.',
      en: 'Married two daughters of the Prophet ﷺ, funded public water wells, and standardized the Uthmani Mushaf.',
    },
    legacy: {
      ar: 'الحياء العظيم والجود بالمال وخدمة كتاب الله.',
      fr: 'Pudeur noble, générosité et service du Coran.',
      en: 'Profound modesty, generosity, and service to the Quran.',
    },
    keyWorksOrDeed: {
      ar: 'توحيد المصاحف وتوسعة المسجد النبوي.',
      fr: 'Standardisation du Moushaf et agrandissement de la mosquée de Médine.',
      en: 'Standardized Quranic codices and expanded Masjid an-Nabawi.',
    },
  },
  {
    id: 'sah-4',
    category: 'companion',
    name: {
      ar: 'علي بن أبي طالب رضي الله عنه (٢٣ ق.هـ – ٤٠ هـ)',
      fr: 'Ali ibn Abi Talib (RA)',
      en: 'Ali ibn Abi Talib (RA)',
    },
    era: { ar: 'رابع الخلفاء الراشدين · باب العلم', fr: '4e Calife · Porte du Savoir', en: '4th Caliph · Gate of Wisdom' },
    bio: {
      ar: 'ابن عم النبي ﷺ تربى في حجره منذ الصغر وأسلم أول الفتيان، ونام في فراشه ليلة الهجرة ليؤدي الأمانات، وتزوج سيدة نساء العالمين فاطمة الزهراء، وحمل الراية في بدر وخيبر، وبُويع بالخلافة سنة ٣٥ هـ فاشتهر بالعلم والقضاء والفصاحة والزهد حتى استشهد سنة ٤٠ هـ.',
      fr: 'Cousin et gendre du Prophète ﷺ, célèbre pour son courage, son éloquence et sa sagesse juridique.',
      en: 'Cousin and son-in-law of the Prophet ﷺ, renowned for courage, eloquence, and judicial insight.',
    },
    legacy: {
      ar: 'الزهد في الدنيا والجمع بين الشجاعة والعلم.',
      fr: 'Détachement du monde et alliance du courage et du savoir.',
      en: 'Detachment from worldly vanity and harmony of bravery and wisdom.',
    },
    keyWorksOrDeed: {
      ar: 'الفداء ليلة الهجرة وراية خيبر.',
      fr: 'Courage lors de l’Hégire et de Khaybar.',
      en: 'Loyalty on the night of Hijrah and leadership at Khaybar.',
    },
  },
  {
    id: 'sah-5',
    category: 'companion',
    name: {
      ar: 'خالد بن الوليد رضي الله عنه',
      fr: 'Khalid ibn Al-Walid (RA)',
      en: 'Khalid ibn al-Walid (RA)',
    },
    era: { ar: 'سيف الله المسلول', fr: 'L’Épée dégainée d’Allah', en: 'Sword of Allah' },
    bio: {
      ar: 'قائد عسكري فذّ لم يُهزم في معركة قط، أنقذ جيش المسلمين في مؤتة وقاد فتوحات العراق والشام بعبقرية وتوكل على الله.',
      fr: 'Stratège brillant qui ne perdit aucune bataille et mena avec succès la défense à Mou’ta et au Levant.',
      en: 'Unmatched strategist undefeated in battle who safeguarded the Muslim army at Mu’tah and led campaigns in the Levant.',
    },
    legacy: {
      ar: 'الشجاعة الفذة والامتثال لأمر القيادة بغير تردد.',
      fr: 'Bravoure et obéissance disciplinée pour l’unité.',
      en: 'Fearless courage paired with selfless obedience for unity.',
    },
  },
  {
    id: 'sah-6',
    category: 'companion',
    name: {
      ar: 'بلال بن رباح رضي الله عنه',
      fr: 'Bilal ibn Rabah (RA)',
      en: 'Bilal ibn Rabah (RA)',
    },
    era: { ar: 'مؤذن الرسول ﷺ', fr: 'Premier Muezzin de l’Islam', en: 'First Mu’adhdhin of Islam' },
    bio: {
      ar: 'صبر تحت حرارة الصحراء وصخرة أمية بن خلف وهو يردد «أحدٌ أحد»، ثم اختاره النبي ﷺ ليكون أول من يرفع الأذان في الإسلام.',
      fr: 'Endura la torture en proclamant l’Unicité d’Allah avant de devenir le premier muezzin de l’Islam.',
      en: 'Endured persecution repeating "Ahad, Ahad", later honored as Islam’s first caller to prayer.',
    },
    legacy: {
      ar: 'لا فضل لعربي على عجمي إلا بالتقوى والثبات.',
      fr: 'L’égalité humaine et la fermeté dans la foi.',
      en: 'Human equality in Islam and steadfastness under trial.',
    },
  },
  {
    id: 'sah-7',
    category: 'companion',
    name: {
      ar: 'مصعب بن عمير رضي الله عنه',
      fr: 'Mous’ab ibn Oumayr (RA)',
      en: 'Mus’ab ibn Umayr (RA)',
    },
    era: { ar: 'أول سفير في الإسلام', fr: 'Premier Ambassadeur de l’Islam', en: 'First Ambassador of Islam' },
    bio: {
      ar: 'ترك نعيم مكة وبعثه النبي ﷺ إلى المدينة ليعلم الأنصار القرآن، فدخلت يثرب في الإسلام على يديه بحكمته ولطفه.',
      fr: 'Quitta le luxe mecquois pour enseigner le Coran à Médine avec sagesse et douceur.',
      en: 'Left Makkah’s luxury to teach the Quran in Madinah, winning hearts with wisdom and gentle character.',
    },
    legacy: {
      ar: 'الدعوة بالحكمة والقدوة الحسنة والإخلاص.',
      fr: 'Transmission de la foi par la sagesse et le bel exemple.',
      en: 'Da’wah through wisdom, sincerity, and personal example.',
    },
  },
  {
    id: 'sah-8',
    category: 'companion',
    name: {
      ar: 'سلمان الفارسي رضي الله عنه',
      fr: 'Salman Al-Farisi (RA)',
      en: 'Salman al-Farisi (RA)',
    },
    era: { ar: 'الباحث عن الحقيقة', fr: 'Le Quêteur de Vérité', en: 'Seeker of Truth' },
    bio: {
      ar: 'رحل من بلاد فارس باحثاً عن الدين الحق حتى لقي النبي ﷺ بالمدينة، وأشار بحفر الخندق فحفظ الله به المدينة.',
      fr: 'Voyagea depuis la Perse en quête de vérité et proposa la stratégie du fossé (Khandaq) pour protéger Médine.',
      en: 'Journeyed from Persia seeking truth and proposed the Trench strategy that protected Madinah.',
    },
    legacy: {
      ar: 'البحث الدؤوب عن الحق والاستفادة من الحكمة أينما وُجدت.',
      fr: 'Quête sincère de la vérité et ouverture à la sagesse.',
      en: 'Relentless pursuit of truth and embracing sound counsel.',
    },
  },
  {
    id: 'sah-9',
    category: 'companion',
    name: {
      ar: 'أبو عبيدة بن الجراح رضي الله عنه',
      fr: 'Abou Oubayda ibn Al-Jarrah (RA)',
      en: 'Abu Ubaydah ibn al-Jarrah (RA)',
    },
    era: { ar: 'أمين هذه الأمة', fr: 'L’Homme de confiance de la Oumma', en: 'Trustworthy One of the Ummah' },
    bio: {
      ar: 'قال عنه النبي ﷺ: «لكل أمة أمين وأمين هذه الأمة أبو عبيدة بن الجراح»، قاد الجيوش في الشام بتواضع وزهد مدهش.',
      fr: 'Qualifié par le Prophète ﷺ d’homme le plus digne de confiance, il dirigea avec sobriété et droiture.',
      en: 'Called the trustworthy custodian of the Ummah by the Prophet ﷺ, leading with integrity and simplicity.',
    },
    legacy: {
      ar: 'الأمانة والتواضع في أعلى مناصب القيادة.',
      fr: 'Intégrité et simplicité au sommet des responsabilités.',
      en: 'Trustworthiness and humility in leadership.',
    },
  },
  {
    id: 'sah-10',
    category: 'companion',
    name: {
      ar: 'عبد الرحمن بن عوف رضي الله عنه',
      fr: 'Abderrahman ibn Awf (RA)',
      en: 'Abd al-Rahman ibn Awf (RA)',
    },
    era: { ar: 'أحد العشرة المبشرين بالجنة', fr: 'Modèle de générosité bénie', en: 'Paragon of Blessed Wealth' },
    bio: {
      ar: 'وصل المدينة فقيراً فقال للأنصاري «دلّني على السوق»، فبارك الله في تجارته الحلال وأنفق قوافل كاملة في سبيل الله.',
      fr: 'Commença sans rien à Médine par le commerce honnête et finança des caravanes entières pour les nécessiteux.',
      en: 'Started anew in Madinah via honest trade and spent entire caravans in charity for Allah’s sake.',
    },
    legacy: {
      ar: 'الاعتماد على النفس في الكسب الحلال والإنفاق في الخير.',
      fr: 'Travail honnête et charité généreuse.',
      en: 'Self-reliance in lawful earning and selfless charity.',
    },
  },
  {
    id: 'sah-11',
    category: 'companion',
    name: {
      ar: 'طلحة بن عبيد الله رضي الله عنه',
      fr: 'Talha ibn Oubaydillah (RA)',
      en: 'Talhah ibn Ubaydillah (RA)',
    },
    era: { ar: 'طلحة الخير · أحد العشرة المبشرين بالجنة', fr: 'Talha le Généreux · Dix Promis', en: 'Talhah the Generous · Ten Promised' },
    bio: {
      ar: 'فدى رسول الله ﷺ يوم أحد بيده حتى شُلّت إصبعه، ولقّبه النبي ﷺ بطلحة الخير وطلحة الفياض لكثرة صدقته وعطائه.',
      fr: 'Protégea le Prophète ﷺ à Ouhoud de son corps et mérita le surnom de Talha le Généreux.',
      en: 'Shielded the Prophet ﷺ at Uhud with his own body and earned the title Talhah the Generous.',
    },
    legacy: {
      ar: 'الفداء الصادق والبذل الكريم للفقراء والأرامل.',
      fr: 'Dévouement héroïque et générosité sans limites.',
      en: 'Selfless bravery and boundless generosity toward the needy.',
    },
    keyWorksOrDeed: {
      ar: 'حماية النبي ﷺ في غزوة أحد وسداد ديون الغارمين.',
      fr: 'Défense du Prophète ﷺ à Ouhoud.',
      en: 'Defended the Prophet ﷺ at Uhud and paid off others’ debts.',
    },
  },
  {
    id: 'sah-12',
    category: 'companion',
    name: {
      ar: 'الزبير بن العوام رضي الله عنه',
      fr: 'Az-Zoubayr ibn Al-Awwam (RA)',
      en: 'Al-Zubayr ibn al-Awwam (RA)',
    },
    era: { ar: 'حواريّ رسول الله ﷺ · أحد العشرة', fr: 'Disciple du Prophète ﷺ · Dix Promis', en: 'Disciple of the Prophet ﷺ · Ten Promised' },
    bio: {
      ar: 'ابن عمة النبي ﷺ وأول من سلّ سيفاً في سبيل الله، قال عنه النبي ﷺ: «إن لكل نبي حوارياً وحواريّ الزبير».',
      fr: 'Cousin du Prophète ﷺ et son disciple dévoué, premier à dégainer l’épée pour la défense de l’Islam.',
      en: 'Cousin and devoted disciple of the Prophet ﷺ, first to draw his sword in defense of the faith.',
    },
    legacy: {
      ar: 'الإقدام والشجاعة والأمانة في حفظ أموال الناس.',
      fr: 'Bravoure chevaleresque et loyauté exemplaire.',
      en: 'Chivalrous courage paired with scrupulous financial trustworthiness.',
    },
  },
  {
    id: 'sah-13',
    category: 'companion',
    name: {
      ar: 'سعد بن أبي وقاص رضي الله عنه',
      fr: 'Sa’d ibn Abi Waqqas (RA)',
      en: 'Sa’d ibn Abi Waqqas (RA)',
    },
    era: { ar: 'مجاب الدعوة · قائد القادسية · أحد العشرة', fr: 'Prière exaucée · Vainqueur d’Al-Qadisiyyah', en: 'Answered Dua · Commander at Qadisiyyah' },
    bio: {
      ar: 'أول من رمى بسهم في سبيل الله، وفداه النبي ﷺ بأبويه يوم أحد، ودعا له أن يُستجاب دعاؤه وقاد فتح القادسية.',
      fr: 'Premier archer de l’Islam, béni par l’invocation du Prophète ﷺ et commandant victorieux à Al-Qadisiyyah.',
      en: 'First to shoot an arrow in Islam, blessed with answered prayers, and victorious commander at Qadisiyyah.',
    },
    legacy: {
      ar: 'طيب المطعم أساس استجابة الدعاء والثبات مع الوالدين.',
      fr: 'Pureté de la subsistance et piété filiale sincère.',
      en: 'Pure lawful livelihood as the secret of answered supplications.',
    },
  },
  {
    id: 'sah-14',
    category: 'companion',
    name: {
      ar: 'سعيد بن زيد رضي الله عنه',
      fr: 'Sa’id ibn Zayd (RA)',
      en: 'Sa’id ibn Zayd (RA)',
    },
    era: { ar: 'أحد العشرة المبشرين بالجنة', fr: 'Parmi les Dix Promis au Paradis', en: 'One of the Ten Promised Paradise' },
    bio: {
      ar: 'من السابقين الأولين إلى الإسلام وزوج أخت عمر بن الخطاب، شهد المشاهد كلها إلا بدراً لإرساله في مهمة مع طلحة.',
      fr: 'Parmi les tout premiers musulmans, modèle de piété discrète et de probité.',
      en: 'Among the earliest converts to Islam, renowned for quiet devotion and moral integrity.',
    },
    legacy: {
      ar: 'الصدق والعفاف والبُعد عن الظلم والتكبر.',
      fr: 'Droiture silencieuse et éloignement de toute injustice.',
      en: 'Quiet righteousness and steadfast refusal of any injustice.',
    },
  },
  {
    id: 'sah-15',
    category: 'companion',
    name: {
      ar: 'حمزة بن عبد المطلب رضي الله عنه',
      fr: 'Hamza ibn Abd al-Muttalib (RA)',
      en: 'Hamzah ibn Abd al-Muttalib (RA)',
    },
    era: { ar: 'أسد الله وأسد رسوله · سيد الشهداء', fr: 'Lion d’Allah · Maître des Martyrs', en: 'Lion of Allah · Chief of Martyrs' },
    bio: {
      ar: 'عم النبي ﷺ وأخوه من الرضاعة، نصره في شدة مكة وأبلى بلاءً عظيماً يوم بدر واستشهد في غزوة أحد فلقب بسيد الشهداء.',
      fr: 'Oncle du Prophète ﷺ qui protégea l’Islam naissant à La Mecque et tomba en martyr à Ouhoud.',
      en: 'Beloved uncle of the Prophet ﷺ who championed Islam in Makkah and was honored as Chief of Martyrs at Uhud.',
    },
    legacy: {
      ar: 'الوقوف بجانب الحق ونصرة المظلوم بلا خوف.',
      fr: 'Courage indomptable pour défendre la vérité et les opprimés.',
      en: 'Fearless defense of truth and the vulnerable.',
    },
  },
  {
    id: 'sah-16',
    category: 'companion',
    name: {
      ar: 'جعفر بن أبي طالب رضي الله عنه',
      fr: 'Ja’far ibn Abi Talib (RA)',
      en: 'Ja’far ibn Abi Talib (RA)',
    },
    era: { ar: 'جعفر الطيار · أبو المساكين', fr: 'Ja’far aux Deux Ailes · Père des Pauvres', en: 'Ja’far at-Tayyar · Father of the Poor' },
    bio: {
      ar: 'خطب أمام النجاشي بالحبشة فعرّف بالإسلام بأبلغ بيان، ولقّبه أبو هريرة بأبي المساكين لحبه الفقراء، واستشهد رافعاً الراية في مؤتة.',
      fr: 'Porte-parole éloquent en Abyssinie, aimé des pauvres et porte-étendard héroïque à Mou’ta.',
      en: 'Eloquent ambassador in Abyssinia, devoted friend of the poor, and heroic standard-bearer at Mu’tah.',
    },
    legacy: {
      ar: 'الحكمة في الحوار وإكرام الضعفاء والوفاء في البذل.',
      fr: 'Éloquence sage et tendresse profonde envers les démunis.',
      en: 'Wise diplomacy and deep tenderness toward the poor.',
    },
  },
  {
    id: 'sah-17',
    category: 'companion',
    name: {
      ar: 'زيد بن حارثة رضي الله عنه',
      fr: 'Zayd ibn Harithah (RA)',
      en: 'Zayd ibn Harithah (RA)',
    },
    era: { ar: 'حِبّ رسول الله ﷺ · الصحابي المذكور في القرآن', fr: 'Le Bien-aimé du Prophète ﷺ', en: 'Beloved of the Prophet ﷺ' },
    bio: {
      ar: 'اختار البقاء في صحبة النبي ﷺ على أهله وعشيرته حباً وإيماناً، وهو الصحابي الوحيد الذي ذُكر اسمه صريحاً في القرآن الكريم، واستشهد قائداً بمؤتة.',
      fr: 'Choisit le Prophète ﷺ par pur amour spirituel et reste le seul Compagnon cité par son prénom dans le Coran.',
      en: 'Chose the Prophet’s companionship out of pure love and is the only Companion named explicitly in the Quran.',
    },
    legacy: {
      ar: 'محبة الله ورسوله مقدمة على كل نسب ومكانة.',
      fr: 'L’amour d’Allah et de Son Messager au-dessus de tout.',
      en: 'Placing love of Allah and His Messenger above every tie.',
    },
  },
  {
    id: 'sah-18',
    category: 'companion',
    name: {
      ar: 'عبد الله بن مسعود رضي الله عنه',
      fr: 'Abdullah ibn Mas’oud (RA)',
      en: 'Abdullah ibn Mas’ud (RA)',
    },
    era: { ar: 'فقيه الصحابة وصاحب النعلين والسواك', fr: 'Grand Juriste & Récitateur du Coran', en: 'Master Jurist & Reciter of the Quran' },
    bio: {
      ar: 'أول من جهر بالقرآن الكريم بمكة بعد النبي ﷺ، ولازم خدمة النبي ﷺ وتعلّم منه سبعين سورة مباشرة، وبنى مدرسة التفسير والفقه بالكوفة.',
      fr: 'Premier à réciter le Coran publiquement à La Mecque, il fonda une école majeure de jurisprudence à Koufa.',
      en: 'First to proclaim the Quran publicly in Makkah and founder of a major school of Fiqh and Tafsir in Kufa.',
    },
    legacy: {
      ar: 'التواضع مع غزارة العلم وتعظيم كتاب الله.',
      fr: 'Humilité alliée à une profonde maîtrise du Coran.',
      en: 'Humble service combined with deep mastery of the Quran.',
    },
  },
  {
    id: 'sah-19',
    category: 'companion',
    name: {
      ar: 'معاذ بن جبل رضي الله عنه',
      fr: 'Mou’adh ibn Jabal (RA)',
      en: 'Mu’adh ibn Jabal (RA)',
    },
    era: { ar: 'أعلم الأمة بالحلال والحرام', fr: 'Le plus savant en licite et illicite', en: 'Most Knowledgeable in Halal & Haram' },
    bio: {
      ar: 'أخذ النبي ﷺ بيده وقال: «يا معاذ والله إني لأحبك»، وعلّمه ألا يدع دبر كل صلاة: «اللهم أعني على ذكرك وشكرك وحسن عبادتك»، وأرسله قاضياً لليمن.',
      fr: 'Envoyé comme enseignant et juge au Yémen, le Prophète ﷺ lui confia une invocation précieuse après chaque prière.',
      en: 'Sent as judge and teacher to Yemen after receiving the Prophet’s ﷺ beloved Dua for after every prayer.',
    },
    legacy: {
      ar: 'العلم النافع المقرون بالرفق في الدعوة والتعليم.',
      fr: 'Transmettre la science avec pédagogie et bienveillance.',
      en: 'Spreading beneficial knowledge with gentleness and wisdom.',
    },
  },
  {
    id: 'sah-20',
    category: 'companion',
    name: {
      ar: 'أبو هريرة الدوسي رضي الله عنه',
      fr: 'Abou Hourayra (RA)',
      en: 'Abu Hurayrah (RA)',
    },
    era: { ar: 'أحفظ الأمة للحديث النبوي', fr: 'Le plus grand transmetteur de Hadiths', en: 'Foremost Narrator of Hadith' },
    bio: {
      ar: 'تفرغ من أهل الصفة لحفظ أحاديث النبي ﷺ، ودعا له النبي ﷺ بالحفظ فلم ينس حديثاً سمعه بعدها، فحفظ للأمة أكثر من خمسة آلاف حديث، وكان شديد البر بأمه.',
      fr: 'Dévoua sa vie à mémoriser les paroles prophétiques et resta célèbre pour son amour envers sa mère.',
      en: 'Dedicated himself to memorizing Prophetic teachings, preserving over 5,000 Hadiths while caring deeply for his mother.',
    },
    legacy: {
      ar: 'الصبر على طلب العلم وبر الوالدين وقيام الليل.',
      fr: 'Persévérance dans le savoir, piété filiale et prière nocturne.',
      en: 'Devotion to sacred knowledge, filial piety, and night prayer.',
    },
  },
  {
    id: 'sah-21',
    category: 'companion',
    name: {
      ar: 'عبد الله بن عباس رضي الله عنهما',
      fr: 'Abdullah ibn Abbas (RA)',
      en: 'Abdullah ibn Abbas (RA)',
    },
    era: { ar: 'حبر الأمة وترجمان القرآن', fr: 'L’Exégète par excellence du Coran', en: 'Interpreter of the Quran' },
    bio: {
      ar: 'ابن عم النبي ﷺ، ضمّه النبي ﷺ وقال: «اللهم فقّهه في الدين وعلّمه التأويل»، فصار مرجع الصحابة في تفسير القرآن الكريم وهو في مقتبل شبابه.',
      fr: 'Béni par le Prophète ﷺ pour comprendre les subtilités du Coran dès son jeune âge.',
      en: 'Blessed by the Prophet’s ﷺ Dua for deep understanding of religion and Quranic interpretation.',
    },
    legacy: {
      ar: 'تواضع طالب العلم وشغف الشباب بفهم الوحي.',
      fr: 'Ardeur de la jeunesse dans la quête de compréhension coranique.',
      en: 'Youthful curiosity and humility in seeking Quranic wisdom.',
    },
  },
  {
    id: 'sah-22',
    category: 'companion',
    name: {
      ar: 'عبد الله بن عمر رضي الله عنهما',
      fr: 'Abdullah ibn Omar (RA)',
      en: 'Abdullah ibn Umar (RA)',
    },
    era: { ar: 'المقتدي بأثر النبي ﷺ', fr: 'Le fidèle suiveur de la Sunnah', en: 'Devoted Follower of the Sunnah' },
    bio: {
      ar: 'تميّز بشغفه العجيب باتباع سنة النبي ﷺ في صلاته وسفره وأخلاقه، وكان يتحرى المواضع التي صلى فيها النبي ﷺ ويعتق الرقاب ويتصدق بأحب أمواله.',
      fr: 'Célèbre pour son attachement minutieux à chaque détail de la Sunnah prophétique et sa grande générosité.',
      en: 'Celebrated for faithfully following every detail of the Prophet’s ﷺ Sunnah and freeing enslaved people for Allah’s sake.',
    },
    legacy: {
      ar: 'اتقاء الشبهات واتباع الهدي النبوي بمحبة.',
      fr: 'Scrupule religieux et amour fidèle de la Sunnah.',
      en: 'Scrupulous piety and loving devotion to Prophetic practice.',
    },
  },
  {
    id: 'sah-23',
    category: 'companion',
    name: {
      ar: 'أبو ذر الغفاري رضي الله عنه',
      fr: 'Abou Dharr Al-Ghifari (RA)',
      en: 'Abu Dharr al-Ghifari (RA)',
    },
    era: { ar: 'الزاهد الصادق اللهجة', fr: 'L’Ascète à la parole véridique', en: 'Truthful & Ascetic Companion' },
    bio: {
      ar: 'أعلن إسلامه في مكة متحدياً الخوف، وقال فيه النبي ﷺ: «ما أظلت الخضراء ولا أقلت الغبراء من ذي لهجة أصدق من أبي ذر»، وعاش زاهداً مناصراً للفقراء.',
      fr: 'Proclama sa foi sans crainte à La Mecque et vécut dans un détachement complet des biens matériels.',
      en: 'Proclaimed his faith fearlessly in Makkah and lived simply, praised by the Prophet ﷺ for his truthfulness.',
    },
    legacy: {
      ar: 'الصدق في القول والزهد ومؤازرة المستضعفين.',
      fr: 'Franchise sincère, sobriété et soutien aux modestes.',
      en: 'Unwavering honesty, simplicity, and solidarity with the poor.',
    },
  },
  {
    id: 'sah-24',
    category: 'companion',
    name: {
      ar: 'سعد بن معاذ رضي الله عنه',
      fr: 'Sa’d ibn Mou’adh (RA)',
      en: 'Sa’d ibn Mu’adh (RA)',
    },
    era: { ar: 'سيد الأوس · الذي اهتز لموته عرش الرحمن', fr: 'Chef des Aws · Trône ému à sa mort', en: 'Chief of Aws' },
    bio: {
      ar: 'أسلم على يد مصعب بن عمير فأسلمت عشيرته كلها في يوم واحد، ونصر النبي ﷺ يوم بدر والخندق بقولته الحاسمة، فاهتز لموته عرش الرحمن.',
      fr: 'Son acceptation de l’Islam ouvrit tout Médine à la foi ; modèle de loyauté indéfectible envers le Prophète ﷺ.',
      en: 'His conversion opened Madinah to Islam; known for wholehearted loyalty at Badr and the Trench.',
    },
    legacy: {
      ar: 'القيادة الصادقة التي توظف نفوذها لنصرة الدين.',
      fr: 'Mettre toute son influence au service du bien commun.',
      en: 'Using leadership and influence wholly in service of truth.',
    },
  },
  {
    id: 'sah-25',
    category: 'companion',
    name: {
      ar: 'حذيفة بن اليمان وأبو أيوب الأنصاري رضي الله عنهما',
      fr: 'Houdhayfa ibn Al-Yaman & Abou Ayyub Al-Ansari (RA)',
      en: 'Hudhayfah ibn al-Yaman & Abu Ayyub al-Ansari (RA)',
    },
    era: { ar: 'صاحب السر · ومضيف النبي ﷺ بالمدينة', fr: 'Confident du Prophète ﷺ & Hôte de Médine', en: 'Keeper of Counsel & Host in Madinah' },
    bio: {
      ar: 'حفظ حذيفة سرّ النبي ﷺ وعلِم الفتن ليتقيها، فيما تشرّف أبو أيوب الأنصاري باستضافة النبي ﷺ في بيته عند قدومه للمدينة وواصل الجهاد حتى شيبته.',
      fr: 'Houdhayfa préserva fidèlement les secrets prophétiques tandis qu’Abou Ayyub accueillit le Prophète ﷺ dans son foyer à Médine.',
      en: 'Hudhayfah guarded confidential Prophetic counsel while Abu Ayyub hosted the Prophet ﷺ upon his arrival in Madinah.',
    },
    legacy: {
      ar: 'حفظ الأسرار وإكرام الضيف وحمل همّ الأمة مدى الحياة.',
      fr: 'Discrétion loyale et hospitalité généreuse.',
      en: 'Keeping trusts sacred, generous hospitality, and lifelong devotion.',
    },
  },
];

// --- سير وتراجم (Scholars, Imams, Jurists & Leaders) ---
export const SIYAR_SCHOLARS: IslamicFigure[] = [
  {
    id: 'siyar-1',
    category: 'scholar',
    name: {
      ar: 'الإمام مالك بن أنس رحمه الله',
      fr: 'Imam Malik ibn Anas',
      en: 'Imam Malik ibn Anas',
    },
    era: { ar: '93 – 179 هـ · إمام دار الهجرة', fr: '93 – 179 H · Imam de Médine', en: '93 – 179 AH · Imam of Madinah' },
    bio: {
      ar: 'إمام أهل المدينة ومؤسس المذهب المالكي السائد في الجزائر والمغرب الإسلامي، وصاحب كتاب «الموطأ» الذي لم يُصنّف مثله في دقته.',
      fr: 'Fondateur de l’école malékite pratiquée au Maghreb et en Algérie, auteur du célèbre Al-Mouwatta.',
      en: 'Founder of the Maliki school practiced across Algeria and the Maghreb, and author of Al-Muwatta.',
    },
    legacy: {
      ar: 'تعظيم حديث رسول الله ﷺ والتمهل قبل الفتوى.',
      fr: 'Révérence envers le Hadith et prudence dans les avis juridiques.',
      en: 'Deep reverence for Prophetic Hadith and careful scholarship.',
    },
    keyWorksOrDeed: {
      ar: 'كتاب «الموطأ».',
      fr: 'L’ouvrage « Al-Mouwatta ».',
      en: 'Al-Muwatta.',
    },
  },
  {
    id: 'siyar-2',
    category: 'scholar',
    name: {
      ar: 'الإمام نافع المدني رحمه الله',
      fr: 'Imam Nafi’ al-Madani',
      en: 'Imam Nafi’ al-Madani',
    },
    era: { ar: '70 – 169 هـ · إمام القراءات بالمدينة', fr: '70 – 169 H · Maître des lectures', en: '70 – 169 AH · Master of Recitation' },
    bio: {
      ar: 'أحد القراء السبعة وعن تلميذه «ورش» و«قالون» انتشرت قراءة القرآن الكريم في تبسة والجزائر وعموم بلاد المغرب وإفريقيا.',
      fr: 'L’un des sept grands maîtres de lecture coranique dont le disciple Warch transmit la récitation répandue en Algérie.',
      en: 'One of the Seven Canonical Reciters whose student Warsh transmitted the recitation cherished across Tebessa and Algeria.',
    },
    legacy: {
      ar: 'إسناد متصل لكتاب الله وحفظ أداء التلاوة.',
      fr: 'Chaîne de transmission authentique du Saint Coran.',
      en: 'Unbroken chain of Quranic recitation transmission.',
    },
    keyWorksOrDeed: {
      ar: 'رواية ورش وقالون عن نافع.',
      fr: 'Transmission de Warch et Qaloun.',
      en: 'Narrations of Warsh and Qalun.',
    },
  },
  {
    id: 'siyar-3',
    category: 'scholar',
    name: {
      ar: 'الإمام محمد بن إسماعيل البخاري',
      fr: 'Imam Al-Boukhari',
      en: 'Imam Al-Bukhari',
    },
    era: { ar: '194 – 256 هـ · أمير المؤمنين في الحديث', fr: '194 – 256 H · Maître du Hadith', en: '194 – 256 AH · Master of Hadith' },
    bio: {
      ar: 'جمع «الجامع الصحيح» في ستة عشر عاماً بأدق شروط التثبت، وكان لا يضع حديثاً في كتابه إلا بعد أن يغتسل ويصلي ركعتين.',
      fr: 'Compila Sahih Al-Boukhari en 16 ans selon les critères les plus rigoureux de l’histoire.',
      en: 'Compiled Sahih al-Bukhari over sixteen years using the strictest verification standards.',
    },
    legacy: {
      ar: 'الأمانة العلمية وحفظ السنة النبوية المشرفة.',
      fr: 'Rigueur historique et préservation de la Sunnah.',
      en: 'Scholarly rigor in safeguarding the Prophetic Sunnah.',
    },
    keyWorksOrDeed: {
      ar: 'الجامع المسند الصحيح (صحيح البخاري).',
      fr: 'Sahih Al-Boukhari.',
      en: 'Sahih al-Bukhari.',
    },
  },
  {
    id: 'siyar-4',
    category: 'scholar',
    name: {
      ar: 'الشيخ العربي التبسي رحمه الله',
      fr: 'Cheikh Larbi Tébessi',
      en: 'Sheikh Larbi Tebessi',
    },
    era: { ar: '1891 – 1957 م · علم تبسة والجزائر', fr: '1891 – 1957 · Savant de Tébessa', en: '1891 – 1957 · Scholar of Tebessa' },
    bio: {
      ar: 'أحد أبرز أعلام تبسة والجزائر، عالم جليل ومربٍّ ونائب رئيس جمعية العلماء المسلمين الجزائريين، أسس المعاهد الحرة وثبت على الحق حتى استشهاده.',
      fr: 'Grande figure savante de Tébessa et vice-président des Oulémas Algériens, dévoué à l’éducation islamique.',
      en: 'Renowned scholar of Tebessa and vice-president of the Algerian Muslim Scholars Association.',
    },
    legacy: {
      ar: 'الشجاعة في الحق وخدمة العلم والدين والوطن.',
      fr: 'Courage moral et dévouement au savoir.',
      en: 'Moral courage and lifelong dedication to faith and knowledge.',
    },
    keyWorksOrDeed: {
      ar: 'بناء المدارس القرآنية في تبسة والجزائر.',
      fr: 'Écoles libres et enseignement à Tébessa.',
      en: 'Islamic schools and educational revival in Tebessa.',
    },
  },
  {
    id: 'siyar-5',
    category: 'scholar',
    name: {
      ar: 'العلامة عبد الحميد بن باديس رحمه الله',
      fr: 'Cheikh Abdelhamid Ben Badis',
      en: 'Sheikh Abdelhamid Ben Badis',
    },
    era: { ar: '1889 – 1940 م · رائد النهضة الجزائرية', fr: '1889 – 1940 · Pionnier algérien', en: '1889 – 1940 · Algerian Reformer' },
    bio: {
      ar: 'مؤسس جمعية العلماء المسلمين الجزائريين، أتم تفسير القرآن الكريم في دروسه بقسنطينة وربّى جيلاً متمسكاً بالإسلام والعربية.',
      fr: 'Fondateur de l’Association des Oulémas Algériens, il commenta tout le Coran à Constantine.',
      en: 'Founder of the Algerian Muslim Scholars Association who taught complete Quranic Tafsir in Constantine.',
    },
    legacy: {
      ar: 'الإصلاح يبدأ بتعليم الكتاب والسنة وتهذيب النفوس.',
      fr: 'Le renouveau par le savoir et la foi.',
      en: 'Renewal begins with Quranic education and moral clarity.',
    },
    keyWorksOrDeed: {
      ar: 'مجالس التذكير من كلام الحكيم الخبير.',
      fr: 'Majalis al-Tadhkir (Exégèse).',
      en: 'Majalis al-Tadhkir.',
    },
  },
  {
    id: 'siyar-6',
    category: 'scholar',
    name: {
      ar: 'الإمام يحيى بن شرف النووي',
      fr: 'Imam An-Nawawi',
      en: 'Imam An-Nawawi',
    },
    era: { ar: '631 – 676 هـ · عالم الحديث والفقه', fr: '631 – 676 H · Savant de Damas', en: '631 – 676 AH · Scholar of Damascus' },
    bio: {
      ar: 'عالم باركت الله في عمره القصير فترك كتباً لا يكاد يخلو منها بيت مسلم: «الأربعون النووية»، «رياض الصالحين»، و«الأذكار».',
      fr: 'Auteur d’ouvrages essentiels présents dans chaque foyer musulman : Riyad as-Salihin et Les 40 Hadiths.',
      en: 'Blessed with immense impact despite a short life, authoring Riyad as-Salihin, Forty Hadith, and Al-Adhkar.',
    },
    legacy: {
      ar: 'البركة في الوقت مقرونة بالإخلاص والزهد.',
      fr: 'La bénédiction du temps grâce à la sincérité.',
      en: 'Barakah in time comes from sincerity and devotion.',
    },
    keyWorksOrDeed: {
      ar: 'رياض الصالحين · الأذكار · الأربعون النووية.',
      fr: 'Riyad as-Salihin · Al-Adhkar.',
      en: 'Riyad as-Salihin · Al-Adhkar.',
    },
  },
  {
    id: 'siyar-7',
    category: 'scholar',
    name: {
      ar: 'العلامة عبد الرحمن بن خلدون',
      fr: 'Ibn Khaldoun',
      en: 'Ibn Khaldun',
    },
    era: { ar: '732 – 808 هـ · مؤسس علم الاجتماع', fr: '732 – 808 H · Historien', en: '732 – 808 AH · Historian' },
    bio: {
      ar: 'ألّف «المقدمة» الشهيرة في قلعة بني سلامة بالجزائر، واضعاً أسس فلسفة التاريخ وعلم العمران البشري.',
      fr: 'Rédigea sa célèbre Muqaddima à Qal’at Bani Salama en Algérie, fondant la sociologie historique.',
      en: 'Authored his monumental Muqaddimah at Qal’at Bani Salamah in Algeria, founding historiography.',
    },
    legacy: {
      ar: 'التفكر في سنن الله في التاريخ والمجتمعات.',
      fr: 'Réflexion analytique sur les lois des civilisations.',
      en: 'Insightful reflection on laws of civilization and society.',
    },
    keyWorksOrDeed: {
      ar: 'مقدمة ابن خلدون وكتاب العبر.',
      fr: 'Al-Muqaddima.',
      en: 'The Muqaddimah.',
    },
  },
  {
    id: 'siyar-8',
    category: 'scholar',
    name: {
      ar: 'السيدة فاطمة الفهرية رحمها الله',
      fr: 'Fatima Al-Fihriya',
      en: 'Fatima al-Fihri',
    },
    era: { ar: 'القرن الثالث الهجري', fr: 'IIIe siècle H', en: '3rd Century AH' },
    bio: {
      ar: 'أنفقت إرثها في بناء جامع وجامعة القرويين، وصامت طوال مدة البناء احتساباً للأجر، فبقيت منارتها عبر القرون.',
      fr: 'Consacra sa fortune à fonder l’Université Al-Qarawiyyin en jeûnant durant sa construction.',
      en: 'Dedicated her inheritance to establishing Al-Qarawiyyin University while fasting throughout construction.',
    },
    legacy: {
      ar: 'الوقف العلمي والصدقة الجارية التي تنفع الأجيال.',
      fr: 'Le waqf éducatif comme charité perpétuelle.',
      en: 'Educational endowments as lasting Sadaqah Jariyah.',
    },
  },
  {
    id: 'siyar-9',
    category: 'leader',
    name: {
      ar: 'صلاح الدين الأيوبي رحمه الله',
      fr: 'Saladin (Salahuddin)',
      en: 'Salahuddin al-Ayyubi',
    },
    era: { ar: '532 – 589 هـ · محرر بيت المقدس', fr: '532 – 589 H · Libérateur', en: '532 – 589 AH · Liberator' },
    bio: {
      ar: 'قائد وحد الأمة وحرر بيت المقدس بعد حطين، وأثنى المؤرخون في الشرق والغرب على مروءته وعفوه ووفائه بالعهد.',
      fr: 'Unificateur respecté universellement pour sa piété, sa clémence et sa noblesse.',
      en: 'Unifier respected worldwide for piety, chivalry, and merciful conduct.',
    },
    legacy: {
      ar: 'الأخلاق الإسلامية الرفيعة حتى عند المقدرة.',
      fr: 'Noblesse éthique même dans le triomphe.',
      en: 'Ethical nobility even in moments of victory.',
    },
  },
  {
    id: 'siyar-10',
    category: 'leader',
    name: {
      ar: 'طارق بن زياد رحمه الله',
      fr: 'Tariq ibn Ziyad',
      en: 'Tariq ibn Ziyad',
    },
    era: { ar: 'القرن الأول الهجري · فاتح الأندلس', fr: 'Ier siècle H · Maghreb', en: '1st Century AH · Maghreb' },
    bio: {
      ar: 'قائد مسلم من شمال إفريقيا عبر إلى الأندلس سنة 92 هـ، فمهّد لحضارة علمية وعمرانية مزدهرة أضاءت أوروبا قروناً.',
      fr: 'Commandant maghrébin qui ouvrit l’Andalousie, initiant des siècles de rayonnement scientifique.',
      en: 'North African commander who opened Iberia in 92 AH, ushering in centuries of scholarship.',
    },
    legacy: {
      ar: 'علو الهمة والشجاعة مقرونة بالتوكل على الله.',
      fr: 'Détermination et confiance totale en Allah.',
      en: 'High resolve paired with reliance upon Allah.',
    },
  },
];

export const ISLAMIC_FIGURES: IslamicFigure[] = [...SAHABAH_FIGURES, ...SIYAR_SCHOLARS];

// --- فائدة كل يوم (Daily Spiritual & Practical Benefits) ---
export const DAILY_BENEFITS: DailyBenefit[] = [
  {
    id: 'ben-1',
    category: { ar: 'بركة الذكر', fr: 'Mérites du Dhikr', en: 'Virtue of Dhikr' },
    title: {
      ar: 'الذكر حياة القلب واطمئنانه',
      fr: 'Le Dhikr vivifie et apaise le cœur',
      en: 'Dhikr is Life and Peace for the Heart',
    },
    body: {
      ar: 'قال النبي ﷺ: «مَثَلُ الذي يذكر ربه والذي لا يذكر ربه مثل الحي والميت». فالحفاظ على ورد يسير يومياً يجدد حياة الروح ويصرف الهم والغم.',
      fr: 'Le Prophète ﷺ a comparé celui qui évoque Allah et celui qui l’oublie au vivant et au mort. Un dhikr régulier nourrit l’âme.',
      en: 'The Prophet ﷺ compared one who remembers Allah and one who does not to the living and the dead.',
    },
    evidence: { ar: 'صحيح البخاري', fr: 'Sahih Al-Boukhari', en: 'Sahih al-Bukhari' },
    actionTip: {
      ar: 'خصص 5 دقائق ثابتة بعد صلاتي الفجر والعصر لأذكار الصباح والمساء.',
      fr: 'Consacrez 5 minutes après Fajr et Asr aux adhkar.',
      en: 'Dedicate 5 steady minutes after Fajr and Asr for Adhkar.',
    },
  },
  {
    id: 'ben-2',
    category: { ar: 'القرآن الكريم', fr: 'Saint Coran', en: 'Holy Quran' },
    title: {
      ar: 'أحب الأعمال إلى الله أدومها وإن قلّ',
      fr: 'La constance dans le peu vaut mieux que l’excès éphémère',
      en: 'Consistent Small Deeds Are Most Beloved',
    },
    body: {
      ar: 'قراءة صفحتين من القرآن يومياً بتدبر وخشوع خير من قراءة جزء كامل يوماً ثم هجر المصحف أسابيع.',
      fr: 'Lire deux pages par jour avec méditation vaut mieux que lire beaucoup puis délaisser le Coran.',
      en: 'Reading two pages daily with reflection surpasses reading a whole Juz once and abandoning it.',
    },
    evidence: { ar: 'متفق عليه', fr: 'Al-Boukhari & Mouslim', en: 'Bukhari & Muslim' },
    actionTip: {
      ar: 'اضبط هدفك اليومي في «الورد والنوافل» على 4 صفحات وحافظ عليها.',
      fr: 'Fixez un objectif modeste de 4 pages quotidiennes dans votre Wird.',
      en: 'Set a sustainable 4-page daily goal in your Quran Wird.',
    },
  },
  {
    id: 'ben-3',
    category: { ar: 'الاستغفار', fr: 'Istighfar', en: 'Seeking Forgiveness' },
    title: {
      ar: 'الاستغفار مفتاح الفرج وسعة الرزق',
      fr: 'L’Istighfar ouvre les portes du soulagement',
      en: 'Istighfar Opens Doors of Relief',
    },
    body: {
      ar: 'قال تعالى: ﴿فَقُلْتُ اسْتَغْفِرُوا رَبَّكُمْ إِنَّهُ كَانَ غَفَّارًا * يُرْسِلِ السَّمَاءَ عَلَيْكُم مِّدْرَارًا﴾. فالاستغفار يمحو الذنوب ويجلب البركة في العمر والأهل.',
      fr: 'Demander pardon efface les fautes et attire la bénédiction sur le foyer et les biens.',
      en: 'Seeking forgiveness erases sins and invites provision, rain of mercy, and peace.',
    },
    evidence: { ar: 'سورة نوح: 10–12', fr: 'Coran 71:10-12', en: 'Quran 71:10-12' },
    actionTip: {
      ar: 'ردّد «أستغفر الله العظيم وأتوب إليه» 100 مرة في المسبحة اليوم.',
      fr: 'Récitez Astaghfirullah 100 fois avec votre chapelet aujourd’hui.',
      en: 'Complete 100 Istighfar today using the Tasbeeh counter.',
    },
  },
  {
    id: 'ben-4',
    category: { ar: 'الصلاة على النبي ﷺ', fr: 'Salat sur le Prophète ﷺ', en: 'Blessings on the Prophet ﷺ' },
    title: {
      ar: 'صلاة واحدة بعشر صلوات من الله',
      fr: 'Une bénédiction envoyée en attire dix d’Allah',
      en: 'One Blessing Brings Tenfold Mercy',
    },
    body: {
      ar: 'قال ﷺ: «مَن صلّى عليّ صلاةً صلّى الله عليه بها عشراً»، وهي سبب لكفاية الهم ومغفرة الذنب وشفاعة المصطفى ﷺ.',
      fr: '« Celui qui prie sur moi une fois, Allah prie sur lui dix fois. » Elle dissipe les soucis.',
      en: 'Whoever sends one blessing upon the Prophet ﷺ receives tenfold mercy from Allah.',
    },
    evidence: { ar: 'صحيح مسلم', fr: 'Sahih Mouslim', en: 'Sahih Muslim' },
    actionTip: {
      ar: 'اجعل لك ورداً من الصلاة الإبراهيمية خاصة ليلة الجمعة ويومها.',
      fr: 'Multipliez les bénédictions sur le Prophète ﷺ surtout le vendredi.',
      en: 'Make Salawat a daily habit, especially on Fridays.',
    },
  },
  {
    id: 'ben-5',
    category: { ar: 'حسن الخلق', fr: 'Noble Caractère', en: 'Good Character' },
    title: {
      ar: 'الكلمة الطيبة والابتسامة صدقة',
      fr: 'La bonne parole et le sourire sont une aumône',
      en: 'A Kind Word and Smile Are Charity',
    },
    body: {
      ar: 'لا تحقرنّ من المعروف شيئاً؛ فتبسمك في وجه أخيك، وجبر الخواطر، والرفق بأهلك يرفع ميزانك يوم القيامة.',
      fr: 'Ne sous-estimez aucune bonté : un sourire sincère et la douceur envers votre famille pèsent lourd.',
      en: 'Never belittle a small act of kindness; a warm smile and gentle words weigh heavily on the Scale.',
    },
    evidence: { ar: 'صحيح مسلم والترمذي', fr: 'Mouslim & Tirmidhi', en: 'Muslim & Tirmidhi' },
    actionTip: {
      ar: 'ادعُ اليوم لوالديك ولأهلك بظهر الغيب وادخل السرور على قلب قريب.',
      fr: 'Faites une doua sincère pour vos parents et rendez visite à un proche.',
      en: 'Make secret dua for your parents and brighten a relative’s day.',
    },
  },
  {
    id: 'ben-6',
    category: { ar: 'بركة البكور', fr: 'Bénédiction du Matin', en: 'Morning Barakah' },
    title: {
      ar: 'البركة في الساعات الأولى بعد الفجر',
      fr: 'La bénédiction des premières heures de l’aube',
      en: 'Blessing in the Early Morning Hours',
    },
    body: {
      ar: 'دعا النبي ﷺ لأمته قائلاً: «اللهم بارك لأمتي في بكورها». فصلاة الفجر في وقتها وأذكار الصباح تفتح أبواب التوفيق لبقية اليوم.',
      fr: 'Le Prophète ﷺ implora la bénédiction sur sa communauté dans ses heures matinales.',
      en: 'The Prophet ﷺ prayed for Barakah in the early mornings of his Ummah.',
    },
    evidence: { ar: 'سنن أبي داود والترمذي', fr: 'Abou Dawoud & Tirmidhi', en: 'Abu Dawud & Tirmidhi' },
    actionTip: {
      ar: 'لا تنم بعد الفجر إن استطعت، واقرأ أذكارك ثم ابدأ عملك بنشاط.',
      fr: 'Restez éveillé après Fajr pour vos adhkar et démarrez votre journée avec sérénité.',
      en: 'Begin your tasks right after Fajr and Morning Adhkar.',
    },
  },
  {
    id: 'ben-7',
    category: { ar: 'السنن الرواتب', fr: 'Prières Rawatib', en: 'Sunnah Rawatib' },
    title: {
      ar: 'بيت في الجنة بـ 12 ركعة يومياً',
      fr: 'Une demeure au Paradis pour 12 Rak’ahs quotidiennes',
      en: 'A House in Paradise for 12 Daily Rak’ahs',
    },
    body: {
      ar: 'المحافظة على السنن الرواتب تجبر نقص الفرائض وتقرّب العبد من ربه، وقد بشّر النبي ﷺ من واظب عليها ببيت في الجنة.',
      fr: 'Les 12 prières Rawatib comblent les manquements des prières obligatoires.',
      en: 'The 12 Sunnah Rawatib mend imperfections in obligatory prayers and earn a home in Jannah.',
    },
    evidence: { ar: 'صحيح مسلم', fr: 'Sahih Mouslim', en: 'Sahih Muslim' },
    actionTip: {
      ar: 'تابع ركعاتك الـ 12 في قسم «الورد والنوافل».',
      fr: 'Cochez vos 12 Rak’ahs dans la section Wird & Sunnah.',
      en: 'Check off your 12 Rak’ahs in the Wird & Sunnah tab.',
    },
  },
  {
    id: 'ben-8',
    category: { ar: 'الشكر', fr: 'Gratitude', en: 'Gratitude' },
    title: {
      ar: 'قيد النعم بالشكر يزدها الله',
      fr: 'La gratitude préserve et multiplie les bienfaits',
      en: 'Gratitude Preserves and Multiplies Blessings',
    },
    body: {
      ar: '﴿لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ﴾: الشكر يكون بالقلب اعترافاً، وباللسان حمداً، وبالجوارح طاعةً وإنفاقاً.',
      fr: '« Si vous êtes reconnaissants, très certainement J’augmenterai Mes bienfaits pour vous. »',
      en: '"If you are grateful, I will surely increase you in favor."',
    },
    evidence: { ar: 'سورة إبراهيم: 7', fr: 'Coran 14:7', en: 'Quran 14:7' },
    actionTip: {
      ar: 'عدّد ثلاث نعم أنعم الله بها عليك اليوم وقل «الحمد لله حمداً كثيراً طيباً مباركاً فيه».',
      fr: 'Énumérez trois bienfaits reçus aujourd’hui et remerciez Allah.',
      en: 'Name three blessings you enjoyed today and praise Allah.',
    },
  },
  {
    id: 'ben-9',
    category: { ar: 'الصدقة الجارية', fr: 'Sadaqa Jariya', en: 'Ongoing Charity' },
    title: {
      ar: 'عمل لا ينقطع أجره بعد الرحيل',
      fr: 'Une œuvre dont la récompense perdure après le départ',
      en: 'Deeds Whose Reward Never Ends',
    },
    body: {
      ar: 'إذا مات ابن آدم انقطع عمله إلا من ثلاث: صدقة جارية، أو علم يُنتفع به، أو ولد صالح يدعو له. فالدعاء للوالدين من أوفى البر.',
      fr: 'La charité continue, le savoir utile et l’enfant pieux qui invoque pour ses parents perpétuent le bien.',
      en: 'Ongoing charity, beneficial knowledge, and righteous children praying for parents endure forever.',
    },
    evidence: { ar: 'صحيح مسلم', fr: 'Sahih Mouslim', en: 'Sahih Muslim' },
    actionTip: {
      ar: 'أكثر من الدعاء للوالدين وأموات المسلمين في سجودك وعقب الصلوات.',
      fr: 'Invoquez pour vos parents et les défunts durant vos prosternations.',
      en: 'Pray warmly for your parents and departed loved ones during sujood.',
    },
  },
  {
    id: 'ben-10',
    category: { ar: 'الدعاء عند السفر', fr: 'Invocations en Voyage', en: 'Traveler’s Dua' },
    title: {
      ar: 'دعوة المسافر مستجابة لا تُرد',
      fr: 'L’invocation du voyageur est exaucée',
      en: 'The Traveler’s Supplication Is Answered',
    },
    body: {
      ar: 'ثلاث دعوات مستجابات لا شك فيهن، ومنها دعوة المسافر. واغتنم رخصة الله في القصر والجمع فإن الله يحب أن تُؤتى رخصه.',
      fr: 'Profitez de vos déplacements pour multiplier les invocations et appliquer les facilités du voyage (Qasr).',
      en: 'Make heartfelt dua while traveling and embrace Allah’s facilitation of shortening prayers.',
    },
    evidence: { ar: 'سنن أبي داود وأحمد', fr: 'Abou Dawoud & Ahmad', en: 'Abu Dawud & Ahmad' },
    actionTip: {
      ar: 'استخدم «وضع التنقل» في قائمة مواقيت الصلاة عند السفر.',
      fr: 'Activez le Mode Voyageur dans l’onglet Prières lors de vos déplacements.',
      en: 'Toggle Traveler Mode in Prayer Times whenever you journey.',
    },
  },
];

export function getDailyHistoryAndFigure(dayOffset = 0): {
  event: IslamicHistoryEvent;
  figure: IslamicFigure;
  benefit: DailyBenefit;
} {
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - startOfYear.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24)) + dayOffset;

  const eventIndex = Math.abs(dayOfYear) % ISLAMIC_HISTORY_EVENTS.length;
  const figureIndex = Math.abs(dayOfYear + 3) % ISLAMIC_FIGURES.length;
  const benefitIndex = Math.abs(dayOfYear + 1) % DAILY_BENEFITS.length;

  return {
    event: ISLAMIC_HISTORY_EVENTS[eventIndex],
    figure: ISLAMIC_FIGURES[figureIndex],
    benefit: DAILY_BENEFITS[benefitIndex],
  };
}
