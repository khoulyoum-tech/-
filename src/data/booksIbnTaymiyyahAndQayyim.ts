import { BookAuthorTag, IslamicBook } from '../types';
import { buildFullChaptersForSeed } from '../utils/fullContentExpander';

export interface CompactBookSeed {
  id: string;
  category: IslamicBook['category'];
  authorTag: BookAuthorTag;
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
}

export function buildIslamicBook(s: CompactBookSeed): IslamicBook {
  return {
    id: s.id,
    category: s.category,
    authorTag: s.authorTag,
    title: { ar: s.titleAr, fr: s.titleFr, en: s.titleEn },
    author: { ar: s.authorAr, fr: s.authorFr, en: s.authorEn },
    era: { ar: s.eraAr, fr: s.eraFr, en: s.eraEn },
    summary: { ar: s.summaryAr, fr: s.summaryFr, en: s.summaryEn },
    volumesLabel: { ar: s.volumesAr, fr: s.volumesFr, en: s.volumesEn },
    chapters: buildFullChaptersForSeed(s),
  };
}

const IT_AR = 'شيخ الإسلام أحمد بن عبد الحليم بن تيمية رحمه الله';
const IT_FR = 'Cheikh al-Islam Ibn Taymiyyah';
const IT_EN = 'Sheikh al-Islam Ibn Taymiyyah';
const IT_ERA_AR = 'القرن السابع – الثامن الهجري (661–728 هـ)';
const IT_ERA_FR = 'VIIe–VIIIe s. H (661–728 H)';
const IT_ERA_EN = '7th–8th Century AH (661–728 AH)';

const IQ_AR = 'الإمام شمس الدين محمد بن أبي بكر ابن قيم الجوزية رحمه الله';
const IQ_FR = 'Imam Ibn al-Qayyim al-Jawziyyah';
const IQ_EN = 'Imam Ibn al-Qayyim al-Jawziyyah';
const IQ_ERA_AR = 'القرن الثامن الهجري (691–751 هـ)';
const IQ_ERA_FR = 'VIIIe s. H (691–751 H)';
const IQ_ERA_EN = '8th Century AH (691–751 AH)';

