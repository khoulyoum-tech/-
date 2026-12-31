import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  Clock,
  HelpCircle,
  Layers,
  Minus,
  PhoneCall,
  Plus,
  RefreshCw,
  RotateCcw,
  Scale,
  Settings,
  Share2,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
  Vibrate,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';
import { GOLD_LADDER_QUESTIONS } from '../data/competitionsBank';
import {
  playCardFlip,
  playGoldBarLock,
  playScaleTick,
  playStudioApplause,
  playWrongGong,
  startStudioAmbience,
  stopStudioAmbience,
} from '../utils/gameAudioEngine';

type SpecialtyId = 'science' | 'history' | 'sports' | 'arts';

interface WaznkQuestion {
  topic: SpecialtyId | 'general';
  topicLabel: string;
  question: string;
  options: [string, string, string];
  correctIndex: 0 | 1 | 2;
  hint: string;
}

interface QualifyingTFQuestion {
  statement: string;
  isTrue: boolean;
  topic: SpecialtyId | 'general';
}

interface WaznkHighScore {
  id: string;
  kg: number;
  targetKg: number;
  specialty: string;
  mode: string;
  date: string;
}

const SPECIALTIES: { id: SpecialtyId; labelAr: string; labelFr: string }[] = [
  { id: 'science', labelAr: 'علوم', labelFr: 'Sciences' },
  { id: 'history', labelAr: 'تاريخ', labelFr: 'Histoire' },
  { id: 'sports', labelAr: 'رياضة', labelFr: 'Sport' },
  { id: 'arts', labelAr: 'أدب و فنون', labelFr: 'Littérature & Arts' },
];

const QUALIFYING_TF_BANK: QualifyingTFQuestion[] = [
  { statement: 'أُطلق اسم البلد الأمين على مكة المكرمة في القرآن الكريم', isTrue: true, topic: 'history' },
  { statement: 'الذهب عنصر كيميائي رمزه في الجدول الدوري هو Au', isTrue: true, topic: 'science' },
  { statement: 'تقع صحراء أتاكاما الأكثر جفافاً في قارة إفريقيا', isTrue: false, topic: 'history' },
  { statement: 'أسس الخوارزمي علم الجبر في بيت الحكمة ببغداد', isTrue: true, topic: 'science' },
  { statement: 'يتكون فريق كرة القدم داخل الملعب من ١٢ لاعباً لكل فريق', isTrue: false, topic: 'sports' },
  { statement: 'ألف الشاعر أحمد شوقي مسرحية مصرع كليوباترا الشعرية', isTrue: true, topic: 'arts' },
  { statement: 'أكبر كوكب في المجموعة الشمسية هو كوكب المشتري', isTrue: true, topic: 'science' },
  { statement: 'عاصمة الدولة الأموية كانت مدينة القيروان', isTrue: false, topic: 'history' },
  { statement: 'سُمّي الإمام البخاري بأمير المؤمنين في الحديث النبوي', isTrue: true, topic: 'history' },
  { statement: 'يدور القمر حول الأرض مرة واحدة كل ٣٦٥ يوماً تقريباً', isTrue: false, topic: 'science' },
  { statement: 'الماء النقي يغلي عند ١٠٠ درجة مئوية تحت الضغط الجوي القياسي', isTrue: true, topic: 'science' },
  { statement: 'أطول عظمة في جسم الإنسان هي عظمة الساعد', isTrue: false, topic: 'science' },
  { statement: 'اكتشف البنسلين عالم الأحياء ألكسندر فليمنغ عام ١٩٢٨', isTrue: true, topic: 'science' },
  { statement: 'تنتج الشمس طاقتها الهائلة عبر الاندماج النووي للهيدروجين', isTrue: true, topic: 'science' },
  { statement: 'عدد أسنان الإنسان البالغ المكتمل ٣٦ سناً', isTrue: false, topic: 'science' },
  { statement: 'حاسة الشم عند الإنسان هي المسؤولة عن تمييز معظم النكهات الدقيقة', isTrue: true, topic: 'science' },
  { statement: 'الأوكسجين يمثّل أكثر من نصف حجم الهواء الجوي', isTrue: false, topic: 'science' },
  { statement: 'يحتوي الدم على كريات حمراء تنقل الأوكسجين بفضل الهيموغلوبين', isTrue: true, topic: 'science' },
  { statement: 'الألماس والغرافيت يتكونان أساساً من عنصر الكربون نفسه', isTrue: true, topic: 'science' },
  { statement: 'بُنيت جامعة القرويين في مدينة فاس على يد فاطمة الفهرية', isTrue: true, topic: 'history' },
  { statement: 'استمر صلح الحديبية لمدة عشرين سنة كاملة حسب بنوده', isTrue: false, topic: 'history' },
  { statement: 'كتب عبد الرحمن بن خلدون «المقدمة» في قلعة بني سلامة بالجزائر', isTrue: true, topic: 'history' },
  { statement: 'تُعد دولة الجزائر أكبر دولة عربية وإفريقية من حيث المساحة', isTrue: true, topic: 'history' },
  { statement: 'وقعت معركة حطين بقيادة صلاح الدين الأيوبي عام ٥٨٣ هـ', isTrue: true, topic: 'history' },
  { statement: 'مدينة سمرقند التاريخية تقع في غرب قارة أوروبا', isTrue: false, topic: 'history' },
  { statement: 'أمر الخليفة عثمان بن عفان بجمع المصاحف وتوحيدها على مصحف إمام', isTrue: true, topic: 'history' },
  { statement: 'أطول نهر في قارة أمريكا الجنوبية هو نهر النيل', isTrue: false, topic: 'history' },
  { statement: 'عُرف الأمير عبد القادر بمقاومته المنظمة ومؤلفاته الفكرية والأدبية', isTrue: true, topic: 'history' },
  { statement: 'انتصر المنتخب الجزائري بكأس أمم إفريقيا عام ٢٠١٩ في مصر', isTrue: true, topic: 'sports' },
  { statement: 'أول دورة أولمبية حديثة أُقيمت في مدينة أثينا عام ١٨٩٦', isTrue: true, topic: 'sports' },
  { statement: 'في رياضة التنس يُحتسب الفوز بالشوط من ثلاث نقاط فقط', isTrue: false, topic: 'sports' },
  { statement: 'فاز منتخب البرازيل بكأس العالم لكرة القدم خمس مرات', isTrue: true, topic: 'sports' },
  { statement: 'تبلغ مسافة سباق الماراثون الأولمبي ٥٠ كيلومتراً بالضبط', isTrue: false, topic: 'sports' },
  { statement: 'الملاكم محمد علي كلاي فاز بالميدالية الذهبية الأولمبية عام ١٩٦٠', isTrue: true, topic: 'sports' },
  { statement: 'تُلعب مباريات كرة الطائرة بستة لاعبين داخل الملعب لكل فريق', isTrue: true, topic: 'sports' },
  { statement: 'أسّس الخليل بن أحمد الفراهيدي علم العَروض ومعجم العين', isTrue: true, topic: 'arts' },
  { statement: 'ألف الجاحظ موسوعة الحيوان وكتاب البيان والتبيين', isTrue: true, topic: 'arts' },
  { statement: 'الشاعر مفدي زكريا هو الذي نظم إلياذة الجزائر التاريخية', isTrue: true, topic: 'arts' },
  { statement: 'الرواية العالمية البؤساء كتبها الأديب العربي توفيق الحكيم', isTrue: false, topic: 'arts' },
  { statement: 'يُعد الخط الكوفي من أقدم أنواع الخطوط العربية الهندسية', isTrue: true, topic: 'arts' },
  { statement: 'نال الأديب نجيب محفوظ جائزة نوبل في الكيمياء', isTrue: false, topic: 'arts' },
  { statement: 'ألف الكاتب الطيب صالح رواية موسم الهجرة إلى الشمال', isTrue: true, topic: 'arts' },
  { statement: 'الموشحات الأندلسية نشأت وازدهرت في بلاد الأندلس', isTrue: true, topic: 'arts' },
  { statement: 'عدد البحور الشعرية التي وضعها الخليل ١٥ بحراً وأضاف الأخفش السادس عشر', isTrue: true, topic: 'arts' },
  { statement: 'البتراء مدينة أثرية وردية منحوتة في الصخر تقع في الأردن', isTrue: true, topic: 'history' },
  { statement: 'الموجات الصوتية تنتقل في الفراغ التام بين الكواكب أسرع من الهواء', isTrue: false, topic: 'science' },
];

