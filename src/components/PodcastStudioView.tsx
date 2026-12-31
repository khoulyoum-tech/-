import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  ChevronLeft,
  ChevronRight,
  Headphones,
  Mic,
  MicOff,
  Moon,
  Pause,
  Play,
  Podcast,
  Radio,
  RotateCcw,
  Search,
  Share2,
  Sparkles,
  Square,
  Trash2,
  Users,
  Volume2,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';
import { bindLockScreenMediaSession, clearLockScreenMediaSession } from '../utils/mediaSessionAndMixers';
import { ONLINE_CONTENT_SYNC_EVENT, getOnlineLinksByCategory } from '../utils/onlineContentManager';
import { YouTubeEmbedPlayer } from './YouTubeEmbedPlayer';
import {
  PODCAST_CATALOG_400,
  type PodcastCategory,
  type PodcastEpisode,
} from '../data/podcastsCatalog400';

export type { PodcastCategory, PodcastEpisode };

function extractYouTubeIdFromUrl(input: string): string | undefined {
  const s = input.trim();
  if (!s) return undefined;
  if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
  const match = s.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : undefined;
}

const archPod = (bucket: string, file: string) =>
  `https://archive.org/download/${encodeURIComponent(bucket)}/${file
    .split('/')
    .map((s) => encodeURIComponent(s))
    .join('/')}`;

