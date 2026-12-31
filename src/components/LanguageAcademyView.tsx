import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  MessageSquare,
  RotateCcw,
  ScrollText,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';

type AcademyTrack = 'arabic' | 'tamazight' | 'french' | 'english' | 'spanish' | 'german' | 'turkish';
type AcademyMode = 'lessons' | 'dialogues' | 'grammar' | 'quiz';

interface LessonCard {
  id: string;
  symbol: string;
  title: string;
  phonetic: string;
  meaningAr: string;
  example: string;
  exampleMeaningAr: string;
  speechLang: string;
}

interface DialogueLine {
  speaker: string;
  phrase: string;
  pronunciation: string;
  meaningAr: string;
  speechLang: string;
}

interface GrammarPoint {
  title: string;
  rule: string;
  examples: string[];
}

interface QuizQuestion {
  id: string;
  promptAr: string;
  promptEn: string;
  options: string[];
  correctIdx: number;
  noteAr: string;
}

const TRACK_META: { id: AcademyTrack; label: string; sub: string; speechLang: string }[] = [
  { id: 'arabic', label: 'العربية والحركات', sub: 'أ ب ت · ـَ ـُ ـِ', speechLang: 'ar-SA' },
  { id: 'tamazight', label: 'الأمازيغية الشاوية/القبائلية', sub: 'ⴰ · ⴱ · ⵜ · تحيات', speechLang: 'ar-DZ' },
  { id: 'french', label: 'Français', sub: 'الفرنسية الميسّرة', speechLang: 'fr-FR' },
  { id: 'english', label: 'English', sub: 'الإنجليزية اليومية', speechLang: 'en-US' },
  { id: 'spanish', label: 'Español', sub: 'الإسبانية العملية', speechLang: 'es-ES' },
  { id: 'german', label: 'Deutsch', sub: 'الألمانية الأساسية', speechLang: 'de-DE' },
  { id: 'turkish', label: 'Türkçe', sub: 'التركية اليومية', speechLang: 'tr-TR' },
];