const SPECIALIZED_QUESTIONS: WaznkQuestion[] = [
  // --- SCIENCE (14) ---
  {
    topic: 'science',
    topicLabel: 'علوم',
    question: 'ما اسم الغاز الذي يشكّل النسبة الكبرى من الغلاف الجوي للأرض؟',
    options: ['الأكسجين', 'النيتروجين', 'ثاني أكسيد الكربون'],
    correctIndex: 1,
    hint: 'يشكّل نحو ٧٨٪ من هواء الأرض.',
  },
  {
    topic: 'science',
    topicLabel: 'علوم',
    question: 'من هو العالم المسلم مؤسس علم البصريات وصاحب كتاب المناظر؟',
    options: ['ابن الهيثم', 'ابن سينا', 'الرازي'],
    correctIndex: 0,
    hint: 'درس انكسار الضوء والكاميرا المظلمة.',
  },
  {
    topic: 'science',
    topicLabel: 'علوم',
    question: 'كم تبلغ درجة غليان الماء النقي عند مستوى سطح البحر؟',
    options: ['٩٠ درجة مئوية', '١٠٠ درجة مئوية', '١٢٠ درجة مئوية'],
    correctIndex: 1,
    hint: 'الدرجة المرجعية في مقياس سيلسيوس.',
  },
  {
    topic: 'science',
    topicLabel: 'علوم',
    question: 'أي عضو في جسم الإنسان مسؤول عن إفراز هرمون الإنسولين؟',
    options: ['البنكرياس', 'الكبد', 'الطحال'],
    correctIndex: 0,
    hint: 'يقع خلف المعدة وينظم سكر الدم.',
  },
  {
    topic: 'science',
    topicLabel: 'علوم',
    question: 'ما الوحدة الأساسية لقياس شدة التيار الكهربائي في النظام الدولي؟',
    options: ['الفولت', 'الأمبير', 'الأوم'],
    correctIndex: 1,
    hint: 'سُمي تيمناً بالفيزيائي الفرنسي أندريه ماري أمبير.',
  },
  {
    topic: 'science',
    topicLabel: 'علوم',
    question: 'ما الفيتامين الذي يُصنعه جلد الإنسان عند التعرض المعتدل لأشعة الشمس؟',
    options: ['فيتامين أ', 'فيتامين د', 'فيتامين ك'],
    correctIndex: 1,
    hint: 'أساسي لصحة العظام وامتصاص الكالسيوم.',
  },
  {
    topic: 'science',
    topicLabel: 'علوم',
    question: 'كم تبلغ سرعة الضوء في الفراغ تقريباً؟',
    options: ['٣٠٠ ألف كم/ث', '١٥٠ ألف كم/ث', '٣٠ ألف كم/ث'],
    correctIndex: 0,
    hint: 'أقصى سرعة معروفة في الفيزياء.',
  },
  {
    topic: 'science',
    topicLabel: 'علوم',
    question: 'أي كوكب في المجموعة الشمسية يُعرف بالكوكب الأحمر لغناه بأكسيد الحديد؟',
    options: ['الزهرة', 'المريخ', 'زحل'],
    correctIndex: 1,
    hint: 'الكوكب الرابع بعداً عن الشمس.',
  },
  {
    topic: 'science',
    topicLabel: 'علوم',
    question: 'ما العنصر الكيميائي الذي يرمز له بالرمز Fe ويُعد عماد خلايا الدم الحمراء؟',
    options: ['الفلور', 'الحديد', 'النحاس'],
    correctIndex: 1,
    hint: 'من اللاتينية Ferrum.',
  },
  {
    topic: 'science',
    topicLabel: 'علوم',
    question: 'ما أكبر غدة في جسم الإنسان تقوم بتنقية السموم وإنتاج العصارة الصفراوية؟',
    options: ['الكبد', 'الغدة الدرقية', 'الكلية'],
    correctIndex: 0,
    hint: 'تقع في الجزء العلوي الأيمن من البطن.',
  },
  {
    topic: 'science',
    topicLabel: 'علوم',
    question: 'ما الظاهرة الفيزيائية التي تفسر طيران الطائرات عبر اختلاف ضغط الهواء؟',
    options: ['مبدأ باسكال', 'مبدأ برنولي', 'قانون كولوم'],
    correctIndex: 1,
    hint: 'كلما زادت سرعة المائع قلّ ضغطه فوق الجناح.',
  },
  {
    topic: 'science',
    topicLabel: 'علوم',
    question: 'من الطبيب المسلم صاحب موسوعة «القانون في الطب» التي تُدرّس في أوروبا لقرون؟',
    options: ['ابن سينا', 'أبو القاسم الزهراوي', 'جابر بن حيان'],
    correctIndex: 0,
    hint: 'عُرف بالشيخ الرئيس.',
  },
  {
    topic: 'science',
    topicLabel: 'علوم',
    question: 'أي كوكب يشتهر بحلقاته الجليدية العريضة والواضحة بالتلسكوب؟',
    options: ['أورانوس', 'زحل', 'نبتون'],
    correctIndex: 1,
    hint: 'الكوكب السادس بعداً عن الشمس.',
  },
  {
    topic: 'science',
    topicLabel: 'علوم',
    question: 'ما الصيغة الكيميائية لغاز ثاني أكسيد الكربون الضروري لعملية البناء الضوئي؟',
    options: ['CO', 'CO2', 'H2O2'],
    correctIndex: 1,
    hint: 'ذرة كربون واحدة وذرتا أكسجين.',
  },

  // --- HISTORY & GEOGRAPHY (14) ---
  {
    topic: 'history',
    topicLabel: 'تاريخ',
    question: 'تقع البرازيل في قارة؟',
    options: ['آسيا', 'أمريكا الجنوبية', 'إفريقيا'],
    correctIndex: 1,
    hint: 'عاصمتها برازيليا وتجاور الأرجنتين.',
  },
  {
    topic: 'history',
    topicLabel: 'تاريخ',
    question: 'في أي سنة هجرية فُتحت الأندلس بقيادة طارق بن زياد؟',
    options: ['٨٥ هـ', '٩٢ هـ', '١٠٥ هـ'],
    correctIndex: 1,
    hint: 'الموافق لعام ٧١١ ميلادي في عهد الوليد بن عبد الملك.',
  },
  {
    topic: 'history',
    topicLabel: 'تاريخ',
    question: 'من القائد الجزائري الذي أسّس الدولة الجزائرية الحديثة وقاوم الاحتلال سنة ١٨٣٢؟',
    options: ['الأمير عبد القادر', 'خير الدين بربروس', 'طارق بن زياد'],
    correctIndex: 0,
    hint: 'مؤلف كتاب المواقف ومبايَع تحت شجرة الدردارة بمعسكر.',
  },
  {
    topic: 'history',
    topicLabel: 'تاريخ',
    question: 'ما الاسم التاريخي القديم لمدينة بجاية الجزائرية في العهد الحمادي؟',
    options: ['الناصرية', 'المحمدية', 'المنصورة'],
    correctIndex: 0,
    hint: 'نسبة إلى الناصر بن علناس الحمادي.',
  },
  {
    topic: 'history',
    topicLabel: 'تاريخ',
    question: 'من القائد المسلم الذي حرر بيت المقدس سنة ٥٨٣ هـ في موقعة حطين؟',
    options: ['نور الدين زنكي', 'صلاح الدين الأيوبي', 'قطز'],
    correctIndex: 1,
    hint: 'مؤسس الدولة الأيوبية.',
  },
  {
    topic: 'history',
    topicLabel: 'تاريخ',
    question: 'من القائد الفاتح الذي بنى مدينة القيروان في إفريقية (تونس) عام ٥٠ هـ؟',
    options: ['عقبة بن نافع', 'حسان بن النعمان', 'موسى بن نصير'],
    correctIndex: 0,
    hint: 'أنشأ جامع القيروان الكبير.',
  },
  {
    topic: 'history',
    topicLabel: 'تاريخ',
    question: 'في أي سنة اندلعت ثورة التحرير الجزائرية المباركة في الفاتح من نوفمبر؟',
    options: ['١٩٤٥ م', '١٩٥٤ م', '١٩٥٨ م'],
    correctIndex: 1,
    hint: 'تكللت بالاستقلال في ٥ جويلية ١٩٦٢.',
  },
  {
    topic: 'history',
    topicLabel: 'تاريخ',
    question: 'من هو الخليفة العباسي الذي ازدهر في عهده بيت الحكمة في بغداد؟',
    options: ['هارون الرشيد والمأمون', 'عمر بن عبد العزيز', 'الناصر لدين الله'],
    correctIndex: 0,
    hint: 'شهدت عصر الترجمة الذهبي للعلوم.',
  },
  {
    topic: 'history',
    topicLabel: 'تاريخ',
    question: 'ما المدينة المغاربية التي سُمّيت عبر التاريخ بـ«لؤلؤة الزيانين» وتقع غرب الجزائر؟',
    options: ['تلمسان', 'عنابة', 'غرداية'],
    correctIndex: 0,
    hint: 'اشتهرت بجامعها الكبير وقصر المشور.',
  },
  {
    topic: 'history',
    topicLabel: 'تاريخ',
    question: 'ما أعلى قمة جبلية في سلسلة جبال الأطلس وفي العالم العربي؟',
    options: ['جبل لالة خديجة', 'جبل توبقال', 'جبل شيليا'],
    correctIndex: 1,
    hint: 'يرتفع لأكثر من ٤١٦٧ متراً في المغرب.',
  },
  {
    topic: 'history',
    topicLabel: 'تاريخ',
    question: 'في أي قارة تقع حضارة الإنكا العريقة وآثار ماتشو بيتشو؟',
    options: ['أمريكا الشمالية', 'أمريكا الجنوبية', 'أوقيانوسيا'],
    correctIndex: 1,
    hint: 'في مرتفعات الأنديز بدولة بيرو.',
  },
  {
    topic: 'history',
    topicLabel: 'تاريخ',
    question: 'من العالم والرائد الذي كتب كتاب «نزهة المشتاق في اختراق الآفاق» ورسم أشهر خريطة عالمية قديمة؟',
    options: ['الشريف الإدريسي', 'ياقوت الحموي', 'المسعودي'],
    correctIndex: 0,
    hint: 'وُلد في سبتة ووضع خريطته الفضية الشهيرة.',
  },
  {
    topic: 'history',
    topicLabel: 'تاريخ',
    question: 'ما الدولة التاريخية التي شيدت المسجد الأموي بدمشق وجعلت دمشق عاصمتها؟',
    options: ['الدولة العباسية', 'الدولة الأموية', 'الدولة الفاطمية'],
    correctIndex: 1,
    hint: 'دامت نحو ٩٠ عاماً بين ٤١ هـ و١٣٢ هـ.',
  },
  {
    topic: 'history',
    topicLabel: 'تاريخ',
    question: 'كم يبلغ عدد الدول العربية الأعضاء في جامعة الدول العربية؟',
    options: ['١٨ دولة', '٢٢ دولة', '٢٦ دولة'],
    correctIndex: 1,
    hint: 'تمتد بين قارتي آسيا وإفريقيا.',
  },

  // --- SPORTS (14) ---
  {
    topic: 'sports',
    topicLabel: 'رياضة',
    question: 'في أي عام تُوّج المنتخب الجزائري لكرة القدم بكأس أمم إفريقيا للمرة الثانية في القاهرة؟',
    options: ['٢٠١٥', '٢٠١٩', '٢٠٢١'],
    correctIndex: 1,
    hint: 'بهدف بغداد بونجاح في النهائي أمام السنغال.',
  },
  {
    topic: 'sports',
    topicLabel: 'رياضة',
    question: 'كم يبلغ عدد المربعات في رقعة الشطرنج القياسية؟',
    options: ['٤٨ مربعاً', '٦٤ مربعاً', '٧٢ مربعاً'],
    correctIndex: 1,
    hint: 'شبكة متساوية الأضلاع ٨ × ٨.',
  },
  {
    topic: 'sports',
    topicLabel: 'رياضة',
    question: 'أي دولة فازت بأول بطولة لكأس العالم لكرة القدم عام ١٩٣٠؟',
    options: ['البرازيل', 'الأوروغواي', 'إيطاليا'],
    correctIndex: 1,
    hint: 'استضافت البطولة الأولى وفازت فيها.',
  },
  {
    topic: 'sports',
    topicLabel: 'رياضة',
    question: 'كم لاعباً يشارك داخل أرضية الميدان لكل فريق في كرة السلة؟',
    options: ['٥ لاعبين', '٦ لاعبين', '٧ لاعبين'],
    correctIndex: 0,
    hint: 'نصف عدد لاعبي فريق كرة اليد تقريباً.',
  },
  {
    topic: 'sports',
    topicLabel: 'رياضة',
    question: 'أي نادٍ أوروبي يحمل الرقم القياسي في عدد مرات التتويج بدوري أبطال أوروبا؟',
    options: ['ميلان', 'ريال مدريد', 'بايرن ميونخ'],
    correctIndex: 1,
    hint: 'النادي الملكي الإسباني.',
  },
  {
    topic: 'sports',
    topicLabel: 'رياضة',
    question: 'في أي عام استضافت دولة قطر أول كأس عالم لكرة القدم في المنطقة العربية؟',
    options: ['٢٠١٨', '٢٠٢٢', '٢٠٢٦'],
    correctIndex: 1,
    hint: 'حيث وصل المنتخب المغربي أيضاً إلى نصف النهائي.',
  },
  {
    topic: 'sports',
    topicLabel: 'رياضة',
    question: 'كم يبلغ عدد حلقات الشعار الأولمبي العالمي المتداخلة؟',
    options: ['٤ حلقات', '٥ حلقات', '٦ حلقات'],
    correctIndex: 1,
    hint: 'تمثل القارات الخمس المأهولة بالرياضيين.',
  },
  {
    topic: 'sports',
    topicLabel: 'رياضة',
    question: 'من العداء الجزائري البطل الأولمبي المتوّج بذهبية ١٥٠٠ متر في أولمبياد لندن ٢٠١٢؟',
    options: ['نور الدين مرسلي', 'توفيق مخلوفي', 'حسيبة بولمرقة'],
    correctIndex: 1,
    hint: 'أضاف بعدها فضيتي ١٥٠٠ م و٨٠٠ م في ريو ٢٠١٦.',
  },
  {
    topic: 'sports',
    topicLabel: 'رياضة',
    question: 'ما هي الدولة التي تُوّجت بلقب كأس العالم لكرة القدم عام ٢٠٢٢؟',
    options: ['فرنسا', 'الأرجنتين', 'البرازيل'],
    correctIndex: 1,
    hint: 'بقيادة ليونيل ميسي بعد ركلات الترجيح.',
  },
  {
    topic: 'sports',
    topicLabel: 'رياضة',
    question: 'في كرة اليد، كم يبلغ عدد اللاعبين الأساسيين في الملعب لكل فريق (مع الحارس)؟',
    options: ['٧ لاعبين', '٨ لاعبين', '٥ لاعبين'],
    correctIndex: 0,
    hint: 'حارس مرمى و٦ لاعبين ميدانيين.',
  },
  {
    topic: 'sports',
    topicLabel: 'رياضة',
    question: 'ما اللاعب العربي الذي فاز بدوري أبطال أوروبا مع ليفربول ومع مانشستر سيتي على التوالي؟',
    options: ['محمد صلاح ورياض محرز', 'حكيم زياش فقط', 'أشرف حكيمي فقط'],
    correctIndex: 0,
    hint: 'صلاح عام ٢٠١٩ ومحرز في ثلاثية ٢٠٢٣.',
  },
  {
    topic: 'sports',
    topicLabel: 'رياضة',
    question: 'كم دقيقة مدة الشوط الواحد في مباراة كرة القدم الرسمية؟',
    options: ['٤٠ دقيقة', '٤٥ دقيقة', '٥٠ دقيقة'],
    correctIndex: 1,
    hint: 'الإجمالي ٩٠ دقيقة للشوطين قبل الوقت بدل الضائع.',
  },
  {
    topic: 'sports',
    topicLabel: 'رياضة',
    question: 'في رياضة الجودو والمصارعة، ما اللون الأعلى التقليدي للحزام قبل الدرجات المتقدمة؟',
    options: ['الأحمر', 'الأسود', 'البني'],
    correctIndex: 1,
    hint: 'يدل على الإتقان الأساسي والفنون المتقدمة.',
  },
  {
    topic: 'sports',
    topicLabel: 'رياضة',
    question: 'أين تقام بطولة التنس الكبرى الوحيدة على الملاعب العشبية الخضراء؟',
    options: ['رولان غاروس', 'ويمبلدون', 'أمريكا المفتوحة'],
    correctIndex: 1,
    hint: 'تُقام سنوياً في لندن بالمملكة المتحدة.',
  },

  // --- ARTS & LITERATURE (14) ---
  {
    topic: 'arts',
    topicLabel: 'أدب و فنون',
    question: 'من مؤلف كتاب «الأيام» الذي يُعد من أشهر السير الذاتية في الأدب العربي؟',
    options: ['طه حسين', 'عباس محمود العقاد', 'توفيق الحكيم'],
    correctIndex: 0,
    hint: 'لُقّب بعميد الأدب العربي.',
  },
  {
    topic: 'arts',
    topicLabel: 'أدب و فنون',
    question: 'من شاعر الثورة الجزائرية ومؤلف نشيد «قسماً» الوطني؟',
    options: ['مفدي زكريا', 'محمد العيد آل خليفة', 'نزار قباني'],
    correctIndex: 0,
    hint: 'كتبه داخل سجن بربروس سنة ١٩٥٥.',
  },
  {
    topic: 'arts',
    topicLabel: 'أدب و فنون',
    question: 'كم عدد أبيات المعلقة الشهيرة لامرئ القيس تقريباً؟',
    options: ['٢٥ بيتاً', '٨١ بيتاً', '١٥٠ بيتاً'],
    correctIndex: 1,
    hint: 'تتجاوز الثمانين بيتاً ومطلعها «قفا نبك».',
  },
  {
    topic: 'arts',
    topicLabel: 'أدب و فنون',
    question: 'من مؤلف كتاب «كليلة ودمنة» المترجم إلى العربية في العصر العباسي؟',
    options: ['ابن المقفع', 'الجاحظ', 'أبو حيان التوحيدي'],
    correctIndex: 0,
    hint: 'اشتهر ببلاغته في الأدب الصغير والأدب الكبير.',
  },
  {
    topic: 'arts',
    topicLabel: 'أدب و فنون',
    question: 'ما اسم الديوان الشعري الأول والمشهور الذي جمعه المفضل الضبي في العصر العباسي؟',
    options: ['المفضليات', 'الحماسة', 'الأغاني'],
    correctIndex: 0,
    hint: 'أُهدي لتربية المهدي العباسي.',
  },
  {
    topic: 'arts',
    topicLabel: 'أدب و فنون',
    question: 'من الشاعر الأندلسي صاحب القصيدة النونية الشهيرة «أضحى التنائي بديلاً من تدانينا»؟',
    options: ['ابن زيدون', 'لسان الدين بن الخطيب', 'ابن خفاجة'],
    correctIndex: 0,
    hint: 'من أشهر شعراء قرطبة في عصر ملوك الطوائف.',
  },
  {
    topic: 'arts',
    topicLabel: 'أدب و فنون',
    question: 'من الأديب العالمي صاحب المسرحيات الخالدة «هاملت» و«تاجر البندقية»؟',
    options: ['تشارلز ديكنز', 'وليم شكسبير', 'فيكتور هوجو'],
    correctIndex: 1,
    hint: 'أشهر أدباء اللغة الإنجليزية.',
  },
  {
    topic: 'arts',
    topicLabel: 'أدب و فنون',
    question: 'ما هو أسلوب الخط العربي الذي اشتُهر بكتابات المصاحف وزخارفه الرفيعة الواضحة؟',
    options: ['خط النسخ', 'الخط الديواني', 'خط الرقعة'],
    correctIndex: 0,
    hint: 'سُمي كذلك لكثرة استخدامه في نسخ الكتب والمصاحف.',
  },
  {
    topic: 'arts',
    topicLabel: 'أدب و فنون',
    question: 'من مؤسس مدرسة الفن الأندلسي والمقامات الموسيقية في قرطبة ومخترع الوتر الخامس للعود؟',
    options: ['زرياب', 'إسحاق الموصلي', 'الفارابي'],
    correctIndex: 0,
    hint: 'اسمه الحقيقي أبو الحسن علي بن نافع.',
  },
  {
    topic: 'arts',
    topicLabel: 'أدب و فنون',
    question: 'من الشاعر الجاهلي الحكيم صاحب المعلقة التي تبدأ بـ«أَمِنْ أُمِّ أَوْفَى دِمْنَةٌ لَمْ تَكَلَّمِ»؟',
    options: ['زهير بن أبي سلمى', 'عنترة بن شداد', 'طرفة بن العبد'],
    correctIndex: 0,
    hint: 'دعا فيها للسلام وإنهاء حرب داحس والغبراء.',
  },
  {
    topic: 'arts',
    topicLabel: 'أدب و فنون',
    question: 'ما الاسم العربي لعلم نقد الشعر وأوزانه وتفعيلاته الذي أسّسه الفراهيدي؟',
    options: ['علم البديع', 'علم العَروض', 'علم الصرف'],
    correctIndex: 1,
    hint: 'يُعرف أيضاً بموسيقى الشعر.',
  },
  {
    topic: 'arts',
    topicLabel: 'أدب و فنون',
    question: 'من الخطاط والرسام الجزائري العالمي رائد المدرسة المصغراتية والمنمنمات الإسلامية؟',
    options: ['محمد راسم', 'نصر الدين دينيه', 'باية محي الدين'],
    correctIndex: 0,
    hint: 'أسس مدرسة المنمنمات الجزائرية بالقصبة.',
  },
  {
    topic: 'arts',
    topicLabel: 'أدب و فنون',
    question: 'من مؤلف كتاب «طوق الحمامة في الألفة والألاف» في الأندلس؟',
    options: ['ابن حزم الأندلسي', 'ابن طفيل', 'ابن رشد'],
    correctIndex: 0,
    hint: 'فقيه وأديب وفيلسوف أندلسي شهير.',
  },
  {
    topic: 'arts',
    topicLabel: 'أدب و فنون',
    question: 'أي رواية عربية تُرجمت لعشرات اللغات وتُعد باكورة الروايات العربية الحديثة لعام ١٩١٣؟',
    options: ['زينب لمحمد حسين هيكل', 'الحرام ليوسف إدريس', 'قنديل أم هاشم'],
    correctIndex: 0,
    hint: 'مناظر وأخلاق ريفية بقلم مصري أصيل.',
  },
];