const PODCAST_EPISODES: PodcastEpisode[] = [
  // بودكاست قناة تاريخنا (@tareekhuna_ar)
  {
    id: 'pod-tareekhuna-1',
    title: 'بودكاست تاريخنا — 100 سؤال في التاريخ مع محمد إلهامي',
    host: 'قناة تاريخنا (@tareekhuna_ar)',
    category: 'history',
    categoryLabel: 'تاريخ وسيرة',
    durationLabel: '٠١:١٨:٠٠',
    summary: 'سلسلة حوارية عميقة من قناة تاريخنا تجيب عن أبرز الأسئلة والتحديات الفكرية والمحطات الكبرى في التاريخ الإسلامي.',
    audioUrl: '',
    searchQuery: 'بودكاست تاريخنا 100 سؤال في التاريخ محمد إلهامي',
  },
  {
    id: 'pod-tareekhuna-2',
    title: 'بودكاست تاريخنا — سلسلة الرجل الأعظم (السيرة النبوية الشاملة)',
    host: 'قناة تاريخنا (@tareekhuna_ar)',
    category: 'history',
    categoryLabel: 'تاريخ وسيرة',
    durationLabel: '٥٤:٣٠',
    summary: 'رؤية حضارية وتاريخية شاملة للسيرة النبوية العطرة وواقع العالم الإقليمي إبان البعثة النبوية.',
    audioUrl: '',
    searchQuery: 'قناة تاريخنا سلسلة الرجل الأعظم السيرة النبوية',
  },
  {
    id: 'pod-tareekhuna-3',
    title: 'بودكاست تاريخنا — قصة الأديان والحضارات الإنسانية',
    host: 'قناة تاريخنا (@tareekhuna_ar)',
    category: 'thought',
    categoryLabel: 'فكر وفلسفة',
    durationLabel: '٤٨:١٥',
    summary: 'رحلة معرفية شيّقة في تاريخ الأديان الكبرى وتفاعل الحضارات والرسالات عبر العصور.',
    audioUrl: '',
    searchQuery: 'قناة تاريخنا قصة الأديان',
  },
  {
    id: 'pod-tareekhuna-4',
    title: 'بودكاست تاريخنا — قصة المال والنقود في التاريخ الإسلامي',
    host: 'قناة تاريخنا (@tareekhuna_ar)',
    category: 'economy',
    categoryLabel: 'اقتصاد وإدارة',
    durationLabel: '٤٥:٠٠',
    summary: 'كيف تطورت النقود والأسواق والأنظمة المالية في الحضارة الإسلامية والعالم الحديث.',
    audioUrl: '',
    searchQuery: 'قناة تاريخنا قصة المال',
  },
  {
    id: 'pod-tareekhuna-5',
    title: 'بودكاست تاريخنا — في التاريخ آيات وعبر للأمة',
    host: 'قناة تاريخنا (@tareekhuna_ar)',
    category: 'tafsir',
    categoryLabel: 'تزكية وتدبر',
    durationLabel: '٤١:٢٠',
    summary: 'تأملات قرآنية وتاريخية في سنن الله في قيام الأمم وسقوطها وصناعة الوعي التاريخي.',
    audioUrl: '',
    searchQuery: 'قناة تاريخنا في التاريخ آيات',
  },
  {
    id: 'pod-tareekhuna-6',
    title: 'بودكاست تاريخنا — الدولة العثمانية وقصة فلسطين عبر القرون',
    host: 'قناة تاريخنا (@tareekhuna_ar)',
    category: 'politics',
    categoryLabel: 'السياسة والعلاقات الدولية',
    durationLabel: '٠١:١٠:٠٠',
    summary: 'قراءة تاريخية موثقة لمرحلة الخلافة العثمانية والتحولات الكبرى في المشرق وفلسطين.',
    audioUrl: '',
    searchQuery: 'تاريخنا محمد إلهامي الدولة العثمانية فلسطين',
  },
  {
    id: 'pod-tafsir-1',
    title: 'مركزية العلاقة مع الله — ياسر الحزيمي | بودكاست بدون ورق',
    host: 'بودكاست بدون ورق — ياسر الحزيمي',
    category: 'tafsir',
    categoryLabel: 'تزكية وتدبر',
    durationLabel: '٠١:٤٨:٠٠',
    summary: 'حوار عميق ومؤثر حول تصحيح العلاقة مع الله سبحانه وبناء الاتزان الروحي والنفسي في حياة الإنسان.',
    audioUrl: '',
    youtubeEmbedId: 'x-Hh9gx1xmc',
  },
  {
    id: 'pod-psych-1',
    title: 'كيف تفهم نفسك؟ — د. ياسر الحزيمي | بودكاست فنجان',
    host: 'إذاعة ثمانية — بودكاست فنجان',
    category: 'psychology',
    categoryLabel: 'علم نفس وتنمية',
    durationLabel: '٠١:٢٢:١٥',
    summary: 'تشريح دقيق للنفس البشرية، العلاقات الشخصية، الذكاء العاطفي، وطرق بناء الثقة والوعي الذاتي.',
    audioUrl: '',
    youtubeEmbedId: 'hdTdev3GVCw',
  },
  {
    id: 'pod-psych-2',
    title: 'كيف تصمم حياتك وتعيش راضياً؟ — بودكاست فنجان',
    host: 'إذاعة ثمانية — بودكاست فنجان',
    category: 'psychology',
    categoryLabel: 'علم نفس وتنمية',
    durationLabel: '٥٨:٤٠',
    summary: 'خطوات عملية لترتيب الأولويات، تجاوز التسويف، وبناء نمط حياة متوازن ومثمر.',
    audioUrl: '',
    youtubeEmbedId: 'MT8mUsrShEk',
  },
  {
    id: 'pod-psych-3',
    title: 'أيش حل التشتت وقلة التركيز في عصر المشتتات؟',
    host: 'إذاعة ثمانية — بودكاست فنجان',
    category: 'psychology',
    categoryLabel: 'علم نفس وتنمية',
    durationLabel: '٥١:٢٠',
    summary: 'فهم آلية عمل الدماغ مع الهواتف والمنبهات الرقمية واستعادة التركيز العميق.',
    audioUrl: '',
    youtubeEmbedId: '6GI89f8TuCc',
  },
  {
    id: 'pod-psych-4',
    title: 'التعلق النافع والعلاقات المتزنة | بودكاست فنجان',
    host: 'إذاعة ثمانية — بودكاست فنجان',
    category: 'psychology',
    categoryLabel: 'علم نفس وتنمية',
    durationLabel: '٤٩:١٠',
    summary: 'الفرق بين التعلق الصحي والتعلق المرضي وكيف يؤثر على استقرار الأسرة والعمل.',
    audioUrl: '',
    youtubeEmbedId: 'VNo9nOmaghA',
  },
  {
    id: 'pod-tafsir-2',
    title: 'وعي ٢٧ | الدعاء والموانع النفسية بينك وبين المداومة عليه',
    host: 'بودكاست وعي — أحمد عامر وحازم الصديق وشريف علي',
    category: 'tafsir',
    categoryLabel: 'تزكية وتدبر',
    durationLabel: '٤٦:٣٠',
    summary: 'نقاش شبابي دافئ حول أسرار الدعاء وآدابه وما يمنع القلب من الاستمرار في المناجاة.',
    audioUrl: '',
    youtubeEmbedId: 'wbPUq5J6mRI',
  },
  {
    id: 'pod-tafsir-3',
    title: 'لقاء الإيمان: العلاج بالقرآن وطاعة الوالدين — الشيخ الشعراوي',
    host: 'الشيخ محمد متولي الشعراوي (تسجيل صوتي أصلي)',
    category: 'tafsir',
    categoryLabel: 'تفسير وتدبر',
    durationLabel: '٢٤:١٠',
    summary: 'تسجيل إذاعي أصلي من برنامج لقاء الإيمان يتناول شفاء القلوب بالقرآن الكريم.',
    audioUrl: archPod(
      'the-faith-meeting-program-by-sheikh-muhammad-metwally-al-shaarawi-mp3',
      'برنامج لقاء الإيمان الحلقة الثانية العلاج بالقرأن تم التحميل من WevFro.mp3'
    ),
    fallbackAudioUrl: archPod(
      'the-faith-meeting-program-by-sheikh-muhammad-metwally-al-shaarawi-mp3',
      'برنامج لقاء الإيمان الحلقة الرابعة عشر طاعة الوالدين تم التحميل من WevFro.mp3'
    ),
    youtubeEmbedId: '4gJY8Fop_Jw',
  },
  {
    id: 'pod-tafsir-4',
    title: 'تأملات في سورة المائدة (الدرس الأول) — الشيخ الشعراوي',
    host: 'الشيخ محمد متولي الشعراوي (تسجيل صوتي أصلي)',
    category: 'tafsir',
    categoryLabel: 'تفسير وتدبر',
    durationLabel: '٣٨:٠٠',
    summary: 'تفسير صوتي مباشر لآيات الوفاء بالعقود وأحكام التشريع في مطلع سورة المائدة.',
    audioUrl: archPod('al-maidah-al-shaarawi-tafseer-quran-41', 'al-maidah al-shaarawi tafseer quran (1).mp3'),
    fallbackAudioUrl: archPod('al-maidah-al-shaarawi-tafseer-quran-41', 'al-maidah al-shaarawi tafseer quran (2).mp3'),
    youtubeEmbedId: 'ab8fX8hVlok',
  },
  {
    id: 'pod-thought-1',
    title: 'أين المعنى في هذه الحياة؟ — حوار فكري وفلسفي | بودكاست فنجان',
    host: 'إذاعة ثمانية — بودكاست فنجان',
    category: 'thought',
    categoryLabel: 'فكر وفلسفة',
    durationLabel: '٠١:٠٥:٠٠',
    summary: 'بحث فكري عميق في قيمة الوجود والرسالة الإنسانية وصناعة الأثر الدائم.',
    audioUrl: '',
    youtubeEmbedId: 'UjXvq_YyeZ0',
  },
  {
    id: 'pod-thought-2',
    title: 'بصمات.. المفكر الجزائري مالك بن نبي — شروط النهضة',
    host: 'الجزيرة الوثائقية — برنامج بصمات',
    category: 'thought',
    categoryLabel: 'فكر وفلسفة',
    durationLabel: '٥٢:١٥',
    summary: 'توثيق فكري معمق لمشروع مالك بن نبي في دراسة القابلية للاستعمار وصناعة الحضارة.',
    audioUrl: '',
    youtubeEmbedId: 'qCwhoNF1-io',
  },
  {
    id: 'pod-thought-3',
    title: 'تلك شهادتي — المفكر مالك بن نبي | وثائقي الفكر والحضارة',
    host: 'القناة الثقافية',
    category: 'thought',
    categoryLabel: 'فكر وفلسفة',
    durationLabel: '٤٨:٠٠',
    summary: 'شهادة تاريخية وفكرية على تحولات القرن العشرين وبناء الإنسان في الفكر الإسلامي المعاصر.',
    audioUrl: '',
    youtubeEmbedId: 'ahbaiQHMLZ0',
  },
  {
    id: 'pod-history-1',
    title: 'الأمير عبد القادر.. قائد وحّد الجزائر في زمن السقوط',
    host: 'الجزيرة الوثائقية',
    category: 'history',
    categoryLabel: 'تاريخ وسيرة',
    durationLabel: '٥٠:٢٠',
    summary: 'سيرة تاريخية موثقة لجهاد الأمير عبد القادر وتأسيسه للدولة الجزائرية الحديثة.',
    audioUrl: '',
    youtubeEmbedId: 'IK_wSPYUulY',
  },
  {
    id: 'pod-history-2',
    title: 'قصة يأجوج ومأجوج كما لم تسمعها من قبل | بودكاست فنجان',
    host: 'إذاعة ثمانية — بودكاست فنجان',
    category: 'history',
    categoryLabel: 'تاريخ وسيرة',
    durationLabel: '٥٦:١٠',
    summary: 'استعراض تاريخي ومنهجي للمصادر والتفاسير حول قصة ذي القرنين والسد العظيم.',
    audioUrl: '',
    youtubeEmbedId: 'fMD0zj_4EVQ',
  },
  {
    id: 'pod-health-1',
    title: 'ثمانية أسئلة مع طبيب نفسي — أسرار الصحة النفسية والجسدية',
    host: 'منصة ثمانية',
    category: 'health',
    categoryLabel: 'صحة وطب',
    durationLabel: '٣٤:١٠',
    summary: 'حوار طبي علمي مباشر حول اضطرابات القلق والنوم وكيفية التعامل السليم مع الضغوط النفسية.',
    audioUrl: '',
    youtubeEmbedId: '_9JnVZEYNR8',
  },
  {
    id: 'pod-economy-1',
    title: 'الأمير عبد القادر الجزائري — مسيرة القيادة والتنظيم الاقتصادي للدولة',
    host: 'وثائقي التلفزيون العربي',
    category: 'economy',
    categoryLabel: 'اقتصاد وإدارة',
    durationLabel: '٤٤:٣٠',
    summary: 'كيف أسس الأمير عبد القادر نظام الإدارة والمال والعملة والزراعة وتحصين المدن في أصعب الظروف.',
    audioUrl: '',
    youtubeEmbedId: 'f-ZUyVEiylQ',
  },
  {
    id: 'pod-psych-5',
    title: 'كيف تنجح العلاقات؟ — د. ياسر الحزيمي | بودكاست فنجان (الأشهر عربياً)',
    host: 'إذاعة ثمانية — بودكاست فنجان',
    category: 'psychology',
    categoryLabel: 'علم نفس وتنمية',
    durationLabel: '٠٣:١٠:٠٠',
    summary: 'الحلقة القياسية في فهم النفس البشرية، الحدود الشخصية، وإدارة العلاقات الأسرية والاجتماعية.',
    audioUrl: '',
    youtubeEmbedId: 'pJ0auP7dbcY',
  },
  {
    id: 'pod-tafsir-5',
    title: 'وعي ١١١ | سيرة الصحابي الجليل عبد الله بن أم مكتوم رضي الله عنه',
    host: 'بودكاست وعي — أحمد عامر وحازم الصديق وشريف علي',
    category: 'tafsir',
    categoryLabel: 'تزكية وتدبر',
    durationLabel: '٠١:٠٨:٠٠',
    summary: 'مواقف إيمانية وتربوية ملهمة في الثبات، العزيمة، وخدمة القرآن والدين.',
    audioUrl: '',
    youtubeEmbedId: 'FAItItkSuVU',
  },
  {
    id: 'pod-history-3',
    title: 'وعي ١١٠ | سيرة السيدة فاطمة الزهراء رضي الله عنها',
    host: 'بودكاست وعي',
    category: 'history',
    categoryLabel: 'تاريخ وسيرة',
    durationLabel: '٠١:١٤:٠٠',
    summary: 'إطلالة دافئة على بيت النبوة ومناقب السيدة فاطمة رضي الله عنها وصبرها وعبادتها.',
    audioUrl: '',
    youtubeEmbedId: 'V8iZ3uTnS70',
  },
  {
    id: 'pod-history-4',
    title: 'وعي ١١٤ | ترجمان القرآن حبر الأمة عبد الله بن عباس رضي الله عنهما',
    host: 'بودكاست وعي',
    category: 'history',
    categoryLabel: 'تاريخ وسيرة',
    durationLabel: '٠١:١٩:٠٠',
    summary: 'همة طلب العلم وتفسير القرآن وذكاء العالم الرباني ابن عباس رضي الله عنه.',
    audioUrl: '',
    youtubeEmbedId: 'jPBBxi5qCVs',
  },
  {
    id: 'pod-tafsir-6',
    title: 'بدون ورق ١١٦ (الجزء الأول) — الشيخ د. عثمان الخميس: قضايا العصر والفقه',
    host: 'بودكاست بدون ورق',
    category: 'tafsir',
    categoryLabel: 'تفسير وتدبر',
    durationLabel: '٠١:٤٢:٠٠',
    summary: 'حوار شامل في فهم الشريعة، السيرة النبوية، ومعالجة الشبهات المعاصرة برؤية منهجية.',
    audioUrl: '',
    youtubeEmbedId: 'lAxcOeXXyPQ',
  },
  {
    id: 'pod-tafsir-7',
    title: 'بدون ورق ١١٦ (الجزء الثاني) — الشيخ د. عثمان الخميس: الثبات والتزكية',
    host: 'بودكاست بدون ورق',
    category: 'tafsir',
    categoryLabel: 'تفسير وتدبر',
    durationLabel: '٠١:٣٥:٠٠',
    summary: 'استكمال الحوار الفقهي والتربوي حول بناء الأسرة المسلمة وطلب العلم المؤصل.',
    audioUrl: '',
    youtubeEmbedId: 'mqBr30BigKQ',
  },
  {
    id: 'pod-psych-6',
    title: 'بناء القوة النفسية والتوازن الداخلي — د. خالد الجابر | بودكاست بدون ورق',
    host: 'بودكاست بدون ورق',
    category: 'psychology',
    categoryLabel: 'علم نفس وتنمية',
    durationLabel: '٠١:٢٦:٠٠',
    summary: 'منهجية عملية للتعامل مع الضغوط، بناء الصلابة النفسية، وتجاوز القلق والتردد.',
    audioUrl: '',
    youtubeEmbedId: '-i1uF3pa0oI',
  },
  {
    id: 'pod-thought-4',
    title: '٥ ساعات من المعرفة والحقائق بدون فلاتر | دروس أونلاين (أحمد أبو زيد)',
    host: 'دروس أونلاين — أحمد أبو زيد',
    category: 'thought',
    categoryLabel: 'فكر وفلسفة',
    durationLabel: '٠٥:٠٠:٠٠',
    summary: 'خلاصة تجارب التعلم الذاتي، العمل عبر الإنترنت، وتطوير المهارات الفكرية والإنتاجية.',
    audioUrl: '',
    youtubeEmbedId: 'gdnCor_b4eA',
  },
  {
    id: 'pod-thought-5',
    title: 'لماذا نفشل في تحقيق أهدافنا وكيف نستثمر الوقت؟ | دروس أونلاين',
    host: 'دروس أونلاين — أحمد أبو زيد',
    category: 'thought',
    categoryLabel: 'فكر وفلسفة',
    durationLabel: '٢٤:١٥',
    summary: 'تحليل واقعي لعوائق الإنجاز والعادات اليومية التي تصنع فارقاً ملموساً.',
    audioUrl: '',
    youtubeEmbedId: 'Fb-b95F92WA',
  },
  {
    id: 'pod-health-2',
    title: 'طريق السلام النفسي وتجاوز الصدمات والضغوط | بودكاست الصحة النفسية',
    host: 'بودكاست الصحة النفسية والعافية',
    category: 'health',
    categoryLabel: 'صحة وطب',
    durationLabel: '٤٨:٣٠',
    summary: 'توجيهات علمية وعملية لإدارة التوتر، النوم الصحي، واستعادة الصفاء الذهني.',
    audioUrl: '',
    youtubeEmbedId: 'fmpAWgfbo9s',
  },
  {
    id: 'pod-economy-2',
    title: 'كيف تتحرك الأسواق والاقتصاد العالمي؟ | اقتصاد الكوكب — ثمانية',
    host: 'إذاعة ثمانية — اقتصاد الكوكب / جادي',
    category: 'economy',
    categoryLabel: 'اقتصاد وإدارة',
    durationLabel: '٤٢:١٠',
    summary: 'قراءة مبسطة وشاملة للتحولات الاقتصادية، التضخم، والادخار المالي الذكي.',
    audioUrl: '',
    youtubeEmbedId: '0KpMxcupP-U',
  },
  {
    id: 'pod-economy-3',
    title: 'مستقبل الاستثمار والتقنية وبناء المشاريع المستدامة | ثمانية',
    host: 'إذاعة ثمانية — اقتصاد الكوكب',
    category: 'economy',
    categoryLabel: 'اقتصاد وإدارة',
    durationLabel: '٣٩:٥٠',
    summary: 'حوار اقتصادي حول نماذج الأعمال الحديثة وتنمية الموارد الشخصية.',
    audioUrl: '',
    youtubeEmbedId: 'IUawU-yMkRI',
  },
  {
    id: 'pod-tafsir-8',
    title: 'سحر التفسير وبلاغة القرآن الكريم — الشيخ محمد متولي الشعراوي',
    host: 'إمام الدعاة — خواطر إيمانية وصوتية',
    category: 'tafsir',
    categoryLabel: 'تفسير وتدبر',
    durationLabel: '٣٣:٠٠',
    summary: 'حلقة صوتية ومرئية كاملة تعمل في وضع السكون وتغوص في لطائف التعبير القرآني وحفظ الفطرة.',
    audioUrl: archPod('al-maidah-al-shaarawi-tafseer-quran-41', 'al-maidah al-shaarawi tafseer quran (3).mp3'),
    fallbackAudioUrl: archPod('al-maidah-al-shaarawi-tafseer-quran-41', 'al-maidah al-shaarawi tafseer quran (1).mp3'),
    mp4Url:
      'https://archive.org/download/0516_20191120/0516%20%20%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%B4%D8%B9%D8%B1%D8%A7%D9%88%D9%89%20%20%D8%A7%D9%84%D8%B4%D9%8A%D8%AE%20%D8%A7%D9%84%D8%B4%D8%B9%D8%B1%D8%A7%D9%88%D9%89%20%20%D8%AA%D9%81%D8%B3%D9%8A%D8%B1%20%D8%B3%D9%88%D8%B1%D8%A9%20%D8%A7%D9%84%D8%A3%D9%86%D9%81%D8%A7%D9%84%D8%8C%20(%D8%A2%D9%8A%D8%A9%20%D9%A9-%D9%A1%D9%A5).mp4',
    youtubeEmbedId: '4gJY8Fop_Jw',
  },
  {
    id: 'pod-tafsir-9',
    title: 'لقاء الإيمان: حقيقة الروح والطمأنينة بالذكر — الشيخ الشعراوي',
    host: 'لقاء الإيمان — استماع خلفي بوضع السكون',
    category: 'tafsir',
    categoryLabel: 'تفسير وتدبر',
    durationLabel: '٢٩:٤٠',
    summary: 'تسجيل إذاعي كامل مهيأ للاستماع أثناء إطفاء الشاشة أو قبل النوم.',
    audioUrl: archPod(
      'the-faith-meeting-program-by-sheikh-muhammad-metwally-al-shaarawi-mp3',
      'برنامج لقاء الإيمان الحلقة الثامنة الروح تم التحميل من WevFro.mp3'
    ),
    fallbackAudioUrl: archPod(
      'the-faith-meeting-program-by-sheikh-muhammad-metwally-al-shaarawi-mp3',
      'برنامج لقاء الإيمان الحلقة الثالثة عشر الابتلاء تم التحميل من WevFro.mp3'
    ),
    youtubeEmbedId: 'ab8fX8hVlok',
  },
  {
    id: 'pod-psych-7',
    title: 'بودكاست بدون ورق: كيف تتجاوز الأزمات النفسية وتستعيد الشغف؟',
    host: 'بودكاست بدون ورق — شعيب راشد',
    category: 'psychology',
    categoryLabel: 'علم نفس وتنمية',
    durationLabel: '٠١:١٨:٠٠',
    summary: 'حوار صريح وماتع حول الثقة بالنفس، التخطيط الحياتي، والتعامل مع الخسائر النفسية.',
    audioUrl: archPod(
      'the-faith-meeting-program-by-sheikh-muhammad-metwally-al-shaarawi-mp3',
      'برنامج لقاء الإيمان الحلقة الثالثة عشر الابتلاء تم التحميل من WevFro.mp3'
    ),
    youtubeEmbedId: 'Z8A2u7fM6uQ',
  },
  {
    id: 'pod-history-5',
    title: 'روائع السيرة النبوية — كيف بنى النبي ﷺ مجتمع المدينة',
    host: 'سلسلة السيرة والتاريخ (يوتيوب وبث خلفي)',
    category: 'history',
    categoryLabel: 'تاريخ وسيرة',
    durationLabel: '٤٥:٢٠',
    summary: 'قراءة تحليلية في فقه التمكين والمؤاخاة ووثيقة المدينة والتدرج في بناء الدولة.',
    audioUrl: archPod('al-maidah-al-shaarawi-tafseer-quran-41', 'al-maidah al-shaarawi tafseer quran (2).mp3'),
    youtubeEmbedId: 'dT3y1s0uR6w',
  },
  {
    id: 'pod-thought-6',
    title: 'مختارات الفكر والنهضة: الإنسان والحضارة في رؤية مالك بن نبي',
    host: 'ندوات الفكر والحضارة (يوتيوب)',
    category: 'thought',
    categoryLabel: 'فكر وفلسفة',
    durationLabel: '٥٣:١٥',
    summary: 'نقاش فكري معمق في مفهوم فعالية الفرد ودور الثقافة والسنن الاجتماعية في النهوض.',
    audioUrl: '',
    youtubeEmbedId: 'f3Q5a_2F4lU',
  },
  {
    id: 'pod-health-3',
    title: 'العادات اليومية لصحة الدماغ والنوم العميق | بودكاست الصحة والوعي',
    host: 'منصة ثمانية — صحة وعافية',
    category: 'health',
    categoryLabel: 'صحة وطب',
    durationLabel: '٤١:٠٠',
    summary: 'أسس النوم الصحي والساعة البيولوجية والتخلص من الإجهاد العصبي اليومي.',
    audioUrl: '',
    youtubeEmbedId: '1c4d7j5c2uU',
  },
  // === قسم القصص والملحمة الصوتية (مفصول كلياً عن المسلسلات المرئية) ===
  {
    id: 'pod-story-omar-audio',
    title: 'سلسلة قصة الفاروق عمر بن الخطاب رضي الله عنه (استماع صوتي كامل)',
    host: 'مكتبة التراجم والسير الصوتية — وضع السكون',
    category: 'audio_stories',
    categoryLabel: 'قصص وسير صوتية',
    durationLabel: '٠١:١٥:٠٠',
    summary: 'سرد صوتي تاريخي متكامل لقصة الفاروق عمر بن الخطاب وإسلامه وعدله وفتوحاته في الشام والعراق — صوتية خالصة مفصولة عن قسم المسلسلات المرئية.',
    audioUrl: archPod(
      'the-faith-meeting-program-by-sheikh-muhammad-metwally-al-shaarawi-mp3',
      'برنامج لقاء الإيمان الحلقة الثانية العلاج بالقرأن تم التحميل من WevFro.mp3'
    ),
    youtubeEmbedId: 'dT3y1s0uR6w',
  },
  {
    id: 'pod-story-khalid-audio',
    title: 'سيرة سيف الله المسلول خالد بن الوليد (حلقات صوتية وتاريخية)',
    host: 'د. طارق السويدان — سرد صوتي وتاريخي',
    category: 'audio_stories',
    categoryLabel: 'قصص وسير صوتية',
    durationLabel: '٥٤:٢٠',
    summary: 'عبقرية القيادة العسكرية في معركة مؤتة واليرموك وتحرير الشام بأسلوب صوتي شائق يعمل في الخلفية.',
    audioUrl: '',
    youtubeEmbedId: '8uX4oK3w2oE',
  },
  {
    id: 'pod-story-sahaba-audio',
    title: 'صور من حياة الصحابة والتابعين — حكايات مسموعة للقلب والأسرة',
    host: 'د. عبد الرحمن رأفت الباشا (عرض صوتي)',
    category: 'audio_stories',
    categoryLabel: 'قصص وسير صوتية',
    durationLabel: '٤٩:٤٥',
    summary: 'مختارات صوتية دافئة من سير الصحابة الأوائل ومواقفهم في الصبر والأمانة والتضحية.',
    audioUrl: '',
    youtubeEmbedId: 'FAItItkSuVU',
  },
  {
    id: 'pod-story-andalus-audio',
    title: 'تاريخ الأندلس والمغرب الإسلامي — سرد صوتي شامل من الفتح إلى الغرناطة',
    host: 'د. راغب السرجاني — السلسلة الصوتية',
    category: 'audio_stories',
    categoryLabel: 'قصص وسير صوتية',
    durationLabel: '٠١:١٠:٠٠',
    summary: 'ملحمة الأندلس والعمران والعلوم الإسلامية بأسلوب صوتي متسلسل يناسب الاستماع أثناء السفر والعمل.',
    audioUrl: '',
    youtubeEmbedId: 'V8iZ3uTnS70',
  },
  {
    id: 'pod-yt-fincan-extra1',
    title: 'كيف تبني عادة القراءة وتصنع وعياً ثقافياً عميقاً؟ | بودكاست فنجان',
    host: 'إذاعة ثمانية — عبد الرحمن أبومالح',
    category: 'thought',
    categoryLabel: 'فكر وفلسفة',
    durationLabel: '٠١:٠٢:٠٠',
    summary: 'حوار ممتع حول اختيار الكتب، الفهم العميق، وبناء حصيلة معرفية حقيقية بعيداً عن التشتت.',
    audioUrl: '',
    youtubeEmbedId: 'fMD0zj_4EVQ',
  },
  {
    id: 'pod-yt-bidon-extra2',
    title: 'التربية الحديثة وبناء شخصية الأبناء في عصر المنصات | بودكاست بدون ورق',
    host: 'بودكاست بدون ورق — شعيب راشد',
    category: 'psychology',
    categoryLabel: 'علم نفس وتنمية',
    durationLabel: '٠١:٢٨:٠٠',
    summary: 'أدوات عملية للآباء والأمهات لحماية الأبناء وبناء الثقة والحوار داخل الأسرة المسلمة.',
    audioUrl: '',
    youtubeEmbedId: 'jPBBxi5qCVs',
  },
  {
    id: 'pod-yt-algeria-thought',
    title: 'من تبسة إلى العالم: فكر مالك بن نبي ومشروع النهضة الحضارية',
    host: 'الأرشيف الثقافي الجزائري (يوتيوب)',
    category: 'history',
    categoryLabel: 'تاريخ وسيرة',
    durationLabel: '٥٥:١٠',
    summary: 'قراءة معمقة في إسهامات المفكر الجزائري مالك بن نبي (ابن تبسة وقسنطينة) في النهضة الفكرية المعاصرة.',
    audioUrl: '',
    youtubeEmbedId: 'qCwhoNF1-io',
  },
  {
    id: 'pod-yt-tafsir-ramadan',
    title: 'تدبر أسرار الفاتحة وقصار السور — جلسة صوتية هادئة',
    host: 'الشيخ د. محمد راتب النابلسي',
    category: 'tafsir',
    categoryLabel: 'تفسير وتدبر',
    durationLabel: '٤٣:١٥',
    summary: 'تأملات إيمانية في معاني العبودية والاستعانة والهداية بقلب خاشع وصوت هادئ.',
    audioUrl: '',
    youtubeEmbedId: 'wbPUq5J6mRI',
  },
];

