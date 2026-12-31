import {
  CornerGuidanceItem,
  FatwaItem,
  IslamicBook,
  ScholarBooklet,
  TaharaTopic,
  WuduStep,
} from '../types';
import { EXTENDED_ISLAMIC_BOOKS } from './booksCatalog';
import { FATWAS_IBN_BAZ_PART1 } from './fatwasIbnBazPart1';
import { FATWAS_IBN_BAZ_PART2 } from './fatwasIbnBazPart2';
import { FATWAS_IBN_BAZ_PART3 } from './fatwasIbnBazPart3';
import { FATWAS_IBN_BAZ_PART4 } from './fatwasIbnBazPart4';
import { FATWAS_IBN_UTHAYMEEN_PART1 } from './fatwasIbnUthaymeenPart1';
import { FATWAS_IBN_UTHAYMEEN_PART2 } from './fatwasIbnUthaymeenPart2';
import { FATWAS_IBN_UTHAYMEEN_PART3 } from './fatwasIbnUthaymeenPart3';
import { FATWAS_IBN_UTHAYMEEN_PART4 } from './fatwasIbnUthaymeenPart4';
import { FATWAS_AL_FAWZAN } from './fatwasAlFawzan';
import { FATWAS_SAHIH_ALBANI } from './fatwasSahihAlbani';
import { EXTRA_CURATED_FATWAS } from './arkansAndNames';

export const BROTHERS_CORNER_ITEMS: CornerGuidanceItem[] = [
  {
    id: 'bro-1',
    corner: 'brothers',
    topic: { ar: 'المسجد والجمعة', fr: 'Mosquée & Vendredi', en: 'Masjid & Friday' },
    title: {
      ar: 'عمارة المساجد والمحافظة على صلاة الجماعة',
      fr: 'Fréquenter la mosquée et la prière en groupe',
      en: 'Maintaining Congregational Prayer in the Masjid',
    },
    guidance: {
      ar: 'الرجل المسلم يرتبط قلبه ببيوت الله؛ فالتبكير إلى الصف الأول والمشي إلى الفجر والعشاء في الظلمات من أعظم علامات الإيمان والنور التام يوم القيامة.',
      fr: 'Le cœur du croyant reste attaché aux mosquées : s’y rendre tôt pour le premier rang et marcher vers le Fajr et l’Isha apporte une lumière complète au Jour dernier.',
      en: 'A believing man’s heart stays attached to the Masajid; arriving early for the first row and walking to Fajr and Isha brings complete light on the Day of Resurrection.',
    },
    evidence: {
      ar: '«بشّر المشّائين في الظلم إلى المساجد بالنور التام يوم القيامة» — رواه أبو داود والترمذي',
      fr: '« Annonce à ceux qui marchent dans l’obscurité vers les mosquées une lumière complète » — Abou Dawoud & Tirmidhi',
      en: '"Give glad tidings to those who walk in darkness to the mosques of complete light on the Day of Resurrection" — Abu Dawud & Tirmidhi',
    },
    actionItems: {
      ar: [
        'التبكير قبل الإقامة بعشر دقائق على الأقل.',
        'أداء سنة تحية المسجد ركعتين قبل الجلوس.',
        'إفشاء السلام على إخوانك في المسجد بابتسامة.',
      ],
      fr: [
        'Arriver au moins 10 minutes avant l’Iqama.',
        'Accomplir 2 rak’ahs de salutation de la mosquée.',
        'Saluer ses frères avec le Salam et un sourire.',
      ],
      en: [
        'Arrive at least 10 minutes before Iqama.',
        'Pray 2 rak’ahs of Tahiyyat al-Masjid before sitting.',
        'Spread Salam warmly among fellow brothers.',
      ],
    },
  },
  {
    id: 'bro-2',
    corner: 'brothers',
    topic: { ar: 'القوامة والأسرة', fr: 'Famille & Responsabilité', en: 'Family & Leadership' },
    title: {
      ar: 'خيرية الرجل لأهله وحسن القوامة والرحمة',
      fr: 'Bienveillance envers sa famille et responsabilité',
      en: 'Being Best to One’s Family with Mercy',
    },
    guidance: {
      ar: 'القوامة تكليف بالرعاية والنفقة والحكمة والرفق لا بالتسلط. وأكمل المؤمنين إيماناً أحسنهم خلقاً وألطفهم بزوجته ووالديه وأبنائه.',
      fr: 'La responsabilité familiale repose sur la protection, la sagesse et la douceur, jamais sur la dureté. Le meilleur des croyants est le meilleur envers sa famille.',
      en: 'Family stewardship is built on care, provision, wisdom, and gentleness—never harshness. The best believers are those who treat their families best.',
    },
    evidence: {
      ar: '«خيركم خيركم لأهله وأنا خيركم لأهلي» — رواه الترمذي وابن ماجه',
      fr: '« Le meilleur d’entre vous est le meilleur envers sa famille » — At-Tirmidhi',
      en: '"The best of you are those who are best to their families" — At-Tirmidhi',
    },
    actionItems: {
      ar: [
        'تفقّد شؤون الوالدين والاتصال بهما يومياً.',
        'المساعدة في شؤون البيت اقتداءً بالنبي ﷺ.',
        'اجتماع الأسرة على تلاوة يسيرة أو ذكر يومي.',
      ],
      fr: [
        'Prendre des nouvelles des parents chaque jour.',
        'Aider aux tâches du foyer selon la Sunnah du Prophète ﷺ.',
        'Réunir la famille autour d’un court moment de Coran ou Dhikr.',
      ],
      en: [
        'Check on parents daily and honor them.',
        'Help with household chores following the Sunnah.',
        'Gather the family briefly for Quran or daily Dhikr.',
      ],
    },
  },
  {
    id: 'bro-3',
    corner: 'brothers',
    topic: { ar: 'العفاف وغض البصر', fr: 'Pudeur & Regard', en: 'Chastity & Lowering Gaze' },
    title: {
      ar: 'غض البصر وحفظ القلب في زمن الشاشات',
      fr: 'Baisser le regard et préserver le cœur',
      en: 'Lowering the Gaze in the Digital Age',
    },
    guidance: {
      ar: 'من غض بصره عن محارم الله أبدله الله حلاوةً وإيماناً يجد أثره في خشوعه وصلاته، واستقامةَ قلبٍ تعينه على الطاعة في الخلوة والعلانية.',
      fr: 'Celui qui préserve son regard par crainte d’Allah reçoit une douceur de foi et une sérénité dans sa prière.',
      en: 'Whoever lowers his gaze for Allah’s sake is granted sweetness of faith in his heart and focus in prayer.',
    },
    evidence: {
      ar: '﴿قُل لِّلْمُؤْمِنِينَ يَغُضُّوا مِنْ أَبْصَارِهِمْ وَيَحْفَظُوا فُرُوجَهُمْ﴾ — سورة النور 30',
      fr: '« Dis aux croyants de baisser leurs regards et de garder leur chasteté » — Coran 24:30',
      en: '"Tell the believing men to lower their gaze and guard their modesty" — Quran 24:30',
    },
    actionItems: {
      ar: [
        'تنظيف القوائم والمتابعات على الهاتف مما يضر القلب.',
        'ترديد دعاء: «اللهم إني أسألك الهدى والتقى والعفاف والغنى».',
        'استبدال وقت الفراغ بالقرآن والرياضة النافعة.',
      ],
      fr: [
        'Assainir ses abonnements numériques des contenus nuisibles.',
        'Répéter l’invocation de guidée, piété et chasteté.',
        'Remplacer l’ennui par le Coran et une activité saine.',
      ],
      en: [
        'Clean digital feeds of distracting content.',
        'Make Dua for guidance, piety, chastity, and contentment.',
        'Fill spare time with Quran and healthy exercise.',
      ],
    },
  },
  {
    id: 'bro-4',
    corner: 'brothers',
    topic: { ar: 'الكسب الحلال', fr: 'Gain Licite', en: 'Halal Livelihood' },
    title: {
      ar: 'الصدق والأمانة في العمل والتجارة',
      fr: 'Honnêteté et intégrité dans le travail',
      en: 'Honesty and Trustworthiness in Work',
    },
    guidance: {
      ar: 'إتقان العمل والصدق في البيع والشراء والأمانة في الوظيفة عبادةٌ ترفع درجة العبد؛ فالتاجر الصدوق الأمين مع النبيين والصديقين والشهداء.',
      fr: 'La maîtrise du travail et la loyauté dans le commerce sont des actes d’adoration qui élèvent le croyant.',
      en: 'Excellence at work and honesty in trade are acts of worship that elevate the believer’s rank.',
    },
    evidence: {
      ar: '«إن الله يحب إذا عمل أحدكم عملاً أن يتقنه» — رواه البيهقي والطبراني',
      fr: '« Allah aime que lorsque l’un de vous fait un travail, il le fasse avec perfection »',
      en: '"Allah loves that when one of you does a job, he perfects it"',
    },
    actionItems: {
      ar: [
        'مراقبة الله في الجودة والوقت والوعود.',
        'تجنب الغش والتدليس والشبهات المالية.',
        'تخصيص جزء يسير من الراتب صدقةً لليتامى والمعوزين.',
      ],
      fr: [
        'Respecter les horaires, la qualité et les engagements.',
        'Éviter toute fraude ou transaction douteuse.',
        'Réserver une part régulière de ses revenus aux orphelins.',
      ],
      en: [
        'Maintain quality, punctuality, and kept promises.',
        'Avoid deception and doubtful earnings.',
        'Set aside a steady portion of income for orphans and the needy.',
      ],
    },
  },
  {
    id: 'bro-5',
    corner: 'brothers',
    topic: { ar: 'الأخوة في الله', fr: 'Fraternité', en: 'Brotherhood in Faith' },
    title: {
      ar: 'حقوق الأخوة الإيمانية ونصرة المظلوم',
      fr: 'Les droits de la fraternité en Islam',
      en: 'Rights of Brotherhood and Mutual Support',
    },
    guidance: {
      ar: 'المؤمن للمؤمن كالبنيان يشد بعضه بعضاً؛ عيادة المريض، تشميت العاطس، إجابة الدعوة، والنصح بلطف وستر العيوب هي دعائم المجتمع المسلم المتماسك.',
      fr: 'Les croyants sont comme un édifice soudé : visiter le malade, conseiller avec douceur et préserver l’honneur du frère.',
      en: 'Believers support one another like a single structure: visiting the sick, advising gently, and protecting dignity.',
    },
    evidence: {
      ar: '«لا يؤمن أحدكم حتى يحب لأخيه ما يحب لنفسه» — متفق عليه',
      fr: '« Nul d’entre vous n’est véritablement croyant tant qu’il n’aime pas pour son frère ce qu’il aime pour lui-même »',
      en: '"None of you truly believes until he loves for his brother what he loves for himself" — Bukhari & Muslim',
    },
    actionItems: {
      ar: [
        'الدعاء لإخوانك بظهر الغيب كل يوم.',
        'إصلاح ذات البين عند وقوع خصومة.',
        'تجنب الغيبة والهمز واللمز في المجالس.',
      ],
      fr: [
        'Invoquer pour ses frères en leur absence.',
        'Réconcilier les cœurs en cas de désaccord.',
        'Préserver les assemblées de la médisance.',
      ],
      en: [
        'Make Dua for your brothers in their absence.',
        'Reconcile between people when disputes arise.',
        'Keep gatherings free of backbiting.',
      ],
    },
  },
  {
    id: 'bro-6',
    corner: 'brothers',
    topic: { ar: 'السمت النبوي', fr: 'Éthique Prophétique', en: 'Prophetic Conduct' },
    title: {
      ar: 'الالتزام بالسنن الظاهرة والباطنة والوقار',
      fr: 'Suivre les Sunnah apparentes et intérieures',
      en: 'Upholding Outward and Inward Sunnah',
    },
    guidance: {
      ar: 'النظافة، الطيب، السواك عند كل صلاة، إعفاء اللحية، وخفض الصوت في الحديث من سنن الفطرة والهدي النبوي الذي يزيد المسلم هيبةً وسكينة.',
      fr: 'Propreté, parfum, Siwak, barbe selon la Sunnah et parole calme reflètent la noblesse de la voie prophétique.',
      en: 'Cleanliness, perfume, Siwak, keeping the beard per the Sunnah, and calm speech reflect prophetic dignity.',
    },
    evidence: {
      ar: '«عشر من الفطرة: قص الشارب وإعفاء اللحية والسواك...» — رواه مسلم',
      fr: '« Dix pratiques font partie de la Fitrah... » — Sahih Mouslim',
      en: '"Ten acts belong to the natural disposition (Fitrah)..." — Sahih Muslim',
    },
    actionItems: {
      ar: [
        'استخدام السواك والطيب خاصة يوم الجمعة.',
        'اللباس الساتر النظيف غير المسبل.',
        'الابتسامة ولين الجانب مع الصغير والكبير.',
      ],
      fr: [
        'Utiliser le Siwak et le parfum surtout le vendredi.',
        'Porter des vêtements propres, pudiques et dignes.',
        'Accueillir jeunes et aînés avec sourire et douceur.',
      ],
      en: [
        'Use Siwak and scent especially on Friday.',
        'Wear clean, modest, dignified attire.',
        'Treat young and old with warmth and humility.',
      ],
    },
  },
  {
    id: 'bro-7',
    corner: 'brothers',
    topic: { ar: 'طلب العلم والثبات', fr: 'Savoir & Constance', en: 'Seeking Knowledge & Steadfastness' },
    title: {
      ar: 'ملازمة العلماء الربانيين وبناء الوعي الشرعي',
      fr: 'Attachement au savoir authentique et constance',
      en: 'Adhering to Authentic Knowledge and Steadfastness',
    },
    guidance: {
      ar: 'العلم الشرعي نورٌ يقي المسلم من الشبهات والفتن المتلاطمة؛ فاحرص على وردٍ يومي من تفسير القرآن، وحفظ الأربعين النووية، ومراجعة فتاوى أهل العلم الموثوقين قبل كل قرار كبير.',
      fr: 'La science religieuse protège des ambiguïtés et épreuves : entretiens une lecture quotidienne du Tafsir, des hadiths et des avis des grands savants.',
      en: 'Sacred knowledge shields the believer from confusion and trials: keep a daily habit of Quran Tafsir, Forty Hadith study, and verified scholarly guidance.',
    },
    evidence: {
      ar: '«من يرد الله به خيراً يفقهه في الدين» — متفق عليه',
      fr: '« Celui à qui Allah veut du bien, Il lui accorde la compréhension de la religion » — Boukhari & Mouslim',
      en: '"Whomever Allah intends goodness for, He grants him understanding of the religion" — Bukhari & Muslim',
    },
    actionItems: {
      ar: [
        'حفظ حديث نبوي واحد كل أسبوع مع فهم معانيه.',
        'مراجعة باب فقهي يومي في ركن الفتاوى والكتب.',
        'الجلوس في مجالس الذكر والعلم ولو عبر الدروس الصوتية الموثوقة.',
      ],
      fr: [
        'Mémoriser un hadith authentique chaque semaine avec son sens.',
        'Consulter une règle de Fiqh ou une Fatwa fiable chaque jour.',
        'Assister aux cercles de science ou écouter des cours reconnus.',
      ],
      en: [
        'Memorize one authentic Hadith weekly along with its commentary.',
        'Review one reliable Fiqh or Fatwa ruling daily.',
        'Attend gatherings of knowledge or listen to trusted scholarly lessons.',
      ],
    },
  },
  {
    id: 'bro-8',
    corner: 'brothers',
    topic: { ar: 'الرياضة والقوة البدنية', fr: 'Force & Santé', en: 'Strength & Health' },
    title: {
      ar: 'المؤمن القوي والاهتمام بالصحة والمشي في الطاعات',
      fr: 'Le croyant fort : santé physique et marche vers la mosquée',
      en: 'The Strong Believer: Physical Health and Active Obedience',
    },
    guidance: {
      ar: 'جسدك أمانةٌ بين يديك لتستعين به على الصلاة والصيام والعمل وخدمة الناس؛ والمشي اليومي، والاعتدال في الطعام، والنوم المبكر لقيام الفجر من هدي السلف.',
      fr: 'Ton corps est un dépôt sacré pour soutenir la prière, le jeûne et le service d’autrui : marche chaque jour, mange avec modération et dors tôt pour le Fajr.',
      en: 'Your body is a trust enabling prayer, fasting, and service: daily walking, balanced nutrition, and early sleep for Fajr belong to prophetic wellness.',
    },
    evidence: {
      ar: '«المؤمن القوي خيرٌ وأحب إلى الله من المؤمن الضعيف وفي كلٍّ خير» — رواه مسلم',
      fr: '« Le croyant fort est meilleur et plus aimé d’Allah que le croyant faible, bien qu’il y ait du bien en chacun » — Mouslim',
      en: '"The strong believer is better and more beloved to Allah than the weak believer, though there is good in both" — Muslim',
    },
    actionItems: {
      ar: [
        'تفعيل عدّاد المشي والذكر أثناء المشي يومياً.',
        'تجنب السهر المضر بصلاة الفجر وصحة البدن.',
        'تقسيم الطعام ثلثاً للطعام وثلثاً للشراب وثلثاً للنفس.',
      ],
      fr: [
        'Activer le podomètre avec Dhikr lors de la marche quotidienne.',
        'Éviter les veillées tardives nuisant au Fajr.',
        'Appliquer la modération prophétique dans les repas.',
      ],
      en: [
        'Use the walking & Dhikr tracker during daily walks.',
        'Avoid late nights that jeopardize Fajr prayer.',
        'Practice prophetic moderation in food and drink.',
      ],
    },
  },
  {
    id: 'bro-9',
    corner: 'brothers',
    topic: { ar: 'الشجاعة وضبط النفس', fr: 'Maîtrise de soi', en: 'Self-Control & Courage' },
    title: {
      ar: 'الحلم عند الغضب والقوة الحقيقية في ملك النفس',
      fr: 'Maîtriser sa colère et incarner la vraie force intérieure',
      en: 'Restraining Anger and True Inner Strength',
    },
    guidance: {
      ar: 'ليس الصدق في الشجاعة بالصوت العالي ولا الانتصار للنفس، بل الشديد من يمسك لسانه ويده عند فورة الغضب، ويعفو عند المقدرة طلباً لرضا الله.',
      fr: 'La véritable force n’est pas dans l’emportement mais dans la maîtrise de soi au moment de la colère et le pardon lorsque l’on en a le pouvoir.',
      en: 'True strength is not raising one’s voice or avenging pride, but restraining tongue and hand in anger and pardoning for Allah’s sake.',
    },
    evidence: {
      ar: '«ليس الشديد بالصُّرَعة، إنما الشديد الذي يملك نفسه عند الغضب» — متفق عليه',
      fr: '« Le fort n’est pas celui qui terrasse les gens, mais celui qui se maîtrise dans la colère » — Boukhari & Mouslim',
      en: '"The strong man is not the one who wrestles others down, but the one who controls himself in anger" — Bukhari & Muslim',
    },
    actionItems: {
      ar: [
        'الاستعاذة بالله من الشيطان والسكوت وتغيير الجلسة عند الغضب.',
        'الوضوء لتبريد حرارة الانفعال قبل اتخاذ أي قرار.',
        'الاعتذار فوراً عند الخطأ في حق الأهل أو الزملاء.',
      ],
      fr: [
        'Chercher refuge auprès d’Allah, se taire et changer de posture sous la colère.',
        'Faire les ablutions avant toute décision sous le coup de l’émotion.',
        'Présenter ses excuses promptement en cas de tort.',
      ],
      en: [
        'Seek refuge in Allah, stay silent, and change posture when angry.',
        'Perform Wudu before speaking or deciding under anger.',
        'Apologize sincerely right away if you wronged anyone.',
      ],
    },
  },
  {
    id: 'bro-10',
    corner: 'brothers',
    topic: { ar: 'النفع العام والقدوة', fr: 'Exemplarité', en: 'Public Benefit & Role Model' },
    title: {
      ar: 'المسلم مباركٌ أينما حلّ ونافعٌ لأهله وبلده',
      fr: 'Être une source de bénédiction et d’utilité partout où l’on va',
      en: 'Being a Blessed Source of Good Wherever You Are',
    },
    guidance: {
      ar: 'المؤمن لا يعيش لنفسه فحسب، بل يُسهم في سلة الخير، وكفالة اليتامى، وإماطة الأذى، ومساعدة الضعفاء والمرضى، ويحمل همّ صلاح مجتمعه بالقدوة الحسنة قبل الكلام.',
      fr: 'Le croyant ne vit pas pour lui seul : il contribue au bien commun, soutient les orphelins, écarte les nuisances et rayonne par l’exemple.',
      en: 'A believer never lives selfishly; he supports orphans, contributes to community goodwill, removes harm, and leads through living example.',
    },
    evidence: {
      ar: '«أحب الناس إلى الله أنفعهم للناس» — رواه الطبراني وحسنه الألباني',
      fr: '« Les gens les plus aimés d’Allah sont les plus utiles aux autres » — Authentifié par Al-Albani',
      en: '"The most beloved of people to Allah are those most beneficial to others" — Graded Hasan by Al-Albani',
    },
    actionItems: {
      ar: [
        'مشاركة علمٍ نافع أو كتاب مفيد في برامج تبادل الكتب.',
        'المبادرة بقضاء حاجة أخ مسلم كل أسبوع.',
        'المحافظة على نظافة المسجد والحي والبيئة.',
      ],
      fr: [
        'Partager un livre utile via les programmes d’entraide.',
        'Rendre un service concret à un frère chaque semaine.',
        'Préserver la propreté de la mosquée et du quartier.',
      ],
      en: [
        'Share a beneficial book in book-exchange circles.',
        'Fulfill one genuine need for a brother each week.',
        'Care for the cleanliness of your masjid and neighborhood.',
      ],
    },
  },
  {
    id: 'bro-11',
    corner: 'brothers',
    topic: { ar: 'القوة البدنية والصحة', fr: 'Force & Santé', en: 'Physical Strength & Health' },
    title: {
      ar: 'المؤمن القوي واللياقة البدنية وصحة الجسد أمانة',
      fr: 'Le croyant fort : santé physique et discipline alimentaire',
      en: 'The Strong Believer: Fitness & Nutrition Stewardship',
    },
    guidance: {
      ar: 'البدن أمانة يُعين على الطاعة والعمل والجهاد؛ والمشي السريع والسباحة والاعتدال في السعرات والنوم المبكر تحفظ للرجل المسلم نشاطه وخشوعه وعافيته.',
      fr: 'Le corps est un dépôt sacré : marche régulière, sommeil précoce et alimentation modérée préservent vigueur et concentration dans l’adoration.',
      en: 'Your body is a trust enabling worship and work; brisk walking, strength conditioning, balanced calories, and early sleep preserve vitality.',
    },
    evidence: {
      ar: '«المؤمن القوي خير وأحب إلى الله من المؤمن الضعيف وفي كل خير» — رواه مسلم',
      fr: '« Le croyant fort est meilleur et plus aimé d’Allah que le croyant faible, bien qu’il y ait du bien en chacun » — Mouslim',
      en: '"The strong believer is better and more beloved to Allah than the weak believer, while there is good in both." — Muslim',
    },
    actionItems: {
      ar: [
        'ضبط هدف السعرات اليومي في برنامج الصحة المدمج بهذا الركن.',
        'المشي 30 دقيقة يومياً مع أذكار المشي والبعد عن السكر المفرط ليلاً.',
        'النوم بعد العشاء مبكراً لتيسير القيام وصلاة الفجر بنشاط.',
      ],
      fr: [
        'Calculer son besoin calorique dans le module Santé intégré.',
        'Marcher 30 minutes par jour avec le dhikr et réduire le sucre.',
        'Dormir tôt après l’Isha pour prier le Fajr avec énergie.',
      ],
      en: [
        'Calculate your daily TDEE and macro plan in the integrated Health Tracker.',
        'Walk 30 minutes daily with Dhikr and reduce late-night refined sugars.',
        'Sleep early after Isha for energized Fajr wake-up.',
      ],
    },
  },
  {
    id: 'bro-12',
    corner: 'brothers',
    topic: { ar: 'الكسب الحلال والإتقان', fr: 'Travail licite & Excellence', en: 'Halal Provision & Mastery' },
    title: {
      ar: 'إتقان الصنعة وطلب الرزق الحلال والأمانة المهنية',
      fr: 'Excellence professionnelle (Itqan) et revenu licite',
      en: 'Mastering Your Craft and Guarding Halal Earnings',
    },
    guidance: {
      ar: 'ما أكل أحد طعاماً قط خيراً من أن يأكل من عمل يده؛ والإتقان والصدق في المواعيد وتجنب الغش والربا تبارك في الرزق وإن قلّ.',
      fr: 'Rien n’est meilleur que de vivre du travail de ses mains avec rigueur, ponctualité et intégrité financière.',
      en: 'No earning is better than honest labor of one’s hands; excellence, honesty, and avoiding usury bring lasting Barakah.',
    },
    evidence: {
      ar: '«إن الله يحب إذا عمل أحدكم عملاً أن يتقنه» — رواه أبو يعلى وحسّنه الألباني',
      fr: '« Allah aime que lorsque l’un de vous accomplit une œuvre, il la perfectionne » — Hassane',
      en: '"Allah loves that when any of you does a job, he perfects it." — Hasan Hadith',
    },
    actionItems: {
      ar: [
        'إتمام ساعات العمل بإخلاص وتطوير مهارة مهنية كل شهر.',
        'تحري الحلال الخالص في العقود والتجارة والاشتراكات.',
        'تخصيص جزء ثابت من الدخل الشهري لصدقة السر وصلة الرحم.',
      ],
      fr: [
        'Honorer chaque heure de travail et progresser techniquement.',
        'Vérifier la licéité de chaque transaction et contrat.',
        'Réserver une part mensuelle fixe pour l’aumône discrète.',
      ],
      en: [
        'Honor work commitments fully and upgrade one skill monthly.',
        'Scrutinize contracts and transactions to stay 100% Halal.',
        'Dedicate a consistent monthly share for discreet charity.',
      ],
    },
  },
  {
    id: 'bro-13',
    corner: 'brothers',
    topic: { ar: 'تربية الأبناء', fr: 'Éducation des enfants', en: 'Fatherhood & Upbringing' },
    title: {
      ar: 'الأب المربي: القدوة، المصاحبة، والرفق في التوجيه',
      fr: 'Le père éducateur : exemple vivant, écoute et tendresse',
      en: 'Father as Mentor: Living Example, Presence & Gentleness',
    },
    guidance: {
      ar: 'الأب ليس ممولاً مادياً فحسب، بل هو المعلم الأول للشجاعة والصدق والصلاة؛ اصطحب أبناءك إلى المسجد وخصص لهم وقت حوار ولعب هادف بلا هاتف.',
      fr: 'Le père est le premier modèle de prière et de droiture : emmenez vos enfants à la mosquée et offrez-leur un temps d’écoute sans écran.',
      en: 'Fatherhood goes far beyond financial provision: bring children to the masjid and give them screen-free mentorship and play.',
    },
    evidence: {
      ar: '«كلكم راعٍ وكلكم مسؤول عن رعيته... والرجل راعٍ في أهله ومسؤول عن رعيته» — متفق عليه',
      fr: '« Chacun de vous est un berger responsable de son troupeau » — Boukhari & Mouslim',
      en: '"Each of you is a shepherd and each is responsible for his flock." — Bukhari & Muslim',
    },
    actionItems: {
      ar: [
        'اصطحاب الابن إلى صلاة الجمعة والجماعة بمظهر جميل وطيب.',
        'تعليم الأبناء أذكار الصباح وقصص الأنبياء أسبوعياً.',
        'تقبيل الأبناء والثناء على إنجازاتهم الخلقية قبل المدرسية.',
      ],
      fr: [
        'Emmener ses enfants au Jumuah avec soin et bienveillance.',
        'Partager chaque semaine un récit prophétique.',
        'Valoriser le bon caractère autant que les notes scolaires.',
      ],
      en: [
        'Take sons to Jumuah well-groomed with warmth and encouragement.',
        'Share a weekly Prophetic story before bedtime.',
        'Praise noble character even above school grades.',
      ],
    },
  },
  {
    id: 'bro-14',
    corner: 'brothers',
    topic: { ar: 'حفظ القرآن والعلم', fr: 'Mémorisation & Savoir', en: 'Quran & Knowledge Plan' },
    title: {
      ar: 'منهجية حفظ كتاب الله ومجالسة العلماء الربانيين',
      fr: 'Méthode régulière de mémorisation du Coran et science utile',
      en: 'Structured Quran Memorization & Sound Scholarship',
    },
    guidance: {
      ar: 'قليلٌ دائم خيرٌ من كثيرٍ منقطع؛ التزم بـ 5 إلى 10 أسطر يومياً بعد الفجر مع تثبيت الماضي ومراجعة المتون العقيدة والفقه المختصرة.',
      fr: 'Peu mais avec constance : 5 à 10 lignes après le Fajr et révision assidue valent mieux qu’un effort irrégulier.',
      en: 'Consistent small daily portions—5 to 10 lines after Fajr plus loyal review—build lifetime Quran retention.',
    },
    evidence: {
      ar: '«خيركم من تعلم القرآن وعلمه» — رواه البخاري',
      fr: '« Le meilleur d’entre vous est celui qui apprend le Coran et l’enseigne » — Boukhari',
      en: '"The best among you are those who learn the Quran and teach it." — Bukhari',
    },
    actionItems: {
      ar: [
        'ضبط ورد الحفظ اليومي في تبويب خطط الحفظ بهذا الركن.',
        'سماع المقطع المراد حفظه 5 مرات بصوت قارئ متقن قبل الحفظ.',
        'حضور درس علمي أسبوعي في العقيدة أو الفقه الميسر.',
      ],
      fr: [
        'Suivre son objectif de lignes quotidiennes dans ce module.',
        'Écouter 5 fois la page avant de mémoriser.',
        'Assister à un cours hebdomadaire fiable.',
      ],
      en: [
        'Log daily memorized lines in this corner’s Hifz Tracker.',
        'Listen 5 times to a mastered reciter before memorizing.',
        'Attend a weekly trustworthy Fiqh or Aqeedah lesson.',
      ],
    },
  },
  {
    id: 'bro-15',
    corner: 'brothers',
    topic: { ar: 'الأخوة والنصيحة', fr: 'Fraternité & Conseil', en: 'Brotherhood & Nasiha' },
    title: {
      ar: 'آداب الأخوة في الله، التماس العذر، وسلامة الصدر',
      fr: 'Fraternité sincère, excuse bienveillante et pureté du cœur',
      en: 'Sincere Brotherhood, Giving Excuses & Pure Hearts',
    },
    guidance: {
      ar: 'الصحبة الصالحة تعينك على الطاعة وتستر زلتك وتنصحك سراً بصدق؛ ومن علامات النضج الإيماني سلامة الصدر من الحسد والمراء.',
      fr: 'La bonne compagnie soutient dans la foi, conseille en secret avec tact et préserve le cœur de la rancune.',
      en: 'Righteous companions uplift your worship, advise gently in private, and guard hearts from envy and arguments.',
    },
    evidence: {
      ar: '«المؤمن مرآة المؤمن، والمؤمن أخو المؤمن يكفّ عليه ضيعته ويحوطه من ورائه» — رواه أبو داود',
      fr: '« Le croyant est le miroir du croyant et protège son frère en son absence » — Abou Dawoud',
      en: '"The believer is the mirror of his brother and protects him in his absence." — Abu Dawud',
    },
    actionItems: {
      ar: [
        'إصلاح ذات البين والتواصل مع صديق منقطع هذا الأسبوع.',
        'ترك الجدال والمراء ولو كنت محقاً.',
        'الدعاء لإخوانك بظهر الغيب في السجود.',
      ],
      fr: [
        'Prendre des nouvelles d’un frère perdu de vue cette semaine.',
        'Éviter les polémiques stériles même en ayant raison.',
        'Invoquer en secret pour ses frères.',
      ],
      en: [
        'Reach out to reconnect with an old righteous brother this week.',
        'Drop fruitless arguments even when in the right.',
        'Pray for your brothers sincerely in sujood.',
      ],
    },
  },
];

