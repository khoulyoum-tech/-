import React, { useEffect, useRef, useState } from 'react';
import { Globe, Loader2, Pause, Play, Radio, RefreshCw, Search, Volume2 } from 'lucide-react';
import { formatDigits } from '../data/adhkar';

interface RadioBrowserStation {
  stationuuid: string;
  name: string;
  url_resolved: string;
  url: string;
  country: string;
  countrycode: string;
  language: string;
  tags: string;
  codec: string;
  bitrate: number;
  favicon: string;
}

const QUICK_FILTERS = [
  { id: 'quran', label: 'القرآن الكريم', tag: 'quran', country: '' },
  { id: 'islamic', label: 'إذاعات إسلامية', tag: 'islam', country: '' },
  { id: 'algeria', label: 'إذاعات الجزائر', tag: '', country: 'DZ' },
  { id: 'arabic', label: 'العالم العربي', tag: 'arabic', country: '' },
  { id: 'news', label: 'أخبار عالمية', tag: 'news', country: '' },
  { id: 'world', label: 'الأكثر استماعاً عالمياً', tag: '', country: '' },
];

export const RadioBrowserLivePanel: React.FC = () => {
  const [stations, setStations] = useState<RadioBrowserStation[]>([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('quran');
  const [playingStation, setPlayingStation] = useState<RadioBrowserStation | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const fetchStations = async (opts?: { q?: string; filterId?: string }) => {
    const fId = opts?.filterId ?? activeFilter;
    const fObj = QUICK_FILTERS.find((x) => x.id === fId) || QUICK_FILTERS[0];
    const searchQ = (opts?.q ?? query).trim();

    setLoading(true);
    setAudioError(null);
    try {
      const params = new URLSearchParams({
        limit: '80',
        order: 'clickcount',
        reverse: 'true',
        hidebroken: 'true',
      });
      if (searchQ) {
        params.set('name', searchQ);
      } else {
        if (fObj.tag) params.set('tag', fObj.tag);
        if (fObj.country) params.set('countrycode', fObj.country);
      }
      const url = `https://de1.api.radio-browser.info/json/stations/search?${params.toString()}`;
      const resp = await fetch(url);
      if (resp.ok) {
        const rows = (await resp.json()) as RadioBrowserStation[];
        setStations(
          rows.filter((s) => Boolean(s.url_resolved || s.url))
        );
      }
    } catch {
      setAudioError('تعذر الاتصال بدليل الإذاعات العالمي Radio Browser حالياً.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchStations({ filterId: 'quran' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTogglePlay = (station: RadioBrowserStation) => {
    const el = audioRef.current;
    if (!el) return;
    setAudioError(null);

    if (playingStation?.stationuuid === station.stationuuid && isPlaying) {
      el.pause();
      setIsPlaying(false);
      return;
    }

    const srcUrl = (station.url_resolved || station.url).trim();
    setPlayingStation(station);
    el.src = srcUrl.startsWith('http://')
      ? `/api/media/hls-proxy?url=${encodeURIComponent(srcUrl)}`
      : srcUrl;
    el.load();
    void el.play().then(
      () => setIsPlaying(true),
      () => {
        setIsPlaying(false);
        setAudioError('هذه المحطة لا تستجيب حالياً — جرّب محطة أخرى قريبة.');
      }
    );
  };

  return (
    <section className="rounded-3xl border border-[var(--accent-primary)]/35 bg-[var(--bg-surface)] p-4 sm:p-5 space-y-4 shadow-[var(--shadow-card)]">
      <audio
        ref={audioRef}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
        onError={() => {
          setIsPlaying(false);
          setAudioError('تعذر تشغيل هذا البث المباشر حالياً — جرّب إذاعة أخرى.');
        }}
      />

      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <span className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-600 flex items-center justify-center shrink-0">
            <Globe className="w-4 h-4" />
          </span>
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-[var(--text-primary)]">
              دليل الإذاعات العالمية الحية — Radio Browser API (+3000 محطة)
            </h3>
            <p className="text-[11px] text-[var(--text-muted)]">
              إذاعات قرآن، إسلامية، جزائرية، عربية، وعالمية ببث صوتي مباشر ومجاني بدون إعلانات
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void fetchStations()}
          disabled={loading}
          className="min-h-[34px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>تحديث المحطات</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {QUICK_FILTERS.map((f) => {
          const active = activeFilter === f.id && !query.trim();
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setQuery('');
                setActiveFilter(f.id);
                void fetchStations({ q: '', filterId: f.id });
              }}
              className="min-h-[34px] px-3 rounded-xl text-xs font-bold border cursor-pointer"
              style={{
                backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
              }}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void fetchStations({ q: query });
        }}
        className="flex gap-2"
      >
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث باسم أي إذاعة عالمية أو دولة أو قارئ..."
            className="w-full min-h-[40px] ps-9 pe-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs sm:text-sm text-[var(--text-primary)] outline-none"
          />
        </div>
        <button
          type="submit"
          className="min-h-[40px] px-4 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-bold cursor-pointer shrink-0"
        >
          بحث
        </button>
      </form>

      {playingStation && (
        <div className="rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent-primary)]/40 px-3.5 py-2.5 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <Volume2 className={`w-4 h-4 text-[var(--accent-primary)] shrink-0 ${isPlaying ? 'animate-pulse' : ''}`} />
            <div className="min-w-0">
              <div className="text-xs font-extrabold truncate text-[var(--text-primary)]">
                {playingStation.name}
              </div>
              <div className="text-[11px] text-[var(--text-muted)] truncate">
                {playingStation.country || 'بث عالمي'} · {playingStation.codec || 'MP3'} {playingStation.bitrate ? `${formatDigits(playingStation.bitrate)} kbps` : ''}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleTogglePlay(playingStation)}
            className="w-9 h-9 rounded-full bg-[var(--accent-primary)] text-[var(--accent-contrast)] flex items-center justify-center shrink-0 cursor-pointer"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
        </div>
      )}

      {audioError && (
        <div className="rounded-xl bg-[var(--gold-soft)] text-[var(--accent-gold)] px-3 py-2 text-xs font-medium">
          {audioError}
        </div>
      )}

      {loading ? (
        <div className="py-8 flex items-center justify-center gap-2 text-xs text-[var(--text-muted)]">
          <Loader2 className="w-4 h-4 animate-spin text-[var(--accent-primary)]" />
          <span>جارٍ جلب المحطات الحية من Radio Browser...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-[380px] overflow-y-auto pe-1">
          {stations.map((st) => {
            const active = playingStation?.stationuuid === st.stationuuid && isPlaying;
            return (
              <button
                key={st.stationuuid}
                type="button"
                onClick={() => handleTogglePlay(st)}
                className="rounded-2xl p-3 text-start flex items-center justify-between gap-2 border cursor-pointer transition"
                style={{
                  backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                  borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                }}
              >
                <div className="min-w-0 flex items-center gap-2">
                  <Radio className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate text-[var(--text-primary)]">{st.name}</div>
                    <div className="text-[10px] truncate text-[var(--text-muted)]">
                      {st.country || st.countrycode || 'دولي'} · {st.bitrate ? `${formatDigits(st.bitrate)}k` : 'Live'}
                    </div>
                  </div>
                </div>
                <span
                  className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                  style={{ backgroundColor: active ? '#d97706' : 'var(--accent-primary)', color: '#FFFFFF' }}
                >
                  {active ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
};