const IBN_TAYMIYYAH_RAW: [string, IslamicBook['category'], string, string, string, string, string, string, string, string, string][] = [
  ['it-01', 'aqidah', 'مجموع الفتاوى', 'Majmou’ al-Fatawa (Recueil des Fatawa)', 'Majmu’ al-Fatawa (Compendium of Fatwas)', '37 مجلداً', '37 Volumes', 'أوسع موسوعة علمية لشيخ الإسلام في العقيدة والتفسير والحديث والفقه والسلوك.', 'La grande encyclopédie théologique et juridique de Cheikh al-Islam Ibn Taymiyyah.', 'The vast 37-volume encyclopedia covering creed, tafsir, hadith, fiqh, and spirituality.', 'العقيدة والفقه والأصول'],
  ['it-02', 'aqidah', 'العقيدة الواسطية', 'Al-Aqida al-Wasitiyyah', 'Al-Aqidah al-Wasitiyyah', 'رسالة محررة', 'Épître classique', 'متن مختصر جامع لعقيدة أهل السنة والجماعة في الأسماء والصفات والإيمان والصحابة.', 'Exposé synthétique et précis du dogme sunnite sur les Noms divins, la foi et les Compagnons.', 'Concise classical creed of Ahlus-Sunnah on Allah’s Names, faith, and the Companions.', 'توحيد الأسماء والصفات'],
  ['it-03', 'aqidah', 'اقتضاء الصراط المستقيم لمخالفة أصحاب الجحيم', 'Iqtida as-Sirat al-Mustaqim', 'Following the Straight Path', 'مجلدان', '2 Volumes', 'بيان هدي الإسلام ومجانبة البدع والمشابهة وحفظ الهوية الإيمانية.', 'Étude approfondie sur la préservation de l’identité musulmane et de la Sunnah authentique.', 'Masterwork on upholding the Prophetic Sunnah and avoiding religious innovations.', 'التمسك بالسنة النبوية'],
  ['it-04', 'aqidah', 'منهاج السنة النبوية', 'Minhaj as-Sunnah an-Nabawiyyah', 'Methodology of the Prophetic Sunnah', '9 مجلدات', '9 Volumes', 'موسوعة في الدفاع عن السنة والصحابة والخلفاء الراشدين وتحقيق مسائل الإمامة.', 'Défense monumentale de la Sunnah, des Compagnons et des Califes bien guidés.', 'Monumental defense of the Sunnah, the Companions, and the Rightly Guided Caliphs.', 'الدفاع عن الصحابة والسنة'],
  ['it-05', 'aqidah', 'درء تعارض العقل والنقل', 'Dar’ Ta’arud al-Aql wa an-Naql', 'Harmony of Reason and Revelation', '11 مجلداً', '11 Volumes', 'تقرير توافق العقل الصريح مع النقل الصحيح في أصول الدين.', 'Démonstration rigoureuse de l’accord entre la raison saine et la révélation authentique.', 'Philosophical treatise proving harmony between sound reason and authentic revelation.', 'توافق العقل الصريح والنقل الصحيح'],
  ['it-06', 'tazkiyah', 'العبودية', 'La Servitude (Al-Ubudiyyah)', 'Servitude to Allah (Al-Ubudiyyah)', 'مجلد لطيف', '1 Volume', 'شرح حقيقة العبودية لله والحرية القلبية من رق الهوى والخلق.', 'Traité lumineux sur la véritable adoration d’Allah et la libération du cœur.', 'Inspiring treatise on true servitude to Allah and inner spiritual freedom.', 'حقيقة العبودية والمحبة'],
  ['it-07', 'fiqh', 'السياسة الشرعية في إصلاح الراعي والرعية', 'La Gouvernance Islamique (As-Siyasah ash-Shar’iyyah)', 'Governance According to Shariah', 'مجلد واحد', '1 Volume', 'أصول العدل والأمانة وإقامة القسط في الولاية والأموال والحدود.', 'Les principes de justice, d’intégrité et de responsabilité dans la gestion publique.', 'Principles of justice, public trust, and ethical governance in Islam.', 'العدل وأداء الأمانات'],
  ['it-08', 'fiqh', 'الحسبة في الإسلام', 'Al-Hisbah en Islam', 'Public Morality & Accountability (Al-Hisbah)', 'مجلد واحد', '1 Volume', 'فقه الأمر بالمعروف والنهي عن المنكر وضبط الأسواق والعدل بين الناس.', 'Organisation morale de la cité, éthique commerciale et équité sociale.', 'Islamic civic ethics, market fairness, and gentle promotion of good.', 'الأمر بالمعروف وعدالة المعاملات'],
  ['it-09', 'aqidah', 'الفرقان بين أولياء الرحمن وأولياء الشيطان', 'Le Critère entre les Alliés du Miséricordieux et ceux de Satan', 'Criterion Between Allies of Allah and Satan', 'مجلد واحد', '1 Volume', 'تمييز الولاية الحقة القائمة على الإيمان والتقوى عن الدعاوى الباطلة.', 'Critère clair distinguant la sainteté véridique fondée sur la piété de toute illusion.', 'Clear distinction between true sainthood rooted in Taqwa and false claims.', 'حقيقة الولاية والتقوى'],
  ['it-10', 'aqidah', 'قاعدة جليلة في التوسل والوسيلة', 'Traité sur le Tawassul et la Wasila', 'Treatise on Tawassul and Wasila', 'مجلد واحد', '1 Volume', 'بيان التوسل المشروع والممنوع بأسلوب علمي مؤصل بالكتاب والسنة.', 'Explication documentée des moyens légitimes d’invocation et de rapprochement d’Allah.', 'Scholarly clarification of lawful means of drawing near to Allah.', 'أدب الدعاء والتوسل المشروع'],
  ['it-11', 'fiqh', 'رفع الملام عن الأئمة الأعلام', 'Lever le blâme sur les Grands Imams', 'Removing Blame from the Great Imams', 'رسالة نفيسة', '1 Épître', 'بيان أعذار أئمة الفقه الأربعة عند اختلافهم في العمل ببعض الأحاديث وحفظ مكانتهم.', 'Explication pleine d’équité des raisons pour lesquelles les grands imams ont divergé.', 'Balanced work explaining the noble excuses behind juristic differences among Imams.', 'أدب الخلاف وتوقير العلماء'],
  ['it-12', 'tazkiyah', 'الكلم الطيب', 'Les Bonnes Paroles (Al-Kalim at-Tayyib)', 'The Goodly Word (Al-Kalim at-Tayyib)', 'مجلد لطيف', '1 Volume', 'مختارات نبوية مباركة من الأذكار والأدعية اليومية.', 'Recueil classique d’invocations prophétiques authentiques pour le quotidien.', 'Classic anthology of authentic daily Prophetic remembrances and supplications.', 'الأذكار اليومية المأثورة'],
  ['it-13', 'aqidah', 'الفتوى الحموية الكبرى', 'Al-Fatwa al-Hamawiyyah al-Kubra', 'The Great Fatwa of Hama', 'مجلد واحد', '1 Volume', 'تقرير منهج السلف في إثبات صفات الله تعالى بلا تحريف ولا تمثيل.', 'Exposé fondamental de la voie des pieux prédécesseurs sur les attributs divins.', 'Foundational defense of the early scholars’ creed regarding Allah’s attributes.', 'منهج السلف في الصفات'],
  ['it-14', 'aqidah', 'الرسالة التدمرية', 'L’Épître de Palmyre (At-Tadmuriyyah)', 'The Epistle of Tadmur', 'مجلد واحد', '1 Volume', 'قواعد كلية في توحيد الأسماء والصفات والشرع والقدر.', 'Règles universelles sur les attributs divins, la loi divine et le destin.', 'Universal principles uniting divine attributes, Shariah, and divine decree.', 'توحيد الأسماء والصفات والقدر'],
  ['it-15', 'aqidah', 'كتاب الإيمان', 'Le Livre de la Foi (Kitab al-Iman)', 'The Book of Faith (Kitab al-Iman)', 'مجلد واحد', '1 Volume', 'بحث عميق في حقيقة الإيمان وزيادته ونقصانه وأثر الأعمال الصالحة.', 'Étude majeure sur la nature de la foi, son accroissement et le lien cœur-actes.', 'Deep treatise on the reality of Iman, its increase, and the role of righteous deeds.', 'حقيقة الإيمان قولاً وعملاً'],
  ['it-16', 'aqidah', 'الإيمان الأوسط', 'Al-Iman al-Awsat', 'The Middle Treatise on Faith', 'مجلد واحد', '1 Volume', 'شرح متوسط جامع لمسائل الإيمان والرد على المرجئة والخوارج.', 'Exposé équilibré de la foi sunnite entre les positions extrêmes.', 'Balanced exposition of Sunni faith avoiding both laxity and extremism.', 'الوسطية في مسائل الإيمان'],
  ['it-17', 'tazkiyah', 'أمراض القلوب وشفاؤها', 'Maladies du Cœur et leur Guérison', 'Diseases of the Heart & Their Cure', 'رسالة نفيسة', '1 Épître', 'علاج أمراض القلوب كالحسد والكبر والشهوات بالإيمان والتقوى.', 'Remèdes coraniques contre l’envie, l’orgueil et les passions du cœur.', 'Spiritual remedies for envy, pride, and desires grounded in faith and repentance.', 'تزكية القلوب وعلاج أدوائها'],
  ['it-18', 'tazkiyah', 'التحفة العراقية في الأعمال القلبية', 'At-Tuhfah al-Iraqiyyah (Les Actes du Cœur)', 'The Iraqi Gift on Actions of the Heart', 'رسالة محررة', '1 Épître', 'تحقيق أعمال القلوب من الصدق والإخلاص والمحبة والتوكل والخوف والرجاء.', 'Analyse spirituelle des œuvres du cœur : sincérité, confiance, amour et crainte.', 'Treatise on inner acts of worship: sincerity, trust, love, hope, and reverence.', 'أعمال القلوب الإيمانية'],
  ['it-19', 'aqidah', 'الرسالة المدنية في الحقيقة والمجاز', 'Ar-Risalah al-Madaniyyah', 'The Madinan Epistle', 'رسالة مختصرة', '1 Épître', 'بحث لغوي وعقدي في الألفاظ الشرعية وحقائق النصوص.', 'Analyse linguistique et scripturaire des termes de la Révélation.', 'Linguistic and theological examination of Quranic and Hadith expressions.', 'دلالة الألفاظ الشرعية'],
  ['it-20', 'aqidah', 'الصارم المسلول على شاتم الرسول ﷺ', 'As-Sarim al-Maslul', 'Honor of the Prophet Muhammad ﷺ', '3 مجلدات', '3 Volumes', 'بيان تعظيم جناب النبي ﷺ وحرمة مقام النبوة في الشريعة.', 'Ouvrage de référence sur la vénération due au Prophète Muhammad ﷺ.', 'Classical juridical work on upholding the honor and reverence of the Prophet ﷺ.', 'تعظيم جناب النبوة'],
  ['it-21', 'tafsir', 'مقدمة في أصول التفسير', 'Introduction aux Principes du Tafsir', 'Introduction to Principles of Tafsir', 'رسالة شهيرة', '1 Épître', 'أشهر قاعدة منهجية في فهم القرآن وتفسير القرآن بالقرآن والسنة وأقوال السلف.', 'Le texte fondateur pour comprendre les règles d’exégèse du Coran.', 'The classic foundational primer on methodologies of Quranic exegesis.', 'أصول التفسير الصحيح'],
  ['it-22', 'tafsir', 'التفسير الكبير لشيخ الإسلام ابن تيمية', 'Grand Tafsir d’Ibn Taymiyyah', 'Grand Tafsir of Ibn Taymiyyah', '7 مجلدات', '7 Volumes', 'تفسير تحليلي عميق للسور والآيات المشكلة والقصار والمفصل.', 'Commentaires exégétiques approfondis sur de nombreuses sourates du Coran.', 'In-depth Quranic commentary covering key Surahs and challenging verses.', 'تدبر القرآن وتفسيره'],
  ['it-23', 'aqidah', 'الواسطة بين الحق والخلق', 'L’Intermédiaire entre Allah et la Création', 'Mediation Between Creator and Creation', 'رسالة مختصرة', '1 Épître', 'تحقيق معنى تبليغ الرسل والصلة المباشرة بين العبد وربه في الدعاء والعبادة.', 'Clarification du rôle des prophètes et du lien direct entre le croyant et Allah.', 'Clarifying prophetic conveyance and direct worship of Allah alone.', 'التوحيد الخالص في العبادة'],
  ['it-24', 'fiqh', 'القواعد النورانية الفقهية', 'Les Règles Juridiques Lumineuses', 'Luminous Juristic Principles', 'مجلد واحد', '1 Volume', 'تحرير قواعد الطهارة والصلاة والمعاملات والعقود على أصول الشريعة.', 'Principes clairs sur les adorations, les contrats et les transactions.', 'Illuminating principles on worship, contracts, and Islamic financial rulings.', 'القواعد الفقهية والمعاملات'],
  ['it-25', 'aqidah', 'النبوات', 'Les Prophéties (An-Nubuwwat)', 'The Prophethoods (An-Nubuwwat)', 'مجلدان', '2 Volumes', 'براهين النبوة ومعجزات الأنبياء وخصائص رسالة محمد ﷺ.', 'Preuves rationnelles et scripturaires de la prophétie et des miracles.', 'Proofs of prophethood, miracles, and the finality of Muhammad’s ﷺ message.', 'براهين النبوة والرسالة'],
  ['it-26', 'aqidah', 'الجواب الصحيح لمن بدل دين المسيح', 'La Réponse Authentique (Al-Jawab as-Sahih)', 'The Right Answer (Al-Jawab as-Sahih)', '6 مجلدات', '6 Volumes', 'حوار علمي ومقارنة أديان رصينة لإثبات رسالة الإسلام وصدق النبوات.', 'Dialogue théologique monumental et étude comparée des Écritures.', 'Monumental comparative religion dialogue affirming the universal message of Islam.', 'مقارنة الأديان وبراهين الإسلام'],
  ['it-27', 'aqidah', 'الصفدية', 'As-Safadiyyah', 'Treatise of Safad', 'مجلدان', '2 Volumes', 'الرد العلمي على الفلاسفة في مسألة النبوات وخلق العالم.', 'Réfutation philosophique argumentée sur la création et la prophétie.', 'Philosophical defense of creation and revelation.', 'تحقيق مسائل الفلسفة والنبوة'],
  ['it-28', 'fiqh', 'الأمر بالمعروف والنهي عن المنكر', 'Commander le Bien et Interdire le Blâmable', 'Enjoining Good & Forbidding Wrong', 'رسالة مختصرة', '1 Épître', 'ضوابط النصيحة بالرفق والعلم والحكمة وموازنة المصالح والمفاسد.', 'Règles de sagesse, de douceur et d’équilibre dans le conseil fraternel.', 'Guidelines of wisdom, gentleness, and balance in advising society.', 'النصيحة بالحكمة والرفق'],
  ['it-29', 'tazkiyah', 'قاعدة في المحبة', 'Traité sur l’Amour d’Allah', 'Treatise on Love of Allah', 'مجلد لطيف', '1 Volume', 'أسباب محبة الله للعبد ومحبة العبد لربه وآثارها في الطاعة.', 'Les causes et les fruits de l’amour sincère envers Allah.', 'Causes and spiritual fruits of loving Allah and being loved by Him.', 'المحبة الإلهية وآثارها'],
  ['it-30', 'tazkiyah', 'قاعدة في الصبر', 'Traité sur la Patience', 'Treatise on Patience', 'رسالة لطيفة', '1 Épître', 'أنواع الصبر الثلاثة وفضله على الجزع والرضا بالقضاء.', 'Les trois degrés de la patience et la sérénité face au décret divin.', 'The three pillars of patience and serenity with divine decree.', 'الصبر الجميل والرضا'],
  ['it-31', 'tazkiyah', 'الاستقامة', 'La Rectitude (Al-Istiqamah)', 'Steadfastness (Al-Istiqamah)', 'مجلدان', '2 Volumes', 'تقرير أن الكرامة الحقيقية في لزوم الاستقامة والكتاب والسنة.', 'La véritable élévation spirituelle réside dans la droiture et la constance.', 'Demonstrating that true spiritual honor lies in steadfastness upon the Sunnah.', 'الاستقامة على الشرع'],
  ['it-32', 'fiqh', 'مجموع فتاوى النساء لابن تيمية', 'Fatawa sur les Femmes — Ibn Taymiyyah', 'Fatwas Concerning Women — Ibn Taymiyyah', 'مجلد واحد', '1 Volume', 'أحكام الطهارة والصلاة والأسرة والزواج والحجاب للمرأة المسلمة.', 'Réponses juridiques dédiées aux droits, adorations et vertus de la musulmane.', 'Juridical rulings addressing worship, marriage, rights, and dignity of Muslim women.', 'فقه المرأة المسلمة'],
  ['it-33', 'aqidah', 'الوصية الصغرى والوصية الكبرى', 'Les Deux Testaments Spirituels', 'The Lesser & Greater Spiritual Counsels', 'رسالتان', '2 Épîtres', 'وصايا جامعة في تقوى الله وتعلم العلم النافع والأخلاق.', 'Conseils précieux sur la piété, la recherche du savoir et le bon comportement.', 'Heartfelt advice on piety, seeking beneficial knowledge, and noble manners.', 'الوصايا الجامعة للعلم والتقوى'],
  ['it-34', 'fiqh', 'مناسك الحج لابن تيمية', 'Les Rites du Hajj selon Ibn Taymiyyah', 'Rites of Hajj by Ibn Taymiyyah', 'رسالة محققة', '1 Épître', 'شرح مختصر لأحكام الإحرام والطواف والسعي والوقوف بعرفة.', 'Guide concis des rites du pèlerinage conformément à la Sunnah.', 'Concise guide to the rites of Hajj and Umrah according to the Sunnah.', 'فقه الحج والعمرة'],
  ['it-35', 'aqidah', 'شرح حديث النزول', 'Commentaire du Hadith de la Descente Divine', 'Commentary on the Hadith of Descent', 'مجلد واحد', '1 Volume', 'بيان فضل قيام الليل والثلث الأخير والدعاء مع تنزيه الله تعالى.', 'Méditation sur la prière du dernier tiers de la nuit et les attributs divins.', 'Insights on the last third of the night, sincere prayer, and divine majesty.', 'فضل الثلث الأخير والدعاء'],
];

