import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpenCheck,
  Calculator,
  CheckCircle2,
  Circle,
  Clock,
  Compass,
  Droplets,
  Flame,
  HeartHandshake,
  HeartPulse,
  HelpCircle,
  Moon,
  RotateCcw,
  ScrollText,
  Sparkles,
  Star,
  Sun,
  Utensils,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';

interface RamadanCornerViewProps {
  language: Language;
}

type RamadanTabId =
  | 'prep'
  | 'khatma'
  | 'charity'
  | 'night_prayers'
  | 'last_ten'
  | 'adhkar'
  | 'sermons'
  | 'health_fatwas'
  | 'zakat_fitr';

interface RamadanSermon {
  day: number;
  title: string;
  theme: string;
  ayahOrHadith: string;
  paragraphs: string[];
  dailyAction: string;
}

interface RamadanDhikrCard {
  id: string;
  title: string;
  category: string;
  arabic: string;
  source: string;
  target: number;
}

const PREP_CHECKLIST_ITEMS = [
  {
    id: 'prep_repentance',
    title: 'التوبة الصادقة وتجديد النية قبل الهلال',
    desc: 'عقد العزم على أن يكون رمضان هذا العام نقطة تحول حقيقية في القلب والعمل، مع التحلل من المظالم وصلة المقطوعين.',
  },
  {
    id: 'prep_shaban',
    title: 'ترويض النفس بصيام التطوع وقراءة القرآن في شعبان',
    desc: 'التمهيد في شهر شعبان بصيام الإثنين والخميس والأيام البيض وتلاوة حزب يومي حتى يدخل المسلم رمضان بقلب منشرح.',
  },
  {
    id: 'prep_schedule',
    title: 'تنظيم الجدول الأسري وتقليل الملهيات',
    desc: 'تقليص ساعات الهاتف والمشاهدة الترفيهية، وتهيئة ركن هادئ للصلاة والتلاوة في البيت بمشاركة جميع أفراد العائلة.',
  },
  {
    id: 'prep_fiqh',
    title: 'مراجعة فقه الصيام وأحكام الأعذار والمفطرات',
    desc: 'معرفة ما يفسد الصوم وما لا يفسده، وأحكام المريض والمسافر والحامل والمرضع، وآداب السحور وتعجيل الفطر.',
  },
  {
    id: 'prep_charity',
    title: 'تخصيص صندوق صدقة يومي وإفطار صائم',
    desc: 'تجهيز ميزانية لصدقة السر وإطعام المحتاجين وتفقد الجيران والأقارب قبل حلول الشهر الكريم.',
  },
  {
    id: 'prep_qiyam',
    title: 'تهيئة برنامج التراويح والتهجد والاعتكاف',
    desc: 'ضبط ساعات النوم والاستيقاظ للسحور والتهجد في الثلث الأخير من الليل، والتخطيط لاعتكاف العشر الأواخر.',
  },
  {
    id: 'prep_tongue',
    title: 'حفظ الجوارح وصون اللسان',
    desc: 'تدريب النفس على ترك الغيبة والجدال والغضب: "فإن سابّه أحد أو قاتله فليقل إني امرؤ صائم".',
  },
  {
    id: 'prep_duas',
    title: 'كتابة قائمة الدعوات الجامعة للإفطار والسحر',
    desc: 'جمع حاجات الدنيا والآخرة للأهل والأمة والوالدين في قائمة مرتبة للدعاء بها عند كل فطر وسحر وفي قيام الليل.',
  },
];

const FASTING_FIQH_RULES = [
  {
    title: 'أركان الصيام',
    body: 'النية من الليل لكل يوم في صيام الفرض (أو نية جازمة مطلقة للشهر عند المالكية ما لم تنقطع بسفر أو مرض)، والإمساك عن المفطرات من طلوع الفجر الصادق إلى غروب الشمس.',
  },
  {
    title: 'سنن الصوم المؤكدة',
    body: 'تأخير السحور إلى قبيل الفجر ("تسحروا فإن في السحور بركة")، وتعجيل الفطر عند تحقق الغروب على رطب أو تمر أو ماء، والدعاء عند الإفطار، وكثرة تلاوة القرآن والجود.',
  },
  {
    title: 'ما لا يفسد الصيام',
    body: 'السواك وفرشاة الأسنان دون ابتلاع شيء، الاغتسال والتبرد بالماء، الحقن غير المغذية، قطرة العين والأذن ما لم تصل للحلق عند الأكثر، والأكل أو الشرب ناسياً مع إتمام الصوم.',
  },
  {
    title: 'أحكام القضاء والفدية',
    body: 'المريض مرضاً يُرجى برؤه والمسافر والحائض والنفساء يقضون أياماً أخر، أما الشيخ الكبير والمريض مرضاً مزمناً لا يُرجى برؤه فيُطعم عن كل يوم مسكيناً.',
  },
];

const RAMADAN_ADHKAR: RamadanDhikrCard[] = [
  {
    id: 'dua_crescent',
    title: 'دعاء رؤية هلال رمضان',
    category: 'بداية الشهر',
    arabic:
      'اللَّهُ أَكْبَرُ، اللَّهُمَّ أَهِلَّهُ عَلَيْنَا بِالأَمْنِ وَالإِيمَانِ، وَالسَّلاَمَةِ وَالإِسْلاَمِ، وَالتَّوْفِيقِ لِمَا تُحِبُّ وَتَرْضَى، رَبُّنَا وَرَبُّكَ اللَّهُ.',
    source: 'رواه الترمذي والدارمي',
    target: 1,
  },
  {
    id: 'dua_suhoor',
    title: 'ذكر السحور والثلث الأخير من الليل',
    category: 'وقت السحر',
    arabic:
      'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لاَ إِلَهَ إِلاَّ هُوَ الْحَيُّ الْقَيُّومُ وَأَتُوبُ إِلَيْهِ. اللَّهُمَّ بَارِكْ لَنَا فِي سَحُورِنَا وَقَوِّنَا عَلَى طَاعَتِكَ وَصِيَامِنَا وَقِيَامِنَا.',
    source: 'ورد السحر والاستغفار بالأسحار',
    target: 33,
  },
  {
    id: 'dua_iftar',
    title: 'دعاء الإفطار الثابت عن النبي ﷺ',
    category: 'عند المغرب',
    arabic:
      'ذَهَبَ الظَّمَأُ، وَابْتَلَّتِ الْعُرُوقُ، وَثَبَتَ الأَجْرُ إِنْ شَاءَ اللَّهُ. اللَّهُمَّ إِنِّي أَسْأَلُكَ بِرَحْمَتِكَ الَّتِي وَسِعَتْ كُلَّ شَيْءٍ أَنْ تَغْفِرَ لِي.',
    source: 'رواه أبو داود وابن ماجه',
    target: 1,
  },
  {
    id: 'dua_host_iftar',
    title: 'الدعاء لمن أفطرنا عنده',
    category: 'إفطار الصائم',
    arabic: 'أَفْطَرَ عِنْدَكُمُ الصَّائِمُونَ، وَأَكَلَ طَعَامَكُمُ الأَبْرَارُ، وَصَلَّتْ عَلَيْكُمُ الْمَلاَئِكَةُ.',
    source: 'رواه أبو داود وأحمد',
    target: 1,
  },
  {
    id: 'dua_qadr',
    title: 'دعاء ليلة القدر الجامع',
    category: 'العشر الأواخر',
    arabic: 'اللَّهُمَّ إِنَّكَ عَفُوٌّ كَرِيمٌ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي.',
    source: 'رواه الترمذي عن عائشة رضي الله عنها',
    target: 100,
  },
  {
    id: 'dua_qunut',
    title: 'دعاء القنوت في الوتر والتهجد',
    category: 'الوتر والتهجد',
    arabic:
      'اللَّهُمَّ اهْدِنَا فِيمَنْ هَدَيْتَ، وَعَافِنَا فِيمَنْ عَافَيْتَ، وَتَوَلَّنَا فِيمَنْ تَوَلَّيْتَ، وَبَارِكْ لَنَا فِيمَا أَعْطَيْتَ، وَقِنَا شَرَّ مَا قَضَيْتَ، فَإِنَّكَ تَقْضِي وَلاَ يُقْضَى عَلَيْكَ، إِنَّهُ لاَ يَذِلُّ مَنْ وَالَيْتَ، وَلاَ يَعِزُّ مَنْ عَادَيْتَ، تَبَارَكْتَ رَبَّنَا وَتَعَالَيْتَ.',
    source: 'رواه أبو داود والترمذي والنسائي',
    target: 1,
  },
  {
    id: 'dua_tasbeeh_witr',
    title: 'الذكر بعد التسليم من صلاة الوتر',
    category: 'ختام القيام',
    arabic: 'سُبْحَانَ الْمَلِكِ الْقُدُّوسِ (ثلاث مرات، يمدّ صوته في الثالثة) رَبِّ الْمَلاَئِكَةِ وَالرُّوحِ.',
    source: 'رواه أبو داود والنسائي',
    target: 3,
  },
  {
    id: 'dua_eid_takbeer',
    title: 'تكبيرات عيد الفطر المبارك',
    category: 'ليلة ويوم العيد',
    arabic:
      'اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ، لاَ إِلَهَ إِلاَّ اللَّهُ، اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ وَلِلَّهِ الْحَمْدُ. اللَّهُ أَكْبَرُ كَبِيرًا وَالْحَمْدُ لِلَّهِ كَثِيرًا وَسُبْحَانَ اللَّهِ بُكْرَةً وَأَصِيلاً.',
    source: 'سنة ثابتة عند إكمال العدة',
    target: 10,
  },
];

const KEDMA_SURAH_NAMES = [
  'الفاتحة – البقرة 141',
  'البقرة 142 – 252',
  'البقرة 253 – آل عمران 92',
  'آل عمران 93 – النساء 23',
  'النساء 24 – 147',
  'النساء 148 – المائدة 81',
  'المائدة 82 – الأنعام 110',
  'الأنعام 111 – الأعراف 87',
  'الأعراف 88 – الأنفال 40',
  'الأنفال 41 – التوبة 92',
  'التوبة 93 – هود 5',
  'هود 6 – يوسف 52',
  'يوسف 53 – إبراهيم 52',
  'الحجر 1 – النحل 128',
  'الإسراء 1 – الكهف 74',
  'الكهف 75 – طه 135',
  'الأنبياء 1 – الحج 78',
  'المؤمنون 1 – الفرقان 20',
  'الفرقان 21 – النمل 55',
  'النمل 56 – العنكبوت 45',
  'العنكبوت 46 – الأحزاب 30',
  'الأحزاب 31 – يس 27',
  'يس 28 – الزمر 31',
  'الزمر 32 – فصلت 46',
  'فصلت 47 – الجاثية 37',
  'الأحقاف 1 – الذاريات 30',
  'الذاريات 31 – الحديد 29',
  'المجادلة 1 – التحريم 12',
  'الملك 1 – المرسلات 50',
  'النبأ 1 – الناس 6',
];