export const SISTERS_CORNER_ITEMS: CornerGuidanceItem[] = [
  {
    id: 'sis-1',
    corner: 'sisters',
    topic: { ar: 'الحياء والحجاب', fr: 'Pudeur & Hijab', en: 'Modesty & Hijab' },
    title: {
      ar: 'كرامة المرأة المسلمة وفضيلة الحجاب والستر',
      fr: 'Dignité de la femme musulmane et mérite du Hijab',
      en: 'Dignity of the Muslim Woman and Virtue of Hijab',
    },
    guidance: {
      ar: 'الحجاب عبادةٌ تشرف بها المسلمة طاعةً لربها وصوناً لكرامتها؛ ومن شروطه الشرعية: استيعاب البدن، ألا يصف ولا يشف، وألا يكون زينةً في نفسه أمام الأجانب.',
      fr: 'Le Hijab est un acte d’adoration qui honore la croyante : ample, opaque et sobre devant les non-mahrams.',
      en: 'Hijab is an act of worship honoring the believing woman: covering properly, loose, opaque, and dignified.',
    },
    evidence: {
      ar: '﴿يَا أَيُّهَا النَّبِيُّ قُل لِّأَزْوَاجِكَ وَبَنَاتِكَ وَنِسَاءِ الْمُؤْمِنِينَ يُدْنِينَ عَلَيْهِنَّ مِن جَلَابِيبِهِنَّ﴾ — الأحزاب 59',
      fr: '« Ô Prophète ! Dis à tes épouses, à tes filles et aux femmes des croyants de ramener sur elles leurs grands voiles » — Coran 33:59',
      en: '"O Prophet, tell your wives and daughters and the women of the believers to draw their outer garments over themselves" — Quran 33:59',
    },
    actionItems: {
      ar: [
        'استحضار نية الطاعة والعبادة عند ارتداء الحجاب.',
        'التحلي بالحياء في القول والمشي والحضور الرقمي.',
        'الاقتداء بأمهات المؤمنين في العفاف والوقار.',
      ],
      fr: [
        'Renouveler l’intention d’adoration en portant le Hijab.',
        'Cultiver la pudeur dans la parole et en ligne.',
        'S’inspirer des Mères des croyants.',
      ],
      en: [
        'Renew sincere worship intention when wearing Hijab.',
        'Practice modesty in speech and online presence.',
        'Follow the example of the Mothers of the Believers.',
      ],
    },
  },
  {
    id: 'sis-2',
    corner: 'sisters',
    topic: { ar: 'عبادة المرأة', fr: 'Adoration de la femme', en: 'Women’s Worship' },
    title: {
      ar: 'أبواب الجنة الأربعة وصلاة المرأة في بيتها',
      fr: 'Les quatre portes du Paradis et la prière au foyer',
      en: 'The Four Gates of Paradise and Prayer at Home',
    },
    guidance: {
      ar: 'يسّر الله للمرأة طرق الأجر العظيم؛ فصلاة المرأة في بيتها أفضل لها وأعظم أجراً، مع جواز حضورها المسجد متسترةً متعقلةً غير متطيبة.',
      fr: 'Allah a facilité à la femme des voies immenses de récompense : sa prière chez elle est plus méritoire, tout en pouvant se rendre à la mosquée pudiquement.',
      en: 'Allah made immense reward easy for women: praying at home carries greater merit, while attending the masjid modestly remains permissible.',
    },
    evidence: {
      ar: '«إذا صلّت المرأة خمسها، وصامت شهرها، وحصّنت فرجها، وأطاعت بعلها دخلت من أي أبواب الجنة شاءت» — صحيح ابن حبان',
      fr: '« Si la femme accomplit ses cinq prières, jeûne son mois, préserve sa chasteté et respecte son époux, elle entrera au Paradis par la porte qu’elle voudra »',
      en: '"If a woman prays her five prayers, fasts her month, guards her chastity, and honors her husband, she enters Paradise through whichever gate she wishes"',
    },
    actionItems: {
      ar: [
        'تخصيص زاوية هادئة نظيفة للصلاة وتلاوة القرآن في البيت.',
        'المحافظة على السنن الرواتب وركعتي الضحى.',
        'إكثار الذكر أثناء أعمال المنزل فإنه يبارك الوقت.',
      ],
      fr: [
        'Aménager un coin calme et propre pour la prière et le Coran.',
        'Préserver les Sunnah Rawatib et la prière du Duha.',
        'Multiplier le Dhikr pendant les tâches quotidiennes.',
      ],
      en: [
        'Set aside a calm, clean corner at home for prayer and Quran.',
        'Keep Sunnah Rawatib and Duha prayer.',
        'Maintain constant Dhikr during daily household routines.',
      ],
    },
  },
  {
    id: 'sis-3',
    corner: 'sisters',
    topic: { ar: 'فقه المرأة', fr: 'Fiqh Féminin', en: 'Women’s Fiqh' },
    title: {
      ar: 'أحكام الحيض والنفاس في الصلاة والصيام والقرآن',
      fr: 'Règles des menstrues et lochies (Prière, Jeûne, Coran)',
      en: 'Rulings of Menstruation & Postnatal Period',
    },
    guidance: {
      ar: 'أجمع العلماء على أن الحائض والنفساء لا تصلي ولا تصوم؛ وتقضي الصوم دون الصلاة تخفيفاً ورحمةً من الله، ولها ذكر الله والدعاء وقراءة القرآن عن ظهر قلب أو من الهاتف/بحائل عند الحاجة (كما رجّح ابن باز وابن عثيمين في غير مس المصحف مباشرة).',
      fr: 'Durant les menstrues, la femme délaisse prière et jeûne ; elle rattrape le jeûne uniquement. Elle peut faire le Dhikr, l’invocation et lire le Coran sur écran ou sans contact direct du Mushaf.',
      en: 'During menstruation, prayer and fasting are suspended; only fasting is made up later. Dhikr, Dua, and reading Quran from memory or digital screen (without direct Mushaf contact) remain permissible.',
    },
    evidence: {
      ar: 'عن عائشة رضي الله عنها: «كان يصيبنا ذلك فنؤمر بقضاء الصوم ولا نؤمر بقضاء الصلاة» — متفق عليه',
      fr: 'Aïcha (رضي الله عنها) : « Il nous était ordonné de rattraper le jeûne, et non la prière » — Boukhari & Mouslim',
      en: 'Aisha (RA): "We were commanded to make up the fasts, and not commanded to make up the prayers" — Bukhari & Muslim',
    },
    actionItems: {
      ar: [
        'لا تغفل الحائض عن ورد الذكر والاستغفار والدعاء في أوقات الصلاة.',
        'المبادرة بقضاء أيام رمضان قبل دخول رمضان التالي.',
        'الاطلاع على فتاوى الشيخين في ركن الفتاوى للتفاصيل الدقيقة.',
      ],
      fr: [
        'Maintenir le Dhikr et les invocations aux heures de prière.',
        'Rattraper les jours de Ramadan avant le Ramadan suivant.',
        'Consulter la section Fatwas pour les cas détaillés.',
      ],
      en: [
        'Keep up Dhikr and Dua at prayer times.',
        'Complete Ramadan makeup fasts before the next Ramadan.',
        'Review the Fatwas section for specific scholar rulings.',
      ],
    },
  },
  {
    id: 'sis-4',
    corner: 'sisters',
    topic: { ar: 'التربية والبيت المسلم', fr: 'Éducation & Foyer', en: 'Motherhood & Home' },
    title: {
      ar: 'فضل الأم والمربية في صناعة جيل القرآن',
      fr: 'Le rôle noble de la mère dans l’éducation coranique',
      en: 'The Noble Role of Mothers in Raising Quranic Hearts',
    },
    guidance: {
      ar: 'الأم مدرسةٌ تُنشئ الأجيال على التوحيد والصدق وحب النبي ﷺ. والجنة تحت أقدام الأمهات تكريماً لصبرها وتضحيتها وحنانها في تربية الأبناء.',
      fr: 'La mère est une école qui éduque les générations sur l’Unicité, la sincérité et l’amour du Prophète ﷺ.',
      en: 'A mother is a school nurturing generations upon Tawhid, honesty, and love of the Prophet ﷺ.',
    },
    evidence: {
      ar: '«كلكم راعٍ وكلكم مسؤول عن رعيته... والمرأة راعية في بيت زوجها ومسؤولة عن رعيتها» — متفق عليه',
      fr: '« Chacun de vous est berger... et la femme est bergère dans le foyer et responsable de ceux dont elle a la charge »',
      en: '"Each of you is a shepherd... and the woman is a guardian in her household and accountable for her flock"',
    },
    actionItems: {
      ar: [
        'تحفيظ الأطفال قصار السور وأذكار النوم والصباح بلطف.',
        'الدعاء للأبناء بالصلاح في السجود وأوقات الإجابة.',
        'فتح ركن الأطفال في هذا التطبيق لقراءة قصة تربوية يومياً.',
      ],
      fr: [
        'Apprendre aux enfants les courtes sourates avec tendresse.',
        'Invoquer pour sa descendance durant la prosternation.',
        'Lire une histoire éducative chaque jour dans le Coin Enfants.',
      ],
      en: [
        'Teach kids short Surahs and bedtime Adhkar gently.',
        'Make Dua for your children in sujood.',
        'Use the Kids Corner daily for a faith or wisdom story.',
      ],
    },
  },
  {
    id: 'sis-5',
    corner: 'sisters',
    topic: { ar: 'العلم والصدقة', fr: 'Savoir & Charité', en: 'Knowledge & Charity' },
    title: {
      ar: 'الصحابيات العالمات وسباق الصدقة وصلة الرحم',
      fr: 'Les Compagnonnes savantes, la charité et les liens familiaux',
      en: 'Learned Female Companions, Charity & Kinship',
    },
    guidance: {
      ar: 'كانت نساء الصحابة يسألن عن دينهن بلا تردد، ويُفقن في سبيل الله من حُليّهن وأموالهن، ويحفظن ألسنتهن عن الغيبة وصلة أرحامهن.',
      fr: 'Les Compagnonnes interrogeaient sur leur religion, donnaient en aumône et préservaient les liens de parenté.',
      en: 'Female Companions actively sought sacred knowledge, gave generously in charity, and upheld family ties.',
    },
    evidence: {
      ar: '«يا معشر النساء تصدقن ولو من حليّكن» — متفق عليه',
      fr: '« Ô femmes, faites l’aumône, ne serait-ce que de vos bijoux » — Boukhari & Mouslim',
      en: '"O women, give in charity, even from your jewelry" — Bukhari & Muslim',
    },
    actionItems: {
      ar: [
        'مشاركة الصدقة ولو بالقليل للأيتام والأرامل والأسر المتعففة.',
        'وصل الجارات والرحم بكلمة طيبة أو هدية.',
        'طلب العلم النافع من مصادره الموثوقة.',
      ],
      fr: [
        'Donner régulièrement en aumône pour les orphelins et veuves.',
        'Visiter ou appeler proches et voisines avec bienveillance.',
        'Apprendre sa religion auprès de savants fiables.',
      ],
      en: [
        'Give regular Sadaqah to orphans and needy families.',
        'Keep warm ties with neighbors and relatives.',
        'Learn sacred knowledge from trusted scholars.',
      ],
    },
  },
  {
    id: 'sis-6',
    corner: 'sisters',
    topic: { ar: 'سكينة القلب', fr: 'Sérénité du Cœur', en: 'Peace of Heart' },
    title: {
      ar: 'إصلاح القلب وصون اللسان عن الغيبة والنميمة',
      fr: 'Préserver la langue de la médisance et apaiser le cœur',
      en: 'Guarding the Tongue and Cultivating Inner Peace',
    },
    guidance: {
      ar: 'المجالس النسائية الصالحة تذكر بالله وتنشر التفاؤل والستر؛ وأجمل زينة المرأة هي عفة لسانها ورضاها بقضاء الله وحسن ظنها بالناس.',
      fr: 'Les assemblées pieuses rappellent Allah et cultivent la pudeur de la langue et la sérénité.',
      en: 'Righteous gatherings remind of Allah and nurture dignified speech, contentment, and good assumptions.',
    },
    evidence: {
      ar: '«من كان يؤمن بالله واليوم الآخر فليقل خيراً أو ليصمت» — متفق عليه',
      fr: '« Que celui qui croit en Allah et au Jour dernier dise du bien ou se taise » — Boukhari & Mouslim',
      en: '"Whoever believes in Allah and the Last Day, let him speak good or remain silent" — Bukhari & Muslim',
    },
    actionItems: {
      ar: [
        'تغيير دفة أي مجلس فيه غيبة إلى ذكر أو موضوع نافع.',
        'تذكر نعم الله وشكرها صباحاً ومساءً.',
        'الحرص على صحبة الأخوات الصالحات المعينات على الطاعة.',
      ],
      fr: [
        'Orienter toute conversation vers des sujets utiles et bienveillants.',
        'Remercier Allah matin et soir pour Ses bienfaits.',
        'S’entourer de sœurs pieuses qui encouragent au bien.',
      ],
      en: [
        'Gently steer conversations away from gossip.',
        'Reflect on and thank Allah for blessings morning and evening.',
        'Seek righteous sisters who encourage goodness.',
      ],
    },
  },
  {
    id: 'sis-7',
    corner: 'sisters',
    topic: { ar: 'قيام الليل والذكر', fr: 'Prière nocturne & Dhikr', en: 'Night Prayer & Dhikr' },
    title: {
      ar: 'بهاء الوجه بنور الطاعة وقيام الليل ولو بركعتين',
      fr: 'La lumière de l’adoration et le Qiyam nocturne au foyer',
      en: 'Radiant Serenity through Night Prayer and Constant Dhikr',
    },
    guidance: {
      ar: 'مناجاة الله في جوف الليل وفي وقت السحر، والمحافظة على سيد الاستغفار والباقيات الصالحات تملأ قلب المرأة سكينةً وتفتح لها أبواب البركة في البيت والرزق والذرية.',
      fr: 'La prière de nuit et l’évocation d’Allah à l’aube illuminent le cœur de la croyante et attirent la bénédiction sur tout son foyer.',
      en: 'Intimate prayer in the quiet of night and pre-dawn Istighfar fill a woman’s heart with serenity and draw Barakah upon her household.',
    },
    evidence: {
      ar: '«رحم الله امرأةً قامت من الليل فصلت وأيقظت زوجها...» — رواه أبو داود والنسائي',
      fr: '« Qu’Allah fasse miséricorde à la femme qui se lève la nuit pour prier et réveille son époux... » — Abou Dawoud',
      en: '"May Allah have mercy on a woman who rises at night to pray and wakes her husband..." — Abu Dawud',
    },
    actionItems: {
      ar: [
        'ركعتان قبل الفجر ولو قصيرتان مع دعاء صادق.',
        'المحافظة على أذكار الصباح والمساء في موعدها.',
        'استغلال أوقات الانتظار بالتسبيح والصلاة على النبي ﷺ.',
      ],
      fr: [
        'Prier deux rak’ahs avant l’aube avec une invocation sincère.',
        'Préserver assidûment les Adhkar du matin et du soir.',
        'Remplir chaque instant libre de Tasbih et de Salawat.',
      ],
      en: [
        'Pray two quiet rak’ahs before Fajr with heartfelt Dua.',
        'Guard morning and evening Adhkar consistently.',
        'Fill waiting moments with Tasbih and Salawat.',
      ],
    },
  },
  {
    id: 'sis-8',
    corner: 'sisters',
    topic: { ar: 'المهارة والعطاء', fr: 'Savoir-faire & Générosité', en: 'Skill & Generosity' },
    title: {
      ar: 'عزة المسلمة بعلمها وإتقان شؤون بيتها وخدمة مجتمعها',
      fr: 'Épanouissement par le savoir, l’excellence et l’entraide',
      en: 'Empowerment Through Knowledge, Excellence, and Service',
    },
    guidance: {
      ar: 'كما كانت أم سليم وأسماء وخديجة رضي الله عنهن: قلبٌ معلق بالله، وعقلٌ راجحٌ بالتدبير، ويدٌ ممتدة بالخير للضعفاء، وحسن استثمارٍ للوقت فيما ينفع الدين والدنيا.',
      fr: 'À l’image d’Oumm Soulaym, Asma et Khadija : un cœur attaché à Allah, un foyer bien géré et une main généreuse envers les plus vulnérables.',
      en: 'Like Khadijah, Asma, and Umm Sulaym (RA): a heart anchored in Allah, wise household stewardship, and generous care for the vulnerable.',
    },
    evidence: {
      ar: '«خير النساء نساء ركبن الإبل، صالح نساء قريش، أحناه على ولد في صغره وأرعاه على زوج في ذات يده» — متفق عليه',
      fr: '« Les meilleures des femmes sont celles qui sont tendres envers leurs enfants et attentives aux biens de leur foyer » — Boukhari & Mouslim',
      en: '"The most loving to a child in infancy and the most careful over her household’s trust" — Bukhari & Muslim',
    },
    actionItems: {
      ar: [
        'ترتيب جدول أسبوعي يجمع بين ورد القرآن والبيت والراحة.',
        'إهداء كتاب أو فائدة يومية لقريباتك وصديقاتك.',
        'تخصيص صدقة خفية أسبوعية باسم الأسرة والأولاد.',
      ],
      fr: [
        'Organiser sa semaine entre Coran, foyer et repos.',
        'Offrir une sagesse ou un livre utile à ses proches.',
        'Donner une aumône discrète chaque semaine pour sa famille.',
      ],
      en: [
        'Balance your weekly schedule between Quran, home, and rest.',
        'Share a helpful book or daily benefit with friends and relatives.',
        'Give a weekly discreet charity on behalf of your family.',
      ],
    },
  },
  {
    id: 'sis-9',
    corner: 'sisters',
    topic: { ar: 'الزينة والضوابط', fr: 'Parure & Éthique', en: 'Adornment & Etiquette' },
    title: {
      ar: 'فقه الزينة والتجمل الحلال والحياء الرقمي',
      fr: 'Les règles de l’élégance licite et de la pudeur numérique',
      en: 'Etiquette of Lawful Adornment and Digital Modesty',
    },
    guidance: {
      ar: 'أباح الله للمرأة التزين في بيتها ولزوجها وأمام محارمها بما لم يخالف الفطرة، ونهى عن الغلو والتبرج أو كشف الصور الخاصة في منصات التواصل حفظاً لكرامتها ومقامها الرفيع.',
      fr: 'L’Islam valorise la beauté et le soin de soi dans le cadre licite du foyer, tout en préservant l’image et l’intimité de la croyante sur les réseaux.',
      en: 'Islam honors beauty and self-care within lawful boundaries at home while safeguarding a believing woman’s dignity and privacy online.',
    },
    evidence: {
      ar: '«إن الله جميل يحب الجمال» — رواه مسلم · «الحياء لا يأتي إلا بخير» — متفق عليه',
      fr: '« Allah est Beau et aime la beauté » — Mouslim · « La pudeur n’apporte que le bien »',
      en: '"Allah is Beautiful and loves beauty" — Muslim · "Modesty brings nothing except good" — Bukhari & Muslim',
    },
    actionItems: {
      ar: [
        'الحفاظ على خصوصية الصور والمنشورات عبر الشبكات.',
        'الاهتمام بالنظافة والطيب في البيت والابتعاد عن الوصل والنمص المحرم.',
        'التوازن والبساطة في المظهر دون إسراف أو تكلف.',
      ],
      fr: [
        'Protéger la confidentialité de ses photos et publications en ligne.',
        'Soigner élégance et parfum au foyer tout en évitant les interdits.',
        'Privilégier simplicité et équilibre sans excès ni ostentation.',
      ],
      en: [
        'Protect personal photos and privacy on social platforms.',
        'Maintain neatness and fragrance at home while avoiding prohibited alterations.',
        'Choose dignified simplicity without extravagance.',
      ],
    },
  },
  {
    id: 'sis-10',
    corner: 'sisters',
    topic: { ar: 'بر الوالدين والرحم', fr: 'Piété filiale & Liens', en: 'Honoring Parents & Kin' },
    title: {
      ar: 'صلة الوالدين وإدخال السرور عليهما بعد الزواج وقبله',
      fr: 'Honorer ses parents et chérir les liens de parenté à chaque étape',
      en: 'Honoring Parents and Cherishing Family Bonds in Every Stage',
    },
    guidance: {
      ar: 'يبقى بر الأم والأب وأخواتك وأرحامك باباً عظيماً للجنة والبركة؛ فكلمة طيبة، وزيارة لطيفة، وهدية متواضعة، والدعاء لهما في كل صلاة تحفظ المودة عبر الأجيال.',
      fr: 'Rester attentionnée envers ses parents et ses proches avant comme après le mariage attire la bénédiction et perpétue l’affection.',
      en: 'Continuous kindness toward parents and siblings—before and after marriage—preserves Barakah, love, and intergenerational mercy.',
    },
    evidence: {
      ar: '﴿وَقَضَىٰ رَبُّكَ أَلَّا تَعْبُدُوا إِلَّا إِيَّاهُ وَبِالْوَالِدَيْنِ إِحْسَانًا﴾ — الإسراء 23',
      fr: '« Et ton Seigneur a décrété : n’adorez que Lui ; et marquez de la bonté envers les père et mère » — Coran 17:23',
      en: '"And your Lord has decreed that you not worship except Him, and to parents, good treatment" — Quran 17:23',
    },
    actionItems: {
      ar: [
        'السؤال الصادق عن الوالدين يومياً والاطمئنان على صحتهما.',
        'الدعاء لهما: «رب ارحمهما كما ربياني صغيرا».',
        'غرس احترام الأجداد والأقارب في قلوب الأبناء.',
      ],
      fr: [
        'Prendre des nouvelles sincères des parents chaque jour.',
        'Réciter : « Seigneur, fais-leur miséricorde comme ils m’ont élevée ».',
        'Transmettre le respect des grands-parents aux enfants.',
      ],
      en: [
        'Check sincerely on your parents’ health and comfort every day.',
        'Make Dua: "My Lord, have mercy upon them as they brought me up."',
        'Instill love and respect for grandparents in your children.',
      ],
    },
  },
  {
    id: 'sis-11',
    corner: 'sisters',
    topic: { ar: 'الصحة والعافية', fr: 'Santé & Bien-être', en: 'Women’s Health & Wellness' },
    title: {
      ar: 'العناية بصحة المرأة المسلمة والتغذية المتوازنة والنشاط',
      fr: 'Vitalité, nutrition équilibrée et bien-être corporel',
      en: 'Caring for Physical Health, Balanced Nutrition & Energy',
    },
    guidance: {
      ar: 'جسدك أمانة تعينك على القيام والتربية وصناعة الأجيال؛ احرصي على موازنة الحديد وفيتامين D والكالسيوم، والمشي اليومي وشرب الماء الكافي بعيداً عن الحميات القاسية.',
      fr: 'Votre santé est une bénédiction précieuse : veillez au fer, vitamine D, hydratation et marche douce sans régimes extrêmes.',
      en: 'Your strength supports worship and family care: safeguard iron, vitamin D, calcium, hydration, and daily walking without crash diets.',
    },
    evidence: {
      ar: '«إن لبدنك عليك حقاً» — رواه البخاري',
      fr: '« Ton corps a certes un droit sur toi » — Boukhari',
      en: '"Your body certainly has a right over you." — Sahih al-Bukhari',
    },
    actionItems: {
      ar: [
        'استخدام برنامج حساب السعرات والاحتياج اليومي المدمج في هذا الركن.',
        'المشي 30 دقيقة يومياً في وقت مناسب وبحشمة مريحة.',
        'تقليل السكريات المصنعة واستبدالها بالتمر والفواكه والتلبينة.',
      ],
      fr: [
        'Calculer vos besoins nutritionnels dans le module Santé ci-dessus.',
        'Marcher 30 minutes par jour régulièrement.',
        'Remplacer le sucre raffiné par dattes, fruits et Talbina.',
      ],
      en: [
        'Use the integrated Health & Calorie calculator inside this corner.',
        'Walk 30 minutes daily and track hydration.',
        'Swap refined sweets for dates, nuts, and soothing Talbina.',
      ],
    },
  },
  {
    id: 'sis-12',
    corner: 'sisters',
    topic: { ar: 'إدارة البيت والسكينة', fr: 'Foyer & Sérénité', en: 'Peaceful Home Stewardship' },
    title: {
      ar: 'البركة في تدبير البيت: النظام، القناعة، والرحمة الأسرية',
      fr: 'Gérer son foyer avec sagesse, ordre et sérénité',
      en: 'Bringing Barakah to Home Management & Tranquility',
    },
    guidance: {
      ar: 'البيت المسلم واحة سكينة يتنفس فيها الزوج والأبناء طمأنينة؛ ابدئي صباحك بالتسبيح والتحميد والتكبير عند النوم، ونظمي المهام بذكاء بعيداً عن الكمال المرهق.',
      fr: 'Le foyer musulman est un havre de paix : commencez tôt avec le dhikr du coucher (33/33/34) et organisez les tâches avec douceur.',
      en: 'A Muslim home thrives on warmth rather than stressful perfectionism; recite Tasbih Fatimah before sleep and organize calmly.',
    },
    evidence: {
      ar: 'وصية النبي ﷺ لفاطمة وعلي رضي الله عنهما بالتسبيح 33 والتحميد 33 والتكبير 34 عند المنام — متفق عليه',
      fr: 'Recommandation du Prophète ﷺ à Fatima (33 SubhanAllah, 33 Alhamdulillah, 34 Allahu Akbar) au coucher — Boukhari & Mouslim',
      en: 'The Prophet’s ﷺ gift to Fatimah: 33 SubhanAllah, 33 Alhamdulillah, 34 Allahu Akbar at bedtime — Bukhari & Muslim',
    },
    actionItems: {
      ar: [
        'المحافظة على تسبيح فاطمة رضي الله عنها (33/33/34) قبل النوم طلباً للقوة.',
        'إعداد وجبات أسبوعية بسيطة توفر الوقت والجهد والمال.',
        'جعل ركن هادئ في البيت للمصحف والذكر الجماعي.',
      ],
      fr: [
        'Réciter le Tasbih de Fatima avant de dormir pour renouveler ses forces.',
        'Planifier les repas de la semaine avec simplicité.',
        'Aménager un coin prière calme et accueillant.',
      ],
      en: [
        'Recite Tasbih Fatimah (33/33/34) nightly for physical strength.',
        'Plan simple weekly wholesome meals to reduce daily stress.',
        'Keep a dedicated serene corner at home for Quran.',
      ],
    },
  },
  {
    id: 'sis-13',
    corner: 'sisters',
    topic: { ar: 'حفظ القرآن والعلم', fr: 'Coran & Science utile', en: 'Quran & Sacred Learning' },
    title: {
      ar: 'مشروع الأخت الحافظة: التدرج الذكي ومراجعة الأمهات',
      fr: 'Parcours de mémorisation pour la sœur occupée',
      en: 'Smart Daily Quran Memorization for Busy Women',
    },
    guidance: {
      ar: 'حتى مع انشغال البيت والعمل والدراسة، خمس دقائق مع الآية التي تكررينها أثناء التحضير أو المشي تصنع حفظاً راسخاً على مدار العام.',
      fr: 'Même avec un emploi du temps chargé, 5 minutes ciblées et l’écoute répétée bâtissent une mémorisation solide sur l’année.',
      en: 'Even amidst home or work duties, repeating 5 verses daily while commuting or preparing meals builds lasting Hifz.',
    },
    evidence: {
      ar: '«يُقال لصاحب القرآن: اقرأ وارتقِ ورتل كما كنت ترتل في الدنيا» — رواه أبو داود والترمذي',
      fr: '« Il sera dit au compagnon du Coran : Lis, élève-toi et récite avec mesure » — Tirmidhi',
      en: '"It will be said to the companion of the Quran: Recite and ascend..." — Abu Dawud & Tirmidhi',
    },
    actionItems: {
      ar: [
        'تحديد هدف الأسطر اليومي في جدول الحفظ بهذا الركن.',
        'سماع السورة المقررة عبر قارئ المصحف المعلم أثناء الأعمال المنزلية.',
        'تعليم سورة قصيرة للأطفال أو الصغار صدقةً جارية.',
      ],
      fr: [
        'Fixer un objectif réaliste dans le planificateur de Hifz.',
        'Écouter le récitateur enseignant pendant les tâches quotidiennes.',
        'Transmettre une sourate aux plus jeunes.',
      ],
      en: [
        'Set a realistic daily Hifz target inside this corner’s planner.',
        'Listen to Al-Muallim recitations during daily routines.',
        'Teach a short Surah to younger family members.',
      ],
    },
  },
  {
    id: 'sis-14',
    corner: 'sisters',
    topic: { ar: 'القدوات الصالحات', fr: 'Modèles féminins', en: 'Inspiring Female Role Models' },
    title: {
      ar: 'سير الصحابيات والفقيهات: علمٌ وبذلٌ وعزةُ نفس',
      fr: 'Sagesse des Sahabiyat et savantes de l’Islam',
      en: 'Following the Sahabiyat: Scholarship, Courage & Grace',
    },
    guidance: {
      ar: 'من خديجة أم المؤمنين في نصرتها، وعائشة في فقهها وروايتها، وأم سلمة في حكمتها، وأسماء في ثباتها — تتعلم المسلمة توازن الدين والعلم والأنوثة الكريمة.',
      fr: 'De Khadija à Aïcha et Oum Salama, puisez courage, lucidité et dignité dans l’héritage des croyantes illustres.',
      en: 'From Khadijah’s loyalty to Aishah’s scholarship and Umm Salamah’s wisdom, draw timeless strength and dignity.',
    },
    evidence: {
      ar: '﴿وَالْمُؤْمِنُونَ وَالْمُؤْمِنَاتُ بَعْضُهُمْ أَوْلِيَاءُ بَعْضٍ يَأْمُرُونَ بِالْمَعْرُوفِ﴾ — التوبة 71',
      fr: '« Les croyants et les croyantes sont alliés les uns des autres ; ils ordonnent le convenable » — Coran 9:71',
      en: '"The believing men and believing women are allies of one another..." — Quran 9:71',
    },
    actionItems: {
      ar: [
        'قراءة سيرة صحابية جليلة كل أسبوع من المكتبة الشاملة.',
        'استخلاص خلق عملي واحد من كل سيرة لتطبيقه في الأسرة.',
        'مشاركة الفائدة مع الأخوات والبنات في جلسة أسبوعية.',
      ],
      fr: [
        'Lire chaque semaine la biographie d’une Sahabiya dans la bibliothèque.',
        'Appliquer une qualité tirée de sa vie.',
        'Partager ces enseignements en famille.',
      ],
      en: [
        'Read one Sahabiyah biography weekly from the Knowledge Library.',
        'Apply one character trait from her life.',
        'Discuss lessons with daughters or sisters.',
      ],
    },
  },
  {
    id: 'sis-15',
    corner: 'sisters',
    topic: { ar: 'العفة والحياء الرقمي', fr: 'Pudeur numérique', en: 'Digital Modesty & Wisdom' },
    title: {
      ar: 'صيانة الخصوصية والحياء في وسائل التواصل والصور',
      fr: 'Préserver sa pudeur et sa vie privée sur les réseaux',
      en: 'Guarding Dignity, Privacy & Heart Peace Online',
    },
    guidance: {
      ar: 'الحرص على الخصوصية وعدم نشر التفاصيل العائلية يحفظ البيت من العين والانكشاف، ويُبقي قلب المؤمنة عامراً بالرضا والقناعة بعيداً عن المقارنات المزيفة.',
      fr: 'Protéger son intimité familiale des réseaux sociaux préserve du regard envieux et garde le cœur en paix.',
      en: 'Protecting family privacy from public social feeds guards against comparison anxiety and keeps hearts content.',
    },
    evidence: {
      ar: '«الحياء لا يأتي إلا بخير» — متفق عليه',
      fr: '« La pudeur n’apporte que le bien » — Boukhari & Mouslim',
      en: '"Modesty brings nothing except goodness." — Bukhari & Muslim',
    },
    actionItems: {
      ar: [
        'قصر مشاركة الصور والمناسبات الخاصة على المحارم والأهل الثقات.',
        'متابعة الحسابات العلمية والنافعة وإلغاء ما يثير المقارنة والهم.',
        'تخصيص ساعة يومية للقرآن والأسرة دون هاتف.',
      ],
      fr: [
        'Réserver les photos personnelles au cercle familial proche.',
        'Suivre uniquement des contenus instructifs et apaisants.',
        'Instaurer 1 heure sans écran pour la famille et le Coran.',
      ],
      en: [
        'Keep personal photos strictly within trusted close family circles.',
        'Curate social feeds toward beneficial learning only.',
        'Dedicate one daily phone-free hour to family and Quran.',
      ],
    },
  },
];

