import React, { useEffect, useMemo, useRef, useState } from 'react';
import Hls from 'hls.js';
import { Loader2, Pause, Play, Radio, Search, Tv, Volume2, VolumeX } from 'lucide-react';
import { formatDigits } from '../data/adhkar';
import { getEffectiveVolume, subscribeAudioVolume } from '../utils/audioVolume';

interface RadioStation {
  id: number;
  name: string;
  url: string;
}

interface LiveTvChannel {
  id: number;
  name: string;
  url: string;
}

const FALLBACK_RADIOS: RadioStation[] = [
  { id: 1, name: 'إذاعة القرآن الكريم — إبراهيم الأخضر', url: 'https://backup.qurango.net/radio/ibrahim_alakdar' },
  { id: 2, name: 'إذاعة الشيخ أبو بكر الشاطري', url: 'https://backup.qurango.net/radio/shaik_abu_bakr_al_shatri' },
  { id: 3, name: 'إذاعة الشيخ أحمد العجمي', url: 'https://backup.qurango.net/radio/ahmad_alajmy' },
  { id: 4, name: 'إذاعة الشيخ عبد الباسط عبد الصمد (مرتل)', url: 'https://backup.qurango.net/radio/abdulbasit_abdulsamad_mojawwad' },
  { id: 5, name: 'إذاعة الشيخ ماهر المعيقلي', url: 'https://backup.qurango.net/radio/maher' },
  { id: 6, name: 'إذاعة الشيخ مشاري العفاسي', url: 'https://backup.qurango.net/radio/mishary_alafasi' },
  { id: 7, name: 'إذاعة الشيخ ياسر الدوسري', url: 'https://backup.qurango.net/radio/yasser_aldosari' },
  { id: 8, name: 'إذاعة الشيخ سعد الغامدي', url: 'https://backup.qurango.net/radio/saad_alghamdi' },
  { id: 9, name: 'إذاعة الشيخ محمد صديق المنشاوي', url: 'https://backup.qurango.net/radio/mohammed_siddiq_alminshawi' },
  { id: 10, name: 'إذاعة الشيخ محمود خليل الحصري', url: 'https://backup.qurango.net/radio/mahmoud_khalil_alhussary' },
  { id: 11, name: 'إذاعة الشيخ عمر القزابري (ورش عن نافع)', url: 'https://backup.qurango.net/radio/omar_alqazabri' },
  { id: 12, name: 'إذاعة الشيخ عبد الرحمن السديس', url: 'https://backup.qurango.net/radio/abdulrahman_alsudaes' },
];

const FALLBACK_TV: LiveTvChannel[] = [
  { id: 3, name: 'قناة القرآن الكريم (مكة المكرمة — بث مباشر)', url: 'https://win.holol.com/live/quran/playlist.m3u8' },
  { id: 4, name: 'قناة السنة النبوية (المدينة المنورة — بث مباشر)', url: 'https://win.holol.com/live/sunnah/playlist.m3u8' },
];

interface WurshaLiveMediaPanelProps {
  initialMode?: 'radio' | 'tv';
  onBeforePlay?: () => void;
}