const SERMON_SEEDS: { title: string; theme: string; ayah: string; focus: string; action: string }[] = [
  { title: 'شرف استقبال رمضان وتجديد العهد', theme: 'النية والتوبة', ayah: '﴿يَا أَيُّهَا الَّذِينَ آمَنُوا كُتِبَ عَلَيْكُمُ الصِّيَامُ﴾', focus: 'التخلص من قيود العادات القديمة والدخول على الله بقلب منيب من أول ليلة.', action: 'جدد التوبة واكتب 3 أهداف روحية للشهر.' },
  { title: 'حقيقة الصيام بين الجوع والتقوى', theme: 'التقوى ومراقبة الله', ayah: '﴿لَعَلَّكُمْ تَتَّقُونَ﴾', focus: 'المقصد الأسمى من الصيام هو تربية الضمير الإيماني الذي يراقب الله في السر والعلن.', action: 'احفظ بصرك ولسانك اليوم عن كل فضول.' },
  { title: 'رمضان شهر القرآن وأهل الله', theme: 'الصحبة مع المصحف', ayah: '﴿شَهْرُ رَمَضَانَ الَّذِي أُنزِلَ فِيهِ الْقُرْآنُ﴾', focus: 'قراءة القرآن بتدبر وترتيل تصنع سكينة لا تضاهيها مشاغل الحياة.', action: 'اقرأ ورد اليوم متدبراً مع تفسير آية استوقفتك.' },
  { title: 'بركة السحور ومناجاة الأسحار', theme: 'بركة السحر', ayah: '«تسحروا فإن في السحور بركة»', focus: 'الدقائق الأخيرة قبل الفجر هي أنفس أوقات الإجابة والاستغفار والسكينة.', action: 'اجعل قبل السحور ركعتين وعشر دقائق استغفار.' },
  { title: 'آداب الإفطار وسر الفرحة عند الغروب', theme: 'فرحة الصائم', ayah: '«للصائم فرحتان: فرحة عند فطره، وفرحة عند لقاء ربه»', focus: 'الجمع بين شكر النعمة والدعاء المستجاب قبل رفع اللقمة الأولى.', action: 'ادعُ لوالديك وللمسلمين قبل أذان المغرب بخمس دقائق.' },
  { title: 'صون اللسان من اللغو والغيبة', theme: 'صيام الجوارح', ayah: '«مَن لم يدع قولَ الزور والعملَ به فليس لله حاجةٌ في أن يدع طعامه وشرابه»', focus: 'لا يكتمل الصوم الشكلي إلا بصيام اللسان عن الكذب والسب والنميمة.', action: 'امتنع اليوم تماماً عن أي تعليق جارح أو جدال.' },
  { title: 'التراويح مدرسة الخشوع والوقار', theme: 'قيام الليل', ayah: '«من قام رمضان إيماناً واحتساباً غُفر له ما تقدم من ذنبه»', focus: 'الوقوف بين يدي الله ليلاً يغسل تعب النهار ويربط القلب بمولاه.', action: 'صلِّ التراويح كاملة بخشوع دون تعجل بالخروج.' },
  { title: 'سخاء اليد والجود في الشهر الكريم', theme: 'الصدقة والإنفاق', ayah: '«كان رسول الله ﷺ أجود ما يكون في رمضان»', focus: 'الإنفاق في رمضان يضاعف الأجر ويطفئ غضب الرب ويزكي النفس من الشح.', action: 'أخرج صدقة سر أو ساهم في إفطار محتاج اليوم.' },
  { title: 'صلة الرحم وبِرّ الوالدين في ليالي الخير', theme: 'البر والرحم', ayah: '﴿وَبِالْوَالِدَيْنِ إِحْسَانًا﴾', focus: 'ما أجمل أن تتعطر موائد رمضان بدعوة الوالدين وصلة الأقارب المتباعدين.', action: 'تواصل هاتفياً أو بالزيارة مع قريب لم تتكلم معه منذ مدة.' },
  { title: 'انقضاء العشر الأولى: وقفة محاسبة', theme: 'مراجعة السير', ayah: '﴿يَا أَيُّهَا الَّذِينَ آمَنُوا اتَّقُوا اللَّهَ وَلْتَنظُرْ نَفْسٌ مَّا قَدَّمَتْ لِغَدٍ﴾', focus: 'مرّ ثلث الشهر سريعاً؛ فمن قصّر فليستدرك، ومن أحسن فليثبت ويزد.', action: 'قيّم جدول ختمتك وأورادك وعالج مواطن التقصير.' },
  { title: 'القلب السليم وصفاء الصدر', theme: 'تزكية القلوب', ayah: '﴿إِلَّا مَنْ أَتَى اللَّهَ بِقَلْبٍ سَلِيمٍ﴾', focus: 'الحقد والضغينة تحجب أنوار العبادة، والعفو يرفع الدرجات عند الله.', action: 'سامح من أساء إليك في قلبك وادعُ له بالهداية.' },
  { title: 'الإخلاص روح الأعمال وقبولها', theme: 'الإخلاص', ayah: '﴿وَمَا أُمِرُوا إِلَّا لِيَعْبُدُوا اللَّهَ مُخْلِصِينَ لَهُ الدِّينَ﴾', focus: 'العمل القليل مع الإخلاص أعظم عند الله من العمل الكثير مع الرياء والسمعة.', action: 'اختر اليوم طاعة خفية لا يعلمها أحد إلا الله.' },
  { title: 'الصبر والاحتمال عند الجوع والعمل', theme: 'مدرسة الصبر', ayah: '﴿إِنَّمَا يُوَفَّى الصَّابِرُونَ أَجْرَهُمْ بِغَيْرِ حِسابٍ﴾', focus: 'رمضان يدرب المسلم على ضبط النفس أثناء الغضب والتعب والتزامات العمل.', action: 'ابتسم وتعامل برفق مع أهلك وزملائك رغم التعب.' },
  { title: 'قصة بدر الكبرى: النصر مع التقوى', theme: 'دروس التاريخ الإسلامي', ayah: '﴿وَلَقَدْ نَصَرَكُمُ اللَّهُ بِبَدْرٍ وَأَنتُمْ أَذِلَّةٌ﴾', focus: 'نصر الله يتنزل على الصادقين الواثقين بموعود الله وإن قلّت العُدّة.', action: 'تأمّل سبب النصر في بدر وأكثر من: اللهم انصر المستضعفين.' },
  { title: 'منتصف الشهر: تجديد الهمة ومنع الفتور', theme: 'مقاومة الفتور', ayah: '﴿فَإِذَا فَرَغْتَ فَانصَبْ﴾', focus: 'الفتور في منتصف الطريق طبيعة بشرية تُعالَج بالصحبة الصالحة وتنويع الطاعات.', action: 'استمع لموعظة قرآنية وأحيِ اليوم بذكر مختلف.' },
  { title: 'الإحسان إلى الجار والمجتمع المسلم', theme: 'التكافل الاجتماعي', ayah: '«ما آمن بي من بات شبعان وجاره جائع إلى جنبه»', focus: 'رمضان يحيي روح الجسد الواحد في الحارة والمدينة وتفقد المتعففين.', action: 'أرسل طبقاً أو هدية لطيفة إلى أحد جيرانك قبل المغرب.' },
  { title: 'الدعاء سلاح المؤمن وقربه من الله', theme: 'فقه الدعاء', ayah: '﴿وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ﴾', focus: 'نزلت آية الدعاء وسط آيات الصيام إشارة إلى يقين الإجابة للصائمين.', action: 'تفرغ 20 دقيقة قبل الغروب أو في السجود لرفع حاجاتك بيقين.' },
  { title: 'المساجد بيوت الطمأنينة والاجتماع', theme: 'عمارة المساجد', ayah: '﴿إِنَّمَا يَعْمُرُ مَسَاجِدَ اللَّهِ مَنْ آمَنَ بِاللَّهِ﴾', focus: 'صلاة الجماعة في الصف الأول وتنظيف المسجد وحلق الذكر تعيد الحياة للقلب.', action: 'احرص اليوم على إدراك تكبيرة الإحرام في الصلوات الخمس.' },
  { title: 'الأعمال بالخواتيم: تهيئة النفس للعشر', theme: 'الاستعداد للعشر الأواخر', ayah: '«إنما الأعمال بالخواتيم»', focus: 'كما يستعد العداء للامتار الأخيرة، يشمر الصائم قبل دخول العشر الأواخر.', action: 'أنهِ قضاء حاجات العيد والمشتريات اليوم لتتفرغ للعبادة.' },
  { title: 'فتح مكة: العفو عند المقدرة', theme: 'رحمة الإسلام', ayah: '«اذهبوا فأنتم الطلقاء»', focus: 'ذكرى 20 رمضان تذكرنا بعظمة الخلق النبوي وتواضعه ﷺ ساعة النصر.', action: 'انصر مظلوماً أو أعن ضعيفاً بعفو وتواضع.' },
  { title: 'بداية العشر الأواخر: شدّ المئزر وإيقاظ الأهل', theme: 'ليالي العتق', ayah: '«كان النبي ﷺ إذا دخل العشر شد مئزره وأحيا ليله وأيقظ أهله»', focus: 'عشر ليالٍ فيها ليلة تعدل أربعة وثمانين عاماً من العبادة المتواصلة.', action: 'اجمع أسرتك اليوم على ركعتين وورد جماعي قبل النوم.' },
  { title: 'سنة الاعتكاف والخلوة بالله', theme: 'آداب الاعتكاف', ayah: '﴿وَأَنتُمْ عَاكِفُونَ فِي الْمَسَاجِدِ﴾', focus: 'الاعتكاف ولو لساعات يقطع صخب الحياة ليصل القلب بالخالق وحده.', action: 'امكث في المسجد أو مصلاك الخلوي ساعة كاملة بدون هاتف.' },
  { title: 'أسرار ليلة القدر وعلامات القبول', theme: 'تحري ليلة القدر', ayah: '﴿لَيْلَةُ الْقَدْرِ خَيْرٌ مِّنْ أَلْفِ شَهْرٍ﴾', focus: 'تنزّل الملائكة والروح بالسلامة والسكينة لكل قلب مقبل على الله.', action: 'أكثر في سجودك وركوعك من: اللهم إنك عفو تحب العفو فاعف عني.' },
  { title: 'محبة النبي ﷺ والاقتداء بهديه', theme: 'الاقتداء النبوي', ayah: '﴿لَّقَدْ كَانَ لَكُمْ فِي رَسُولِ اللَّهِ أُسْوَةٌ حَسَنَةٌ﴾', focus: 'اتباع سنته في طعامه وشرابه وقيامه ورحمته يثمر شفاعته ومحبة الله.', action: 'أكثر اليوم من الصلاة على النبي ﷺ وطبق سنة مهجورة.' },
  { title: 'الوتر والمناجاة في جوف الليل', theme: 'شرف المؤمن', ayah: '﴿تَتَجَافَىٰ جُنُوبُهُمْ عَنِ الْمَضَاجِعِ﴾', focus: 'دمعة خفية في ظلمة الليل قد تكتب لصاحبها النجاة الأبدية ورفعة الدرجات.', action: 'أطل السجود في صلاة التهجد الليلة وأفض إلى ربك همومك.' },
  { title: 'أدب الخشية والرجاء في ليالي الوتر', theme: 'الخوف والرجاء', ayah: '﴿يَدْعُونَنَا رَغَبًا وَرَهَبًا﴾', focus: 'المؤمن يجمع بين تعظيم جلال الله ورجاء رحمته الواسعة التي وسعت كل شيء.', action: 'اقرأ سورة الملك أو يس بتأمل ووجل واطلب العتق من النار.' },
  { title: 'ليلة السابع والعشرين: التضرع والانكسار', theme: 'ذروة الاجتهاد', ayah: '﴿سَلَامٌ هِيَ حَتَّىٰ مَطْلَعِ الْفَجْرِ﴾', focus: 'أعظم مواسم الرجاء بالقبول؛ حيث تعم السكينة ويغفر الله للمستغفرين.', action: 'تصدّق اليوم، وصلّ ما تيسر، واختم دعاءك بطلب الثبات بعد رمضان.' },
  { title: 'زكاة الفطر: طهرة للصائم وطعمة للمسكين', theme: 'فقه زكاة الفطر', ayah: '«فرض رسول الله ﷺ زكاة الفطر طهرة للصائم من اللغو والرفث»', focus: 'إدخال السرور على الأسر المتعففة ليلة العيد قبل أن يُشغل الناس بأفراحهم.', action: 'احسب زكاة الفطر عن جميع أفراد أسرتك وأخرجها في وقتها.' },
  { title: 'وداع الشهر المبارك والاستغفار من التقصير', theme: 'حسن الختام', ayah: '﴿وَلِتُكْمِلُوا الْعِدَّةَ وَلِتُكَبِّرُوا اللَّهَ عَلَىٰ مَا هَدَاكُمْ﴾', focus: 'علامة قبول رمضان ألا ينقطع العبد عن الطاعة بمجرد سماع تكبير العيد.', action: 'اجعل من الختمة ورداً مستمراً ولو صفحة في اليوم بعد رمضان.' },
  { title: 'فرحة العيد وشكر التوفيق والثبات', theme: 'عيد الفطر والاستمرار', ayah: '﴿قُلْ بِفَضْلِ اللَّهِ وَبِرَحْمَتِهِ فَبِذَٰلِكَ فَلْيَفْرَحُوا﴾', focus: 'العيد فرحة طاعة وانطلاق نحو صيام ست من شوال ودوام الصلة بالمسجد.', action: 'كبّر الله، وصلِ رحمك، وانوِ صيام الست من شوال إن تيسر لك.' },
];

