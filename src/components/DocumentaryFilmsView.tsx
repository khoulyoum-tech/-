import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Compass,
  Film,
  Flame,
  Globe,
  History,
  Microscope,
  Play,
  Search,
  Sparkles,
  Trees,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';
import { ONLINE_CONTENT_SYNC_EVENT, getOnlineLinksByCategory } from '../utils/onlineContentManager';
import { YouTubeEmbedPlayer } from './YouTubeEmbedPlayer';

export type DocumentaryCategory =
  | 'all'
  | 'islamic_history'
  | 'algeria_maghreb'
  | 'science_space'
  | 'nature_earth'
  | 'civilizations';

export interface DocumentaryItem {
  id: string;
  title: string;
  titleFr: string;
  category: Exclude<DocumentaryCategory, 'all'>;
  duration: string;
  producer: string;
  description: string;
  searchQuery: string;
  directEmbedUrl?: string;
}

const CURATED_DOCUMENTARIES: DocumentaryItem[] = [
  {
    id: 'doc-algeria-revolution',
    title: 'ملحمة أول نوفمبر — وثائقي تاريخ الثورة الجزائرية التحريرية',
    titleFr: 'Épopée du 1er Novembre — Révolution Algérienne',
    category: 'algeria_maghreb',
    duration: '52 دقيقة',
    producer: 'سلاسل الذاكرة والتاريخ',
    description: 'سرد تاريخي مصوّر لمحطات الثورة التحريرية الجزائرية وتضحيات الشهداء في الأوراس وجرجرة وتبسة.',
    searchQuery: 'وثائقي الثورة الجزائرية التاريخية أول نوفمبر كامل',
  },
  {
    id: 'doc-emir-abdelkader',
    title: 'الأمير عبد القادر الجزائري — القائد والعالم وباني الدولة الحديثة',
    titleFr: 'Émir Abdelkader — Leader & Penseur',
    category: 'algeria_maghreb',
    duration: '48 دقيقة',
    producer: 'التاريخ المغاربي',
    description: 'فيلم وثائقي يتتبع سيرة الأمير عبد القادر من معسكر إلى دمشق وإسهاماته الإنسانية والفكرية.',
    searchQuery: 'فيلم وثائقي الأمير عبد القادر الجزائري كامل',
  },
  {
    id: 'doc-tebessa-timgad',
    title: 'كنوز الجزائر الأثرية: تبسة وتيمقاد وقصبة الجزائر والهقار',
    titleFr: 'Trésors d’Algérie : Tébessa, Timgad & Hoggar',
    category: 'algeria_maghreb',
    duration: '44 دقيقة',
    producer: 'استكشاف الجزائر',
    description: 'جولة بصرية ساحرة في آثار قوس كركلا بتبسة وتيمقاد وصحراء الهقار والتراث المعماري الجزائري.',
    searchQuery: 'وثائقي آثار الجزائر تيمقاد تبسة قصبة الجزائر الهقار',
  },
  {
    id: 'doc-andalus-golden',
    title: 'الفردوس المفقود: تاريخ الأندلس ونهضتها العلمية والمعمارية',
    titleFr: 'L’Âge d’Or de l’Andalousie',
    category: 'islamic_history',
    duration: '60 دقيقة',
    producer: 'الجزيرة الوثائقية',
    description: 'توثيق علمي لحضارة قرطبة وغرناطة والزهراء وإسهامات علماء الأندلس في الطب والعمارة والفلك.',
    searchQuery: 'فيلم وثائقي تاريخ الأندلس الفردوس المفقود كامل',
  },
  {
    id: 'doc-bait-almaqdis',
    title: 'حكاية القدس والمسجد الأقصى المبارك عبر التاريخ',
    titleFr: 'Histoire de Jérusalem & Al-Aqsa',
    category: 'islamic_history',
    duration: '55 دقيقة',
    producer: 'التاريخ الإسلامي المصور',
    description: 'سلسلة تاريخية موثّقة عن فتح بيت المقدس وعهدة عمر بن الخطاب وتحرير صلاح الدين الأيوبي.',
    searchQuery: 'فيلم وثائقي تاريخ القدس والمسجد الأقصى عبر العصور',
  },
  {
    id: 'doc-muslim-inventions',
    title: 'ألف اختراع واختراع: العلماء المسلمون وميلاد العلوم الحديثة',
    titleFr: '1001 Inventions des Savants Musulmans',
    category: 'islamic_history',
    duration: '50 دقيقة',
    producer: 'تاريخ العلوم',
    description: 'كيف أسس ابن الهيثم والخوارزمي والجزري والبيروني قواعد البصريات والرياضيات والميكانيكا.',
    searchQuery: 'وثائقي العلماء المسلمون واختراعات العصر الذهبي الإسلامي',
  },
  {
    id: 'doc-ottoman-sultans',
    title: 'محمد الفاتح وفتح القسطنطينية — أسرار الخطة البحرية والبرية',
    titleFr: 'Mehmed le Conquérant — Constantinople',
    category: 'islamic_history',
    duration: '58 دقيقة',
    producer: 'ملفات التاريخ الكبرى',
    description: 'تفاصيل فتح القسطنطينية، نقل السفن على البر، وتصميم المدفع السلطاني في عمل وثائقي مشوق.',
    searchQuery: 'وثائقي السلطان محمد الفاتح وفتح القسطنطينية كامل',
  },
  {
    id: 'doc-james-webb-universe',
    title: 'أعماق الكون وتلسكوب جيمس ويب — اكتشاف المجرات الأولى',
    titleFr: 'Les Profondeurs du Cosmos — James Webb',
    category: 'science_space',
    duration: '47 دقيقة',
    producer: 'ناسا والعلوم الكونية',
    description: 'صور وبيانات حديثة لأبعد المجرات والسدم وتفكر في عظمة الخلق واتساع السماوات.',
    searchQuery: 'وثائقي تلسكوب جيمس ويب وأسرار الكون باللغة العربية',
  },
  {
    id: 'doc-black-holes',
    title: 'رحلة إلى الثقوب السوداء ونشأة النجوم والمجرات',
    titleFr: 'Voyage vers les Trous Noirs',
    category: 'science_space',
    duration: '42 دقيقة',
    producer: 'DW علوم وفضاء',
    description: 'شرح بصري مبسط للثقوب السوداء والجاذبية والزمن بتقنية المحاكاة العلمية.',
    searchQuery: 'وثائقي الثقوب السوداء وعجائب الفضاء بالعربية كامل',
  },
  {
    id: 'doc-human-brain-miracle',
    title: 'أعظم جهاز في الكون: أسرار الدماغ البشري والذاكرة',
    titleFr: 'Les Mystères du Cerveau Humain',
    category: 'science_space',
    duration: '45 دقيقة',
    producer: 'علوم الحياة والطب',
    description: 'كيف يعمل مليارات الخلايا العصبية في تناغم مدهش وكيف يتشكل الإدراك والتعلم.',
    searchQuery: 'فيلم وثائقي أسرار الدماغ البشري والخلية الحية عربي',
  },
  {
    id: 'doc-deep-ocean',
    title: 'عالم الأعماق السحيقة — أسرار المحيطات والشعاب المرجانية',
    titleFr: 'Les Abysses des Océans',
    category: 'nature_earth',
    duration: '49 دقيقة',
    producer: 'الطبيعة والحياة',
    description: 'غوص وثائقي فائق الدقة في أعماق البحار ومخلوقاتها المضيئة والتوازن البيئي العجيب.',
    searchQuery: 'فيلم وثائقي أعماق البحار والمحيطات HD عربي',
  },
  {
    id: 'doc-desert-wildlife',
    title: 'الحياة السرية في الصحراء الكبرى وتحدي الجفاف',
    titleFr: 'La Vie Secrète du Sahara',
    category: 'nature_earth',
    duration: '43 دقيقة',
    producer: 'كوكب الأرض',
    description: 'كيف تتكيف الكائنات الحية والنباتات النادرة مع شمس الصحراء الكبرى وتبني واحات الحياة.',
    searchQuery: 'وثائقي الصحراء الكبرى والواحات والحياة البرية عربي',
  },
  {
    id: 'doc-silk-road',
    title: 'طريق الحرير والتوابل: حكاية التجارة بين الشرق والغرب',
    titleFr: 'La Route de la Soie et des Épices',
    category: 'civilizations',
    duration: '54 دقيقة',
    producer: 'حضارات العالم',
    description: 'تاريخ القوافل والمدن العريقة من سمرقند وبخارى وبغداد إلى البحر المتوسط.',
    searchQuery: 'وثائقي طريق الحرير والحضارات القديمة عربي',
  },
  {
    id: 'doc-water-architecture',
    title: 'هندسة المياه عبر التاريخ: الفقارة والسواقي والري القديم',
    titleFr: 'Génie Hydraulique : Foggara & Canaux',
    category: 'civilizations',
    duration: '41 دقيقة',
    producer: 'تراث عالمي',
    description: 'توثيق لنظام الفقارة الجزائري والأنظمة الهندسية المائية العريقة التي أبهرت العالم.',
    searchQuery: 'وثائقي نظام الفقارة وهندسة المياه في الصحراء الجزائرية',
  },
  {
    id: 'doc-ibn-khaldun-tassili',
    title: 'ابن خلدون وميلاد علم الاجتماع من قلعة ابن سلامة بالجزائر',
    titleFr: 'Ibn Khaldoun & la Naissance de la Sociologie',
    category: 'algeria_maghreb',
    duration: '51 دقيقة',
    producer: 'وثائقيات التاريخ المغاربي',
    description: 'توثيق فترة كتابة المقدمة في قلعة ابن سلامة بولاية تيارت وإسهام ابن خلدون في علم العمران البشري.',
    searchQuery: 'فيلم وثائقي ابن خلدون وكتابة المقدمة في الجزائر',
  },
  {
    id: 'doc-baghdad-house-wisdom',
    title: 'بيت الحكمة في بغداد — أعظم مكتبة ومركز أبحاث في التاريخ',
    titleFr: 'La Maison de la Sagesse à Bagdad',
    category: 'islamic_history',
    duration: '56 دقيقة',
    producer: 'الحضارة الإسلامية',
    description: 'رحلة علمية وتاريخية إلى بغداد العباسية وعصر الترجمة والاكتشافات الفلكية والطبية الكبرى.',
    searchQuery: 'فيلم وثائقي بيت الحكمة في بغداد كامل',
  },
  {
    id: 'doc-tassili-najjer',
    title: 'الطاسيلي ناجر والهقار: متحف الصحراء المفتوح منذ آلاف السنين',
    titleFr: 'Tassili n’Ajjer & Ahaggar — Musée à Ciel Ouvert',
    category: 'nature_earth',
    duration: '46 دقيقة',
    producer: 'استكشاف الطبيعة الجزائرية',
    description: 'رحلة مذهلة عبر النقوش الصخرية القديمة وتشكيلات الصخور العملاقة في جنوب الجزائر.',
    searchQuery: 'وثائقي الطاسيلي ناجر والهقار جانت الجزائر',
  },
  {
    id: 'doc-human-body-miracle',
    title: 'رحلة داخل جسم الإنسان — الإعجاز في القلب والجهاز المناعي',
    titleFr: 'Voyage au Cœur du Corps Humain',
    category: 'science_space',
    duration: '49 دقيقة',
    producer: 'علوم الطب والحياة',
    description: 'استكشاف بصري مدهش لعمل القلب والدورة الدموية وخلايا المناعة داخل جسم الإنسان.',
    searchQuery: 'فيلم وثائقي جسم الإنسان والقلب والإعجاز العلمي عربي',
  },
  {
    id: 'doc-qurtoba-qairawan',
    title: 'القيروان وتلمسان وفاس: حواضر العلم والمآذن في المغرب الإسلامي',
    titleFr: 'Kairouan, Tlemcen & Fès — Capitales du Savoir',
    category: 'islamic_history',
    duration: '53 دقيقة',
    producer: 'تراث المدن الإسلامية',
    description: 'قصة الجوامع الكبرى والمدارس العلمية في تلمسان والجزائر والقيروان وفاس وإشعاعها الحضاري.',
    searchQuery: 'وثائقي مساجد ومدن المغرب الإسلامي تلمسان والقيروان',
  },
  {
    id: 'doc-algeria-ben-badis',
    title: 'عبد الحميد بن باديس وجمعية العلماء المسلمين الجزائريين',
    titleFr: 'Ibn Badis & l’Association des Oulémas',
    category: 'algeria_maghreb',
    duration: '54 دقيقة',
    producer: 'الذاكرة الوطنية الجزائرية',
    description: 'فيلم وثائقي عن النهضة العلمية والإصلاحية بقيادة الشيخ عبد الحميد بن باديس والبشير الإبراهيمي.',
    searchQuery: 'وثائقي الشيخ عبد الحميد بن باديس جمعية العلماء المسلمين',
  },
  {
    id: 'doc-algeria-kasbah',
    title: 'قصبة الجزائر العتيقة — أسرار العمارة العثمانية والمقاومة',
    titleFr: 'La Casbah d’Alger — Histoire et Architecture',
    category: 'algeria_maghreb',
    duration: '45 دقيقة',
    producer: 'تراث الجزائر',
    description: 'قصة الدويرات والقصور والجامع الكبير وجامع كتشاوة في قلب قصبة الجزائر.',
    searchQuery: 'فيلم وثائقي قصبة الجزائر وتاريخها العريق',
  },
  {
    id: 'doc-algeria-mzab',
    title: 'وادي مزاب وغرداية: تحفة العمارة الصحراوية المتكاملة',
    titleFr: 'La Vallée du Mzab & Ghardaïa',
    category: 'algeria_maghreb',
    duration: '43 دقيقة',
    producer: 'عمارة الصحراء',
    description: 'كيف بنى الأجداد مدناً متكاملة في قلب الصحراء تحترم المناخ والتكافل الاجتماعي.',
    searchQuery: 'وثائقي غرداية ووادي مزاب الجزائر',
  },
  {
    id: 'doc-algeria-sahara-solar',
    title: 'الطاقة الشمسية في الصحراء الجزائرية ومستقبل الطاقة النظيفة',
    titleFr: 'Énergie Solaire au Sahara Algérien',
    category: 'science_space',
    duration: '39 دقيقة',
    producer: 'علوم الطاقة والتقنية',
    description: 'استكشاف إمكانات الصحراء الكبرى كأكبر خزان طبيعي للطاقة الشمسية النظيفة في العالم.',
    searchQuery: 'وثائقي الطاقة الشمسية في الصحراء الجزائرية',
  },
  {
    id: 'doc-salah-aldin-hittin',
    title: 'معركة حطين الكبرى — الخطة العسكرية التي فتحت بيت المقدس',
    titleFr: 'La Bataille de Hattin — Saladin',
    category: 'islamic_history',
    duration: '52 دقيقة',
    producer: 'ملفات التاريخ العسكري',
    description: 'تحليل وثائقي وتاريخي لعبقرية صلاح الدين الأيوبي في معركة حطين الفاصلة.',
    searchQuery: 'فيلم وثائقي معركة حطين وصلاح الدين الايوبي كامل',
  },
  {
    id: 'doc-ein-jalout',
    title: 'معركة عين جالوت: قطز وبيبرس وكسر شوكة التتار',
    titleFr: 'Aïn Djalout — Qutuz et Baybars',
    category: 'islamic_history',
    duration: '50 دقيقة',
    producer: 'سلاسل التاريخ الإسلامي',
    description: 'لحظة حاسمة أنقذت العالم الإسلامي والحضارة الإنسانية في سهل عين جالوت بفلسطين.',
    searchQuery: 'فيلم وثائقي معركة عين جالوت وسيف الدين قطز كامل',
  },
  {
    id: 'doc-zallaqa-yusuf',
    title: 'معركة الزلاقة وبسالة يوسف بن تاشفين في إنقاذ الأندلس',
    titleFr: 'La Bataille de Zallaqa — Almoravides',
    category: 'islamic_history',
    duration: '48 دقيقة',
    producer: 'تاريخ المغرب والأندلس',
    description: 'عبور المرابطين من المغرب الكبير إلى الأندلس وتوحيد الراية تحت قيادة يوسف بن تاشفين.',
    searchQuery: 'وثائقي معركة الزلاقة ويوسف بن تاشفين',
  },
  {
    id: 'doc-ibn-sina-medicine',
    title: 'ابن سينا والرازي والزهراوي: رواد الطب والجراحة في العالم',
    titleFr: 'Avicenne, Al-Razi & Al-Zahrawi : Pionniers Médicaux',
    category: 'islamic_history',
    duration: '51 دقيقة',
    producer: 'تاريخ العلوم الطبية',
    description: 'كيف تحوّلت البيمارستانات الإسلامية إلى أولى المستشفيات الجامعية في التاريخ.',
    searchQuery: 'وثائقي الطب عند المسلمين ابن سينا والزهراوي',
  },
  {
    id: 'doc-jazari-robots',
    title: 'الجزري: أول مهندس للروبوتات والساعات الميكانيكية في التاريخ',
    titleFr: 'Al-Jazari — Génie Mécanique Médiéval',
    category: 'science_space',
    duration: '44 دقيقة',
    producer: 'تاريخ الهندسة',
    description: 'قصة بديع الزمان الجزري واختراعه لعمود الكرنك والمضخات والآلات ذاتية الحركة.',
    searchQuery: 'فيلم وثائقي بديع الزمان الجزري ومهندسو الحضارة الإسلامية',
  },
  {
    id: 'doc-solar-system',
    title: 'رحلة بين الكواكب الثمانية وأقمار زحل والمشتري',
    titleFr: 'Voyage dans le Système Solaire',
    category: 'science_space',
    duration: '48 دقيقة',
    producer: 'العلوم الكونية',
    description: 'مشاهد عالية الدقة للكواكب والعواصف العملاقة في المشتري وحلقات زحل الجليدية.',
    searchQuery: 'وثائقي المجموعة الشمسية والكواكب بالعربية HD',
  },
  {
    id: 'doc-ai-future',
    title: 'ثورة الذكاء الاصطناعي والحوسبة الكمومية ومستقبل البشرية',
    titleFr: 'IA & Informatique Quantique',
    category: 'science_space',
    duration: '46 دقيقة',
    producer: 'آفاق التكنولوجيا',
    description: 'تحليل علمي مبسط لكيفية عمل الشبكات العصبية والحواسيب الكمومية وأخلاقيات المستقبل.',
    searchQuery: 'وثائقي الذكاء الاصطناعي ومستقبل التكنولوجيا بالعربي',
  },
  {
    id: 'doc-dna-creation',
    title: 'شفرة الحمض النووي (DNA): لغة الحياة الدقيقة في كل خلية',
    titleFr: 'Le Code ADN — Miracle de la Vie',
    category: 'science_space',
    duration: '43 دقيقة',
    producer: 'علوم الأحياء',
    description: 'تأمل علمي في دقة تخزين المعلومات الوراثية داخل نواة الخلية المجهرية.',
    searchQuery: 'وثائقي الحمض النووي DNA والإعجاز في الخلية بالعربية',
  },
  {
    id: 'doc-amazon-rainforest',
    title: 'غابات الأمازون: رئة الكوكب وعجائب التنوع الحيوي',
    titleFr: 'L’Amazonie — Poumon de la Planète',
    category: 'nature_earth',
    duration: '50 دقيقة',
    producer: 'كوكبنا الأخضر',
    description: 'جولة مصورة في أطول أنهار العالم وأغنى الغابات الاستوائية بالحياة الفطرية.',
    searchQuery: 'وثائقي غابات الأمازون والطبيعة البرية عربي HD',
  },
  {
    id: 'doc-bees-kingdom',
    title: 'مملكة النحل المدهشة — دقة الهندسة السداسية وإنتاج العسل',
    titleFr: 'Le Royaume des Abeilles',
    category: 'nature_earth',
    duration: '40 دقيقة',
    producer: 'عجائب المخلوقات',
    description: 'كيف تبني النحلة أقراص الشمع بزاوية رياضية دقيقة وتتواصل برقصات الاستكشاف.',
    searchQuery: 'فيلم وثائقي عالم النحل وإعجاز العسل بالعربية',
  },
  {
    id: 'doc-birds-migration',
    title: 'هجرة الطيور العابرة للقارات — ملاحة طبيعية بلا بوصلة بشرية',
    titleFr: 'La Migration des Oiseaux',
    category: 'nature_earth',
    duration: '44 دقيقة',
    producer: 'الطبيعة والحياة',
    description: 'أسرار أسراب الطيور التي تقطع آلاف الكيلومترات فوق البحار والصحاري بدقة متناهية.',
    searchQuery: 'وثائقي هجرة الطيور عبر القارات عربي',
  },
  {
    id: 'doc-volcanoes-earth',
    title: 'أسرار باطن الأرض والبراكين والصفائح التكتونية',
    titleFr: 'Volcans & Tectonique des Plaques',
    category: 'nature_earth',
    duration: '45 دقيقة',
    producer: 'جيولوجيا الأرض',
    description: 'كيف تتشكل الجبال والأوتاد الأرضية وتثور البراكين من أعماق وشاح الكوكب.',
    searchQuery: 'فيلم وثائقي البراكين وتكوين الأرض والجبال عربي',
  },
  {
    id: 'doc-ibn-battuta-journey',
    title: 'رحلة ابن بطوطة: ٢٩ عاماً عبر ثلاث قارات',
    titleFr: 'Le Voyage d’Ibn Battuta',
    category: 'civilizations',
    duration: '55 دقيقة',
    producer: 'تاريخ الرحالة المسلمين',
    description: 'توثيق مسار أعظم رحالة في العصور الوسطى من طنجة والجزائر إلى الهند والصين.',
    searchQuery: 'فيلم وثائقي رحلة ابن بطوطة حول العالم كامل',
  },
  {
    id: 'doc-alhambra-palace',
    title: 'قصر الحمراء في غرناطة — هندسة الضوء والماء والنقش العربي',
    titleFr: 'L’Alhambra de Grenade',
    category: 'civilizations',
    duration: '47 دقيقة',
    producer: 'روائع العمارة الإسلامية',
    description: 'قراءة فنية وهندسية في أروقة قصر الحمراء والنقوش الجصية والمقرنصات البديعة.',
    searchQuery: 'فيلم وثائقي قصر الحمراء في غرناطة الأندلس',
  },
  {
    id: 'doc-arabic-calligraphy',
    title: 'قصة الخط العربي: من المصحف الكوفي إلى اللوحات العالمية',
    titleFr: 'L’Art de la Calligraphie Arabe',
    category: 'civilizations',
    duration: '41 دقيقة',
    producer: 'فنون الحضارة',
    description: 'جماليات خط الثلث والنسخ والخط المغربي الأصيل وكيف تطورت عبر القرون.',
    searchQuery: 'وثائقي تاريخ الخط العربي وجمالياته',
  },
  {
    id: 'doc-constantine-bridges',
    title: 'قسنطينة مدينة الجسور المعلقة — تاريخ سيرتا والعلماء',
    titleFr: 'Constantine — La Ville des Ponts Suspendus',
    category: 'algeria_maghreb',
    duration: '46 دقيقة',
    producer: 'مدن الجزائر الخالدة',
    description: 'استكشاف جسور قسنطينة الشاهقة ومدارسها العريقة ومسجد الأمير عبد القادر.',
    searchQuery: 'وثائقي مدينة قسنطينة الجزائر والجسور المعلقة',
  },
  {
    id: 'doc-samarkand-bukhara',
    title: 'سمرقند وبخارى: جوهرة آسيا الوسطى ومدارس الحديث والعلوم',
    titleFr: 'Samarcande et Boukhara — Perles de l’Asie',
    category: 'civilizations',
    duration: '50 دقيقة',
    producer: 'عواصم العلم',
    description: 'جولة في قباب سمرقند الزرقاء ومراصد أولغ بك ومواطن الإمام البخاري.',
    searchQuery: 'وثائقي سمرقند وبخارى ومدارس العلم الإسلامية',
  },
];