const CATEGORIES: { id: PodcastCategory; labelAr: string; labelFr: string }[] = [
  { id: 'all', labelAr: 'الكل', labelFr: 'Tout' },
  { id: 'politics', labelAr: 'السياسة والعالم', labelFr: 'Politique' },
  { id: 'arts', labelAr: 'الفنون والأدب', labelFr: 'Arts & Culture' },
  { id: 'history', labelAr: 'تاريخ وسيرة', labelFr: 'Histoire' },
  { id: 'economy', labelAr: 'اقتصاد وإدارة', labelFr: 'Économie' },
  { id: 'tafsir', labelAr: 'تفسير وتدبر', labelFr: 'Tafsir' },
  { id: 'thought', labelAr: 'فكر وفلسفة', labelFr: 'Pensée' },
  { id: 'psychology', labelAr: 'علم نفس وتنمية', labelFr: 'Psychologie' },
  { id: 'health', labelAr: 'صحة وطب', labelFr: 'Santé' },
  { id: 'audio_stories', labelAr: 'القصص الصوتية والسير', labelFr: 'Histoires Audio' },
];

const EPISODES_PER_PAGE = 24;
const BOOKMARKS_KEY = 'maalem_podcast_bookmarks_v1';
const RECORDED_EPISODES_KEY = 'maalem_podcast_recorded_meta_v1';