const LAST_TEN_SCHEDULE = [
  {
    slot: 'من المغرب إلى العشاء',
    title: 'الإفطار المتوازن وتجديد النية',
    desc: 'إفطار على تمر وماء، ثم صلاة المغرب بسنتها، وتخفيف العشاء لئلا يثقل البدن عند القيام.',
  },
  {
    slot: 'العشاء والتراويح',
    title: 'إدراك صلاة الجماعة كاملة مع الإمام',
    desc: 'من قام مع الإمام حتى ينصرف كُتب له قيام ليلة، مع تدبر آيات القيام والدعاء في القنوت.',
  },
  {
    slot: 'من 11:00 ليلاً إلى 01:30',
    title: 'تلاوة حزبي الليل والصدقة الخفية',
    desc: 'تخصيص ساعة هادئة للورد القرآني والصدقة اليومية ولو بالقليل: لعلها تصادف ليلة القدر فتكون خيرًا من ألف شهر.',
  },
  {
    slot: 'الثلث الأخير من الليل',
    title: 'التهجد وطول السجود والاعتكاف',
    desc: 'إطالة القراءة والركوع والسجود، وتكرار: اللهم إنك عفو تحب العفو فاعف عني بخشوع وانكسار.',
  },
  {
    slot: 'وقت السحر والفجر والضحى',
    title: 'الاستغفار بالأسحار والإشراق',
    desc: 'سحور مبارك على سنة النبي ﷺ، واستغفار حتى أذان الفجر، ثم البقاء في المصلى إلى الشروق لصلاة ركعتي الضحى.',
  },
];

const LAYLAT_AL_QADR_SIGNS = [
  'ليلة سمحة بلجة لا حارة ولا باردة، يشعر فيها المؤمن بانشراح الصدر وسكينة القلب.',
  'تطلع الشمس صبيحتها بيضاء صافية لا شعاع لها كأنها طست من فضة.',
  'تُتحرّى في الأوتار من العشر الأواخر (21، 23، 25، 27، 29) وأوكدها ليلة 27 دون جزم بليلة واحدة.',
  'الإكثار فيها من دعاء: «اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي» وسؤال الله العتق والقبول.',
];

const RAMADAN_HEALTH_TIPS = [
  {
    phase: 'عند الإفطار (سنة وصحّة)',
    detail: 'ابدأ بكأس ماء فاتر مع 3 تمرات، ثم أدِّ صلاة المغرب لإعطاء المعدة 10 دقائق للتهيئة قبل الطبق الرئيسي.',
  },
  {
    phase: 'توزيع الماء (8 أكواب)',
    detail: 'تجنب شرب كميات ضخمة دفعة واحدة عند الأذان؛ وزّع 8 أكواب بمعدل كوب كل ساعة من الإفطار حتى السحور.',
  },
  {
    phase: 'السحور المشبع المانع للعطش',
    detail: 'اعتمد البروتينات والألياف المعقدة (الشوفان، اللبن، التمر، الخيار، زيت الزيتون) وقلل الموالح والسكريات والمقليات.',
  },
  {
    phase: 'النشاط البدني والعمل',
    detail: 'أفضل وقت للمشي الخفيف قبل الإفطار بـ 30 دقيقة أو بعد التراويح بساعة، مع استغلال وقت ما بعد الفجر للتركيز والمراجعة.',
  },
];

const RAMADAN_FATWAS_12: { q: string; a: string; ref: string }[] = [
  {
    q: '1. ما حكم من أكل أو شرب ناسياً في نهار رمضان؟',
    a: 'صومه صحيح تام ولا قضاء عليه ولا كفارة، ويجب عليه أن يمسك فور تذكره؛ لقوله ﷺ: «من نسي وهو صائم فأكل أو شرب فليتم صومه، فإنما أطعمه الله وسقاه».',
    ref: 'متفق عليه (البخاري ومسلم)',
  },
  {
    q: '2. هل الحقن (الإبر) العضلية أو الوريدية تفطر الصائم؟',
    a: 'الإبر العلاجية غير المغذية (كمضادات الالتهاب والمسكنات والأنسولين والمخدر) لا تفطر لأنها ليست طعاماً ولا شراباً ولا في معناهما، أما المحاليل المغذية (السيروم المغذي) فتفطر.',
    ref: 'قرار مجمع الفقه الإسلامي',
  },
  {
    q: '3. ما حكم استعمال معجون الأسنان والسواك أثناء الصيام؟',
    a: 'السواك سنة مؤكدة في كل وقت حتى للصائم، ومعجون الأسنان جائز ما دام يحترز الصائم من ابتلاع شيء منه إلى جوفه، والأفضل أن يستعمله قبل الفجر أو بعد الإفطار.',
    ref: 'فتاوى اللجان الفقهية المعتبرة',
  },
  {
    q: '4. هل بخاخ الربو المستعمل لضيق التنفس يفسد الصوم؟',
    a: 'القول المرجح لدى جمع كبير من العلماء المعاصرين أن بخاخ الربو عبارة عن غاز مضغوط يوسّع الشعب الهوائية في الرئة ولا يعد أكلاً ولا شرباً، فلا يفطر عند الحاجة.',
    ref: 'المجامع الفقهية المعاصرة',
  },
  {
    q: '5. ما حكم تأخير غسل الجنابة أو الطهر إلى ما بعد أذان الفجر؟',
    a: 'الصوم صحيح بالإجماع ولو أدرك الصائم الفجر قبل أن يغتسل، ثم يبادر بالاغتسال ليصلي الفجر في وقته، كما ثبت في حديث عائشة وأم سلمة رضي الله عنهما.',
    ref: 'متفق عليه',
  },
  {
    q: '6. هل يجوز للمرأة أو الطاهي تذوق الطعام بطرف اللسان؟',
    a: 'نعم يجوز عند الحاجة لمعرفة الملح أو النكهة بشرط أن يمجه ولا يبتلع منه شيئاً، ولا يدخل الحلق.',
    ref: 'مروي عن ابن عباس رضي الله عنهما',
  },
  {
    q: '7. ما حكم سحب عينة الدم للتحاليل الطبية أو التبرع بالدم؟',
    a: 'تحليل الدم اليسير لا يفسد الصوم مطلقاً. أما التبرع بكمية كبيرة تشبه الحجامة فيُكره للصائم إن كان يضعفه، والأفضل تأخيره لبعد الإفطار.',
    ref: 'فقه الصيام الميسر',
  },
  {
    q: '8. من عليه أيام قضاء من رمضان الماضي ولم يقضها حتى دخل رمضان التالي؟',
    a: 'يصوم رمضان الحاضر أولاً، وبعد العيد يقضي ما عليه من أيام، وإن كان التأخير لغير عذر شرعي استُحب أو أُمر بإطعام مسكين عن كل يوم مع القضاء.',
    ref: 'المذهب المالكي والجمهور',
  },
  {
    q: '9. هل يجوز إخراج زكاة الفطر نقداً أم يجب إخراجها طعاماً؟',
    a: 'الأصل إخراجها صاعاً من غالب قوت البلد، وأجاز المالكية المتأخرون والأحناف ووزارة الشؤون الدينية بالجزائر إخراجها نقداً إذا كان ذلك أنفع وأسدّ لحاجة الفقير.',
    ref: 'فتوى الشؤون الدينية واللجان الشرعية',
  },
  {
    q: '10. ما حكم صيام المسافر سفراً طويلاً تزيد مسافته على 80 كم؟',
    a: 'يُباح له الفطر والقضاء بعد رمضان، وإن صام ولم يجد مشقة فصومه صحيح، والأخذ بالرخصة عند التعب والمشقة أولى: «ليس من البر الصيام في السفر».',
    ref: 'الكتاب والسنة',
  },
  {
    q: '11. هل قطرة العين والأذن واستعمال العطور تفطر؟',
    a: 'استعمال العطور والطيب لا يفطر اتفاقاً، وقطرة العين أو الأذن لا تفطر في المختار إلا إذا وصل طعمها إلى الحلق تعمداً، أما استنشاق دخان البخور عمداً فيُتجنب.',
    ref: 'الفقه الميسر',
  },
  {
    q: '12. أيهما أفضل في صلاة التراويح: المسجد أم البيت؟',
    a: 'صلاة التراويح في المسجد مع الإمام أفضل لقوله ﷺ: «من قام مع الإمام حتى ينصرف كُتب له قيام ليلة»، وتجوز في البيت خاصة للمرأة أو صاحب العذر.',
    ref: 'رواه أصحاب السنن وصححه الترمذي',
  },
];