export const FATWAS_COLLECTION: FatwaItem[] = [
  {
    id: 'fatwa-baz-1',
    scholar: 'ibn_baz',
    category: 'aqidah',
    question: {
      ar: 'ما حكم تعليق التمائم والحروز لدفع العين أو المرض؟',
      fr: 'Quel est le jugement sur le port d’amulettes contre le mauvais œil ?',
      en: 'What is the ruling on wearing amulets to ward off the evil eye or illness?',
    },
    answer: {
      ar: 'لا يجوز تعليق التمائم ولا الحروز ولا الخيوط ولا الخرز لدفع البلاء أو رفعه، سواء كانت من القرآن أو غيره؛ فالقرآن نزل للتلاوة والتدبر والرقية الشرعية المباشرة، وتعليق التمائم ذريعة للشرك والاعتماد على غير الله.',
      fr: 'Il n’est pas permis de porter des amulettes ou talismans, même contenant des versets, pour repousser le mal. La guérison se cherche par la Roqya légitime directe et l’invocation d’Allah seul.',
      en: 'Wearing amulets or charms to repel harm is impermissible, even if inscribed with Quranic verses. Seek protection solely from Allah through authentic Ruqyah and Adhkar.',
    },
    evidence: {
      ar: '«من تعلّق تميمةً فلا أتم الله له» — رواه أحمد · «إن الرقى والتمائم والتِّوَلة شرك» — رواه أبو داود',
      fr: '« Les talismans et amulettes relèvent du polythéisme » — Abou Dawoud & Ahmad',
      en: '"Amulets and charms are a form of association (Shirk)" — Abu Dawud & Ahmad',
    },
    source: {
      ar: 'فتاوى الشيخ عبد العزيز بن باز — مجموع الفتاوى (ج1)',
      fr: 'Cheikh Ibn Baz — Majmou’ al-Fatawa (Vol. 1)',
      en: 'Sheikh Ibn Baz — Majmu’ al-Fatawa (Vol. 1)',
    },
  },
  {
    id: 'fatwa-uth-1',
    scholar: 'ibn_uthaymeen',
    category: 'aqidah',
    question: {
      ar: 'ما معنى التوكل الصحيح على الله وهل ينافي الأخذ بالأسباب؟',
      fr: 'Qu’est-ce que la véritable confiance en Allah (Tawakkul) ?',
      en: 'What is true reliance upon Allah (Tawakkul) and does it contradict taking practical means?',
    },
    answer: {
      ar: 'التوكل الصحيح هو صدق اعتماد القلب على الله في جلب المنافع ودفع المضار، مع فعل الأسباب المشروعة التي أمر الله بها. ففعل السبب مع تعليق القلب بالله هو عين التوكل؛ أما ترك الأسباب فعجز وتواكل.',
      fr: 'Le Tawakkul réunit deux éléments : s’en remettre sincèrement à Allah par le cœur tout en accomplissant les causes licites. Agir sans s’y attacher du cœur est la voie juste.',
      en: 'True Tawakkul combines wholehearted reliance upon Allah with taking lawful practical steps. Abandoning means is negligence, while relying on means alone without Allah is a deficiency in faith.',
    },
    evidence: {
      ar: '﴿وَعَلَى اللَّهِ فَتَوَكَّلُوا إِن كُنتُم مُّؤْمِنِينَ﴾ · «اعقلها وتوكل» — رواه الترمذي',
      fr: '« Attache-la puis place ta confiance en Allah » — At-Tirmidhi',
      en: '"Tie your camel first, then trust in Allah" — At-Tirmidhi',
    },
    source: {
      ar: 'فتاوى الشيخ محمد بن صالح العثيمين — شرح رياض الصالحين',
      fr: 'Cheikh Ibn Uthaymeen — Charh Riyad as-Salihin',
      en: 'Sheikh Ibn Uthaymeen — Explanation of Riyad as-Salihin',
    },
  },
  {
    id: 'fatwa-baz-2',
    scholar: 'ibn_baz',
    category: 'prayer',
    question: {
      ar: 'من نسي صلاةً أو نام عنها حتى خرج وقتها، متى وكيف يقضيها؟',
      fr: 'Quand et comment rattraper une prière oubliée ou manquée par sommeil ?',
      en: 'When and how does one make up a prayer missed due to oversleeping or forgetfulness?',
    },
    answer: {
      ar: 'يجب عليه أن يبادر بصلاتها فوراً متى استيقظ أو ذكرها، مرتبةً على حسب الفوائت إن تعددت، ولا يؤخرها إلى مثل وقتها من الغد؛ لأن وقتها في حقه هو حين ذكرها.',
      fr: 'Il doit l’accomplir immédiatement dès le réveil ou le souvenir, dans l’ordre chronologique si plusieurs ont été manquées, sans attendre le lendemain.',
      en: 'He must pray it immediately upon waking or remembering, in order if multiple were missed, without delaying it to the next day.',
    },
    evidence: {
      ar: '«من نسي صلاةً أو نام عنها فكفارتها أن يصليها إذا ذكرها» — متفق عليه',
      fr: '« Quiconque oublie une prière ou dort et la manque, son expiation est de la prier dès qu’il s’en souvient » — Boukhari & Mouslim',
      en: '"Whoever forgets a prayer or sleeps past it, its expiation is to pray it when he remembers it" — Bukhari & Muslim',
    },
    source: {
      ar: 'فتاوى الشيخ ابن باز — نور على الدرب',
      fr: 'Cheikh Ibn Baz — Nour ‘ala ad-Darb',
      en: 'Sheikh Ibn Baz — Nur ‘ala ad-Darb',
    },
  },
  {
    id: 'fatwa-uth-2',
    scholar: 'ibn_uthaymeen',
    category: 'prayer',
    question: {
      ar: 'ما حكم سجود السهو ومتى يكون قبل السلام ومتى يكون بعده؟',
      fr: 'Quand effectuer la prosternation de distraction (Sujud as-Sahw) ?',
      en: 'When is the prostration of forgetfulness (Sujud as-Sahw) done before vs. after Salam?',
    },
    answer: {
      ar: 'أسباب سجود السهو ثلاثة: الزيادة، والنقص، والشك. فإذا كان السجود عن نقص (كترك التشهد الأول) سجد قبل السلام؛ وإذا كان عن زيادة (كزيادة ركعة سهواً) سجد بعد السلام؛ وإذا شك وبنى على اليقين (الأقل) سجد قبل السلام، وإن غلب على ظنه أحد الاحتمالين سجد بعد السلام.',
      fr: 'Pour un oubli (omission), on se prosterne avant le Salam ; pour un ajout involontaire, après le Salam ; en cas de doute tranché par la certitude (le moindre), avant le Salam.',
      en: 'If due to omission (e.g., skipping the first Tashahhud), prostrate before Salam; if due to addition, after Salam; if due to doubt relying on certainty (the lesser number), before Salam.',
    },
    evidence: {
      ar: 'حديث ذي اليدين وحديث عبد الله بن بحينة — متفق عليهما',
      fr: 'Hadiths authentiques rapportés dans Al-Boukhari et Mouslim',
      en: 'Authentic narrations in Sahih al-Bukhari and Sahih Muslim',
    },
    source: {
      ar: 'رسالة سجود السهو — الشيخ محمد بن صالح العثيمين',
      fr: 'Épître sur Sujud as-Sahw — Cheikh Ibn Uthaymeen',
      en: 'Treatise on Sujud as-Sahw — Sheikh Ibn Uthaymeen',
    },
  },
  {
    id: 'fatwa-baz-3',
    scholar: 'ibn_baz',
    category: 'tahara',
    question: {
      ar: 'ما حكم المسح على الجوارب العادية (الشراب) في الوضوء؟',
      fr: 'Est-il permis d’essuyer sur les chaussettes ordinaires lors des ablutions ?',
      en: 'Is wiping over regular socks permissible during Wudu?',
    },
    answer: {
      ar: 'يجوز المسح على الجوارب الصفيقة الساترة للكعبين إذا لبسهما على طهارة كاملة، لمدة يوم وليلة للمقيم (24 ساعة) وثلاثة أيام بلياليها للمسافر (72 ساعة) وتبدأ المدة من أول مسحة بعد الحدث.',
      fr: 'Oui, il est permis d’essuyer sur des chaussettes épaisses couvrant les chevilles si elles ont été enfilées en état de pureté : 24h pour le résident, 72h pour le voyageur, à compter du premier essuyage.',
      en: 'Yes, wiping over thick socks covering the ankles is permissible if put on in complete purity: 24 hours for residents and 72 hours for travelers, starting from the first wipe after breaking Wudu.',
    },
    evidence: {
      ar: '«جعل رسول الله ﷺ للمقيم يوماً وليلة وللمسافر ثلاثة أيام ولياليهن» — رواه مسلم',
      fr: '« Le Prophète ﷺ a fixé un jour et une nuit pour le résident et trois jours pour le voyageur » — Mouslim',
      en: '"The Prophet ﷺ appointed one day and night for the resident and three days and nights for the traveler" — Sahih Muslim',
    },
    source: {
      ar: 'مجموع فتاوى الشيخ ابن باز (ج10)',
      fr: 'Majmou’ al-Fatawa Cheikh Ibn Baz (Vol. 10)',
      en: 'Majmu’ al-Fatawa Sheikh Ibn Baz (Vol. 10)',
    },
  },
  {
    id: 'fatwa-uth-3',
    scholar: 'ibn_uthaymeen',
    category: 'tahara',
    question: {
      ar: 'ما حكم من شك هل انتقض وضوؤه أم لا؟',
      fr: 'Que faire si l’on doute d’avoir perdu ses ablutions ?',
      en: 'What is the ruling if someone doubts whether their Wudu was broken?',
    },
    answer: {
      ar: 'القاعدة الفقهية الكبرى أن «اليقين لا يزول بالشك». فمن تيقن الطهارة ثم شك في الحدث فهو على طهارته ولا يعيد الوضوء حتى يتيقن الحدث يقيناً لا شك فيه.',
      fr: 'La règle d’or est que « la certitude ne disparaît pas par le doute ». Celui qui était pur avec certitude reste pur tant qu’il n’a pas la certitude d’avoir rompu ses ablutions.',
      en: 'The golden juristic principle is "Certainty is not removed by doubt." Whoever was certainly in Wudu remains pure until certain it broke.',
    },
    evidence: {
      ar: '«لا ينصرف حتى يسمع صوتاً أو يجد ريحاً» — متفق عليه',
      fr: '« Qu’il ne quitte pas sa prière tant qu’il n’entend pas un son ou ne sent pas une odeur » — Boukhari & Mouslim',
      en: '"Do not leave prayer unless you hear a sound or detect an odor" — Bukhari & Muslim',
    },
    source: {
      ar: 'الشرح الممتع على زاد المستقنع — الشيخ ابن عثيمين',
      fr: 'Ach-Charh al-Moumti’ — Cheikh Ibn Uthaymeen',
      en: 'Al-Sharh al-Mumti’ — Sheikh Ibn Uthaymeen',
    },
  },
  {
    id: 'fatwa-baz-4',
    scholar: 'ibn_baz',
    category: 'fasting',
    question: {
      ar: 'ما حكم من أكل أو شرب ناسياً في نهار رمضان أو صيام التطوع؟',
      fr: 'Quel est le jugement pour celui qui mange ou boit par oubli en jeûnant ?',
      en: 'What is the ruling on eating or drinking out of forgetfulness while fasting?',
    },
    answer: {
      ar: 'صومه صحيح تام ولا قضاء عليه ولا كفارة، سواء كان الصوم فرضاً أو نفلاً؛ متى تذكر فليُمسك فوراً وليتم صومه فإنما أطعمه الله وسقاه.',
      fr: 'Son jeûne reste entièrement valide sans rattrapage ni expiation, qu’il soit obligatoire ou surérogatoire, dès lors qu’il s’arrête immédiatement au moment du rappel.',
      en: 'His fast remains completely valid with no makeup or expiation, whether obligatory or voluntary, provided he stops as soon as he remembers.',
    },
    evidence: {
      ar: '«من نسي وهو صائم فأكل أو شرب فليتم صومه فإنما أطعمه الله وسقاه» — متفق عليه',
      fr: '« Quiconque oublie en jeûnant et mange ou boit, qu’il achève son jeûne car c’est Allah qui l’a nourri et abreuvé »',
      en: '"Whoever forgets while fasting and eats or drinks, let him complete his fast, for Allah has fed and given him drink"',
    },
    source: {
      ar: 'مجموع فتاوى الشيخ ابن باز (ج15)',
      fr: 'Majmou’ al-Fatawa Cheikh Ibn Baz (Vol. 15)',
      en: 'Majmu’ al-Fatawa Sheikh Ibn Baz (Vol. 15)',
    },
  },
  {
    id: 'fatwa-uth-4',
    scholar: 'ibn_uthaymeen',
    category: 'fasting',
    question: {
      ar: 'هل يفسد الصوم باستعمال السواك أو معجون الأسنان أو بخاخ الربو؟',
      fr: 'Le Siwak, le dentifrice ou l’inhalateur contre l’asthme rompent-ils le jeûne ?',
      en: 'Do Siwak, toothpaste, or asthma inhalers break the fast?',
    },
    answer: {
      ar: 'السواك سنة للصائم في أول النهار وآخره. ومعجون الأسنان لا يفطر ما لم يُبتلع شيء منه إلى الحلق والأحوط تركه لليل. وبخاخ الربو لا يفطر لأنه غاز دوائي يصل إلى الرئتين لا طعام ولا شراب.',
      fr: 'Le Siwak est Sunnah toute la journée. Le dentifrice ne rompt pas si rien n’est avalé. L’inhalateur d’asthme ne rompt pas le jeûne car il s’agit d’un gaz médicinal pulmonaire.',
      en: 'Siwak is Sunnah all day. Toothpaste does not break the fast unless swallowed. Asthma inhalers do not break the fast as they deliver medicine to the lungs, not nourishment.',
    },
    evidence: {
      ar: 'حديث عامر بن ربيعة وفتاوى الصيام — فتاوى أركان الإسلام',
      fr: 'Fatawa Arkan al-Islam — Cheikh Ibn Uthaymeen',
      en: 'Fatawa Arkan al-Islam — Sheikh Ibn Uthaymeen',
    },
    source: {
      ar: 'فتاوى أركان الإسلام — الشيخ ابن عثيمين',
      fr: 'Cheikh Ibn Uthaymeen — Fatawa Arkan al-Islam',
      en: 'Sheikh Ibn Uthaymeen — Fatawa Arkan al-Islam',
    },
  },
  {
    id: 'fatwa-baz-5',
    scholar: 'ibn_baz',
    category: 'zakat',
    question: {
      ar: 'ما شروط وجوب زكاة المال وكيف تُحسب؟',
      fr: 'Quelles sont les conditions et le calcul de la Zakat sur l’épargne ?',
      en: 'What are the conditions and calculation for Zakat on monetary savings?',
    },
    answer: {
      ar: 'تجب الزكاة في النقود إذا بلغت النصاب (ما يعادل 85 غراماً من الذهب عيار 24 أو 595 غراماً من الفضة، والأحظ للفقراء الأخذ بالأقل) وحال عليها الحول الهجري؛ ومقدارها ربع العشر (2.5٪)، وتُصرف في مصارفها الثمانية ومن أولاهم اليتامى والفقراء والمساكين.',
      fr: 'La Zakat est due dès que l’épargne atteint le Nisab (équivalent de 85g d’or ou 595g d’argent) et reste une année lunaire entière : le taux est de 2,5 %, destiné en priorité aux pauvres, nécessiteux et orphelins.',
      en: 'Zakat is obligatory when savings reach the Nisab (85g gold or 595g silver) and a full Hijri year passes: the rate is 2.5%, distributed to the eight categories, foremost the poor, needy, and orphans.',
    },
    evidence: {
      ar: '﴿إِنَّمَا الصَّدَقَاتُ لِلْفُقَرَاءِ وَالْمَسَاكِينِ...﴾ — التوبة 60 · حديث معاذ بن جبل',
      fr: '« Les aumônes sont destinées aux pauvres et aux nécessiteux... » — Coran 9:60',
      en: '"Charities are only for the poor and the needy..." — Quran 9:60',
    },
    source: {
      ar: 'فتاوى الشيخ ابن باز — كتاب الزكاة (ج14)',
      fr: 'Cheikh Ibn Baz — Kitab az-Zakat (Vol. 14)',
      en: 'Sheikh Ibn Baz — Book of Zakat (Vol. 14)',
    },
  },
  {
    id: 'fatwa-uth-5',
    scholar: 'ibn_uthaymeen',
    category: 'zakat',
    question: {
      ar: 'هل يجوز دفع الزكاة والصدقة للأقارب الفقراء أو كفالة اليتيم؟',
      fr: 'Peut-on verser la Zakat à des proches pauvres ou pour un orphelin ?',
      en: 'Can Zakat and charity be given to needy relatives or orphan sponsorship?',
    },
    answer: {
      ar: 'نعم، دفع الزكاة للقريب الفقير الذي لا تلزمك نفقته (كالأخ، العم، الخال، ابن الأخ اليتيم) أفضل من إعطائها لغيره؛ لأنها صدقة وصلة، بشرط ألا تكون الزكاة لوالديك أو أولادك الذين تجب عليك نفقتهم، أما الصدقة المستحبة فجائزة للجميع.',
      fr: 'Oui, donner la Zakat à un proche nécessiteux dont la charge ne vous incombe pas (frère, oncle, neveu orphelin) est doublement récompensé : aumône et lien de parenté.',
      en: 'Yes, giving Zakat to a poor relative whom you are not obliged to support (sibling, uncle, orphaned nephew) brings double reward: charity and upholding kinship.',
    },
    evidence: {
      ar: '«الصدقة على المسكين صدقة، وعلى ذي الرحم ثنتان: صدقة وصلة» — رواه الترمذي والنسائي',
      fr: '« L’aumône au pauvre est une aumône, mais au proche elle en vaut deux : aumône et lien familial »',
      en: '"Charity to a needy person is charity, and to a relative is two: charity and keeping family ties"',
    },
    source: {
      ar: 'فتاوى الشيخ ابن عثيمين — مجموع الفتاوى (ج18)',
      fr: 'Cheikh Ibn Uthaymeen — Majmou’ al-Fatawa (Vol. 18)',
      en: 'Sheikh Ibn Uthaymeen — Majmu’ al-Fatawa (Vol. 18)',
    },
  },
  {
    id: 'fatwa-baz-6',
    scholar: 'ibn_baz',
    category: 'family',
    question: {
      ar: 'ما حكم قراءة المرأة للقرآن من الجوال أو المصحف أثناء العذر الشرعي؟',
      fr: 'La femme en période d’indisposition peut-elle lire le Coran sur téléphone ?',
      en: 'May a menstruating woman read the Quran from a phone or digital screen?',
    },
    answer: {
      ar: 'الأظهر من قولي العلماء جواز قراءة الحائض للقرآن عن ظهر قلب أو من شاشة الجوال دون مسّ المصحف الورقي مباشرة، أو باستخدام حائل نظيف عند الحاجة للتعلم والتعليم أو خشية النسيان.',
      fr: 'Selon l’avis prépondérant de Cheikh Ibn Baz, la femme peut lire le Coran de mémoire ou sur écran de téléphone sans toucher directement le Mushaf papier.',
      en: 'According to Sheikh Ibn Baz’s prevailing view, a menstruating woman may recite Quran from memory or read from a phone screen without directly touching the paper Mushaf.',
    },
    evidence: {
      ar: 'لعدم ثبوت نهي صريح صحيح عن القراءة بدون مسّ المصحف — مجموع فتاوى ابن باز',
      fr: 'Majmou’ al-Fatawa Cheikh Ibn Baz (Vol. 10)',
      en: 'Majmu’ al-Fatawa Sheikh Ibn Baz (Vol. 10)',
    },
    source: {
      ar: 'مجموع فتاوى الشيخ ابن باز (ج10 / ج24)',
      fr: 'Cheikh Ibn Baz — Majmou’ al-Fatawa (Vol. 10)',
      en: 'Sheikh Ibn Baz — Majmu’ al-Fatawa (Vol. 10)',
    },
  },
  {
    id: 'fatwa-uth-6',
    scholar: 'ibn_uthaymeen',
    category: 'family',
    question: {
      ar: 'كيف تكون معاملة الزوجين لبعضهما في ضوء السنة النبوية؟',
      fr: 'Comment les époux doivent-ils se traiter selon la Sunnah ?',
      en: 'How should husband and wife treat each other according to the Sunnah?',
    },
    answer: {
      ar: 'يقوم الزواج المسلم على المودة والرحمة والمعاشرة بالمعروف؛ فعلى الزوج الإحسان والنفقة والرفق والتغافل عن الهفوات، وعلى الزوجة حسن التبعل وحفظ البيت والاحترام المتبادل، ولا يسخر أحدهما من الآخر.',
      fr: 'Le mariage musulman repose sur l’affection, la miséricorde, la douceur du mari et la loyauté bienveillante de l’épouse.',
      en: 'Muslim marriage stands upon mercy and kindness: the husband provides and treats gently while overlooking minor faults, and the wife nurtures the home with mutual respect.',
    },
    evidence: {
      ar: '﴿وَعَاشِرُوهُنَّ بِالْمَعْرُوفِ﴾ — النساء 19 · «لا يفرك مؤمن مؤمنة إن كره منها خلقاً رضي منها آخر» — مسلم',
      fr: '« Comportez-vous convenablement envers elles » — Coran 4:19 · Sahih Mouslim',
      en: '"Live with them in kindness" — Quran 4:19 · Sahih Muslim',
    },
    source: {
      ar: 'فتاوى الشيخ ابن عثيمين — فتاوى الأسرة والزواج',
      fr: 'Cheikh Ibn Uthaymeen — Fatawa sur la Famille',
      en: 'Sheikh Ibn Uthaymeen — Family Rulings',
    },
  },
  {
    id: 'fatwa-baz-7',
    scholar: 'ibn_baz',
    category: 'aqidah',
    question: {
      ar: 'ما حكم التوكل على الله مع الأخذ بالأسباب الدنيوية كالعلاج والسعي في الرزق؟',
      fr: 'La confiance en Allah (Tawakkul) exclut-elle les moyens pratiques comme se soigner ou travailler ?',
      en: 'Does relying upon Allah (Tawakkul) contradict taking practical means such as medicine or work?',
    },
    answer: {
      ar: 'الأخذ بالأسباب المباحة مع صدق الاعتماد بالقلب على الله وحده هو حقيقة التوكل الذي أمر به الشرع؛ فالإعراض عن الأسباب قدح في العقل والشرع، والاعتماد على السبب دون الله قدح في التوحيد.',
      fr: 'Prendre les moyens licites tout en plaçant sa confiance entière en Allah dans le cœur est la véritable essence du Tawakkul ordonné par la Charia.',
      en: 'Taking lawful practical means while relying wholeheartedly on Allah alone is the true Sunnah of Tawakkul; abandoning means neglects wisdom, while relying only on means weakens Tawhid.',
    },
    evidence: {
      ar: '«اعقلها وتوكل» — رواه الترمذي · «تداووا عباد الله»',
      fr: '« Attache-la puis place ta confiance en Allah » — At-Tirmidhi',
      en: '"Tie your camel first, then rely upon Allah" — At-Tirmidhi',
    },
    source: {
      ar: 'مجموع فتاوى الشيخ ابن باز (ج2 / التوحيد)',
      fr: 'Majmou’ al-Fatawa Cheikh Ibn Baz (Vol. 2)',
      en: 'Majmu’ al-Fatawa Sheikh Ibn Baz (Vol. 2)',
    },
  },
  {
    id: 'fatwa-uth-7',
    scholar: 'ibn_uthaymeen',
    category: 'prayer',
    question: {
      ar: 'ما حكم قصر الصلاة وجمعها للمسافر وكم المسافة المعتبرة شرعاً؟',
      fr: 'Quelle est la règle du raccourcissement (Qasr) et du regroupement de la prière en voyage ?',
      en: 'What is the ruling on shortening and combining prayers while traveling and at what distance?',
    },
    answer: {
      ar: 'يُسنّ للمسافر قصر الصلاة الرباعية (الظهر والعصر والعشاء) إلى ركعتين متى فارق عمران بلده وكان سفره نحواً من 80 كيلومتراً فأكثر، ويجوز له الجمع بين الظهر والعصر وبين المغرب والعشاء عند الحاجة أو المشقة.',
      fr: 'Le voyageur raccourcit les prières de 4 rak’ahs en 2 dès qu’il quitte sa ville pour un trajet d’environ 80 km ou plus, et peut les regrouper en cas de besoin.',
      en: 'A traveler shortens 4-rak’ah prayers to 2 once departing home limits for roughly 80 km or more, and may combine Dhuhr/Asr or Maghrib/Isha when needed.',
    },
    evidence: {
      ar: '﴿فَلَيْسَ عَلَيْكُمْ جُنَاحٌ أَن تَقْصُرُوا مِنَ الصَّلَاةِ﴾ · «صدقة تصدق الله بها عليكم فاقبلوا صدقته» — مسلم',
      fr: '« C’est une aumône qu’Allah vous accorde, acceptez donc Son don » — Sahih Mouslim',
      en: '"It is a charity Allah has bestowed upon you, so accept His charity" — Sahih Muslim',
    },
    source: {
      ar: 'مجموع فتاوى الشيخ ابن عثيمين — صلاة المسافر (ج15)',
      fr: 'Cheikh Ibn Uthaymeen — Prière du voyageur (Vol. 15)',
      en: 'Sheikh Ibn Uthaymeen — Traveler’s Prayer (Vol. 15)',
    },
  },
  {
    id: 'fatwa-baz-8',
    scholar: 'ibn_baz',
    category: 'tahara',
    question: {
      ar: 'هل يجوز المسح على الجوربين (الشراب) وكم مدة المسح للمقيم والمسافر؟',
      fr: 'Est-il permis d’essuyer sur les chaussettes lors des ablutions et pour quelle durée ?',
      en: 'Is wiping over socks permitted during Wudu, and for how long for residents and travelers?',
    },
    answer: {
      ar: 'نعم يجوز المسح على الخفين والجوربين الطاهرين الساترين لمحل الفرض بشرط لبسهما على طهارة كاملة؛ ومدته للمقيم يوم وليلة (24 ساعة)، وللمسافر ثلاثة أيام بلياليهن (72 ساعة) تبدأ من أول مسحة بعد الحدث.',
      fr: 'Oui, il est permis d’essuyer sur des chaussettes propres couvrant les chevilles si elles ont été enfilées en état de pureté : 24 heures pour le résident et 72 heures pour le voyageur.',
      en: 'Yes, wiping over clean socks covering the ankles is permitted when put on in full Wudu: 24 hours for a resident and 72 hours for a traveler starting from the first wipe.',
    },
    evidence: {
      ar: '«جعل رسول الله ﷺ ثلاثة أيام ولياليهن للمسافر، ويوماً وليلة للمقيم» — رواه مسلم',
      fr: '« Le Prophète ﷺ accorda trois jours au voyageur et un jour et une nuit au résident » — Mouslim',
      en: '"The Messenger of Allah ﷺ set three days and nights for the traveler and one day and night for the resident" — Muslim',
    },
    source: {
      ar: 'فتاوى الشيخ ابن باز — الطهارة (ج10)',
      fr: 'Cheikh Ibn Baz — Purification (Vol. 10)',
      en: 'Sheikh Ibn Baz — Purification Rulings (Vol. 10)',
    },
  },
  {
    id: 'fatwa-uth-8',
    scholar: 'ibn_uthaymeen',
    category: 'prayer',
    question: {
      ar: 'ماذا يفعل المصلي إذا نسي التشهد الأول أو شك في عدد الركعات؟',
      fr: 'Que faire si le fidèle oublie le premier Tachahhud ou doute du nombre de rak’ahs ?',
      en: 'What should a worshipper do if they forget the first Tashahhud or doubt the number of rak’ahs?',
    },
    answer: {
      ar: 'إذا قام عن التشهد الأول ناسياً واستتم قائماً فلا يرجع ويسجد للسهو قبل السلام. وإذا شك في عدد الركعات بنى على اليقين وهو الأقل (مثلاً ثلاث بدل أربع)، ثم أتى بما بقي وسجد للسهو قبل السلام.',
      fr: 'S’il s’est déjà levé complètement en oubliant le premier Tachahhud, il ne redescend pas et fait deux prosternations d’oubli avant le Salam. En cas de doute, il retient le nombre le plus sûr (le moindre) et complète.',
      en: 'If already standing upright after skipping the first Tashahhud, continue and perform Sujud as-Sahw before Salam. If unsure of the rak’ah count, build on the lower certain number, complete the prayer, and perform Sujud as-Sahw.',
    },
    evidence: {
      ar: '«إذا شك أحدكم في صلاته فلم يدر كم صلى ثلاثاً أم أربعاً فليطرح الشك وليبن على ما استيقن» — مسلم',
      fr: '« Quiconque doute dans sa prière, qu’il rejette le doute et se base sur la certitude » — Mouslim',
      en: '"If one of you doubts in his prayer, let him cast away doubt and build on what he is certain of" — Muslim',
    },
    source: {
      ar: 'رسالة سجود السهو — الشيخ ابن عثيمين',
      fr: 'Épître sur la prosternation d’oubli — Cheikh Ibn Uthaymeen',
      en: 'Treatise on Prostration of Forgetfulness — Sheikh Ibn Uthaymeen',
    },
  },
  {
    id: 'fatwa-baz-9',
    scholar: 'ibn_baz',
    category: 'family',
    question: {
      ar: 'ما حكم بر الوالدين وصلة الرحم بعد وفاتهما؟',
      fr: 'Comment rester pieux envers ses parents après leur décès ?',
      en: 'How can one honor their parents after they have passed away?',
    },
    answer: {
      ar: 'لا ينقطع بر الوالدين بوفاتهما، بل يستمر بالدعاء لهما بالمغفرة والرحمة، والصدقة الجارية عنهما (كسقيا الماء وكفالة الأيتام)، وإنفاذ عهدهما، وإكرام صديقهما وصلة الرحم التي لا توصل إلا بهما.',
      fr: 'La piété filiale continue après le décès des parents par les invocations sincères, l’aumône continue (Sadaqa Jariya), le respect de leurs promesses et l’affection envers leurs proches.',
      en: 'Honoring parents continues after their passing through sincere Dua for their mercy, Sadaqah Jariyah in their name, fulfilling their commitments, and keeping ties with their loved ones.',
    },
    evidence: {
      ar: '«نعم، الصلاة عليهما والاستغفار لهما وإنفاذ عهدهما من بعدهما وصلة الرحم التي لا توصل إلا بهما وإكرام صديقهما» — أبو داود',
      fr: '« Oui : prier pour eux, demander pardon pour eux, honorer leurs engagements et leurs proches » — Abou Dawoud',
      en: '"Yes: praying for them, seeking forgiveness for them, fulfilling their pledges, keeping ties through them, and honoring their friends" — Abu Dawud',
    },
    source: {
      ar: 'مجموع فتاوى الشيخ ابن باز (البر والصلة)',
      fr: 'Cheikh Ibn Baz — Piété filiale',
      en: 'Sheikh Ibn Baz — Filial Piety Fatwas',
    },
  },
  {
    id: 'fatwa-uth-9',
    scholar: 'ibn_uthaymeen',
    category: 'aqidah',
    question: {
      ar: 'ما معنى «لا إله إلا الله» وما شروط صحتها وقبولها؟',
      fr: 'Quel est le sens exact de « La ilaha illa Allah » et quelles en sont les conditions ?',
      en: 'What is the true meaning of "La ilaha illa Allah" and its essential conditions?',
    },
    answer: {
      ar: 'معناها: لا معبود بحق في الأرض ولا في السماء إلا الله وحده لا شريك له. وتقوم على ركنين: النفي (لا إله) والإثبات (إلا الله)، ولا بد لها من العلم واليقين والقبول والانقياد والصدق والإخلاص والمحبة لله.',
      fr: 'Elle signifie : nulle divinité digne d’être adorée en vérité si ce n’est Allah Seul. Elle exige connaissance, certitude, soumission, véracité, sincérité et amour d’Allah.',
      en: 'It means none has the right to be worshipped in truth except Allah alone. It unites negation and affirmation and requires knowledge, certainty, acceptance, compliance, truthfulness, sincerity, and love.',
    },
    evidence: {
      ar: '﴿فَاعْلَمْ أَنَّهُ لَا إِلَٰهَ إِلَّا اللَّهُ﴾ — محمد 19 · ﴿وَمَا أُمِرُوا إِلَّا لِيَعْبُدُوا اللَّهَ مُخْلِصِينَ لَهُ الدِّينَ﴾',
      fr: '« Sache donc qu’en vérité il n’y a point de divinité à part Allah » — Coran 47:19',
      en: '"So know that there is no deity except Allah" — Quran 47:19',
    },
    source: {
      ar: 'شرح العقيدة الواسطية — الشيخ ابن عثيمين',
      fr: 'Charh Al-Aqida Al-Wasitiyyah — Cheikh Ibn Uthaymeen',
      en: 'Explanation of Al-Aqidah al-Wasitiyyah — Sheikh Ibn Uthaymeen',
    },
  },
  ...FATWAS_IBN_BAZ_PART1,
  ...FATWAS_IBN_BAZ_PART2,
  ...FATWAS_IBN_BAZ_PART3,
  ...FATWAS_IBN_BAZ_PART4,
  ...FATWAS_IBN_UTHAYMEEN_PART1,
  ...FATWAS_IBN_UTHAYMEEN_PART2,
  ...FATWAS_IBN_UTHAYMEEN_PART3,
  ...FATWAS_IBN_UTHAYMEEN_PART4,
  ...FATWAS_AL_FAWZAN,
  ...FATWAS_SAHIH_ALBANI,
  ...EXTRA_CURATED_FATWAS,
];