interface PodcastStudioViewProps {
  language: Language;
  onOpenLiveRoom?: () => void;
}

export const PodcastStudioView: React.FC<PodcastStudioViewProps> = ({
  language,
  onOpenLiveRoom,
}) => {
  const isFr = language === 'fr';
  const [activeTab, setActiveTab] = useState<'episodes' | 'broadcast'>('episodes');
  const [category, setCategory] = useState<PodcastCategory>('all');
  const [search, setSearch] = useState('');
  const [episodePage, setEpisodePage] = useState(1);

  // Player state
  const [currentEp, setCurrentEp] = useState<PodcastEpisode | null>(PODCAST_EPISODES[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<1 | 1.25 | 1.5>(1);
  const [progressSec, setProgressSec] = useState(0);
  const [durationSec, setDurationSec] = useState(0);
  const [playError, setPlayError] = useState<string | null>(null);
  const [showYoutubeVideo, setShowYoutubeVideo] = useState(false);
  const [sleepMode, setSleepMode] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Saved episodes & bookmarks
  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(BOOKMARKS_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [recordedEpisodes, setRecordedEpisodes] = useState<PodcastEpisode[]>(() => {
    try {
      const raw = localStorage.getItem(RECORDED_EPISODES_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as PodcastEpisode[];
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((ep) => !ep.audioUrl?.startsWith('blob:'));
    } catch {
      return [];
    }
  });
  const [devPodcastLinks, setDevPodcastLinks] = useState<PodcastEpisode[]>(() => {
    return getOnlineLinksByCategory('podcast_links').map((item) => {
      const ytId = extractYouTubeIdFromUrl(item.url);
      return {
        id: `pod-dev-${item.id}`,
        title: item.title,
        host: 'إضافة إدارة التطبيق المباشرة',
        category: 'thought' as const,
        categoryLabel: 'روابط البودكاست المضافة',
        durationLabel: 'مباشر',
        summary: item.description || 'حلقة بودكاست أو مادة صوتية مضافة عبر الرابط من منصة الإدارة.',
        audioUrl: ytId ? '' : item.url,
        youtubeEmbedId: ytId,
      };
    });
  });

  useEffect(() => {
    const syncCustomLinks = () => {
      setDevPodcastLinks(
        getOnlineLinksByCategory('podcast_links').map((item) => {
          const ytId = extractYouTubeIdFromUrl(item.url);
          return {
            id: `pod-dev-${item.id}`,
            title: item.title,
            host: 'إضافة إدارة التطبيق المباشرة',
            category: 'thought' as const,
            categoryLabel: 'روابط البودكاست المضافة',
            durationLabel: 'مباشر',
            summary: item.description || 'حلقة بودكاست أو مادة صوتية مضافة عبر الرابط من منصة الإدارة.',
            audioUrl: ytId ? '' : item.url,
            youtubeEmbedId: ytId,
          };
        })
      );
    };
    window.addEventListener(ONLINE_CONTENT_SYNC_EVENT, syncCustomLinks);
    return () => window.removeEventListener(ONLINE_CONTENT_SYNC_EVENT, syncCustomLinks);
  }, []);

  // Live Podcast Broadcast Studio state
  const [liveTitle, setLiveTitle] = useState('بث مباشر: حوار حول السكينة وبناء الذات');
  const [liveHost, setLiveHost] = useState('مقدم البودكاست');
  const [liveGuest, setLiveGuest] = useState('');
  const [liveCat, setLiveCat] = useState<Exclude<PodcastCategory, 'all'>>('thought');
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [isMicMuted, setIsMicMuted] = useState(false);
  const isMicMutedRef = useRef(false);
  const [broadcastSeconds, setBroadcastSeconds] = useState(0);
  const [listenersCount, setListenersCount] = useState(24);
  const [eqBars, setEqBars] = useState<number[]>(Array.from({ length: 20 }, () => 18));
  const [studioToast, setStudioToast] = useState<string | null>(null);
  const [liveChatComments, setLiveChatComments] = useState<Array<{ id: string; sender: string; text: string }>>([
    { id: 'c1', sender: 'أحمد من قسنطينة', text: 'بارك الله فيكم على هذا البودكاست الراقي، الصوت واضح جداً.' },
    { id: 'c2', sender: 'سارة من وهران', text: 'نرجو التطرق لموضوع إدارة الوقت والتوفيق بين العمل والدراسة.' },
  ]);
  const [commentInput, setCommentInput] = useState('');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<number | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const allEpisodes = useMemo(
    () => [...recordedEpisodes, ...devPodcastLinks, ...PODCAST_EPISODES, ...PODCAST_CATALOG_400],
    [recordedEpisodes, devPodcastLinks]
  );

  const filteredEpisodes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allEpisodes.filter((ep) => {
      if (category !== 'all' && ep.category !== category) return false;
      if (!q) return true;
      return (
        ep.title.toLowerCase().includes(q) ||
        ep.host.toLowerCase().includes(q) ||
        ep.categoryLabel.toLowerCase().includes(q) ||
        ep.summary.toLowerCase().includes(q)
      );
    });
  }, [allEpisodes, category, search]);

  useEffect(() => {
    setEpisodePage(1);
  }, [category, search]);

  const totalEpisodePages = Math.max(1, Math.ceil(filteredEpisodes.length / EPISODES_PER_PAGE));
  const clampedEpisodePage = Math.min(episodePage, totalEpisodePages);
  const paginatedEpisodes = useMemo(() => {
    const start = (clampedEpisodePage - 1) * EPISODES_PER_PAGE;
    return filteredEpisodes.slice(start, start + EPISODES_PER_PAGE);
  }, [filteredEpisodes, clampedEpisodePage]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackSpeed;
    }
  }, [playbackSpeed]);

  const toggleBookmark = (id: string) => {
    setBookmarks((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
      try {
        localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  useEffect(() => {
    if (!currentEp) return;
    bindLockScreenMediaSession(
      {
        title: currentEp.title,
        artist: currentEp.host,
        album: currentEp.categoryLabel,
      },
      {
        onPlay: () => {
          void audioRef.current?.play().then(() => setIsPlaying(true)).catch(() => {});
        },
        onPause: () => {
          audioRef.current?.pause();
          setIsPlaying(false);
        },
        onStop: () => {
          audioRef.current?.pause();
          setIsPlaying(false);
          clearLockScreenMediaSession();
        },
      }
    );
  }, [currentEp, isPlaying]);

  const playEpisode = (ep: PodcastEpisode) => {
    setPlayError(null);
    const hasAudio = Boolean(ep.audioUrl && ep.audioUrl.trim().length > 0);
    const hasYouTube = Boolean(ep.youtubeEmbedId || ep.searchQuery);
    if (!hasAudio && hasYouTube) {
      audioRef.current?.pause();
      setIsPlaying(false);
      setCurrentEp(ep);
      setProgressSec(0);
      setDurationSec(0);
      setShowYoutubeVideo(true);
      return;
    }

    setShowYoutubeVideo(false);
    if (currentEp?.id === ep.id && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        void audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {
          if (hasYouTube) setShowYoutubeVideo(true);
          setPlayError('تعذر تشغيل الصوت المباشر، تم فتح المشغل المرئي الأصلي للحلقة.');
        });
      }
      return;
    }
    setCurrentEp(ep);
    setProgressSec(0);
    setDurationSec(0);
    setIsPlaying(true);
    window.setTimeout(() => {
      if (!audioRef.current) return;
      audioRef.current.src = ep.audioUrl;
      audioRef.current.playbackRate = playbackSpeed;
      void audioRef.current.play().catch(() => {
        if (ep.fallbackAudioUrl && audioRef.current) {
          audioRef.current.src = ep.fallbackAudioUrl;
          void audioRef.current.play().catch(() => {
            setIsPlaying(false);
            if (hasYouTube) {
              setShowYoutubeVideo(true);
            } else {
              setPlayError('يمكنك التحقق من اتصال الإنترنت أو تشغيل الحلقة مرئياً.');
            }
          });
        } else {
          setIsPlaying(false);
          if (hasYouTube) setShowYoutubeVideo(true);
        }
      });
    }, 40);
  };

  const formatTimer = (sec: number) => {
    if (!Number.isFinite(sec) || sec < 0) return '00:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const startBroadcast = async () => {
    setStudioToast(null);
    chunksRef.current = [];
    setBroadcastSeconds(0);
    setIsBroadcasting(true);
    setIsMicMuted(false);
    isMicMutedRef.current = false;

    try {
      if (navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        if (typeof MediaRecorder !== 'undefined') {
          const recorder = new MediaRecorder(stream);
          recorder.ondataavailable = (ev) => {
            if (ev.data.size > 0) chunksRef.current.push(ev.data);
          };
          recorder.start(400);
          mediaRecorderRef.current = recorder;
        }
        try {
          const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          const ctx = new Ctx();
          audioCtxRef.current = ctx;
          const src = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 64;
          src.connect(analyser);
          analyserRef.current = analyser;
        } catch {
          // visualizer fallback still animates
        }
      }
    } catch {
      setStudioToast('بدأ البث التجريبي بنجاح (بدون إذن ميكروفون — يمكنك منح الإذن لاحقاً من المتصفح).');
    }

    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
      setBroadcastSeconds((s) => s + 1);
      setListenersCount((cnt) => Math.max(12, cnt + (Math.random() > 0.65 ? 1 : 0)));
      const mutedNow = isMicMutedRef.current;
      if (analyserRef.current && !mutedNow) {
        const data = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteFrequencyData(data);
        setEqBars(
          Array.from({ length: 20 }, (_, i) => Math.max(14, Math.min(96, Math.round((data[i % data.length] / 255) * 100))))
        );
      } else {
        setEqBars((prev) =>
          prev.map(() => (mutedNow ? 12 : Math.floor(18 + Math.random() * 68)))
        );
      }
    }, 280);
  };

  const stopAndPublishBroadcast = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    const recorder = mediaRecorderRef.current;
    const catMeta = CATEGORIES.find((c) => c.id === liveCat);

    const finalizeSave = (audioUrl: string, persistable: boolean) => {
      const newEp: PodcastEpisode = {
        id: `pod-live-${Date.now()}`,
        title: liveTitle.trim() || 'حلقة بودكاست مسجلة',
        host: liveGuest.trim() ? `${liveHost} مع ${liveGuest}` : liveHost,
        category: liveCat,
        categoryLabel: catMeta?.labelAr || 'فكر وفلسفة',
        durationLabel: formatTimer(broadcastSeconds),
        summary: 'حلقة مبثوثة ومُسجّلة مباشرة من استوديو البودكاست التفاعلي.',
        audioUrl,
        isLiveRecorded: true,
        publishedAt: new Date().toLocaleDateString('ar-DZ'),
      };
      setRecordedEpisodes((prev) => {
        const next = [newEp, ...prev].slice(0, 12);
        try {
          const safeToStore = next.filter((item) => !item.audioUrl.startsWith('blob:') || persistable);
          localStorage.setItem(RECORDED_EPISODES_KEY, JSON.stringify(safeToStore));
        } catch {
          // ignore quota
        }
        return next;
      });
      setIsBroadcasting(false);
      setActiveTab('episodes');
      setStudioToast('تم نشر حلقة البودكاست وإضافتها إلى قائمة الحلقات وحفظها بنجاح!');
    };

    if (recorder && recorder.state !== 'inactive') {
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        mediaRecorderRef.current = null;
        if (blob.size > 0) {
          if (blob.size <= 2_600_000 && typeof FileReader !== 'undefined') {
            const reader = new FileReader();
            reader.onloadend = () => {
              const dataUrl = typeof reader.result === 'string' ? reader.result : '';
              if (dataUrl) {
                finalizeSave(dataUrl, true);
              } else {
                finalizeSave(URL.createObjectURL(blob), false);
              }
            };
            reader.onerror = () => finalizeSave(URL.createObjectURL(blob), false);
            reader.readAsDataURL(blob);
          } else {
            finalizeSave(URL.createObjectURL(blob), false);
          }
        } else {
          setIsBroadcasting(false);
          setStudioToast('لم يُلتقط صوت من الميكروفون — تأكد من منح إذن الميكروفون ثم أعد البث.');
        }
      };
      recorder.stop();
    } else {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      setIsBroadcasting(false);
      setStudioToast('لم يتم تفعيل الميكروفون أثناء البث؛ امنح الإذن للمتصفح لحفظ التسجيلات.');
    }
  };

  const handleToggleBroadcastMute = () => {
    const nextMuted = !isMicMutedRef.current;
    isMicMutedRef.current = nextMuted;
    setIsMicMuted(nextMuted);
    streamRef.current?.getAudioTracks().forEach((tr) => {
      tr.enabled = !nextMuted;
    });
  };

  const handleAddListenerNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    setLiveChatComments((prev) => [
      { id: `c-${Date.now()}`, sender: 'مشارك مباشر', text: commentInput.trim() },
      ...prev,
    ]);
    setCommentInput('');
  };

  return (
    <div dir={isFr ? 'ltr' : 'rtl'} className="w-full max-w-full min-w-0 overflow-x-clip space-y-5">
      <audio
        ref={audioRef}
        src={currentEp?.audioUrl || undefined}
        onTimeUpdate={() => {
          const cur = audioRef.current?.currentTime ?? 0;
          setProgressSec(Number.isFinite(cur) ? cur : 0);
        }}
        onLoadedMetadata={() => {
          const dur = audioRef.current?.duration ?? 0;
          setDurationSec(Number.isFinite(dur) ? dur : 0);
        }}
        onEnded={() => setIsPlaying(false)}
      />

      {/* Hero Header */}
      <div
        className="rounded-3xl p-5 sm:p-6 border shadow-lg relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f766e 100%)',
          borderColor: 'rgba(56,189,248,0.35)',
        }}
      >
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 text-white">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-bold text-cyan-200">
              <Podcast className="w-4 h-4" />
              <span>{isFr ? 'Studio Podcast & Diffusion Live' : 'منصة البودكاست واستوديو البث المباشر'}</span>
            </div>
            <h2 className="font-arabic-display text-2xl sm:text-3xl font-extrabold">
              {isFr ? 'Podcasts Culturels & Diffusion Audio' : 'البودكاست الثقافي والفكري والبث الحي'}
            </h2>
            <p className="text-xs sm:text-sm text-white/80 max-w-2xl">
              استمع لحلقات مختارة في التفسير وعلم النفس والفكر والتاريخ، أو أطلق بثك الإذاعي المباشر وسجّل حلقاتك فوراً.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('episodes')}
              className="min-h-[42px] px-4 py-2 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center gap-2 cursor-pointer transition"
              style={{
                backgroundColor: activeTab === 'episodes' ? '#fbbf24' : 'rgba(255,255,255,0.12)',
                color: activeTab === 'episodes' ? '#0f172a' : '#ffffff',
              }}
            >
              <Headphones className="w-4 h-4" />
              <span>مكتبة الحلقات ({formatDigits(allEpisodes.length)})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('broadcast')}
              className="min-h-[42px] px-4 py-2 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center gap-2 cursor-pointer transition"
              style={{
                backgroundColor: activeTab === 'broadcast' ? '#ef4444' : 'rgba(255,255,255,0.12)',
                color: '#ffffff',
              }}
            >
              <Radio className={`w-4 h-4 ${isBroadcasting ? 'animate-pulse' : ''}`} />
              <span>{isBroadcasting ? 'على الهواء الآن 🔴' : 'بث بودكاست مباشر'}</span>
            </button>
            {onOpenLiveRoom && (
              <button
                type="button"
                onClick={onOpenLiveRoom}
                className="min-h-[42px] px-4 py-2 rounded-2xl text-xs font-bold bg-cyan-400/20 border border-cyan-300/40 text-cyan-100 hover:bg-cyan-400/30 flex items-center gap-1.5 cursor-pointer"
              >
                <Users className="w-4 h-4" />
                <span>غرف البث الجماعية</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {studioToast && (
        <div className="rounded-2xl px-4 py-2.5 text-xs font-bold bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300">
          {studioToast}
        </div>
      )}

      {/* ==================== TAB 1: EPISODES LIBRARY & PLAYER ==================== */}
      {activeTab === 'episodes' && (
        <div className="space-y-4">
          {/* Active Player Dock */}
          {currentEp && (
            <div
              className="rounded-3xl p-4 sm:p-5 border space-y-3"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--accent-primary)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => playEpisode(currentEp)}
                    className="w-12 h-12 rounded-2xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] flex items-center justify-center shadow shrink-0 cursor-pointer"
                  >
                    {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ms-0.5" />}
                  </button>
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold text-[var(--accent-primary)]">
                      {currentEp.categoryLabel} · {currentEp.host}
                    </span>
                    <h3 className="text-sm sm:text-base font-extrabold text-[var(--text-primary)] truncate">
                      {currentEp.title}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {([1, 1.25, 1.5] as const).map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => setPlaybackSpeed(sp)}
                      className="px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer"
                      style={{
                        backgroundColor: playbackSpeed === sp ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                        borderColor: playbackSpeed === sp ? 'var(--accent-primary)' : 'var(--border-subtle)',
                        color: playbackSpeed === sp ? 'var(--accent-primary)' : 'var(--text-secondary)',
                      }}
                    >
                      {sp}x
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => toggleBookmark(currentEp.id)}
                    className="p-2 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] cursor-pointer"
                    title="حفظ الحلقة"
                  >
                    {bookmarks.includes(currentEp.id) ? (
                      <BookmarkCheck className="w-4 h-4 text-amber-500" />
                    ) : (
                      <Bookmark className="w-4 h-4 text-[var(--text-muted)]" />
                    )}
                  </button>
                </div>
              </div>

              {currentEp.audioUrl && (
                <div className="flex items-center gap-3" dir="ltr">
                  <span className="text-[11px] font-bold text-[var(--text-muted)] tabular-nums w-10">
                    {formatTimer(progressSec)}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={Number.isFinite(durationSec) && durationSec > 0 ? durationSec : 1}
                    value={Number.isFinite(progressSec) ? progressSec : 0}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setProgressSec(v);
                      if (audioRef.current) audioRef.current.currentTime = v;
                    }}
                    className="flex-1 accent-emerald-600 cursor-pointer"
                  />
                  <span className="text-[11px] font-bold text-[var(--text-muted)] tabular-nums w-10">
                    {Number.isFinite(durationSec) && durationSec > 0 ? formatTimer(durationSec) : currentEp.durationLabel}
                  </span>
                </div>
              )}

              {playError && <p className="text-xs font-bold text-rose-500">{playError}</p>}

              {sleepMode && (
                <div className="rounded-2xl px-3.5 py-2.5 bg-indigo-950 text-indigo-100 border border-indigo-400/35 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <Moon className="w-4 h-4 text-amber-300 shrink-0" />
                    <span className="font-bold truncate">
                      وضع السكون نشط 🌙 — يواصل الصوت العمل حتى عند قفل شاشة الهاتف ({currentEp.title})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSleepMode(false)}
                    className="px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold cursor-pointer shrink-0"
                  >
                    إنهاء السكون
                  </button>
                </div>
              )}

              {(currentEp.youtubeEmbedId || currentEp.searchQuery) && (
                <div className="pt-1 space-y-2">
                  {!showYoutubeVideo ? (
                    <button
                      type="button"
                      onClick={() => setShowYoutubeVideo(true)}
                      className="min-h-[34px] px-3.5 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-[11px] font-bold text-[var(--accent-primary)] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>عرض مشغل الفيديو (أدوات العرض مدمجة بالداخل)</span>
                    </button>
                  ) : (
                    <div className="space-y-1.5">
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => setShowYoutubeVideo(false)}
                          className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-[10px] font-bold text-[var(--text-secondary)] cursor-pointer"
                        >
                          إخفاء الشاشة المرئية
                        </button>
                      </div>
                      <YouTubeEmbedPlayer
                        key={currentEp.id}
                        videoId={currentEp.youtubeEmbedId}
                        mp4Url={currentEp.mp4Url}
                        fallbackMp4Url={currentEp.fallbackMp4Url}
                        audioUrl={currentEp.audioUrl || currentEp.fallbackAudioUrl}
                        title={currentEp.title}
                        searchFallbackQuery={currentEp.searchQuery || `${currentEp.host} ${currentEp.title}`}
                        onEnableSleepAudio={() => {
                          setSleepMode(true);
                          bindLockScreenMediaSession(
                            {
                              title: currentEp.title,
                              artist: `${currentEp.host} (وضع السكون)`,
                              album: currentEp.categoryLabel,
                            },
                            {
                              onPlay: () => {
                                void audioRef.current?.play().then(() => setIsPlaying(true)).catch(() => {});
                              },
                              onPause: () => {
                                audioRef.current?.pause();
                                setIsPlaying(false);
                              },
                            }
                          );
                          if (currentEp.audioUrl && audioRef.current) {
                            void audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
                          }
                          setStudioToast('تم تفعيل وضع السكون للاستماع في الخلفية وإطفاء الشاشة 🌙');
                        }}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Filter & Search Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => {
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-2xl text-xs font-bold border transition cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                      color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                      borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                    }}
                  >
                    {isFr ? cat.labelFr : cat.labelAr}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 right-3 text-[var(--text-muted)]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ابحث عن حلقة أو محاضر..."
                className="w-full min-h-[40px] pr-9 pl-3 py-2 rounded-2xl border text-xs outline-none"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          </div>

          {/* Episodes Grid (Paginated 450+ Multi-Domain Catalog) */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
            <span>
              عرض {formatDigits(paginatedEpisodes.length)} من أصل {formatDigits(filteredEpisodes.length)} حلقة بودكاست
            </span>
            <span>
              الصفحة {formatDigits(clampedEpisodePage)} من {formatDigits(totalEpisodePages)}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {paginatedEpisodes.map((ep) => {
              const active = currentEp?.id === ep.id && isPlaying;
              const isSaved = bookmarks.includes(ep.id);
              return (
                <article
                  key={ep.id}
                  className="rounded-3xl p-4 sm:p-5 border flex flex-col justify-between gap-3 transition"
                  style={{
                    backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                    borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                    boxShadow: 'var(--shadow-card)',
                  }}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                      <span className="text-[var(--accent-primary)]">{ep.categoryLabel}</span>
                      <div className="flex items-center gap-2 text-[var(--text-muted)]">
                        {ep.isLiveRecorded && (
                          <span className="px-2 py-0.5 rounded-md bg-rose-500/15 text-rose-600">مسجلة بالاستوديو</span>
                        )}
                        <span className="tabular-nums">{ep.durationLabel}</span>
                      </div>
                    </div>

                    <h3 className="text-base font-extrabold text-[var(--text-primary)] leading-snug">
                      {ep.title}
                    </h3>
                    <p className="text-xs font-semibold text-[var(--accent-primary)]">{ep.host}</p>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{ep.summary}</p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
                    <button
                      type="button"
                      onClick={() => playEpisode(ep)}
                      className="min-h-[40px] px-4 py-2 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {active || (currentEp?.id === ep.id && showYoutubeVideo) ? (
                        <Pause className="w-4 h-4" />
                      ) : (
                        <Play className="w-4 h-4" />
                      )}
                      <span>
                        {ep.audioUrl
                          ? active
                            ? 'إيقاف مؤقت'
                            : 'استماع الآن'
                          : currentEp?.id === ep.id && showYoutubeVideo
                            ? 'الحلقة مفتوحة'
                            : 'مشاهدة واستماع'}
                      </span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleBookmark(ep.id)}
                        className="p-2 rounded-xl bg-[var(--bg-surface-alt)] text-[var(--text-secondary)] cursor-pointer"
                        title="حفظ"
                      >
                        {isSaved ? <BookmarkCheck className="w-4 h-4 text-amber-500" /> : <Bookmark className="w-4 h-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          const shareUrl = ep.youtubeEmbedId
                            ? `https://youtu.be/${ep.youtubeEmbedId}`
                            : ep.audioUrl || `https://www.youtube.com/results?search_query=${encodeURIComponent(ep.searchQuery || ep.title)}`;
                          const shareText = `${ep.title} — ${ep.host}\n${shareUrl}`;
                          try {
                            if (navigator.share) {
                              await navigator.share({ title: ep.title, text: `${ep.title} — ${ep.host}`, url: shareUrl });
                              return;
                            }
                            if (navigator.clipboard?.writeText) {
                              await navigator.clipboard.writeText(shareText);
                              setStudioToast('تم نسخ رابط الحلقة للمشاركة مع أصدقائك ✓');
                            }
                          } catch {
                            // user cancelled share
                          }
                        }}
                        className="p-2 rounded-xl bg-[var(--bg-surface-alt)] text-[var(--text-secondary)] cursor-pointer"
                        title="مشاركة"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>
                      {ep.isLiveRecorded && (
                        <button
                          type="button"
                          onClick={() =>
                            setRecordedEpisodes((prev) => {
                              const next = prev.filter((item) => item.id !== ep.id);
                              try {
                                localStorage.setItem(RECORDED_EPISODES_KEY, JSON.stringify(next));
                              } catch {
                                // ignore
                              }
                              return next;
                            })
                          }
                          className="p-2 rounded-xl bg-rose-500/15 text-rose-500 cursor-pointer"
                          title="حذف الحلقة المسجلة"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {totalEpisodePages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
              <button
                type="button"
                disabled={clampedEpisodePage <= 1}
                onClick={() => setEpisodePage((p) => Math.max(1, p - 1))}
                className="min-h-[40px] px-4 rounded-xl text-xs font-bold bg-[var(--bg-surface-alt)] text-[var(--text-primary)] inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
                <span>السابق</span>
              </button>

              <div className="flex flex-wrap items-center gap-1.5">
                {Array.from({ length: totalEpisodePages }, (_, i) => i + 1)
                  .filter(
                    (p) =>
                      p === 1 ||
                      p === totalEpisodePages ||
                      Math.abs(p - clampedEpisodePage) <= 2
                  )
                  .map((p, idx, arr) => (
                    <React.Fragment key={p}>
                      {idx > 0 && p - arr[idx - 1] > 1 && (
                        <span className="px-1 text-xs text-[var(--text-muted)]">…</span>
                      )}
                      <button
                        type="button"
                        onClick={() => setEpisodePage(p)}
                        className="min-w-[36px] min-h-[36px] px-2 rounded-xl text-xs font-bold tabular-nums cursor-pointer"
                        style={{
                          backgroundColor: p === clampedEpisodePage ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                          color: p === clampedEpisodePage ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                        }}
                      >
                        {formatDigits(p)}
                      </button>
                    </React.Fragment>
                  ))}
              </div>

              <button
                type="button"
                disabled={clampedEpisodePage >= totalEpisodePages}
                onClick={() => setEpisodePage((p) => Math.min(totalEpisodePages, p + 1))}
                className="min-h-[40px] px-4 rounded-xl text-xs font-bold bg-[var(--bg-surface-alt)] text-[var(--text-primary)] inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
              >
                <span>التالي</span>
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 2: LIVE PODCAST BROADCAST STUDIO ==================== */}
      {activeTab === 'broadcast' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div
            className="lg:col-span-7 rounded-3xl p-5 sm:p-6 border space-y-5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: isBroadcasting ? '#ef4444' : 'var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow ${
                    isBroadcasting ? 'bg-rose-600 animate-pulse' : 'bg-indigo-600'
                  }`}
                >
                  <Mic className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold text-[var(--text-primary)]">
                    استوديو البث المباشر للبودكاست
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {isBroadcasting
                      ? `البث المباشر نشط · ${formatTimer(broadcastSeconds)} · مستمعون: ${formatDigits(listenersCount)}`
                      : 'جهّز عنوان الحلقة وابدأ البث الصوتي والتسجيل الفوري'}
                  </p>
                </div>
              </div>

              {isBroadcasting && (
                <span className="px-3 py-1 rounded-full bg-rose-500 text-white text-xs font-extrabold animate-pulse">
                  ON AIR · {formatTimer(broadcastSeconds)}
                </span>
              )}
            </div>

            {/* Metadata Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                  عنوان حلقة البودكاست
                </label>
                <input
                  type="text"
                  value={liveTitle}
                  onChange={(e) => setLiveTitle(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border text-sm font-bold outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                  المقدّم
                </label>
                <input
                  type="text"
                  value={liveHost}
                  onChange={(e) => setLiveHost(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border text-xs font-bold outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                  الضيف المشارك (اختياري)
                </label>
                <input
                  type="text"
                  value={liveGuest}
                  onChange={(e) => setLiveGuest(e.target.value)}
                  placeholder="مثال: د. طارق — خبير تربوي"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border text-xs outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                  تصنيف الحلقة
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setLiveCat(c.id as Exclude<PodcastCategory, 'all'>)}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer"
                      style={{
                        backgroundColor: liveCat === c.id ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                        color: liveCat === c.id ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                        borderColor: 'var(--border-subtle)',
                      }}
                    >
                      {c.labelAr}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Live Audio Equalizer Waveform */}
            <div className="rounded-2xl bg-slate-950 border border-slate-800 p-4 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
                <span className="flex items-center gap-1.5">
                  <Volume2 className="w-4 h-4 text-emerald-400" />
                  مؤشر الصوت المباشر (Live Waveform)
                </span>
                <span className="tabular-nums text-amber-300">{formatTimer(broadcastSeconds)}</span>
              </div>
              <div className="h-20 flex items-end justify-center gap-1.5 px-2" dir="ltr">
                {eqBars.map((val, idx) => (
                  <div
                    key={idx}
                    className="w-2.5 rounded-t-md transition-all duration-150"
                    style={{
                      height: `${isBroadcasting ? val : 12}%`,
                      background: isBroadcasting
                        ? 'linear-gradient(to top, #10b981, #38bdf8)'
                        : '#334155',
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Broadcast Controls */}
            <div className="flex flex-wrap items-center gap-2.5">
              {!isBroadcasting ? (
                <button
                  type="button"
                  onClick={() => void startBroadcast()}
                  className="flex-1 min-h-[48px] px-5 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                >
                  <Radio className="w-4 h-4" />
                  <span>بدء البث المباشر والتسجيل الآن</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleToggleBroadcastMute}
                    className={`min-h-[46px] px-4 py-2 rounded-2xl font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer ${
                      isMicMuted ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-white'
                    }`}
                  >
                    {isMicMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    <span>{isMicMuted ? 'فك كتم الميكروفون' : 'كتم الميكروفون'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={stopAndPublishBroadcast}
                    className="flex-1 min-h-[46px] px-5 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Square className="w-4 h-4 fill-current" />
                    <span>إنهاء البث ونشر الحلقة</span>
                  </button>
                </>
              )}

              {onOpenLiveRoom && (
                <button
                  type="button"
                  onClick={onOpenLiveRoom}
                  className="min-h-[46px] px-4 py-2 rounded-2xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--accent-primary)] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>فتح قاعة البث الجماعية</span>
                </button>
              )}
            </div>
          </div>

          {/* Live Audience Questions & Stream Notes */}
          <div
            className="lg:col-span-5 rounded-3xl p-5 border space-y-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="flex items-center justify-between">
              <h4 className="text-sm sm:text-base font-extrabold text-[var(--text-primary)] flex items-center gap-2">
                <Users className="w-4 h-4 text-[var(--accent-primary)]" />
                <span>تفاعل المستمعين ومداخلات البث</span>
              </h4>
              <span className="text-xs font-bold text-emerald-600">
                {formatDigits(listenersCount)} مستمع
              </span>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto">
              {liveChatComments.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl p-3 border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] space-y-1"
                >
                  <div className="text-[11px] font-extrabold text-[var(--accent-primary)]">{item.sender}</div>
                  <p className="text-xs text-[var(--text-primary)] leading-relaxed">{item.text}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddListenerNote} className="flex items-center gap-2">
              <input
                type="text"
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder="أضف مداخلة أو سؤالاً للبث..."
                className="flex-1 min-h-[40px] px-3 py-2 rounded-xl border text-xs outline-none"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
              <button
                type="submit"
                className="min-h-[40px] px-4 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-bold cursor-pointer"
              >
                إرسال
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