const RAMADAN_SERMONS_30: RamadanSermon[] = SERMON_SEEDS.map((s, idx) => ({
  day: idx + 1,
  title: s.title,
  theme: s.theme,
  ayahOrHadith: s.ayah,
  paragraphs: [
    `الحمد لله الذي بلغنا اليوم ${formatDigits(idx + 1)} من شهر رمضان المبارك، وجعل في كل يوم من أيامه نفحة ربانية وموسماً للتجديد والإقبال. إن مدار موعظة هذا اليوم المبارك يدور حول "${s.theme}"، حيث يرشدنا المنهج النبوي والقرآني إلى حقيقة هذا المعنى في حياة الصائم وسلوكه اليومي.`,
    `${s.focus} فالصيام ليس امتناعاً جافاً عن الطعام والشراب فحسب، بل هو مدرسة تربوية متكاملة تُهذّب العقل، وتُرقّق الفؤاد، وتدفع المسلم إلى الارتقاء بأخلاقه في البيت والعمل والسوق والشارع، ليشعر من حوله بأثر العبادة سلوكاً راقياً ولطفاً وصدقاً.`,
    `ولكي تخرج من هذا اليوم بحصادٍ باقٍ في ميزان حسناتك، استشعر أن هذا اليوم قد لا يعود، وأحسن استثمار ساعاته في الذكر والتلاوة والعمل المتقن، ولا تغفل عن الدعاء الصادق قبيل أذان المغرب وفي الثلث الأخير من الليل، فإن الله حييّ كريم يستحيي إذا رفع العبد يديه إليه أن يردهما صفراً خائبتين.`,
  ],
  dailyAction: s.action,
}));