const LESSONS_BY_TRACK: Record<AcademyTrack, LessonCard[]> = {
  arabic: [
    { id: 'ar-fatha', symbol: 'بَ', title: 'الفتحة (ـَ)', phonetic: 'Ba', meaningAr: 'حركة قصيرة تُنطق بفتح الشفتين للأعلى فوق الحرف', example: 'كَتَبَ · قَرَأَ · ذَهَبَ', exampleMeaningAr: 'ثلاثي مفتوح الحروف يسهّل القراءة المقطعية', speechLang: 'ar-SA' },
    { id: 'ar-damma', symbol: 'بُ', title: 'الضمة (ـُ)', phonetic: 'Bou', meaningAr: 'حركة قصيرة تُنطق بضم الشفتين إلى الأمام', example: 'يَكْتُبُ · كُتُبٌ · رُسُلٌ', exampleMeaningAr: 'تظهر غالباً في الفعل المضارع والأسماء المضمومة', speechLang: 'ar-SA' },
    { id: 'ar-kasra', symbol: 'بِ', title: 'الكسرة (ـِ)', phonetic: 'Bi', meaningAr: 'حركة قصيرة تُرسم أسفل الحرف وتُمال قليلاً للأسفل', example: 'عِلْمٌ · بِسْمِ · كِتَابٌ', exampleMeaningAr: 'تميّز حروف الجر والأسماء المكسورة', speechLang: 'ar-SA' },
    { id: 'ar-sukoon', symbol: 'أَبْ', title: 'السكون (ـْ)', phonetic: 'Ab', meaningAr: 'توقف لطيف دون حركة ويُقرأ مع الحرف المتحرك قبله', example: 'مَدْرَسَة · مَسْجِد · قَلْب', exampleMeaningAr: 'يشكّل المقطع الساكن في النطق العربي الصحيح', speechLang: 'ar-SA' },
    { id: 'ar-tanween', symbol: 'ـً ـٌ ـٍ', title: 'التنوين بالفتح والضم والكسر', phonetic: 'An / Un / In', meaningAr: 'نون ساكنة تُنطق آخر الاسم وتُكتب حركتين', example: 'نُوراً · قَلَمٌ · حَقٍّ', exampleMeaningAr: 'علامة أصيلة في الأسماء النكرة', speechLang: 'ar-SA' },
    { id: 'ar-shadda', symbol: 'بّ', title: 'الشدة (ـّ)', phonetic: 'Bb (Doublé)', meaningAr: 'حرفان متماثلان أُدغما معاً: الأول ساكن والثاني متحرك', example: 'رَبِّ · مُعَلِّم · شُكْراً', exampleMeaningAr: 'يُضغط على مخرج الحرف بمقدار حركتين', speechLang: 'ar-SA' },
  ],
  tamazight: [
    { id: 'tz-1', symbol: 'ⴰⵣⵓⵍ', title: 'التحية والترحيب (أزول)', phonetic: 'Azul / السّلام فـلّاون', meaningAr: 'كلمة الترحيب الأمازيغية الأصيلة في الجزائر والمغرب الكبير', example: 'Azul fellawen, amek tellam?', exampleMeaningAr: 'مرحباً بكم، كيف حالكم؟', speechLang: 'fr-FR' },
    { id: 'tz-2', symbol: 'ⵜⴰⵏⵎⵉⵔⵜ', title: 'الشكر والامتنان (تانميرت)', phonetic: 'Tanmirt / الصحيت', meaningAr: 'للتعبير عن الشكر والامتنان بعد تقديم خدمة أو مساعدة', example: 'Tanmirt a gma, Rebbi ad ak-ibarek.', exampleMeaningAr: 'شكراً يا أخي، بارك الله فيك.', speechLang: 'fr-FR' },
    { id: 'tz-3', symbol: 'ⵢⵉⵡⴻⵏ', title: 'الأعداد من 1 إلى 5', phonetic: 'Yiwen · Sin · Krad · Kuz · Semmus', meaningAr: 'أشهر الأعداد الأمازيغية المتداولة في الشاوية والقبائلية', example: 'Yiwen, Sin, Krad, Kuz, Semmus', exampleMeaningAr: 'واحد، اثنان، ثلاثة، أربعة، خمسة', speechLang: 'fr-FR' },
    { id: 'tz-4', symbol: 'ⵜⴰⴼⵓⴽⵜ', title: 'مفردات الطبيعة والأسرة', phonetic: 'Tafukt · Aman · Axxam', meaningAr: 'Tafukt (الشمس) · Aman (الماء) · Axxam (البيت) · Tamurt (الوطن)', example: 'Aman d tudert i yal yiwen.', exampleMeaningAr: 'الماء هو الحياة لكل إنسان.', speechLang: 'fr-FR' },
  ],
  french: [
    { id: 'fr-1', symbol: 'Bonjour', title: 'التحيات والتعارف اليومي', phonetic: 'بونجور / بونسوار', meaningAr: 'Bonjour (صباح الخير) · Bonsoir (مساء الخير) · Merci (شكراً)', example: 'Bonjour, comment allez-vous aujourd’hui ?', exampleMeaningAr: 'صباح الخير، كيف حالكم اليوم؟', speechLang: 'fr-FR' },
    { id: 'fr-2', symbol: 'Être / Avoir', title: 'الأفعال المساعدة الأساسية', phonetic: 'إيـتْر / أفوار', meaningAr: 'Je suis (أنا أكون) · J’ai (أنا أملك) — ركيزة كل الجمل الفرنسية', example: 'Je suis étudiant et j’ai un nouveau livre.', exampleMeaningAr: 'أنا طالب ولديّ كتاب جديد.', speechLang: 'fr-FR' },
    { id: 'fr-3', symbol: 'Articles', title: 'أدوات التعريف والتنكير', phonetic: 'لو / لا / لي — آن / أون', meaningAr: 'Le (مذكر) · La (مؤنث) · Les (جمع) · Un/Une (نكرة)', example: 'Le soleil brille sur la grande ville.', exampleMeaningAr: 'تشرق الشمس على المدينة الكبيرة.', speechLang: 'fr-FR' },
    { id: 'fr-4', symbol: 'Politesse', title: 'عبارات اللباقة في المحادثة', phonetic: 'سيل فو بلي / ديزولي', meaningAr: 'S’il vous plaît (من فضلك) · Excusez-moi (عذراً) · De rien (عفواً)', example: 'Merci beaucoup pour votre aide précieuse.', exampleMeaningAr: 'شكراً جزيلاً على مساعدتكم القيمة.', speechLang: 'fr-FR' },
  ],
  english: [
    { id: 'en-1', symbol: 'Greetings', title: 'التحيات والتقديم بالإنجليزية', phonetic: 'هَلو / غود مورنينغ', meaningAr: 'Good morning · Nice to meet you · How are you doing?', example: 'Hello! My name is Ahmed, nice to meet you.', exampleMeaningAr: 'مرحباً! اسمي أحمد، سُعدت بلقائك.', speechLang: 'en-US' },
    { id: 'en-2', symbol: 'To Be / Have', title: 'أفعال الكينونة والملكية', phonetic: 'آم / إيز / آر', meaningAr: 'I am · You/We/They are · He/She/It is · Have / Has', example: 'She is a doctor and she has two books.', exampleMeaningAr: 'هي طبيبة ولديها كتابان.', speechLang: 'en-US' },
    { id: 'en-3', symbol: 'Questions', title: 'أدوات الاستفهام الأساسية', phonetic: 'وات / وير / وين / هاو', meaningAr: 'What (ماذا) · Where (أين) · When (متى) · Why (لماذا) · How (كيف)', example: 'Where is the nearest public library?', exampleMeaningAr: 'أين تقع أقرب مكتبة عمومية؟', speechLang: 'en-US' },
    { id: 'en-4', symbol: 'Travel', title: 'مفردات السفر والعمل', phonetic: 'إيربورت / ميتينغ', meaningAr: 'Passport (جواز) · Ticket (تذكرة) · Schedule (جدول) · Project (مشروع)', example: 'Please confirm our morning meeting schedule.', exampleMeaningAr: 'يرجى تأكيد جدول اجتماعنا الصباحي.', speechLang: 'en-US' },
  ],
  spanish: [
    { id: 'es-1', symbol: 'Hola', title: 'التحيات الأساسية بالإسبانية', phonetic: 'أولا / بوينوس دياس', meaningAr: 'Hola (مرحباً) · Buenos días (صباح الخير) · Muchas gracias (شكراً جزيلاً)', example: 'Hola amigo, buenos días. ¿Cómo estás?', exampleMeaningAr: 'مرحباً صديقي، صباح الخير. كيف حالك؟', speechLang: 'es-ES' },
    { id: 'es-2', symbol: 'Por favor', title: 'الطلب المهذب والشكر', phonetic: 'بور فافور / دي نادا', meaningAr: 'Por favor (من فضلك) · Perdón (عذراً) · De nada (عفواً)', example: 'Un café con agua, por favor. Muchas gracias.', exampleMeaningAr: 'قهوة مع ماء من فضلك. شكراً جزيلاً.', speechLang: 'es-ES' },
    { id: 'es-3', symbol: 'Números', title: 'الأيام والأعداد اليومية', phonetic: 'أونو / دوس / تريس', meaningAr: 'Uno, Dos, Tres, Cuatro, Cinco — أساسية في التسوق والوقت', example: 'Quiero dos libros de historia, por favor.', exampleMeaningAr: 'أريد كتابي تاريخ من فضلك.', speechLang: 'es-ES' },
  ],
  german: [
    { id: 'de-1', symbol: 'Hallo', title: 'التحيات والتعارف بالألمانية', phonetic: 'هالو / غوتن مورغن', meaningAr: 'Guten Morgen (صباح الخير) · Guten Tag (يوم سعيد) · Danke schön (شكراً)', example: 'Guten Tag! Ich heiße Karim und lerne Deutsch.', exampleMeaningAr: 'يوم سعيد! اسمي كريم وأتعلم الألمانية.', speechLang: 'de-DE' },
    { id: 'de-2', symbol: 'Bitte', title: 'عبارات الاحترام والسؤال', phonetic: 'بيته / إنتشولديغونغ', meaningAr: 'Bitte (من فضلك/عفواً) · Entschuldigung (عذراً) · Wie geht es Ihnen?', example: 'Entschuldigung, wo ist der Bahnhof, bitte?', exampleMeaningAr: 'عذراً، أين تقع محطة القطار من فضلك؟', speechLang: 'de-DE' },
    { id: 'de-3', symbol: 'Arbeit', title: 'مفردات الدراسة والعمل', phonetic: 'شوله / أربايت', meaningAr: 'Schule (مدرسة) · Universität (جامعة) · Arbeit (عمل) · Buch (كتاب)', example: 'Das Buch liegt auf dem Tisch.', exampleMeaningAr: 'الكتاب موضوع على الطاولة.', speechLang: 'de-DE' },
  ],
  turkish: [
    { id: 'tr-1', symbol: 'Merhaba', title: 'التحيات في التركية', phonetic: 'مرهبا / غونايدن', meaningAr: 'Merhaba (مرحباً) · Günaydın (صباح الخير) · Teşekkür ederim (شكراً)', example: 'Merhaba, nasılsınız? Ben iyiyim, teşekkürler.', exampleMeaningAr: 'مرحباً، كيف حالكم؟ أنا بخير، شكراً.', speechLang: 'tr-TR' },
    { id: 'tr-2', symbol: 'Lütfen', title: 'السؤال والتسوق بالتركية', phonetic: 'لوتفن / نه كادار', meaningAr: 'Lütfen (من فضلك) · Ne kadar? (بكم؟) · Hoşça kalın (وداعاً)', example: 'Bir çay lütfen, bu kitap ne kadar?', exampleMeaningAr: 'شاي واحد من فضلك، بكم هذا الكتاب؟', speechLang: 'tr-TR' },
    { id: 'tr-3', symbol: 'Aile', title: 'كلمات مشتركة قريبة من العربية', phonetic: 'كِتاب / دُعاء / وَقت', meaningAr: 'Kitap (كتاب) · Kalem (قلم) · Vakit (وقت) · Selam (سلام) — تسهل التعلم', example: 'Her sabah kitap okuyorum.', exampleMeaningAr: 'أقرأ كتاباً كل صباح.', speechLang: 'tr-TR' },
  ],
};

