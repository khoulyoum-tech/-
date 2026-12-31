import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Film, Layers, Play, Search, Tv } from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';
import { YouTubeEmbedPlayer } from './YouTubeEmbedPlayer';
import {
  ONLINE_CONTENT_SYNC_EVENT,
  loadOnlineContentStore,
} from '../utils/onlineContentManager';
import {
  SERIES_CATALOG_400,
  SeriesEntry,
  SeriesOriginCategory,
} from '../data/seriesCatalogExtended';

const WATCHED_KEY = 'maalem_watched_series_episodes_v1';
const PAGE_SIZE = 24;

interface AddedSeriesLink {
  id: string;
  titleAr: string;
  bodyAr: string;
  tagAr: string;
  source: string;
}

function extractYoutubeId(raw: string): string {
  const s = (raw || '').trim();
  if (!s) return '';
  const m = s.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : '';
}

export const ReligiousSeriesView: React.FC<{ language: Language }> = ({ language }) => {
  const [query, setQuery] = useState('');
  const [originFilter, setOriginFilter] = useState<SeriesOriginCategory>('all');
  const [page, setPage] = useState(1);
  const [customSeries, setCustomSeries] = useState<SeriesEntry[]>([]);
  const [selectedSeries, setSelectedSeries] = useState<SeriesEntry>(SERIES_CATALOG_400[0]);
  const [seasonIdx, setSeasonIdx] = useState(0);
  const [episodeIdx, setEpisodeIdx] = useState(0);
  const [watchedKeys, setWatchedKeys] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(WATCHED_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const refreshCustom = () => {
      try {
        const store = loadOnlineContentStore();
        const extra = (store.elementsBySection['religious_series_links'] || []) as AddedSeriesLink[];
        const mapped: SeriesEntry[] = extra.map((item, idx) => {
          const ytId = extractYoutubeId(item.source);
          return {
            id: item.id || `custom-ser-${idx}`,
            originCategory: item.tagAr?.includes('سوري')
              ? 'syrian'
              : item.tagAr?.includes('جزائر')
                ? 'algerian'
                : item.tagAr?.includes('فيلم')
                  ? 'movies'
                  : 'islamic_history',
            title: item.titleAr,
            era: item.tagAr || 'إضافة من المطور عبر رابط مباشر',
            directorNote: 'محتوى مرئي مضاف عبر رابط',
            summary: item.bodyAr || item.titleAr,
            seasons: [
              {
                seasonNumber: 1,
                label: 'الحلقة / العمل المباشر',
                episodes: [
                  {
                    number: 1,
                    title: item.titleAr,
                    youtubeId: ytId || undefined,
                    mp4Url: !ytId && item.source.endsWith('.mp4') ? item.source : undefined,
                    searchQuery: !ytId ? item.titleAr : undefined,
                    notes: item.bodyAr || 'مضاف من إدارة التطبيق',
                  },
                ],
              },
            ],
          };
        });
        setCustomSeries(mapped);
      } catch {
        setCustomSeries([]);
      }
    };
    refreshCustom();
    window.addEventListener(ONLINE_CONTENT_SYNC_EVENT, refreshCustom);
    return () => window.removeEventListener(ONLINE_CONTENT_SYNC_EVENT, refreshCustom);
  }, []);

  const allSeries = useMemo(() => [...customSeries, ...SERIES_CATALOG_400], [customSeries]);

  const filteredSeries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allSeries.filter((s) => {
      const matchOrigin = originFilter === 'all' || s.originCategory === originFilter;
      if (!matchOrigin) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.era.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q)
      );
    });
  }, [allSeries, query, originFilter]);

  useEffect(() => {
    setPage(1);
  }, [originFilter, query]);

  const totalPages = Math.max(1, Math.ceil(filteredSeries.length / PAGE_SIZE));
  const clampedPage = Math.min(page, totalPages);
  const visibleSeries = useMemo(() => {
    const start = (clampedPage - 1) * PAGE_SIZE;
    return filteredSeries.slice(start, start + PAGE_SIZE);
  }, [filteredSeries, clampedPage]);

  const activeSeason = selectedSeries.seasons[seasonIdx] ?? selectedSeries.seasons[0];
  const activeEpisode = activeSeason.episodes[episodeIdx] ?? activeSeason.episodes[0];
  const epKey = `${selectedSeries.id}-s${activeSeason.seasonNumber}-e${activeEpisode.number}`;

  const markWatched = (key: string) => {
    setWatchedKeys((prev) => {
      if (prev.includes(key)) return prev;
      const next = [key, ...prev].slice(0, 200);
      try {
        localStorage.setItem(WATCHED_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  return (
    <div dir="rtl" className="w-full max-w-full min-w-0 overflow-x-clip space-y-5 pb-8">
      {/* Top Stage + Pure YouTube-Native Episode Player */}
      <section
        className="rounded-3xl border p-4 sm:p-6 space-y-4 min-w-0"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--accent-primary)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[var(--accent-primary)]">
              <Film className="w-4 h-4" />
              <span>
                {language === 'ar'
                  ? 'المكتبة المرئية التاريخية والدينية والسينما (٤٠٠ مسلسل وفيلم بكل الحلقات)'
                  : '400+ Islamic & Historical Video Series'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold font-arabic-serif text-[var(--text-primary)]">
              المسلسلات الدينية والسورية والجزائرية والأفلام التاريخية
            </h2>
          </div>
          <span className="px-3 py-1 rounded-xl bg-[var(--gold-soft)] text-[var(--accent-gold)] text-xs font-bold">
            {formatDigits(allSeries.length)} مسلسلاً وفيلمـاً بكل الحلقات
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Embedded Native YouTube Player */}
          <div className="lg:col-span-7 space-y-2.5 min-w-0">
            <YouTubeEmbedPlayer
              key={epKey}
              videoId={activeEpisode.youtubeId}
              mp4Url={activeEpisode.mp4Url}
              fallbackMp4Url={activeEpisode.fallbackMp4Url}
              title={`${selectedSeries.title} — ${activeEpisode.title}`}
              searchFallbackQuery={activeEpisode.searchQuery || `${selectedSeries.title} ${activeEpisode.title}`}
              className="border border-[var(--border-subtle)]"
            />

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] px-4 py-2.5 text-xs">
              <div className="min-w-0 flex-1">
                <div className="font-extrabold text-[var(--text-primary)]">
                  {selectedSeries.title} — {activeEpisode.title}
                </div>
                <div className="text-[11px] text-[var(--text-secondary)]">{activeEpisode.notes}</div>
              </div>
              <button
                type="button"
                onClick={() => markWatched(epKey)}
                className="min-h-[34px] px-3 rounded-xl bg-emerald-600 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{watchedKeys.includes(epKey) ? 'تمت المشاهدة ✓' : 'تحديد كمشاهدة'}</span>
              </button>
            </div>
          </div>

          {/* Seasons & Full Episodes Selector */}
          <div className="lg:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-4 space-y-3 min-w-0">
            <div className="space-y-1">
              <div className="text-xs font-bold text-[var(--accent-gold)]">{selectedSeries.era}</div>
              <h3 className="text-base font-extrabold font-arabic-serif text-[var(--text-primary)]">
                {selectedSeries.title}
              </h3>
              <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">{selectedSeries.summary}</p>
            </div>

            {/* Season Tabs */}
            <div className="flex flex-wrap gap-1.5">
              {selectedSeries.seasons.map((season, sIdx) => (
                <button
                  key={season.seasonNumber}
                  type="button"
                  onClick={() => {
                    setSeasonIdx(sIdx);
                    setEpisodeIdx(0);
                  }}
                  className="min-h-[34px] px-3 rounded-xl text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  style={{
                    backgroundColor: seasonIdx === sIdx ? 'var(--accent-primary)' : 'var(--bg-surface)',
                    color: seasonIdx === sIdx ? 'var(--accent-contrast)' : 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <Layers className="w-3 h-3" />
                  <span>{season.label}</span>
                </button>
              ))}
            </div>

            {/* All Episode Buttons */}
            <div className="space-y-1.5 max-h-[290px] overflow-y-auto pe-1">
              {activeSeason.episodes.map((ep, eIdx) => {
                const active = eIdx === episodeIdx;
                const k = `${selectedSeries.id}-s${activeSeason.seasonNumber}-e${ep.number}`;
                const seen = watchedKeys.includes(k);
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setEpisodeIdx(eIdx)}
                    className="w-full text-start rounded-xl px-3 py-2.5 border flex items-center justify-between gap-2 text-xs cursor-pointer transition"
                    style={{
                      backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                      borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                    }}
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-[var(--text-primary)] truncate">{ep.title}</div>
                      <div className="text-[10px] text-[var(--text-muted)] truncate">{ep.notes}</div>
                    </div>
                    <span className="shrink-0 inline-flex items-center gap-1 text-[11px] font-bold text-[var(--accent-primary)]">
                      {seen && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                      <Play className="w-3.5 h-3.5" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Origin Filter Tabs + Series Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'all', label: `الكل (${formatDigits(allSeries.length)})` },
              {
                id: 'movies',
                label: `أفلام سينما (${formatDigits(allSeries.filter((s) => s.originCategory === 'movies').length)})`,
              },
              {
                id: 'islamic_history',
                label: `تاريخية وإسلامية (${formatDigits(allSeries.filter((s) => s.originCategory === 'islamic_history').length)})`,
              },
              {
                id: 'syrian',
                label: `سورية وعربية (${formatDigits(allSeries.filter((s) => s.originCategory === 'syrian').length)})`,
              },
              {
                id: 'algerian',
                label: `جزائرية (${formatDigits(allSeries.filter((s) => s.originCategory === 'algerian').length)})`,
              },
            ] as const
          ).map((tab) => {
            const active = originFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setOriginFilter(tab.id)}
                className="min-h-[36px] px-3.5 py-1.5 rounded-2xl text-xs font-bold border cursor-pointer transition"
                style={{
                  backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                  color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                  borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث ضمن ٤٠٠ مسلسل وفيلم..."
            className="w-full min-h-[40px] ps-10 pe-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)]"
          />
        </div>
      </div>

      {/* Series Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {visibleSeries.map((ser) => {
          const active = selectedSeries.id === ser.id;
          const totalEps = ser.seasons.reduce((acc, st) => acc + st.episodes.length, 0);
          return (
            <button
              key={ser.id}
              type="button"
              onClick={() => {
                setSelectedSeries(ser);
                setSeasonIdx(0);
                setEpisodeIdx(0);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-start rounded-2xl border p-4 flex flex-col justify-between gap-2.5 cursor-pointer transition"
              style={{
                backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
              }}
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[var(--accent-gold)] truncate">{ser.era}</span>
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-lg bg-[var(--bg-surface-alt)] text-[var(--text-primary)] shrink-0">
                    {formatDigits(totalEps)} {totalEps === 1 ? 'فيلم' : 'حلقة'}
                  </span>
                </div>
                <h4 className="font-bold text-base font-arabic-serif text-[var(--text-primary)]">{ser.title}</h4>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-2">{ser.summary}</p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] text-xs font-bold text-[var(--accent-primary)]">
                <span className="truncate">{ser.directorNote}</span>
                <span className="inline-flex items-center gap-1 shrink-0">
                  <Tv className="w-3.5 h-3.5" />
                  <span>مشاهدة الآن</span>
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          <button
            type="button"
            disabled={clampedPage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold inline-flex items-center gap-1 disabled:opacity-45 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
            <span>السابق</span>
          </button>
          <span className="px-3.5 py-1.5 rounded-xl bg-[var(--bg-surface-alt)] text-xs font-extrabold text-[var(--text-primary)]">
            صفحة {formatDigits(clampedPage)} من {formatDigits(totalPages)} ({formatDigits(filteredSeries.length)} عمل)
          </span>
          <button
            type="button"
            disabled={clampedPage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold inline-flex items-center gap-1 disabled:opacity-45 cursor-pointer"
          >
            <span>التالي</span>
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