export const WurshaLiveMediaPanel: React.FC<WurshaLiveMediaPanelProps> = ({
  initialMode = 'radio',
  onBeforePlay,
}) => {
  const [subMode, setSubMode] = useState<'radio' | 'tv'>(initialMode);
  const [radios, setRadios] = useState<RadioStation[]>(FALLBACK_RADIOS);
  const [tvChannels, setTvChannels] = useState<LiveTvChannel[]>(FALLBACK_TV);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [activeRadioId, setActiveRadioId] = useState<number | null>(null);
  const [radioStatus, setRadioStatus] = useState<'idle' | 'loading' | 'playing' | 'error'>('idle');
  const [activeTvId, setActiveTvId] = useState<number>(FALLBACK_TV[0].id);
  const [tvError, setTvError] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);

  useEffect(() => {
    setSubMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([
      fetch('https://www.mp3quran.net/api/v3/radios?language=ar')
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
      fetch('https://www.mp3quran.net/api/v3/live-tv?language=ar')
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ])
      .then(([rJson, tJson]) => {
        if (cancelled) return;
        const rList = (rJson as { radios?: RadioStation[] } | null)?.radios;
        if (Array.isArray(rList) && rList.length > 0) {
          setRadios(rList.filter((x) => x && x.name && x.url));
        }
        const tList = (tJson as { livetv?: LiveTvChannel[] } | null)?.livetv;
        if (Array.isArray(tList) && tList.length > 0) {
          setTvChannels(tList.filter((x) => x && x.name && x.url));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return subscribeAudioVolume(() => {
      const vol = getEffectiveVolume('quranAdhkar');
      if (audioRef.current) {
        audioRef.current.volume = vol;
        audioRef.current.muted = muted || vol <= 0.001;
      }
      if (videoRef.current) {
        videoRef.current.volume = vol;
        videoRef.current.muted = muted || vol <= 0.001;
      }
    });
  }, [muted]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
        audioRef.current = null;
      }
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, []);

  const stopRadio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
    setActiveRadioId(null);
    setRadioStatus('idle');
  };

  const toggleRadio = async (station: RadioStation) => {
    if (activeRadioId === station.id && (radioStatus === 'playing' || radioStatus === 'loading')) {
      stopRadio();
      return;
    }
    onBeforePlay?.();
    stopRadio();
    setActiveRadioId(station.id);
    setRadioStatus('loading');
    const audio = new Audio(station.url);
    const vol = getEffectiveVolume('quranAdhkar');
    audio.volume = vol;
    audio.muted = muted || vol <= 0.001;
    audioRef.current = audio;
    audio.onplaying = () => setRadioStatus('playing');
    audio.onerror = () => setRadioStatus('error');
    try {
      await audio.play();
      setRadioStatus('playing');
    } catch {
      setRadioStatus('error');
    }
  };

  const activeTv = useMemo(
    () => tvChannels.find((c) => c.id === activeTvId) || tvChannels[0] || FALLBACK_TV[0],
    [tvChannels, activeTvId]
  );

  useEffect(() => {
    if (subMode !== 'tv') {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
      return;
    }
    stopRadio();
    onBeforePlay?.();
    const video = videoRef.current;
    if (!video || !activeTv?.url) return;
    setTvError(null);
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }
    const vol = getEffectiveVolume('quranAdhkar');
    video.volume = vol;
    video.muted = muted || vol <= 0.001;

    if (Hls.isSupported()) {
      const hls = new Hls({ enableWorker: true, lowLatencyMode: true });
      hlsRef.current = hls;
      hls.loadSource(activeTv.url);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        void video.play().catch(() => undefined);
      });
      hls.on(Hls.Events.ERROR, (_ev, data) => {
        if (data.fatal) {
          setTvError('تعذر تشغيل البث المباشر حالياً — جرّب القناة الأخرى أو أعد المحاولة.');
        }
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = activeTv.url;
      video.play().catch(() => undefined);
    } else {
      setTvError('متصفحك لا يدعم تشغيل بث HLS مباشرة.');
    }

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [subMode, activeTv?.url, muted]);

  const filteredRadios = useMemo(() => {
    const q = query.trim();
    if (!q) return radios;
    return radios.filter((r) => r.name.includes(q));
  }, [radios, query]);

  const activeStation = radios.find((r) => r.id === activeRadioId) || null;

  return (
    <div
      dir="rtl"
      className="rounded-3xl p-4 sm:p-5 space-y-4"
      style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
    >
      {/* Header & Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-extrabold text-base sm:text-lg" style={{ color: 'var(--text-primary)' }}>
            إذاعة وتلفزيون القرآن المباشر
          </h3>
          <p className="text-xs opacity-75">
            {formatDigits(radios.length)} إذاعة قرآنية مباشرة + البث الحي من الحرمين الشريفين
          </p>
        </div>
        <div className="inline-flex items-center p-1 rounded-2xl border gap-1" style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}>
          <button
            type="button"
            onClick={() => setSubMode('radio')}
            className="min-h-[36px] px-3.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition"
            style={{
              backgroundColor: subMode === 'radio' ? 'var(--accent-primary)' : 'transparent',
              color: subMode === 'radio' ? 'var(--accent-contrast)' : 'var(--text-secondary)',
            }}
          >
            <Radio className="w-4 h-4" />
            <span>الإذاعات ({formatDigits(radios.length)})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubMode('tv')}
            className="min-h-[36px] px-3.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition"
            style={{
              backgroundColor: subMode === 'tv' ? 'var(--accent-primary)' : 'transparent',
              color: subMode === 'tv' ? 'var(--accent-contrast)' : 'var(--text-secondary)',
            }}
          >
            <Tv className="w-4 h-4" />
            <span>تلفزيون الحرمين</span>
          </button>
        </div>
      </div>

      {subMode === 'radio' ? (
        <div className="space-y-3">
          {/* Active Playing Station Banner */}
          {activeStation && (
            <div
              className="rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2 text-white"
              style={{ background: 'linear-gradient(135deg, #0D3B2E 0%, #14533C 100%)' }}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-amber-400/20 flex items-center justify-center shrink-0">
                  {radioStatus === 'loading' ? (
                    <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
                  ) : (
                    <Radio className="w-4 h-4 text-amber-300" />
                  )}
                </span>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold truncate">{activeStation.name}</div>
                  <div className="text-[11px] text-white/75">
                    {radioStatus === 'playing'
                      ? 'بث مباشر الآن'
                      : radioStatus === 'loading'
                        ? 'جارٍ الاتصال بالإذاعة...'
                        : 'تعذر التشغيل — جرّب محطة أخرى'}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  aria-label="كتم الصوت"
                  className="min-h-[34px] min-w-[34px] rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
                >
                  {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={stopRadio}
                  className="min-h-[34px] px-3 rounded-xl bg-amber-400 text-emerald-950 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Pause className="w-3.5 h-3.5" />
                  <span>إيقاف</span>
                </button>
              </div>
            </div>
          )}

          {/* Search Stations */}
          <div className="relative">
            <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 right-3 opacity-55" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث عن إذاعة أو قارئ (مثال: ورش، الحصري، المنشاوي)..."
              className="w-full min-h-[42px] pr-10 pl-3 rounded-xl border text-xs sm:text-sm bg-transparent"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            />
          </div>

          {loading && (
            <div className="text-xs opacity-70 flex items-center gap-1.5">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>جارٍ تحديث قائمة الإذاعات المباشرة...</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-[420px] overflow-y-auto pr-0.5">
            {filteredRadios.slice(0, 120).map((st) => {
              const isCurrent = activeRadioId === st.id && (radioStatus === 'playing' || radioStatus === 'loading');
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => void toggleRadio(st)}
                  className="rounded-2xl p-3 border text-start flex items-center justify-between gap-2 transition cursor-pointer"
                  style={{
                    backgroundColor: isCurrent ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                    borderColor: isCurrent ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  }}
                >
                  <span className="text-xs font-bold line-clamp-2" style={{ color: 'var(--text-primary)' }}>
                    {st.name}
                  </span>
                  <span
                    className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: isCurrent ? 'var(--accent-primary)' : 'var(--bg-surface)',
                      color: isCurrent ? 'var(--accent-contrast)' : 'var(--accent-primary)',
                    }}
                  >
                    {isCurrent && radioStatus === 'loading' ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : isCurrent ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Channel Switcher */}
          <div className="flex flex-wrap gap-2">
            {tvChannels.map((ch) => {
              const active = ch.id === activeTv?.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setActiveTvId(ch.id)}
                  className="min-h-[38px] px-4 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                    color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                    borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  }}
                >
                  <Tv className="w-4 h-4" />
                  <span>{ch.name}</span>
                </button>
              );
            })}
          </div>

          {/* Video Player */}
          <div className="relative rounded-2xl overflow-hidden bg-black aspect-video border" style={{ borderColor: 'var(--border-subtle)' }}>
            <video
              ref={videoRef}
              controls
              playsInline
              autoPlay
              className="w-full h-full object-contain bg-black"
            />
            {tvError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 text-white p-4 text-center gap-2">
                <p className="text-sm font-bold">{tvError}</p>
                <button
                  type="button"
                  onClick={() => {
                    setTvError(null);
                    setActiveTvId((id) => (id === tvChannels[0]?.id ? tvChannels[1]?.id || id : tvChannels[0]?.id || id));
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-700 text-xs font-bold cursor-pointer"
                >
                  تجربة قناة أخرى
                </button>
              </div>
            )}
          </div>
          <p className="text-[11px] opacity-70 text-center">
            بث مباشر عالي الجودة من مكة المكرمة والمدينة المنورة عبر خوادم القرآن الرسمية.
          </p>
        </div>
      )}
    </div>
  );
};
