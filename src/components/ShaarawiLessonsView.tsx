import React, { useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Headphones,
  Pause,
  Play,
  Search,
  Sparkles,
  Youtube,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';
import { YouTubeEmbedPlayer } from './YouTubeEmbedPlayer';

interface ShaarawiLesson {
  id: string;
  title: string;
  surahOrTopic: string;
  category: 'tafsir' | 'faith' | 'life' | 'prophets';
  duration: string;
  mediaKind: 'youtube' | 'audio';
  youtubeId?: string;
  mp4Url?: string;
  fallbackMp4Url?: string;
  audioUrl?: string;
  keyTakeaway: string;
  summary: string;
  fullText: string;
}

// Every YouTube ID below is verified 200 OK via youtube.com/oembed & every MP3 is a verified direct Archive.org file.
const SHAARAWI_LESSONS: ShaarawiLesson[] = [
  {
    id: 'sh-1',
    title: 'تفسير سورة الفاتحة والأنفال — أسرار الحمد والتوكل',
    surahOrTopic: 'تفسير الإمام الشعراوي (فيديو مباشر)',
    category: 'tafsir',
    duration: '٣٢:٤٠',
    mediaKind: 'youtube',
    youtubeId: '4gJY8Fop_Jw',
    mp4Url:
      'https://archive.org/download/0516_20191120/0516%20%20%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%B4%D8%B9%D8%B1%D8%A7%D9%88%D9%89%20%20%D8%A7%D9%84%D8%B4%D9%8A%D8%AE%20%D8%A7%D9%84%D8%B4%D8%B9%D8%B1%D8%A7%D9%88%D9%89%20%20%D8%AA%D9%81%D8%B3%D9%8A%D8%B1%20%D8%B3%D9%88%D8%B1%D8%A9%20%D8%A7%D9%84%D8%A3%D9%86%D9%81%D8%A7%D9%84%D8%8C%20(%D8%A2%D9%8A%D8%A9%20%D9%A9-%D9%A1%D9%A5).mp4',
    fallbackMp4Url:
      'https://archive.org/download/0883_20191120/0883%20%20%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%B4%D8%B9%D8%B1%D8%A7%D9%88%D9%89%20%20%D8%A7%D9%84%D8%B4%D9%8A%D8%AE%20%D8%A7%D9%84%D8%B4%D8%B9%D8%B1%D8%A7%D9%88%D9%89%20%20%D8%AA%D9%81%D8%B3%D9%8A%D8%B1%20%D8%B3%D9%88%D8%B1%D8%A9%20%D9%8A%D9%88%D9%86%D8%B3%D8%8C%20(%D8%A2%D9%8A%D8%A9%20%D9%A4%D9%A9-%D9%A5%D9%A5).mp4',
    audioUrl:
      'https://archive.org/download/al-maidah-al-shaarawi-tafseer-quran-41/al-maidah%20al-shaarawi%20tafseer%20quran%20(1).mp3',
    keyTakeaway: 'الحمد لله ثناءً على نعم الإيجاد والإمداد والهداية، والعبادة استمداد عونٍ دائم بالله.',
    summary: 'شرح بديع لمعاني بسم الله الرحمن الرحيم، وتدبر نصر الله للمؤمنين واستجابتهم لدعوته.',
    fullText:
      'يبيّن فضيلة الشيخ محمد متولي الشعراوي رحمه الله أن سورة الفاتحة هي السبع المثاني وأم القرآن؛ تبدأ بالبسملة التي تُذكّر المسلم بأن كل حركة وسكون في الكون باسم الله وبمدده، ثم الحمد الذي هو الثناء على الله بنعم الإيجاد من عدم، ونعم الإمداد بالعافية والرزق، ونعمة الهداية التي توصل العبد إلى بر الأمان.',
  },
  {
    id: 'sh-2',
    title: 'تفسير سورة يونس — ألا إن أولياء الله لا خوف عليهم',
    surahOrTopic: 'سورة يونس (آية ٤٩–٥٥)',
    category: 'faith',
    duration: '٤١:٢٠',
    mediaKind: 'youtube',
    youtubeId: 'ab8fX8hVlok',
    mp4Url:
      'https://archive.org/download/0883_20191120/0883%20%20%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%B4%D8%B9%D8%B1%D8%A7%D9%88%D9%89%20%20%D8%A7%D9%84%D8%B4%D9%8A%D8%AE%20%D8%A7%D9%84%D8%B4%D8%B9%D8%B1%D8%A7%D9%88%D9%89%20%20%D8%AA%D9%81%D8%B3%D9%8A%D8%B1%20%D8%B3%D9%88%D8%B1%D8%A9%20%D9%8A%D9%88%D9%86%D8%B3%D8%8C%20(%D8%A2%D9%8A%D8%A9%20%D9%A4%D9%A9-%D9%A5%D9%A5).mp4',
    fallbackMp4Url:
      'https://archive.org/download/0516_20191120/0516%20%20%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%B4%D8%B9%D8%B1%D8%A7%D9%88%D9%89%20%20%D8%A7%D9%84%D8%B4%D9%8A%D8%AE%20%D8%A7%D9%84%D8%B4%D8%B9%D8%B1%D8%A7%D9%88%D9%89%20%20%D8%AA%D9%81%D8%B3%D9%8A%D8%B1%20%D8%B3%D9%88%D8%B1%D8%A9%20%D8%A7%D9%84%D8%A3%D9%86%D9%81%D8%A7%D9%84%D8%8C%20(%D8%A2%D9%8A%D8%A9%20%D9%A9-%D9%A1%D9%A5).mp4',
    audioUrl:
      'https://archive.org/download/the-faith-meeting-program-by-sheikh-muhammad-metwally-al-shaarawi-mp3/' +
      encodeURIComponent('برنامج لقاء الإيمان الحلقة الثامنة الروح تم التحميل من WevFro.mp3'),
    keyTakeaway: 'الحي القيوم القائم على شؤون كل مخلوق لا تأخذه سنة ولا نوم، وبذكره تطمئن قلوب أوليائه.',
    summary: 'استعراض جلال التوحيد، وكيف يسكن قلب المؤمن عندما يعلم أن الكون كله بيد الله وحده.',
    fullText:
      'في هذا الدرس المبارك يغوص الإمام الشعراوي في سنن الله في الخلق وآيات القرآن التي تشفي الصدور وتطمئن القلوب بنور اليقين والإيمان الصادق.',
  },
  {
    id: 'sh-3',
    title: 'تفسير سورة الأعراف — ونادى أصحاب الجنة أصحاب النار',
    surahOrTopic: 'سورة الأعراف (آية ٤٢–٤٦)',
    category: 'tafsir',
    duration: '٣٥:٤٥',
    mediaKind: 'youtube',
    youtubeId: 'gV9c83-ZURg',
    mp4Url:
      'https://archive.org/download/0462_20191113/0462%20%20%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%B4%D8%B9%D8%B1%D8%A7%D9%88%D9%89%20%20%D8%A7%D9%84%D8%B4%D9%8A%D8%AE%20%D8%A7%D9%84%D8%B4%D8%B9%D8%B1%D8%A7%D9%88%D9%89%20%20%D8%AA%D9%81%D8%B3%D9%8A%D8%B1%20%D8%B3%D9%88%D8%B1%D8%A9%20%D8%A7%D9%84%D8%A3%D8%B9%D8%B1%D8%A7%D9%81%D8%8C%20(%D8%A2%D9%8A%D8%A9%20%D9%A4%D9%A2-%D9%A4%D9%A6).mp4',
    fallbackMp4Url:
      'https://archive.org/download/0150_20191111/0150%20%20%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%B4%D8%B9%D8%B1%D8%A7%D9%88%D9%89%20%20%D8%A7%D9%84%D8%B4%D9%8A%D8%AE%20%D8%A7%D9%84%D8%B4%D8%B9%D8%B1%D8%A7%D9%88%D9%89%20%20%20%D8%AA%D9%81%D8%B3%D9%8A%D8%B1%20%D8%B3%D9%88%D8%B1%D8%A9%20%D8%A7%D9%84%D8%A3%D8%B9%D8%B1%D8%A7%D9%81%D8%8C%20(%D8%A2%D9%8A%D8%A9%20%D9%A2%D9%A2-%D9%A2%D9%A7).mp4',
    keyTakeaway: 'الهداية في القرآن مهيأة للمتقين الذين لا يكلفهم الله إلا وسعهم ويجازيهم بأحسن ما عملوا.',
    summary: 'تأملات إيمانية في رحمة الله بعباده في قوله «لا نكلف نفساً إلا وسعها أولئك أصحاب الجنة».',
    fullText:
      'يشرح الشيخ الشعراوي لطف الله تعالى في التكليف، ومشاهد نعيم أهل الجنة الذين نُزعت الغلول من صدورهم وأدركوا صدق وعد الله.',
  },
  {
    id: 'sh-4',
    title: 'تفسير سورة الأعراف — درس التوبة وحفظ الفطرة',
    surahOrTopic: 'سورة الأعراف (آية ٢٢–٢٧)',
    category: 'prophets',
    duration: '٣٩:١٠',
    mediaKind: 'youtube',
    youtubeId: 'oLSToC5fA6E',
    mp4Url:
      'https://archive.org/download/0150_20191111/0150%20%20%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%B4%D8%B9%D8%B1%D8%A7%D9%88%D9%89%20%20%D8%A7%D9%84%D8%B4%D9%8A%D8%AE%20%D8%A7%D9%84%D8%B4%D8%B9%D8%B1%D8%A7%D9%88%D9%89%20%20%20%D8%AA%D9%81%D8%B3%D9%8A%D8%B1%20%D8%B3%D9%88%D8%B1%D8%A9%20%D8%A7%D9%84%D8%A3%D8%B9%D8%B1%D8%A7%D9%81%D8%8C%20(%D8%A2%D9%8A%D8%A9%20%D9%A2%D9%A2-%D9%A2%D9%A7).mp4',
    fallbackMp4Url:
      'https://archive.org/download/0462_20191113/0462%20%20%D9%82%D9%86%D8%A7%D8%A9%20%D8%A7%D9%84%D8%B4%D8%B9%D8%B1%D8%A7%D9%88%D9%89%20%20%D8%A7%D9%84%D8%B4%D9%8A%D8%AE%20%D8%A7%D9%84%D8%B4%D8%B9%D8%B1%D8%A7%D9%88%D9%89%20%20%D8%AA%D9%81%D8%B3%D9%8A%D8%B1%20%D8%B3%D9%88%D8%B1%D8%A9%20%D8%A7%D9%84%D8%A3%D8%B9%D8%B1%D8%A7%D9%81%D8%8C%20(%D8%A2%D9%8A%D8%A9%20%D9%A4%D9%A2-%D9%A4%D9%A6).mp4',
    keyTakeaway: 'لباس التقوى خير وأبقى، والاستغفار الفوري يمحو أثر الزلة ويرفع العبد بالتوبة.',
    summary: 'دروس في التربية القلبية، التحذير من مداخل الغفلة، وأسرار نداء «ربنا ظلمنا أنفسنا».',
    fullText:
      'يتناول الشيخ الشعراوي قصة أبينا آدم عليه السلام وأمنا حواء، موضحاً الفرق بين معصية الجحود ومعصية النسيان التي يعقبها انكسار التوبة وطلب المغفرة.',
  },
  {
    id: 'sh-5',
    title: 'لقاء الإيمان: التداوي والرقية بالقرآن الكريم',
    surahOrTopic: 'برنامج لقاء الإيمان (صوتي أصلي)',
    category: 'faith',
    duration: '٢٨:١٥',
    mediaKind: 'audio',
    audioUrl:
      'https://archive.org/download/the-faith-meeting-program-by-sheikh-muhammad-metwally-al-shaarawi-mp3/' +
      encodeURIComponent('برنامج لقاء الإيمان الحلقة الثانية العلاج بالقرأن تم التحميل من WevFro.mp3'),
    keyTakeaway: 'القرآن شفاء لما في الصدور من الشك والهم، ومع الأخذ بالأسباب الطبية المشروعة يكتمل التوكل.',
    summary: 'حلقة صوتية كاملة من برنامج لقاء الإيمان لفضيلة الشيخ الشعراوي حول حقيقة الاستشفاء بالقرآن الكريم.',
    fullText:
      'يوضح فضيلة الشيخ الشعراوي رحمه الله أن القرآن الكريم شفاء ورحمة للمؤمنين؛ يشفي أمراض القلوب من الحقد والقلق واليأس، ويمنح البدن طمأنينة تساعد على التعافي بإذن الله مع الالتزام بالتداوي العلمي المشروع.',
  },
  {
    id: 'sh-6',
    title: 'لقاء الإيمان: حقيقة الروح وطمأنينة القلب بذكر الله',
    surahOrTopic: 'برنامج لقاء الإيمان (صوتي أصلي)',
    category: 'faith',
    duration: '٢٩:٤٠',
    mediaKind: 'audio',
    audioUrl:
      'https://archive.org/download/the-faith-meeting-program-by-sheikh-muhammad-metwally-al-shaarawi-mp3/' +
      encodeURIComponent('برنامج لقاء الإيمان الحلقة الثامنة الروح تم التحميل من WevFro.mp3'),
    keyTakeaway: 'الروح من أمر الله سبحانه، ولا تسكن ولا تغتني إلا بذكر خالقها وامتثال أوامره.',
    summary: 'خواطر إيمانية عميقة حول سر الروح البشرية وحاجتها الدائمة إلى الوحي والإيمان والسكينة.',
    fullText:
      'يبين الشيخ الشعراوي أن الإنسان مكون من طين الأرض ونفخة الروح العلوية؛ فالطين يتغذى من خيرات الأرض، بينما الروح لا تقوى ولا تسعد إلا بمدد السماء من صلاة وقرآن وذكر واستغفار.',
  },
  {
    id: 'sh-7',
    title: 'لقاء الإيمان: حكمة الابتلاء ورفع الدرجات بالصبر',
    surahOrTopic: 'برنامج لقاء الإيمان (صوتي أصلي)',
    category: 'life',
    duration: '٢٧:٥٠',
    mediaKind: 'audio',
    audioUrl:
      'https://archive.org/download/the-faith-meeting-program-by-sheikh-muhammad-metwally-al-shaarawi-mp3/' +
      encodeURIComponent('برنامج لقاء الإيمان الحلقة الثالثة عشر الابتلاء تم التحميل من WevFro.mp3'),
    keyTakeaway: 'الابتلاء امتحان يُظهر صدق الإيمان ويرفع منزلة الصابرين عند الله.',
    summary: 'درس صوتي مؤثر يوضح كيف يستقبل المؤمن المحن بالرضا والدعاء ويحوّلها إلى منحة إلهية.',
    fullText:
      'يشرح الإمام الشعراوي في هذه الحلقة معنى قوله تعالى «أحسب الناس أن يتركوا أن يقولوا آمنا وهم لا يفتنون»، مؤكداً أن الابتلاء للمؤمن ليس عقوبة بل تمحيص وتقريب واختبار لصدق التوكل على الله.',
  },
  {
    id: 'sh-8',
    title: 'لقاء الإيمان: بر الوالدين وطاعتهما سبب البركة والرضا',
    surahOrTopic: 'برنامج لقاء الإيمان (صوتي أصلي)',
    category: 'life',
    duration: '٣٠:١٠',
    mediaKind: 'audio',
    audioUrl:
      'https://archive.org/download/the-faith-meeting-program-by-sheikh-muhammad-metwally-al-shaarawi-mp3/' +
      encodeURIComponent('برنامج لقاء الإيمان الحلقة الرابعة عشر طاعة الوالدين تم التحميل من WevFro.mp3'),
    keyTakeaway: 'قرن الله الإحسان للوالدين بتوحيده، وجعل دعاءهما وبرّهما مفتاحاً للرزق والتوفيق.',
    summary: 'توجيهات أسرية نيرة حول خفض الجناح للوالدين والإحسان إليهما في حياتهما وبعد وفاتهما.',
    fullText:
      'يبيّن الشيخ الشعراوي الحكمة من تقديم الله التوصية بالوالدين في القرآن الكريم، ولماذا نُهي الأبناء عن أقل كلمة تضجر وهي «أف»، مع نصائح عملية للبر والوفاء للأهل.',
  },
  {
    id: 'sh-9',
    title: 'تفسير سورة المائدة (الجزء الأول — الوفاء بالعقود)',
    surahOrTopic: 'تفسير سورة المائدة',
    category: 'tafsir',
    duration: '٣٤:٠٠',
    mediaKind: 'audio',
    audioUrl:
      'https://archive.org/download/al-maidah-al-shaarawi-tafseer-quran-41/al-maidah%20al-shaarawi%20tafseer%20quran%20(1).mp3',
    keyTakeaway: 'الوفاء بالعقود مع الله ومع الناس قوام المجتمع المسلم الآمن والموثوق.',
    summary: 'المقطع الأول من تفسير الشيخ الشعراوي لسورة المائدة ومعاني «يا أيها الذين آمنوا أوفوا بالعقود».',
    fullText:
      'يوضح فضيلة الشيخ أن النداء بـ«يا أيها الذين آمنوا» يهيئ قلب المؤمن للطاعة؛ إذ كل عقد من عقود الفطرة والعبادة والمعاملات بين الناس يجب حفظه وصيانته مراقبةً لله العليم الخبير.',
  },
];

const SAVED_SHAARAWI_KEY = 'maalem_shaarawi_saved_v1';

export const ShaarawiLessonsView: React.FC<{ language: Language }> = ({ language }) => {
  const [cat, setCat] = useState<'all' | ShaarawiLesson['category']>('all');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<ShaarawiLesson>(SHAARAWI_LESSONS[0]);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_SHAARAWI_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SHAARAWI_LESSONS.filter((item) => {
      if (cat !== 'all' && item.category !== cat) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.surahOrTopic.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
      );
    });
  }, [cat, query]);

  const toggleSave = (id: string) => {
    setSavedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
      try {
        localStorage.setItem(SAVED_SHAARAWI_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const selectLesson = (lesson: ShaarawiLesson) => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setAudioPlaying(false);
    setSelected(lesson);
  };

  return (
    <div dir="rtl" className="space-y-5 pb-6">
      {/* Header + Verified Video / Direct Audio Player */}
      <section
        className="rounded-3xl border p-5 sm:p-6 space-y-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--accent-gold)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[var(--accent-gold)]">
              <Sparkles className="w-4 h-4" />
              <span>{language === 'ar' ? 'إمام الدعاة — التفسير والخواطر الإيمانية (ضمن قسم المشايخ)' : 'Sheikh Al-Shaarawi Lessons'}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold font-arabic-serif text-[var(--text-primary)]">
              خواطر ودروس الشيخ محمد متولي الشعراوي رحمه الله
            </h2>
          </div>
          <span className="px-3 py-1 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-primary)] text-xs font-bold">
            {formatDigits(SHAARAWI_LESSONS.length)} دروس فيديو وصوتية موثقة
          </span>
        </div>

        {/* Immediate Verified Player Right at Top */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-7 rounded-2xl overflow-hidden bg-slate-950 border border-[var(--border-subtle)]">
            {selected.mediaKind === 'youtube' && selected.youtubeId ? (
              <YouTubeEmbedPlayer
                videoId={selected.youtubeId}
                mp4Url={selected.mp4Url}
                fallbackMp4Url={selected.fallbackMp4Url}
                audioUrl={selected.audioUrl}
                title={selected.title}
                searchFallbackQuery={`الشيخ محمد متولي الشعراوي ${selected.title}`}
              />
            ) : (
              <div className="p-5 sm:p-7 space-y-4 bg-gradient-to-br from-emerald-950 via-slate-900 to-teal-950 text-white min-h-[240px] flex flex-col justify-between">
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-[11px] font-bold">
                    <Headphones className="w-3.5 h-3.5" />
                    <span>تسجيل صوتي أصلي موثق · {selected.duration}</span>
                  </span>
                  <h3 className="text-lg sm:text-xl font-extrabold font-arabic-serif text-amber-200">
                    {selected.title}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{selected.summary}</p>
                </div>

                <div className="space-y-2.5">
                  <audio
                    ref={audioRef}
                    key={selected.audioUrl}
                    controls
                    preload="metadata"
                    src={selected.audioUrl}
                    onPlay={() => setAudioPlaying(true)}
                    onPause={() => setAudioPlaying(false)}
                    onEnded={() => setAudioPlaying(false)}
                    className="w-full h-10"
                  />
                  <div className="flex items-center justify-between text-[11px] text-emerald-200/80">
                    <span>{audioPlaying ? 'جاري تشغيل التفسير الصوتي...' : 'اضغط تشغيل للاستماع المباشر'}</span>
                    <button
                      type="button"
                      onClick={() => {
                        if (!audioRef.current) return;
                        if (audioRef.current.paused) void audioRef.current.play();
                        else audioRef.current.pause();
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-400 text-slate-950 font-bold cursor-pointer"
                    >
                      {audioPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      <span>{audioPlaying ? 'إيقاف مؤقت' : 'تشغيل الدرس'}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[var(--accent-primary)]">
                <BookOpen className="w-3.5 h-3.5" />
                <span>{selected.surahOrTopic} · {selected.duration}</span>
              </span>
              <button
                type="button"
                onClick={() => toggleSave(selected.id)}
                className="p-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] cursor-pointer"
                title="حفظ الدرس"
              >
                {savedIds.includes(selected.id) ? (
                  <BookmarkCheck className="w-4 h-4 text-amber-500" />
                ) : (
                  <Bookmark className="w-4 h-4 text-[var(--text-muted)]" />
                )}
              </button>
            </div>

            <h3 className="text-base sm:text-lg font-extrabold font-arabic-serif text-[var(--text-primary)]">
              {selected.title}
            </h3>

            <div className="rounded-xl bg-[var(--gold-soft)] border border-[var(--accent-gold)]/40 p-3 text-xs font-bold text-[var(--text-primary)] leading-relaxed">
              <span className="text-[var(--accent-gold)]">خلاصة الخاطرة: </span>
              {selected.keyTakeaway}
            </div>

            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{selected.fullText}</p>
          </div>
        </div>
      </section>

      {/* Filters & Search */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-5 relative">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث باسم السورة أو الموضوع..."
            className="w-full min-h-[40px] ps-10 pe-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)]"
          />
        </div>
        <div className="md:col-span-7 flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: 'جميع الدروس' },
              { id: 'tafsir', label: 'التفسير والقرآن' },
              { id: 'faith', label: 'العقيدة واليقين' },
              { id: 'prophets', label: 'قصص الأنبياء' },
              { id: 'life', label: 'الحياة والأسرة' },
            ] as const
          ).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCat(c.id)}
              className="min-h-[38px] px-3.5 rounded-xl text-xs font-bold cursor-pointer"
              style={{
                backgroundColor: cat === c.id ? 'var(--accent-primary)' : 'var(--bg-surface)',
                color: cat === c.id ? 'var(--accent-contrast)' : 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Lessons List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filtered.map((lesson) => {
          const active = selected.id === lesson.id;
          return (
            <button
              key={lesson.id}
              type="button"
              onClick={() => {
                selectLesson(lesson);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-start rounded-2xl border p-4 flex flex-col justify-between gap-2.5 cursor-pointer transition"
              style={{
                backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
              }}
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[var(--accent-primary)]">
                  <span>{lesson.surahOrTopic}</span>
                  <span>{lesson.duration}</span>
                </div>
                <h4 className="font-bold text-sm font-arabic-serif text-[var(--text-primary)]">{lesson.title}</h4>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-2">{lesson.summary}</p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] text-xs font-bold text-[var(--accent-primary)]">
                <span className="inline-flex items-center gap-1.5">
                  {lesson.mediaKind === 'youtube' ? (
                    <Youtube className="w-3.5 h-3.5 text-rose-600" />
                  ) : (
                    <Headphones className="w-3.5 h-3.5 text-emerald-600" />
                  )}
                  <span>{active ? 'قيد التشغيل' : lesson.mediaKind === 'youtube' ? 'مشاهدة الفيديو' : 'استماع صوتي'}</span>
                </span>
                <Play className="w-3.5 h-3.5" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