const DIALOGUES_BY_TRACK: Record<AcademyTrack, DialogueLine[]> = {
  arabic: [
    { speaker: 'طارق', phrase: 'السَّلامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ، هَلْ أَنْتَ مُسْتَعِدٌّ لِمُرَاجَعَةِ الدَّرْسِ؟', pronunciation: 'As-salamu alaykum wa rahmatullah', meaningAr: 'تحية الإسلام والسؤال عن الجاهزية للدراسة', speechLang: 'ar-SA' },
    { speaker: 'سالم', phrase: 'وَعَلَيْكُمُ السَّلامُ، نَعَمْ بِإِذْنِ اللَّهِ، لِنَبْدَأْ بِقِرَاءَةِ النَّصِّ بِتَأَنٍّ.', pronunciation: 'Naam bi-idhnillah, linabda', meaningAr: 'جواب إيجابي وبداية القراءة المتأنية', speechLang: 'ar-SA' },
    { speaker: 'طارق', phrase: 'مَا أَجْمَلَ الْعِلْمَ حِينَ يُضْبَطُ بِالتَّشْكِيلِ الصَّحِيحِ!', pronunciation: 'Ma ajmala al-ilm', meaningAr: 'أسلوب تعجب يبرز أهمية الضبط والشكل', speechLang: 'ar-SA' },
  ],
  tamazight: [
    { speaker: 'أمين', phrase: 'Azul a gma, amek i tella taddart nneɣ ass-a?', pronunciation: 'أزول أ غما، أميك إ تلا تادارت نغ أسا؟', meaningAr: 'مرحباً يا أخي، كيف حال قريتنا اليوم؟', speechLang: 'fr-FR' },
    { speaker: 'يوسف', phrase: 'Labas lḥemdulillah, tella lehna d talwit. Kečč d axeddam?', pronunciation: 'لاباس الحمد لله، تلا لهنا د تالويت.', meaningAr: 'بخير والحمد لله، هناك سلم وطمأنينة.', speechLang: 'fr-FR' },
    { speaker: 'أمين', phrase: 'Ih, ttṛuḥuɣ ɣer uɣerbaz yal ṣṣbeḥ. Tanmirt!', pronunciation: 'إيه، تروحوغ غر أوغرباز يال صبح. تانميرت!', meaningAr: 'نعم، أذهب إلى المدرسة كل صباح. شكراً!', speechLang: 'fr-FR' },
  ],
  french: [
    { speaker: 'Samir', phrase: 'Bonjour madame, je voudrais m’inscrire à la bibliothèque.', pronunciation: 'بونجور مادام، جو فودري مانسكرير آ لا بيبليوتيك', meaningAr: 'صباح الخير سيدتي، أود التسجيل في المكتبة.', speechLang: 'fr-FR' },
    { speaker: 'Bibliothécaire', phrase: 'Avec plaisir ! Voici le formulaire à remplir.', pronunciation: 'أفيك بليزير! فواسي لو فورمولير آ رامبلير', meaningAr: 'بكل سرور! تفضل استمارة التسجيل لتعبئتها.', speechLang: 'fr-FR' },
    { speaker: 'Samir', phrase: 'Merci beaucoup pour votre accueil chaleureux.', pronunciation: 'ميرسي بوكو بور فوتر أكوي شالورو', meaningAr: 'شكراً جزيلاً على استقبالكم الدافئ.', speechLang: 'fr-FR' },
  ],
  english: [
    { speaker: 'Nabil', phrase: 'Good morning! Could you help me find the science section?', pronunciation: 'غود مورنينغ! كود يو هيلب مي فايند ذا ساينس سيكشن؟', meaningAr: 'صباح الخير! هل يمكنك مساعدتي في إيجاد قسم العلوم؟', speechLang: 'en-US' },
    { speaker: 'Librarian', phrase: 'Sure! Go straight ahead and turn right at the second shelf.', pronunciation: 'شور! غو ستريت أهيد أند تيرن رايت', meaningAr: 'بالتأكيد! سر للأمام مباشرة ثم انعطف يميناً عند الرف الثاني.', speechLang: 'en-US' },
    { speaker: 'Nabil', phrase: 'Thank you very much, I appreciate your help.', pronunciation: 'ثانك يو فيري ماتش', meaningAr: 'شكراً جزيلاً لك، أقدّر مساعدتك.', speechLang: 'en-US' },
  ],
  spanish: [
    { speaker: 'Carlos', phrase: '¡Buenos días! ¿Hablas español o árabe?', pronunciation: 'بوينوس دياس! أبلاس إسبانيول أو أرابي؟', meaningAr: 'صباح الخير! هل تتكلم الإسبانية أم العربية؟', speechLang: 'es-ES' },
    { speaker: 'Karima', phrase: 'Hablo árabe y estoy aprendiendo español poco a poco.', pronunciation: 'أبلو أرابي إي إستوي أبرينديندو إسبانيول', meaningAr: 'أتكلم العربية وأتعلم الإسبانية شيئاً فشيئاً.', speechLang: 'es-ES' },
  ],
  german: [
    { speaker: 'Lukas', phrase: 'Hallo! Wie heißt du und woher kommst du?', pronunciation: 'هالو! في هايست دو أوند فوهير كومست دو؟', meaningAr: 'مرحباً! ما اسمك ومن أين أنت؟', speechLang: 'de-DE' },
    { speaker: 'Yacine', phrase: 'Ich heiße Yacine und ich komme aus Algerien.', pronunciation: 'إيش هايسه ياسين أوند إيش كومه أوس ألغيرين', meaningAr: 'اسمي ياسين وأنا قادم من الجزائر.', speechLang: 'de-DE' },
  ],
  turkish: [
    { speaker: 'Emre', phrase: 'Hoş geldiniz! Size nasıl yardımcı olabilirim?', pronunciation: 'هوش غيلدينيز! سيزه ناسل ياردمجي أولابيليريم؟', meaningAr: 'أهلاً بكم! كيف يمكنني مساعدتكم؟', speechLang: 'tr-TR' },
    { speaker: 'Bilal', phrase: 'Hoş bulduk, Arapça ve Türkçe sözlük arıyorum.', pronunciation: 'هوش بولدوك، أرابتشا فه توركتشه سوزلوك أريوروم', meaningAr: 'أهلاً بك، أبحث عن قاموس عربي - تركي.', speechLang: 'tr-TR' },
  ],
};