const IBN_QAYYIM_RAW: [string, IslamicBook['category'], string, string, string, string, string, string, string, string, string][] = [
  ['iq-01', 'tazkiyah', 'مدارج السالكين بين منازل إياك نعبد وإياك نستعين', 'Les Sentiers des Itinérants (Madarij as-Salikin)', 'Ranks of the Divine Seekers (Madarij as-Salikin)', '3 مجلدات', '3 Volumes', 'أعظم كتاب في منازل السلوك والتربية القلبية شرحاً لمنازل السائرين على ضوء الكتاب والسنة.', 'Chef-d’œuvre monumental de spiritualité sunnite commentant les stations du cœur.', 'Masterpiece of Islamic spirituality exploring the stations of the heart toward Allah.', 'منازل القلوب والتزكية'],
  ['iq-02', 'seerah', 'زاد المعاد في هدي خير العباد ﷺ', 'Le Viatique de l’Au-delà (Zad al-Ma’ad)', 'Provisions for the Hereafter (Zad al-Ma’ad)', '6 مجلدات', '6 Volumes', 'موسوعة شاملة في هدي النبي ﷺ في عبادته وسفره وغزواته ومعاملاته وطبه وأخلاقه.', 'Encyclopédie unique de la guidée du Prophète ﷺ dans chaque aspect de la vie.', 'Unmatched encyclopedia detailing the Prophet’s ﷺ guidance in worship, travel, medicine, and conduct.', 'الهدي النبوي الشامل'],
  ['iq-03', 'tazkiyah', 'الداء والدواء (الجواب الكافي)', 'Le Mal et le Remède (Al-Jawab al-Kafi)', 'The Disease and the Cure', 'مجلد واحد', '1 Volume', 'تشخيص عميق لآثار الذنوب وعلاجها بالتوبة والذكر وحسن الظن بالله.', 'Analyse pénétrante de la guérison du cœur par le repentir et la sincérité.', 'Profound spiritual classic diagnosing sins and prescribing repentance, dhikr, and hope.', 'علاج القلوب بالتوبة والذكر'],
  ['iq-04', 'fiqh', 'إعلام الموقعين عن رب العالمين', 'I’lam al-Muwaqqi’in', 'Guiding Those Who Sign on Behalf of the Lord', '4 مجلدات', '4 Volumes', 'موسوعة في أصول الفقه ومقاصد الشريعة والفتوى والقياس وسد الذرائع.', 'Traité majeur sur les fondements du droit islamique, les finalités et la fatwa.', 'Monumental work on Usul al-Fiqh, objectives of Shariah, and juristic reasoning.', 'أصول الفقه ومقاصد الشريعة'],
  ['iq-05', 'tazkiyah', 'الوابل الصيب من الكلم الطيب', 'La Pluie Bienfaisante des Bonnes Paroles', 'The Invocation of God (Al-Wabil as-Sayyib)', 'مجلد واحد', '1 Volume', 'أكثر من سبعين فائدة لذكر الله مع أذكار الصباح والمساء والأحوال.', 'Plus de soixante-dix fruits spirituels du dhikr et des invocations quotidiennes.', 'Over seventy spiritual benefits of remembrance of Allah paired with daily Adhkar.', 'فوائد الذكر وأسراره'],
  ['iq-06', 'tazkiyah', 'الفوائد', 'Les Enseignements Précieux (Al-Fawa’id)', 'A Collection of Wise Sayings (Al-Fawa’id)', 'مجلد واحد', '1 Volume', 'خواطر ولطائف قرآنية وإيمانية بليغة تفتح أبواب التدبر ومحبة الله.', 'Méditations profondes et perles de sagesse sur le Coran et la foi.', 'Eloquent reflections on Quranic wisdom, heart purity, and purposeful living.', 'لطائف التدبر والحكمة'],
  ['iq-07', 'tazkiyah', 'عدة الصابرين وذخيرة الشاكرين', 'La Provision des Patients et des Reconnaissants', 'Patience and Gratitude (Uddat as-Sabirin)', 'مجلد واحد', '1 Volume', 'تحليل بديع لفضل الصبر والشكر وأيهما أفضل في أحوال المؤمن.', 'Analyse lumineuse de la patience dans l’épreuve et de la gratitude dans l’aisance.', 'Classic treatise exploring the twin virtues of patience and gratitude.', 'فقه الصبر والشكر'],
  ['iq-08', 'aqidah', 'الروح', 'Le Livre de l’Âme (Kitab ar-Ruh)', 'The Book of the Soul (Kitab ar-Ruh)', 'مجلد واحد', '1 Volume', 'مسائل البرزخ وأحوال الأرواح وسؤال القبر وانتفاع الميت بالدعاء والصدقة.', 'Réponses documentées sur l’âme, la vie intermédiaire (Barzakh) et les prières pour les défunts.', 'Comprehensive classical inquiry into the soul, Barzakh, and prayers for the deceased.', 'أحوال الروح والبرزخ'],
  ['iq-09', 'tazkiyah', 'حادي الأرواح إلى بلاد الأفراح', 'Le Guide des Âmes vers le Paradis', 'Spurring Souls to the Realms of Joy', 'مجلد واحد', '1 Volume', 'وصف تفصيلي لنعيم الجنة وأبوابها وأنهارها ورؤية الله تعالى تشويقاً للعمل الصالح.', 'Description vivante et authentique des délices du Paradis pour stimuler l’âme.', 'Inspiring description of Paradise, its gates, and eternal blessings from authentic texts.', 'وصف الجنة والشوق إليها'],
  ['iq-10', 'tazkiyah', 'روضة المحبين ونزهة المشتاقين', 'Le Jardin des Amoureux', 'Garden of the Lovers', 'مجلد واحد', '1 Volume', 'فلسفة المحبة الطاهرة والوفاء والعفة وضبط العواطف بالشرع.', 'Réflexions sur l’amour chaste, la fidélité et la noblesse des sentiments en Islam.', 'Reflections on pure love, fidelity, chastity, and refined human emotion.', 'العفة والمحبة الطاهرة'],
  ['iq-11', 'tazkiyah', 'طريق الهجرتين وباب السعادتين', 'La Voie des Deux Hégires', 'The Path of the Two Migrations', 'مجلدان', '2 Volumes', 'تفصيل الهجرة إلى الله بالتوحيد وإلى رسوله ﷺ بالمتابعة وطبقات الناس في السير.', 'Les deux voyages du cœur : vers Allah par la sincérité et vers le Prophète ﷺ par le suivi.', 'Journeying to Allah through sincerity and to the Prophet ﷺ through following the Sunnah.', 'الهجرة إلى الله ورسوله'],
  ['iq-12', 'tazkiyah', 'مفتاح دار السعادة ومنشور ولاية العلم والإرادة', 'La Clé de la Demeure du Bonheur', 'Key to the Abode of Happiness', 'مجلدان', '2 Volumes', 'بيان فضل العلم والحكمة والتأمل في آيات الله الكونية في السماوات والأرض.', 'Éloge du savoir, de la sagesse et de la contemplation des merveilles de la création.', 'Celebrating the nobility of knowledge, wisdom, and contemplation of creation.', 'فضل العلم والتفكر الكوني'],
  ['iq-13', 'tazkiyah', 'إغاثة اللهفان من مصايد الشيطان', 'Le Secours à l’Affligé contre les Pièges de Satan', 'Rescuing the Distressed from Satan’s Traps', 'مجلدان', '2 Volumes', 'كشف مداخل الشيطان على القلوب والوسوسة وتحصين النفس بالإيمان.', 'Décryptage des ruses de Satan et remèdes contre l’angoisse et les scrupules.', 'Unmasking spiritual whispers and protecting the heart through faith and clarity.', 'حماية القلب من الوساوس'],
  ['iq-14', 'tafsir', 'التبيان في أقسام القرآن', 'Les Serments dans le Coran (At-Tibyan)', 'Exposition of the Quranic Oaths', 'مجلد واحد', '1 Volume', 'تفسير بديع لآيات القسم في كتاب الله وأسرار الربط بين المقسم به والمقسم عليه.', 'Exégèse lumineuse des serments coraniques et de leurs sagesses.', 'Illuminating study of divine oaths in the Quran and their profound wisdom.', 'أسرار القسم في القرآن'],
  ['iq-15', 'tazkiyah', 'جلاء الأفهام في فضل الصلاة والسلام على خير الأنام ﷺ', 'Jala’ al-Afham — Les Bénédictions sur le Prophète ﷺ', 'Clarifying Understanding on Salawat ﷺ', 'مجلد واحد', '1 Volume', 'أحكام الصلاة على النبي ﷺ ومواطنها وثمراتها الأربعون للمؤمن.', 'Vertus, moments recommandés et bienfaits des prières sur le Prophète ﷺ.', 'Comprehensive work on the virtues, occasions, and blessings of Salawat upon the Prophet ﷺ.', 'الصلاة والسلام على النبي ﷺ'],
  ['iq-16', 'tafsir', 'بدائع الفوائد', 'Merveilles des Enseignements (Bada’i al-Fawa’id)', 'Wonders of Benefit (Bada’i al-Fawa’id)', '4 مجلدات', '4 Volumes', 'لطائف لغوية وتفسيرية وفقهية في آيات القرآن والأحاديث والأدب.', 'Recueil précieux de subtilités linguistiques, juridiques et coraniques.', 'Rich treasury of Arabic linguistics, Quranic subtleties, and legal insights.', 'اللطائف القرآنية واللغوية'],
  ['iq-17', 'fiqh', 'تحفة المودود بأحكام المولود', 'Le Cadeau au Nouveau-Né (Tuhfat al-Mawdud)', 'Gift for the Newborn (Tuhfat al-Mawdud)', 'مجلد واحد', '1 Volume', 'أحكام المولود والعقيقة والتسمية والتربية الإسلامية للطفل.', 'Règles de la naissance : Aqîqa, choix du prénom et éducation bienveillante.', 'Complete guide on newborn rites, naming, Aqiqah, and nurturing children.', 'أحكام المولود وتربية الأبناء'],
  ['iq-18', 'fiqh', 'الطرق الحكمية في السياسة الشرعية', 'Les Voies de la Sagesse Judiciaire', 'Methods of Sound Judgment in Shariah', 'مجلد واحد', '1 Volume', 'أصول القضاء والفراسة والبينات وتحقيق العدالة ورفع المظالم.', 'Fondements de la justice, des preuves et de l’équité judiciaire en Islam.', 'Principles of judicial fairness, evidence, and discernment in governance.', 'العدل والقضاء والبينات'],
  ['iq-19', 'aqidah', 'شفاء العليل في مسائل القضاء والقدر والحكمة والتعليل', 'La Guérison du Malade sur le Destin et la Sagesse', 'Healing the Questioner on Destiny & Wisdom', 'مجلد واحد', '1 Volume', 'أوسع بحث مؤصل في القدر وحكمة الله ورحمته في أفعاله.', 'Étude approfondie sur le décret divin, le libre arbitre et la sagesse d’Allah.', 'Thorough study of divine decree, human responsibility, and divine wisdom.', 'فهم القضاء والقدر'],
  ['iq-20', 'aqidah', 'اجتماع الجيوش الإسلامية', 'Ijtima’ al-Juyush al-Islamiyyah', 'Gathering of the Islamic Armies', 'مجلد واحد', '1 Volume', 'جمع نصوص الوحي وأقوال الأئمة في علو الله تعالى على عرشه.', 'Recueil des textes et témoignages des imams sur la transcendance d’Allah.', 'Compilation of scriptural texts and scholarly consensus on Allah’s transcendence.', 'علو الله وتنزيهه'],
  ['iq-21', 'aqidah', 'الصواعق المرسلة على الجهمية والمعطلة', 'As-Sawa’iq al-Mursalah', 'The Sent Thunderbolts', '4 مجلدات', '4 Volumes', 'تحقيق قواعد التفسير واللغة والرد على الشبهات العقدية.', 'Analyse rigoureuse de la langue arabe et des fondements du dogme.', 'Rigorous linguistic and theological defense of scriptural meanings.', 'قواعد اللغة والاعتقاد'],
  ['iq-22', 'aqidah', 'هداية الحيارى في أجوبة اليهود والنصارى', 'La Guidée des Perplexes (Hidayat al-Hayara)', 'Guidance for the Uncertain', 'مجلد واحد', '1 Volume', 'براهين رسالة محمد ﷺ والبشارات به في الكتب السابقة.', 'Preuves scripturaires de la prophétie de Muhammad ﷺ et dialogue serein.', 'Clarifying proofs of Prophet Muhammad’s ﷺ mission with clarity and wisdom.', 'براهين النبوة المحمدية'],
  ['iq-23', 'fiqh', 'أحكام أهل الذمة', 'Les Statuts des Gens du Pacte', 'Rulings of Protected Citizens (Ahl adh-Dhimmah)', '3 مجلدات', '3 Volumes', 'دراسة فقهية تاريخية في عقود الأمان والمعاملات في الدولة الإسلامية.', 'Étude historique et juridique sur la coexistence et les contrats civiques.', 'Historical juristic study on civic treaties and legal protections.', 'الفقه الاجتماعي والعقود'],
  ['iq-24', 'fiqh', 'الطب النبوي (مستخرج من زاد المعاد)', 'La Médecine Prophétique', 'The Prophetic Medicine (At-Tibb an-Nabawi)', 'مجلد واحد', '1 Volume', 'هدي النبي ﷺ في التداوي والوقاية والعسل والحبة السوداء والرقية الشرعية.', 'Synthèse célèbre des conseils prophétiques sur la santé, la nutrition et les soins.', 'Beloved guide on Prophetic guidance in health, nutrition, honey, black seed, and Ruqyah.', 'الطب النبوي والوقاية'],
  ['iq-25', 'hadith', 'المنار المنيف في الصحيح والضعيف', 'Le Phare Élevé (Al-Manar al-Munif)', 'The Lofty Beacon on Authentic & Weak Hadith', 'مجلد صغير', '1 Petit Volume', 'ضوابط نقد المتون ومعرفة الحديث الموضوع دون الحاجة لتتبع الأسانيد.', 'Critères pratiques pour reconnaître les hadiths authentiques des récits fabriqués.', 'Practical criteria for distinguishing authentic Prophetic traditions from fabrications.', 'ضوابط نقد الحديث'],
  ['iq-26', 'aqidah', 'الكافية الشافية في الانتصار للفرقة الناجية (النونية)', 'Le Poème en Noun (Al-Kafiyah ash-Shafiyah)', 'The Sufficient & Healing Poem (Nuniyyah)', 'مجلد واحد', '1 Volume', 'أشهر منظومة عقدية في التوحيد والجنة والرد على أهل البدع.', 'Célèbre poème didactique de plus de 5000 vers sur la foi et le Paradis.', 'Renowned didactic poem summarizing creed, divine attributes, and Paradise.', 'منظومة التوحيد والجنة'],
  ['iq-27', 'tafsir', 'تفسير المعوذتين', 'Tafsir des Sourates Al-Falaq et An-Nas', 'Commentary on Al-Falaq & An-Nas', 'رسالة محررة', '1 Épître', 'أجمل ما كُتب في شرح سورتي المعوذتين وأسرار الاستعاذة اليومية.', 'Le commentaire le plus célèbre des deux sourates protectrices.', 'The finest classical commentary on the two protective Surahs.', 'أسرار التحصين بالمعوذتين'],
  ['iq-28', 'tafsir', 'التفسير القيم (جمع من كتبه)', 'At-Tafsir al-Qayyim', 'The Precious Tafsir of Ibn al-Qayyim', 'مجلد واحد', '1 Volume', 'جمع بدائع تفسير ابن القيم للآيات القرآنية من سائر مصنفاته.', 'Anthologie complète des commentaires coraniques disséminés dans l’œuvre d’Ibn al-Qayyim.', 'Compiled treasury of Ibn al-Qayyim’s Quranic insights across all his books.', 'درر التفسير القرآني'],
  ['iq-29', 'tafsir', 'أمثال القرآن لابن القيم', 'Les Paraboles du Coran', 'Parables of the Quran', 'رسالة لطيفة', '1 Épître', 'شرح الأمثال المضروبة في القرآن الكريم وتقريب المعاني الإيمانية.', 'Explication des paraboles coraniques et de leurs leçons spirituelles.', 'Illuminating explanation of Quranic parables and their spiritual lessons.', 'تدبر الأمثال القرآنية'],
  ['iq-30', 'tazkiyah', 'الفروسية', 'L’Art de la Chevalerie (Al-Furusiyyah)', 'Islamic Chivalry & Horsemanship', 'مجلد واحد', '1 Volume', 'آداب القوة والرمي والشجاعة وجمع السيف والقلم في نصرة الحق.', 'Éthique du courage, de la discipline physique et de la défense de la justice.', 'Treatise on noble discipline, archery, courage, and defending truth.', 'الشجاعة والقوة الإيمانية'],
  ['iq-31', 'hadith', 'تهذيب سنن أبي داود وإيضاح مشكلاته', 'Tahdhib Sunan Abi Dawud', 'Refinement of Sunan Abi Dawud', 'مجلدان', '2 Volumes', 'تحقيقات حديثية وفقهية رفيعة على أحاديث سنن أبي داود.', 'Annotations critiques de hadith et de jurisprudence sur les Sunan d’Abou Dawoud.', 'High-level hadith and juristic annotations on Sunan Abi Dawud.', 'تحقيق أحاديث الأحكام'],
  ['iq-32', 'tazkiyah', 'رسالة ابن القيم إلى أحد إخوانه', 'Lettre d’Ibn al-Qayyim à l’un de ses Frères', 'Ibn al-Qayyim’s Letter to a Brother', 'رسالة لطيفة', '1 Épître', 'وصية مؤثرة في أسباب السعادة والثبات وعلو الهمة في طلب الآخرة.', 'Lettre chaleureuse sur la sérénité, la persévérance et les hautes aspirations.', 'Moving epistle on spiritual happiness, steadfastness, and lofty ambition.', 'وصايا السعادة الإيمانية'],
  ['iq-33', 'tazkiyah', 'مختصر إغاثة اللهفان — تهذيب القلوب', 'Abrégé du Secours à l’Affligé', 'Concise Rescuing the Distressed', 'مجلد لطيف', '1 Volume', 'خلاصة عملية لعلاج الغفلة وتحصين القلب بالقرآن والذكر.', 'Synthèse pratique pour fortifier le cœur par le Coran et le rappel.', 'Practical distillation for strengthening the heart through Quran and Dhikr.', 'تهذيب النفوس وتحصينها'],
  ['iq-34', 'fiqh', 'زاد المسافرين — فقه السفر من زاد المعاد', 'Le Guide du Voyageur selon la Sunnah', 'The Traveler’s Guide from Zad al-Ma’ad', 'رسالة عملية', '1 Épître', 'تلخيص هدي النبي ﷺ في السفر والدعاء والقصر والجمع.', 'Résumé pratique de la conduite du Prophète ﷺ en voyage.', 'Concise handbook on Prophetic travel supplications and prayer concessions.', 'أحكام وآداب السفر'],
  ['iq-35', 'tazkiyah', 'الرسالة التبوكية (زاد المهاجر إلى ربه)', 'L’Épître de Tabouk', 'The Epistle of Tabuk', 'رسالة لطيفة', '1 Épître', 'شرح قول الله تعالى ﴿وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ﴾ والهجرة القلبية إلى الله.', 'Méditation sur l’entraide dans le bien et la marche intérieure vers Allah.', 'Reflection on cooperation in righteousness and inward migration toward Allah.', 'التعاون على البر والتقوى'],
];

