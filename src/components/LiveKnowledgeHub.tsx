import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ExternalLink,
  FileText,
  GraduationCap,
  Headphones,
  Loader2,
  Play,
  Search,
  Sparkles,
  Users,
  Video,
} from 'lucide-react';
import { formatDigits } from '../data/adhkar';
import {
  SCHOLARS_100_DIRECTORY,
  SCHOLAR_CATEGORY_LABELS,
  ScholarCategory,
} from '../data/scholars100Data';

interface WikiSnippet {
  pageid: number;
  title: string;
  snippet: string;
}

/** 109+ Scholars & Preachers Directory Panel wired directly to Islamway, Islamweb & YouTube */
export const Scholars100DirectoryPanel: React.FC = () => {
  const [cat, setCat] = useState<ScholarCategory | 'all'>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SCHOLARS_100_DIRECTORY.filter((s) => {
      if (cat !== 'all' && s.category !== cat) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.title.toLowerCase().includes(q) ||
        s.specialty.toLowerCase().includes(q) ||
        s.countryOrEra.toLowerCase().includes(q)
      );
    });
  }, [cat, query]);

  return (
    <div className="space-y-4 rounded-3xl border p-4 sm:p-5" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }} dir="rtl">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base sm:text-lg font-extrabold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Users className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
            <span>موسوعة {formatDigits(SCHOLARS_100_DIRECTORY.length)} عالم وشيخ وداعية</span>
          </h3>
          <p className="text-xs opacity-75">
            وصول مباشر لصوتيات ومرئيات وفتاوى وكتب ومقالات كل شيخ من طريق الإسلام وإسلام ويب ويوتيوب
          </p>
        </div>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 right-3 opacity-55" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث باسم الشيخ أو العالم أو التخصص أو الجزائر..."
          className="w-full min-w-0 pr-9 pl-3 py-2.5 rounded-2xl border text-xs sm:text-sm outline-none"
          style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
        />
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {(Object.keys(SCHOLAR_CATEGORY_LABELS) as Array<ScholarCategory | 'all'>).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className="shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer"
            style={{
              backgroundColor: cat === c ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
              color: cat === c ? '#ffffff' : 'var(--text-primary)',
              borderColor: cat === c ? 'var(--accent-primary)' : 'var(--border-subtle)',
            }}
          >
            {SCHOLAR_CATEGORY_LABELS[c]}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[520px] overflow-y-auto pr-0.5">
        {filtered.map((s) => (
          <div
            key={s.id}
            className="rounded-2xl border p-3.5 space-y-2 flex flex-col justify-between"
            style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="space-y-1">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold opacity-70">{s.title} · {s.countryOrEra}</span>
                  <h4 className="text-sm font-extrabold" style={{ color: 'var(--text-primary)' }}>{s.name}</h4>
                </div>
              </div>
              <p className="text-[11px] opacity-80 leading-relaxed">{s.specialty}</p>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              <a
                href={s.islamwayUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-w-[82px] py-1.5 px-2 rounded-xl bg-emerald-600 text-white text-[10.5px] font-extrabold flex items-center justify-center gap-1"
              >
                <Headphones className="w-3 h-3" />
                <span>طريق الإسلام</span>
              </a>
              <a
                href={s.islamwebUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-w-[82px] py-1.5 px-2 rounded-xl bg-sky-600 text-white text-[10.5px] font-extrabold flex items-center justify-center gap-1"
              >
                <BookOpen className="w-3 h-3" />
                <span>إسلام ويب</span>
              </a>
              <a
                href={s.youtubeQuery}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-w-[74px] py-1.5 px-2 rounded-xl bg-red-600 text-white text-[10.5px] font-extrabold flex items-center justify-center gap-1"
              >
                <Video className="w-3 h-3" />
                <span>يوتيوب</span>
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/** Live Arabic Wikipedia & Deep-Web Encyclopedia Search (Unlocks 1,000,000+ real articles in Psychology, Science, History, Literature) */
export const LiveEncyclopediaArticlesPanel: React.FC<{
  defaultTopic?: string;
  heading?: string;
  quickTopics?: string[];
}> = ({
  defaultTopic = 'علم النفس المعرفي',
  heading = 'الموسوعة الحية للمقالات والعلوم (بحث فوري في ملايين المقالات)',
  quickTopics = [
    'علم النفس المعرفي',
    'تاريخ الجزائر',
    'الفيزياء الحديثة',
    'الطب والعلوم الصحية',
    'الفلسفة الإسلامية',
    'علم الفلك والكون',
    'الأدب العربي',
    'التربية وتطوير الذات',
    'الأندلس وحضارتها',
    'الذكاء الاصطناعي',
  ],
}) => {
  const [topic, setTopic] = useState(defaultTopic);
  const [results, setResults] = useState<WikiSnippet[]>([]);
  const [loading, setLoading] = useState(false);

  const runSearch = useCallback(async (q: string) => {
    const clean = q.trim();
    if (!clean) return;
    setLoading(true);
    try {
      const url = `https://ar.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(clean)}&srlimit=12&utf8=&format=json&origin=*`;
      const resp = await fetch(url);
      if (!resp.ok) throw new Error('wiki failed');
      const json = (await resp.json()) as {
        query?: { search?: Array<{ pageid: number; title: string; snippet: string }> };
      };
      setResults(
        (json.query?.search || []).map((r) => ({
          pageid: r.pageid,
          title: r.title,
          snippet: r.snippet.replace(/<[^>]+>/g, ''),
        }))
      );
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void runSearch(defaultTopic);
  }, [defaultTopic, runSearch]);

  return (
    <div className="space-y-3 rounded-3xl border p-4 sm:p-5" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }} dir="rtl">
      <h3 className="text-base font-extrabold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
        <Sparkles className="w-5 h-5" style={{ color: 'var(--accent-gold)' }} />
        <span>{heading}</span>
      </h3>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void runSearch(topic);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="ابحث عن أي علم أو مقال أو عالم أو كتاب..."
          className="flex-1 min-w-0 px-3 py-2.5 rounded-2xl border text-xs sm:text-sm outline-none"
          style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
        />
        <button
          type="submit"
          className="px-4 py-2.5 rounded-2xl font-extrabold text-xs text-white shrink-0 cursor-pointer flex items-center gap-1"
          style={{ backgroundColor: 'var(--accent-primary)' }}
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          <span>بحث</span>
        </button>
      </form>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {quickTopics.map((qt) => (
          <button
            key={qt}
            type="button"
            onClick={() => {
              setTopic(qt);
              void runSearch(qt);
            }}
            className="shrink-0 px-2.5 py-1.5 rounded-xl border text-[11px] font-bold cursor-pointer"
            style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
          >
            {qt}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {results.map((r) => (
          <a
            key={r.pageid}
            href={`https://ar.wikipedia.org/?curid=${r.pageid}`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-2xl border p-3 space-y-1 hover:shadow-sm transition"
            style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-extrabold" style={{ color: 'var(--accent-primary)' }}>{r.title}</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-60 shrink-0" />
            </div>
            <p className="text-[11px] leading-relaxed opacity-80 line-clamp-3">{r.snippet}...</p>
          </a>
        ))}
      </div>
    </div>
  );
};

/** Algeria Education Rich Hub — Direct Past Exams (حوليات), Books, Summaries & YouTube Lessons across Primary, Middle (BEM) & Secondary (BAC) */
export const AlgeriaEducationMegaHub: React.FC = () => {
  const levels = [
    {
      title: 'التعليم الابتدائي (1AP - 5AP)',
      desc: 'ملخصات، فروض، اختبارات، كتب مدرسية وسيناريوهات تعليمية لجميع الفصول',
      links: [
        { label: 'اختبارات وفروض DZExams', url: 'https://www.dzexams.com/ar/5ap' },
        { label: 'بنك التعليم الابتدائي', url: 'https://www.ency-education.com/primary.html' },
        { label: 'دروس يوتيوب للابتدائي', url: 'https://www.youtube.com/results?search_query=دروس+التعليم+الابتدائي+الجزائر+الفصول+الثلاثة' },
      ],
    },
    {
      title: 'التعليم المتوسط (1AM - 4AM · BEM)',
      desc: 'حوليات شهادة التعليم المتوسط مع الحلول النموذجية وجميع المواد بالمعاملات',
      links: [
        { label: 'حوليات ومواضيع BEM', url: 'https://www.dzexams.com/ar/bem' },
        { label: 'دروس وملخصات المتوسط', url: 'https://www.ency-education.com/4am.html' },
        { label: 'أساتذة يوتيوب للرابعة متوسط', url: 'https://www.youtube.com/results?search_query=مراجعة+شاملة+شهادة+التعليم+المتوسط+BEM+الجزائر' },
      ],
    },
    {
      title: 'التعليم الثانوي والبكالوريا (1AS - 3AS · BAC)',
      desc: 'آلاف الحوليات والكتب والملخصات لجميع الشعب: علوم تجريبية، رياضيات، تقني، آداب، لغات وتسيير',
      links: [
        { label: 'حوليات البكالوريا بالحلول', url: 'https://www.dzexams.com/ar/bac' },
        { label: 'بنك البكالوريا Ency-Education', url: 'https://www.ency-education.com/bac.html' },
        { label: 'ملخصات ودروس فيديو BAC', url: 'https://www.youtube.com/results?search_query=دروس+وملخصات+البكالوريا+الجزائر+جميع+الشعب' },
      ],
    },
  ];

  return (
    <div className="space-y-3 rounded-3xl border p-4 sm:p-5" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }} dir="rtl">
      <h3 className="text-base font-extrabold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
        <GraduationCap className="w-5 h-5 text-emerald-600" />
        <span>مكتبة الحوليات والكتب والاختبارات الجزائرية الشاملة (آلاف المواضيع المحلولة)</span>
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {levels.map((lv) => (
          <div
            key={lv.title}
            className="rounded-2xl border p-3.5 space-y-2.5"
            style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
          >
            <div>
              <h4 className="text-sm font-extrabold" style={{ color: 'var(--accent-primary)' }}>{lv.title}</h4>
              <p className="text-[11px] opacity-80 leading-relaxed">{lv.desc}</p>
            </div>
            <div className="space-y-1.5">
              {lv.links.map((lk) => (
                <a
                  key={lk.url}
                  href={lk.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2 px-3 rounded-xl border text-[11px] font-bold flex items-center justify-between gap-2 hover:brightness-95"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                >
                  <span className="truncate flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="truncate">{lk.label}</span>
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-60 shrink-0" />
                </a>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/** YouTube Mega Documentary Hub (Unlocks 2,000+ historical, scientific, Islamic, Algerian & National Geographic documentaries) */
export const YoutubeDocumentaryMegaHub: React.FC = () => {
  const [docQuery, setDocQuery] = useState('');
  const channels = [
    { label: 'الجزيرة الوثائقية (كاملة)', q: 'الجزيرة الوثائقية فيلم كامل' },
    { label: 'ناشيونال جيوغرافيك أبوظبي', q: 'ناشيونال جيوغرافيك أبوظبي وثائقي كامل' },
    { label: 'الجزيرة 360 وثائقيات', q: 'الجزيرة 360 وثائقيات التاريخ' },
    { label: 'تاريخ الثورة الجزائرية', q: 'وثائقي الثورة الجزائرية أول نوفمبر كامل' },
    { label: 'وثائقيات التاريخ الإسلامي', q: 'وثائقي التاريخ الإسلامي والأندلس كامل' },
    { label: 'المجد الوثائقية', q: 'قناة المجد الوثائقية فيلم كامل' },
    { label: 'وثائقيات الفضاء والكون', q: 'وثائقي الفضاء والكون والنجوم مترجم كامل' },
    { label: 'عجائب الطبيعة والمحيطات', q: 'وثائقي عالم الحيوان والمحيطات عربي كامل' },
    { label: 'الطب وجسم الإنسان', q: 'وثائقي جسم الإنسان والطب الحديث عربي' },
    { label: 'حضارات قديمة ومصر وبابل', q: 'وثائقي الحضارات القديمة كامل عربي' },
  ];

  return (
    <div className="space-y-3 rounded-3xl border p-4 sm:p-5" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }} dir="rtl">
      <h3 className="text-base font-extrabold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
        <Play className="w-5 h-5 text-red-600" />
        <span>مكتبة يوتيوب الوثائقية الكبرى (+2000 فيلم وثائقي وتاريخي وعلمي)</span>
      </h3>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!docQuery.trim()) return;
          window.open(
            `https://www.youtube.com/results?search_query=${encodeURIComponent(`وثائقي ${docQuery.trim()}`)}`,
            '_blank',
            'noopener,noreferrer'
          );
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={docQuery}
          onChange={(e) => setDocQuery(e.target.value)}
          placeholder="ابحث عن أي فيلم وثائقي في يوتيوب..."
          className="flex-1 min-w-0 px-3 py-2.5 rounded-2xl border text-xs sm:text-sm outline-none"
          style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
        />
        <button
          type="submit"
          className="px-4 py-2.5 rounded-2xl bg-red-600 text-white font-extrabold text-xs shrink-0 cursor-pointer"
        >
          بحث في يوتيوب
        </button>
      </form>
      <div className="flex flex-wrap gap-1.5">
        {channels.map((ch) => (
          <a
            key={ch.label}
            href={`https://www.youtube.com/results?search_query=${encodeURIComponent(ch.q)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 rounded-xl border text-[11px] font-bold flex items-center gap-1 hover:brightness-95"
            style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
          >
            <Video className="w-3 h-3 text-red-600" />
            <span>{ch.label}</span>
          </a>
        ))}
      </div>
    </div>
  );
};