export const SCHOLARS_BOOKLETS: ScholarBooklet[] = [
  {
    id: 'booklet-baz-1',
    scholar: 'ibn_baz',
    title: {
      ar: 'الدروس المهمة لعامة الأمة',
      fr: 'Leçons importantes pour toute la communauté',
      en: 'Important Lessons for Every Muslim',
    },
    subtitle: {
      ar: 'سماحة الشيخ عبد العزيز بن عبد الله بن باز رحمه الله',
      fr: 'Son Éminence Cheikh Abd al-Aziz ibn Baz',
      en: 'Sheikh Abd al-Aziz ibn Baz (May Allah have mercy on him)',
    },
    summary: {
      ar: 'رسالة جامعة مختصرة في تعلم الفاتحة وأركان الإسلام والإيمان وأحكام الطهارة والصلاة والأخلاق الإسلامية.',
      fr: 'Un abrégé essentiel sur la Fatiha, les piliers de la foi, la purification, la prière et la noblesse du caractère.',
      en: 'A concise foundational treatise on Surah Al-Fatiha, pillars of Islam and Iman, purification, prayer, and Islamic character.',
    },
    pagesEstimate: 24,
    chapters: [
      {
        id: 'b1-c1',
        title: {
          ar: 'الدرس الأول: سورة الفاتحة وقصار السور',
          fr: 'Leçon 1 : Sourate Al-Fatiha et les courtes sourates',
          en: 'Lesson 1: Surah Al-Fatiha & Short Surahs',
        },
        content: {
          ar: 'ينبغي للمسلم أن يحفظ سورة الفاتحة ويجوّد قراءتها لأنها ركن في كل ركعة من الصلاة، مع تعلّم قصار السور من الزلزلة إلى الناس وفهم معاني التوحيد والتعوذ والافتقار إلى الله فيها.',
          fr: 'Le musulman veille à bien réciter Al-Fatiha car elle est un pilier de chaque rak’ah, tout en méditant les sourates de la fin du Mushaf.',
          en: 'Every Muslim should master Surah Al-Fatiha accurately as it is a pillar of every rak’ah, while understanding the short Surahs at the end of the Quran.',
        },
        keyTakeaway: {
          ar: 'إتقان الفاتحة أساس صحة الصلاة وفهمها مفتاح الخشوع.',
          fr: 'Maîtriser Al-Fatiha garantit la validité de la prière et ouvre le cœur à la concentration.',
          en: 'Mastering Al-Fatiha safeguards your prayer and unlocks humility.',
        },
      },
      {
        id: 'b1-c2',
        title: {
          ar: 'الدرس الثاني: أركان الإسلام والإيمان والإحسان',
          fr: 'Leçon 2 : Piliers de l’Islam, de la Foi et de l’Excellence',
          en: 'Lesson 2: Pillars of Islam, Iman & Ihsan',
        },
        content: {
          ar: 'أركان الإسلام خمسة: شهادة أن لا إله إلا الله وأن محمداً رسول الله، وإقام الصلاة، وإيتاء الزكاة، وصوم رمضان، وحج البيت لمن استطاع إليه سبيلاً. وأركان الإيمان ستة: الإيمان بالله وملائكته وكتبه ورسله واليوم الآخر والقدر خيره وشره. والإحسان: أن تعبد الله كأنك تراه فإن لم تكن تراه فإنه يراك.',
          fr: 'Les 5 piliers de l’Islam, les 6 piliers de la foi (Allah, Anges, Livres, Messagers, Jour dernier, Destin) et l’Ihsan : adorer Allah comme si tu Le voyais.',
          en: 'The five pillars of Islam, six pillars of Iman (Allah, Angels, Books, Messengers, Last Day, Divine Decree), and Ihsan: worshipping Allah as if you see Him.',
        },
        keyTakeaway: {
          ar: 'اجتماع الشهادتين والعمل القلبي والجوارحي يبني المسلم المتوازن.',
          fr: 'La foi réunit conviction du cœur, parole juste et actes sincères.',
          en: 'Sound faith unites heart conviction, truthful speech, and sincere action.',
        },
      },
      {
        id: 'b1-c3',
        title: {
          ar: 'الدرس الثالث: شروط الصلاة وأركانها وواجباتها',
          fr: 'Leçon 3 : Conditions, piliers et obligations de la prière',
          en: 'Lesson 3: Conditions, Pillars & Obligations of Prayer',
        },
        content: {
          ar: 'من شروط الصلاة الطهارة من الحدثين، وستر العورة، واستقبال القبلة، ودخول الوقت، والنية. ومن أركانها القيام مع القدرة، وتكبيرة الإحرام، وقراءة الفاتحة، والركوع، والسجود، والجلوس للتشهد الأخير، والسلام.',
          fr: 'Parmi les conditions : pureté, pudeur vestimentaire, Qibla, entrée de l’heure et intention. Parmi les piliers : Takbirat al-Ihram, Fatiha, Ruku’, Sujud et Salam.',
          en: 'Conditions include purity, covering Awrah, facing Qibla, prayer time, and intention. Pillars include Takbiratul Ihram, Al-Fatiha, bowing, prostrating, and Salam.',
        },
        keyTakeaway: {
          ar: 'الطمأنينة في كل ركن هي روح الصلاة وقبولها.',
          fr: 'La sérénité (Tuma’ninah) dans chaque posture est l’âme de la prière.',
          en: 'Tranquility and unhurried stillness in every posture is the soul of prayer.',
        },
      },
    ],
  },
  {
    id: 'booklet-baz-2',
    scholar: 'ibn_baz',
    title: {
      ar: 'كيفية صلاة النبي ﷺ',
      fr: 'La description de la prière du Prophète ﷺ',
      en: 'How the Prophet ﷺ Prayed',
    },
    subtitle: {
      ar: 'سماحة الشيخ عبد العزيز بن باز رحمه الله',
      fr: 'Cheikh Abd al-Aziz ibn Baz',
      en: 'Sheikh Abd al-Aziz ibn Baz',
    },
    summary: {
      ar: 'كتيب عملي مبسط يشرح صفة الصلاة من التكبير إلى التسليم مع الأذكار المشروعة بعد الصلاة.',
      fr: 'Un guide pratique détaillant chaque geste et invocation de la prière, du Takbir jusqu’au Salam.',
      en: 'A clear practical guide walking through every posture and Sunnah supplication from Takbir to Salam.',
    },
    pagesEstimate: 18,
    chapters: [
      {
        id: 'b2-c1',
        title: {
          ar: 'الوقوف والتكبير ودعاء الاستفتاح',
          fr: 'Station debout, Takbir et invocation d’ouverture',
          en: 'Standing, Takbir & Opening Supplication',
        },
        content: {
          ar: 'يُسبغ المتوضئ وضوءه ثم يستقبل القبلة ببدنه وقلبه وينوي الصلاة، ويرفع يديه حذو منكبيه أو أذنيه قائلاً: «الله أكبر»، ثم يضع يمينه على شماله على صدره ويقرأ دعاء الاستفتاح ثم يتعوذ ويبسمل ويقرأ الفاتحة.',
          fr: 'Après de parfaits ablutions, on fait face à la Qibla, prononce « Allahu Akbar » en levant les mains, place la main droite sur la gauche sur la poitrine, récite l’ouverture puis Al-Fatiha.',
          en: 'After thorough Wudu, face the Qibla, raise hands to shoulders/ears saying "Allahu Akbar", place right hand over left on the chest, recite the opening Dua, then Al-Fatiha.',
        },
        keyTakeaway: {
          ar: 'ابدأ صلاتك باستحضار الوقوف بين يدي ملك الملوك.',
          fr: 'Commencez la prière en ressentant que vous vous tenez devant Allah.',
          en: 'Begin prayer fully aware that you stand before the Lord of the Worlds.',
        },
      },
      {
        id: 'b2-c2',
        title: {
          ar: 'الركوع والرفع والانحطاط للسجود',
          fr: 'L’inclinaison (Ruku’) et la prosternation (Sujud)',
          en: 'Bowing (Ruku’) and Prostration (Sujud)',
        },
        content: {
          ar: 'يكبر رافعاً يديه عند الركوع ويسوّي ظهره مع رأسه ويقول: «سبحان ربي العظيم» ثلاثاً أو أكثر. ثم يرفع قائلاً: «سمع الله لمن حمده، ربنا ولك الحمد»، ثم يسجد على الأعضاء السبعة ويقول: «سبحان ربي الأعلى» ويدعو بما تيسر.',
          fr: 'Dans le Ruku’, le dos reste droit avec « Subhana Rabbiy al-‘Azim ». Au Sujud sur les 7 membres, on dit « Subhana Rabbiy al-A’la » et l’on invoque.',
          en: 'Keep the back level in Ruku’ saying "Subhana Rabbiyal-‘Azim". Prostrate firmly upon the seven limbs saying "Subhana Rabbiyal-A’la" and make sincere Dua.',
        },
        keyTakeaway: {
          ar: 'أقرب ما يكون العبد من ربه وهو ساجد فأكثروا الدعاء.',
          fr: 'Le serviteur est au plus près de son Seigneur lorsqu’il est prosterné.',
          en: 'The servant is closest to his Lord while in prostration—increase your Dua.',
        },
      },
      {
        id: 'b2-c3',
        title: {
          ar: 'التشهد والتسليم والأذكار بعد الصلاة',
          fr: 'Tachahhud, Salam et invocations post-prière',
          en: 'Tashahhud, Salam & Post-Prayer Adhkar',
        },
        content: {
          ar: 'يقرأ التحيات والصلاة الإبراهيمية ويتعوذ من أربع (عذاب جهنم وعذاب القبر وفتنة المحيا والممات وفتنة المسيح الدجال)، ثم يسلّم عن يمينه وعن يساره، ويستغفر ثلاثاً ويقول: «اللهم أنت السلام ومنك السلام تباركت يا ذا الجلال والإكرام».',
          fr: 'Réciter le Tachahhud et la prière sur le Prophète ﷺ, chercher refuge contre les quatre épreuves, saluer à droite et à gauche, puis demander pardon 3 fois.',
          en: 'Recite Tashahhud and Salawat, seek refuge from the four trials, offer Salam right and left, then seek forgiveness three times and begin post-prayer Adhkar.',
        },
        keyTakeaway: {
          ar: 'أذكار دبر الصلوات المكتوبة تحفظ أثر الصلاة في قلبك.',
          fr: 'Les Adhkar après chaque prière prolongent la lumière de la prière.',
          en: 'Adhkar right after obligatory prayers preserve the light of prayer in your day.',
        },
      },
    ],
  },
  {
    id: 'booklet-uth-1',
    scholar: 'ibn_uthaymeen',
    title: {
      ar: 'مختصر شرح الأصول الثلاثة',
      fr: 'Abrégé des Trois Fondements (Al-Usul ath-Thalatha)',
      en: 'Concise Guide to the Three Fundamental Principles',
    },
    subtitle: {
      ar: 'فضيلة الشيخ محمد بن صالح العثيمين رحمه الله',
      fr: 'Cheikh Muhammad ibn Salih al-Uthaymeen',
      en: 'Sheikh Muhammad ibn Salih al-Uthaymeen',
    },
    summary: {
      ar: 'تأصيل يسير للمسائل الثلاث التي يُسأل عنها العبد في قبره: من ربك؟ وما دينك؟ ومن نبيك؟',
      fr: 'Explication claire des trois questions fondamentales : Qui est ton Seigneur ? Quelle est ta religion ? Qui est ton Prophète ?',
      en: 'Clear explanation of the three core questions of life and the grave: Who is your Lord? What is your religion? Who is your Prophet?',
    },
    pagesEstimate: 28,
    chapters: [
      {
        id: 'u1-c1',
        title: {
          ar: 'الأصل الأول: معرفة العبد ربه',
          fr: '1er Principe : Connaître son Seigneur',
          en: 'First Principle: Knowing Your Lord',
        },
        content: {
          ar: 'ربّي هو الله الذي ربّاني وربّى جميع العالمين بنعمه، وهو معبودي ليس لي معبود سواه. نعرفه بآياته الكونية (الليل والنهار والشمس والقمر) وبمخلوقاته العظيمة، وبأمره وشرعه وإجابته لدعوة المضطرين.',
          fr: 'Notre Seigneur est Allah qui nous a créés et comblés de bienfaits ; Il mérite seul toute adoration, reconnu par Ses signes dans l’univers et Sa révélation.',
          en: 'My Lord is Allah who created and nurtured all worlds with His favors; He alone deserves worship, recognized through His cosmic signs and revelation.',
        },
        keyTakeaway: {
          ar: 'النظر في آيات الله يزيد القلب حباً وخضوعاً وشكراً.',
          fr: 'Contempler les signes d’Allah augmente l’amour et la gratitude.',
          en: 'Reflecting on Allah’s signs deepens love, humility, and gratitude.',
        },
      },
      {
        id: 'u1-c2',
        title: {
          ar: 'الأصل الثاني: معرفة دين الإسلام بالأدلة',
          fr: '2e Principe : Connaître l’Islam avec ses preuves',
          en: 'Second Principle: Knowing Islam with Evidence',
        },
        content: {
          ar: 'الإسلام هو الاستسلام لله بالتوحيد، والانقياد له بالطاعة، والبراءة من الشرك وأهله. وهو ثلاث مراتب: الإسلام، والإيمان، والإحسان؛ ولكل مرتبة أركان بيّنها الوحي.',
          fr: 'L’Islam est la soumission à Allah par le Tawhid, l’obéissance sincère et le rejet de toute association, structuré en trois degrés : Islam, Iman et Ihsan.',
          en: 'Islam is submission to Allah through pure monotheism, willing obedience, and freedom from idolatry, arranged in three levels: Islam, Iman, and Ihsan.',
        },
        keyTakeaway: {
          ar: 'الإخلاص والمتابعة هما شرطا قبول كل عمل صالح.',
          fr: 'Sincérité pour Allah et conformité à la Sunnah conditionnent toute œuvre.',
          en: 'Sincerity to Allah and following the Sunnah are the two keys to accepted deeds.',
        },
      },
      {
        id: 'u1-c3',
        title: {
          ar: 'الأصل الثالث: معرفة النبي محمد ﷺ',
          fr: '3e Principe : Connaître le Prophète Muhammad ﷺ',
          en: 'Third Principle: Knowing Prophet Muhammad ﷺ',
        },
        content: {
          ar: 'هو محمد بن عبد الله القرشي الهاشمي، أرسله الله بشيراً ونذيراً يدعو إلى التوحيد وينذر عن الشرك، بقي بمكة ثلاث عشرة سنة ثم هاجر إلى المدينة حيث أُتمت الشرائع. محبتنا له ﷺ تكون بتصديق خبره وامتثال أمره واتباع سنته.',
          fr: 'Muhammad fils d’Abdullah ﷺ, envoyé pour appeler au Tawhid pendant 13 ans à La Mecque puis 10 ans à Médine. L’aimer signifie suivre sa Sunnah.',
          en: 'Muhammad ibn Abdullah ﷺ, sent with the call of Tawhid for 13 years in Makkah and 10 in Madinah. True love of him means obeying and following his Sunnah.',
        },
        keyTakeaway: {
          ar: 'صلّوا عليه وسلموا تسليماً واتبعوا هديه في الخلق والعبادة.',
          fr: 'Multipliez les prières sur lui ﷺ et suivez sa noble conduite.',
          en: 'Send abundant peace and blessings upon him ﷺ and live by his guidance.',
        },
      },
    ],
  },
  {
    id: 'booklet-uth-2',
    scholar: 'ibn_uthaymeen',
    title: {
      ar: 'مختصر أحكام الصيام والقيام والزكاة',
      fr: 'Abrégé des règles du Jeûne, du Qiyam et de la Zakat',
      en: 'Concise Rulings on Fasting, Night Prayer & Zakat',
    },
    subtitle: {
      ar: 'فضيلة الشيخ محمد بن صالح العثيمين رحمه الله',
      fr: 'Cheikh Muhammad ibn Salih al-Uthaymeen',
      en: 'Sheikh Muhammad ibn Salih al-Uthaymeen',
    },
    summary: {
      ar: 'خلاصة فقهية ميسرة في مقاصد الصيام وآداب السحور والإفطار ومبطلات الصوم وأحكام زكاة الفطر.',
      fr: 'Synthèse claire sur les sagesses du jeûne, Suhur, Iftar, ce qui annule le jeûne et Zakat al-Fitr.',
      en: 'Accessible juristic summary covering the wisdom of fasting, Suhur, Iftar, invalidators of fasting, and Zakat al-Fitr.',
    },
    pagesEstimate: 22,
    chapters: [
      {
        id: 'u2-c1',
        title: {
          ar: 'حكمة الصيام وسنن السحور والإفطار',
          fr: 'Sagesse du jeûne, Suhur et rupture du jeûne',
          en: 'Wisdom of Fasting, Suhur & Breaking the Fast',
        },
        content: {
          ar: 'شُرع الصيام لتحقيق التقوى وتربية النفس على مراقبة الله والرحمة بالفقراء والأيتام. ومن السنن تأخير السحور وتعجيل الفطر على رطبات أو تمرات أو ماء مع الدعاء عند الفطر.',
          fr: 'Le jeûne éduque à la piété et à la compassion envers les pauvres et orphelins. On retarde le Suhur et on hâte l’Iftar avec des dattes ou de l’eau.',
          en: 'Fasting nurtures God-consciousness and compassion for the poor and orphans. Delay Suhur, hasten Iftar with dates or water, and make Dua upon breaking fast.',
        },
        keyTakeaway: {
          ar: 'صيام الجوارح عن اللغو والأذى يكمّل صيام البطن.',
          fr: 'Préserver la langue et le cœur perfectionne le jeûne.',
          en: 'Fasting of the tongue and heart completes the fast of the body.',
        },
      },
      {
        id: 'u2-c2',
        title: {
          ar: 'أصحاب الأعذار وزكاة الفطر',
          fr: 'Dispenses légitimes et Zakat al-Fitr',
          en: 'Valid Excuses & Zakat al-Fitr',
        },
        content: {
          ar: 'رُخّص للمريض والمسافر الفطر مع القضاء، وللكبير العاجز الفدية بإطعام مسكين عن كل يوم. وتُخرج زكاة الفطر صاعاً من قوت البلد (نحو 2.5 كغ) قبل صلاة العيد طهرةً للصائم وطعمةً للمساكين والأيتام.',
          fr: 'Le malade et le voyageur peuvent rompre puis rattraper ; Zakat al-Fitr (environ 2,5 kg de denrée de base) se verse avant la prière de l’Aïd pour nourrir les nécessiteux.',
          en: 'Travelers and the ill may break fast and make up later; Zakat al-Fitr (~2.5 kg staple food) is given before Eid prayer to purify the fast and feed the needy.',
        },
        keyTakeaway: {
          ar: 'زكاة الفطر تُدخل الفرح على بيوت الأيتام والمعوزين يوم العيد.',
          fr: 'Zakat al-Fitr apporte la joie aux foyers modestes le matin de l’Aïd.',
          en: 'Zakat al-Fitr brings joy to orphans and needy families on Eid morning.',
        },
      },
    ],
  },
  {
    id: 'booklet-baz-3',
    scholar: 'ibn_baz',
    title: {
      ar: 'التحقيق والإيضاح لكثير من مسائل الحج والعمرة والزيارة',
      fr: 'Guide clarifié des rites du Hajj et de la Omra',
      en: 'Clarified Guide to Hajj, Umrah & Madinah Visit',
    },
    subtitle: {
      ar: 'سماحة الشيخ عبد العزيز بن باز رحمه الله',
      fr: 'Cheikh Abd al-Aziz ibn Baz',
      en: 'Sheikh Abd al-Aziz ibn Baz',
    },
    summary: {
      ar: 'دليل ميسر للمعتمر والحاج من الإحرام والطواف والسعي إلى التحلل وآداب زيارة المسجد النبوي.',
      fr: 'Guide pas-à-pas pour le pèlerin : Ihram, Tawaf, Sa’i, désacralisation et visite à Médine.',
      en: 'Step-by-step pilgrim guide from Ihram, Tawaf, and Sa’i to exiting Ihram and visiting Al-Masjid an-Nabawi.',
    },
    pagesEstimate: 30,
    chapters: [
      {
        id: 'b3-c1',
        title: {
          ar: 'الإحرام والتلبية والطواف حول الكعبة',
          fr: 'L’Ihram, la Talbiyah et le Tawaf',
          en: 'Ihram, Talbiyah & Tawaf Around the Kaaba',
        },
        content: {
          ar: 'يغتسل المحرم عند الميقات ويتطيب في بدنه ويلبس إزاراً ورداءً نظيفين ويلبي: «لبيك اللهم عمرة»، ثم إذا دخل المسجد الحرام طاف سبعة أشواط مبتدئاً بالحجر الأسود ومستحضراً عظمة البيت وذكر الله ودعاءه.',
          fr: 'Au Miqat, on se purifie, porte l’Ihram et prononce la Talbiyah, puis à La Mecque on accomplit sept tours (Tawaf) dans la sérénité et l’invocation.',
          en: 'At the Miqat, cleanse, wear simple Ihram garments, proclaim Talbiyah, and upon reaching Makkah perform seven calm circuits of Tawaf filled with Dhikr and Dua.',
        },
        keyTakeaway: {
          ar: 'السكينة والرفق بالناس في الطواف والسعي من أعظم آداب الحرمين.',
          fr: 'Calme et bienveillance envers les autres pèlerins embellissent les rites.',
          en: 'Calmness and gentleness toward fellow pilgrims reflect the beauty of the Sacred House.',
        },
      },
      {
        id: 'b3-c2',
        title: {
          ar: 'السعي بين الصفا والمروة والتقصير أو الحلق',
          fr: 'Le Sa’i entre Safa et Marwah et la clôture de la Omra',
          en: 'Sa’i Between Safa & Marwah & Completing Umrah',
        },
        content: {
          ar: 'يصلي ركعتين خلف مقام إبراهيم ثم يتجه إلى الصفا والمروة فيسعى سبعة أشواط ذهاباً وإياباً مقتدياً بالسنة، ثم يقصر شعره أو يحلقه فتتم بذلك عمرته والحمد لله.',
          fr: 'Après deux rak’ahs devant Maqam Ibrahim, on parcourt sept fois la distance entre Safa et Marwah en invoquant Allah, puis on coupe ou rase les cheveux.',
          en: 'Pray two rak’ahs behind Maqam Ibrahim, walk seven lengths between Safa and Marwah remembering Allah, then trim or shave the hair to complete Umrah.',
        },
        keyTakeaway: {
          ar: 'العمرة إلى العمرة كفارة لما بينهما والحج المبرور جزاؤه الجنة.',
          fr: 'La Omra efface les fautes entre deux voyages et le Hajj agréé mène au Paradis.',
          en: 'Umrah expiates sins between one another, and an accepted Hajj’s reward is Paradise.',
        },
      },
    ],
  },
  {
    id: 'booklet-uth-3',
    scholar: 'ibn_uthaymeen',
    title: {
      ar: 'مكارم الأخلاق في الكتاب والسنة',
      fr: 'La Noblesse du Caractère dans le Coran et la Sunnah',
      en: 'Noble Islamic Character in the Quran & Sunnah',
    },
    subtitle: {
      ar: 'فضيلة الشيخ محمد بن صالح العثيمين رحمه الله',
      fr: 'Cheikh Muhammad ibn Salih al-Uthaymeen',
      en: 'Sheikh Muhammad ibn Salih al-Uthaymeen',
    },
    summary: {
      ar: 'رسالة نفيسة في حقيقة حسن الخلق، وطلاقة الوجه وبذل الندى وكف الأذى والصبر على الجيران والأقارب.',
      fr: 'Épître lumineuse sur les piliers du bon caractère : visage souriant, générosité, retenue et patience.',
      en: 'An illuminating treatise on noble character: cheerful warmth, generosity, refraining from harm, and patience.',
    },
    pagesEstimate: 20,
    chapters: [
      {
        id: 'u3-c1',
        title: {
          ar: 'جماع حسن الخلق: كف الأذى وبذل الندى وطلاقة الوجه',
          fr: 'Les trois piliers du bon comportement',
          en: 'The Three Pillars of Good Character',
        },
        content: {
          ar: 'بيّن الشيخ رحمه الله أن حسن الخلق يجتمع في ثلاثة أصول مع الخلق: كف الأذى باللسان واليد، وبذل المعروف بالمال والجاه والنصح، وطلاقة الوجه عند لقاء المسلمين والجار والقريب.',
          fr: 'Le bon caractère s’articule autour de trois fondements : ne nuire à personne, donner généreusement et accueillir autrui avec un sourire sincère.',
          en: 'Good character rests on three foundations: withholding harm in speech or deed, extending kindness and help, and greeting people with a warm, cheerful face.',
        },
        keyTakeaway: {
          ar: 'أقرب الناس مجلساً من النبي ﷺ يوم القيامة أحسنهم أخلاقاً.',
          fr: 'Les plus proches du Prophète ﷺ au Jour dernier seront ceux aux meilleurs caractères.',
          en: 'Closest to the Prophet ﷺ on the Day of Judgment are those best in character.',
        },
      },
    ],
  },
  {
    id: 'booklet-taymiyyah-1',
    scholar: 'ibn_taymiyyah',
    title: {
      ar: 'العقيدة الواسطية في توحيد الأسماء والصفات',
      fr: 'Al-Aqida Al-Wasitiyyah — Fondements de la Croyance',
      en: 'Al-Aqidah al-Wasitiyyah (Concise Treatise)',
    },
    subtitle: {
      ar: 'شيخ الإسلام أحمد بن عبد الحليم بن تيمية رحمه الله',
      fr: 'Cheikh al-Islam Ibn Taymiyyah',
      en: 'Sheikh al-Islam Ahmad ibn Taymiyyah',
    },
    summary: {
      ar: 'متن ميسر في عقيدة أهل السنة والجماعة، يجمع بين إثبات صفات الكمال لله تعالى دون تشبيه ولا تعطيل، ومحبة الصحابة وآل البيت.',
      fr: 'Exposé authentique de la croyance des gens de la Sunnah sur les Noms d’Allah et l’amour des Compagnons et de la Famille prophétique.',
      en: 'Clear creed treatise affirming Allah’s Names and Attributes without distortion or likeness, alongside love for the Companions and Prophetic Household.',
    },
    pagesEstimate: 36,
    chapters: [
      {
        id: 'tay1-c1',
        title: {
          ar: 'منهج الوسطية في أسماء الله الحسنى وصفاته العلى',
          fr: 'La voie du juste milieu dans les Noms et Attributs d’Allah',
          en: 'The Balanced Path in Allah’s Names and Attributes',
        },
        content: {
          ar: 'من الإيمان بالله الإيمان بما وصف به نفسه في كتابه وبما وصفه به رسوله محمد ﷺ من غير تحريف ولا تعطيل ومن غير تكييف ولا تمثيل، على قاعدة قوله تعالى: ﴿لَيْسَ كَمِثْلِهِ شَيْءٌ وَهُوَ السَّمِيعُ الْبَصِيرُ﴾.',
          fr: 'Croire aux Noms et Attributs révélés dans le Coran et la Sunnah sans altération ni anthropomorphisme, selon le verset « Rien ne Lui ressemble ».',
          en: 'Affirm what Allah and His Messenger ﷺ affirmed of His Names and Attributes without distortion, denial, or likening Him to creation: "There is nothing like unto Him."',
        },
        keyTakeaway: {
          ar: 'تنزيه الخالق مع إثبات كماله هو صميم توحيد الأسماء والصفات.',
          fr: 'Unir transcendance parfaite et reconnaissance des Noms d’Allah.',
          en: 'Affirming perfection while declaring complete transcendence preserves pure Tawhid.',
        },
      },
      {
        id: 'tay1-c2',
        title: {
          ar: 'معية الله لخلقه وقربه من عباده المؤمنين',
          fr: 'La proximité et la vigilance d’Allah envers Ses serviteurs',
          en: 'Allah’s Nearness and Watchful Care Over Believers',
        },
        content: {
          ar: 'الله سبحانه فوق سماواته مستوٍ على عرشه، وهو مع عباده بعلمه وإحاطته وسمعه وبصره، ومع المتقين والمحسنين بالنصر والتأييد والتسديد والرحمة.',
          fr: 'Allah englobe toute chose par Sa science et soutient les pieux et les bienfaisants par Sa guidance et Sa miséricorde.',
          en: 'Allah encompasses all things in knowledge and grants special support, guidance, and mercy to the pious and steadfast.',
        },
        keyTakeaway: {
          ar: 'استشعار مراقبة الله يملأ القلب طمأنينة وحياءً واستقامة.',
          fr: 'Ressentir la présence de la science d’Allah apaise le cœur.',
          en: 'Mindfulness of Allah fills the heart with serenity and integrity.',
        },
      },
    ],
  },
  {
    id: 'booklet-taymiyyah-2',
    scholar: 'ibn_taymiyyah',
    title: {
      ar: 'رسالة العبودية — حقيقة حرية القلب بالعبودية لله',
      fr: 'Épître sur la Servitude (Al-Ubudiyyah)',
      en: 'Treatise on Servitude (Al-Ubudiyyah)',
    },
    subtitle: {
      ar: 'شيخ الإسلام أحمد بن تيمية رحمه الله',
      fr: 'Cheikh al-Islam Ibn Taymiyyah',
      en: 'Sheikh al-Islam Ibn Taymiyyah',
    },
    summary: {
      ar: 'بيان بديع أن حرية الإنسان وكرامته الحقيقية تتحقق بكمال ذله ومحبته لله وحده وتحرره من عبودية الهوى والمخلوقين.',
      fr: 'Comment la véritable liberté intérieure s’accomplit par l’amour sincère d’Allah seul.',
      en: 'Illuminating explanation that true dignity and inner freedom arise through loving devotion to Allah alone.',
    },
    pagesEstimate: 32,
    chapters: [
      {
        id: 'tay2-c1',
        title: {
          ar: 'أصل العبادة: كمال الحب مع كمال الذل لله',
          fr: 'L’essence de l’adoration : amour parfait et humilité sincère',
          en: 'Core of Worship: Complete Love with Complete Humility',
        },
        content: {
          ar: 'العبادة اسم جامع لكل ما يحبه الله ويرضاه من الأقوال والأعمال الباطنة والظاهرة. وكلما ازداد العبد لله ذلاً ومحبة وافتقاراً، أعزّه الله وأغناه ورفع قدره وحرّره من التعلق بغيره.',
          fr: 'L’adoration englobe toute parole et action intérieure ou extérieure agréée par Allah.',
          en: 'Worship encompasses every inner and outer word and deed beloved to Allah; devotion to Him frees the heart from every lesser attachment.',
        },
        keyTakeaway: {
          ar: 'القلب فقير بالذات لا يغنيه ولا يسعده إلا الإقبال على ربه.',
          fr: 'Seule la proximité d’Allah comble le besoin profond du cœur.',
          en: 'The heart finds genuine wealth and peace only in turning toward Allah.',
        },
      },
    ],
  },
  {
    id: 'booklet-qayyim-1',
    scholar: 'ibn_qayyim',
    title: {
      ar: 'كتاب الفوائد — درر التدبر وإصلاح القلوب',
      fr: 'Al-Fawa’id — Perles de Méditation et de Purification du Cœur',
      en: 'Al-Fawa’id (Book of Spiritual Reflections)',
    },
    subtitle: {
      ar: 'الإمام شمس الدين ابن قيم الجوزية رحمه الله',
      fr: 'Imam Ibn al-Qayyim',
      en: 'Imam Shams ad-Din Ibn al-Qayyim',
    },
    summary: {
      ar: 'حكم تربوية وقرآنية عميقة في فقه القلوب، وتدبر آيات القرآن، وقيمة الوقت، والاستعداد للآخرة.',
      fr: 'Réflexions spirituelles profondes sur le Coran, la maîtrise du temps et la guérison du cœur.',
      en: 'Deep spiritual insights into Quranic reflection, heart renewal, guarding time, and preparing for the Hereafter.',
    },
    pagesEstimate: 40,
    chapters: [
      {
        id: 'qay1-c1',
        title: {
          ar: 'قاعدة: في القلب شعث لا يلمه إلا الإقبال على الله',
          fr: 'Rassembler le cœur dispersé en se tournant vers Allah',
          en: 'Healing the Scattered Heart Through Turning to Allah',
        },
        content: {
          ar: 'في القلب شعث لا يلمه إلا الإقبال على الله، وفيه وحشة لا يزيلها إلا الأنس به، وفيه حزن لا يذهبه إلا السرور بمعرفته، وفيه فاقة لا يسدها إلا محبته والإنابة إليه ودوام ذكره.',
          fr: 'Le cœur porte une solitude et une dispersion que seuls l’intimité avec Allah et Son rappel constant peuvent apaiser.',
          en: 'In the heart lies a restlessness only gathered by turning to Allah, a loneliness only healed by closeness to Him, and a sorrow only replaced by joy in knowing Him.',
        },
        keyTakeaway: {
          ar: 'أقصر طريق إلى السعادة أن تعمّر قلبك بذكر الله والرضا بقضائه.',
          fr: 'Remplir son cœur du rappel d’Allah est la voie la plus sûre vers la paix.',
          en: 'Populating your heart with Allah’s remembrance is the direct road to lasting contentment.',
        },
      },
      {
        id: 'qay1-c2',
        title: {
          ar: 'شروط الانتفاع بالقرآن الكريم',
          fr: 'Les conditions pour tirer plein profit du Coran',
          en: 'Conditions for Benefiting Deeply from the Quran',
        },
        content: {
          ar: 'إذا أردت الانتفاع بالقرآن فاجمع قلبك عند تلاوته وسماعه، وألق سمعك واحضر حضور من يخاطبه به من تكلم به سبحانه؛ فإنه خطاب منه لك على لسان رسوله ﷺ.',
          fr: 'Pour profiter du Coran, rassemble ton cœur, prête une oreille attentive et reçois chaque verset comme un message adressé à ton âme.',
          en: 'To benefit from the Quran, gather your heart during recitation and listen attentively as one being directly addressed by the Lord of the Worlds.',
        },
        keyTakeaway: {
          ar: 'القلب السليم مع السمع المُلْقى يفتحان أبواب التدبر والخشوع.',
          fr: 'Cœur réceptif et écoute attentive ouvrent les portes de la méditation.',
          en: 'An attentive ear and receptive heart unlock deep Quranic insight.',
        },
      },
    ],
  },
  {
    id: 'booklet-qayyim-2',
    scholar: 'ibn_qayyim',
    title: {
      ar: 'الوابل الصيب من الكلم الطيب — فضائل الذكر والدعاء',
      fr: 'Al-Wabil as-Sayyib — Les Vertus du Dhikr et de l’Invocation',
      en: 'Al-Wabil as-Sayyib (The Goodly Word & Virtues of Dhikr)',
    },
    subtitle: {
      ar: 'الإمام شمس الدين ابن قيم الجوزية رحمه الله',
      fr: 'Imam Ibn al-Qayyim',
      en: 'Imam Ibn al-Qayyim',
    },
    summary: {
      ar: 'رسالة عظيمة في أثر الذكر على طمأنينة القلب وطرد الشيطان ومضاعفة الأجور مع جوامع الأذكار الصباحية والمسائية.',
      fr: 'Un traité classique détaillant les bienfaits spirituels et psychologiques du dhikr quotidien.',
      en: 'Classic work detailing dozens of spiritual fruits of daily remembrance alongside verified morning and evening invocations.',
    },
    pagesEstimate: 34,
    chapters: [
      {
        id: 'qay2-c1',
        title: {
          ar: 'الذكر للقلب مثل الماء للسمك',
          fr: 'Le rappel est au cœur ce que l’eau est au poisson',
          en: 'Remembrance is to the Heart What Water is to Fish',
        },
        content: {
          ar: 'الذكر نور في الوجه، ونور في القلب، وجالب للرزق والبركة، وحصن حصين من الهموم والوساوس، ومورث لمحبة الله ورضاه ومغفرته.',
          fr: 'Le dhikr illumine le visage et le cœur, attire la bénédiction et protège contre l’anxiété.',
          en: 'Dhikr brings light to the face and heart, attracts blessing, shields against distress, and earns Allah’s love.',
        },
        keyTakeaway: {
          ar: 'لا يزال لسانك رطباً من ذكر الله في حِلّك وترحالك.',
          fr: 'Garde la langue constamment humide du rappel d’Allah.',
          en: 'Keep your tongue continually moist with the remembrance of Allah.',
        },
      },
    ],
  },
  {
    id: 'booklet-shaarawi-1',
    scholar: 'al_shaarawi',
    title: {
      ar: 'خواطر الشيخ الشعراوي — أسرار القرآن واليقين بالله',
      fr: 'Réflexions du Cheikh Al-Shaarawi — Secrets du Coran et Certitude',
      en: 'Imam Al-Shaarawi’s Reflections on Quran & Yaqin',
    },
    subtitle: {
      ar: 'فضيلة الشيخ محمد متولي الشعراوي رحمه الله',
      fr: 'Cheikh Muhammad Metwally Al-Shaarawi',
      en: 'Sheikh Muhammad Metwally Al-Shaarawi',
    },
    summary: {
      ar: 'مختارات من خواطر إمام الدعاة حول رحمة الله في الفاتحة، وإعجاز «فإني قريب» في الدعاء، وفقه التوكل والرزق الحلال.',
      fr: 'Sélection des enseignements du Cheikh Al-Shaarawi sur Al-Fatiha, la proximité d’Allah dans la Doua et la confiance sereine.',
      en: 'Selected reflections from Sheikh Al-Shaarawi on Surah Al-Fatiha, divine nearness in supplication, and peaceful reliance.',
    },
    pagesEstimate: 26,
    chapters: [
      {
        id: 'shb-c1',
        title: {
          ar: 'بلاغة «وإذا سألك عبادي عني فإني قريب»',
          fr: 'La réponse directe d’Allah à l’invocation du serviteur',
          en: 'Direct Divine Response to Every Believer’s Supplication',
        },
        content: {
          ar: 'لاحظ الشيخ الشعراوي أن كل الأسئلة في القرآن يأتي جوابها بـ«قل»، إلا سؤال الدعاء؛ فلم يقل «قل إني قريب»، بل تولى سبحانه الجواب مباشرة: ﴿فَإِنِّي قَرِيبٌ أُجِيبُ دَعْوَةَ الدَّاعِ إِذَا دَعَانِ﴾؛ لأن الصلة بين العبد وربه لا تحتاج واسطة.',
          fr: 'Dans le verset de l’invocation, Allah répond sans intermédiaire : « Je suis tout proche » pour montrer que le lien du cœur à Dieu est immédiat.',
          en: 'Unlike other Quranic questions beginning with "Say", Allah answers the question of supplication directly: "Indeed I am near"—showing zero barrier between servant and Lord.',
        },
        keyTakeaway: {
          ar: 'ناجِ ربك في أي لحظة بيقين أنه يسمعك وأقرب إليك من حبل الوريد.',
          fr: 'Invoque Allah à chaque instant avec la certitude qu’Il t’écoute.',
          en: 'Call upon Allah anytime knowing He hears immediately.',
        },
      },
      {
        id: 'shb-c2',
        title: {
          ar: 'الفرق بين ملكية الأسباب ومالك الأسباب',
          fr: 'Agir avec les causes tout en s’appuyant sur le Créateur',
          en: 'Working with Means While Relying on the Creator',
        },
        content: {
          ar: 'المؤمن يأخذ بالأسباب لأنها قانون الله في الكون، ولكن قلبه معلق بمسبِّب الأسباب لا بالسبب نفسه؛ فإذا تعذرت الأسباب عند البشر فتح الله خزائنه من حيث لا يحتسب.',
          fr: 'Le croyant emploie les moyens terrestres mais son espérance reste entièrement attachée au Maître de l’univers.',
          en: 'A believer faithfully uses earthly means while anchoring heart-trust strictly in the One who governs all causes.',
        },
        keyTakeaway: {
          ar: 'اجتهد بجوارحك وتوكل بقلبك تنل سكينة الرضا والبركة.',
          fr: 'Effort sincère et confiance du cœur engendrent sérénité et bénédiction.',
          en: 'Strive diligently with your hands and rely calmly with your heart.',
        },
      },
    ],
  },
  {
    id: 'booklet-albani-1',
    scholar: 'al_albani',
    title: {
      ar: 'مختصر صفة صلاة النبي ﷺ من التكبير إلى التسليم',
      fr: 'Abrégé de la Description de la Prière du Prophète ﷺ',
      en: 'Abridged Description of the Prophet’s Prayer ﷺ',
    },
    subtitle: {
      ar: 'الإمام المحدث محمد ناصر الدين الألباني رحمه الله',
      fr: 'Imam Muhammad Nasir ad-Din al-Albani',
      en: 'Imam Muhammad Nasir ad-Din al-Albani',
    },
    summary: {
      ar: 'تلخيص عملي موثق بالأحاديث الصحيحة لصفة الصلاة النبوية في القيام والركوع والسجود والتشهد والخشوع.',
      fr: 'Synthèse méthodique fondée sur les hadiths authentiques pour accomplir la prière fidèlement à la Sunnah.',
      en: 'Verified practical summary grounded in authentic Hadith showing every posture and supplication of Salah.',
    },
    pagesEstimate: 24,
    chapters: [
      {
        id: 'alb1-c1',
        title: {
          ar: 'الطمأنينة والمتابعة الصحيحة في كل ركن',
          fr: 'Sérénité et fidélité à la Sunnah dans chaque posture',
          en: 'Composure & Prophetic Precision in Every Posture',
        },
        content: {
          ar: 'أمر النبي ﷺ المسيء صلاته أن يطمئن في قيامه وركوعه واعتداله وسجوده وجلسته بين السجدتين حتى يأخذ كل عضو مأخذه. وأكد الإمام الألباني على إحياء السنن الثابتة في الأذكار ووضع السترة والخشوع.',
          fr: 'La sérénité et le calme dans chaque posture garantissent la beauté et la perfection de la prière.',
          en: 'Every bone settles calmly in standing, bowing, rising, prostrating, and sitting—preserving unhurried presence before Allah.',
        },
        keyTakeaway: {
          ar: 'صلّ صلاة مودّع وطمئن أركانك لتحفظ روح العبادة.',
          fr: 'Prie chaque prière avec calme comme si c’était la dernière.',
          en: 'Pray calmly without haste so every posture carries reverence.',
        },
      },
    ],
  },
  {
    id: 'booklet-fawzan-1',
    scholar: 'al_fawzan',
    title: {
      ar: 'الإرشاد إلى صحيح الاعتقاد والملخص الفقهي الميسر',
      fr: 'Guide de la Saine Croyance & Précis de Jurisprudence',
      en: 'Guidance to Sound Creed & Concise Jurisprudence',
    },
    subtitle: {
      ar: 'معالي الشيخ د. صالح بن فوزان الفوزان حفظه الله',
      fr: 'Cheikh Saleh al-Fawzan',
      en: 'Sheikh Dr. Saleh al-Fawzan',
    },
    summary: {
      ar: 'مختصر واضح في أركان التوحيد والعبادات اليومية وآداب المعاملات، مكتوب بأسلوب ميسر لعموم طلبة العلم.',
      fr: 'Présentation claire et accessible des fondements de la foi, de la pratique cultuelle et des règles éthiques.',
      en: 'Clear and accessible primer on Tawhid, everyday worship, and ethical conduct.',
    },
    pagesEstimate: 25,
    chapters: [
      {
        id: 'faw1-c1',
        title: {
          ar: 'أثر التوحيد الخالص في حياة المسلم والمجتمع',
          fr: 'Impact du Tawhid pur sur la vie individuelle et sociale',
          en: 'The Fruits of Pure Monotheism in Individual & Social Life',
        },
        content: {
          ar: 'تحقيق التوحيد يثمر الأمن النفسي، والهداية التامة، واجتماع الكلمة على الحق، والالتزام بالأحكام الشرعية في البيع والشراء وصلة الأرحام.',
          fr: 'Le Tawhid procure paix intérieure, droiture éthique et cohésion fraternelle.',
          en: 'Sound monotheism nurtures inner security, clarity of guidance, honesty in transactions, and unity of the community.',
        },
        keyTakeaway: {
          ar: 'صلاح الظاهر والباطن ثمرة من ثمار التوحيد المتبوع بالسنة.',
          fr: 'Droiture du cœur et justice des actes découlent d’une foi authentique.',
          en: 'Righteous hearts and honest actions blossom from pure faith.',
        },
      },
    ],
  },
];

