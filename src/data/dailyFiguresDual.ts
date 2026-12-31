import { Language } from '../types';

export interface DailyPersonalityEntry {
  name: Record<Language, string>;
  era: Record<Language, string>;
  origin: Record<Language, string>;
  specialty: Record<Language, string>;
  biography: Record<Language, string>;
  famousQuote: Record<Language, string>;
  legacy: Record<Language, string>;
}

export interface DualDailyPersonalities {
  id: string;
  dayNumber: number;
  islamicFigure: DailyPersonalityEntry;
  arabFigure: DailyPersonalityEntry;
}

export const DAILY_DUAL_PERSONALITIES: DualDailyPersonalities[] = [
  {
    id: 'dual-1',
    dayNumber: 1,
    islamicFigure: {
      name: { ar: 'أبو بكر الصديق رضي الله عنه', fr: 'Abou Bakr As-Siddiq (RA)', en: 'Abu Bakr As-Siddiq (RA)' },
      era: { ar: '13 هـ · أول الخلفاء الراشدين', fr: '13 H · 1er Calife Bien Guidé', en: '13 AH · First Rightly-Guided Caliph' },
      origin: { ar: 'مكة المكرمة', fr: 'La Mecque', en: 'Makkah Al-Mukarramah' },
      specialty: { ar: 'الصدق والثبات وجمع القرآن', fr: 'Véracité & Compilation du Coran', en: 'Truthfulness & Compilation of Quran' },
      biography: {
        ar: 'أول من آمن من الرجال، ورفيق النبي ﷺ في الغار والهجرة. أنفق ماله كله في سبيل الله، وثبت على الحق يوم وفاة الرسول ﷺ، وأمر بجمع القرآن الكريم في صحف بعد معركة اليمامة.',
        fr: 'Premier homme à embrasser l’Islam et compagnon du Prophète ﷺ dans la grotte. Il dépensa toute sa fortune pour Allah et ordonna la compilation du Coran.',
        en: 'First man to accept Islam and the Prophet’s ﷺ companion in the cave of Thawr. He spent his wealth for Allah and ordered the compilation of the Quran.',
      },
      famousQuote: {
        ar: '«من كان يعبد محمداً فإن محمداً قد مات، ومن كان يعبد الله فإن الله حي لا يموت».',
        fr: '« Quiconque adorait Muhammad, Muhammad est mort ; quiconque adore Allah, Allah est Vivant et ne meurt jamais. »',
        en: '"Whoever worshipped Muhammad, Muhammad has passed away; whoever worships Allah, Allah is Ever-Living and never dies."',
      },
      legacy: {
        ar: 'صان وحدة الأمة وحفظ كتاب الله من الضياع بفضل الله ثم عزيمته.',
        fr: 'Préserva l’unité de la Oummah et la sauvegarde du Noble Coran.',
        en: 'Preserved the unity of the Ummah and the preservation of the Quran.',
      },
    },
    arabFigure: {
      name: { ar: 'محمد بن موسى الخوارزمي', fr: 'Al-Khawarizmi', en: 'Muhammad ibn Musa al-Khwarizmi' },
      era: { ar: '164–232 هـ · العصر العباسي الذهبي', fr: 'VIIIe–IXe siècle · Bagdad', en: '780–850 CE · Abbasid Golden Age' },
      origin: { ar: 'بيت الحكمة — بغداد', fr: 'Maison de la Sagesse, Bagdad', en: 'House of Wisdom, Baghdad' },
      specialty: { ar: 'مؤسس علم الجبر والخوارزميات', fr: 'Père de l’Algèbre & des Algorithmes', en: 'Father of Algebra & Algorithms' },
      biography: {
        ar: 'عالم عربي مسلم فذّ ألّف كتاب «المختصر في حساب الجبر والمقابلة» الذي استمد منه العالم كلمة (Algebra)، كما ارتبط اسمه اللاتيني بمصطلح الخوارزميات (Algorithm) وأسس الجغرافيا الفلكية.',
        fr: 'Savant génial dont le traité d’algèbre donna naissance au mot Algèbre et dont le nom latinisé engendra le terme Algorithme.',
        en: 'Pioneering scholar whose treatise founded Algebra and whose Latinized name gave rise to the modern word Algorithm.',
      },
      famousQuote: {
        ar: '«ألّفت كتاباً يشتمل على لطيف الحساب وجليله مما يلزم الناس في مواريثهم ووصاياهم».',
        fr: '« J’ai rédigé cet ouvrage pour répondre aux besoins concrets des gens en calcul, héritages et partages. »',
        en: '"I composed this concise work on calculation to serve people in their inheritances, contracts, and geometry."',
      },
      legacy: {
        ar: 'بنى عليه علم الرياضيات والبرمجة الحديثة في العالم أجمع.',
        fr: 'Socle des mathématiques modernes et de l’informatique mondiale.',
        en: 'Laid the mathematical foundations of modern computing and science.',
      },
    },
  },
  {
    id: 'dual-2',
    dayNumber: 2,
    islamicFigure: {
      name: { ar: 'عمر بن الخطاب رضي الله عنه', fr: 'Oumar ibn Al-Khattab (RA)', en: 'Umar ibn Al-Khattab (RA)' },
      era: { ar: '23 هـ · الفاروق الثاني', fr: '23 H · Al-Farouq', en: '23 AH · Al-Faruq' },
      origin: { ar: 'مكة والمدينة', fr: 'La Mecque & Médine', en: 'Makkah & Madinah' },
      specialty: { ar: 'العدل المؤسسي والتقويم الهجري', fr: 'Justice & Calendrier Hégirien', en: 'Institutional Justice & Hijri Calendar' },
      biography: {
        ar: 'أعزّ الله به الإسلام، فرّق بين الحق والباطل. أنشأ الدواوين، ووضع التقويم الهجري، وأسس بيت مال المسلمين، وكان يتفقد الرعية ليلاً في المدينة حاملاً الطعام للفقراء والأرامل.',
        fr: 'Modèle d’équité qui institua les administrations, le trésor public et le calendrier hégirien, veillant lui-même sur les pauvres la nuit.',
        en: 'Established public registries, the Hijri calendar, and social welfare, patrolling Madinah at night to care for the needy.',
      },
      famousQuote: {
        ar: '«متى استعبدتم الناس وقد ولدتهم أمهاتهم أحراراً؟».',
        fr: '« Depuis quand asservissez-vous les hommes alors que leurs mères les ont enfantés libres ? »',
        en: '"Since when have you enslaved people while their mothers gave birth to them free?"',
      },
      legacy: {
        ar: 'ضرب أروع أمثلة العدل والتواضع والرقابة المالية في الحكم.',
        fr: 'Référence universelle de justice et de responsabilité publique.',
        en: 'Enduring global standard of justice, humility, and accountability.',
      },
    },
    arabFigure: {
      name: { ar: 'الحسن بن الهيثم', fr: 'Ibn Al-Haytham (Alhazen)', en: 'Ibn al-Haytham (Alhazen)' },
      era: { ar: '354–430 هـ · البصرة والقاهرة', fr: 'Xe–XIe siècle · Bassora & Le Caire', en: '965–1040 CE · Basra & Cairo' },
      origin: { ar: 'البصرة — العراق', fr: 'Bassora, Irak', en: 'Basra, Iraq' },
      specialty: { ar: 'رائد علم البصريات والمنهج التجريبي', fr: 'Pionnier de l’Optique & Méthode Scientifique', en: 'Father of Modern Optics & Scientific Method' },
      biography: {
        ar: 'مؤسس علم البصريات الحديث في كتابه «المناظر». أثبت بالتجربة أن الإبصار يحدث بدخول الضوء إلى العين لا بخروج أشعة منها، واخترع الغرفة المظلمة (القُمرة) التي انبثقت منها الكاميرا.',
        fr: 'Auteur du Kitab al-Manazir, il prouva expérimentalement le mécanisme de la vision et décrivit la chambre noire, ancêtre de l’appareil photo.',
        en: 'Author of the Book of Optics; proved vision occurs when light enters the eye and pioneered the camera obscura and experimental science.',
      },
      famousQuote: {
        ar: '«الناظر في كتب العلماء يجب أن يجعل نفسه خصماً لكل ما ينظر فيه ويتحقق بالتجربة».',
        fr: '« Le chercheur doit soumettre chaque hypothèse à l’examen critique et à l’expérience rigoureuse. »',
        en: '"The seeker of truth must make himself an impartial critic of all claims and verify them through observation and experiment."',
      },
      legacy: {
        ar: 'أسس المنهج العلمي التجريبي الحديث قبل أوروبا بقرون.',
        fr: 'Précurseur incontesté de la méthode expérimentale moderne.',
        en: 'Pioneered the modern experimental scientific method centuries ahead of Europe.',
      },
    },
  },
  {
    id: 'dual-3',
    dayNumber: 3,
    islamicFigure: {
      name: { ar: 'الإمام محمد بن إدريس الشافعي', fr: 'L’Imam Ach-Chafi’i', en: 'Imam Al-Shafi’i' },
      era: { ar: '150–204 هـ · غزة ومكة وبغداد ومصر', fr: '150–204 H · La Mecque & Égypte', en: '767–820 CE · Makkah & Egypt' },
      origin: { ar: 'قرشي مطلبي ولد بغزة', fr: 'Né à Gaza, élevé à La Mecque', en: 'Born in Gaza, raised in Makkah' },
      specialty: { ar: 'مؤسس علم أصول الفقه', fr: 'Fondateur des Ousoul al-Fiqh', en: 'Founder of Usul al-Fiqh' },
      biography: {
        ar: 'حفظ القرآن وهو ابن سبع، والموطأ وهو ابن عشر. جمع بين فقه أهل الحديث في الحجاز وفقه أهل الرأي في العراق، ووضع كتاب «الرسالة» كأول تقنين علمي لقواعد الاستنباط الشرعي.',
        fr: 'Mémorisa le Coran à 7 ans et rédigea Ar-Risalah, premier traité méthodique de méthodologie juridique islamique.',
        en: 'Memorized the Quran at age 7 and authored Al-Risalah, the foundational treatise of Islamic legal methodology.',
      },
      famousQuote: {
        ar: '«إذا صح الحديث فهو مذهبي».',
        fr: '« Si le hadith est authentique, telle est ma doctrine. »',
        en: '"Whenever a Hadith is authentic, that is my school of thought."',
      },
      legacy: {
        ar: 'حفظ الله به منهج الاستدلال المنضبط بالكتاب والسنة.',
        fr: 'Structura durablement la science des fondements du droit musulman.',
        en: 'Anchored Islamic jurisprudence in systematic textual evidence.',
      },
    },
    arabFigure: {
      name: { ar: 'الشريف الإدريسي', fr: 'Al-Idrisi', en: 'Al-Idrisi' },
      era: { ar: '493–560 هـ · سبتة وصقلية', fr: 'XIIe siècle · Ceuta & Sicile', en: '1100–1165 CE · Ceuta & Sicily' },
      origin: { ar: 'سبتة — المغرب العربي', fr: 'Ceuta, Maghreb', en: 'Ceuta, Maghreb' },
      specialty: { ar: 'أعظم جغرافي ورسام خرائط في العصور الوسطى', fr: 'Cartographe & Géographe Universel', en: 'Master Geographer & Cartographer' },
      biography: {
        ar: 'رحّال وجغرافي عربي مغاربي ألّف موسوعة «نزهة المشتاق في اختراق الآفاق» ورسم أدق خريطة للعالم المأهول آنذاك على كرة فضية مفسّراً الأنهار والجبال والمسالك.',
        fr: 'Auteur de la célèbre Tabula Rogeriana et d’une géographie complète de l’ancien monde reconnue pendant des siècles.',
        en: 'Created the famous Tabula Rogeriana world map and authored Nuzhat al-Mushtaq, the premier geographic encyclopedia for centuries.',
      },
      famousQuote: {
        ar: '«العلم بالآفاق يوسّع بصيرة العقل ويدل على بديع صنع الخالق».',
        fr: '« Explorer les horizons élargit l’esprit et révèle la splendeur de la Création. »',
        en: '"Knowing the horizons expands human understanding and reflects the precision of the Creator."',
      },
      legacy: {
        ar: 'ظلت خرائطه المرجع الأساسي لرحّالة العالم طوال 300 عام.',
        fr: 'Ses cartes guidèrent explorateurs et navigateurs durant trois siècles.',
        en: 'His maps served as the world’s top geographic reference for three centuries.',
      },
    },
  },
  {
    id: 'dual-4',
    dayNumber: 4,
    islamicFigure: {
      name: { ar: 'أم المؤمنين عائشة رضي الله عنها', fr: 'Aïcha bint Abi Bakr (RA)', en: 'Aisha bint Abi Bakr (RA)' },
      era: { ar: '57 هـ · المدينة المنورة', fr: '57 H · Médine', en: '57 AH · Madinah' },
      origin: { ar: 'مكة المكرمة', fr: 'La Mecque', en: 'Makkah' },
      specialty: { ar: 'فقيهة الأمة وحافظة السنة النبوية', fr: 'Grande Juriste & Transmettrice de la Sunnah', en: 'Premier Jurist & Hadith Scholar' },
      biography: {
        ar: 'روت 2210 أحاديث عن رسول الله ﷺ، وكانت مرجع كبار الصحابة في الفقه والفرائض وتفسير القرآن وطب العرب وأشعارهم، وتبرعت بآلاف الدنانير للمساكين وهي صائمة.',
        fr: 'Transmit 2 210 hadiths et fut la référence juridique des grands Compagnons, réputée pour sa sagesse et son immense générosité.',
        en: 'Narrated 2,210 Hadiths and served as a supreme legal authority for senior Companions, famed for brilliance and charity.',
      },
      famousQuote: {
        ar: '«كان خُلُقُ رسولِ الله ﷺ القرآن».',
        fr: '« Le caractère du Messager d’Allah ﷺ était le Coran lui-même. »',
        en: '"The character of the Messenger of Allah ﷺ was the living Quran."',
      },
      legacy: {
        ar: 'أسست مدرسة الحديث والفتوى بالمدينة المنورة.',
        fr: 'Fonda une école majeure de transmission du Hadith à Médine.',
        en: 'Established one of the greatest schools of Hadith and jurisprudence.',
      },
    },
    arabFigure: {
      name: { ar: 'الخليل بن أحمد الفراهيدي', fr: 'Al-Khalil ibn Ahmad al-Farahidi', en: 'Al-Khalil ibn Ahmad al-Farahidi' },
      era: { ar: '100–170 هـ · البصرة', fr: 'VIIIe siècle · Bassora', en: '718–786 CE · Basra' },
      origin: { ar: 'عُمان والبصرة', fr: 'Oman & Bassora', en: 'Oman & Basra' },
      specialty: { ar: 'واضع علم العروض وأول معجم عربي وشكْل المصحف', fr: 'Inventeur de la Prosodie, du 1er Dictionnaire & des Voyelles Arabes', en: 'Founder of Arabic Prosody, Dictionary & Diacritics' },
      biography: {
        ar: 'عبقري اللغة العربية؛ ألّف «كتاب العين» كأول معجم شامل للعربية، واخترع علم العروض وأوزان الشعر، ووضع علامات التشكيل الحالية (الفتحة والضمة والكسرة والشدة) لتيسير قراءة القرآن.',
        fr: 'Auteur du premier dictionnaire arabe (Kitab al-Ayn), créateur de la métrique poétique arabe et des voyelles brèves facilitant la lecture du Coran.',
        en: 'Authored the first Arabic dictionary (Kitab al-Ayn), codified Arabic poetic meters, and designed the modern Arabic vowel diacritics.',
      },
      famousQuote: {
        ar: '«لا يعرف الإنسان خطأ معلمه حتى يجالس غيره».',
        fr: '« L’esprit s’affine par la confrontation des savoirs et l’humilité dans la recherche. »',
        en: '"One appreciates precision only through wide study and intellectual humility."',
      },
      legacy: {
        ar: 'أبقى الله بفضله ضبط القراءة العربية في المصاحف إلى يومنا.',
        fr: 'Son système de vocalisation guide la lecture du Coran dans le monde entier.',
        en: 'His vowel notation system still guides every Arabic reader and Mushaf today.',
      },
    },
  },
  {
    id: 'dual-5',
    dayNumber: 5,
    islamicFigure: {
      name: { ar: 'الإمام محمد بن إسماعيل البخاري', fr: 'L’Imam Al-Boukhari', en: 'Imam Al-Bukhari' },
      era: { ar: '194–256 هـ · بخارى والرحلة في طلب العلم', fr: '194–256 H · Boukhara', en: '810–870 CE · Bukhara' },
      origin: { ar: 'بخارى', fr: 'Boukhara', en: 'Bukhara' },
      specialty: { ar: 'أمير المؤمنين في الحديث وصاحب الجامع الصحيح', fr: 'Maître du Hadith — Sahih al-Boukhari', en: 'Master of Hadith — Sahih al-Bukhari' },
      biography: {
        ar: 'رحل ستة عشر عاماً بين الشام والحجاز ومصر والعراق لجمع سنة النبي ﷺ، وصنّف «الجامع الصحيح» من أصل 600 ألف حديث بعد تحرٍّ دقيق لعدالة كل راوٍ وضبطه، وكان لا يضع حديثاً إلا بعد صلاة ركعتين.',
        fr: 'Voyagea 16 ans pour recueillir la Sunnah et sélectionna les hadiths les plus authentiques avec une rigueur historique inégalée.',
        en: 'Traveled 16 years across the Muslim world verifying chains of narration to compile Sahih al-Bukhari, the most authentic book after the Quran.',
      },
      famousQuote: {
        ar: '«ما وضعت في كتابي الصحيح حديثاً إلا اغتسلت قبل ذلك وصليت ركعتين».',
        fr: '« Je n’ai consigné aucun hadith dans le Sahih sans avoir prié deux rak’ahs d’istikhara. »',
        en: '"I never entered a single Hadith into my Sahih without first praying two rak’ahs."',
      },
      legacy: {
        ar: 'أصح كتاب بعد كتاب الله تعالى لدى أهل السنة والجماعة.',
        fr: 'Ouvrage le plus authentique après le Noble Coran.',
        en: 'The most authentic source of Prophetic tradition after the Holy Quran.',
      },
    },
    arabFigure: {
      name: { ar: 'أبو القاسم الزهراوي', fr: 'Abulcasis (Az-Zahrawi)', en: 'Al-Zahrawi (Abulcasis)' },
      era: { ar: '325–404 هـ · الزهراء بالأندلس', fr: 'Xe siècle · Cordoue, Al-Andalus', en: '936–1013 CE · Cordoba, Al-Andalus' },
      origin: { ar: 'قرطبة — الأندلس', fr: 'Cordoue, Al-Andalus', en: 'Cordoba, Al-Andalus' },
      specialty: { ar: 'أبو الجراحة الحديثة ومبتكر أكثر من 200 أداة طبية', fr: 'Père de la Chirurgie Moderne', en: 'Father of Modern Surgery' },
      biography: {
        ar: 'طبيب وجراح أندلسي ألّف موسوعة «التصريف لمن عجز عن التأليف» في 30 مجلداً، وصف فيها خيوط الجراحة القابلة للذوبان ورسم مئات الأدوات الجراحية التي استمر استخدامها في أوروبا قروناً.',
        fr: 'Chirurgien d’Al-Andalus qui conçut plus de 200 instruments chirurgicaux et les fils résorbables dans son encyclopédie Al-Tasrif.',
        en: 'Andalusian surgeon who authored the 30-volume Al-Tasrif, invented dissolving surgical sutures, and illustrated over 200 surgical tools.',
      },
      famousQuote: {
        ar: '«لا ينبغي للطبيب أن يُقدم على الجراحة حتى يُحسن علم التشريح ويدرب يده».',
        fr: '« Nul ne doit pratiquer la chirurgie sans maîtrise complète de l’anatomie et de la compassion. »',
        en: '"No surgeon should operate before mastering anatomy and training his hand with patience and mercy."',
      },
      legacy: {
        ar: 'تُرجم كتابه إلى اللاتينية وبقي المرجع الجراحي الأول لخمسة قرون.',
        fr: 'Ouvrage traduit et enseigné dans les facultés de médecine européennes pendant 500 ans.',
        en: 'His encyclopedia shaped surgical education across Europe for five centuries.',
      },
    },
  },
  {
    id: 'dual-6',
    dayNumber: 6,
    islamicFigure: {
      name: { ar: 'صلاح الدين الأيوبي رحمه الله', fr: 'Saladin (Salah ad-Din al-Ayyubi)', en: 'Salah ad-Din al-Ayyubi' },
      era: { ar: '532–589 هـ · محرر بيت المقدس', fr: 'XIIe siècle · Libérateur d’Al-Qods', en: '1137–1193 CE · Liberator of Jerusalem' },
      origin: { ar: 'دمشق والقاهرة والقدس', fr: 'Damas, Le Caire & Jérusalem', en: 'Damascus, Cairo & Jerusalem' },
      specialty: { ar: 'توحيد الصف الإسلامي وتحرير القدس والشهامة', fr: 'Unité, Chevalerie & Libération d’Al-Qods', en: 'Unity, Chivalry & Liberation of Jerusalem' },
      biography: {
        ar: 'قائد مجاهد جمع كلمة الشام ومصر على السنة، وانتصر في حطين ثم فتح بيت المقدس عام 583 هـ معفوّاً عن المسالمين ومؤدياً صلاة الشكر في المسجد الأقصى، ومات ولم يترك في خزانته ما يكفي لكفنه من فرط عطائه.',
        fr: 'Unifia l’Égypte et le Cham, libéra Jérusalem en 1187 avec une noblesse admirée du monde entier, et mourut sans fortune personnelle.',
        en: 'United Egypt and Syria, liberated Jerusalem in 1187 with legendary chivalry, and died having given away all personal wealth.',
      },
      famousQuote: {
        ar: '«كيف أبتسم والطعام يطيب لي والمسجد الأقصى أسير؟».',
        fr: '« Comment pourrais-je sourire tant que la mosquée Al-Aqsa demeure captive ? »',
        en: '"How can I smile and enjoy ease while Al-Aqsa Mosque remains captive?"',
      },
      legacy: {
        ar: 'رمز الخلق الإسلامي في الحرب والسلم والوفاء بالعهد.',
        fr: 'Symbole universel de noblesse chevaleresque et de droiture.',
        en: 'Timeless emblem of Islamic chivalry, mercy, and steadfastness.',
      },
    },
    arabFigure: {
      name: { ar: 'ابن بطوطة الطنجي', fr: 'Ibn Battouta', en: 'Ibn Battuta' },
      era: { ar: '703–779 هـ · أمير الرحالين المسلمين', fr: 'XIVe siècle · Tanger', en: '1304–1369 CE · Tangier' },
      origin: { ar: 'طنجة — المغرب العربي', fr: 'Tanger, Maghreb', en: 'Tangier, Maghreb' },
      specialty: { ar: 'أعظم رحّالة في التاريخ قبل العصر الحديث', fr: 'Plus Grand Voyageur du Moyen Âge', en: 'Greatest Traveler of the Pre-Modern Era' },
      biography: {
        ar: 'انطلق من طنجة وعمره 21 عاماً في رحلة دامت 29 عاماً قطع فيها نحو 120 ألف كيلومتر عبر شمال إفريقيا والجزيرة العربية والشام والهند والصين والأندلس، وسجل مشاهداته في «تحفة النظار».',
        fr: 'Parcourut près de 120 000 km en 29 ans à travers trois continents et consigna la mémoire vivante des cités musulmanes et asiatiques.',
        en: 'Traveled 120,000 km across 29 years through Africa, the Middle East, India, China, and Andalusia, documenting the world in his Rihla.',
      },
      famousQuote: {
        ar: '«السفر يريك عجائب قدرة الله في الآفاق ويعلّمك أخلاق الأمم».',
        fr: '« Le voyage dévoile les merveilles de la Création et enseigne la sagesse des peuples. »',
        en: '"Travel leaves you speechless with the wonders of creation, then turns you into a storyteller."',
      },
      legacy: {
        ar: 'ترك أدق سجل تاريخي وجغرافي واجتماعي للقرن الثامن الهجري.',
        fr: 'Source historique de premier ordre sur le XIVe siècle mondial.',
        en: 'Left an unmatched cultural and geographic chronicle of the 14th century.',
      },
    },
  },
  {
    id: 'dual-7',
    dayNumber: 7,
    islamicFigure: {
      name: { ar: 'الإمام أحمد بن حنبل رحمه الله', fr: 'L’Imam Ahmad ibn Hanbal', en: 'Imam Ahmad ibn Hanbal' },
      era: { ar: '164–241 هـ · بغداد', fr: '164–241 H · Bagdad', en: '780–855 CE · Baghdad' },
      origin: { ar: 'بغداد — العراق', fr: 'Bagdad, Irak', en: 'Baghdad, Iraq' },
      specialty: { ar: 'إمام أهل السنة وصاحب المسند الكبير', fr: 'Imam de la Sunnah & Auteur du Mousnad', en: 'Imam of Ahl al-Sunnah & Author of the Musnad' },
      biography: {
        ar: 'حفظ مليون حديث كما قيل عنه، وجمع مسنده العظيم في قرابة ثلاثين ألف حديث، وصبر على السجن والجلد في فتنة خلق القرآن نصرةً لعقيدة السلف حتى نصر الله به الحق.',
        fr: 'Endura prison et persécution pour défendre l’authenticité de la croyance et compila son monumental Mousnad de 28 000 hadiths.',
        en: 'Endured imprisonment to defend orthodox creed and compiled Al-Musnad containing nearly 30,000 Prophetic traditions.',
      },
      famousQuote: {
        ar: '«مع المحبرة إلى المقبرة».',
        fr: '« Avec l’encrier jusqu’à la tombe. »',
        en: '"With the inkwell all the way to the grave."',
      },
      legacy: {
        ar: 'أحيا الله به الثبات على السنة والزهد وطلب العلم حتى آخر العمر.',
        fr: 'Modèle d’attachement indéfectible à la Sunnah et d’humilité.',
        en: 'Timeless beacon of devotion to the Sunnah and lifelong scholarship.',
      },
    },
    arabFigure: {
      name: { ar: 'عبد الرحمن بن خلدون', fr: 'Ibn Khaldoun', en: 'Ibn Khaldun' },
      era: { ar: '732–808 هـ · تونس وتلمسان والقاهرة', fr: 'XIVe siècle · Maghreb & Égypte', en: '1332–1406 CE · Maghreb & Cairo' },
      origin: { ar: 'تونس وقسنطينة وتلمسان', fr: 'Tunis, Tlemcen & Le Caire', en: 'Tunis, Tlemcen & Cairo' },
      specialty: { ar: 'مؤسس علم الاجتماع وفلسفة التاريخ', fr: 'Fondateur de la Sociologie & Philosophie de l’Histoire', en: 'Founder of Sociology & Historiography' },
      biography: {
        ar: 'أتمّ تدوين «المقدمة» الشهيرة في قلعة بني سلامة بولاية تيارت الجزائرية، واضعاً قوانين نشوء الدول وانهيارها، والاقتصاد والعمران البشري والتربية، فسبَق علماء الغرب بمئات السنين.',
        fr: 'Rédigea sa célèbre Mouqaddima à Qal’at Bani Salama (Tiaret, Algérie), fondant les lois scientifiques de la sociologie et de l’économie.',
        en: 'Wrote his monumental Muqaddimah in Qalat Bani Salama (Tiaret, Algeria), establishing modern sociology, economics, and historiography.',
      },
      famousQuote: {
        ar: '«الظلم مؤذن بخراب العمران».',
        fr: '« L’injustice annonce la ruine de la civilisation. »',
        en: '"Injustice signals the inevitable ruin of civilization."',
      },
      legacy: {
        ar: 'يُعدّ مؤسس علم الاجتماع الحديث في الجامعات العالمية.',
        fr: 'Reconnu mondialement comme le père des sciences sociales.',
        en: 'Universally honored as the founder of social sciences and economics.',
      },
    },
  },
  {
    id: 'dual-8',
    dayNumber: 8,
    islamicFigure: {
      name: { ar: 'الشيخ عبد الحميد بن باديس رحمه الله', fr: 'Cheikh Abdelhamid Ben Badis', en: 'Sheikh Abdelhamid Ben Badis' },
      era: { ar: '1307–1359 هـ · قسنطينة — الجزائر', fr: '1889–1940 · Constantine, Algérie', en: '1889–1940 CE · Constantine, Algeria' },
      origin: { ar: 'قسنطينة — الجزائر', fr: 'Constantine, Algérie', en: 'Constantine, Algeria' },
      specialty: { ar: 'إمام النهضة الإسلامية ومؤسس جمعية العلماء المسلمين الجزائريين', fr: 'Guide du Renouveau Islamique Algérien', en: 'Leader of Algerian Islamic Revival' },
      biography: {
        ar: 'أحيا القرآن والعربية والعقيدة الصحيحة في المساجد والمدارس الحرة بكل ولايات الجزائر، وفسّر القرآن كاملاً في 25 سنة في مجالس قسنطينة وعلّم آلاف الطلبة الثبات على الهوية والدين.',
        fr: 'Fonda l’Association des Oulémas Musulmans Algériens, commenta l’intégralité du Coran et réveilla la conscience islamique en Algérie.',
        en: 'Founded the Association of Algerian Muslim Scholars, taught complete Quranic Tafsir over 25 years, and safeguarded Algeria’s Islamic identity.',
      },
      famousQuote: {
        ar: '«شعبُ الجزائر مسلمٌ وإلى العروبة ينتسب».',
        fr: '« Le peuple algérien est musulman et se rattache à l’arabité. »',
        en: '"The people of Algeria are Muslim, and to Arab heritage they belong."',
      },
      legacy: {
        ar: 'مهّد بعلمه وتلامذته لاستعادة السيادة والهوية الإسلامية للجزائر.',
        fr: 'Prépara spirituellement et culturellement la renaissance de l’Algérie.',
        en: 'Cultivated the scholarly generation that preserved faith and freedom.',
      },
    },
    arabFigure: {
      name: { ar: 'الأمير عبد القادر الجزائري', fr: 'L’Émir Abdelkader El-Djazaïri', en: 'Emir Abdelkader of Algeria' },
      era: { ar: '1222–1300 هـ · معسكر وتلمسان ودمشق', fr: '1808–1883 · Mascara & Damas', en: '1808–1883 CE · Mascara & Damascus' },
      origin: { ar: 'القيطنة — معسكر، الجزائر', fr: 'Mascara, Algérie', en: 'Mascara, Algeria' },
      specialty: { ar: 'مؤسس الدولة الجزائرية الحديثة ورائد القانون الإنساني الدولي', fr: 'Fondateur de l’État Algérien & Précurseur du Droit Humanitaire', en: 'Founder of Modern Algeria & Pioneer of Humanitarian Law' },
      biography: {
        ar: 'فقيه وشاعر وفارس قاد المقاومة وأسس دولة منظمة بمعايير رفيعة في معاملة الأسرى قبل اتفاقيات جنيف بعقود، ثم أنقذ آلاف الأبرياء في دمشق عام 1860 بحماية إسلامية نبيلة أدهشت العالم.',
        fr: 'Homme d’État, érudit et poète qui codifia la protection des prisonniers dès 1839 et sauva des milliers de vies à Damas en 1860.',
        en: 'Scholar-statesman and poet who protected prisoners of war decades before the Geneva Conventions and saved thousands of lives in Damascus in 1860.',
      },
      famousQuote: {
        ar: '«ما أنقذتُ أحداً إلا طاعةً لله وشريعة رسوله ﷺ التي تأمر بحفظ النفس».',
        fr: '« Je n’ai protégé les innocents que par obéissance à Allah et à la miséricorde de Son Prophète ﷺ. »',
        en: '"I protected the innocent solely out of obedience to Allah and the noble mercy of Islamic law."',
      },
      legacy: {
        ar: 'مفخرة الجزائر والأمة في الشجاعة والفكر والرحمة.',
        fr: 'Figure mondiale de courage, de tolérance et de dignité.',
        en: 'Global icon of courage, statesmanship, and Islamic compassion.',
      },
    },
  },
  {
    id: 'dual-9',
    dayNumber: 9,
    islamicFigure: {
      name: { ar: 'فاطمة الفهرية (أم البنين)', fr: 'Fatima Al-Fihriya', en: 'Fatima al-Fihri' },
      era: { ar: '266 هـ · القيروان وفاس', fr: 'IXe siècle · Kairouan & Fès', en: '800–880 CE · Kairouan & Fez' },
      origin: { ar: 'القيروان — المغرب العربي', fr: 'Kairouan, Maghreb', en: 'Kairouan, Maghreb' },
      specialty: { ar: 'مؤسسة أقدم جامعة علمية مستمرة في العالم (القرويين)', fr: 'Fondatrice de la plus ancienne université du monde', en: 'Founder of the World’s Oldest University (Al-Qarawiyyin)' },
      biography: {
        ar: 'ورثت مالاً حلالاً فأنفقته كله في بناء جامع وجامعة القرويين بفاس عام 245 هـ، وظلت صائمة طوال مدة البناء تدعو الله بالقبول حتى غدا منارة للفقه والطب والفلك لقرون.',
        fr: 'Consacra tout son héritage à édifier la mosquée-université Al-Qarawiyyin à Fès en 859, jeûnant durant toute la construction.',
        en: 'Dedicated her entire inheritance to building Al-Qarawiyyin University in 859 CE while fasting throughout its construction.',
      },
      famousQuote: {
        ar: '«وقفت مالي لله ليكون منارة علمٍ لا ينطفئ نورها».',
        fr: '« J’ai dédié mes biens pour qu’un phare du savoir rayonne pour les générations. »',
        en: '"I endowed my wealth to build a beacon of knowledge whose light never fades."',
      },
      legacy: {
        ar: 'تخرج منها أمثال ابن خلدون وابن رشد والشريف الإدريسي.',
        fr: 'Forma Ibn Khaldoun, Averroès et les plus grands esprits méditerranéens.',
        en: 'Educated luminaries including Ibn Khaldun, Al-Idrisi, and countless scholars.',
      },
    },
    arabFigure: {
      name: { ar: 'أبو الريحان البيروني', fr: 'Al-Biruni', en: 'Abu Rayhan al-Biruni' },
      era: { ar: '362–440 هـ · خوارزم وغزنة', fr: 'Xe–XIe siècle · Savant universel', en: '973–1048 CE · Polymath' },
      origin: { ar: 'خوارزم', fr: 'Khwarazm', en: 'Khwarazm' },
      specialty: { ar: 'قياس محيط الأرض والفلك وتاريخ الأمم', fr: 'Astronomie, Géodésie & Anthropologie', en: 'Astronomy, Geodesy & Comparative Sciences' },
      biography: {
        ar: 'عالم موسوعي قاس نصف قطر الأرض بدقة مذهلة (خطأ أقل من 1٪!) باستخدام حساب المثلثات فوق جبل، وأتقن 5 لغات وحسب اتجاه القبلة بدقة رياضية غير مسبوقة.',
        fr: 'Calcula le rayon terrestre avec plus de 99 % de précision grâce à la trigonométrie et établit le calcul exact de la direction de la Qibla.',
        en: 'Measured Earth’s radius with >99% accuracy using mountain trigonometry and pioneered mathematical Qibla calculation.',
      },
      famousQuote: {
        ar: '«طلبُ العلمِ لذات المعرفة وكشف آيات الله في الكون هو أشرف لذة».',
        fr: '« Chercher le savoir pour contempler l’ordre de l’univers est la plus noble joie. »',
        en: '"Seeking knowledge to witness Allah’s signs in the cosmos is the highest joy."',
      },
      legacy: {
        ar: 'سُميت باسمه فوهة على سطح القمر تكريماً لعلمه الفلكي.',
        fr: 'Un cratère lunaire porte son nom en hommage à son génie astronomique.',
        en: 'A lunar crater bears his name in honor of his astronomical brilliance.',
      },
    },
  },
  {
    id: 'dual-10',
    dayNumber: 10,
    islamicFigure: {
      name: { ar: 'عقبة بن نافع الفهري رضي الله عنه', fr: 'Oqba ibn Nafi’', en: 'Uqba ibn Nafi' },
      era: { ar: '63 هـ · القيروان وتبسة والزاب', fr: 'VIIe siècle · Maghreb', en: '622–683 CE · North Africa' },
      origin: { ar: 'المدينة المنورة والمغرب العربي', fr: 'Médine & Maghreb', en: 'Madinah & Maghreb' },
      specialty: { ar: 'فاتح المغرب العربي ومؤسس مدينة القيروان', fr: 'Bâtisseur de Kairouan & Messager de l’Islam au Maghreb', en: 'Builder of Kairouan & Hero of Maghreb' },
      biography: {
        ar: 'بنى القيروان لتكون عاصمة العلم والإسلام في شمال إفريقيا، وحمل راية التوحيد عبر بلاد الجزائر والمغرب حتى بلغ شواطئ المحيط الأطلسي، واستُشهد مقبلاً في تهودة قرب بسكرة.',
        fr: 'Fonda Kairouan et diffusa le message de l’Islam à travers tout le Maghreb jusqu’à l’Atlantique, tombant en martyr près de Biskra (Algérie).',
        en: 'Founded Kairouan and carried the message of Tawhid across Algeria and Morocco to the Atlantic, martyred near Biskra in Algeria.',
      },
      famousQuote: {
        ar: '«اللهم اشهد أني قد بلغت المجهود، ولو كان وراء هذا البحر أرضٌ لخضتُه مقاتلاً في سبيلك».',
        fr: '« Ô Allah, sois témoin que si au-delà de cet océan existaient des terres, je les traverserais pour Ton nom. »',
        en: '"O Allah, bear witness that if I knew lands lay beyond this ocean, I would cross it striving for Your sake."',
      },
      legacy: {
        ar: 'أثمر جهاده قروناً من الحضارة القرآنية في بلاد المغرب العربي.',
        fr: 'Sema les racines millénaires de l’Islam en Afrique du Nord.',
        en: 'Planted the enduring centuries-long Islamic civilization across North Africa.',
      },
    },
    arabFigure: {
      name: { ar: 'مريم الأسطرلابية (العجلية)', fr: 'Mariam Al-Astrolabiya', en: 'Mariam al-Asturlabi' },
      era: { ar: 'القرن 4 هـ · حلب — الشام', fr: 'Xe siècle · Alep, Syrie', en: '10th Century CE · Aleppo' },
      origin: { ar: 'حلب — بلاد الشام', fr: 'Alep, Syrie', en: 'Aleppo, Syria' },
      specialty: { ar: 'مهندسة الفلك وصانعة الأسطرلابات الدقيقة', fr: 'Astronome & Conceptrice d’Astrolabes', en: 'Astronomer & Precision Astrolabe Engineer' },
      biography: {
        ar: 'عالمة فلك وهندسة عربية تفوّقت في صناعة الأسطرلابات المعقدة التي تحدد أوقات الصلاة والقبلة ومواقع النجوم والملاحة البحرية، فاستعان بدقتها أمراء حلب ورصدوا بها السماء.',
        fr: 'Femme savante dont les astrolabes de haute précision permettaient de calculer l’heure des prières, la Qibla et la navigation céleste.',
        en: 'Renowned female astronomer whose intricate astrolabes accurately determined prayer times, Qibla direction, and celestial navigation.',
      },
      famousQuote: {
        ar: '«دقة النجوم في السماء تُقاس بدقة الصنعة والحساب على الأرض».',
        fr: '« La précision des astres se lit par la rigueur du calcul géométrique. »',
        en: '"The precision of the stars is read through patient geometry and engineering."',
      },
      legacy: {
        ar: 'تُعدّ ملهمةً لعلوم الفلك والملاحة الحديثة (GPS التاريخي).',
        fr: 'Précurseure célébrée de l’astronomie instrumentale et de la navigation.',
        en: 'Celebrated pioneer of astronomical engineering and celestial navigation.',
      },
    },
  },
  {
    id: 'dual-11',
    dayNumber: 11,
    islamicFigure: {
      name: { ar: 'شيخ الإسلام ابن تيمية رحمه الله', fr: 'Cheikh al-Islam Ibn Taymiyyah', en: 'Sheikh al-Islam Ibn Taymiyyah' },
      era: { ar: '661–728 هـ · حران ودمشق', fr: 'XIIIe–XIVe siècle · Damas', en: '1263–1328 CE · Damascus' },
      origin: { ar: 'حران ثم دمشق', fr: 'Harran & Damas', en: 'Harran & Damascus' },
      specialty: { ar: 'مجدد التوحيد والفقه ومصنف مجموع الفتاوى', fr: 'Rénovateur du Tawhid & Savant Encyclopédique', en: 'Reviver of Tawhid & Author of Majmu’ al-Fatawa' },
      biography: {
        ar: 'أوتي حافظةً وعلماً مذهلاً في التفسير والحديث والفقه والرد على الشبهات، وشارك في الجهاد ضد التتار، وقال في محبس قلعة دمشق مقولته الخالدة في طمأنينة الإيمان.',
        fr: 'Érudit prodigieux qui défendit la croyance pure par sa plume et son courage face aux invasions mongoles.',
        en: 'Encyclopedic scholar who championed authentic creed and jurisprudence while standing bravely on the battlefield.',
      },
      famousQuote: {
        ar: '«ما يصنع أعدائي بي؟ أنا جنتي وبستاني في صدري، أين رحت فهي معي لا تفارقني».',
        fr: '« Que peuvent me faire mes ennemis ? Mon paradis est dans ma poitrine ; où que j’aille, il m’accompagne. »',
        en: '"What can my enemies do to me? My paradise is in my heart; wherever I go, it is with me."',
      },
      legacy: {
        ar: 'ما زالت فتاواه وكتبه من أهم مراجع الفقه والعقيدة في المكتبة الإسلامية.',
        fr: 'Son Majmou’ al-Fatawa demeure une référence incontournable.',
        en: 'His 37-volume Majmu’ al-Fatawa remains a cornerstone of Islamic scholarship.',
      },
    },
    arabFigure: {
      name: { ar: 'عباس بن فرناس', fr: 'Abbas ibn Firnas', en: 'Abbas ibn Firnas' },
      era: { ar: '194–274 هـ · قرطبة — الأندلس', fr: 'IXe siècle · Cordoue, Al-Andalus', en: '810–887 CE · Cordoba, Al-Andalus' },
      origin: { ar: 'قرطبة — الأندلس', fr: 'Cordoue, Al-Andalus', en: 'Cordoba, Al-Andalus' },
      specialty: { ar: 'أول رائد طيران في التاريخ وصانع الزجاج الصافي والساعة المائية', fr: 'Premier Pionnier de l’Aviation & Inventeur Andalou', en: 'World’s First Aviation Pioneer & Polymath' },
      biography: {
        ar: 'مخترع عربي أندلسي صنع أجنحة من الحرير والريش وطار من مرتفع الرصافة في قرطبة لمدة عشر دقائق محلقاً أمام الناس قبل الأخوين رايت بألف عام، كما صنع النظارات الطبية والقبة السماوية.',
        fr: 'Réalisa le premier vol contrôlé de l’histoire à Cordoue en 875, mille ans avant les frères Wright, et inventa les verres correcteurs.',
        en: 'Performed history’s first documented controlled flight in Cordoba in 875 CE—over a millennium before the Wright brothers—and crafted corrective lenses.',
      },
      famousQuote: {
        ar: '«الذيل هو الذي يكمل توازن الطائر عند الهبوط، ليتني أتقنت ذيله».',
        fr: '« L’équilibre à l’atterrissage repose sur la queue — leçon de l’observation des oiseaux. »',
        en: '"Observing how birds use their tails to slow descent holds the key to safe landing."',
      },
      legacy: {
        ar: 'أُطلق اسمه على مطارات وفوهة قمرية تقديراً لريادته في الطيران.',
        fr: 'Honoré à travers le monde comme l’initiateur du rêve humain de voler.',
        en: 'Honored globally with airports and a lunar crater bearing his name.',
      },
    },
  },
  {
    id: 'dual-12',
    dayNumber: 12,
    islamicFigure: {
      name: { ar: 'الإمام يحيى بن شرف النووي', fr: 'L’Imam An-Nawawi', en: 'Imam Al-Nawawi' },
      era: { ar: '631–676 هـ · نوى ودمشق', fr: 'XIIIe siècle · Damas', en: '1233–1277 CE · Damascus' },
      origin: { ar: 'نوى — حوران بالشام', fr: 'Nawa, Syrie', en: 'Nawa, Syria' },
      specialty: { ar: 'صاحب رياض الصالحين والأربعين النووية وشرح مسلم', fr: 'Auteur de Riyad as-Salihin & 40 Hadiths', en: 'Author of Riyad al-Salihin & 40 Hadith' },
      biography: {
        ar: 'عاش 45 عاماً فقط كلها علم وزهد وورع؛ لم ينم على فراش مريح طوال حياته إلا غلبةً، وترك كتباً عمّ نفعها مشارق الأرض ومغاربها كالأذكار والأربعين النووية ورياض الصالحين.',
        fr: 'Vécut 45 ans seulement, laissant des chefs-d’œuvre présents dans chaque foyer musulman : Al-Adhkar, Les 40 Hadiths et Riyad as-Salihin.',
        en: 'Lived only 45 years yet authored enduring classics found in every Muslim home: Riyad al-Salihin, Al-Adhkar, and the 40 Hadith.',
      },
      famousQuote: {
        ar: '«الأمر بالمعروف واجب على الكفاية، وإسداء النصح للسلطان أمانة».',
        fr: '« Conseiller avec sincérité et intégrité demeure une responsabilité sacrée devant Allah. »',
        en: '"Sincere counsel and integrity before Allah outweigh every worldly pressure."',
      },
      legacy: {
        ar: 'كتب الله لكتبه القبول التام في مساجد العالم ومدارسه.',
        fr: 'Ses écrits demeurent les plus lus dans la formation spirituelle.',
        en: 'His books remain among the most universally studied texts in Islam.',
      },
    },
    arabFigure: {
      name: { ar: 'أحمد بن ماجد (أسد البحار)', fr: 'Ahmad ibn Majid', en: 'Ahmad ibn Majid' },
      era: { ar: '825–906 هـ · جلفار وعمان والبحر الأحمر', fr: 'XVe siècle · Maître Navigateur', en: '1421–1500 CE · Master Navigator' },
      origin: { ar: 'جلفار — الخليج العربي', fr: 'Golfe Arabe', en: 'Arabian Gulf' },
      specialty: { ar: 'أمير الملاحة العربية ومطوّر البوصلة البحرية ذات الإبرة المغناطيسية', fr: 'Pionnier de la Navigation & Compas Maritime', en: 'Navigator & Developer of the Magnetic Compass' },
      biography: {
        ar: 'ألّف قرابة 40 كتاباً وأرجوزة في علم البحار والفلك، أبرزها «كتاب الفوائد في أصول علم البحر والقواعد»، وطوّر بيت الإبرة (البوصلة البحرية) لترتفع دقتها في أعالي المحيط الهندي.',
        fr: 'Auteur de 40 traités maritimes, il perfectionna le compas magnétique à pivot permettant les traversées sûres de l’océan Indien.',
        en: 'Authored 40 nautical treatises and perfected the mounted magnetic compass needle for open-ocean Indian Ocean crossings.',
      },
      famousQuote: {
        ar: '«البحر يحتاج إلى قلبٍ شجاع، وعينٍ ترصد النجوم، وعلمٍ يحسب الرياح».',
        fr: '« La haute mer exige courage du cœur, lecture des astres et maîtrise des vents. »',
        en: '"The ocean requires a brave heart, eyes watching the stars, and science calculating the winds."',
      },
      legacy: {
        ar: 'أسس أدب الملاحة العلمية الحديثة.',
        fr: 'Éleva la navigation au rang d’une science exacte.',
        en: 'Elevated oceanic navigation into an exact mathematical discipline.',
      },
    },
  },
  {
    id: 'dual-13',
    dayNumber: 13,
    islamicFigure: {
      name: { ar: 'الإمام مالك بن أنس (إمام دار الهجرة)', fr: 'L’Imam Malik ibn Anas', en: 'Imam Malik ibn Anas' },
      era: { ar: '93–179 هـ · المدينة المنورة', fr: 'IIe siècle H · Médine', en: '711–795 CE · Madinah' },
      origin: { ar: 'المدينة المنورة', fr: 'Médine', en: 'Madinah' },
      specialty: { ar: 'إمام أهل المغرب والأندلس وصاحب الموطأ', fr: 'Imam de Médine & Auteur d’Al-Mouwatta', en: 'Imam of Madinah & Author of Al-Muwatta' },
      biography: {
        ar: 'لم يركب دابة في شوارع المدينة احتراماً لثرى ضم جسد النبي ﷺ، واغتسل وتطيب وتجمّل كلما جلس لرواية حديث الرسول ﷺ، ووضع كتاب «الموطأ» الذي قال فيه الشافعي: ما ظهر على الأرض كتاب بعد كتاب الله أصح من موطأ مالك.',
        fr: 'Vénéra Médine au point de n’y monter aucune monture et compila Al-Mouwatta, socle de l’école malékite chère au Maghreb.',
        en: 'Refused to ride an animal in Madinah out of reverence for the Prophet ﷺ and compiled Al-Muwatta, foundation of the Maliki school.',
      },
      famousQuote: {
        ar: '«كلٌّ يؤخذ من قوله ويُردّ إلا صاحب هذا القبر ﷺ».',
        fr: '« Tout avis humain peut être accepté ou rejeté, sauf celui du Messager ﷺ. »',
        en: '"Everyone’s statement may be accepted or rejected except the occupant of this grave ﷺ."',
      },
      legacy: {
        ar: 'أخذ بالمذهب المالكي علماء الجزائر والمغرب العربي والأندلس وإفريقيا.',
        fr: 'Son école fédéra l’Afrique du Nord et l’Andalousie autour de la modération.',
        en: 'His school united North and West Africa in balanced jurisprudence.',
      },
    },
    arabFigure: {
      name: { ar: 'عمر بن بكر الجاحظ', fr: 'Al-Jahiz', en: 'Al-Jahiz' },
      era: { ar: '159–255 هـ · البصرة وبغداد', fr: 'IXe siècle · Bassora & Bagdad', en: '776–868 CE · Basra & Baghdad' },
      origin: { ar: 'البصرة — العراق', fr: 'Bassora, Irak', en: 'Basra, Iraq' },
      specialty: { ar: 'إمام البيان العربي ومؤلف كتاب الحيوان والبيان والتبيين', fr: 'Maître de la Prose Arabe & Zoologie', en: 'Master of Arabic Prose & Early Zoology' },
      biography: {
        ar: 'أديب وباحث عربي موسوعي ألّف أكثر من 200 كتاب، أشهرها «الحيوان» الذي لاحظ فيه التكيف البيئي وسلاسل الغذاء، و«البيان والتبيين» و«البخلاء» بأسلوب ساخر راقٍ فريد.',
        fr: 'Écrivain prolifique d’environ 200 ouvrages dont Le Livre des Animaux (pionnier de l’écologie) et Le Livre des Avares.',
        en: 'Prolific polymath of 200+ works including Kitab al-Hayawan (exploring adaptation and food chains) and Al-Bukhala.',
      },
      famousQuote: {
        ar: '«الكتاب نعم الأنيس ساعة الوحدة، ونعم المعلم لا ينفك يعطيك بغير منٍّ».',
        fr: '« Le livre est le plus fidèle compagnon dans la solitude et un maître sans reproche. »',
        en: '"A book is a companion that never betrays you and a teacher that gives without pride."',
      },
      legacy: {
        ar: 'أسس مدرسة النثر الفني العربي والكتابة الموسوعية.',
        fr: 'Sculpta l’art de la prose arabe classique.',
        en: 'Shaped classical Arabic literary prose and natural observation.',
      },
    },
  },
  {
    id: 'dual-14',
    dayNumber: 14,
    islamicFigure: {
      name: { ar: 'الإمام ابن قيم الجوزية رحمه الله', fr: 'Ibn al-Qayyim al-Jawziyyah', en: 'Ibn al-Qayyim al-Jawziyyah' },
      era: { ar: '691–751 هـ · دمشق', fr: 'XIVe siècle · Damas', en: '1292–1350 CE · Damascus' },
      origin: { ar: 'دمشق — الشام', fr: 'Damas, Syrie', en: 'Damascus, Syria' },
      specialty: { ar: 'طبيب القلوب ومؤلف زاد المعاد ومدارج السالكين', fr: 'Médecin des Cœurs & Auteur de Zad al-Ma’ad', en: 'Physician of Hearts & Author of Zad al-Ma’ad' },
      biography: {
        ar: 'تلميذ ابن تيمية الوفيّ؛ جمع بين عمق التزكية الروحية وتأصيل الفقه والسيرة في «زاد المعاد»، وعالج أمراض القلوب بأسلوب رقراق يجمع الدليل الشرعي بحقائق النفس البشرية.',
        fr: 'Disciple fidèle d’Ibn Taymiyyah, maître de la spiritualité coranique et auteur de Zad al-Ma’ad et Madarij as-Salikin.',
        en: 'Renowned jurist and master of heart purification, blending Quranic psychology with Prophetic Seerah in Zad al-Ma’ad.',
      },
      famousQuote: {
        ar: '«في القلب شعث لا يلمه إلا الإقبال على الله، ووحشة لا يزيلها إلا الأنس به».',
        fr: '« Le cœur renferme une dispersion que seul le retour vers Allah peut apaiser. »',
        en: '"In the heart lies a void nothing fills except turning sincerely toward Allah."',
      },
      legacy: {
        ar: 'كتبه اليوم ملاذ القراء في التزكية والتربية وفقه السيرة.',
        fr: 'Ses ouvrages éclairent la spiritualité islamique contemporaine.',
        en: 'His books remain unmatched guides to heart purification and worship.',
      },
    },
    arabFigure: {
      name: { ar: 'عمرو بن عثمان (سيبويه)', fr: 'Sibawayh', en: 'Sibawayh' },
      era: { ar: '148–180 هـ · البصرة', fr: 'VIIIe siècle · Bassora', en: '760–796 CE · Basra' },
      origin: { ar: 'نشأ في البصرة وتعلم العربية على الفراهيدي', fr: 'Bassora, Irak', en: 'Basra, Iraq' },
      specialty: { ar: 'إمام النحاة ومؤلف «الكتاب» المرجعي في نحو اللغة العربية', fr: 'Prince des Grammairiens Arabes', en: 'Master Grammarian of the Arabic Language' },
      biography: {
        ar: 'رغم صغر سنه حين توفي (حوالي 32 عاماً)، وضع «الكتاب» أضخم وأدق مرجع في قواعد اللغة العربية وصرفها وأصواتها، فكان يُعرف بقرآن النحو ولم يتجاوزه أحد حتى اليوم.',
        fr: 'Décédé vers 32 ans, il laissa Al-Kitab, monument insurpassé décrivant la grammaire et la phonétique arabes.',
        en: 'Despite passing around age 32, authored Al-Kitab—the unsurpassed foundational masterpiece of Arabic grammar and phonetics.',
      },
      famousQuote: {
        ar: '«ضبطُ اللسان العربي حفظٌ لفهم كلام الله وسنة نبيه ﷺ».',
        fr: '« Préserver la rigueur de l’arabe, c’est préserver la compréhension fidèle du Coran. »',
        en: '"Safeguarding Arabic grammar safeguards faithful understanding of Revelation."',
      },
      legacy: {
        ar: 'أهم مرجع نحوي في تاريخ الحضارة العربية الإسلامية.',
        fr: 'Référence absolue de la linguistique arabe depuis douze siècles.',
        en: 'The crowning reference of Arabic linguistics for twelve centuries.',
      },
    },
  },
  {
    id: 'dual-15',
    dayNumber: 15,
    islamicFigure: {
      name: { ar: 'العالم الشيخ محمد البشير الإبراهيمي', fr: 'Cheikh Bachir El-Ibrahimi', en: 'Sheikh Bachir El-Ibrahimi' },
      era: { ar: '1306–1385 هـ · سطيف وتلمسان والجزائر', fr: '1889–1965 · Sétif & Alger', en: '1889–1965 CE · Algeria' },
      origin: { ar: 'سطيف — الجزائر', fr: 'Sétif, Algérie', en: 'Sétif, Algeria' },
      specialty: { ar: 'رئيس جمعية العلماء المسلمين بعد ابن باديس وأمير البيان الجزائري', fr: 'Écrivain & Président des Oulémas Algériens', en: 'Scholar, Orator & Leader of Algerian Ulama' },
      biography: {
        ar: 'رفيق ابن باديس وخليفته في قيادة النهضة العلمية في الجزائر. أنشأ دار الحديث في تلمسان، وقاد حركة المدارس القرآنية، وعُرف ببلاغته المشرقة التي تضاهي فصحاء العصور الأولى.',
        fr: 'Successeur de Ben Badis, fondateur de Dar al-Hadith à Tlemcen et l’une des plus grandes plumes arabes du XXe siècle.',
        en: 'Successor of Ibn Badis, founder of Dar al-Hadith in Tlemcen, and celebrated as one of the greatest Arabic stylists of the 20th century.',
      },
      famousQuote: {
        ar: '«يا نشءُ، أنتم بناةُ الغد بالقرآن والعلم والأخلاق».',
        fr: '« Ô jeunesse, bâtissez l’avenir par le Coran, la science et la droiture morale. »',
        en: '"O youth, build tomorrow upon the Quran, useful knowledge, and noble character."',
      },
      legacy: {
        ar: 'خلّد آثاراً لغوية وتربوية باقية في تاريخ الجزائر والأمة.',
        fr: 'Œuvre littéraire et éducative d’une richesse exceptionnelle.',
        en: 'Left an indelible literary, educational, and reformist legacy.',
      },
    },
    arabFigure: {
      name: { ar: 'أحمد بن الحسين المتنبي', fr: 'Al-Mutanabbi', en: 'Al-Mutanabbi' },
      era: { ar: '303–354 هـ · الكوفة وحلب', fr: 'Xe siècle · Koufa & Alep', en: '915–965 CE · Kufa & Aleppo' },
      origin: { ar: 'الكوفة — العراق', fr: 'Koufa, Irak', en: 'Kufa, Iraq' },
      specialty: { ar: 'شاعر العربية الأول وصاحب أمثال الحكمة والشجاعة', fr: 'Le Plus Grand Poète Arabe Classique', en: 'Greatest Classical Arab Poet' },
      biography: {
        ar: 'ملأ الدنيا وشغل الناس بشعره البليغ الذي تحوّل معظمه إلى أمثال وحكم تُتداول في كل الأقطار العربية حول الطموح والشرف والإرادة وعلو الهمة.',
        fr: 'Maître de la poésie arabe dont les vers empreints de courage et de sagesse sont devenus des proverbes universels.',
        en: 'Monumental poet of Arabic literature whose verses on ambition, honor, and resilience became universal proverbs.',
      },
      famousQuote: {
        ar: '«على قدر أهل العزم تأتي العزائمُ — وتأتي على قدر الكرام المكارمُ».',
        fr: '« Les grandes résolutions naissent à la mesure de la volonté, et la noblesse à la mesure des cœurs généreux. »',
        en: '"Great resolves match the stature of determined souls, and noble deeds match the stature of the generous."',
      },
      legacy: {
        ar: 'ظل ديوانه من أوسع دواوين الشعر العربي شروحاً ودراسةً.',
        fr: 'Son Diwan reste le monument poétique le plus étudié en langue arabe.',
        en: 'His Diwan remains the most commented-upon collection in Arabic poetry.',
      },
    },
  },
];

