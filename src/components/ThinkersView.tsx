import React, { useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Globe,
  GraduationCap,
  Lightbulb,
  Loader2,
  Paperclip,
  Printer,
  Quote,
  Search,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { Language } from '../types';
import {
  THINKERS_CATALOG,
  ThinkerDiscipline,
  ThinkerOriginGroup,
  ThinkerProfile,
} from '../data/thinkersData';
import { formatDigits, stripTashkeel } from '../data/adhkar';
import { printOrSaveAsPdf } from '../utils/bookExporter';

interface ThinkersViewProps {
  language: Language;
}

const DISCIPLINE_LABELS: Record<'all' | ThinkerDiscipline, Record<Language, string>> = {
  all: { ar: 'جميع المجالات', fr: 'Tous domaines', en: 'All Fields' },
  philosophy: { ar: 'الفلسفة والمنهج', fr: 'Philosophie', en: 'Philosophy' },
  science: { ar: 'العلوم والاكتشاف', fr: 'Sciences', en: 'Science' },
  civilization: { ar: 'الحضارة والاجتماع', fr: 'Civilisation', en: 'Civilization' },
  literature: { ar: 'الأدب والنقد', fr: 'Littérature', en: 'Literature' },
};

export const ThinkersView: React.FC<ThinkersViewProps> = ({ language }) => {
  const detailCardRef = useRef<HTMLElement | null>(null);
  const [originFilter, setOriginFilter] = useState<'all' | ThinkerOriginGroup>('all');
  const [disciplineFilter, setDisciplineFilter] = useState<'all' | ThinkerDiscipline>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(THINKERS_CATALOG[0].id);
  const [selectedWorkTitle, setSelectedWorkTitle] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [wikiSummary, setWikiSummary] = useState<string | null>(null);
  const [wikiUrl, setWikiUrl] = useState<string | null>(null);
  const [wikiLoading, setWikiLoading] = useState(false);
  const [studyNote, setStudyNote] = useState<string>(() => {
    try {
      return localStorage.getItem(`maalem_thinker_notes_${THINKERS_CATALOG[0].id}`) || '';
    } catch {
      return '';
    }
  });
  const [noteSavedFlash, setNoteSavedFlash] = useState(false);

  const filteredThinkers = useMemo(() => {
    const q = stripTashkeel(searchQuery.trim()).toLowerCase();
    return THINKERS_CATALOG.filter((item) => {
      if (originFilter !== 'all' && item.originGroup !== originFilter) return false;
      if (disciplineFilter !== 'all' && item.discipline !== disciplineFilter) return false;
      if (!q) return true;
      return stripTashkeel(
        `${item.name.ar} ${item.name.en} ${item.epithet.ar} ${item.bio} ${item.majorWorks.join(' ')} ${item.keyIdeas.join(' ')}`
      )
        .toLowerCase()
        .includes(q);
    });
  }, [originFilter, disciplineFilter, searchQuery]);

  const activeThinker: ThinkerProfile = useMemo(() => {
    return (
      filteredThinkers.find((t) => t.id === selectedId) ??
      filteredThinkers[0] ??
      THINKERS_CATALOG[0]
    );
  }, [filteredThinkers, selectedId]);

  const arabCount = useMemo(
    () => THINKERS_CATALOG.filter((t) => t.originGroup === 'arab').length,
    []
  );
  const globalCount = useMemo(
    () => THINKERS_CATALOG.filter((t) => t.originGroup === 'global').length,
    []
  );

  const handleSelectThinker = (t: ThinkerProfile) => {
    setSelectedId(t.id);
    setSelectedWorkTitle(t.majorWorksDetails?.[0]?.title || t.majorWorks[0] || null);
    setWikiSummary(null);
    setWikiUrl(null);
    try {
      setStudyNote(localStorage.getItem(`maalem_thinker_notes_${t.id}`) || '');
    } catch {
      setStudyNote('');
    }
    setNoteSavedFlash(false);
    window.setTimeout(() => {
      detailCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleSaveStudyNote = (nextNote: string) => {
    setStudyNote(nextNote);
    try {
      localStorage.setItem(`maalem_thinker_notes_${activeThinker.id}`, nextNote);
      setNoteSavedFlash(true);
      window.setTimeout(() => setNoteSavedFlash(false), 1400);
    } catch {
      // ignore storage errors
    }
  };

  const handleDownloadStudySheet = (t: ThinkerProfile) => {
    const content = [
      `بطاقة دراسة ومرفقات معرفية: ${t.name.ar}`,
      `الصفة: ${t.epithet.ar}`,
      `الحقبة / البلد: ${t.era} · ${t.country}`,
      '',
      '--- السيرة الفكرية ---',
      t.bio,
      '',
      '--- أبرز الأفكار والمنهج ---',
      ...t.keyIdeas.map((idea, i) => `${i + 1}. ${idea}`),
      '',
      '--- أهم المؤلفات والآثار ---',
      ...t.majorWorks.map((w, i) => {
        const d = t.majorWorksDetails?.find((x) => x.title === w);
        return `${i + 1}. ${w}${d?.summary ? ` — ${d.summary}` : ''}`;
      }),
      '',
      '--- مقولة مأثورة ---',
      t.famousQuote,
      studyNote.trim() ? `\n--- ملاحظاتي الشخصية ---\n${studyNote.trim()}` : '',
    ].join('\n');
    const blob = new Blob([`\uFEFF${content}`], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${t.id}-study-sheet.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleLoadWikiSummary = async (t: ThinkerProfile) => {
    setWikiLoading(true);
    setWikiSummary(null);
    try {
      const resp = await fetch(
        `https://ar.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(t.wikiTitle)}`
      );
      if (resp.ok) {
        const data = (await resp.json()) as {
          extract?: string;
          content_urls?: { desktop?: { page?: string } };
        };
        if (data.extract) {
          setWikiSummary(data.extract);
          setWikiUrl(
            data.content_urls?.desktop?.page ||
              `https://ar.wikipedia.org/wiki/${encodeURIComponent(t.wikiTitle)}`
          );
          return;
        }
      }
      setWikiSummary('تعذر جلب النبذة الموسوعية الحية في هذه اللحظة.');
    } catch {
      setWikiSummary('تعذر الاتصال بالموسوعة الحية حالياً، يمكنك الاطلاع على السيرة الكاملة المدمجة أعلاه.');
    } finally {
      setWikiLoading(false);
    }
  };

  const handleCopyThinker = async (t: ThinkerProfile) => {
    const text = `${t.name[language]} — ${t.epithet[language]}\n${t.era} · ${t.country}\n\n${t.bio}\n\nأبرز الأفكار:\n- ${t.keyIdeas.join('\n- ')}\n\nأشهر المؤلفات:\n- ${t.majorWorks.join('\n- ')}\n\n${t.famousQuote}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(t.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header & Filters Card */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7 shadow-[var(--shadow-card)] space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[var(--accent-primary)]">
              <GraduationCap className="w-4 h-4" />
              <span>
                {language === 'ar'
                  ? 'موسوعة الفكر والعلوم والحضارة الإنسانية'
                  : 'Arab & World Thinkers Encyclopedia'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold font-arabic-serif text-[var(--text-primary)]">
              {language === 'ar'
                ? 'المفكرين العرب والمفكرين العالميين'
                : 'Arab & Global Thinkers'}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              تعرف على رواد الفكر والعلم والحضارة في التراث العربي والإسلامي والفكر العالمي مع أفكارهم التأسيسية ومؤلفاتهم وأقوالهم.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="px-3.5 py-2 rounded-2xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)]">
              {formatDigits(arabCount)} مفكراً عربياً · {formatDigits(globalCount)} مفكراً عالمياً
            </div>
          </div>
        </div>

        {/* Group Switcher */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {(
            [
              {
                id: 'all',
                labelAr: `الجميع (${formatDigits(THINKERS_CATALOG.length)})`,
                labelEn: `All (${THINKERS_CATALOG.length})`,
                icon: Globe,
              },
              {
                id: 'arab',
                labelAr: `المفكرون العرب والمسلمون (${formatDigits(arabCount)})`,
                labelEn: `Arab & Muslim (${arabCount})`,
                icon: UserCheck,
              },
              {
                id: 'global',
                labelAr: `المفكرون والعلماء العالميون (${formatDigits(globalCount)})`,
                labelEn: `Global Thinkers (${globalCount})`,
                icon: Sparkles,
              },
            ] as const
          ).map((grp) => {
            const Icon = grp.icon;
            const active = originFilter === grp.id;
            return (
              <button
                key={grp.id}
                type="button"
                onClick={() => setOriginFilter(grp.id)}
                className="min-h-[44px] px-4 py-2.5 rounded-2xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition"
                style={{
                  backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                  color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                  borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                }}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{language === 'ar' ? grp.labelAr : grp.labelEn}</span>
              </button>
            );
          })}
        </div>

        {/* Search + Discipline Pills */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث باسم المفكر أو الفكرة أو الكتاب..."
              className="w-full min-h-[42px] ps-10 pe-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs sm:text-sm text-[var(--text-primary)] outline-none"
            />
          </div>
          <div className="md:col-span-7 flex flex-wrap gap-1.5">
            {(Object.keys(DISCIPLINE_LABELS) as Array<'all' | ThinkerDiscipline>).map((disc) => {
              const active = disciplineFilter === disc;
              return (
                <button
                  key={disc}
                  type="button"
                  onClick={() => setDisciplineFilter(disc)}
                  className="min-h-[36px] px-3 rounded-xl text-xs font-bold border transition"
                  style={{
                    backgroundColor: active ? 'var(--accent-gold)' : 'var(--bg-surface-alt)',
                    color: active ? '#FFFFFF' : 'var(--text-secondary)',
                    borderColor: active ? 'var(--accent-gold)' : 'var(--border-subtle)',
                  }}
                >
                  {DISCIPLINE_LABELS[disc][language]}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Master-Detail Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Directory List */}
        <aside className="lg:col-span-5 space-y-2.5 max-h-[680px] overflow-y-auto pe-1">
          {filteredThinkers.map((item) => {
            const selected = activeThinker.id === item.id;
            const initial = item.name.ar.replace(/^د\.\s+/, '').slice(0, 1) || 'م';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectThinker(item)}
                className="w-full text-start p-3.5 rounded-2xl border flex items-start gap-3 transition cursor-pointer"
                style={{
                  backgroundColor: selected ? 'var(--accent-soft)' : 'var(--bg-surface)',
                  borderColor: selected ? 'var(--accent-primary)' : 'var(--border-subtle)',
                }}
              >
                <span
                  className="w-11 h-11 rounded-2xl flex items-center justify-center font-bold text-lg font-arabic-serif shrink-0"
                  style={{
                    backgroundColor: selected ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                    color: selected ? 'var(--accent-contrast)' : 'var(--accent-gold)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  {initial}
                </span>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[var(--text-primary)] truncate">
                      {item.name[language]}
                    </span>
                    <span
                      className="text-[10px] font-bold px-2 py-0.5 rounded-md shrink-0"
                      style={{
                        backgroundColor: item.originGroup === 'arab' ? 'rgba(4,120,87,0.12)' : 'rgba(29,78,216,0.12)',
                        color: item.originGroup === 'arab' ? '#047857' : '#1D4ED8',
                      }}
                    >
                      {item.originGroup === 'arab' ? 'عربي/إسلامي' : 'عالمي'}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-[var(--accent-gold)] truncate">
                    {item.epithet[language]}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] truncate">
                    {item.era} · {item.country}
                  </div>
                </div>
              </button>
            );
          })}
          {filteredThinkers.length === 0 && (
            <div className="p-6 text-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-muted)]">
              لا توجد نتائج مطابقة للبحث الحالي.
            </div>
          )}
        </aside>

        {/* Thinker Detailed Reader */}
        <article
          ref={detailCardRef}
          className="lg:col-span-7 scroll-mt-20 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7 shadow-[var(--shadow-card)] space-y-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="text-[var(--accent-gold)]">
                  {activeThinker.originGroup === 'arab' ? 'المفكرون العرب والمسلمون' : 'المفكرون العالميون'}
                </span>
                <span className="text-[var(--text-muted)]">·</span>
                <span className="text-[var(--accent-primary)]">
                  {DISCIPLINE_LABELS[activeThinker.discipline][language]}
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold font-arabic-serif text-[var(--text-primary)]">
                {activeThinker.name[language]}
              </h3>
              <div className="text-xs sm:text-sm font-semibold text-[var(--accent-primary)]">
                {activeThinker.epithet[language]}
              </div>
              <div className="text-xs text-[var(--text-muted)]">
                {activeThinker.era} · {activeThinker.country}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => void handleCopyThinker(activeThinker)}
                className="min-h-[38px] px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs font-bold inline-flex items-center gap-1.5 text-[var(--text-primary)]"
              >
                {copiedId === activeThinker.id ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                <span>{copiedId === activeThinker.id ? 'تم النسخ' : 'نسخ'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  printOrSaveAsPdf(
                    activeThinker.name[language],
                    `${activeThinker.epithet[language]} · ${activeThinker.era}`,
                    [
                      { title: 'السيرة الفكرية والعلمية', body: activeThinker.bio },
                      {
                        title: 'أبرز الأفكار والمنهج',
                        body: activeThinker.keyIdeas.map((x, i) => `${i + 1}. ${x}`).join('\n'),
                      },
                      {
                        title: 'أهم المؤلفات والأعمال',
                        body: activeThinker.majorWorks.join(' — '),
                      },
                      { title: 'مقولة مأثورة', body: activeThinker.famousQuote },
                    ],
                    language
                  );
                }}
                className="min-h-[38px] px-3.5 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" />
                <span>PDF</span>
              </button>
            </div>
          </div>

          <p className="text-sm sm:text-base leading-8 font-serif-arabic text-[var(--text-primary)]">
            {activeThinker.bio}
          </p>

          {/* Quote Box */}
          <div
            className="rounded-2xl p-4 sm:p-5 border space-y-1.5"
            style={{
              backgroundColor: 'var(--gold-soft)',
              borderColor: 'rgba(217, 119, 6, 0.35)',
            }}
          >
            <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--accent-gold)]">
              <Quote className="w-4 h-4" />
              <span>من أقواله المأثورة</span>
            </div>
            <blockquote className="text-sm sm:text-base font-bold font-arabic-serif text-[var(--text-primary)] leading-relaxed">
              {activeThinker.famousQuote}
            </blockquote>
          </div>

          {/* Key Ideas */}
          <div className="rounded-2xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] p-4 sm:p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[var(--accent-primary)]">
              <Lightbulb className="w-4 h-4" />
              <span>أبرز الأفكار والمساهمات الفكرية والعلمية</span>
            </div>
            <ul className="space-y-2 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
              {activeThinker.keyIdeas.map((idea, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="font-bold text-[var(--accent-gold)]">{formatDigits(idx + 1)}.</span>
                  <span>{idea}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Major Works & Interactive Book Details */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[var(--text-primary)]">
                <BookOpen className="w-4 h-4 text-[var(--accent-primary)]" />
                <span>أشهر المؤلفات والآثار الخالدة (انقر لعرض تفاصيل الكتاب)</span>
              </div>
              <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                {formatDigits(activeThinker.majorWorks.length)} مؤلفات
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {activeThinker.majorWorks.map((work, idx) => {
                const activeWork =
                  (selectedWorkTitle && work === selectedWorkTitle) ||
                  (!selectedWorkTitle && idx === 0);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedWorkTitle(work)}
                    className="px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition"
                    style={{
                      backgroundColor: activeWork ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                      color: activeWork ? 'var(--accent-contrast)' : 'var(--text-primary)',
                      borderColor: activeWork ? 'var(--accent-primary)' : 'var(--border-subtle)',
                    }}
                  >
                    {work}
                  </button>
                );
              })}
            </div>
            {(() => {
              const targetTitle = selectedWorkTitle || activeThinker.majorWorks[0];
              const detail =
                activeThinker.majorWorksDetails?.find((d) => d.title === targetTitle) ||
                activeThinker.majorWorksDetails?.find(
                  (d) => targetTitle && (d.title.includes(targetTitle) || targetTitle.includes(d.title))
                );
              if (!targetTitle) return null;
              return (
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-3.5 sm:p-4 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs sm:text-sm font-bold text-[var(--accent-primary)]">
                      📖 {detail?.title || targetTitle}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                      {detail?.topic || DISCIPLINE_LABELS[activeThinker.discipline][language]}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]">
                    {detail?.summary ||
                      `من أبرز مؤلفات ${activeThinker.name.ar} في مجال ${DISCIPLINE_LABELS[activeThinker.discipline].ar}، ويعكس رؤيته في ${activeThinker.keyIdeas[0] || activeThinker.epithet.ar}`}
                  </p>
                </div>
              );
            })()}
          </div>

          {/* Live Extended Encyclopedia Fetch */}
          <div className="pt-2 border-t border-[var(--border-subtle)] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => void handleLoadWikiSummary(activeThinker)}
                disabled={wikiLoading}
                className="min-h-[38px] px-4 rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-soft)] text-xs font-bold text-[var(--accent-primary)] inline-flex items-center gap-2 cursor-pointer"
              >
                {wikiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
                <span>جلب نبذة موسوعية موسّعة من الإنترنت</span>
              </button>
              {wikiUrl && (
                <a
                  href={wikiUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-[var(--accent-gold)] hover:underline"
                >
                  قراءة المقال الكامل ↗
                </a>
              )}
            </div>
            {wikiSummary && (
              <div className="rounded-2xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] p-4 text-xs sm:text-sm leading-7 text-[var(--text-secondary)]">
                {wikiSummary}
              </div>
            )}
          </div>

          {/* Attachments, Reference Links & Personal Study Notes */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[var(--text-primary)]">
                <Paperclip className="w-4 h-4 text-[var(--accent-primary)]" />
                <span>المرفقات، روابط المؤلفات وبطاقة الدراسة</span>
              </div>
              <button
                type="button"
                onClick={() => handleDownloadStudySheet(activeThinker)}
                className="min-h-[34px] px-3 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>تحميل ملخص TXT</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <a
                href={`https://ar.wikipedia.org/wiki/${encodeURIComponent(activeThinker.wikiTitle)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11px] font-bold text-[var(--text-primary)] flex items-center justify-between gap-1.5 hover:border-[var(--accent-primary)]"
              >
                <span className="truncate">ويكيبيديا العربية</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0 text-[var(--accent-primary)]" />
              </a>
              <a
                href={`https://archive.org/search?query=${encodeURIComponent(selectedWorkTitle || activeThinker.name.ar)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11px] font-bold text-[var(--text-primary)] flex items-center justify-between gap-1.5 hover:border-[var(--accent-primary)]"
              >
                <span className="truncate">أرشيف الكتب المجانية</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0 text-[var(--accent-gold)]" />
              </a>
              <a
                href={`https://www.hindawi.org/search/keyword/${encodeURIComponent(activeThinker.name.ar)}/`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11px] font-bold text-[var(--text-primary)] flex items-center justify-between gap-1.5 hover:border-[var(--accent-primary)]"
              >
                <span className="truncate">مكتبة هنداوي</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
              </a>
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-[11px] font-bold text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
                  <span>ملاحظاتي ومرفقاتي الدراسية حول {activeThinker.name.ar}</span>
                </span>
                {noteSavedFlash && <span className="text-emerald-600">✓ تم الحفظ تلقائياً</span>}
              </div>
              <textarea
                rows={3}
                value={studyNote}
                onChange={(e) => handleSaveStudyNote(e.target.value)}
                placeholder="اكتب هنا خلاصة قراءتك أو أرقام الصفحات أو الاقتباسات المهمة (تُحفظ محلياً وتُدمج مع ملف الملخص)..."
                className="w-full rounded-xl p-3 text-xs leading-relaxed outline-none border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
              />
            </div>
          </div>
        </article>
      </div>
    </div>
  );
};