export const ISLAMIC_BOOKS: IslamicBook[] = [
  {
    id: 'book-riyadh',
    category: 'hadith',
    title: {
      ar: 'رياض الصالحين من كلام سيد المرسلين ﷺ',
      fr: 'Les Jardins des Vertueux (Riyad As-Salihin)',
      en: 'Riyad as-Salihin (Gardens of the Righteous)',
    },
    author: {
      ar: 'الإمام يحيى بن شرف النووي رحمه الله',
      fr: 'Imam An-Nawawi',
      en: 'Imam Yahya ibn Sharaf an-Nawawi',
    },
    era: { ar: 'القرن السابع الهجري (ت 676 هـ)', fr: 'VIIe siècle H (676 H)', en: '7th Century AH (676 AH)' },
    summary: {
      ar: 'من أجمع وأبرك كتب الحديث النبوي في التربية والأخلاق والإخلاص والتوبة والصبر والذكر وصلة الرحم، رتب فيه النووي الآيات والأحاديث بأسلوب يسهل تطبيقه يومياً.',
      fr: 'Chef-d’œuvre intemporel de l’éducation spirituelle : versets et hadiths classés sur la sincérité, la patience, l’entraide et le dhikr.',
      en: 'Timeless treasury of Prophetic Hadith on sincerity, repentance, patience, character, family ties, and daily remembrance.',
    },
    volumesLabel: { ar: '١٩ كتاباً · ~١٩٠٠ حديث', fr: '19 Livres · ~1900 Hadiths', en: '19 Books · ~1,900 Hadiths' },
    chapters: [
      {
        id: 'riyadh-ch1',
        title: { ar: 'باب الإخلاص وإحضار النية في جميع الأعمال', fr: 'Chapitre de la Sincérité et de l’Intention', en: 'Chapter on Sincerity & Right Intention' },
        excerpt: {
          ar: '«إنما الأعمال بالنيات، وإنما لكل امرئ ما نوى، فمن كانت هجرته إلى الله ورسوله فهجرته إلى الله ورسوله...» — متفق عليه. فالنية الصالحة تقلب العادات اليومية إلى عبادات مأجورة.',
          fr: '« Les actes ne valent que par les intentions... » Une intention pure transforme les gestes quotidiens en adoration récompensée.',
          en: '"Actions are judged strictly by intentions..." A pure intention turns ordinary daily tasks into rewarded worship.',
        },
        keyBenefits: {
          ar: ['تجديد النية قبل كل عمل للرزق أو التعلم أو مساعدة الأهل.', 'إخفاء الصدقات والطاعات ما أمكن طلباً لرضا الله وحده.'],
          fr: ['Renouveler l’intention avant le travail ou les études.', 'Privilégier la discrétion dans l’aumône.'],
          en: ['Renew sincere intention before work, study, or family care.', 'Guard inner sincerity away from showing off.'],
        },
      },
      {
        id: 'riyadh-ch2',
        title: { ar: 'باب التوبة والصبر والمراقبة', fr: 'Repentir, Patience & Vigilance du cœur', en: 'Repentance, Patience & Mindfulness' },
        excerpt: {
          ar: '«عجباً لأمر المؤمن إن أمره كله خير؛ إن أصابته سراء شكر فكان خيراً له، وإن أصابته ضراء صبر فكان خيراً له» — رواه مسلم. يربي الكتاب المسلم على التفاؤل والرضا.',
          fr: '« Étonnante est l’affaire du croyant : tout en lui est un bien ; reconnaissant dans l’aisance, patient dans l’épreuve. » — Mouslim.',
          en: '"Wondrous is the affair of the believer: everything for him is good—grateful in ease and patient in hardship." — Muslim.',
        },
        keyBenefits: {
          ar: ['الجمع بين الاستغفار اليومي والرجاء الصادق برحمة الله.', 'تحويل الشدائد إلى محطات للثبات والشكر.'],
          fr: ['Associer repentance quotidienne et espoir en la miséricorde divine.', 'Transformer chaque épreuve en élévation.'],
          en: ['Pair daily Istighfar with hopefulness in Allah’s mercy.', 'Meet both ease and trials with gratitude and steadiness.'],
        },
      },
    ],
  },
  {
    id: 'book-hisn',
    category: 'tazkiyah',
    title: {
      ar: 'حصن المسلم من أذكار الكتاب والسنة',
      fr: 'La Citadelle du Musulman (Hisn al-Muslim)',
      en: 'Fortress of the Muslim (Hisn al-Muslim)',
    },
    author: {
      ar: 'فضيلة الشيخ سعيد بن علي بن وهف القحطاني رحمه الله',
      fr: 'Cheikh Saïd ibn Ali Al-Qahtani',
      en: 'Sheikh Sa’id ibn Ali al-Qahtani',
    },
    era: { ar: 'المعاصرون (١٤٠٩ هـ)', fr: 'Contemporain (1409 H)', en: 'Contemporary (1409 AH)' },
    summary: {
      ar: 'أشهر كتاب جامع للأذكار اليومية المسنونة في الصباح والمساء والنوم والمسجد والسفر والهمّ والكرب، مرتب حسب المواقف اليومية للمسلم.',
      fr: 'Le recueil de poche le plus diffusé des invocations authentiques pour chaque instant de la journée et du voyage.',
      en: 'The most beloved pocket compendium of authentic Quranic and Prophetic supplications for every situation of daily life.',
    },
    volumesLabel: { ar: '١٣٢ باباً · ٢٦٧ ذكراً', fr: '132 Chapitres · 267 Invocations', en: '132 Chapters · 267 Adhkar' },
    chapters: [
      {
        id: 'hisn-ch1',
        title: { ar: 'الحصن اليومي: أذكار الصباح والمساء والنوم', fr: 'Protection quotidienne : Matin, Soir & Sommeil', en: 'Daily Shield: Morning, Evening & Sleep Adhkar' },
        excerpt: {
          ar: 'تبدأ أبواب الحصن بالثناء والتوحيد والمعوذات وآية الكرسي وسيد الاستغفار لتغرس السكينة في قلب المؤمن من الفجر إلى المنام.',
          fr: 'De l’aube au coucher, Ayat al-Kursi, les sourates protectrices et Sayyid al-Istighfar entourent le croyant de sérénité.',
          en: 'From dawn to sleep, Ayat al-Kursi, the Three Quls, and Sayyid al-Istighfar anchor the believer’s heart in peace.',
        },
        keyBenefits: {
          ar: ['التحصين الكامل في وقت يسير لا يتجاوز دقائق.', 'استحضار معاني التوكل والتفويض عند تلاوتها.'],
          fr: ['Une protection spirituelle complète en quelques minutes.', 'Méditer le sens de chaque parole prononcée.'],
          en: ['Complete spiritual fortification in just a few minutes daily.', 'Reflect thoughtfully on the words recited.'],
        },
      },
    ],
  },
  {
    id: 'book-raheeq',
    category: 'seerah',
    title: {
      ar: 'الرحيق المختوم — بحث في السيرة النبوية',
      fr: 'Le Nectar Cacheté (Ar-Rahiq Al-Makhtoum)',
      en: 'The Sealed Nectar (Ar-Raheeq Al-Makhtum)',
    },
    author: {
      ar: 'الشيخ صفي الرحمن المباركفوري رحمه الله',
      fr: 'Cheikh Safi Al-Rahman Al-Moubarakfouri',
      en: 'Sheikh Safi-ur-Rahman al-Mubarakpuri',
    },
    era: { ar: 'الحائز على الجائزة العالمية للسيرة', fr: 'Prix mondial de la Sira', en: 'Award-Winning Seerah Classic' },
    summary: {
      ar: 'سيرة عطرة موثقة للنبي محمد ﷺ منذ ولادته بمكة ونزول الوحي في غار حراء، فالصبر في الشعب، ثم الهجرة وبناء دولة المدينة والغزوات حتى فتح مكة وحجة الوداع.',
      fr: 'Récit authentique et vibrant de la vie du Prophète Muhammad ﷺ, de La Mecque à Médine jusqu’au pèlerinage d’adieu.',
      en: 'A gripping, verified biography of Prophet Muhammad ﷺ from Makkah and the Hijrah to Madinah, Makkah’s conquest, and the Farewell Pilgrimage.',
    },
    volumesLabel: { ar: 'مجلد شامل موثق', fr: '1 Volume complet', en: 'Comprehensive 1-Volume Seerah' },
    chapters: [
      {
        id: 'raheeq-ch1',
        title: { ar: 'من غار حراء إلى الهجرة وبناء المسجد النبوي', fr: 'De la grotte de Hira à l’Hégire et Médine', en: 'From Cave Hira to the Hijrah & Masjid an-Nabawi' },
        excerpt: {
          ar: 'لما دخل النبي ﷺ المدينة أرسى أربعة أسس خالدة: بناء المسجد، والمؤاخاة بين المهاجرين والأنصار، وكتابة وثيقة التعايش العادل، ونشر السلام وإطعام الطعام.',
          fr: 'À Médine, le Prophète ﷺ bâtit la mosquée, scella la fraternité entre Mouhajirines et Ansars, et diffusa la paix.',
          en: 'Upon arriving in Madinah, the Prophet ﷺ built the Masjid, united Muhajirun and Ansar in brotherhood, and spread peace and hospitality.',
        },
        keyBenefits: {
          ar: ['فهم حكمة النبي ﷺ في الجمع بين العبادة وبناء المجتمع.', 'محبة الصحابة الأبرار الذين حملوا الرسالة بصبرهم.'],
          fr: ['Comprendre l’équilibre prophétique entre spiritualité et fraternité.', 'S’inspirer de la constance des Compagnons.'],
          en: ['See how Prophetic leadership united worship and community care.', 'Draw strength from the Companions’ perseverance.'],
        },
      },
    ],
  },
  {
    id: 'book-nawawi-adhkar',
    category: 'tazkiyah',
    title: {
      ar: 'الأذكار المنتخب من كلام سيد الأبرار ﷺ',
      fr: 'Le Livre des Invocations (Al-Adhkar) d’An-Nawawi',
      en: 'Al-Adhkar (The Book of Remembrances)',
    },
    author: {
      ar: 'الإمام النووي رحمه الله',
      fr: 'Imam An-Nawawi',
      en: 'Imam An-Nawawi',
    },
    era: { ar: 'القرن السابع الهجري', fr: 'VIIe siècle H', en: '7th Century AH' },
    summary: {
      ar: 'موسوعة فقه الذكر والدعاء؛ لم يكتف فيها بسرد الأذكار بل بيّن شروط القبول وآداب الذاكر وفقه الدعاء في العبادات والمعاملات.',
      fr: 'L’encyclopédie classique sur la jurisprudence du dhikr, ses convenances et l’art d’invoquer Allah.',
      en: 'Classic encyclopedia covering the etiquette, rulings, and spiritual beauty of Prophetic remembrance and supplication.',
    },
    volumesLabel: { ar: 'مرجع أصيل في الأذكار', fr: 'Ouvrage de référence', en: 'Classical Reference' },
    chapters: [
      {
        id: 'naw-adh-ch1',
        title: { ar: 'آداب الذكر وحضور القلب', fr: 'Convenances du Dhikr et présence du cœur', en: 'Etiquette of Dhikr & Presence of Heart' },
        excerpt: {
          ar: 'يُستحب للذاكر طهارة البدن والثوب واستقبال القبلة مع الخضوع وتدبر المعاني؛ فالذكر باللسان والقلب معاً هو أكمل درجات الذكر.',
          fr: 'Allier la parole de la langue à la méditation du cœur élève le dhikr à son plus haut degré.',
          en: 'Combining heartfelt reflection with verbal remembrance raises Dhikr to its highest spiritual rank.',
        },
        keyBenefits: {
          ar: ['التأدب والتدبر أثناء الأذكار اليومية.', 'عدم ترك الذكر ولو بالقلب في كل الأوقات.'],
          fr: ['Réciter avec recueillement et compréhension.', 'Garder le cœur lié à Allah en toute circonstance.'],
          en: ['Recite daily Adhkar calmly with presence of mind.', 'Maintain inner remembrance in all lawful states.'],
        },
      },
    ],
  },
  {
    id: 'book-daa-dawaa',
    category: 'tazkiyah',
    authorTag: 'ibn_qayyim',
    title: {
      ar: 'الداء والدواء (الجواب الكافي لمن سأل عن الدواء الشافي)',
      fr: 'La Maladie et le Remède (Ad-Da’ wa Ad-Dawa’)',
      en: 'The Disease & The Cure (Al-Jawab al-Kafi)',
    },
    author: {
      ar: 'الإمام شمس الدين ابن قيم الجوزية رحمه الله',
      fr: 'Imam Ibn Qayyim Al-Jawziyyah',
      en: 'Imam Ibn Qayyim al-Jawziyyah',
    },
    era: { ar: 'القرن الثامن الهجري (ت 751 هـ)', fr: 'VIIIe siècle H (751 H)', en: '8th Century AH (751 AH)' },
    summary: {
      ar: 'كتاب عظيم في طب القلوب وإصلاح النفوس؛ يشرح أثر الطاعة في طمأنينة الصدر وبركة الرزق، وكيف يتعالج القلب بالقرآن والدعاء والاستغفار.',
      fr: 'Un traité profond de thérapie du cœur expliquant comment la foi, le Coran et la prière guérissent les tourments intérieurs.',
      en: 'A profound manual of spiritual psychology showing how Quran, Dua, and repentance heal the heart and brighten life.',
    },
    volumesLabel: { ar: '١ مجلد · تزكية القلوب', fr: '1 Volume · Spiritualité', en: '1 Volume · Heart Purification' },
    chapters: [
      {
        id: 'daa-ch1',
        title: { ar: 'مفاتيح حياة القلب وبركة الدعاء', fr: 'Les clés de la vie du cœur et la force du Dua', en: 'Keys to a Living Heart & the Power of Dua' },
        excerpt: {
          ar: 'الدعاء من أنفع الأدوية؛ وهو عدو البلاء يدافعه ويعالجه ويمنع نزوله أو يرفعه أو يخففه إذا نزل، وهو سلاح المؤمن مع حسن التوبة.',
          fr: 'L’invocation sincère est le remède le plus puissant contre l’épreuve lorsqu’elle s’accompagne de repentir et de confiance.',
          en: 'Sincere Dua is one of the strongest remedies—shielding the heart, lifting hardship, and deepening faith.',
        },
        keyBenefits: {
          ar: ['المداومة على الدعاء في الرخاء والشدة مع اليقين بالإجابة.', 'غض البصر وصون القلب عما يطفئ نور الإيمان.'],
          fr: ['Persévérer dans l’invocation avec certitude.', 'Préserver le cœur et le regard de ce qui trouble la foi.'],
          en: ['Persist in Dua in ease and hardship with certainty.', 'Protect the eyes and heart to preserve spiritual light.'],
        },
      },
    ],
  },
  {
    id: 'book-fiqh-muyassar',
    category: 'fiqh',
    title: {
      ar: 'الفقه الميسر في ضوء الكتاب والسنة',
      fr: 'Le Fiqh Simplifié à la lumière du Coran et de la Sunnah',
      en: 'Simplified Fiqh in Light of the Quran & Sunnah',
    },
    author: {
      ar: 'نخبة من العلماء والفقهاء',
      fr: 'Collectif de savants',
      en: 'Committee of Islamic Scholars',
    },
    era: { ar: 'مجمع الملك فهد', fr: 'Édition contemporaine claire', en: 'Contemporary Reference' },
    summary: {
      ar: 'مرجع فقهي واضح العبارة يجمع أحكام الطهارة والصلاة والزكاة والصيام والحج والمعاملات مقرونة بالأدلة الشرعية الصحيحة بدون تعقيد.',
      fr: 'Ouvrage clair couvrant purification, prière, zakat, jeûne, pèlerinage et transactions avec preuves authentiques.',
      en: 'Clear, approachable manual covering purification, prayer, Zakat, fasting, Hajj, and dealings backed by authentic evidence.',
    },
    volumesLabel: { ar: '١ مجلد · الفقه والعبادات', fr: '1 Volume · Jurisprudence', en: '1 Volume · Islamic Fiqh' },
    chapters: [
      {
        id: 'fiqh-ch1',
        title: { ar: 'تيسير فقه العبادات اليومية', fr: 'Comprendre sereinement les adorations quotidiennes', en: 'Clarity in Daily Acts of Worship' },
        excerpt: {
          ar: 'جعل الله هذا الدين يسراً؛ فمن أصول الفقه أن المشقة تجلب التيسير، كالمسح على الخفين، والتيمم عند العجز، وقصر الصلاة في السفر.',
          fr: 'L’Islam est une religion de facilité : la difficulté appelle l’allègement comme le Tayammum ou la prière du voyageur.',
          en: 'Islam is built upon ease: hardship brings facilitation, seen in Tayammum, wiping over socks, and traveler prayers.',
        },
        keyBenefits: {
          ar: ['أداء العبادة على علم وبصيرة بعيداً عن الشك والوسوسة.', 'معرفة رخص الله المحبوبة إليه كما يحب عزائمه.'],
          fr: ['Adorer Allah avec science et sérénité.', 'Connaître les facilités légales accordées par miséricorde.'],
          en: ['Worship with clear knowledge free of unnecessary doubts.', 'Honor Allah’s merciful concessions alongside obligations.'],
        },
      },
    ],
  },
  {
    id: 'book-wasitiyyah',
    category: 'aqidah',
    authorTag: 'ibn_taymiyyah',
    title: {
      ar: 'العقيدة الواسطية',
      fr: 'Al-Aqidah Al-Wasitiyyah (Le Credo du Juste Milieu)',
      en: 'Al-Aqidah al-Wasitiyyah',
    },
    author: {
      ar: 'شيخ الإسلام أحمد بن تيمية رحمه الله',
      fr: 'Cheikh Al-Islam Ibn Taymiyyah',
      en: 'Sheikh al-Islam Ibn Taymiyyah',
    },
    era: { ar: 'القرن الثامن الهجري (ت 728 هـ)', fr: 'VIIIe siècle H', en: '8th Century AH' },
    summary: {
      ar: 'متن مختصر جامع في عقيدة أهل السنة والجماعة في توحيد الأسماء والصفات والإيمان بالقدر وأخلاق المؤمنين الوسطية البعيدة عن الغلو والجفاء.',
      fr: 'Texte fondamental exposant la croyance équilibrée sur les Noms d’Allah, le Destin et la droiture morale.',
      en: 'Concise foundational creed text articulating balanced belief in Allah’s Names & Attributes, Divine Decree, and moral integrity.',
    },
    volumesLabel: { ar: 'متن معتمد · شرح ابن عثيمين', fr: 'Traité de croyance', en: 'Core Creed Primer' },
    chapters: [
      {
        id: 'was-ch1',
        title: { ar: 'الوسطية في الاعتقاد والخلق والاجتماع', fr: 'Le juste milieu dans la foi et les relations', en: 'Moderation in Creed & Social Conduct' },
        excerpt: {
          ar: 'ويأمرون بالمعروف وينهون عن المنكر على ما توجبه الشريعة، ويحافظون على الجماعة والائتلاف، ويدعون إلى مكارم الأخلاق ومحاسن الأعمال.',
          fr: 'Les croyants préservent l’unité, encouragent le bien avec sagesse et cultivent les nobles caractères.',
          en: 'Believers preserve unity, encourage goodness with wisdom, uphold family ties, and practice patience and forgiveness.',
        },
        keyBenefits: {
          ar: ['الاعتدال والبعد عن التطرف والتفريط.', 'ربط صحة العقيدة بسلامة الصدر للأمة والمسلمين.'],
          fr: ['Cultiver l’équilibre loin de tout excès.', 'Unir foi droite et fraternité bienveillante.'],
          en: ['Stay balanced away from all extremes.', 'Connect sound belief with kindness and communal unity.'],
        },
      },
    ],
  },
  {
    id: 'book-bidayah',
    category: 'history',
    authorTag: 'history_scholars',
    title: {
      ar: 'البداية والنهاية — مختارات التاريخ والأنبياء',
      fr: 'Al-Bidayah wa An-Nihayah (Histoire & Prophètes)',
      en: 'Al-Bidayah wa an-Nihayah (The Beginning & The End)',
    },
    author: {
      ar: 'الحافظ عماد الدين إسماعيل بن كثير رحمه الله',
      fr: 'Imam Ibn Kathir',
      en: 'Imam Ibn Kathir',
    },
    era: { ar: 'القرن الثامن الهجري (ت 774 هـ)', fr: 'VIIIe siècle H', en: '8th Century AH' },
    summary: {
      ar: 'موسوعة تاريخية إسلامية كبرى تستعرض بدء الخلق وقصص الأنبياء عليهم السلام والسيرة النبوية وتاريخ الخلافة الراشدة والحضارة الإسلامية.',
      fr: 'Grande fresque historique racontant les Prophètes, la Sira et les siècles lumineux de la civilisation islamique.',
      en: 'Monumental Islamic history covering creation, stories of the Prophets, the Prophetic Seerah, and the early Caliphate.',
    },
    volumesLabel: { ar: 'موسوعة التاريخ الإسلامي', fr: 'Encyclopédie historique', en: 'Landmark History Encyclopedia' },
    chapters: [
      {
        id: 'bid-ch1',
        title: { ar: 'سنن الله في التاريخ وعبر الأمم', fr: 'Les leçons divines à travers l’histoire', en: 'Divine Lessons Across Human History' },
        excerpt: {
          ar: 'التاريخ في ميزان القرآن والسنة ليس مجرد حكايات، بل عظة لأولي الألباب تبيّن أن النصر والتمكين مرتبطان بالإيمان والعدل والأخلاق.',
          fr: 'L’histoire selon Ibn Kathir enseigne que la prospérité durable repose sur la foi, la justice et l’éthique.',
          en: 'For Ibn Kathir, history is a mirror of moral law: lasting renewal rises with faith, justice, and integrity.',
        },
        keyBenefits: {
          ar: ['أخذ العبرة من سير الصالحين وثبات الأنبياء.', 'الثقة بوعد الله للمؤمنين الصابرين.'],
          fr: ['Tirer sagesse du vécu des pieux prédécesseurs.', 'Garder confiance en la sagesse divine.'],
          en: ['Learn enduring wisdom from righteous predecessors.', 'Strengthen confidence in Allah’s wisdom across eras.'],
        },
      },
    ],
  },
  ...EXTENDED_ISLAMIC_BOOKS,
];