const FAVORITES_KEY = 'maalem_documentaries_favs_v1';
const WATCHED_KEY = 'maalem_documentaries_watched_v1';

export const DocumentaryFilmsView: React.FC<{ language: Language }> = ({ language }) => {
  const [category, setCategory] = useState<DocumentaryCategory>('all');
  const [search, setSearch] = useState('');
  const [selectedDocId, setSelectedDocId] = useState<string>(CURATED_DOCUMENTARIES[0].id);
  const [customSyncTick, setCustomSyncTick] = useState(0);

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(FAVORITES_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [watched, setWatched] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(WATCHED_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const onSync = () => setCustomSyncTick((t) => t + 1);
    window.addEventListener(ONLINE_CONTENT_SYNC_EVENT, onSync);
    window.addEventListener('storage', onSync);
    return () => {
      window.removeEventListener(ONLINE_CONTENT_SYNC_EVENT, onSync);
      window.removeEventListener('storage', onSync);
    };
  }, []);

  const allDocumentaries = useMemo<DocumentaryItem[]>(() => {
    void customSyncTick;
    const customLinks = getOnlineLinksByCategory('documentaries_links');
    const converted: DocumentaryItem[] = customLinks.map((lnk) => ({
      id: `custom-doc-${lnk.id}`,
      title: lnk.title,
      titleFr: lnk.title,
      category: 'civilizations',
      duration: 'رابط مضاف',
      producer: 'إضافة الإدارة والمطور',
      description: lnk.description || 'فيلم وثائقي مضاف مباشرة من لوحة التحكم.',
      searchQuery: lnk.title,
      directEmbedUrl: lnk.url,
    }));
    return [...converted, ...CURATED_DOCUMENTARIES];
  }, [customSyncTick]);

  const filteredDocs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allDocumentaries.filter((doc) => {
      if (category !== 'all' && doc.category !== category) return false;
      if (!q) return true;
      return (
        doc.title.toLowerCase().includes(q) ||
        doc.description.toLowerCase().includes(q) ||
        doc.producer.toLowerCase().includes(q)
      );
    });
  }, [allDocumentaries, category, search]);

  const activeDoc = useMemo(
    () =>
      filteredDocs.find((d) => d.id === selectedDocId) ||
      allDocumentaries.find((d) => d.id === selectedDocId) ||
      filteredDocs[0] ||
      allDocumentaries[0],
    [filteredDocs, allDocumentaries, selectedDocId]
  );

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const toggleWatched = (id: string) => {
    setWatched((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(WATCHED_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const categoryTabs: Array<{
    id: DocumentaryCategory;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'all', label: `الكل (${formatDigits(allDocumentaries.length)})`, icon: Film },
    { id: 'algeria_maghreb', label: 'الجزائر والمغرب العربي', icon: Compass },
    { id: 'islamic_history', label: 'التاريخ الإسلامي والأقصى', icon: History },
    { id: 'science_space', label: 'العلوم والفضاء والطب', icon: Microscope },
    { id: 'nature_earth', label: 'الطبيعة والمحيطات', icon: Trees },
    { id: 'civilizations', label: 'الحضارات والتراث', icon: Globe },
  ];

  const embedUrlForActive = useMemo(() => {
    if (!activeDoc) return '';
    return activeDoc.directEmbedUrl || '';
  }, [activeDoc]);

  return (
    <div className="space-y-5 w-full max-w-full min-w-0 overflow-x-clip">
      {/* Header Hero */}
      <section
        className="rounded-3xl p-5 sm:p-6 text-white relative overflow-hidden shadow-lg"
        style={{
          background: 'linear-gradient(135deg, #0F172A 0%, #1E3A8A 55%, #065F46 100%)',
          border: '1.5px solid rgba(251, 191, 36, 0.45)',
        }}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-300">
              <Sparkles className="w-4 h-4" />
              <span>{language === 'ar' ? 'الموسوعة الوثائقية المرئية عالية الدقة' : 'HD Documentaries Library'}</span>
            </div>
            <h1 className="font-arabic-serif text-xl sm:text-2xl font-extrabold">
              {language === 'ar'
                ? 'الأفلام الوثائقية والتاريخية والعلمية'
                : language === 'fr'
                  ? 'Films Documentaires & Science'
                  : 'Documentary Films & History'}
            </h1>
            <p className="text-xs sm:text-sm text-sky-100/90 leading-relaxed">
              {language === 'ar'
                ? 'شاهد أفلاماً وثائقية مختارة عن تاريخ الجزائر، الأندلس والقدس، الفضاء، والطبيعة مباشرة بتشغيل نقي مشابه ليوتيوب مع دعم وضع الاستماع في السكون.'
                : 'Watch curated Arabic historical, Algerian, science, and nature documentaries cleanly in-app.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="rounded-2xl bg-white/10 border border-white/20 px-3.5 py-2 text-center">
              <div className="text-[10px] text-sky-200">أفلام متوفرة</div>
              <div className="font-extrabold text-amber-300 tabular-nums">{formatDigits(allDocumentaries.length)}</div>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/20 px-3.5 py-2 text-center">
              <div className="text-[10px] text-sky-200">تمت مشاهدتها</div>
              <div className="font-extrabold text-emerald-300 tabular-nums">{formatDigits(watched.length)}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Active Documentary Video Stage */}
      {activeDoc && (
        <section
          className="rounded-3xl overflow-hidden border"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <YouTubeEmbedPlayer
            embedUrl={embedUrlForActive}
            title={activeDoc.title}
            searchFallbackQuery={activeDoc.searchQuery}
            autoplay={false}
          />
          <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
                <Flame className="w-3.5 h-3.5 text-amber-500" />
                <span>{activeDoc.producer}</span>
                <span>•</span>
                <span>{activeDoc.duration}</span>
              </div>
              <h2 className="font-arabic-serif text-base sm:text-lg font-extrabold" style={{ color: 'var(--text-primary)' }}>
                {language === 'fr' ? activeDoc.titleFr : activeDoc.title}
              </h2>
              <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {activeDoc.description}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => toggleFavorite(activeDoc.id)}
                className="min-h-[42px] px-3.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                style={{
                  backgroundColor: favorites.includes(activeDoc.id) ? 'var(--gold-soft)' : 'var(--bg-surface-alt)',
                  borderColor: favorites.includes(activeDoc.id) ? 'var(--accent-gold)' : 'var(--border-subtle)',
                  color: favorites.includes(activeDoc.id) ? 'var(--accent-gold)' : 'var(--text-primary)',
                }}
              >
                <Bookmark className="w-4 h-4" />
                <span>{favorites.includes(activeDoc.id) ? 'محفوظ بالمفضلة' : 'حفظ للمفضلة'}</span>
              </button>
              <button
                type="button"
                onClick={() => toggleWatched(activeDoc.id)}
                className="min-h-[42px] px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer text-white"
                style={{
                  backgroundColor: watched.includes(activeDoc.id) ? '#059669' : 'var(--accent-primary)',
                }}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{watched.includes(activeDoc.id) ? 'تمت المشاهدة ✓' : 'تحديد كمشاهَد'}</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Search & Category Strip */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-4 relative">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث عن فيلم وثائقي (مثل: الجزائر، الأندلس، الفضاء)..."
            className="w-full min-h-[44px] ps-10 pe-4 py-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm"
          />
        </div>
        <div className="md:col-span-8 flex flex-wrap gap-2">
          {categoryTabs.map((tab) => {
            const Icon = tab.icon;
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer transition ${
                  active
                    ? 'bg-[var(--accent-primary)] text-white border-[var(--accent-primary)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Documentary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filteredDocs.map((doc) => {
          const isSelected = activeDoc?.id === doc.id;
          const isFav = favorites.includes(doc.id);
          const isDone = watched.includes(doc.id);
          return (
            <button
              key={doc.id}
              type="button"
              onClick={() => setSelectedDocId(doc.id)}
              className="text-start rounded-2xl border p-4 flex flex-col justify-between gap-3 transition cursor-pointer"
              style={{
                backgroundColor: isSelected ? 'var(--accent-soft)' : 'var(--bg-surface)',
                borderColor: isSelected ? 'var(--accent-primary)' : 'var(--border-subtle)',
              }}
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                  <span style={{ color: 'var(--accent-primary)' }}>{doc.producer}</span>
                  <div className="flex items-center gap-1.5">
                    {isFav && <Bookmark className="w-3.5 h-3.5 text-amber-500" />}
                    {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                    <span style={{ color: 'var(--text-muted)' }}>{doc.duration}</span>
                  </div>
                </div>
                <h3 className="font-bold text-sm leading-snug" style={{ color: 'var(--text-primary)' }}>
                  {language === 'fr' ? doc.titleFr : doc.title}
                </h3>
                <p className="text-xs line-clamp-2 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {doc.description}
                </p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] text-xs font-bold text-[var(--accent-primary)]">
                <span className="inline-flex items-center gap-1.5">
                  <Play className="w-3.5 h-3.5" />
                  <span>{isSelected ? 'قيد العرض الآن' : 'مشاهدة الفيلم الوثائقي'}</span>
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