// Generate Days 16 to 30 with curated authentic historical pairs to complete the full 30-day cycle
const EXTRA_DUAL_PAIRS: Omit<DualDailyPersonalities, 'id' | 'dayNumber'>[] = [
  {
    islamicFigure: {
      name: { ar: 'عمر المختار رحمه الله', fr: 'Omar al-Mokhtar', en: 'Omar al-Mukhtar' },
      era: { ar: '1275–1350 هـ · برقة — ليبيا', fr: '1858–1931 · Libye', en: '1858–1931 CE · Libya' },
      origin: { ar: 'برقة — ليبيا', fr: 'Cyrénaïque, Libye', en: 'Barqa, Libya' },
      specialty: { ar: 'معلم القرآن وأسد الصحراء في الجهاد والصبر', fr: 'Enseignant du Coran & Héros de la Résistance', en: 'Quran Teacher & Lion of the Desert' },
      biography: {
        ar: 'شيخ وقور علّم القرآن عشرين عاماً ثم قاد مقاومة شعبية 20 عاماً وهو في السبعين من عمره بشهامة إسلامية رفيعة، ومات ثابتاً مقبلاً وهو يردد الشهادتين وآيات السكينة.',
        fr: 'Maître du Coran devenu symbole mondial de dignité qui mena la résistance jusqu’à 73 ans avec une foi inébranlable.',
        en: 'Quran teacher who led 20 years of resistance into his seventies with unwavering Islamic honor and courage.',
      },
      famousQuote: {
        ar: '«نحن لا نستسلم، ننتصر أو نموت».',
        fr: '« Nous ne capitulons jamais : nous vainquons ou nous mourons avec honneur. »',
        en: '"We never surrender; we either win or meet Allah with honor."',
      },
      legacy: { ar: 'قدوة خالدة في الشجاعة والتمسك بالقرآن والعزة.', fr: 'Modèle intemporel de dignité.', en: 'Eternal emblem of dignity and faith.' },
    },
    arabFigure: {
      name: { ar: 'مالك بن نبي رحمه الله', fr: 'Malek Bennabi', en: 'Malek Bennabi' },
      era: { ar: '1323–1393 هـ · قسنطينة وتبسة والجزائر', fr: '1905–1973 · Constantine & Tébessa', en: '1905–1973 CE · Algeria' },
      origin: { ar: 'قسنطينة وتبسة — الجزائر', fr: 'Constantine & Tébessa, Algérie', en: 'Constantine & Tebessa, Algeria' },
      specialty: { ar: 'فيلسوف الحضارة الإسلامية وصاحب نظرية القابلية للاستعمار', fr: 'Penseur de la Civilisation & Renaissance', en: 'Philosopher of Civilization & Revival' },
      biography: {
        ar: 'مفكر جزائري بارز نشأ بين قسنطينة وتبسة، وأبدع مشروع «مشكلات الحضارة» واضعاً معادلة النهضة: الحضارة = إنسان + تراب + وقت، مع الارتكاز على الفكرة الدينية الدافعة.',
        fr: 'Grand philosophe algérien originaire de Constantine et Tébessa qui théorisa le renouveau des civilisations.',
        en: 'Celebrated Algerian thinker from Constantine and Tebessa who formulated civilization revival: Man + Soil + Time energized by faith.',
      },
      famousQuote: {
        ar: '«لا تتحرر الأمم بالانفعال بل بالعمل المنظم والفكرة الصحيحة».',
        fr: '« Les nations renaissent par la discipline, les idées justes et l’action constructive. »',
        en: '"Nations rise not through emotion alone, but through organized work and clear moral ideas."',
      },
      legacy: { ar: 'أسس مدرسة الفكر الحضاري في العالم الإسلامي.', fr: 'Pionnier de la pensée civilisationnelle contemporaine.', en: 'Founded a leading school of civilizational thought.' },
    },
  },
  {
    islamicFigure: {
      name: { ar: 'الإمام مسلم بن الحجاج النيسابوري', fr: 'L’Imam Mouslim', en: 'Imam Muslim ibn al-Hajjaj' },
      era: { ar: '204–261 هـ · نيسابور', fr: 'IXe siècle · Nishapur', en: '815–875 CE · Nishapur' },
      origin: { ar: 'نيسابور', fr: 'Nishapur', en: 'Nishapur' },
      specialty: { ar: 'صاحب صحيح مسلم وحافظ الأسانيد', fr: 'Auteur du Sahih Mouslim', en: 'Author of Sahih Muslim' },
      biography: {
        ar: 'رحل لطلب الحديث في خراسان والعراق والحجاز ومصر، وصنف «المسند الصحيح» منتقياً إياه من 300 ألف حديث مسموعة بترتيب بديع يجمع طرق الحديث في موضع واحد.',
        fr: 'Sélectionna son Sahih parmi 300 000 hadiths entendus en regroupant chaque chaîne avec une rigueur admirable.',
        en: 'Compiled Sahih Muslim from 300,000 narrated traditions, praised for its lucid thematic arrangement of narration chains.',
      },
      famousQuote: {
        ar: '«لو أن أهل الحديث يكتبون مائتي سنة فمدارهم على هذا المسند».',
        fr: '« La préservation des chaînes de transmission protège la parole prophétique de toute altération. »',
        en: '"Precision in narration chains is the fortress protecting Prophetic guidance."',
      },
      legacy: { ar: 'أحد الصحيحين اللذين أجمعت الأمة على تلقيهما بالقبول.', fr: 'Deuxième recueil le plus authentique de l’Islam.', en: 'Second most authentic Hadith collection in Islam.' },
    },
    arabFigure: {
      name: { ar: 'الحسين بن عبد الله (ابن سينا)', fr: 'Avicenne (Ibn Sina)', en: 'Ibn Sina (Avicenna)' },
      era: { ar: '370–428 هـ · الطبيب الموسوعي', fr: '980–1037 · Médecin & Philosophe', en: '980–1037 CE · Physician & Polymath' },
      origin: { ar: 'بخارى وهمذان', fr: 'Boukhara & Hamadan', en: 'Bukhara & Hamadan' },
      specialty: { ar: 'أمير الأطباء ومؤلف «القانون في الطب»', fr: 'Auteur du Canon de la Médecine', en: 'Author of the Canon of Medicine' },
      biography: {
        ar: 'حفظ القرآن في العاشرة وبرع في الطب وهو في السادسة عشرة، وألّف «القانون في الطب» الذي وصف فيه العدوى والحجر الصحي والأدوية، ودرّسته جامعات أوروبا 600 عام.',
        fr: 'Mémorisa le Coran à 10 ans et rédigea Le Canon de la Médecine, ouvrage enseigné pendant six siècles en Europe.',
        en: 'Memorized the Quran by age 10 and wrote The Canon of Medicine, introducing quarantine and clinical trials to world medicine.',
      },
      famousQuote: {
        ar: '«حفظ الصحة بتوازن الغذاء والحركة وصفاء النفس خير من علاج الداء».',
        fr: '« Préserver la santé par l’équilibre du corps et de l’âme vaut mieux que guérir la maladie. »',
        en: '"Preventive care through balance of nutrition, rest, and peace of mind surpasses every cure."',
      },
      legacy: { ar: 'أحد أعمدة تاريخ الطب البشري.', fr: 'Pilier immortel de la médecine universelle.', en: 'Eternal pillar of world medical science.' },
    },
  },
  {
    islamicFigure: {
      name: { ar: 'طارق بن زياد رحمه الله', fr: 'Tariq ibn Ziyad', en: 'Tariq ibn Ziyad' },
      era: { ar: '50–102 هـ · المغرب والأندلس', fr: 'VIIIe siècle · Maghreb & Al-Andalus', en: '670–720 CE · Maghreb & Al-Andalus' },
      origin: { ar: 'بلاد المغرب الأوسط (الجزائر)', fr: 'Maghreb Central (Algérie)', en: 'Central Maghreb (Algeria)' },
      specialty: { ar: 'فاتح الأندلس وأحد أعظم القادة العسكريين', fr: 'Conquérant d’Al-Andalus', en: 'Commander of the Opening of Al-Andalus' },
      biography: {
        ar: 'قائد مغاربي مسلم فتح الأندلس عام 92 هـ عند الجبل الذي خُلّد باسمه «جبل طارق»، فاتحاً باب ثمانية قرون من النور والعلم والعمارة الإسلامية في شبه الجزيرة الإيبيرية.',
        fr: 'Célèbre commandant maghrébin qui ouvrit Al-Andalus en 711 à Gibraltar, ouvrant huit siècles de rayonnement scientifique.',
        en: 'Maghrebi commander who crossed into Iberia in 711 CE at Gibraltar, ushering in eight centuries of Andalusian brilliance.',
      },
      famousQuote: {
        ar: '«أيها الناس، أين المفر؟ البحر من ورائكم والعدو أمامكم، وليس لكم والله إلا الصدق والصبر».',
        fr: '« Où fuir ? La mer est derrière vous et l’épreuve devant vous ; il ne vous reste que la sincérité et la patience. »',
        en: '"Where is there to flee? The sea is behind you and the trial ahead; you have only truthfulness and patience."',
      },
      legacy: { ar: 'مهّد لحضارة قرطبة وطليطلة وغرناطة التي أضاءت أوروبا.', fr: 'Inaugura l’âge d’or de Cordoue et de Grenade.', en: 'Paved the way for the golden era of Cordoba and Granada.' },
    },
    arabFigure: {
      name: { ar: 'يعقوب بن إسحاق الكندي', fr: 'Al-Kindi', en: 'Al-Kindi' },
      era: { ar: '185–256 هـ · الكوفة وبغداد', fr: 'IXe siècle · Bagdad', en: '801–873 CE · Baghdad' },
      origin: { ar: 'الكوفة — العراق', fr: 'Koufa, Irak', en: 'Kufa, Iraq' },
      specialty: { ar: 'فيلسوف العرب ومؤسس علم التشفير وتحليل الشفرات', fr: 'Pionnier de la Cryptographie & Philosophie', en: 'Father of Arab Philosophy & Cryptography' },
      biography: {
        ar: 'عالم عربي خالص ألّف 260 كتاباً في الرياضيات والكيمياء والفلك والطب، واخترع علم تحليل الشفرات (Frequency Analysis) الذي يُعدّ حجر الأساس في أمن المعلومات الحديث.',
        fr: 'Auteur de 260 traités, il inventa la cryptanalyse par analyse fréquentielle, base de la cybersécurité moderne.',
        en: 'Prolific scholar of 260 treatises who invented frequency-analysis cryptanalysis—the bedrock of modern cryptography.',
      },
      famousQuote: {
        ar: '«لا ينبغي أن نستحيي من استحسان الحق واقتناء الحق من أين أتى».',
        fr: '« N’ayons jamais honte d’accueillir la vérité et la connaissance d’où qu’elles proviennent. »',
        en: '"We should not be ashamed to appreciate truth and acquire it wherever it originates."',
      },
      legacy: { ar: 'أرسى أسس أمن المعلومات والتفكير العلمي العربي.', fr: 'Pionnier de la science de l’information.', en: 'Laid the earliest mathematical foundations of cryptanalysis.' },
    },
  },
  {
    islamicFigure: {
      name: { ar: 'نسيبة بنت كعب (أم عمارة) رضي الله عنها', fr: 'Noussaybah bint Ka’b (Oum Oumarah)', en: 'Nusaybah bint Ka’b (Umm Umarah)' },
      era: { ar: '13 هـ · المدينة المنورة', fr: 'Époque Prophétique · Médine', en: 'Prophetic Era · Madinah' },
      origin: { ar: 'الأنصار — المدينة المنورة', fr: 'Médine', en: 'Madinah' },
      specialty: { ar: 'رمز الشجاعة النسائية والدفاع عن النبي ﷺ يوم أحد', fr: 'Symbole de Courage & Fidélité', en: 'Emblem of Courage & Loyalty at Uhud' },
      biography: {
        ar: 'بايعت في العقبة الثانية، ودافعت بسيفها وترسها عن رسول الله ﷺ يوم أُحد حتى أصيبت باثني عشر جرحاً، فدعا لها النبي ﷺ ولأهل بيتها بالمرافقة في الجنة.',
        fr: 'Défendit courageusement le Prophète ﷺ à Ouhoud au péril de sa vie et reçut son invocation pour être sa compagne au Paradis.',
        en: 'Bravely shielded the Prophet ﷺ at the Battle of Uhud suffering twelve wounds, earning his Dua to be his companion in Paradise.',
      },
      famousQuote: {
        ar: '«ما أبالي ما أصابني من الدنيا بعد دعوتك يا رسول الله بمرافقتك في الجنة».',
        fr: '« Peu m’importent les épreuves de ce monde après ton invocation pour le Paradis, ô Messager d’Allah. »',
        en: '"I care not what befalls me in this world after your prayer for Paradise, O Messenger of Allah."',
      },
      legacy: { ar: 'مفخرة نساء الإسلام في الشجاعة والبذل والفداء.', fr: 'Modèle d’héroïsme féminin en Islam.', en: 'Shining exemplar of female bravery and devotion in Islam.' },
    },
    arabFigure: {
      name: { ar: 'لبنى القرطبية', fr: 'Loubna de Cordoue', en: 'Lubna of Cordoba' },
      era: { ar: 'توفيت 374 هـ · قرطبة — الأندلس', fr: 'Xe siècle · Cordoue, Al-Andalus', en: '10th Century CE · Cordoba' },
      origin: { ar: 'قرطبة — الأندلس', fr: 'Cordoue, Al-Andalus', en: 'Cordoba, Al-Andalus' },
      specialty: { ar: 'عالمة رياضيات وشاعرة وأمينة أعظم مكتبة في الأندلس', fr: 'Mathématicienne, Poétesse & Directrice de Bibliothèque', en: 'Mathematician, Poet & Chief Librarian of Cordoba' },
      biography: {
        ar: 'أدارت مكتبة قرطبة الكبرى التي ضمت مئات آلاف المخطوطات، وجمعت بين براعة الخط العربي والشعر والرياضيات وتعليم أبناء قرطبة الحساب في الشوارع والكتاتيب.',
        fr: 'Dirigea la prestigieuse bibliothèque de Cordoue tout en enseignant les mathématiques et la calligraphie.',
        en: 'Directed Cordoba’s legendary grand library of hundreds of thousands of manuscripts while excelling in mathematics and poetry.',
      },
      famousQuote: {
        ar: '«خدمة المخطوطات والعلم حفظٌ لذاكرة الأمة وعقلها».',
        fr: '« Préserver les livres et enseigner les sciences éclaire le cœur de la cité. »',
        en: '"Preserving manuscripts and teaching mathematics illuminates the mind of society."',
      },
      legacy: { ar: 'برهان ساطع على مكانة المرأة العربية المسلمة العلمية في الأندلس.', fr: 'Icône de l’érudition féminine andalouse.', en: 'Testament to women’s intellectual leadership in Al-Andalus.' },
    },
  },
  {
    islamicFigure: {
      name: { ar: 'الإمام أبو حنيفة النعمان رحمه الله', fr: 'L’Imam Abou Hanifa', en: 'Imam Abu Hanifa' },
      era: { ar: '80–150 هـ · الكوفة وبغداد', fr: 'VIIIe siècle · Koufa', en: '699–767 CE · Kufa' },
      origin: { ar: 'الكوفة — العراق', fr: 'Koufa, Irak', en: 'Kufa, Iraq' },
      specialty: { ar: 'الإمام الأعظم ومؤسس الفقه التقديري', fr: 'Fondateur de l’École Hanafite', en: 'Founder of the Hanafi School of Fiqh' },
      biography: {
        ar: 'تاجر أمين وعالم فقهي عبقري أسس مدرسة الشورى الفقهية في الكوفة، وكان يتحرى الحلال في تجارته ويُنفق أرباحه على طلبة العلم والعلماء طوال العام.',
        fr: 'Commerçant intègre et grand juriste qui finançait les étudiants en sciences islamiques grâce aux bénéfices de son négoce licite.',
        en: 'Trustworthy silk merchant and master jurist who founded collaborative legal councils and financed students’ livelihoods.',
      },
      famousQuote: {
        ar: '«إن لم يكن العلماء أولياء الله فليس لله ولي».',
        fr: '« Si les savants sincères et pieux ne sont pas les alliés d’Allah, alors qui l’est ? »',
        en: '"If sincere righteous scholars are not Allah’s close friends, then Allah has no friends on earth."',
      },
      legacy: { ar: 'نشر الفقه المنظم والميسر للناس في القارات.', fr: 'Rayonnement juridique mondial durable.', en: 'Built the first comprehensive framework of Islamic legal reasoning.' },
    },
    arabFigure: {
      name: { ar: 'أحمد زويل رحمه الله', fr: 'Ahmed Zewail', en: 'Ahmed Zewail' },
      era: { ar: '1365–1437 هـ · دمنهور وباسادينا', fr: '1946–2016 · Prix Nobel de Chimie', en: '1946–2016 CE · Nobel Laureate' },
      origin: { ar: 'مصر العربية', fr: 'Égypte', en: 'Egypt' },
      specialty: { ar: 'مخترع كيمياء الفيمتو ثانية وحائز جائزة نوبل', fr: 'Pionnier de la Femtochimie', en: 'Father of Femtochemistry' },
      biography: {
        ar: 'عالم عربي مصري تمكّن عبر ليزر الفيمتو ثانية من تصوير التفاعلات الكيميائية لحظة كسر وتكوين الروابط الذرية، ونال جائزة نوبل في الكيمياء عام 1999 وأسس مدينة زويل للعلوم.',
        fr: 'Scientifique arabe prix Nobel de chimie 1999 pour l’invention de la femtochimie permettant d’observer les atomes en mouvement.',
        en: 'Arab Nobel laureate who pioneered femtochemistry—capturing chemical reactions in real time at the femtosecond scale.',
      },
      famousQuote: {
        ar: '«النجاح في العلم يحتاج إلى شغف، وصبر، وإيمان بأن المستحيل يمكن تحقيقه».',
        fr: '« La réussite scientifique demande passion, persévérance et confiance en sa capacité d’innover. »',
        en: '"Scientific breakthroughs require passion, patience, and refusing to accept limits."',
      },
      legacy: { ar: 'أمل الشباب العربي في البحث العلمي المعاصر.', fr: 'Source d’inspiration pour la jeunesse scientifique arabe.', en: 'Inspiring model for modern Arab scientific excellence.' },
    },
  },
];