export const WUDU_INTERACTIVE_STEPS: WuduStep[] = [
  {
    step: 1,
    title: { ar: 'النية والتسمية', fr: 'Intention & Bismillah', en: 'Intention & Bismillah' },
    description: {
      ar: 'ينوي الوضوء بقلبه دون تلفظ بالنية، ويقول: «بسم الله».',
      fr: 'Formuler l’intention dans le cœur (sans la prononcer à voix haute) et dire « Bismillah ».',
      en: 'Set intention silently in the heart and say "Bismillah".',
    },
    rulingTag: { ar: 'شرط وواجب', fr: 'Condition', en: 'Essential' },
  },
  {
    step: 2,
    title: { ar: 'غسل الكفين ثلاثاً', fr: 'Laver les mains (3x)', en: 'Wash Both Hands (3x)' },
    description: {
      ar: 'غسل اليدين إلى الرسغين ثلاث مرات مع تخليل ما بين الأصابع.',
      fr: 'Laver les deux mains jusqu’aux poignets 3 fois en passant entre les doigts.',
      en: 'Wash both hands up to the wrists three times, interlacing fingers.',
    },
    rulingTag: { ar: 'سنة مؤكدة', fr: 'Sunnah', en: 'Sunnah' },
  },
  {
    step: 3,
    title: { ar: 'المضمضة والاستنشاق ثلاثاً', fr: 'Bouche et nez (3x)', en: 'Rinse Mouth & Nose (3x)' },
    description: {
      ar: 'المضمضة وإدارة الماء في الفم، واستنشاق الماء بالأنف برفق ثم استنثاره باليسار ثلاثاً.',
      fr: 'Rincer la bouche puis inspirer doucement l’eau par le nez et se moucher de la main gauche (3 fois).',
      en: 'Rinse the mouth, sniff water gently into the nose and blow it out with the left hand (3x).',
    },
    rulingTag: { ar: 'ركن (من الوجه)', fr: 'Pilier', en: 'Obligatory' },
  },
  {
    step: 4,
    title: { ar: 'غسل الوجه كاملاً ثلاثاً', fr: 'Laver le visage (3x)', en: 'Wash the Face (3x)' },
    description: {
      ar: 'من منبت شعر الرأس المعتاد إلى أسفل الذقن طولاً، ومن الأذن إلى الأذن عرضاً، مع تخليل اللحية الكثيفة.',
      fr: 'Du haut du front jusqu’au menton et d’une oreille à l’autre (3 fois).',
      en: 'From hairline to chin vertically, and ear to ear horizontally (3x).',
    },
    rulingTag: { ar: 'ركن', fr: 'Pilier', en: 'Pillar' },
  },
  {
    step: 5,
    title: { ar: 'غسل اليدين إلى المرفقين ثلاثاً', fr: 'Avant-bras jusqu’aux coudes (3x)', en: 'Wash Arms to Elbows (3x)' },
    description: {
      ar: 'يبدأ باليمنى ثم اليسرى من أطراف الأصابع إلى المرفقين مع إدخال المرفقين في الغسل.',
      fr: 'Commencer par le bras droit puis le gauche, des doigts en incluant bien les coudes.',
      en: 'Right arm first then left, from fingertips thoroughly including the elbows.',
    },
    rulingTag: { ar: 'ركن', fr: 'Pilier', en: 'Pillar' },
  },
  {
    step: 6,
    title: { ar: 'مسح الرأس والأذنين مرة واحدة', fr: 'Essuyer la tête et les oreilles (1x)', en: 'Wipe Head & Ears (1x)' },
    description: {
      ar: 'يمسح برأسه بيديه مبلولتين من مقدمه إلى قفاه ثم يعود إلى مقدمه، ثم يمسح داخل أذنيه بالسبابتين وظاهرهما بالإبهامين.',
      fr: 'Passer les mains humides du front à la nuque puis revenir, puis essuyer l’intérieur et l’extérieur des oreilles.',
      en: 'Pass wet hands from forehead to nape and back once, then wipe inside and behind the ears.',
    },
    rulingTag: { ar: 'ركن', fr: 'Pilier', en: 'Pillar' },
  },
  {
    step: 7,
    title: { ar: 'غسل الرجلين إلى الكعبين ثلاثاً', fr: 'Laver les pieds jusqu’aux chevilles (3x)', en: 'Wash Feet to Ankles (3x)' },
    description: {
      ar: 'غسل القدم اليمنى ثم اليسرى مع إدخال الكعبين وتخليل ما بين الأصابع.',
      fr: 'Laver le pied droit puis le gauche jusqu’au-dessus des chevilles, en nettoyant entre les orteils.',
      en: 'Wash the right foot then left up to and including the ankles, rubbing between toes.',
    },
    rulingTag: { ar: 'ركن', fr: 'Pilier', en: 'Pillar' },
  },
  {
    step: 8,
    title: { ar: 'الدعاء بعد الوضوء', fr: 'Invocation après les ablutions', en: 'Supplication After Wudu' },
    description: {
      ar: '«أشهد أن لا إله إلا الله وحده لا شريك له، وأشهد أن محمداً عبده ورسوله، اللهم اجعلني من التوابين واجعلني من المتطهرين».',
      fr: 'Prononcer la Shahada puis « Allahumma ij’alni mina at-tawwabina waj’alni mina al-mutatahhirin ».',
      en: 'Recite the Shahada followed by "O Allah, make me among those who repent and purify themselves."',
    },
    rulingTag: { ar: 'سنة عظيمة الأجر', fr: 'Sunnah', en: 'Rewarding Sunnah' },
  },
];