const GRAMMAR_BY_TRACK: Record<AcademyTrack, GrammarPoint[]> = {
  arabic: [
    { title: 'الجملة الاسمية والفعلية', rule: 'الجملة الاسمية تبدأ باسم وتتكون من مبتدأ وخبر مرفوعين، والفعلية تبدأ بفعل وفاعل.', examples: ['العِلْمُ نُورٌ (مبتدأ + خبر)', 'يَقْرَأُ التِّلْمِيذُ الدَّرْسَ (فعل + فاعل + مفعول)'] },
    { title: 'كان وأخواتها / إنّ وأخواتها', rule: '«كان» ترفع المبتدأ وتنصب الخبر، بينما «إنّ» تنصب المبتدأ وترفع الخبر.', examples: ['كَانَ الجَوُّ جَمِيلاً', 'إِنَّ الصَّبْرَ مِفْتَاحُ الفَرَجِ'] },
  ],
  tamazight: [
    { title: 'التذكير والتأنيث في الأمازيغية', rule: 'تُضاف التاء (t- ... -t) في بداية الكلمة ونهايتها لتحويل الاسم المذكر إلى مؤنث غالباً.', examples: ['Aqcic (ولد) -> Taqcict (بنت)', 'Amghar (شيخ) -> Tamghart (سيدة)'] },
    { title: 'الجمع بـ i- ... -en', rule: 'يتحول الاسم المفرد المذكر غالباً للجمع بتغيير الحرف الأول إلى i وإضافة en في الأخير.', examples: ['Argaz (رجل) -> Irgazen (رجال)', 'Adrar (جبل) -> Idurar (جبال)'] },
  ],
  french: [
    { title: 'تركيب الجملة الفرنسية', rule: 'تتكون الجملة القياسية من: الفاعل (Sujet) + الفعل المصرف (Verbe) + المفعول (Complément).', examples: ['Nous lisons un beau livre.', 'Elle parle français couramment.'] },
    { title: 'النفي بـ ne ... pas', rule: 'لنفي أي فعل مصرف نحيطه بـ ne قبل الفعل و pas بعده.', examples: ['Je ne sais pas (لا أعرف)', 'Il n’a pas le temps (ليس لديه الوقت)'] },
  ],
  english: [
    { title: 'الحاضر البسيط والمستمر', rule: 'الحاضر البسيط للحقائق والعادات (تضاف s مع he/she/it)، والمستمر لما يحدث الآن (am/is/are + verb-ing).', examples: ['Water boils at 100°C.', 'I am studying right now.'] },
    { title: 'تكوين السؤال', rule: 'نستخدم Do / Does في بداية السؤال مع الفعل المجرّد دون إضافات.', examples: ['Do you speak English?', 'Does she live in Algiers?'] },
  ],
  spanish: [
    { title: 'الفرق بين Ser و Estar', rule: 'فعل Ser للصفات الثابتة والهوية، و Estar للمكان والحالة المؤقتة.', examples: ['Soy estudiante (أنا طالب)', 'Estoy en casa (أنا في المنزل)'] },
  ],
  german: [
    { title: 'أجناس الأسماء الثلاثة', rule: 'في الألمانية ثلاث أدوات تعريف: der للمذكر، die للمؤنث والجمع، و das للمحايد.', examples: ['der Mann (الرجل)', 'die Frau (المرأة)', 'das Kind (الطفل)'] },
  ],
  turkish: [
    { title: 'ترتيب الجملة واللواحق', rule: 'الفعل يأتي دائماً في نهاية الجملة التركية، وتُضاف اللواحق الصوتية حسب التوافق الصوتي.', examples: ['Ben okula gidiyorum (أنا ذاهب إلى المدرسة)', 'Kitaplar masada (الكتب على الطاولة)'] },
  ],
};