const LADDER_RATIO_CURVE_18: number[] = [
  0.005, 0.01, 0.018, 0.028, 0.04, 0.06, 0.085, 0.115, 0.15,
  0.2, 0.26, 0.34, 0.43, 0.54, 0.66, 0.78, 0.9, 1.0,
];

const LADDER_RATIO_CURVE_25: number[] = [
  0.003, 0.006, 0.01, 0.016, 0.023, 0.032, 0.044, 0.06, 0.08, 0.105,
  0.135, 0.17, 0.21, 0.26, 0.32, 0.38, 0.45, 0.52, 0.6, 0.68,
  0.76, 0.84, 0.91, 0.96, 1.0,
];

const QUICK_WEIGHT_PRESETS = [50, 60, 65, 70, 75, 80, 90, 100, 120];
const HIGH_SCORES_KEY = 'maalem_waznk_dhahab_scores_v2';

export const WaznkDhahabGame: React.FC<{ language: Language }> = ({ language }) => {
  const isFr = language === 'fr';
  const [phase, setPhase] = useState<'setup' | 'qualifying' | 'qualifying_failed' | 'ladder' | 'summary'>('setup');
  const [playMode, setPlayMode] = useState<'solo' | 'duel'>('solo');
  const [ladderLengthMode, setLadderLengthMode] = useState<'classic18' | 'marathon25'>('marathon25');
  const [playerTurn, setPlayerTurn] = useState<1 | 2>(1);
  const [duelScores, setDuelScores] = useState<[number, number]>([0, 0]);
  const [selectedSpecialties, setSelectedSpecialties] = useState<SpecialtyId[]>(['science', 'history', 'arts']);
  const [userWeightKg, setUserWeightKg] = useState<number>(70);
  const [weightDraftStr, setWeightDraftStr] = useState<string>('70');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [studioAmbienceOn, setStudioAmbienceOn] = useState(true);
  const [vibrateEnabled, setVibrateEnabled] = useState(true);
  const [timerEnabled, setTimerEnabled] = useState(true);
  const [ladderSecondsLimit, setLadderSecondsLimit] = useState<number>(30);

  const [setupModal, setSetupModal] = useState<'none' | 'about' | 'rules' | 'review' | 'scores' | 'settings'>('none');
  const [shareToast, setShareToast] = useState<string | null>(null);

  // Qualifying Phase
  const [tfIndex, setTfIndex] = useState(0);
  const [tfResults, setTfResults] = useState<(boolean | null)[]>([null, null, null, null, null]);
  const [tfTimer, setTfTimer] = useState(20);
  const [tfRoundSeed, setTfRoundSeed] = useState(0);
  const [tfFeedback, setTfFeedback] = useState<{ choice: boolean | null; isRight: boolean } | null>(null);

  // Ladder & Collectible Cards State
  const [tierIdx, setTierIdx] = useState(0);
  const [ladderTimer, setLadderTimer] = useState(30);
  const [ladderStatus, setLadderStatus] = useState<'playing' | 'won' | 'lost' | 'withdrawn'>('playing');
  const [lockedSafeTier, setLockedSafeTier] = useState<number | null>(null);

  // 6 Collectible Studio Power Cards
  const [used5050, setUsed5050] = useState(false);
  const [usedPoll, setUsedPoll] = useState(false);
  const [usedAdvisor, setUsedAdvisor] = useState(false);
  const [usedSwap, setUsedSwap] = useState(false);
  const [usedDoubleJump, setUsedDoubleJump] = useState(false);
  const [doubleJumpActive, setDoubleJumpActive] = useState(false);
  const [usedTimeFreeze, setUsedTimeFreeze] = useState(false);

  const [swapOffset, setSwapOffset] = useState(0);
  const [hiddenOpt, setHiddenOpt] = useState<number[]>([]);
  const [pollResult, setPollResult] = useState<number[] | null>(null);
  const [advisorBanner, setAdvisorBanner] = useState<{ text: string; confidence: number } | null>(null);
  const [ladderReveal, setLadderReveal] = useState<{ chosenIdx: number | null; isRight: boolean } | null>(null);

  const [highScores, setHighScores] = useState<WaznkHighScore[]>(() => {
    try {
      const raw = localStorage.getItem(HIGH_SCORES_KEY);
      return raw ? (JSON.parse(raw) as WaznkHighScore[]) : [];
    } catch {
      return [];
    }
  });

  const advanceTimerRef = useRef<number | null>(null);

  // Manage Studio Real Ambience lifecycle
  useEffect(() => {
    if (soundEnabled && studioAmbienceOn && (phase === 'qualifying' || phase === 'ladder')) {
      startStudioAmbience();
    } else {
      stopStudioAmbience();
    }
    return () => stopStudioAmbience();
  }, [soundEnabled, studioAmbienceOn, phase]);

  const commitWeightValue = (rawVal: string | number) => {
    const str = String(rawVal).replace(/[^\d]/g, '');
    if (!str) {
      setWeightDraftStr(String(userWeightKg));
      return userWeightKg;
    }
    const parsed = parseInt(str, 10);
    const clamped = Number.isFinite(parsed) && parsed > 0 ? Math.max(20, Math.min(250, parsed)) : userWeightKg;
    setUserWeightKg(clamped);
    setWeightDraftStr(String(clamped));
    if (soundEnabled) playScaleTick();
    return clamped;
  };

  const activeCurve = ladderLengthMode === 'marathon25' ? LADDER_RATIO_CURVE_25 : LADDER_RATIO_CURVE_18;

  const scaledRungsKg = useMemo(() => {
    const target = Math.max(20, Math.min(250, Math.round(userWeightKg || 70)));
    const rungs: number[] = [];
    for (let i = 0; i < activeCurve.length; i++) {
      if (i === activeCurve.length - 1) {
        rungs.push(target);
        continue;
      }
      const raw = target * activeCurve[i];
      let val = raw < 1 ? Math.max(0.1, Math.round(raw * 10) / 10) : Math.round(raw);
      const prev = rungs[i - 1] ?? 0;
      if (val <= prev) {
        val = prev < 1 ? Math.round((prev + 0.1) * 10) / 10 : prev + 1;
      }
      if (val >= target) {
        val = Math.max(prev + 0.1, Math.round((target - (activeCurve.length - 1 - i) * 0.4) * 10) / 10);
      }
      rungs.push(val);
    }
    return rungs;
  }, [userWeightKg, activeCurve]);

  const questionPool = useMemo<WaznkQuestion[]>(() => {
    const chosen = SPECIALIZED_QUESTIONS.filter(
      (q) => selectedSpecialties.length === 0 || selectedSpecialties.includes(q.topic as SpecialtyId)
    );
    const others = SPECIALIZED_QUESTIONS.filter((q) => !chosen.includes(q));
    const convertedLadder: WaznkQuestion[] = GOLD_LADDER_QUESTIONS.map((gq) => {
      const wrongs = gq.options
        .map((opt, idx) => ({ opt, idx }))
        .filter((item) => item.idx !== gq.correctIndex)
        .slice(0, 2);
      const trio = [
        { opt: gq.options[gq.correctIndex], isRight: true },
        { opt: wrongs[0].opt, isRight: false },
        { opt: wrongs[1].opt, isRight: false },
      ];
      const rot = gq.tier % 3;
      const ordered = [trio[rot], trio[(rot + 1) % 3], trio[(rot + 2) % 3]];
      const rightIdx = ordered.findIndex((x) => x.isRight) as 0 | 1 | 2;
      return {
        topic: 'general',
        topicLabel: gq.topic,
        question: gq.question,
        options: [ordered[0].opt, ordered[1].opt, ordered[2].opt],
        correctIndex: rightIdx,
        hint: gq.hint,
      };
    });
    return [...chosen, ...convertedLadder, ...others];
  }, [selectedSpecialties]);

  const activeQuestion = questionPool[(tierIdx + swapOffset) % questionPool.length];
  const activeTfQuestion = QUALIFYING_TF_BANK[(tfIndex + tfRoundSeed) % QUALIFYING_TF_BANK.length];

  const triggerFeedback = (kind: 'correct' | 'wrong' | 'card' | 'lock') => {
    if (soundEnabled) {
      if (kind === 'correct') playStudioApplause();
      else if (kind === 'wrong') playWrongGong();
      else if (kind === 'card') playCardFlip();
      else if (kind === 'lock') playGoldBarLock();
    }
    if (vibrateEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(kind === 'wrong' ? [60, 40, 60] : 35);
    }
  };

  const recordHighScore = (kgWon: number) => {
    if (kgWon <= 0) return;
    const specText =
      selectedSpecialties.length > 0
        ? SPECIALTIES.filter((s) => selectedSpecialties.includes(s.id))
            .map((s) => s.labelAr)
            .join(' · ')
        : 'ثقافة عامة';
    const entry: WaznkHighScore = {
      id: `ws-${Date.now()}`,
      kg: kgWon,
      targetKg: userWeightKg,
      specialty: specText,
      mode: playMode === 'duel' ? 'منافسة ثنائية' : 'فردي',
      date: new Date().toLocaleDateString('ar-DZ'),
    };
    setHighScores((prev) => {
      const next = [entry, ...prev].sort((a, b) => b.kg - a.kg).slice(0, 10);
      try {
        localStorage.setItem(HIGH_SCORES_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!timerEnabled) return;
    if (phase === 'qualifying' && tfFeedback === null) {
      const id = window.setInterval(() => {
        setTfTimer((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
      return () => window.clearInterval(id);
    }
    if (phase === 'ladder' && ladderStatus === 'playing' && ladderReveal === null) {
      const id = window.setInterval(() => {
        setLadderTimer((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
      return () => window.clearInterval(id);
    }
  }, [phase, ladderStatus, timerEnabled, tfFeedback, ladderReveal]);

  useEffect(() => {
    if (phase === 'qualifying' && timerEnabled && tfTimer === 0 && tfFeedback === null) {
      handleTfAnswer(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, timerEnabled, tfTimer, tfFeedback]);

  useEffect(() => {
    if (phase === 'ladder' && ladderStatus === 'playing' && timerEnabled && ladderTimer === 0 && ladderReveal === null) {
      triggerFeedback('wrong');
      setLadderReveal({ chosenIdx: null, isRight: false });
      advanceTimerRef.current = window.setTimeout(() => {
        const safeKg = lockedSafeTier !== null ? scaledRungsKg[lockedSafeTier] : 0;
        if (safeKg > 0) recordHighScore(safeKg);
        setLadderReveal(null);
        setLadderStatus('lost');
        setPhase('summary');
      }, 1150);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, ladderStatus, timerEnabled, ladderTimer, ladderReveal]);

  const startNewGame = (skipQualifying = false) => {
    if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
    commitWeightValue(weightDraftStr);
    setSetupModal('none');
    setTierIdx(0);
    setSwapOffset((s) => (s + 7) % Math.max(1, questionPool.length));
    setPlayerTurn(1);
    setDuelScores([0, 0]);
    setLadderStatus('playing');
    setLadderReveal(null);
    setLockedSafeTier(null);
    setUsed5050(false);
    setUsedPoll(false);
    setUsedAdvisor(false);
    setUsedSwap(false);
    setUsedDoubleJump(false);
    setDoubleJumpActive(false);
    setUsedTimeFreeze(false);
    setHiddenOpt([]);
    setPollResult(null);
    setAdvisorBanner(null);
    setTfIndex(0);
    setTfResults([null, null, null, null, null]);
    setTfFeedback(null);
    setTfTimer(20);
    setLadderTimer(ladderSecondsLimit);
    setTfRoundSeed((s) => (s + 3) % QUALIFYING_TF_BANK.length);
    if (soundEnabled) playCardFlip();
    setPhase(skipQualifying ? 'ladder' : 'qualifying');
  };

  const handleTfAnswer = (choice: boolean | null) => {
    if (tfFeedback !== null) return;
    const isRight = choice !== null && choice === activeTfQuestion.isTrue;
    triggerFeedback(isRight ? 'lock' : 'wrong');
    setTfFeedback({ choice, isRight });
    const nextRes = [...tfResults];
    nextRes[tfIndex] = isRight;
    setTfResults(nextRes);

    advanceTimerRef.current = window.setTimeout(() => {
      setTfFeedback(null);
      if (tfIndex >= 4) {
        const score = nextRes.filter(Boolean).length;
        if (score >= 2) {
          setLadderTimer(ladderSecondsLimit);
          setPhase('ladder');
        } else {
          setPhase('qualifying_failed');
        }
      } else {
        setTfIndex((i) => i + 1);
        setTfTimer(20);
      }
    }, 850);
  };

  const handleLadderAnswer = (optIdx: number) => {
    if (ladderStatus !== 'playing' || ladderReveal !== null || hiddenOpt.includes(optIdx)) return;
    const isRight = optIdx === activeQuestion.correctIndex;
    triggerFeedback(isRight ? 'correct' : 'wrong');
    setLadderReveal({ chosenIdx: optIdx, isRight });

    advanceTimerRef.current = window.setTimeout(() => {
      setLadderReveal(null);
      if (isRight) {
        const stepJump = doubleJumpActive ? 2 : 1;
        const nextTier = Math.min(scaledRungsKg.length, tierIdx + stepJump);
        const earnedKg = scaledRungsKg[Math.min(scaledRungsKg.length - 1, nextTier - 1)];
        if (playMode === 'duel') {
          setDuelScores((prev) =>
            playerTurn === 1 ? [prev[0] + earnedKg, prev[1]] : [prev[0], prev[1] + earnedKg]
          );
          setPlayerTurn((t) => (t === 1 ? 2 : 1));
        }

        if (nextTier >= scaledRungsKg.length) {
          setLadderStatus('won');
          setPhase('summary');
          recordHighScore(scaledRungsKg[scaledRungsKg.length - 1]);
        } else {
          setTierIdx(nextTier);
          setDoubleJumpActive(false);
          setLadderTimer(ladderSecondsLimit);
          setHiddenOpt([]);
          setPollResult(null);
          setAdvisorBanner(null);
        }
      } else {
        const safeKg = lockedSafeTier !== null ? scaledRungsKg[lockedSafeTier] : 0;
        if (safeKg > 0) recordHighScore(safeKg);
        setLadderStatus('lost');
        setPhase('summary');
      }
    }, 1150);
  };

  const handleShareScore = async () => {
    const txt = `لعبة وزنك ذهب ببطاقات الاستوديو — اختبر ثقافتك واربح وزنك ذهباً (${formatDigits(userWeightKg)} كغ)!`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'وزنك ذهب', text: txt, url: window.location.href });
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(txt);
        setShareToast('تم نسخ رابط اللعبة بنجاح!');
        window.setTimeout(() => setShareToast(null), 2600);
      }
    } catch {
      // ignore
    }
  };

  const toggleSpecialty = (id: SpecialtyId) => {
    setSelectedSpecialties((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const earnedCurrentKg = tierIdx > 0 ? scaledRungsKg[tierIdx - 1] : 0;
  const bullionCount = Math.min(10, Math.max(0, Math.round((tierIdx / scaledRungsKg.length) * 10)));

  return (
    <div
      dir="rtl"
      className="relative rounded-3xl overflow-hidden border-2 border-amber-400/75 shadow-2xl text-white select-none"
      style={{
        background:
          'radial-gradient(ellipse at 50% 24%, rgba(56, 189, 248, 0.34) 0%, rgba(15, 23, 42, 0.96) 56%, #050814 100%)',
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            'conic-gradient(from 190deg at 50% 8%, rgba(250,204,21,0.18) 0deg, transparent 28deg, rgba(56,189,248,0.22) 60deg, transparent 90deg, rgba(250,204,21,0.16) 130deg, transparent 170deg)',
        }}
      />

      {/* ==================== PHASE 1: SETUP & 3D DIGITAL SCALE ==================== */}
      {phase === 'setup' && (
        <div className="relative z-10 p-5 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="inline-block -rotate-2 rounded-xl border-[3px] border-amber-400 bg-black/75 px-5 py-2.5 shadow-[0_0_24px_rgba(250,204,21,0.45)]">
                <div className="font-arabic-display text-2xl sm:text-4xl font-extrabold text-amber-300 leading-tight tracking-wide">
                  وزنك ذهب
                </div>
              </div>
              <span className="text-xs font-extrabold text-sky-200 hidden sm:inline">
                نسخة البطاقات الاحترافية + أصوات الأستوديو الحقيقية
              </span>
            </div>

            {shareToast && (
              <span className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400 text-xs font-bold text-emerald-200">
                {shareToast}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 rounded-2xl bg-slate-950/80 border border-amber-400/40 backdrop-blur-md p-5 space-y-5">
              {/* Studio Play Mode & Ladder Length Toggle */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPlayMode('solo')}
                  className="min-h-[44px] px-3 py-2 rounded-xl border-2 text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer transition"
                  style={{
                    backgroundColor: playMode === 'solo' ? '#f59e0b' : 'rgba(15,23,42,0.8)',
                    borderColor: playMode === 'solo' ? '#fde68a' : 'rgba(148,163,184,0.35)',
                    color: playMode === 'solo' ? '#0f172a' : '#e2e8f0',
                  }}
                >
                  <Trophy className="w-4 h-4" />
                  <span>تحدي فردي (الوزن الكامل)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPlayMode('duel')}
                  className="min-h-[44px] px-3 py-2 rounded-xl border-2 text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer transition"
                  style={{
                    backgroundColor: playMode === 'duel' ? '#0ea5e9' : 'rgba(15,23,42,0.8)',
                    borderColor: playMode === 'duel' ? '#7dd3fc' : 'rgba(148,163,184,0.35)',
                    color: playMode === 'duel' ? '#04121f' : '#e2e8f0',
                  }}
                >
                  <Users className="w-4 h-4" />
                  <span>منافسة ثنائية في الأستوديو</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLadderLengthMode('marathon25')}
                  className="min-h-[42px] px-3 py-2 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition"
                  style={{
                    backgroundColor: ladderLengthMode === 'marathon25' ? 'rgba(16,185,129,0.22)' : 'rgba(15,23,42,0.72)',
                    borderColor: ladderLengthMode === 'marathon25' ? '#34d399' : 'rgba(148,163,184,0.3)',
                    color: ladderLengthMode === 'marathon25' ? '#6ee7b7' : '#cbd5e1',
                  }}
                >
                  <span>الماراثون الطويل (٢٥ درجة · بنك ١٠١ سؤالاً)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLadderLengthMode('classic18')}
                  className="min-h-[42px] px-3 py-2 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition"
                  style={{
                    backgroundColor: ladderLengthMode === 'classic18' ? 'rgba(245,158,11,0.22)' : 'rgba(15,23,42,0.72)',
                    borderColor: ladderLengthMode === 'classic18' ? '#fbbf24' : 'rgba(148,163,184,0.3)',
                    color: ladderLengthMode === 'classic18' ? '#fde68a' : '#cbd5e1',
                  }}
                >
                  <span>المسار الكلاسيكي (١٨ درجة ذهبية)</span>
                </button>
              </div>

              {/* Specialties */}
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-amber-300 mb-2.5">
                  {isFr ? 'Choisissez votre spécialité :' : '١) اختر مجال اختصاصك الثقافي :'}
                </h3>
                <div className="grid grid-cols-2 gap-2.5">
                  {SPECIALTIES.map((sp) => {
                    const checked = selectedSpecialties.includes(sp.id);
                    return (
                      <button
                        key={sp.id}
                        type="button"
                        onClick={() => toggleSpecialty(sp.id)}
                        className="min-h-[44px] px-3.5 py-2 rounded-xl border flex items-center justify-between gap-2 text-xs sm:text-sm font-bold transition cursor-pointer"
                        style={{
                          backgroundColor: checked ? 'rgba(245, 158, 11, 0.24)' : 'rgba(15, 23, 42, 0.8)',
                          borderColor: checked ? '#fbbf24' : 'rgba(148, 163, 184, 0.35)',
                          color: checked ? '#fde68a' : '#e2e8f0',
                        }}
                      >
                        <span>{isFr ? sp.labelFr : sp.labelAr}</span>
                        <span
                          className="w-5 h-5 rounded border-2 flex items-center justify-center shrink-0"
                          style={{
                            borderColor: checked ? '#fbbf24' : '#94a3b8',
                            backgroundColor: checked ? '#f59e0b' : 'transparent',
                          }}
                        >
                          {checked && <Check className="w-3.5 h-3.5 text-slate-950 stroke-[3]" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Interactive Digital Gold Scale */}
              <div className="rounded-2xl bg-gradient-to-b from-slate-900 to-black border-2 border-amber-400/65 p-4 space-y-3 shadow-inner">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-amber-300 font-extrabold text-sm">
                    <Scale className="w-5 h-5" />
                    <span>{isFr ? 'Balance Digitale (KG) :' : '٢) الميزان الذهبي الرقمي — أدخل رقم وزنك:'}</span>
                  </div>
                  <span className="text-[11px] font-bold text-amber-200/80">٢٠ إلى ٢٥٠ كغ</span>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2" dir="ltr">
                  <button
                    type="button"
                    onClick={() => commitWeightValue(userWeightKg - 5)}
                    className="h-11 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-amber-400/50 text-amber-200 font-extrabold text-xs cursor-pointer"
                  >
                    -5
                  </button>
                  <button
                    type="button"
                    onClick={() => commitWeightValue(userWeightKg - 1)}
                    className="w-11 h-11 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400 text-amber-200 flex items-center justify-center cursor-pointer"
                    aria-label="Decrease weight"
                  >
                    <Minus className="w-4 h-4" />
                  </button>

                  <div className="flex items-center gap-1.5 rounded-xl bg-black border-2 border-amber-400 px-3 py-1 shadow-[0_0_16px_rgba(250,204,21,0.3)]">
                    <input
                      type="text"
                      inputMode="numeric"
                      aria-label="الوزن بالكيلوغرام"
                      value={weightDraftStr}
                      onChange={(e) => {
                        const clean = e.target.value.replace(/[^\d]/g, '').slice(0, 3);
                        setWeightDraftStr(clean);
                        const num = parseInt(clean, 10);
                        if (Number.isFinite(num) && num >= 20 && num <= 250) {
                          setUserWeightKg(num);
                        }
                      }}
                      onBlur={() => commitWeightValue(weightDraftStr)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          commitWeightValue(weightDraftStr);
                        }
                      }}
                      className="w-20 bg-transparent text-amber-300 text-center font-extrabold text-2xl outline-none tabular-nums"
                    />
                    <span className="text-xs font-extrabold text-amber-100">KG</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => commitWeightValue(userWeightKg + 1)}
                    className="w-11 h-11 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400 text-amber-200 flex items-center justify-center cursor-pointer"
                    aria-label="Increase weight"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => commitWeightValue(userWeightKg + 5)}
                    className="h-11 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-amber-400/50 text-amber-200 font-extrabold text-xs cursor-pointer"
                  >
                    +5
                  </button>
                </div>

                <input
                  type="range"
                  min={20}
                  max={250}
                  step={1}
                  value={userWeightKg}
                  onChange={(e) => commitWeightValue(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                />

                <div className="flex flex-wrap justify-center gap-1.5" dir="ltr">
                  {QUICK_WEIGHT_PRESETS.map((kg) => (
                    <button
                      key={kg}
                      type="button"
                      onClick={() => commitWeightValue(kg)}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-extrabold border transition cursor-pointer"
                      style={{
                        backgroundColor: userWeightKg === kg ? '#f59e0b' : 'rgba(255,255,255,0.06)',
                        color: userWeightKg === kg ? '#0f172a' : '#fde68a',
                        borderColor: userWeightKg === kg ? '#fde68a' : 'rgba(255,255,255,0.14)',
                      }}
                    >
                      {kg} KG
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-slate-300">
                  سلم الذهب: {formatDigits(scaledRungsKg[0])} كغ ←{' '}
                  <strong className="text-amber-300">{formatDigits(userWeightKg)} كغ</strong>
                </span>
                <button
                  type="button"
                  onClick={() => startNewGame(true)}
                  className="font-extrabold text-sky-300 hover:underline cursor-pointer"
                >
                  دخول سلّم الذهب والبطاقات مباشرة ←
                </button>
              </div>
            </div>

            {/* Right Control Column */}
            <div className="lg:col-span-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => startNewGame(false)}
                className="min-h-[52px] px-5 py-3 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-slate-950 font-black text-base border-2 border-amber-100 shadow-lg hover:brightness-105 active:scale-[0.99] cursor-pointer"
              >
                {isFr ? 'Commencer le jeu' : 'بداية اللعبة (التصفيات + البطاقات)'}
              </button>

              {(
                [
                  { id: 'rules', label: 'بطاقات الميزات وقوانين اللعب' },
                  { id: 'scores', label: 'سجل الأبطال وأوزان الذهب' },
                  { id: 'review', label: 'بنك مراجعة الأسئلة' },
                  { id: 'settings', label: 'الأصوات الحقيقية والمؤقت' },
                  { id: 'about', label: 'حول استوديو وزنك ذهب' },
                ] as const
              ).map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setSetupModal((m) => (m === btn.id ? 'none' : btn.id))}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-black/80 hover:bg-slate-900 border-2 border-amber-400 text-amber-300 font-bold text-sm transition cursor-pointer"
                >
                  {btn.label}
                </button>
              ))}

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => void handleShareScore()}
                  className="flex-1 min-h-[42px] rounded-xl bg-black/80 border border-white/25 hover:border-amber-300 flex items-center justify-center gap-2 text-xs font-bold text-white cursor-pointer"
                >
                  <Share2 className="w-4 h-4 text-amber-300" />
                  <span>مشاركة اللعبة</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSoundEnabled((v) => !v)}
                  className="w-11 min-h-[42px] rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-bold cursor-pointer"
                  aria-label="Toggle real studio audio"
                >
                  {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {setupModal !== 'none' && (
            <div className="rounded-2xl bg-slate-950/92 border border-amber-400/60 p-4 sm:p-5 space-y-3 text-xs sm:text-sm">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <span className="font-extrabold text-amber-300">
                  {setupModal === 'rules' && 'بطاقات الميزات المتطورة وقوانين وزنك ذهب'}
                  {setupModal === 'scores' && 'سجل أرصدة الذهب المحققة'}
                  {setupModal === 'review' && 'بنك مراجعة الأسئلة'}
                  {setupModal === 'settings' && 'إعدادات الأصوات الحقيقية والمؤقت'}
                  {setupModal === 'about' && 'حول مسابقة وزنك ذهب'}
                </span>
                <button
                  type="button"
                  onClick={() => setSetupModal('none')}
                  className="px-2.5 py-1 rounded-lg bg-white/10 text-xs font-bold cursor-pointer"
                >
                  إغلاق
                </button>
              </div>

              {setupModal === 'rules' && (
                <p className="text-slate-200 leading-relaxed">
                  ١) اختر وزنك الدقيق عبر الميزان الرقمي (من ٢٠ إلى ٢٥٠ كغ).
                  <br />
                  ٢) مرحلة التصفيات: ٥ أسئلة سريعة، يكفي سؤالان لدخول السلم.
                  <br />
                  ٣) سلم الذهب ببطاقات الميزات الـ ٦: بطاقة الأمان الذهبية، تصفية خيارين، تصويت الجمهور الحي، اتصال الخبير، بطاقة المضاعفة ×٢ (قفز درجتين)، وبطاقة تجميد الساعة +٢٥ ث!
                </p>
              )}

              {setupModal === 'about' && (
                <p className="text-slate-200 leading-relaxed">
                  نسخة الاستوديو ثلاثية الأبعاد المطورة لمسابقة وزنك ذهب: أصوات تصفيق ونبض استوديو وسبائك حقيقية بدون أي تعليق آلي، نظام بطاقات تكتيكية تفاعلية، ومنافسة ثنائية!
                </p>
              )}

              {setupModal === 'scores' && (
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {highScores.length === 0 ? (
                    <p className="text-slate-400">لم تُسجّل جولات مكتملة بعد — ابدأ اللعب الآن!</p>
                  ) : (
                    highScores.map((s) => (
                      <div key={s.id} className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/5">
                        <span className="font-bold text-amber-300">{formatDigits(s.kg)} KG</span>
                        <span className="text-xs text-slate-300">{s.specialty} · {s.mode}</span>
                        <span className="text-[11px] text-slate-400">{s.date}</span>
                      </div>
                    ))
                  )}
                </div>
              )}

              {setupModal === 'review' && (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  <div className="text-[11px] font-bold text-amber-300/80 mb-1">
                    إجمالي البنك المتاح في الاستوديو: {formatDigits(questionPool.length)} سؤالاً متجدداً + {formatDigits(QUALIFYING_TF_BANK.length)} سؤال تأهيلي:
                  </div>
                  {questionPool.slice(0, 35).map((q, idx) => (
                    <div key={idx} className="rounded-xl bg-white/5 p-2.5 space-y-1">
                      <div className="font-bold text-amber-200">{formatDigits(idx + 1)}. {q.question}</div>
                      <div className="text-xs text-emerald-300">الإجابة الصحيحة: {q.options[q.correctIndex]}</div>
                    </div>
                  ))}
                </div>
              )}

              {setupModal === 'settings' && (
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSoundEnabled((v) => !v)}
                    className="px-3.5 py-2 rounded-xl border border-amber-400/50 bg-white/5 font-bold cursor-pointer inline-flex items-center gap-2"
                  >
                    {soundEnabled ? <Volume2 className="w-4 h-4 text-amber-300" /> : <VolumeX className="w-4 h-4" />}
                    <span>مؤثرات الاستوديو الحقيقية: {soundEnabled ? 'مفعّلة' : 'صامت'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStudioAmbienceOn((v) => !v)}
                    className="px-3.5 py-2 rounded-xl border border-sky-400/50 bg-white/5 font-bold cursor-pointer inline-flex items-center gap-2"
                  >
                    <Sparkles className="w-4 h-4 text-sky-300" />
                    <span>خلفية نبض الأستوديو: {studioAmbienceOn ? 'تعمل' : 'متوقفة'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setVibrateEnabled((v) => !v)}
                    className="px-3.5 py-2 rounded-xl border border-amber-400/50 bg-white/5 font-bold cursor-pointer inline-flex items-center gap-2"
                  >
                    <Vibrate className="w-4 h-4 text-amber-300" />
                    <span>الاهتزاز: {vibrateEnabled ? 'مفعّل' : 'متوقف'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTimerEnabled((v) => !v)}
                    className="px-3.5 py-2 rounded-xl border border-amber-400/50 bg-white/5 font-bold cursor-pointer inline-flex items-center gap-2"
                  >
                    <Settings className="w-4 h-4 text-amber-300" />
                    <span>العد التنازلي: {timerEnabled ? `${formatDigits(ladderSecondsLimit)} ث` : 'مفتوح (∞)'}</span>
                  </button>
                  {timerEnabled && (
                    <button
                      type="button"
                      onClick={() => setLadderSecondsLimit((s) => (s === 20 ? 30 : s === 30 ? 45 : 20))}
                      className="px-3.5 py-2 rounded-xl border border-sky-400/50 bg-sky-500/10 font-bold text-sky-200 cursor-pointer"
                    >
                      تغيير المهلة ({formatDigits(ladderSecondsLimit)} ث)
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ==================== PHASE 2: QUALIFYING STAGE ==================== */}
      {phase === 'qualifying' && (
        <div className="relative z-10 p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="px-3 py-1 rounded-xl bg-amber-500/20 border border-amber-400 text-xs font-bold text-amber-200">
              مرحلة التأهيل · البطاقة {formatDigits(tfIndex + 1)} / ٥ (المطلوب سؤالان فقط)
            </span>
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
            >
              الإعدادات
            </button>
          </div>

          <div className="flex justify-center gap-2 py-1">
            {[0, 1, 2, 3, 4].map((slotIdx) => {
              const res = tfResults[slotIdx];
              return (
                <div
                  key={slotIdx}
                  className="w-10 h-12 rounded-xl border-2 border-amber-400/60 flex items-center justify-center text-sm font-black shadow-md"
                  style={{
                    backgroundColor: res === true ? '#10b981' : res === false ? '#dc2626' : '#1e293b',
                  }}
                >
                  {res === true ? '✓' : res === false ? '✕' : formatDigits(slotIdx + 1)}
                </div>
              );
            })}
          </div>

          <div className="rounded-2xl bg-black/90 border-2 border-amber-400 px-4 py-5 text-center shadow-xl">
            <p className="text-base sm:text-xl font-bold text-white leading-relaxed">
              {activeTfQuestion.statement}
            </p>
            {tfFeedback && (
              <div className={`mt-2 text-xs font-extrabold ${tfFeedback.isRight ? 'text-emerald-400' : 'text-rose-400'}`}>
                {tfFeedback.isRight
                  ? 'إجابة صحيحة! أحسنت'
                  : tfFeedback.choice === null
                    ? 'انتهى الوقت!'
                    : `إجابة غير موفقة — الصواب: ${activeTfQuestion.isTrue ? 'صح' : 'خطأ'}`}
              </div>
            )}
          </div>

          <div className="grid grid-cols-12 gap-2 items-center bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 p-2 rounded-xl border border-amber-200">
            <button
              type="button"
              disabled={tfFeedback !== null}
              onClick={() => handleTfAnswer(true)}
              className="col-span-5 min-h-[48px] rounded-lg border-2 border-amber-200 font-extrabold text-base cursor-pointer active:scale-95 transition"
              style={{
                backgroundColor:
                  tfFeedback?.choice === true ? (tfFeedback.isRight ? '#059669' : '#dc2626') : '#020617',
                color: '#fde68a',
              }}
            >
              صح ✓
            </button>
            <div className="col-span-2 flex justify-center">
              <span className="w-11 h-11 rounded-full bg-black border-2 border-amber-100 flex items-center justify-center font-extrabold text-sm text-white tabular-nums shadow">
                {timerEnabled ? formatDigits(tfTimer) : '∞'}
              </span>
            </div>
            <button
              type="button"
              disabled={tfFeedback !== null}
              onClick={() => handleTfAnswer(false)}
              className="col-span-5 min-h-[48px] rounded-lg border-2 border-amber-200 font-extrabold text-base cursor-pointer active:scale-95 transition"
              style={{
                backgroundColor:
                  tfFeedback?.choice === false ? (tfFeedback.isRight ? '#059669' : '#dc2626') : '#020617',
                color: '#fde68a',
              }}
            >
              خطأ ✕
            </button>
          </div>
        </div>
      )}

      {/* ==================== PHASE 2B: QUALIFYING RETRY PROMPT ==================== */}
      {phase === 'qualifying_failed' && (
        <div className="relative z-10 p-6 sm:p-8 text-center space-y-5">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center">
            <Award className="w-9 h-9 text-amber-300" />
          </div>
          <h3 className="text-xl font-extrabold text-amber-300">
            حصلت على {formatDigits(tfResults.filter(Boolean).length)} من ٥ في مرحلة التأهيل
          </h3>
          <p className="text-sm text-slate-200 max-w-md mx-auto">
            تحتاج إلى إجابتين صحيحتين للتأهل لسلم الذهب، أو يمكنك الدخول مباشرة للسلم ببطاقاتك!
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => startNewGame(false)}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-extrabold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>إعادة التصفيات</span>
            </button>
            <button
              type="button"
              onClick={() => startNewGame(true)}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <Trophy className="w-4 h-4" />
              <span>دخول سلم الذهب مباشرة</span>
            </button>
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-black/80 border border-amber-400 text-amber-200 font-bold text-sm cursor-pointer"
            >
              تعديل الوزن
            </button>
          </div>
        </div>
      )}

      {/* ==================== PHASE 3: GOLD LADDER + 3D COLLECTIBLE CARDS ==================== */}
      {phase === 'ladder' && activeQuestion && (
        <div className="relative z-10 p-3 sm:p-5 space-y-4" dir="ltr">
          <div className="grid grid-cols-12 gap-3 items-stretch">
            {/* Left Gold Ladder */}
            <div className="col-span-4 sm:col-span-3 flex items-stretch gap-1.5">
              <div className="flex-1 rounded-xl border-2 border-amber-300 bg-black/90 overflow-hidden shadow-xl flex flex-col-reverse">
                {scaledRungsKg.map((kg, idx) => {
                  const active = idx === tierIdx;
                  const passed = idx < tierIdx;
                  const isSafe = idx === lockedSafeTier;
                  return (
                    <div
                      key={idx}
                      className="relative px-2 py-0.5 border-t border-amber-400/35 text-[11px] font-extrabold flex items-center justify-between tabular-nums"
                      style={{
                        backgroundColor: active
                          ? '#f59e0b'
                          : isSafe
                            ? '#065f46'
                            : passed
                              ? 'rgba(245,158,11,0.22)'
                              : 'transparent',
                        color: active ? '#0f172a' : isSafe ? '#a7f3d0' : '#fef08a',
                      }}
                    >
                      <span>{formatDigits(kg)} KG</span>
                      {active && <span className="text-red-600 text-xs leading-none">◄</span>}
                    </div>
                  );
                })}
              </div>

              {/* 3D Gold Ingots Vault Stack */}
              <div className="hidden sm:flex flex-col-reverse justify-start gap-1 py-1">
                {Array.from({ length: Math.max(1, bullionCount) }, (_, bIdx) => (
                  <div
                    key={bIdx}
                    className="w-6 h-8 rounded-md border border-amber-200 shadow-md"
                    style={{
                      background: 'linear-gradient(145deg, #fef08a 0%, #eab308 55%, #a16207 100%)',
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Right Studio Arena + Collectible 3D Strategy Cards */}
            <div className="col-span-8 sm:col-span-9 flex flex-col justify-between space-y-3" dir="rtl">
              {/* Top Info & Duel Turn Indicator */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-xl bg-black/75 border border-amber-400/60 text-xs font-extrabold text-amber-200">
                    هدف الميزان: {formatDigits(userWeightKg)} KG · الرصيد الحالي: {formatDigits(earnedCurrentKg)} KG
                  </span>
                  {playMode === 'duel' && (
                    <span className="px-3 py-1 rounded-xl bg-sky-500/20 border border-sky-400 text-xs font-extrabold text-sky-200">
                      الدور: المتسابق {formatDigits(playerTurn)} ({formatDigits(duelScores[0])} مقابل {formatDigits(duelScores[1])} كغ)
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSoundEnabled((v) => !v)}
                    className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center cursor-pointer"
                    aria-label="Audio Toggle"
                  >
                    {soundEnabled ? <Volume2 className="w-4 h-4 text-amber-300" /> : <VolumeX className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhase('setup')}
                    className="px-3 py-1.5 rounded-lg bg-white/10 text-[11px] font-bold cursor-pointer"
                  >
                    العودة
                  </button>
                </div>
              </div>

              {/* 6 Collectible 3D Studio Power & Strategy Cards */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-extrabold text-amber-300 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  <span>بطاقات الميزات التكتيكية للأستوديو (انقر لتفعيل البطاقة):</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {/* Card 1: Gold Vault Safe Lock */}
                  <button
                    type="button"
                    disabled={tierIdx === 0 || lockedSafeTier === tierIdx - 1}
                    onClick={() => {
                      setLockedSafeTier(tierIdx - 1);
                      triggerFeedback('lock');
                    }}
                    className="p-2.5 rounded-xl border-2 text-start transition cursor-pointer disabled:opacity-40 hover:-translate-y-0.5 shadow-md"
                    style={{
                      background: 'linear-gradient(145deg, rgba(6,78,59,0.9), rgba(2,44,34,0.95))',
                      borderColor: '#34d399',
                    }}
                  >
                    <div className="flex items-center justify-between text-[11px] font-black text-emerald-300">
                      <span>بطاقة الأمان الذهبية</span>
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div className="text-[10px] text-emerald-100 mt-0.5">
                      {tierIdx > 0 ? `تثبيت ${formatDigits(scaledRungsKg[tierIdx - 1])} KG` : 'أجب سؤالاً أولاً'}
                    </div>
                  </button>

                  {/* Card 2: 50/50 Filter Card */}
                  <button
                    type="button"
                    disabled={used5050 || ladderReveal !== null}
                    onClick={() => {
                      const wrongs = [0, 1, 2].filter((i) => i !== activeQuestion.correctIndex);
                      setHiddenOpt([wrongs[0]]);
                      setUsed5050(true);
                      triggerFeedback('card');
                    }}
                    className="p-2.5 rounded-xl border-2 text-start transition cursor-pointer disabled:opacity-35 hover:-translate-y-0.5 shadow-md"
                    style={{
                      background: 'linear-gradient(145deg, rgba(120,53,15,0.85), rgba(69,26,3,0.95))',
                      borderColor: '#fbbf24',
                    }}
                  >
                    <div className="flex items-center justify-between text-[11px] font-black text-amber-300">
                      <span>بطاقة التصفية</span>
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div className="text-[10px] text-amber-100 mt-0.5">حذف خيار خاطئ فوراً</div>
                  </button>

                  {/* Card 3: Live Audience Poll */}
                  <button
                    type="button"
                    disabled={usedPoll || ladderReveal !== null}
                    onClick={() => {
                      const arr = [12, 16, 14];
                      arr[activeQuestion.correctIndex] = 74;
                      setPollResult(arr);
                      setUsedPoll(true);
                      triggerFeedback('card');
                    }}
                    className="p-2.5 rounded-xl border-2 text-start transition cursor-pointer disabled:opacity-35 hover:-translate-y-0.5 shadow-md"
                    style={{
                      background: 'linear-gradient(145deg, rgba(30,58,138,0.88), rgba(15,23,42,0.95))',
                      borderColor: '#38bdf8',
                    }}
                  >
                    <div className="flex items-center justify-between text-[11px] font-black text-sky-300">
                      <span>بطاقة رأي الجمهور</span>
                      <Users className="w-4 h-4" />
                    </div>
                    <div className="text-[10px] text-sky-100 mt-0.5">استطلاع حي للجمهور</div>
                  </button>

                  {/* Card 4: Advisor Call Card */}
                  <button
                    type="button"
                    disabled={usedAdvisor || ladderReveal !== null}
                    onClick={() => {
                      setAdvisorBanner({
                        text: activeQuestion.hint,
                        confidence: 92,
                      });
                      setUsedAdvisor(true);
                      triggerFeedback('card');
                    }}
                    className="p-2.5 rounded-xl border-2 text-start transition cursor-pointer disabled:opacity-35 hover:-translate-y-0.5 shadow-md"
                    style={{
                      background: 'linear-gradient(145deg, rgba(88,28,135,0.88), rgba(59,7,100,0.95))',
                      borderColor: '#c084fc',
                    }}
                  >
                    <div className="flex items-center justify-between text-[11px] font-black text-purple-200">
                      <span>بطاقة اتصال الخبير</span>
                      <PhoneCall className="w-4 h-4" />
                    </div>
                    <div className="text-[10px] text-purple-100 mt-0.5">تلميح مؤكد بالخبرة</div>
                  </button>

                  {/* Card 5: 2X Gold Multiplier Jump */}
                  <button
                    type="button"
                    disabled={usedDoubleJump || ladderReveal !== null}
                    onClick={() => {
                      setDoubleJumpActive(true);
                      setUsedDoubleJump(true);
                      triggerFeedback('lock');
                    }}
                    className="p-2.5 rounded-xl border-2 text-start transition cursor-pointer disabled:opacity-35 hover:-translate-y-0.5 shadow-md"
                    style={{
                      background: 'linear-gradient(145deg, rgba(180,83,9,0.92), rgba(120,53,15,0.98))',
                      borderColor: doubleJumpActive ? '#fef08a' : '#f59e0b',
                    }}
                  >
                    <div className="flex items-center justify-between text-[11px] font-black text-yellow-200">
                      <span>بطاقة المضاعفة ×٢</span>
                      <Zap className="w-4 h-4" />
                    </div>
                    <div className="text-[10px] text-yellow-100 mt-0.5">صعود درجتين معاً!</div>
                  </button>

                  {/* Card 6: Freeze Timer + Swap */}
                  <button
                    type="button"
                    disabled={usedTimeFreeze || ladderReveal !== null}
                    onClick={() => {
                      setLadderTimer((t) => t + 25);
                      setUsedTimeFreeze(true);
                      triggerFeedback('card');
                    }}
                    className="p-2.5 rounded-xl border-2 text-start transition cursor-pointer disabled:opacity-35 hover:-translate-y-0.5 shadow-md"
                    style={{
                      background: 'linear-gradient(145deg, rgba(14,116,144,0.9), rgba(8,51,68,0.95))',
                      borderColor: '#22d3ee',
                    }}
                  >
                    <div className="flex items-center justify-between text-[11px] font-black text-cyan-200">
                      <span>بطاقة الوقت +٢٥ ث</span>
                      <Clock className="w-4 h-4" />
                    </div>
                    <div className="text-[10px] text-cyan-100 mt-0.5">تمديد مهلة الاستوديو</div>
                  </button>
                </div>

                {/* Extra Question Swap + Withdraw Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    disabled={usedSwap || ladderReveal !== null}
                    onClick={() => {
                      setSwapOffset((o) => o + 18);
                      setHiddenOpt([]);
                      setPollResult(null);
                      setAdvisorBanner(null);
                      setLadderTimer(ladderSecondsLimit);
                      setUsedSwap(true);
                      triggerFeedback('card');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-black/80 border border-sky-400 text-sky-200 text-xs font-bold inline-flex items-center gap-1 disabled:opacity-35 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>تبديل السؤال</span>
                  </button>

                  {tierIdx > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        recordHighScore(scaledRungsKg[tierIdx - 1]);
                        setLadderStatus('withdrawn');
                        setPhase('summary');
                        triggerFeedback('lock');
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-black cursor-pointer shadow"
                    >
                      حفظ الرصيد والانسحاب ({formatDigits(scaledRungsKg[tierIdx - 1])} KG)
                    </button>
                  )}
                </div>
              </div>

              {advisorBanner && (
                <div className="rounded-xl bg-purple-600/25 border border-purple-400 px-3.5 py-2.5 text-xs text-purple-100 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 shrink-0 text-purple-300" />
                    <span>رأي الخبير: {advisorBanner.text}</span>
                  </span>
                  <span className="px-2 py-0.5 rounded bg-purple-500/40 font-black">
                    ثقة {formatDigits(advisorBanner.confidence)}%
                  </span>
                </div>
              )}

              {pollResult && (
                <div className="rounded-xl bg-sky-950/70 border border-sky-400/50 p-3 space-y-1.5">
                  <div className="text-[11px] font-bold text-sky-300">تصويت جمهور الأستوديو المباشر:</div>
                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    {pollResult.map((pct, i) => (
                      <div key={i} className="rounded-lg bg-black/75 border border-white/15 p-1.5 space-y-1">
                        <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                          <div className="h-full bg-sky-400" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="font-bold text-amber-300">{formatDigits(pct)}%</span> · خيار {formatDigits(i + 1)}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Timer */}
              <div className="flex justify-center">
                <div className="w-14 h-14 rounded-full bg-black border-[3px] border-amber-400 shadow-[0_0_20px_rgba(250,204,21,0.55)] flex items-center justify-center font-extrabold text-xl text-white tabular-nums">
                  {timerEnabled ? formatDigits(ladderTimer) : '∞'}
                </div>
              </div>

              {/* Question Card */}
              <div className="rounded-2xl bg-black/95 border-2 border-amber-400 px-4 py-4 text-center shadow-xl">
                <div className="text-[11px] text-amber-300 font-bold mb-1">
                  السؤال {formatDigits(tierIdx + 1)} ({formatDigits(scaledRungsKg[tierIdx])} KG) · {activeQuestion.topicLabel}
                  {doubleJumpActive && ' · 🔥 بطاقة المضاعفة ×٢ مفعلة!'}
                </div>
                <h3 className="text-base sm:text-xl font-bold text-white leading-snug">
                  {activeQuestion.question}
                </h3>
              </div>

              {/* 3 Tactile Answer Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {activeQuestion.options.map((opt, idx) => {
                  const removed = hiddenOpt.includes(idx);
                  const isRevealCorrect = ladderReveal && idx === activeQuestion.correctIndex;
                  const isRevealWrong =
                    ladderReveal && ladderReveal.chosenIdx === idx && idx !== activeQuestion.correctIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={removed || ladderReveal !== null}
                      onClick={() => handleLadderAnswer(idx)}
                      className="min-h-[54px] px-3 py-3 rounded-xl border-2 font-bold text-sm sm:text-base transition cursor-pointer disabled:opacity-65 active:scale-95 shadow-lg"
                      style={{
                        backgroundColor: isRevealCorrect
                          ? '#059669'
                          : isRevealWrong
                            ? '#dc2626'
                            : '#020617',
                        borderColor: isRevealCorrect ? '#34d399' : isRevealWrong ? '#f87171' : '#fbbf24',
                        color: '#fef3c7',
                      }}
                    >
                      {removed ? '— مستبعد بالبطاقة —' : opt}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== PHASE 4: RESULT SUMMARY ==================== */}
      {phase === 'summary' && (
        <div className="relative z-10 p-8 text-center space-y-5">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-400/20 border-2 border-amber-300 flex items-center justify-center">
            {ladderStatus === 'won' ? (
              <Trophy className="w-9 h-9 text-amber-300" />
            ) : (
              <Award className="w-9 h-9 text-amber-300" />
            )}
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-amber-300">
            {ladderStatus === 'won'
              ? `مبارك! ربحت وزنك ذهباً كاملاً (${formatDigits(userWeightKg)} KG)!`
              : ladderStatus === 'withdrawn'
                ? `تهانينا! انسحبت برصيد ${formatDigits(tierIdx > 0 ? scaledRungsKg[tierIdx - 1] : 0)} KG من الذهب!`
                : lockedSafeTier !== null
                  ? `انتهت الجولة — رصيدك المثبت الآمن هو ${formatDigits(scaledRungsKg[lockedSafeTier])} KG!`
                  : 'انتهت الجولة — حظاً أوفر في المحاولة القادمة!'}
          </h3>

          {playMode === 'duel' && (
            <div className="max-w-sm mx-auto rounded-2xl bg-white/5 border border-sky-400/40 p-3 text-xs font-bold text-sky-200">
              نتائج المنافسة الثنائية: المتسابق ١ ({formatDigits(duelScores[0])} كغ) — المتسابق ٢ ({formatDigits(duelScores[1])} كغ)
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => startNewGame(false)}
              className="min-h-[44px] px-6 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-extrabold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>لعب مرة أخرى</span>
            </button>
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-black/80 border border-amber-400 text-amber-200 font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>الإعدادات والميزان</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