export const TAHARA_TOPICS: TaharaTopic[] = [
  {
    id: 'tah-water',
    category: 'water',
    title: {
      ar: 'أقسام المياه في الطهارة',
      fr: 'Les catégories d’eau pour la purification',
      en: 'Categories of Water in Islamic Purification',
    },
    summary: {
      ar: 'الأصل في الماء الطهارة، وينقسم عند التحقيق إلى قسمين: طهور ونجس.',
      fr: 'L’eau pure à l’origine se divise pratiquement en eau purificatrice (Tahur) et eau souillée (Najis).',
      en: 'Water is pure by default and falls into two practical categories: purifying (Tahur) and impure (Najis).',
    },
    points: {
      ar: [
        'الماء الطهور: هو الباقي على أصل خلقته (ماء المطر، البحر، الأنهار، الآبار، الصنبور) ويرفع الحدث ويزيل النجس.',
        'الماء النجس: ما تغير لونه أو طعمه أو ريحه بنجاسة، ولا يجوز الوضوء به.',
        'إذا شك المسلم في طهارة الماء فالأصل بقاؤه طهوراً.',
      ],
      fr: [
        'Eau Tahur : eau naturelle (pluie, mer, puits, robinet) qui purifie des impuretés rituelles et matérielles.',
        'Eau Najis : eau dont la couleur, le goût ou l’odeur a changé à cause d’une impureté.',
        'En cas de doute, le principe de base est que l’eau reste pure.',
      ],
      en: [
        'Tahur (Purifying water): rain, sea, river, well, or tap water; removes both ritual and physical impurity.',
        'Najis (Impure water): water whose color, taste, or smell has changed due to filth.',
        'If unsure, water remains pure by default.',
      ],
    },
    evidence: {
      ar: '﴿وَأَنزَلْنَا مِنَ السَّمَاءِ مَاءً طَهُورًا﴾ — الفرقان 48 · «الماء طهور لا ينجسه شيء»',
      fr: '« Et Nous avons fait descendre du ciel une eau pure » — Coran 25:48',
      en: '"And We sent down from the sky pure, purifying water" — Quran 25:48',
    },
  },
  {
    id: 'tah-nullifiers',
    category: 'nullifiers',
    title: {
      ar: 'نواقض الوضوء المجمع عليها والمختارة',
      fr: 'Ce qui annule les ablutions (Nawaqid al-Wudu)',
      en: 'Nullifiers of Wudu',
    },
    summary: {
      ar: 'معرفة نواقض الوضوء ترفع الوسوسة وتحقق اليقين في صحة الصلاة.',
      fr: 'Connaître avec précision ce qui rompt le Wudu préserve des doutes inutiles.',
      en: 'Knowing the exact nullifiers removes unnecessary whispers of doubt.',
    },
    points: {
      ar: [
        'الخارج من السبيلين (البول، الغائط، الريح، المذي، الودي).',
        'النوم العميق المستغرق الذي يزول معه الإدراك؛ أما النعاس الخفيف جالساً فلا ينقض.',
        'زوال العقل بإغماء أو سكر أو تخدير.',
        'أكل لحم الإبل على الصحيح من السنة.',
        'مس الفرج مباشرة باليد دون حائل عند جمهور العلماء.',
      ],
      fr: [
        'Tout ce qui sort des voies naturelles (urine, selles, gaz...).',
        'Le sommeil profond faisant perdre conscience (la légère somnolence assis n’annule pas).',
        'La perte de conscience (évanouissement, anesthésie).',
        'La consommation de viande de chameau selon le Hadith authentique.',
        'Le toucher direct des parties intimes sans barrière.',
      ],
      en: [
        'Anything exiting the two private passages.',
        'Deep sleep where awareness is lost (light nodding while seated does not nullify).',
        'Loss of consciousness (fainting or anesthesia).',
        'Eating camel meat according to authentic Hadith.',
        'Directly touching private parts without a barrier.',
      ],
    },
    evidence: {
      ar: '«الوضوء مما خرج» · «توضئوا من لحوم الإبل» — رواه مسلم',
      fr: '« Faites vos ablutions après avoir mangé de la viande de chameau » — Sahih Mouslim',
      en: '"Perform Wudu after eating camel meat" — Sahih Muslim',
    },
  },
  {
    id: 'tah-ghusl',
    category: 'ghusl',
    title: {
      ar: 'صفة الغسل الكامل والمجزئ من الجنابة والحيض',
      fr: 'Comment accomplir les grandes ablutions (Ghusl)',
      en: 'How to Perform Complete & Valid Ghusl',
    },
    summary: {
      ar: 'للغسل صفتان: صفة إجزاء واجبة، وصفة كمال مسنونة اقتداءً بالنبي ﷺ.',
      fr: 'Le Ghusl comprend une forme minimale valide et une forme complète selon la Sunnah.',
      en: 'Ghusl has a minimal obligatory form and a complete Prophetic Sunnah form.',
    },
    points: {
      ar: [
        'الغسل المجزئ: النية بالقلب، ثم تعميم سائر البدن بالماء مع المضمضة والاستنشاق، ويجزئ عن الوضوء.',
        'الغسل الكامل: التسمية، غسل الكفين ثلاثاً، غسل الفرج وإزالة الأذى، ثم وضوء الصلاة كاملاً، ثم إفاضة الماء على الرأس ثلاثاً حتى يبلغ الأصول، ثم غسل الشق الأيمن فالأيسر.',
        'في غسل المرأة من الحيض يُستحب تتبع أثر الدم بمسك أو طيب ونقض الضفائر إن اشتدت أو التروي.',
      ],
      fr: [
        'Forme minimale : intention dans le cœur, rincer bouche/nez et mouiller tout le corps.',
        'Forme complète : Bismillah, laver les mains, nettoyer les parties intimes, faire un Wudu complet, verser 3 fois l’eau sur la tête puis le côté droit puis le gauche.',
      ],
      en: [
        'Minimal valid Ghusl: heart intention, rinse mouth and nose, and wash the entire body thoroughly.',
        'Complete Sunnah Ghusl: Bismillah, wash hands, wash private parts, perform full Wudu, pour water over the head 3x reaching the roots, then wash right side then left.',
      ],
    },
    evidence: {
      ar: 'حديث عائشة وميمونة رضي الله عنهما في صفة غسل النبي ﷺ — متفق عليه',
      fr: 'Hadiths d’Aïcha et Maymouna (رضي الله عنهما) — Boukhari & Mouslim',
      en: 'Narrations of Aisha and Maymunah (RA) on the Prophet’s ﷺ Ghusl — Bukhari & Muslim',
    },
  },
  {
    id: 'tah-tayammum',
    category: 'tayammum',
    title: {
      ar: 'أحكام التيمم وصفته عند فقد الماء أو العجز عن استعماله',
      fr: 'Le Tayammum (ablution sèche) en cas d’absence d’eau ou de maladie',
      en: 'Tayammum (Dry Ablution) When Water is Unavailable or Harmful',
    },
    summary: {
      ar: 'التيمم رخصة رحيمة من الله عند انعدام الماء أو خوف الضرر من استعماله لمرض أو برد شديد.',
      fr: 'Le Tayammum est une facilité divine lorsque l’eau manque ou nuit à la santé.',
      en: 'Tayammum is a mercy from Allah when water is absent or using it poses medical harm.',
    },
    points: {
      ar: [
        'النية بالقلب والتسمية.',
        'ضرب الصعيد الطيب (التراب أو الحجر أو الغبار الطاهر) بالكفين ضربةً واحدة.',
        'مسح الوجه كله بالكفين، ثم مسح ظاهر الكفين بعضهما ببعض.',
        'يبطل التيمم بوجود الماء والقدرة على استعماله أو بنواقض الوضوء.',
      ],
      fr: [
        'Formuler l’intention et dire Bismillah.',
        'Frapper une seule fois une terre ou pierre pure avec les deux paumes.',
        'Essuyer le visage puis le dos des mains.',
        'Le Tayammum cesse dès que l’eau redevient disponible ou par ce qui rompt le Wudu.',
      ],
      en: [
        'Make heart intention and say Bismillah.',
        'Strike clean earth/stone once with both palms.',
        'Wipe the face and then the backs of both hands.',
        'Tayammum ends as soon as water becomes usable or Wudu is broken.',
      ],
    },
    evidence: {
      ar: '﴿فَلَمْ تَجِدُوا مَاءً فَتَيَمَّمُوا صَعِيدًا طَيِّبًا فَامْسَحُوا بِوُجُوهِكُمْ وَأَيْدِيكُم مِّنْهُ﴾ — المائدة 6',
      fr: '« Si vous ne trouvez pas d’eau, recourez à une terre pure » — Coran 5:6',
      en: '"And if you find no water, perform Tayammum with clean earth" — Quran 5:6',
    },
  },
];