const QUIZZES: Record<AcademyTrack, QuizQuestion[]> = {
  arabic: [
    { id: 'aq1', promptAr: 'أي حركة تُنطق بفتح الشفتين وتُرسم شرطة مائلة فوق الحرف؟', promptEn: 'Which Arabic diacritic sits above a letter for an "a" sound?', options: ['الفتحة (ـَ)', 'الكسرة (ـِ)', 'السكون (ـْ)', 'الشدة (ـّ)'], correctIdx: 0, noteAr: 'الفتحة تُوضع فوق الحرف مثل: كَتَبَ.' },
    { id: 'aq2', promptAr: 'ما دلالة الحرف «بّ» عند النطق العربي؟', promptEn: 'What does Shadda (ـّ) indicate?', options: ['تمديد الألف', 'حرفان متماثلان مدغمان: ساكن فمتحرك', 'سكون تام دون صوت', 'كسر آخر الكلمة'], correctIdx: 1, noteAr: 'الشدة تجمع حرفين أولهما ساكن والثاني متحرك.' },
    { id: 'aq3', promptAr: 'أي حرف تنفرد به اللغة العربية وسُمّيت باسمه؟', promptEn: 'Which letter gives Arabic its classic epithet?', options: ['الضاد (ض)', 'الباء (ب)', 'الميم (م)', 'النون (ن)'], correctIdx: 0, noteAr: 'تُعرف العربية بلغة الضاد.' },
  ],
  tamazight: [
    { id: 'tq1', promptAr: 'ما معنى كلمة «Tanmirt» بالأمازيغية؟', promptEn: 'What does "Tanmirt" mean?', options: ['صباح الخير', 'شكراً جزيلاً', 'إلى اللقاء', 'المدرسة'], correctIdx: 1, noteAr: 'Tanmirt تعني شكراً أو بارك الله فيك.' },
    { id: 'tq2', promptAr: 'كيف يُصاغ المؤنث غالباً من كلمة «Aqcic» (ولد)؟', promptEn: 'Feminine form of Aqcic?', options: ['Iqcicen', 'Taqcict', 'Aqcica', 'Maqcic'], correctIdx: 1, noteAr: 'بإضافة t في البداية والنهاية تصبح Taqcict (بنت).' },
  ],
  french: [
    { id: 'fq1', promptAr: 'ما معنى عبارة «S’il vous plaît» في المحادثة الفرنسية؟', promptEn: 'What does "S’il vous plaît" mean?', options: ['وداعاً', 'من فضلك (بصيغة الاحترام)', 'صباح الخير', 'كم الساعة؟'], correctIdx: 1, noteAr: 'تُستخدم للطلب المهذب بمعنى من فضلك.' },
    { id: 'fq2', promptAr: 'اختر أداة التعريف المناسبة لكلمة «livre» (كتاب - مذكر مفرد):', promptEn: 'Pick the masculine singular definite article for "livre":', options: ['La livre', 'Les livre', 'Le livre', 'Une livre'], correctIdx: 2, noteAr: 'Le للمذكر المفرد: Le livre.' },
  ],
  english: [
    { id: 'eq1', promptAr: 'ما أداة الاستفهام المناسبة للسؤال عن المكان؟', promptEn: 'Which question word asks about a place?', options: ['When', 'Where', 'Why', 'Who'], correctIdx: 1, noteAr: 'Where تعني أين للسؤال عن المكان.' },
    { id: 'eq2', promptAr: 'أكمل الجملة الصحيحة: «They _____ learning Arabic now.»', promptEn: 'Complete: "They _____ learning Arabic now."', options: ['is', 'am', 'are', 'was'], correctIdx: 2, noteAr: 'الضمير They يأخذ دائماً are في الحاضر.' },
  ],
  spanish: [
    { id: 'sq1', promptAr: 'ما معنى «Muchas gracias» بالإسبانية؟', promptEn: 'What does "Muchas gracias" mean?', options: ['من فضلك', 'شكراً جزيلاً', 'أين الطريق؟', 'مساء الخير'], correctIdx: 1, noteAr: 'Gracias تعني شكراً، وMuchas تعني جزيلاً.' },
    { id: 'sq2', promptAr: 'أي كلمة تعني «صباح الخير» بالإسبانية؟', promptEn: 'How to say Good Morning in Spanish?', options: ['Buenos días', 'Buenas noches', 'De nada', 'Hasta luego'], correctIdx: 0, noteAr: 'Buenos días معناها صباح الخير.' },
  ],
  german: [
    { id: 'dq1', promptAr: 'ما أداة التعريف المحايدة لكلمة «Buch» (كتاب) بالألمانية؟', promptEn: 'Article for Buch?', options: ['der', 'die', 'das', 'ein'], correctIdx: 2, noteAr: 'كتاب بالألمانية محايد: das Buch.' },
    { id: 'dq2', promptAr: 'ما معنى «Guten Morgen»؟', promptEn: 'Meaning of Guten Morgen?', options: ['صباح الخير', 'تصبح على خير', 'شكراً', 'عذراً'], correctIdx: 0, noteAr: 'Guten Morgen تعني صباح الخير.' },
  ],
  turkish: [
    { id: 'trq1', promptAr: 'ما معنى كلمة «Günaydın» بالتركية؟', promptEn: 'Meaning of Günaydın?', options: ['صباح الخير', 'مع السلامة', 'كم الثمن', 'أهلاً وسهلاً'], correctIdx: 0, noteAr: 'Günaydın هي تحية الصباح في اللغة التركية.' },
    { id: 'trq2', promptAr: 'أين يقع الفعل عادةً في الجملة التركية؟', promptEn: 'Where does the verb sit in Turkish?', options: ['في بداية الجملة', 'في نهاية الجملة', 'بعد المفعول لا فرق', 'محذوف دائماً'], correctIdx: 1, noteAr: 'الترتيب التركي القياسي هو: فاعل + مفعول + فعل.' },
  ],
};