export const RamadanCornerView: React.FC<RamadanCornerViewProps> = ({ language }) => {
  const [activeTab, setActiveTab] = useState<RamadanTabId>('prep');

  const [prepChecks, setPrepChecks] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem('maalem_ramadan_prep_v1');
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  const [khatmaGoalCount, setKhatmaGoalCount] = useState<1 | 2 | 3>(() => {
    try {
      const v = Number(localStorage.getItem('maalem_ramadan_khatma_count_v1') || '1');
      return v === 2 || v === 3 ? v : 1;
    } catch {
      return 1;
    }
  });

  const [khatmaProgress, setKhatmaProgress] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem('maalem_ramadan_khatma_days_v1');
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  const [taraweehRakat, setTaraweehRakat] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('maalem_ramadan_taraweeh_rakat_v1') || '8');
    } catch {
      return 8;
    }
  });

  const [tahajjudDoneDays, setTahajjudDoneDays] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem('maalem_ramadan_tahajjud_days_v1');
      return raw ? (JSON.parse(raw) as number[]) : [];
    } catch {
      return [];
    }
  });

  const [dhikrCounts, setDhikrCounts] = useState<Record<string, number>>(() => {
    try {
      const raw = localStorage.getItem('maalem_ramadan_dhikr_counts_v1');
      return raw ? (JSON.parse(raw) as Record<string, number>) : {};
    } catch {
      return {};
    }
  });

  const [selectedSermonDay, setSelectedSermonDay] = useState<number>(1);
  const [familyMembersCount, setFamilyMembersCount] = useState<number>(4);
  const [fitrUnitPriceDzd, setFitrUnitPriceDzd] = useState<number>(150);
  const [fidyahDaysCount, setFidyahDaysCount] = useState<number>(0);
  const [fidyahUnitPriceDzd, setFidyahUnitPriceDzd] = useState<number>(200);
  const [lastTenChecklist, setLastTenChecklist] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem('maalem_ramadan_last_ten_v1');
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });
  const [waterCupsCount, setWaterCupsCount] = useState<number>(() => {
    try {
      return Math.min(8, Math.max(0, Number(localStorage.getItem('maalem_ramadan_water_cups_v1') || '0')));
    } catch {
      return 0;
    }
  });
  const [openFatwaIdx, setOpenFatwaIdx] = useState<number>(0);

  const todayKey = useMemo(() => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `maalem_ramadan_daily_ibadah_${y}-${m}-${day}`;
  }, []);

  const DAILY_IBADAH_ITEMS = useMemo(
    () => [
      { id: 'suhoor', label: 'السحور المبارك' },
      { id: 'fajr', label: 'صلاة الفجر' },
      { id: 'morning_adhkar', label: 'أذكار الصباح' },
      { id: 'quran_juz', label: 'ورد القرآن (جزء)' },
      { id: 'duha', label: 'صلاة الضحى' },
      { id: 'charity', label: 'صدقة اليوم' },
      { id: 'iftar_dua', label: 'دعاء قبل الإفطار' },
      { id: 'taraweeh', label: 'صلاة التراويح' },
      { id: 'witr', label: 'صلاة الوتر' },
      { id: 'istighfar', label: 'الاستغفار (100)' },
    ],
    []
  );

  const [dailyIbadah, setDailyIbadah] = useState<Record<string, boolean>>(() => {
    try {
      const d = new Date();
      const k = `maalem_ramadan_daily_ibadah_${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const raw = localStorage.getItem(k);
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(todayKey, JSON.stringify(dailyIbadah));
    } catch {
      // ignore
    }
  }, [dailyIbadah, todayKey]);

  const dailyIbadahDoneCount = useMemo(
    () => DAILY_IBADAH_ITEMS.filter((item) => Boolean(dailyIbadah[item.id])).length,
    [DAILY_IBADAH_ITEMS, dailyIbadah]
  );
  const dailyIbadahPct = Math.round((dailyIbadahDoneCount / DAILY_IBADAH_ITEMS.length) * 100);

  useEffect(() => {
    try {
      localStorage.setItem('maalem_ramadan_prep_v1', JSON.stringify(prepChecks));
    } catch {
      // ignore
    }
  }, [prepChecks]);

  useEffect(() => {
    try {
      localStorage.setItem('maalem_ramadan_khatma_count_v1', String(khatmaGoalCount));
    } catch {
      // ignore
    }
  }, [khatmaGoalCount]);

  useEffect(() => {
    try {
      localStorage.setItem('maalem_ramadan_khatma_days_v1', JSON.stringify(khatmaProgress));
    } catch {
      // ignore
    }
  }, [khatmaProgress]);

  useEffect(() => {
    try {
      localStorage.setItem('maalem_ramadan_taraweeh_rakat_v1', String(taraweehRakat));
    } catch {
      // ignore
    }
  }, [taraweehRakat]);

  useEffect(() => {
    try {
      localStorage.setItem('maalem_ramadan_tahajjud_days_v1', JSON.stringify(tahajjudDoneDays));
    } catch {
      // ignore
    }
  }, [tahajjudDoneDays]);

  useEffect(() => {
    try {
      localStorage.setItem('maalem_ramadan_dhikr_counts_v1', JSON.stringify(dhikrCounts));
    } catch {
      // ignore
    }
  }, [dhikrCounts]);

  useEffect(() => {
    try {
      localStorage.setItem('maalem_ramadan_last_ten_v1', JSON.stringify(lastTenChecklist));
    } catch {
      // ignore
    }
  }, [lastTenChecklist]);

  useEffect(() => {
    try {
      localStorage.setItem('maalem_ramadan_water_cups_v1', String(waterCupsCount));
    } catch {
      // ignore
    }
  }, [waterCupsCount]);

  const completedPrepCount = useMemo(
    () => PREP_CHECKLIST_ITEMS.filter((item) => Boolean(prepChecks[item.id])).length,
    [prepChecks]
  );

  const completedKhatmaDays = useMemo(() => {
    let count = 0;
    for (let d = 1; d <= 30; d++) {
      if (khatmaProgress[`day-${d}-done`]) count++;
    }
    return count;
  }, [khatmaProgress]);

  const selectedSermon = useMemo(
    () => RAMADAN_SERMONS_30.find((s) => s.day === selectedSermonDay) || RAMADAN_SERMONS_30[0],
    [selectedSermonDay]
  );

  const [charityDone, setCharityDone] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('maalem_ramadan_charity_done_v1');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [charityLog, setCharityLog] = useState<Array<{ id: string; title: string; kind: 'money' | 'food' | 'kindness' | 'volunteer'; amountDzd: number; date: string }>>(() => {
    try {
      const raw = localStorage.getItem('maalem_ramadan_charity_log_v1');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [newCharityTitle, setNewCharityTitle] = useState('');
  const [newCharityKind, setNewCharityKind] = useState<'money' | 'food' | 'kindness' | 'volunteer'>('money');
  const [newCharityAmount, setNewCharityAmount] = useState('');

  const toggleCharityDone = (id: string) => {
    setCharityDone((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem('maalem_ramadan_charity_done_v1', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const addCharityEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCharityTitle.trim()) return;
    const item = {
      id: `ch-${Date.now().toString(36)}`,
      title: newCharityTitle.trim(),
      kind: newCharityKind,
      amountDzd: Math.max(0, Number(newCharityAmount) || 0),
      date: new Date().toLocaleDateString('en-GB'),
    };
    const next = [item, ...charityLog];
    setCharityLog(next);
    try {
      localStorage.setItem('maalem_ramadan_charity_log_v1', JSON.stringify(next));
    } catch {
      // ignore
    }
    setNewCharityTitle('');
    setNewCharityAmount('');
  };

  const deleteCharityEntry = (id: string) => {
    const next = charityLog.filter((item) => item.id !== id);
    setCharityLog(next);
    try {
      localStorage.setItem('maalem_ramadan_charity_log_v1', JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const totalCharityDzd = useMemo(
    () => charityLog.reduce((sum, item) => sum + (item.amountDzd || 0), 0),
    [charityLog]
  );

  const tabs: { id: RamadanTabId; label: string; icon: React.ReactNode }[] = [
    { id: 'prep', label: language === 'ar' ? 'الاستعداد والفقه' : 'Preparation', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'khatma', label: language === 'ar' ? 'جدول الختمة' : '30-Day Khatma', icon: <BookOpenCheck className="w-4 h-4" /> },
    { id: 'charity', label: language === 'ar' ? 'الأعمال الخيرية والصدقات' : 'Charity & Good Deeds', icon: <HeartHandshake className="w-4 h-4" /> },
    { id: 'night_prayers', label: language === 'ar' ? 'التراويح والتهجد' : 'Taraweeh & Tahajjud', icon: <Moon className="w-4 h-4" /> },
    { id: 'last_ten', label: language === 'ar' ? 'العشر الأواخر وليلة القدر' : 'Last 10 Nights', icon: <Star className="w-4 h-4" /> },
    { id: 'adhkar', label: language === 'ar' ? 'الأذكار والدعاء' : 'Ramadan Adhkar', icon: <HeartHandshake className="w-4 h-4" /> },
    { id: 'sermons', label: language === 'ar' ? '30 موعظة يومية' : '30 Daily Sermons', icon: <ScrollText className="w-4 h-4" /> },
    { id: 'health_fatwas', label: language === 'ar' ? 'الصحة و12 فتوى' : 'Health & Fatwas', icon: <HeartPulse className="w-4 h-4" /> },
    { id: 'zakat_fitr', label: language === 'ar' ? 'زكاة الفطر والفدية' : 'Zakat al-Fitr', icon: <Calculator className="w-4 h-4" /> },
  ];

  const totalZakatFitr = Math.max(0, familyMembersCount) * Math.max(0, fitrUnitPriceDzd);
  const totalFidyah = Math.max(0, fidyahDaysCount) * Math.max(0, fidyahUnitPriceDzd);

  return (
    <div dir={language === 'ar' ? 'rtl' : 'ltr'} className="space-y-4">
      {/* Header Banner */}
      <div
        className="rounded-3xl p-5 sm:p-6 text-white relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #064E3B 0%, #0F766E 52%, #B45309 100%)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-amber-200 text-xs font-bold">
              <Moon className="w-4 h-4" />
              <span>{language === 'ar' ? 'واحة الشهر الفضيل المتكاملة' : 'Complete Ramadan Sanctuary'}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              {language === 'ar' ? 'ركن شهر رمضان المبارك' : 'Blessed Month of Ramadan Corner'}
            </h2>
            <p className="text-xs sm:text-sm text-white/90 max-w-2xl leading-relaxed">
              {language === 'ar'
                ? 'برنامج عملي متكامل للاستعداد لرمضان، متابعة الختمة اليومية، التراويح والتهجد، أذكار السحور والإفطار وليلة القدر، 30 موعظة يومية كاملة وحاسبة زكاة الفطر.'
                : 'Complete Ramadan preparation guide, 30-day Khatma planner, Taraweeh & Tahajjud, Adhkar, 30 daily sermons, and Zakat al-Fitr calculator.'}
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 shrink-0">
            <div className="rounded-2xl bg-white/12 px-3 py-2 text-center backdrop-blur-xs">
              <div className="text-[11px] text-amber-100">الاستعداد</div>
              <div className="text-base font-extrabold tabular-nums">
                {formatDigits(completedPrepCount)}/{formatDigits(PREP_CHECKLIST_ITEMS.length)}
              </div>
            </div>
            <div className="rounded-2xl bg-white/12 px-3 py-2 text-center backdrop-blur-xs">
              <div className="text-[11px] text-amber-100">أيام الختمة</div>
              <div className="text-base font-extrabold tabular-nums">
                {formatDigits(completedKhatmaDays)}/30
              </div>
            </div>
            <div className="rounded-2xl bg-white/12 px-3 py-2 text-center backdrop-blur-xs">
              <div className="text-[11px] text-amber-100">ليالي التهجد</div>
              <div className="text-base font-extrabold tabular-nums">
                {formatDigits(tahajjudDoneDays.length)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Daily Ramadan Worship Tracker + Quick Jumps */}
      <div
        className="rounded-3xl p-4 sm:p-5 space-y-3"
        style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
            <h3 className="text-sm sm:text-base font-extrabold" style={{ color: 'var(--text-primary)' }}>
              {language === 'ar' ? 'متابع عبادات اليوم الرمضانية' : "Today's Ramadan Worship Tracker"}
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <span
              className="px-2.5 py-0.5 rounded-full text-xs font-extrabold tabular-nums"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
            >
              {formatDigits(dailyIbadahDoneCount)} / {formatDigits(DAILY_IBADAH_ITEMS.length)} ({formatDigits(dailyIbadahPct)}%)
            </span>
            {dailyIbadahDoneCount > 0 && (
              <button
                type="button"
                onClick={() => setDailyIbadah({})}
                className="p-1.5 rounded-lg cursor-pointer"
                aria-label="تصفير متابع اليوم"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-muted)' }}
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="h-2 w-full rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${dailyIbadahPct}%`,
              background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-gold))',
            }}
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {DAILY_IBADAH_ITEMS.map((item) => {
            const done = Boolean(dailyIbadah[item.id]);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setDailyIbadah((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
                className="min-h-[40px] px-2.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold flex items-center gap-1.5 text-start transition-all cursor-pointer active:scale-97"
                style={{
                  backgroundColor: done ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                  color: done ? 'var(--accent-primary)' : 'var(--text-primary)',
                  border: `1px solid ${done ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                }}
              >
                {done ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
                ) : (
                  <Circle className="w-4 h-4 shrink-0 opacity-45" />
                )}
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-1" style={{ borderTop: '1px solid var(--border-subtle)' }}>
          <span className="text-[11px] font-bold me-1" style={{ color: 'var(--text-muted)' }}>
            انتقال سريع:
          </span>
          {[
            { id: 'khatma' as const, label: 'جدول الختمة' },
            { id: 'charity' as const, label: 'الأعمال الخيرية' },
            { id: 'night_prayers' as const, label: 'التراويح والتهجد' },
            { id: 'last_ten' as const, label: 'ليلة القدر' },
            { id: 'zakat_fitr' as const, label: 'زكاة الفطر' },
          ].map((q) => (
            <button
              key={q.id}
              type="button"
              onClick={() => setActiveTab(q.id)}
              className="px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer"
              style={{
                backgroundColor: 'var(--gold-soft)',
                color: 'var(--accent-gold)',
              }}
            >
              {q.label}
            </button>
          ))}
        </div>
      </div>

      {/* Section Navigation */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className="min-h-[44px] px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer"
              style={{
                backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
              }}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Preparation & Fiqh */}
      {activeTab === 'prep' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div
            className="lg:col-span-7 rounded-3xl p-5 space-y-3"
            style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base sm:text-lg font-extrabold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                <Flame className="w-5 h-5" style={{ color: 'var(--accent-gold)' }} />
                <span>خطة الاستعداد القلبي والعملي لرمضان</span>
              </h3>
              <span className="text-xs font-bold tabular-nums" style={{ color: 'var(--accent-primary)' }}>
                أنجزت {formatDigits(completedPrepCount)} من {formatDigits(PREP_CHECKLIST_ITEMS.length)}
              </span>
            </div>

            <div className="space-y-2.5">
              {PREP_CHECKLIST_ITEMS.map((item) => {
                const checked = Boolean(prepChecks[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPrepChecks((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
                    className="w-full text-start p-3.5 rounded-2xl flex items-start gap-3 transition-all cursor-pointer"
                    style={{
                      backgroundColor: checked ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                      border: `1px solid ${checked ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                    }}
                  >
                    <span className="mt-0.5 shrink-0" style={{ color: checked ? 'var(--accent-primary)' : 'var(--text-muted)' }}>
                      {checked ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                    </span>
                    <span className="space-y-1">
                      <span
                        className={`block text-sm font-bold ${checked ? 'line-through opacity-80' : ''}`}
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {item.title}
                      </span>
                      <span className="block text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        {item.desc}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className="lg:col-span-5 rounded-3xl p-5 space-y-3"
            style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
          >
            <h3 className="text-base sm:text-lg font-extrabold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <Compass className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
              <span>ملخص فقه الصيام الميسّر</span>
            </h3>
            <div className="space-y-3">
              {FASTING_FIQH_RULES.map((rule) => (
                <div
                  key={rule.title}
                  className="p-3.5 rounded-2xl space-y-1.5"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
                >
                  <div className="text-sm font-extrabold" style={{ color: 'var(--accent-primary)' }}>
                    {rule.title}
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {rule.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: 30-Day Khatma Schedule */}
      {activeTab === 'khatma' && (
        <div
          className="rounded-3xl p-5 space-y-4"
          style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base sm:text-lg font-extrabold" style={{ color: 'var(--text-primary)' }}>
                جدول ختم القرآن الكريم في 30 يوماً
              </h3>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                اختر عدد الختمات المستهدفة وتابع ورد كل صلاة يوماً بيوم
              </p>
            </div>
            <div className="flex items-center gap-2">
              {([1, 2, 3] as const).map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setKhatmaGoalCount(cnt)}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                  style={{
                    backgroundColor: khatmaGoalCount === cnt ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                    color: khatmaGoalCount === cnt ? 'var(--accent-contrast)' : 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  {cnt === 1 ? 'ختمة واحدة (4 ص/صلاة)' : cnt === 2 ? 'ختمتان (8 ص/صلاة)' : '3 ختمات (12 ص/صلاة)'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {Array.from({ length: 30 }, (_, i) => i + 1).map((day) => {
              const key = `day-${day}-done`;
              const isDone = Boolean(khatmaProgress[key]);
              const pagesTarget = khatmaGoalCount * 20;
              return (
                <div
                  key={day}
                  className="p-3.5 rounded-2xl space-y-2.5"
                  style={{
                    backgroundColor: isDone ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                    border: `1px solid ${isDone ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold tabular-nums" style={{ color: 'var(--text-primary)' }}>
                      اليوم {formatDigits(day)} رمضان · الجزء {formatDigits(day)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setKhatmaProgress((p) => ({ ...p, [key]: !p[key] }))}
                      className="min-h-[36px] px-2.5 rounded-lg text-xs font-bold cursor-pointer"
                      style={{
                        backgroundColor: isDone ? 'var(--accent-primary)' : 'var(--bg-surface)',
                        color: isDone ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                      }}
                    >
                      {isDone ? 'تم الورد ✓' : 'تحديد كمنجز'}
                    </button>
                  </div>
                  <div className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                    النطاق الأساسي: {KEDMA_SURAH_NAMES[day - 1]} · ({formatDigits(pagesTarget)} صفحة)
                  </div>
                  <div className="grid grid-cols-5 gap-1">
                    {['فجر', 'ظهر', 'عصر', 'مغرب', 'عشاء'].map((salat) => {
                      const skey = `day-${day}-${salat}`;
                      const checked = Boolean(khatmaProgress[skey]);
                      return (
                        <button
                          key={salat}
                          type="button"
                          onClick={() => setKhatmaProgress((p) => ({ ...p, [skey]: !p[skey] }))}
                          className="min-h-[34px] rounded-lg text-[11px] font-bold cursor-pointer transition-colors"
                          style={{
                            backgroundColor: checked ? 'var(--accent-primary)' : 'var(--bg-surface)',
                            color: checked ? 'var(--accent-contrast)' : 'var(--text-muted)',
                          }}
                        >
                          {salat}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 3: Taraweeh, Tahajjud & I'tikaf */}
      {activeTab === 'night_prayers' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div
            className="rounded-3xl p-5 space-y-4"
            style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
          >
            <h3 className="text-base sm:text-lg font-extrabold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <Moon className="w-5 h-5" style={{ color: 'var(--accent-gold)' }} />
              <span>عداد صلاة التراويح الليلة</span>
            </h3>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              اختر سنتك اليومية في التراويح مع صلاة الشفع والوتر في الختام.
            </p>
            <div className="grid grid-cols-4 gap-2">
              {[8, 10, 20, 23].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setTaraweehRakat(r)}
                  className="min-h-[48px] rounded-2xl text-sm font-extrabold tabular-nums cursor-pointer"
                  style={{
                    backgroundColor: taraweehRakat === r ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                    color: taraweehRakat === r ? 'var(--accent-contrast)' : 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  {formatDigits(r)} ركعة
                </button>
              ))}
            </div>

            <div className="pt-2 space-y-2">
              <div className="text-sm font-extrabold" style={{ color: 'var(--text-primary)' }}>
                متابعة التهجد في العشر الأواخر (ليالي 21–30)
              </div>
              <div className="grid grid-cols-5 gap-2">
                {[21, 22, 23, 24, 25, 26, 27, 28, 29, 30].map((night) => {
                  const isOdd = night % 2 === 1;
                  const done = tahajjudDoneDays.includes(night);
                  return (
                    <button
                      key={night}
                      type="button"
                      onClick={() =>
                        setTahajjudDoneDays((prev) =>
                          prev.includes(night) ? prev.filter((x) => x !== night) : [...prev, night]
                        )
                      }
                      className="min-h-[54px] p-2 rounded-2xl flex flex-col items-center justify-center text-xs font-bold tabular-nums cursor-pointer"
                      style={{
                        backgroundColor: done ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                        color: done ? 'var(--accent-contrast)' : 'var(--text-primary)',
                        border: `1px solid ${isOdd ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
                      }}
                    >
                      <span>ليلة {formatDigits(night)}</span>
                      <span className="text-[10px] opacity-80">{isOdd ? 'وترية ★' : done ? 'أُحييت' : 'تهجد'}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div
            className="rounded-3xl p-5 space-y-3"
            style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
          >
            <h3 className="text-base sm:text-lg font-extrabold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <Clock className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
              <span>برنامج الثلث الأخير والاعتكاف</span>
            </h3>
            <div className="space-y-2.5">
              {[
                {
                  slot: 'الاستيقاظ قبل الفجر بساعة',
                  detail: 'وضوء وإحياء سنن التهجد بركعتين خفيفتين ثم تطويل القراءة والركوع والسجود.',
                },
                {
                  slot: 'سحر الاستغفار والذكر (20 دقيقة)',
                  detail: 'قال تعالى: ﴿وَالْمُسْتَغْفِرِينَ بِالْأَسْحَارِ﴾ — الاستغفار والصلاة على النبي ﷺ والدعاء بالعتق من النار.',
                },
                {
                  slot: 'آداب الاعتكاف الشرعي',
                  detail: 'النية الخالصة، ملازمة المسجد، ترك المراء وكثرة الكلام فيما لا يعني، والاشتغال بالقرآن والدعاء والذكر.',
                },
                {
                  slot: 'تنبيهات السحور والتراويح المدمجة',
                  detail: 'يمكنك تفعيل وضبط منبه السحور ومنبه التراويح التلقائي من شاشة التنبيهات والمنبه الإسلامي.',
                },
              ].map((item) => (
                <div
                  key={item.slot}
                  className="p-3.5 rounded-2xl space-y-1"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
                >
                  <div className="text-sm font-bold" style={{ color: 'var(--accent-primary)' }}>
                    {item.slot}
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Suhoor, Iftar, Laylat al-Qadr & Eid Adhkar */}
      {activeTab === 'adhkar' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {RAMADAN_ADHKAR.map((item) => {
            const count = dhikrCounts[item.id] || 0;
            const reached = count >= item.target;
            return (
              <div
                key={item.id}
                className="rounded-3xl p-4 sm:p-5 flex flex-col justify-between gap-3"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: `1px solid ${reached ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                }}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold" style={{ color: 'var(--accent-gold)' }}>
                      {item.category}
                    </span>
                    <span className="text-xs tabular-nums font-bold" style={{ color: 'var(--text-muted)' }}>
                      {formatDigits(count)} / {formatDigits(item.target)}
                    </span>
                  </div>
                  <h4 className="text-sm sm:text-base font-extrabold" style={{ color: 'var(--text-primary)' }}>
                    {item.title}
                  </h4>
                  <p className="text-base sm:text-lg leading-loose font-serif" style={{ color: 'var(--text-primary)' }}>
                    {item.arabic}
                  </p>
                  <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {item.source}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setDhikrCounts((prev) => ({ ...prev, [item.id]: (prev[item.id] || 0) + 1 }))}
                    className="flex-1 min-h-[44px] rounded-xl text-xs sm:text-sm font-bold cursor-pointer transition-transform active:scale-98"
                    style={{
                      backgroundColor: reached ? 'var(--accent-soft)' : 'var(--accent-primary)',
                      color: reached ? 'var(--accent-primary)' : 'var(--accent-contrast)',
                    }}
                  >
                    {reached ? `تمت السنة (${formatDigits(count)})` : `تسبيح / قراءة (${formatDigits(count)})`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDhikrCounts((prev) => ({ ...prev, [item.id]: 0 }))}
                    aria-label="إعادة العداد"
                    className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center cursor-pointer"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-secondary)' }}
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 5: 30 Full Daily Ramadan Sermons */}
      {activeTab === 'sermons' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div
            className="lg:col-span-4 rounded-3xl p-4 space-y-2 max-h-[540px] overflow-y-auto"
            style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
          >
            <h3 className="text-sm font-extrabold px-1" style={{ color: 'var(--text-primary)' }}>
              فهرس 30 موعظة رمضانية
            </h3>
            <div className="space-y-1.5">
              {RAMADAN_SERMONS_30.map((sermon) => {
                const selected = sermon.day === selectedSermon.day;
                return (
                  <button
                    key={sermon.day}
                    type="button"
                    onClick={() => setSelectedSermonDay(sermon.day)}
                    className="w-full text-start p-3 rounded-2xl transition-colors cursor-pointer"
                    style={{
                      backgroundColor: selected ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                      color: selected ? 'var(--accent-contrast)' : 'var(--text-primary)',
                    }}
                  >
                    <div className="text-xs font-bold opacity-85 tabular-nums">
                      اليوم {formatDigits(sermon.day)} · {sermon.theme}
                    </div>
                    <div className="text-sm font-extrabold leading-snug mt-0.5">{sermon.title}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className="lg:col-span-8 rounded-3xl p-5 sm:p-6 space-y-4"
            style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold" style={{ color: 'var(--accent-gold)' }}>
                موعظة اليوم {formatDigits(selectedSermon.day)} من رمضان · {selectedSermon.theme}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={selectedSermon.day <= 1}
                  onClick={() => setSelectedSermonDay((d) => Math.max(1, d - 1))}
                  className="min-h-[38px] px-3 rounded-xl text-xs font-bold disabled:opacity-40 cursor-pointer"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                >
                  السابقة
                </button>
                <button
                  type="button"
                  disabled={selectedSermon.day >= 30}
                  onClick={() => setSelectedSermonDay((d) => Math.min(30, d + 1))}
                  className="min-h-[38px] px-3 rounded-xl text-xs font-bold disabled:opacity-40 cursor-pointer"
                  style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                >
                  التالية
                </button>
              </div>
            </div>

            <h3 className="text-xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
              {selectedSermon.title}
            </h3>

            <div
              className="p-4 rounded-2xl text-base font-serif font-bold leading-relaxed"
              style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
            >
              {selectedSermon.ayahOrHadith}
            </div>

            <div className="space-y-3">
              {selectedSermon.paragraphs.map((p, idx) => (
                <p key={idx} className="text-sm sm:text-base leading-loose" style={{ color: 'var(--text-primary)' }}>
                  {p}
                </p>
              ))}
            </div>

            <div
              className="p-4 rounded-2xl space-y-1"
              style={{ backgroundColor: 'var(--accent-soft)', border: '1px solid var(--accent-primary)' }}
            >
              <div className="text-xs font-extrabold" style={{ color: 'var(--accent-primary)' }}>
                التطبيق العملي لهذا اليوم:
              </div>
              <div className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                {selectedSermon.dailyAction}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4B: Last 10 Nights & Laylat al-Qadr Planner */}
      {activeTab === 'last_ten' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div
              className="lg:col-span-6 rounded-3xl p-5 space-y-4"
              style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base sm:text-lg font-extrabold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                  <Star className="w-5 h-5" style={{ color: 'var(--accent-gold)' }} />
                  <span>خطة تحري ليلة القدر والليالي الوترية</span>
                </h3>
                <span className="text-xs font-extrabold tabular-nums" style={{ color: 'var(--accent-primary)' }}>
                  {formatDigits([21, 23, 25, 27, 29].filter((n) => lastTenChecklist[`odd-${n}`]).length)}/5 ليالٍ
                </span>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                «تحروا ليلة القدر في الوتر من العشر الأواخر من رمضان». فعّل كل ليلة تحييها بالتراويح والتهجد والصدقة والدعاء:
              </p>

              <div className="space-y-2">
                {[
                  { night: 21, note: 'أول الليالي الوترية — بداية شد المئزر والانقطاع للطاعة' },
                  { night: 23, note: 'من أرجى الأوتار — كثرة الاستغفار والذكر وصدقة السر' },
                  { night: 25, note: 'نصف العشر الأواخر — إطالة التهجد والدعاء للوالدين والأمة' },
                  { night: 27, note: 'أشهر الأوتار رجاءً — ليلة العتق والتضرع وختم الورد' },
                  { night: 29, note: 'ختام الليالي الوترية — حسن الخاتمة وسؤال الله القبول' },
                ].map((row) => {
                  const key = `odd-${row.night}`;
                  const done = Boolean(lastTenChecklist[key]);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setLastTenChecklist((p) => ({ ...p, [key]: !p[key] }))}
                      className="w-full text-start p-3.5 rounded-2xl flex items-start gap-3 transition cursor-pointer"
                      style={{
                        backgroundColor: done ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                        border: `1px solid ${done ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                      }}
                    >
                      <span className="mt-0.5 shrink-0" style={{ color: done ? 'var(--accent-primary)' : 'var(--text-muted)' }}>
                        {done ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                      </span>
                      <span className="space-y-0.5">
                        <span className="block text-sm font-extrabold" style={{ color: 'var(--text-primary)' }}>
                          ليلة {formatDigits(row.night)} رمضان
                        </span>
                        <span className="block text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                          {row.note}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <div
                className="p-4 rounded-2xl space-y-2"
                style={{ backgroundColor: 'var(--gold-soft)', border: '1px solid var(--accent-gold)' }}
              >
                <div className="text-xs font-extrabold" style={{ color: 'var(--accent-gold)' }}>
                  علامات ليلة القدر وآداب إحياؤها
                </div>
                <ul className="space-y-1.5 text-xs leading-relaxed list-disc ps-4" style={{ color: 'var(--text-primary)' }}>
                  {LAYLAT_AL_QADR_SIGNS.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div
              className="lg:col-span-6 rounded-3xl p-5 space-y-3"
              style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
            >
              <h3 className="text-base sm:text-lg font-extrabold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                <Clock className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
                <span>الجدول الزمني لإحياء الليلة كاملة</span>
              </h3>
              <div className="space-y-2.5">
                {LAST_TEN_SCHEDULE.map((item, i) => {
                  const slotKey = `slot-${i}`;
                  const checked = Boolean(lastTenChecklist[slotKey]);
                  return (
                    <div
                      key={item.slot}
                      className="p-3.5 rounded-2xl flex items-start justify-between gap-3"
                      style={{
                        backgroundColor: checked ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                        border: `1px solid ${checked ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                      }}
                    >
                      <div className="space-y-1">
                        <div className="text-xs font-extrabold" style={{ color: 'var(--accent-gold)' }}>
                          {item.slot}
                        </div>
                        <div className="text-sm font-extrabold" style={{ color: 'var(--text-primary)' }}>
                          {item.title}
                        </div>
                        <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                          {item.desc}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setLastTenChecklist((p) => ({ ...p, [slotKey]: !p[slotKey] }))}
                        className="min-h-[36px] px-3 rounded-xl text-xs font-bold shrink-0 cursor-pointer"
                        style={{
                          backgroundColor: checked ? 'var(--accent-primary)' : 'var(--bg-surface)',
                          color: checked ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        {checked ? 'تم ✓' : 'تحديد'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 6B: Healthy Fasting, 8-Cup Hydration Tracker & 12 Ramadan Fatwas */}
      {activeTab === 'health_fatwas' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div
            className="lg:col-span-5 rounded-3xl p-5 space-y-4"
            style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base sm:text-lg font-extrabold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                <Droplets className="w-5 h-5 text-sky-500" />
                <span>متابع شرب الماء والتغذية الصحية</span>
              </h3>
              <span className="text-xs font-extrabold tabular-nums text-sky-600 dark:text-sky-400">
                {formatDigits(waterCupsCount)} / 8 أكواب
              </span>
            </div>

            <div className="p-4 rounded-2xl space-y-3" style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}>
              <div className="grid grid-cols-4 gap-2">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((cup) => {
                  const filled = waterCupsCount >= cup;
                  return (
                    <button
                      key={cup}
                      type="button"
                      onClick={() => setWaterCupsCount(filled && waterCupsCount === cup ? cup - 1 : cup)}
                      className="min-h-[46px] rounded-xl text-xs font-extrabold flex flex-col items-center justify-center gap-0.5 transition cursor-pointer"
                      style={{
                        backgroundColor: filled ? '#0284C7' : 'var(--bg-surface)',
                        color: filled ? '#FFFFFF' : 'var(--text-secondary)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <Droplets className="w-4 h-4" />
                      <span className="tabular-nums">كوب {formatDigits(cup)}</span>
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {waterCupsCount >= 8 ? 'ممتاز! أكملت حاجة جسمك اليومية من الماء.' : 'اضغط على الأكواب من الإفطار حتى السحور'}
                </span>
                <button
                  type="button"
                  onClick={() => setWaterCupsCount(0)}
                  className="min-h-[34px] px-3 rounded-xl text-xs font-bold cursor-pointer"
                  style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-muted)' }}
                >
                  تصفير
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              {RAMADAN_HEALTH_TIPS.map((tip) => (
                <div
                  key={tip.phase}
                  className="p-3.5 rounded-2xl space-y-1"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
                >
                  <div className="text-xs font-extrabold" style={{ color: 'var(--accent-primary)' }}>
                    {tip.phase}
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {tip.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div
            className="lg:col-span-7 rounded-3xl p-5 space-y-3"
            style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
          >
            <h3 className="text-base sm:text-lg font-extrabold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <HelpCircle className="w-5 h-5" style={{ color: 'var(--accent-gold)' }} />
              <span>أشهر 12 فتوى ومسألة فقهية للصائم</span>
            </h3>
            <div className="space-y-2 max-h-[560px] overflow-y-auto pe-1">
              {RAMADAN_FATWAS_12.map((item, idx) => {
                const open = openFatwaIdx === idx;
                return (
                  <div
                    key={item.q}
                    className="rounded-2xl overflow-hidden"
                    style={{
                      backgroundColor: open ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                      border: `1px solid ${open ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFatwaIdx(open ? -1 : idx)}
                      className="w-full text-start px-4 py-3 text-xs sm:text-sm font-extrabold flex items-center justify-between gap-2 cursor-pointer"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      <span>{item.q}</span>
                      <span className="text-xs shrink-0" style={{ color: 'var(--accent-primary)' }}>
                        {open ? '−' : '+'}
                      </span>
                    </button>
                    {open && (
                      <div className="px-4 pb-3.5 space-y-1.5">
                        <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                          {item.a}
                        </p>
                        <div className="text-[11px] font-bold" style={{ color: 'var(--accent-gold)' }}>
                          المرجع: {item.ref}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tab 6: Zakat al-Fitr & Fidyah Calculator */}
      {activeTab === 'zakat_fitr' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            className="rounded-3xl p-5 space-y-4"
            style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
          >
            <div className="flex items-center gap-2">
              <Utensils className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
              <h3 className="text-base sm:text-lg font-extrabold" style={{ color: 'var(--text-primary)' }}>
                حاسبة زكاة الفطر
              </h3>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              مقدارها صاع من غالب قوت البلد (قرابة 2.5 إلى 3 كغ من الدقيق أو السميد أو القمح أو التمر)، وتُخرج عن الصغير والكبير والذكر والأنثى قبل صلاة العيد.
            </p>

            <div className="flex flex-wrap gap-1.5">
              {[150, 200, 250].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setFitrUnitPriceDzd(preset)}
                  className="min-h-[34px] px-3 rounded-xl text-xs font-bold tabular-nums cursor-pointer"
                  style={{
                    backgroundColor: fitrUnitPriceDzd === preset ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                    color: fitrUnitPriceDzd === preset ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  تقدير الفرد: {formatDigits(preset)} دج
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1 text-xs font-bold block" style={{ color: 'var(--text-primary)' }}>
                <span>عدد أفراد الأسرة المعالين</span>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={familyMembersCount}
                  onChange={(e) => setFamilyMembersCount(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full min-h-[44px] px-3 rounded-xl text-sm tabular-nums outline-none"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
                />
              </label>

              <label className="space-y-1 text-xs font-bold block" style={{ color: 'var(--text-primary)' }}>
                <span>قيمة الفرد الواحد (دج أو العملة المحلية)</span>
                <input
                  type="number"
                  min={1}
                  value={fitrUnitPriceDzd}
                  onChange={(e) => setFitrUnitPriceDzd(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full min-h-[44px] px-3 rounded-xl text-sm tabular-nums outline-none"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
                />
              </label>
            </div>

            <div
              className="p-4 rounded-2xl flex items-center justify-between gap-3"
              style={{ backgroundColor: 'var(--accent-soft)', border: '1px solid var(--accent-primary)' }}
            >
              <div>
                <div className="text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
                  إجمالي زكاة الفطر المستحقة
                </div>
                <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  عيناً: قرابة {formatDigits((familyMembersCount * 2.5).toFixed(1))} كغ من القوت
                </div>
              </div>
              <div className="text-2xl font-black tabular-nums" style={{ color: 'var(--accent-primary)' }}>
                {formatDigits(totalZakatFitr.toLocaleString())} دج
              </div>
            </div>
          </div>

          <div
            className="rounded-3xl p-5 space-y-4"
            style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
          >
            <div className="flex items-center gap-2">
              <Sun className="w-5 h-5" style={{ color: 'var(--accent-gold)' }} />
              <h3 className="text-base sm:text-lg font-extrabold" style={{ color: 'var(--text-primary)' }}>
                حاسبة فدية الصيام (للعاجز عجزاً دائماً)
              </h3>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              لمن يعجز عن الصيام عجزاً مزمناً لا يُرجى زواله كالشيخ الكبير والمريض بمرض دائم؛ يُطعم عن كل يوم مسكيناً.
            </p>

            <div className="flex flex-wrap gap-1.5">
              {[200, 300, 400].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setFidyahUnitPriceDzd(preset)}
                  className="min-h-[34px] px-3 rounded-xl text-xs font-bold tabular-nums cursor-pointer"
                  style={{
                    backgroundColor: fidyahUnitPriceDzd === preset ? 'var(--accent-gold)' : 'var(--bg-surface-alt)',
                    color: fidyahUnitPriceDzd === preset ? '#FFFFFF' : 'var(--text-secondary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  تقدير الوجبة: {formatDigits(preset)} دج
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1 text-xs font-bold block" style={{ color: 'var(--text-primary)' }}>
                <span>عدد الأيام المفطرة بعذر دائم</span>
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={fidyahDaysCount}
                  onChange={(e) => setFidyahDaysCount(Math.max(0, Math.min(30, Number(e.target.value) || 0)))}
                  className="w-full min-h-[44px] px-3 rounded-xl text-sm tabular-nums outline-none"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
                />
              </label>

              <label className="space-y-1 text-xs font-bold block" style={{ color: 'var(--text-primary)' }}>
                <span>تكلفة إطعام المسكين الواحد لليوم</span>
                <input
                  type="number"
                  min={0}
                  value={fidyahUnitPriceDzd}
                  onChange={(e) => setFidyahUnitPriceDzd(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full min-h-[44px] px-3 rounded-xl text-sm tabular-nums outline-none"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
                />
              </label>
            </div>

            <div
              className="p-4 rounded-2xl flex items-center justify-between gap-3"
              style={{ backgroundColor: 'var(--gold-soft)', border: '1px solid var(--accent-gold)' }}
            >
              <div>
                <div className="text-xs font-bold" style={{ color: 'var(--accent-gold)' }}>
                  إجمالي الفدية المستحقة
                </div>
                <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  إطعام {formatDigits(fidyahDaysCount)} مسكيناً بوجبة مشبعة
                </div>
              </div>
              <div className="text-2xl font-black tabular-nums" style={{ color: 'var(--accent-gold)' }}>
                {formatDigits(totalFidyah.toLocaleString())} دج
              </div>
            </div>
          </div>
        </div>
      )}
      {activeTab === 'charity' && (
        <div className="space-y-4">
          {/* Charity Summary KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-2xl p-4 border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
              <div className="text-xs font-bold" style={{ color: 'var(--text-muted)' }}>أعمال الخير المنجزة</div>
              <div className="text-2xl font-black tabular-nums mt-1" style={{ color: 'var(--accent-primary)' }}>
                {formatDigits(charityDone.length)} / {formatDigits(10)}
              </div>
            </div>
            <div className="rounded-2xl p-4 border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
              <div className="text-xs font-bold" style={{ color: 'var(--text-muted)' }}>مجموع الصدقات المسجلة</div>
              <div className="text-2xl font-black tabular-nums mt-1" style={{ color: 'var(--accent-gold)' }}>
                {formatDigits(totalCharityDzd.toLocaleString('en-US'))} دج
              </div>
            </div>
            <div className="rounded-2xl p-4 border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
              <div className="text-xs font-bold" style={{ color: 'var(--text-muted)' }}>عدد المبادرات الموثقة</div>
              <div className="text-2xl font-black tabular-nums mt-1" style={{ color: 'var(--text-primary)' }}>
                {formatDigits(charityLog.length)}
              </div>
            </div>
          </div>

          {/* Daily Charity & Good Deeds Checklist */}
          <div className="rounded-3xl p-5 space-y-3 border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
            <div>
              <h3 className="text-base font-extrabold" style={{ color: 'var(--text-primary)' }}>
                قائمة الأعمال الخيرية والصدقات الرمضانية
              </h3>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                قال ﷺ: «مَن فَطَّرَ صَائِماً كَانَ لَهُ مِثْلُ أَجْرِهِ». علّم على ما أنجزته اليوم لتثبيت الأثر.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[
                { id: 'ch_iftar', title: 'إفطار صائم ولو بتمرات وماء', desc: 'المساهمة في مائدة رحمن أو إهداء وجبة لجار أو عامل.' },
                { id: 'ch_secret', title: 'صدقة السر اليومية', desc: 'إخراج مبلغ يسير لا يعلم به إلا الله لإطفاء غضب الرب.' },
                { id: 'ch_basket', title: 'المشاركة في سلة غذائية / قفة رمضان', desc: 'تجهيز مواد أساسية لعائلة متعففة في الحي أو البلدية.' },
                { id: 'ch_kinship', title: 'صلة رحم واتصال مطمئن', desc: 'الاتصال بأرحامك وزيارة الوالدين وإدخال السرور عليهم.' },
                { id: 'ch_neighbor', title: 'تفقد جار أو مريض', desc: 'السؤال عن أحوال الجيران وزيارة مريض أو إهداء طبق طعام.' },
                { id: 'ch_orphan', title: 'مساعدة يتيم أو أرملة', desc: 'كسوة عيد، مصروف دراسي، أو دعم مادي بكرامة وستر.' },
                { id: 'ch_water', title: 'سقي الماء أو توفير قارورات للمسجد', desc: 'من أفضل الصدقات في رمضان وفي أيام الحر والقيام.' },
                { id: 'ch_quran', title: 'وقف مصحف أو نشر علم نافع', desc: 'صدقة جارية يستمر أجرها بعد الشهر الفضيل بإذن الله.' },
                { id: 'ch_forgive', title: 'العفو وتصفية القلب من الخصام', desc: 'أعظم جود رمضاني أن تعفو عمّن ظلمك وتصل من قطعك.' },
                { id: 'ch_duaghaib', title: 'الدعاء للمسلمين والمستضعفين بظهر الغيب', desc: 'تأمين الملائكة: ولك بمثله.' },
              ].map((item) => {
                const done = charityDone.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleCharityDone(item.id)}
                    className="text-start rounded-2xl p-3.5 border flex items-start gap-3 transition cursor-pointer"
                    style={{
                      backgroundColor: done ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                      borderColor: done ? 'var(--accent-primary)' : 'var(--border-subtle)',
                    }}
                  >
                    {done ? (
                      <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--accent-primary)' }} />
                    ) : (
                      <Circle className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--text-muted)' }} />
                    )}
                    <div className="min-w-0">
                      <div className={`text-xs font-extrabold ${done ? 'line-through opacity-80' : ''}`} style={{ color: 'var(--text-primary)' }}>
                        {item.title}
                      </div>
                      <div className="text-[11px] mt-0.5 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        {item.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Personal Charity Bank / Log */}
          <div className="rounded-3xl p-5 space-y-4 border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
            <h3 className="text-base font-extrabold" style={{ color: 'var(--text-primary)' }}>
              دفتر الصدقات والمبادرات الشخصية (محفوظ على جهازك)
            </h3>
            <form onSubmit={addCharityEntry} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <input
                type="text"
                value={newCharityTitle}
                onChange={(e) => setNewCharityTitle(e.target.value)}
                placeholder="مثال: قفة رمضان لأسرة / وجبة إفطار / صدقة سر"
                className="sm:col-span-5 min-h-[42px] px-3 rounded-xl text-xs border outline-none"
                style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
              <select
                value={newCharityKind}
                onChange={(e) => setNewCharityKind(e.target.value as 'money' | 'food' | 'kindness' | 'volunteer')}
                className="sm:col-span-2 min-h-[42px] px-2.5 rounded-xl text-xs font-bold border outline-none"
                style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              >
                <option value="money">صدقة مالية</option>
                <option value="food">إطعام</option>
                <option value="kindness">جبر خاطر</option>
                <option value="volunteer">تطوع</option>
              </select>
              <input
                type="number"
                min={0}
                value={newCharityAmount}
                onChange={(e) => setNewCharityAmount(e.target.value)}
                placeholder="المبلغ دج (اختياري)"
                className="sm:col-span-3 min-h-[42px] px-3 rounded-xl text-xs tabular-nums border outline-none"
                style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
              <button
                type="submit"
                className="sm:col-span-2 min-h-[42px] px-3 rounded-xl text-xs font-extrabold cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
              >
                تسجيل
              </button>
            </form>

            {charityLog.length === 0 ? (
              <div className="text-xs text-center py-6 opacity-75" style={{ color: 'var(--text-muted)' }}>
                لم تسجل أي مبادرة بعد — ابدأ بأبسط عمل خير اليوم واجعلها عادة طوال الشهر الكريم.
              </div>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {charityLog.map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-2xl px-3.5 py-2.5 border flex items-center justify-between gap-3"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                        {entry.title}
                      </div>
                      <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        {entry.kind === 'money' ? 'صدقة مالية' : entry.kind === 'food' ? 'إطعام صائم' : entry.kind === 'kindness' ? 'جبر خاطر' : 'عمل تطوعي'} · {formatDigits(entry.date)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {entry.amountDzd > 0 && (
                        <span className="text-xs font-black tabular-nums" style={{ color: 'var(--accent-gold)' }}>
                          {formatDigits(entry.amountDzd.toLocaleString('en-US'))} دج
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => deleteCharityEntry(entry.id)}
                        className="px-2 py-1 rounded-lg text-[10px] font-bold text-rose-500 border border-rose-500/30 cursor-pointer"
                      >
                        حذف
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