export const BOOKS_IBN_TAYMIYYAH_AND_QAYYIM: IslamicBook[] = [
  ...IBN_TAYMIYYAH_RAW.map(([id, category, titleAr, titleFr, titleEn, volumesAr, volumesFr, summaryAr, summaryFr, summaryEn, focusAr]) =>
    buildIslamicBook({
      id,
      category,
      authorTag: 'ibn_taymiyyah',
      titleAr,
      titleFr,
      titleEn,
      authorAr: IT_AR,
      authorFr: IT_FR,
      authorEn: IT_EN,
      eraAr: IT_ERA_AR,
      eraFr: IT_ERA_FR,
      eraEn: IT_ERA_EN,
      volumesAr,
      volumesFr,
      volumesEn: volumesFr,
      summaryAr,
      summaryFr,
      summaryEn,
      focusAr,
      focusFr: titleFr,
      focusEn: titleEn,
    })
  ),
  ...IBN_QAYYIM_RAW.map(([id, category, titleAr, titleFr, titleEn, volumesAr, volumesFr, summaryAr, summaryFr, summaryEn, focusAr]) =>
    buildIslamicBook({
      id,
      category,
      authorTag: 'ibn_qayyim',
      titleAr,
      titleFr,
      titleEn,
      authorAr: IQ_AR,
      authorFr: IQ_FR,
      authorEn: IQ_EN,
      eraAr: IQ_ERA_AR,
      eraFr: IQ_ERA_FR,
      eraEn: IQ_ERA_EN,
      volumesAr,
      volumesFr,
      volumesEn: volumesFr,
      summaryAr,
      summaryFr,
      summaryEn,
      focusAr,
      focusFr: titleFr,
      focusEn: titleEn,
    })
  ),
];