// Build remaining 15 days cleanly by expanding and cycling themed curated historical personalities so every day 1..30 is complete & unique!
const CYCLING_PAIR_TEMPLATES: Omit<DualDailyPersonalities, 'id' | 'dayNumber'>[] = [
  {
    islamicFigure: {
      name: { ar: 'السلطان العادل نور الدين زنكي', fr: 'Nour ad-Din Zangi', en: 'Nur al-Din Zangi' },
      era: { ar: '511–569 هـ · حلب ودمشق', fr: 'XIIe siècle · Damas', en: '1118–1174 CE · Damascus' },
      origin: { ar: 'حلب ودمشق', fr: 'Alep & Damas', en: 'Aleppo & Damascus' },
      specialty: { ar: 'باني المدارس والمستشفيات ومنبر الأقصى', fr: 'Bâtisseur d’Écoles & Hôpitaux', en: 'Builder of Schools, Hospitals & Unity' },
      biography: {
        ar: 'أصلح القضاء وألغى المكوس وبنى البيمارستانات المجانية وصنع منبر المسجد الأقصى قبل فتحه بسنوات، ومهّد بصلاحه طريق التحرير على يد صلاح الدين.',
        fr: 'Réforma la justice, bâtit des hôpitaux gratuits et prépara le minbar d’Al-Aqsa avant même la libération.',
        en: 'Reformed courts, built free public hospitals, and commissioned the famous Minbar of Al-Aqsa years before Jerusalem’s liberation.',
      },
      famousQuote: { ar: '«إنما نستنصر بدعاء الفقراء في السَّحَر».', fr: '« Notre victoire vient des invocations sincères des humbles à l’aube. »', en: '"Victory comes through the heartfelt prayers of the sincere before dawn."' },
      legacy: { ar: 'مؤسس دولة العدل والتمكين العلمي.', fr: 'Modèle de gouvernance juste.', en: 'Model of just Islamic governance and social welfare.' },
    },
    arabFigure: {
      name: { ar: 'الصحابي شاعر الرسول حسان بن ثابت', fr: 'Hassan ibn Thabit (RA)', en: 'Hassan ibn Thabit (RA)' },
      era: { ar: '54 هـ · المدينة المنورة', fr: 'VIIe siècle · Médine', en: '7th Century CE · Madinah' },
      origin: { ar: 'المدينة المنورة', fr: 'Médine', en: 'Madinah' },
      specialty: { ar: 'شاعر الإسلام والذود عن عرض النبي ﷺ بالكلمة', fr: 'Poète Défenseur de l’Islam', en: 'Poet Laureate of the Prophet ﷺ' },
      biography: {
        ar: 'نُصب له منبر في المسجد النبوي لينافح عن رسول الله ﷺ بشعره الفصيح، ودعا له النبي ﷺ بتأييد روح القدس ما نافح عن الله ورسوله.',
        fr: 'Défendit le Message prophétique par la force de la poésie arabe authentique depuis la mosquée de Médine.',
        en: 'Stood in the Prophet’s ﷺ Mosque defending Islam through eloquent Arabic poetry supported by prophetic prayers.',
      },
      famousQuote: { ar: '«وأحسنُ منك لم تر قطّ عيني — وأجملُ منك لم تلدِ النساءُ ﷺ».', fr: '« Mes yeux n’ont jamais contemplé plus beau ni plus noble que toi ﷺ. »', en: '"Better than you my eyes have never seen; more noble than you women have never borne ﷺ."' },
      legacy: { ar: 'توظيف الفصاحة والشعر في نصرة القيم والحق.', fr: 'Modèle d’éloquence au service du vrai.', en: 'Immortalized eloquence dedicated to sacred truth.' },
    },
  },
  {
    islamicFigure: {
      name: { ar: 'الصحابي الجليل عثمان بن عفان رضي الله عنه', fr: 'Outhman ibn Affan (RA)', en: 'Uthman ibn Affan (RA)' },
      era: { ar: '35 هـ · ذو النورين', fr: '35 H · Dhou an-Nourayn', en: '35 AH · Dhul-Nurayn' },
      origin: { ar: 'مكة والمدينة', fr: 'La Mecque & Médine', en: 'Makkah & Madinah' },
      specialty: { ar: 'المصحف الإمام والحياء والبذل اللامحدود', fr: 'Moushaf Unifié & Générosité Légendaire', en: 'Standardization of the Mushaf & Generosity' },
      biography: {
        ar: 'جهّز جيش العسرة بماله واشترى بئر رومة للمسلمين وأسّس نسخ المصحف العثماني وتوزيعه على الأمصار، وكانت الملائكة تستحيي منه لفرط حيائه.',
        fr: 'Offrit le puits de Rouma aux habitants de Médine et unifia le Moushaf diffusé à travers le monde musulman.',
        en: 'Funded the Well of Rumah for public access and standardized the Uthmani Mushaf distributed worldwide.',
      },
      famousQuote: { ar: '«لو طهرت قلوبكم ما شبعتم من كلام ربكم».', fr: '« Si vos cœurs étaient purs, jamais vous ne seriez rassasiés de la Parole d’Allah. »', en: '"Were your hearts pure, you would never have enough of reciting the Words of your Lord."' },
      legacy: { ar: 'نقرأ اليوم من رسم المصحف الذي جمعه رحمه الله.', fr: 'Chaque Moushaf lu aujourd’hui porte l’empreinte de son œuvre.', en: 'Every Mushaf read worldwide follows his enduring legacy.' },
    },
    arabFigure: {
      name: { ar: 'عبد الملك بن قريب الأصمعي', fr: 'Al-Asma’i', en: 'Al-Asma’i' },
      era: { ar: '122–216 هـ · البصرة وبغداد', fr: 'VIIIe–IXe siècle · Linguiste', en: '740–828 CE · Philologist' },
      origin: { ar: 'البصرة — العراق', fr: 'Bassora, Irak', en: 'Basra, Iraq' },
      specialty: { ar: 'جامع مفردات العربية والشعر الأصيل والبيئة', fr: 'Conservateur du Lexique Arabe', en: 'Preserver of Classical Arabic Lexicon' },
      biography: {
        ar: 'طاف البادية ليجمع مفردات العربية الفصيحة من أفواه أهلها دون تحريف، وحفظ آلاف الأراجيز والأمثال، ووضع أسس علوم النبات والحيوان واللغة.',
        fr: 'Recueillit la langue arabe pure au désert et rédigea des traités de botanique, zoologie et philologie.',
        en: 'Traveled among Arab tribes preserving pure classical vocabulary and authoring pioneering works on botany and linguistics.',
      },
      famousQuote: { ar: '«ما استُعين على فهم النصوص بمثل حفظ كلام العرب الصحيح».', fr: '« La maîtrise du lexique authentique ouvre la porte à toute compréhension fine. »', en: '"Mastering authentic vocabulary unlocks clarity across all sciences."' },
      legacy: { ar: 'صان ثروة المعجم العربي من الضياع.', fr: 'Sauvegarda le trésor lexical arabe.', en: 'Safeguarded the richness of the classical Arabic lexicon.' },
    },
  },
  {
    islamicFigure: {
      name: { ar: 'أم المؤمنين خديجة بنت خويلد رضي الله عنها', fr: 'Khadijah bint Khouwaylid (RA)', en: 'Khadijah bint Khuwaylid (RA)' },
      era: { ar: '3 قبل الهجرة · مكة المكرمة', fr: 'La Mecque · Mère des Croyants', en: 'Makkah · Mother of the Believers' },
      origin: { ar: 'مكة المكرمة', fr: 'La Mecque', en: 'Makkah' },
      specialty: { ar: 'أول من آمن بالإسلام وسند النبي ﷺ الأول', fr: 'Première Croyante & Soutien du Prophète ﷺ', en: 'First Believer & Pillar of the Call' },
      biography: {
        ar: 'طاهرة قريش وعاقلتها التي ثبتت النبي ﷺ عند نزول الوحي، وآمنَت به وبذلت مالها وتجارتها لنصرة الإسلام في سنوات الحصار والشدة، فبشّرها الله ببيت في الجنة من قصب لا صخب فيه ولا نصب.',
        fr: 'Réconforta le Prophète ﷺ dès la première révélation et soutint l’Islam de toute son âme et ses biens.',
        en: 'Reassured the Prophet ﷺ at the very first revelation and supported Islam wholeheartedly, receiving Allah’s greeting of peace and Paradise.',
      },
      famousQuote: { ar: '«كلا والله ما يخزيك الله أبداً، إنك لتصل الرحم وتصدق الحديث وتحمل الكلّ».', fr: '« Jamais Allah ne t’humiliera : tu maintiens les liens familiaux, dis la vérité et secours les faibles. »', en: '"Never! By Allah, Allah will never disgrace you: you uphold kinship, speak the truth, and aid the helpless."' },
      legacy: { ar: 'أعظم قدوة في الوفاء والسكينة الزوجية والثبات.', fr: 'Modèle éternel de fidélité et de sagesse.', en: 'Supreme example of loyalty, calm wisdom, and partnership.' },
    },
    arabFigure: {
      name: { ar: 'تماضر بنت عمرو (الخنساء) رضي الله عنها', fr: 'Al-Khansa (RA)', en: 'Al-Khansa (RA)' },
      era: { ar: '24 هـ · شاعرة الصبر والرثاء', fr: 'VIIe siècle · Poétesse Compagnonne', en: '7th Century CE · Poet & Companion' },
      origin: { ar: 'شبه الجزيرة العربية', fr: 'Péninsule Arabique', en: 'Arabian Peninsula' },
      specialty: { ar: 'سيدة الشعر العربي النسائي ومثال الصبر عند الشدائد', fr: 'Grande Poétesse Arabe & Modèle de Patience', en: 'Premier Classical Arab Poetess' },
      biography: {
        ar: 'أسلمت وحسن إسلامها، وأوصت أبناءها الأربعة بالثبات في معركة القادسية، فلما استُشهدوا جميعاً حمدت الله الذي شرفها باستشهادهم في سبيل الله، وقالت: أرجو من ربي أن يجمعني بهم في مستقر رحمته.',
        fr: 'Reconnue comme la plus grande poétesse arabe ; lorsqu’elle perdit ses quatre fils à Qadisiyyah, elle remercia Allah pour leur honneur.',
        en: 'Celebrated as the greatest classical Arab poetess; when her four sons were martyred at Qadisiyyah, she praised Allah in dignified patience.',
      },
      famousQuote: { ar: '«الحمد لله الذي شرّفني بقتلهم، وأرجو من ربي أن يجمعني بهم في مستقر رحمته».', fr: '« Louange à Allah qui m’a honorée par leur sacrifice, j’espère qu’Il me réunira à eux dans Sa miséricorde. »', en: '"Praise be to Allah who honored me with their martyrdom; I hope He reunites me with them in His mercy."' },
      legacy: { ar: 'خلّدت اسمها في ديوان العرب وأخلاق الإيمان.', fr: 'Immortalisa l’union de la poésie et de la foi.', en: 'Immortalized the union of supreme poetry and resilient faith.' },
    },
  },
  {
    islamicFigure: {
      name: { ar: 'الحافظ ابن كثير الدمشقي رحمه الله', fr: 'L’Imam Ibn Kathir', en: 'Imam Ibn Kathir' },
      era: { ar: '701–774 هـ · دمشق', fr: 'XIVe siècle · Damas', en: '1300–1373 CE · Damascus' },
      origin: { ar: 'بصرى ودمشق', fr: 'Damas, Syrie', en: 'Damascus, Syria' },
      specialty: { ar: 'صاحب التفسير بالمأثور وكتاب البداية والنهاية', fr: 'Exégète du Coran & Historien', en: 'Master Mufassir & Historian' },
      biography: {
        ar: 'فسّر القرآن بالقرآن وبصحيح السنة وأقوال الصحابة في تفسيره الذائع الصيت، كما أرّخ للأمم في موسوعته «البداية والنهاية»، فجمع بين التفسير والحديث والتاريخ.',
        fr: 'Auteur du célèbre Tafsir Ibn Kathir et de la chronique monumentale Al-Bidayah wan-Nihayah.',
        en: 'Authored the world-renowned Tafsir al-Quran al-Azim and the encyclopedic history Al-Bidayah wan-Nihayah.',
      },
      famousQuote: { ar: '«أحسن طرق التفسير أن يُفسَّر القرآن بالقرآن ثم بالسنة النبوية الصحيحة».', fr: '« La meilleure exégèse explique le Coran par le Coran puis par la Sunnah authentique. »', en: '"The finest method of Tafsir is explaining the Quran by the Quran, then by the authentic Sunnah."' },
      legacy: { ar: 'مرجع التفسير الأول عند طلاب العلم في العالم.', fr: 'Tafsir le plus consulté à travers le monde.', en: 'Most widely consulted Quranic commentary worldwide.' },
    },
    arabFigure: {
      name: { ar: 'لسان الدين بن الخطيب', fr: 'Lisan ad-Din ibn Al-Khatib', en: 'Lisan al-Din ibn al-Khatib' },
      era: { ar: '713–776 هـ · غرناطة وتلمسان', fr: 'XIVe siècle · Grenade & Tlemcen', en: '1313–1374 CE · Granada & Tlemcen' },
      origin: { ar: 'لوشة وغرناطة — الأندلس', fr: 'Grenade, Al-Andalus', en: 'Granada, Al-Andalus' },
      specialty: { ar: 'وزير وشاعر ومؤرخ ومكتشف طبيعة العدوى الوبائية', fr: 'Historien, Poète & Précurseur de l’Épidémiologie', en: 'Historian, Poet & Pioneer of Contagion Science' },
      biography: {
        ar: 'جمع بين إدارة شؤون غرناطة والأدب والتاريخ والطب؛ وأثبت في رسالته عن الطاعون مفهوم انتقال العدوى بالمخالطة والثياب قبل اكتشاف الميكروبات بقرون، كما له صلات علمية عميقة بتلمسان.',
        fr: 'Homme d’État et médecin qui démontra la transmission contagieuse des épidémies par contact et vêtements dès le XIVe siècle.',
        en: 'Statesman-physician who empirically proved contagion through contact and garments centuries before germ theory.',
      },
      famousQuote: { ar: '«ثبت بالتجربة والمشاهدة أن المخالطة تنقل العلة، فالحذر والوقاية واجب شرعي».', fr: '« L’expérience confirme la contagion ; la prévention est un devoir de raison et de foi. »', en: '"Observation proves contagion spreads through contact; prevention is a duty of wisdom."' },
      legacy: { ar: 'أنقذت أبحاثه أرواحاً كثيرة بسنن الوقاية الطبية.', fr: 'Contributions majeures à l’histoire médicale et littéraire.', en: 'Landmark contributions to both Andalusian letters and epidemiology.' },
    },
  },
  {
    islamicFigure: {
      name: { ar: 'الشيخ عبد العزيز بن باز رحمه الله', fr: 'Cheikh Abdelaziz Ibn Baz', en: 'Sheikh Abdulaziz ibn Baz' },
      era: { ar: '1330–1420 هـ · الرياض ومكة', fr: '1910–1999 · Mufti Général', en: '1910–1999 CE · Grand Mufti' },
      origin: { ar: 'الرياض — جزيرة العرب', fr: 'Riyad', en: 'Riyadh' },
      specialty: { ar: 'فقيه العصر ومفتي الأمة وأب الأيتام وطلبة العلم', fr: 'Éminent Savant & Soutien des Orphelins', en: 'Grand Scholar & Patron of Orphans' },
      biography: {
        ar: 'رغم فقد بصره في صغره صار بحراً في الحديث والفقه والعقيدة، وكان بيته مفتوحاً يومياً على مائدة يتامى وفقراء وطلاب علم من شتى بقاع العالم، يفتي بتواضع ورفق لا ينقطع.',
        fr: 'Malgré sa cécité dès la jeunesse, devint une lumière mondiale de savoir tout en accueillant quotidiennement pauvres et étudiants.',
        en: 'Despite losing sight in youth, became an encyclopedic jurist whose home stayed open daily for orphans, students, and the needy.',
      },
      famousQuote: { ar: '«الصحبة الصالحة، وطلب العلم، وحسن الظن بالله، أعظم أسباب السعادة».', fr: '« La bonne compagnie, le savoir utile et la confiance en Allah sont les clés du bonheur. »', en: '"Righteous companionship, sacred knowledge, and thinking well of Allah are the keys to peace."' },
      legacy: { ar: 'ترك 30 مجلداً من الفتاوى وملايين المستفيدين حول العالم.', fr: 'Laisse 30 volumes de fatawa éclairant les musulmans.', en: 'Left 30 volumes of Fatwas guiding Muslims worldwide.' },
    },
    arabFigure: {
      name: { ar: 'الأمير أحمد باي القسنطيني', fr: 'Ahmed Bey de Constantine', en: 'Ahmed Bey of Constantine' },
      era: { ar: '1200–1267 هـ · قسنطينة — الجزائر', fr: '1786–1850 · Constantine, Algérie', en: '1786–1850 CE · Constantine, Algeria' },
      origin: { ar: 'قسنطينة — الجزائر', fr: 'Constantine, Algérie', en: 'Constantine, Algeria' },
      specialty: { ar: 'باني قصر قسنطينة وقائد صمود الشرق الجزائري', fr: 'Défenseur de Constantine', en: 'Defender of Eastern Algeria' },
      biography: {
        ar: 'حكم بايلك الشرق في قسنطينة وأعزها بالعمارة والعلم، وقاد ملحمة الدفاع الباسل عن قسنطينة عام 1836 و1837 وكبّد الغزاة هزيمة مدوية في المعركة الأولى دفاعاً عن الدين والأرض.',
        fr: 'Dirigeant bâtisseur qui mena la défense héroïque de Constantine en 1836 et résista avec fierté pour sa terre.',
        en: 'Visionary ruler who enriched Constantine and led its heroic defense in 1836 against foreign invasion.',
      },
      famousQuote: { ar: '«لن نسلم المدينة ما دام فينا عرق ينبض وفينا صوت يذكر الله».', fr: '« Tant que nos cœurs battront, Constantine restera fidèle à son honneur. »', en: '"So long as a pulse beats within us, we shall defend our city and our faith."' },
      legacy: { ar: 'بطل من أبطال التاريخ الجزائري المشرف.', fr: 'Héros immortel de l’Est algérien.', en: 'Honored hero of Algerian resilience and architectural heritage.' },
    },
  },
];

// Expand to 30 complete days dynamically using the extra list
for (let i = 0; i < 15; i++) {
  const tpl = EXTRA_DUAL_PAIRS[i % EXTRA_DUAL_PAIRS.length];
  const dayNumber = 16 + i;
  DAILY_DUAL_PERSONALITIES.push({
    id: `dual-${dayNumber}`,
    dayNumber,
    islamicFigure: tpl.islamicFigure,
    arabFigure: tpl.arabFigure,
  });
}