function playCleanChime(kind: 'tap' | 'right' | 'wrong') {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = kind === 'right' ? [523.25, 659.25, 783.99] : kind === 'wrong' ? [240, 195] : [440];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === 'wrong' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      gain.gain.setValueAtTime(0.001, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.12, now + idx * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.26);
    });
    window.setTimeout(() => void ctx.close(), 700);
  } catch {
    // ignore Web Audio block
  }
}

function speakPhraseWithVoice(text: string, langTag: string) {
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = langTag;
      utter.rate = 0.92;
      window.speechSynthesis.speak(utter);
      return;
    }
  } catch {
    // fallback chime below
  }
  playCleanChime('tap');
}

export const LanguageAcademyView: React.FC<{ language: Language }> = ({ language }) => {
  const isAr = language === 'ar';
  const [track, setTrack] = useState<AcademyTrack>('arabic');
  const [mode, setMode] = useState<AcademyMode>('lessons');
  const [quizIdx, setQuizIdx] = useState<number>(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [xp, setXp] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('maalem_lang_academy_xp_v1') || '0') || 0;
    } catch {
      return 0;
    }
  });
  const [masteredIds, setMasteredIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('maalem_lang_mastered_v1');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('maalem_lang_academy_xp_v1', String(xp));
      localStorage.setItem('maalem_lang_mastered_v1', JSON.stringify(masteredIds));
    } catch {
      // ignore
    }
  }, [xp, masteredIds]);

  const lessons = LESSONS_BY_TRACK[track];
  const dialogues = DIALOGUES_BY_TRACK[track];
  const grammarPoints = GRAMMAR_BY_TRACK[track];
  const quizList = QUIZZES[track];
  const activeQuiz = quizList[quizIdx % quizList.length];

  const triggerSpeak = (id: string, text: string, langTag: string) => {
    setSpeakingId(id);
    speakPhraseWithVoice(text, langTag);
    window.setTimeout(() => setSpeakingId((cur) => (cur === id ? null : cur)), 1400);
  };

  const markLessonMastered = (id: string) => {
    playCleanChime('tap');
    if (!masteredIds.includes(id)) {
      setMasteredIds((prev) => [...prev, id]);
      setXp((x) => x + 15);
    }
  };

  const handleAnswer = (idx: number) => {
    if (selectedOpt !== null) return;
    setSelectedOpt(idx);
    const correct = idx === activeQuiz.correctIdx;
    playCleanChime(correct ? 'right' : 'wrong');
    if (correct) setXp((x) => x + 25);
  };

  return (
    <div className="space-y-5">
      {/* Academy Header */}
      <section
        className="rounded-3xl p-5 sm:p-6 space-y-4"
        style={{
          background: 'linear-gradient(135deg, color-mix(in srgb, var(--accent-primary) 14%, var(--bg-surface)) 0%, var(--bg-surface) 100%)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
            >
              <GraduationCap className="w-6 h-6" />
            </span>
            <div>
              <h1 className="text-lg sm:text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
                {isAr ? 'أكاديمية اللغات السبع التفاعلية بالنطق الصوتي' : 'Interactive 7-Language Academy'}
              </h1>
              <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                {isAr
                  ? 'دروس مبسطة، نطق صوتي مباشر، حوارات يومية، ملخص القواعد، واختبارات فورية'
                  : 'Guided alphabet, spoken pronunciation, daily dialogues, grammar & quizzes'}
              </p>
            </div>
          </div>

          <div
            className="px-4 py-2 rounded-2xl flex items-center gap-2 font-extrabold text-sm tabular-nums"
            style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)', border: '1px solid var(--accent-gold)' }}
          >
            <Award className="w-4 h-4" />
            <span>{formatDigits(xp)} XP</span>
            <span className="text-xs opacity-80">· {formatDigits(masteredIds.length)} متقن</span>
          </div>
        </div>

        {/* 7 Language Track Selector */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {TRACK_META.map((tr) => {
            const active = track === tr.id;
            return (
              <button
                key={tr.id}
                type="button"
                onClick={() => {
                  setTrack(tr.id);
                  setQuizIdx(0);
                  setSelectedOpt(null);
                  playCleanChime('tap');
                }}
                className="rounded-2xl p-2.5 text-center transition border cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                  color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                  borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                }}
              >
                <div className="text-xs font-extrabold truncate">{tr.label}</div>
                <div className="text-[10px] opacity-80 mt-0.5 truncate">{tr.sub}</div>
              </button>
            );
          })}
        </div>

        {/* 4 Mode Toggle Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'lessons', labelAr: 'البطاقات والدروس', labelEn: 'Lessons', icon: BookOpen },
              { id: 'dialogues', labelAr: 'المحادثات اليومية', labelEn: 'Dialogues', icon: MessageSquare },
              { id: 'grammar', labelAr: 'القواعد الأساسية', labelEn: 'Grammar', icon: ScrollText },
              { id: 'quiz', labelAr: 'اختبار تفاعلي سريع', labelEn: 'Quick Quiz', icon: Sparkles },
            ] as const
          ).map((m) => {
            const Icon = m.icon;
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setMode(m.id);
                  if (m.id === 'quiz') setSelectedOpt(null);
                }}
                className="min-h-[42px] px-4 py-1.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                  color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <Icon className="w-4 h-4" />
                <span>{isAr ? m.labelAr : m.labelEn}</span>
              </button>
            );
          })}
        </div>
      </section>

      {mode === 'lessons' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {lessons.map((item) => {
            const done = masteredIds.includes(item.id);
            const isSpeaking = speakingId === item.id;
            return (
              <article
                key={item.id}
                className="rounded-3xl p-5 flex flex-col justify-between gap-3"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: `1.5px solid ${done ? '#10B981' : 'var(--border-subtle)'}`,
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold" style={{ color: 'var(--accent-gold)' }}>
                      {item.phonetic}
                    </div>
                    <h2 className="text-base sm:text-lg font-extrabold mt-0.5" style={{ color: 'var(--text-primary)' }}>
                      {item.title}
                    </h2>
                  </div>
                  <div
                    className="px-3.5 py-2 rounded-2xl font-arabic-serif text-xl sm:text-2xl font-black shrink-0"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
                  >
                    {item.symbol}
                  </div>
                </div>

                <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {item.meaningAr}
                </p>

                <div className="rounded-2xl p-3 space-y-1" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                  <div className="font-arabic-serif text-sm sm:text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                    {item.example}
                  </div>
                  <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {item.exampleMeaningAr}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => triggerSpeak(item.id, item.example, item.speechLang)}
                    className="min-h-[38px] px-3 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    style={{
                      backgroundColor: isSpeaking ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <Volume2 className={`w-3.5 h-3.5 ${isSpeaking ? 'animate-pulse' : ''}`} style={{ color: 'var(--accent-primary)' }} />
                    <span>{isAr ? 'استمع للنطق' : 'Listen'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => markLessonMastered(item.id)}
                    className="min-h-[38px] px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    style={{
                      backgroundColor: done ? '#10B981' : 'var(--accent-primary)',
                      color: '#FFFFFF',
                    }}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{done ? 'تم الإتقان ✓' : 'أتممت الدرس (+١٥ XP)'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {mode === 'dialogues' && (
        <section
          className="rounded-3xl p-5 sm:p-6 space-y-3"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <h2 className="text-base sm:text-lg font-extrabold font-arabic-serif" style={{ color: 'var(--text-primary)' }}>
            حوار عملي يومي مع النطق الصوتي المباشر
          </h2>
          <div className="space-y-3">
            {dialogues.map((line, i) => {
              const id = `dlg-${track}-${i}`;
              const active = speakingId === id;
              return (
                <div
                  key={id}
                  className="rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
                >
                  <div className="space-y-1">
                    <div className="text-xs font-extrabold" style={{ color: 'var(--accent-primary)' }}>
                      {line.speaker}
                    </div>
                    <div className="text-sm sm:text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                      {line.phrase}
                    </div>
                    <div className="text-xs font-semibold" style={{ color: 'var(--accent-gold)' }}>
                      {line.pronunciation}
                    </div>
                    <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {line.meaningAr}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => triggerSpeak(id, line.phrase, line.speechLang)}
                    className="min-h-[40px] px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer self-start sm:self-center"
                    style={{
                      backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                      color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>نطق العبارة</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {mode === 'grammar' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {grammarPoints.map((g, idx) => (
            <article
              key={idx}
              className="rounded-3xl p-5 space-y-3"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <h2 className="text-base sm:text-lg font-extrabold font-arabic-serif" style={{ color: 'var(--accent-primary)' }}>
                {g.title}
              </h2>
              <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {g.rule}
              </p>
              <div className="space-y-1.5">
                {g.examples.map((ex, i) => (
                  <div
                    key={i}
                    className="rounded-xl px-3 py-2 text-xs sm:text-sm font-bold"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                  >
                    {ex}
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}

      {mode === 'quiz' && (
        <section
          className="rounded-3xl p-6 space-y-4 max-w-2xl mx-auto"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-center justify-between text-xs font-bold" style={{ color: 'var(--accent-gold)' }}>
            <span>
              {isAr ? `السؤال ${formatDigits(quizIdx + 1)} من ${formatDigits(quizList.length)}` : `Question ${quizIdx + 1}/${quizList.length}`}
            </span>
            <button
              type="button"
              onClick={() => {
                setQuizIdx(0);
                setSelectedOpt(null);
              }}
              className="inline-flex items-center gap-1 hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isAr ? 'إعادة التمرين' : 'Restart'}</span>
            </button>
          </div>

          <h3 className="text-base sm:text-xl font-extrabold leading-relaxed" style={{ color: 'var(--text-primary)' }}>
            {isAr ? activeQuiz.promptAr : activeQuiz.promptEn}
          </h3>

          <div className="space-y-2.5">
            {activeQuiz.options.map((opt, idx) => {
              const isChosen = selectedOpt === idx;
              const isCorrect = idx === activeQuiz.correctIdx;
              const revealed = selectedOpt !== null;
              let bg = 'var(--bg-surface-alt)';
              let border = 'var(--border-subtle)';
              let fg = 'var(--text-primary)';
              if (revealed && isCorrect) {
                bg = '#059669';
                border = '#10B981';
                fg = '#FFFFFF';
              } else if (revealed && isChosen && !isCorrect) {
                bg = '#DC2626';
                border = '#F87171';
                fg = '#FFFFFF';
              }
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={revealed}
                  onClick={() => handleAnswer(idx)}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-2xl text-sm font-bold flex items-center justify-between gap-2 text-start transition cursor-pointer"
                  style={{ backgroundColor: bg, border: `1.5px solid ${border}`, color: fg }}
                >
                  <span>{opt}</span>
                  {revealed && isCorrect && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                  {revealed && isChosen && !isCorrect && <XCircle className="w-4 h-4 shrink-0" />}
                </button>
              );
            })}
          </div>

          {selectedOpt !== null && (
            <div className="rounded-2xl p-4 space-y-3" style={{ backgroundColor: 'var(--gold-soft)' }}>
              <p className="text-xs sm:text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                {activeQuiz.noteAr}
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuizIdx((i) => (i + 1) % quizList.length);
                  setSelectedOpt(null);
                }}
                className="min-h-[42px] px-5 py-2 rounded-xl text-xs font-extrabold cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
              >
                {isAr ? 'السؤال التالي ←' : 'Next Question'}
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
