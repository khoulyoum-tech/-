import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Globe,
  Heart,
  ListMusic,
  Loader2,
  Maximize2,
  Minimize2,
  Music,
  Pause,
  Play,
  Radio,
  RefreshCw,
  Search,
  SkipBack,
  SkipForward,
  Sliders,
  Square,
  User,
  Volume2,
  X,
  Youtube,
} from 'lucide-react';
import { Language } from '../types';
import { ANASHEED_LIST, MUNSHID_PROFILES, NasheedCategory, NasheedItem } from '../data/anasheed';
import { formatDigits, stripTashkeel } from '../data/adhkar';
import { bindLockScreenMediaSession, clearLockScreenMediaSession } from '../utils/mediaSessionAndMixers';
import { YouTubeEmbedPlayer } from './YouTubeEmbedPlayer';

interface AnasheedViewProps {
  language: Language;
}

interface ArchiveTrackDto {
  id: string;
  title: string;
  creator: string;
  mp3Url: string;
  archiveUrl: string;
}

interface YouTubeNasheedDto {
  videoId: string;
  title: string;
  channel: string;
}

const CAT_LABELS: Record<NasheedCategory | 'all', string> = {
  all: 'جميع الأناشيد',
  classic: 'الأناشيد التراثية والقدامى',
  hamasa: 'الهمة والحماس والعزة',
  madih: 'المديح النبوي والابتهال',
  family: 'الأسرة والبر والتفاؤل',
  ramadan: 'رمضان والابتهالات',
};

const QURAN_TRACK_PATTERN = /(مصحف|تلاوة|القرآن\s*الكريم|قرآن\s*كريم|تراويح|برواية|حفص\s*عن\s*عاصم|ورش\s*عن\s*نافع|قالون|الدوري|المرتل|المجود|ختمة|سورة\s+ال|سورة\s+يس|سورة\s+الكهف|سورة\s+البقرة)/iu;

function isQuranTrackTitle(text: string): boolean {
  return QURAN_TRACK_PATTERN.test(text);
}

export const AnasheedView: React.FC<AnasheedViewProps> = ({ language }) => {
  const [selectedMunshid, setSelectedMunshid] = useState<string>('all');
  const [category, setCategory] = useState<NasheedCategory | 'all'>('all');
  const [query, setQuery] = useState('');
  const [activeNasheed, setActiveNasheed] = useState<NasheedItem>(ANASHEED_LIST[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [removePercussion, setRemovePercussion] = useState<boolean>(false);
  const [playbackModeLabel, setPlaybackModeLabel] = useState<string>('');
  const [audioNotice, setAudioNotice] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [archiveTracks, setArchiveTracks] = useState<ArchiveTrackDto[]>([]);
  const [archiveLoading, setArchiveLoading] = useState(false);
  const [activeArchiveTrack, setActiveArchiveTrack] = useState<ArchiveTrackDto | null>(null);
  const [youtubeTracks, setYoutubeTracks] = useState<YouTubeNasheedDto[]>([]);
  const [youtubeLoading, setYoutubeLoading] = useState(false);
  const [activeYoutubeVideo, setActiveYoutubeVideo] = useState<YouTubeNasheedDto | null>(null);
  const [audioOnlyYoutube, setAudioOnlyYoutube] = useState<boolean>(false);
  const [ytScreenMode, setYtScreenMode] = useState<'mini' | 'medium'>('mini');
  const [showLyrics, setShowLyrics] = useState(false);

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('maalem_fav_anasheed');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playSessionRef = useRef<number>(0);

  // Single-init Web Audio DSP chain so createMediaElementSource is created at most once
  const dspRef = useRef<{
    ctx: AudioContext;
    source: MediaElementAudioSourceNode;
    highpass: BiquadFilterNode;
    notchLow: BiquadFilterNode;
    notchMid: BiquadFilterNode;
    vocalBoost: BiquadFilterNode;
    lowpass: BiquadFilterNode;
  } | null>(null);

  const ensureDspChain = (el: HTMLAudioElement) => {
    try {
      if (!dspRef.current) {
        const Ctx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctx) return null;
        const ctx = new Ctx();
        const source = ctx.createMediaElementSource(el);
        const highpass = ctx.createBiquadFilter();
        const notchLow = ctx.createBiquadFilter();
        const notchMid = ctx.createBiquadFilter();
        const vocalBoost = ctx.createBiquadFilter();
        const lowpass = ctx.createBiquadFilter();

        highpass.type = 'highpass';
        notchLow.type = 'peaking';
        notchMid.type = 'peaking';
        vocalBoost.type = 'peaking';
        lowpass.type = 'lowpass';

        source.connect(highpass);
        highpass.connect(notchLow);
        notchLow.connect(notchMid);
        notchMid.connect(vocalBoost);
        vocalBoost.connect(lowpass);
        lowpass.connect(ctx.destination);

        dspRef.current = { ctx, source, highpass, notchLow, notchMid, vocalBoost, lowpass };
      }
      if (dspRef.current.ctx.state === 'suspended') {
        void dspRef.current.ctx.resume();
      }
      return dspRef.current;
    } catch {
      return null;
    }
  };

  const applyPercussionFilterMode = (stripPercussion: boolean) => {
    const chain = dspRef.current;
    if (!chain) return;
    const now = chain.ctx.currentTime;
    if (stripPercussion) {
      // Suppress bass kick, frame-drum resonance, and high hi-hat/tambourine transients while enhancing clear vocal presence
      chain.highpass.frequency.setTargetAtTime(190, now, 0.04);
      chain.notchLow.frequency.setTargetAtTime(105, now, 0.04);
      chain.notchLow.Q.setTargetAtTime(2.2, now, 0.04);
      chain.notchLow.gain.setTargetAtTime(-16, now, 0.04);

      chain.notchMid.frequency.setTargetAtTime(295, now, 0.04);
      chain.notchMid.Q.setTargetAtTime(2.4, now, 0.04);
      chain.notchMid.gain.setTargetAtTime(-11, now, 0.04);

      chain.vocalBoost.frequency.setTargetAtTime(1550, now, 0.04);
      chain.vocalBoost.Q.setTargetAtTime(0.85, now, 0.04);
      chain.vocalBoost.gain.setTargetAtTime(6.0, now, 0.04);

      chain.lowpass.frequency.setTargetAtTime(5200, now, 0.04);
    } else {
      // Transparent pass-through for original track with percussion
      chain.highpass.frequency.setTargetAtTime(20, now, 0.04);
      chain.notchLow.gain.setTargetAtTime(0, now, 0.04);
      chain.notchMid.gain.setTargetAtTime(0, now, 0.04);
      chain.vocalBoost.gain.setTargetAtTime(0, now, 0.04);
      chain.lowpass.frequency.setTargetAtTime(20000, now, 0.04);
    }
  };

  useEffect(() => {
    applyPercussionFilterMode(removePercussion);
  }, [removePercussion]);

  const stopAllPlayback = () => {
    playSessionRef.current += 1;
    const el = audioRef.current;
    if (el) {
      el.pause();
      el.removeAttribute('src');
      el.load();
    }
    setIsPlaying(false);
    setIsLoadingAudio(false);
  };

  useEffect(() => {
    return () => {
      stopAllPlayback();
      if (dspRef.current) {
        try {
          void dspRef.current.ctx.close();
        } catch {
          // ignore
        }
        dspRef.current = null;
      }
    };
  }, []);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem('maalem_fav_anasheed', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const filteredList = useMemo(() => {
    const q = stripTashkeel(query.trim()).toLowerCase();
    return ANASHEED_LIST.filter((item) => {
      if (selectedMunshid !== 'all' && item.munshidId !== selectedMunshid) return false;
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return stripTashkeel(`${item.title} ${item.munshidName} ${item.album} ${item.lyrics}`).toLowerCase().includes(q);
    });
  }, [selectedMunshid, category, query]);

  const activeMunshidProfile = useMemo(
    () => MUNSHID_PROFILES.find((m) => m.id === activeNasheed.munshidId),
    [activeNasheed]
  );

  const tryPlayDirectAudio = (rawUrl: string, sessionId: number): Promise<boolean> => {
    return new Promise((resolve) => {
      const el = audioRef.current;
      if (!el) {
        resolve(false);
        return;
      }
      const proxiedUrl = rawUrl.startsWith('/api/')
        ? rawUrl
        : `/api/anasheed/stream?url=${encodeURIComponent(rawUrl)}`;
      let settled = false;

      const cleanup = () => {
        el.oncanplay = null;
        el.onerror = null;
      };

      const timeoutId = window.setTimeout(() => {
        if (!settled) {
          settled = true;
          cleanup();
          resolve(false);
        }
      }, 6000);

      el.onerror = () => {
        if (!settled) {
          settled = true;
          window.clearTimeout(timeoutId);
          cleanup();
          resolve(false);
        }
      };

      el.oncanplay = () => {
        if (settled || playSessionRef.current !== sessionId) {
          resolve(false);
          return;
        }
        settled = true;
        window.clearTimeout(timeoutId);
        cleanup();
        ensureDspChain(el);
        applyPercussionFilterMode(removePercussion);
        void el.play().then(
          () => resolve(true),
          () => resolve(false)
        );
      };

      el.crossOrigin = 'anonymous';
      el.src = proxiedUrl;
      el.load();
    });
  };

  const searchLiveYoutubeAnasheed = async (searchText: string, withoutPercussion: boolean) => {
    setYoutubeLoading(true);
    try {
      const suffix = withoutPercussion ? ' بدون إيقاع' : '';
      const resp = await fetch(
        `/api/anasheed/youtube-search?q=${encodeURIComponent(`${searchText}${suffix}`.trim())}`
      );
      if (resp.ok) {
        const data = (await resp.json()) as { items?: YouTubeNasheedDto[] };
        const items = (Array.isArray(data.items) ? data.items : []).filter(
          (yt) => !isQuranTrackTitle(`${yt.title} ${yt.channel}`)
        );
        setYoutubeTracks(items);
        return items;
      }
    } catch {
      // ignore
    } finally {
      setYoutubeLoading(false);
    }
    return [] as YouTubeNasheedDto[];
  };

  const handlePlayNasheed = async (item: NasheedItem) => {
    if (activeNasheed.id === item.id && !activeArchiveTrack && (isPlaying || isLoadingAudio)) {
      stopAllPlayback();
      setActiveYoutubeVideo(null);
      return;
    }

    stopAllPlayback();
    const sessionId = playSessionRef.current;
    setActiveArchiveTrack(null);
    setActiveNasheed(item);
    setShowLyrics(false);
    setAudioNotice(null);
    setIsLoadingAudio(true);

    // Strictly query YouTube using the EXACT authentic munshid name & track title (never misattribute!)
    const exactMunshid = item.munshidName.split('(')[0].trim();
    const cleanTitle = item.title.replace(/^الشريط\s+\d+\s*[—-]\s*/, '').split('/')[0].trim();
    const strictQuery = `${exactMunshid} ${cleanTitle}`.trim();

    const ytItems = await searchLiveYoutubeAnasheed(strictQuery, removePercussion);
    if (playSessionRef.current !== sessionId) return;
    setIsLoadingAudio(false);

    if (ytItems.length > 0) {
      setActiveYoutubeVideo(ytItems[0]);
      setIsPlaying(true);
      setPlaybackModeLabel(`يوتيوب مباشر · ${exactMunshid} — ${ytItems[0].title}`);
      return;
    }

    // Direct mini YouTube search-resolve embed (always plays the authentic recording inside the mini screen!)
    setActiveYoutubeVideo({
      videoId: '',
      title: `${cleanTitle} — ${exactMunshid}`,
      channel: `${exactMunshid} (بحث مباشر من يوتيوب)`,
    });
    setIsPlaying(true);
    setPlaybackModeLabel(`شاشة يوتيوب المصغرة · ${exactMunshid}`);
  };

  const handleStepNasheed = (delta: -1 | 1) => {
    if (filteredList.length === 0) return;
    const idx = filteredList.findIndex((x) => x.id === activeNasheed.id);
    const nextIdx = idx < 0 ? 0 : (idx + delta + filteredList.length) % filteredList.length;
    void handlePlayNasheed(filteredList[nextIdx]);
  };

  useEffect(() => {
    if (!isPlaying && !activeArchiveTrack) return;
    bindLockScreenMediaSession(
      {
        title: activeArchiveTrack ? activeArchiveTrack.title : activeNasheed.title,
        artist: activeArchiveTrack ? activeArchiveTrack.creator : activeNasheed.munshidName,
        album: activeNasheed.album || 'الأناشيد الإسلامية',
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
          stopAllPlayback();
          clearLockScreenMediaSession();
        },
        onPrev: () => handleStepNasheed(-1),
        onNext: () => handleStepNasheed(1),
      }
    );
  });

  const handleLoadArchiveLiveTracks = async (overrideQuery?: string) => {
    setArchiveLoading(true);
    setAudioNotice(null);
    const baseQ =
      overrideQuery?.trim() ||
      query.trim() ||
      (selectedMunshid !== 'all'
        ? MUNSHID_PROFILES.find((m) => m.id === selectedMunshid)?.name.split('(')[0].trim() || 'أناشيد إسلامية'
        : 'أناشيد إسلامية');
    const q = removePercussion ? `${baseQ} بدون ايقاع` : baseQ;
    try {
      const [archResp] = await Promise.all([
        fetch(`/api/anasheed/archive-search?q=${encodeURIComponent(q)}`),
        searchLiveYoutubeAnasheed(baseQ, removePercussion),
      ]);
      if (archResp.ok) {
        const data = (await archResp.json()) as { tracks?: ArchiveTrackDto[] };
        const cleanTracks = (data.tracks || []).filter(
          (tr) => !isQuranTrackTitle(`${tr.title} ${tr.creator}`)
        );
        setArchiveTracks(cleanTracks);
        if (cleanTracks.length === 0 && youtubeTracks.length === 0) {
          setAudioNotice('لم تُعثر ملفات MP3 إضافية في الأرشيف لهذه الكلمة، تم عرض القائمة المتوفرة أدناه.');
        }
      }
    } catch {
      setAudioNotice('تم التحويل إلى يوتيوب المباشر — اضغط على زر «بحث في يوتيوب» أو أي ألبوم للاستماع (يدعم وضع الصوت فقط).');
    } finally {
      setArchiveLoading(false);
    }
  };

  const handleSelectMunshid = (munshidId: string) => {
    setSelectedMunshid(munshidId);
    if (munshidId === 'all') return;
    const munshidSongs = ANASHEED_LIST.filter((a) => a.munshidId === munshidId);
    if (munshidSongs.length > 0) {
      setActiveNasheed(munshidSongs[0]);
    }
    const profileName = MUNSHID_PROFILES.find((m) => m.id === munshidId)?.name.split('(')[0].trim();
    if (profileName) {
      void handleLoadArchiveLiveTracks(profileName);
    }
  };

  const handlePlayArchiveTrack = async (track: ArchiveTrackDto) => {
    if (activeArchiveTrack?.id === track.id && isPlaying) {
      stopAllPlayback();
      return;
    }
    stopAllPlayback();
    const sessionId = playSessionRef.current;
    setActiveYoutubeVideo(null);
    setActiveArchiveTrack(track);
    setAudioNotice(null);
    setIsLoadingAudio(true);

    const ok = await tryPlayDirectAudio(track.mp3Url, sessionId);
    if (playSessionRef.current !== sessionId) return;
    setIsLoadingAudio(false);
    if (ok) {
      setIsPlaying(true);
      setPlaybackModeLabel(
        `${removePercussion ? 'MP3 حقيقي (بدون إيقاع)' : 'أرشيف MP3 حقيقي'}: ${track.title}`
      );
    } else {
      setIsPlaying(false);
      setAudioNotice('هذا الملف بطيء الاستجابة حالياً — جرّب مقطعاً آخر من الأرشيف أو التسجيلات المباشرة.');
    }
  };

  const handleCopyLyrics = async (item: NasheedItem) => {
    try {
      await navigator.clipboard.writeText(`${item.title} — ${item.munshidName}\n\n${item.lyrics}`);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard error
    }
  };

  const handleTogglePercussion = () => {
    const next = !removePercussion;
    setRemovePercussion(next);
    if (isPlaying && playbackModeLabel) {
      setPlaybackModeLabel(
        next
          ? 'وضع الصوت الصافي (تم تفعيل مرشح حذف الإيقاع والدف)'
          : 'الوضع الأصلي (تمت إضافة الإيقاع الطبيعي للتسجيل)'
      );
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <audio
        ref={audioRef}
        crossOrigin="anonymous"
        onEnded={() => {
          setIsPlaying(false);
          setPlaybackModeLabel('');
        }}
        onError={() => {
          setIsPlaying(false);
          setIsLoadingAudio(false);
        }}
      />

      {/* Hero Stage */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7 shadow-[var(--shadow-card)] space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[var(--accent-primary)]">
              <Music className="w-4 h-4" />
              <span>{language === 'ar' ? 'تسجيلات حقيقية للمنشدين — بدون أصوات آلية' : 'Authentic Munshid Recordings'}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold font-arabic-serif text-[var(--text-primary)]">
              قسم الأناشيد الإسلامية — بث صوتي حقيقي مع حذف/إضافة الإيقاع
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              تسجيلات أصلية حقيقية لكبار المنشدين: أبو راتب، أبو دجانة المنشد السوري، عماد رامي، سامي يوسف، أبو الجود، أحمد بوخاطر، مشاري العفاسي، سمير البشيري، ماهر زين، حمود الخضر.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {/* Percussion Removal / Restoration Toggle */}
            <button
              type="button"
              onClick={handleTogglePercussion}
              className="min-h-[40px] px-4 py-2 rounded-2xl text-xs font-bold inline-flex items-center gap-2 border cursor-pointer transition"
              style={{
                backgroundColor: removePercussion ? '#047857' : 'var(--bg-surface-alt)',
                color: removePercussion ? '#FFFFFF' : 'var(--text-primary)',
                borderColor: removePercussion ? '#047857' : 'var(--border-subtle)',
              }}
            >
              <Sliders className="w-4 h-4" />
              <span>
                {removePercussion
                  ? 'حذف الإيقاع مُفعّل (اضغط لإضافة الإيقاع)'
                  : 'حذف الإيقاع (تصفية الصوت البشري)'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => void handleLoadArchiveLiveTracks()}
              disabled={archiveLoading}
              className="min-h-[40px] px-4 py-2 rounded-2xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
            >
              {archiveLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
              <span>جلب تسجيلات MP3 وبث مباشر</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('all');
                setShowLyrics(false);
                void handleLoadArchiveLiveTracks(
                  selectedMunshid !== 'all'
                    ? MUNSHID_PROFILES.find((m) => m.id === selectedMunshid)?.name.split('(')[0].trim() || 'أناشيد إسلامية'
                    : 'أناشيد إسلامية'
                );
              }}
              disabled={archiveLoading}
              className="min-h-[40px] px-3.5 py-2 rounded-2xl text-xs font-bold inline-flex items-center gap-1.5 border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-[var(--text-primary)] cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${archiveLoading ? 'animate-spin' : ''}`} />
              <span>تحديث الأناشيد</span>
            </button>

            <div className="px-3.5 py-2 rounded-2xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)]">
              {formatDigits(MUNSHID_PROFILES.length)} منشداً · {formatDigits(ANASHEED_LIST.length)} أنشودة
            </div>
          </div>
        </div>

        {/* Munshid Horizontal Selector with Live Track Counts */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleSelectMunshid('all')}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer"
            style={{
              backgroundColor: selectedMunshid === 'all' ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
              color: selectedMunshid === 'all' ? 'var(--accent-contrast)' : 'var(--text-primary)',
              borderColor: selectedMunshid === 'all' ? 'var(--accent-primary)' : 'var(--border-subtle)',
            }}
          >
            كل المنشدين ({formatDigits(ANASHEED_LIST.length)})
          </button>
          {MUNSHID_PROFILES.map((m) => {
            const active = selectedMunshid === m.id;
            const count = ANASHEED_LIST.filter((a) => a.munshidId === m.id).length;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => handleSelectMunshid(m.id)}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 transition cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                  color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                  borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                }}
              >
                <User className="w-3.5 h-3.5" />
                <span>{m.name.split('(')[0].trim()}</span>
                <span className="opacity-75 text-[10px]">({formatDigits(count)})</span>
              </button>
            );
          })}
        </div>

        {/* Search & Category Row */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث باسم الأنشودة أو المنشد أو بيت شعري..."
              className="w-full min-h-[42px] ps-10 pe-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs sm:text-sm text-[var(--text-primary)] outline-none"
            />
          </div>
          <div className="md:col-span-7 flex flex-wrap gap-1.5">
            {(Object.keys(CAT_LABELS) as Array<NasheedCategory | 'all'>).map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className="min-h-[36px] px-3 rounded-xl text-[11px] font-bold border transition"
                  style={{
                    backgroundColor: active ? 'var(--accent-gold)' : 'var(--bg-surface-alt)',
                    color: active ? '#FFFFFF' : 'var(--text-secondary)',
                    borderColor: active ? 'var(--accent-gold)' : 'var(--border-subtle)',
                  }}
                >
                  {CAT_LABELS[cat]}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Active Real YouTube Munshid Mini Screen (Floating Mini / Inline Medium / Audio-Only) */}
      {activeYoutubeVideo && (() => {
        const ytPlayerBox = (
          <section
            className={
              ytScreenMode === 'mini'
                ? 'fixed bottom-4 start-4 z-[9000] w-[280px] sm:w-[320px] rounded-2xl border-2 border-rose-500/60 bg-[var(--bg-surface)] p-2.5 space-y-2 shadow-2xl'
                : 'rounded-3xl border border-rose-500/40 bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3 shadow-[var(--shadow-card)]'
            }
            dir="rtl"
          >
            <div className="flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-extrabold text-[var(--text-primary)] min-w-0">
                {audioOnlyYoutube ? (
                  <Volume2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                ) : (
                  <Youtube className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                )}
                <span className="truncate">{activeYoutubeVideo.title}</span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setAudioOnlyYoutube((v) => !v)}
                  className="h-7 px-2 rounded-lg text-[10px] font-bold cursor-pointer border"
                  style={{
                    backgroundColor: audioOnlyYoutube ? '#10B981' : 'var(--bg-surface-alt)',
                    color: audioOnlyYoutube ? '#052E16' : 'var(--text-primary)',
                    borderColor: 'var(--border-subtle)',
                  }}
                  title="وضع الصوت فقط"
                >
                  {audioOnlyYoutube ? 'فيديو' : 'صوت'}
                </button>
                <button
                  type="button"
                  onClick={() => setYtScreenMode((m) => (m === 'mini' ? 'medium' : 'mini'))}
                  aria-label={ytScreenMode === 'mini' ? 'توسيط الشاشة' : 'تصغير الشاشة'}
                  className="w-7 h-7 rounded-lg bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] flex items-center justify-center cursor-pointer"
                >
                  {ytScreenMode === 'mini' ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveYoutubeVideo(null);
                    setIsPlaying(false);
                  }}
                  aria-label="إغلاق شاشة يوتيوب"
                  className="w-7 h-7 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-300 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className={ytScreenMode === 'mini' ? 'w-full relative rounded-xl overflow-hidden' : 'w-full max-w-2xl mx-auto relative rounded-2xl overflow-hidden'}>
              <YouTubeEmbedPlayer
                key={`${activeYoutubeVideo.videoId}-${activeYoutubeVideo.title}`}
                videoId={activeYoutubeVideo.videoId}
                title={activeYoutubeVideo.title}
                searchFallbackQuery={activeYoutubeVideo.title}
                autoplay
              />
              {audioOnlyYoutube && (
                <div
                  aria-label="وضع الاستماع الصوتي بدون فيديو"
                  className="absolute inset-x-0 top-0 bottom-[40px] z-20 flex flex-col items-center justify-center text-center p-3 gap-1.5 pointer-events-none"
                  style={{
                    background: 'linear-gradient(135deg, #064E3B 0%, #0F172A 55%, #1E293B 100%)',
                  }}
                >
                  <div className="w-10 h-10 rounded-full bg-amber-400/20 border border-amber-400/60 flex items-center justify-center animate-pulse">
                    <Music className="w-5 h-5 text-amber-300" />
                  </div>
                  <div className="text-[11px] font-extrabold text-amber-200 line-clamp-1">
                    {activeYoutubeVideo.title}
                  </div>
                  <div className="text-[10px] text-emerald-100/80 line-clamp-1">
                    {activeYoutubeVideo.channel} · صوت فقط
                  </div>
                </div>
              )}
            </div>

            {ytScreenMode === 'medium' && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-[var(--text-muted)]">
                  المصدر الحقيقي: {activeYoutubeVideo.channel} — بدون نسب خاطئ لأي منشد.
                </span>
                {activeYoutubeVideo.videoId && (
                  <a
                    href={`https://www.youtube.com/watch?v=${activeYoutubeVideo.videoId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[32px] px-3 rounded-xl bg-rose-600 text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>فتح على يوتيوب</span>
                  </a>
                )}
              </div>
            )}
          </section>
        );
        return ytScreenMode === 'mini' && typeof document !== 'undefined'
          ? createPortal(ytPlayerBox, document.body)
          : ytPlayerBox;
      })()}

      {/* Live Archive.org Audio Tracks Results */}
      {archiveTracks.length > 0 && (
        <section className="rounded-3xl border border-[var(--accent-primary)]/40 bg-[var(--bg-surface)] p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm sm:text-base font-bold flex items-center gap-2 text-[var(--text-primary)]">
              <Radio className="w-4 h-4 text-emerald-500" />
              <span>ملفات MP3 صوتية حية من الأرشيف العالمي ({formatDigits(archiveTracks.length)})</span>
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {archiveTracks.map((tr) => {
              const active = activeArchiveTrack?.id === tr.id && isPlaying;
              return (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => void handlePlayArchiveTrack(tr)}
                  className="rounded-2xl p-3 text-start flex items-center justify-between gap-2.5 cursor-pointer transition"
                  style={{
                    backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                    border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                  }}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate text-[var(--text-primary)]">{tr.title}</div>
                    <div className="text-[11px] truncate text-[var(--text-muted)]">{tr.creator}</div>
                  </div>
                  <span
                    className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                    style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                  >
                    {active ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Live YouTube Real Recordings Results */}
      {(youtubeTracks.length > 0 || youtubeLoading) && (
        <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm sm:text-base font-bold flex items-center gap-2 text-[var(--text-primary)]">
              <Youtube className="w-4 h-4 text-rose-600" />
              <span>
                تسجيلات المنشدين الحقيقية ({removePercussion ? 'نتائج بدون إيقاع' : 'بحث مباشر'})
              </span>
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={youtubeLoading}
                onClick={() =>
                  void searchLiveYoutubeAnasheed(
                    (query || (selectedMunshid !== 'all' ? selectedMunshid : '') || activeNasheed?.title || 'أناشيد إسلامية').trim(),
                    removePercussion
                  )
                }
                className="min-h-[30px] px-2.5 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${youtubeLoading ? 'animate-spin text-[var(--accent-primary)]' : ''}`} />
                <span>تحديث</span>
              </button>
              {youtubeLoading && <Loader2 className="w-4 h-4 animate-spin text-[var(--accent-primary)]" />}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {youtubeTracks.map((yt) => {
              const active = activeYoutubeVideo?.videoId === yt.videoId;
              return (
                <button
                  key={yt.videoId}
                  type="button"
                  onClick={() => {
                    stopAllPlayback();
                    setActiveYoutubeVideo(yt);
                    setIsPlaying(true);
                    setPlaybackModeLabel(`تشغيل تسجيل حقيقي: ${yt.title}`);
                  }}
                  className="rounded-2xl p-3 text-start flex items-center justify-between gap-2.5 cursor-pointer transition"
                  style={{
                    backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                    border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                  }}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold line-clamp-2 text-[var(--text-primary)]">{yt.title}</div>
                    <div className="text-[11px] text-[var(--text-muted)]">{yt.channel}</div>
                  </div>
                  <span
                    className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                    style={{ backgroundColor: '#E11D48', color: '#FFFFFF' }}
                  >
                    <Play className="w-4 h-4" />
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Prominent Available Anasheed Playlist for Selected Munshid */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3 shadow-[var(--shadow-card)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-bold flex items-center gap-2 text-[var(--text-primary)]">
            <ListMusic className="w-4 h-4 text-[var(--accent-primary)]" />
            <span>
              {selectedMunshid === 'all'
                ? `قائمة الأناشيد المتاحة للمنشدين (${formatDigits(filteredList.length)} أنشودة)`
                : `قائمة أناشيد ${MUNSHID_PROFILES.find((m) => m.id === selectedMunshid)?.name.split('(')[0].trim() || ''} (${formatDigits(filteredList.length)} متاحة)`}
            </span>
          </h3>
          {activeMunshidProfile && selectedMunshid !== 'all' && (
            <span className="text-[11px] font-semibold text-[var(--text-muted)]">
              {activeMunshidProfile.country} · {activeMunshidProfile.era}
            </span>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {filteredList.map((track, idx) => {
            const isCurrent = activeNasheed.id === track.id && !activeArchiveTrack;
            const playingNow = isCurrent && isPlaying;
            return (
              <button
                key={`pl-${track.id}`}
                type="button"
                onClick={() => void handlePlayNasheed(track)}
                className="rounded-2xl px-3.5 py-2.5 text-start flex items-center justify-between gap-2.5 cursor-pointer transition"
                style={{
                  backgroundColor: isCurrent ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                  border: `1px solid ${isCurrent ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                }}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-7 h-7 rounded-xl text-[11px] font-black flex items-center justify-center shrink-0 tabular-nums"
                    style={{
                      backgroundColor: playingNow ? 'var(--accent-primary)' : 'var(--bg-surface)',
                      color: playingNow ? '#FFFFFF' : 'var(--text-secondary)',
                    }}
                  >
                    {formatDigits(idx + 1)}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate text-[var(--text-primary)]">{track.title}</div>
                    <div className="text-[11px] truncate text-[var(--text-muted)]">
                      {track.munshidName} · {track.album}
                    </div>
                  </div>
                </div>
                <span
                  className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: playingNow ? '#d97706' : 'var(--accent-primary)',
                    color: '#FFFFFF',
                  }}
                >
                  {playingNow ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Reader + Player Card (Lyrics Tab Collapsed by Default!) */}
      <section className="rounded-3xl border border-[var(--accent-gold)]/40 bg-[var(--bg-surface)] p-5 sm:p-7 shadow-[var(--shadow-card)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-bold text-[var(--accent-gold)]">
              {activeNasheed.munshidName} · {activeNasheed.album} ({formatDigits(activeNasheed.year)})
            </div>
            <h3 className="text-lg sm:text-2xl font-bold font-arabic-serif text-[var(--text-primary)]">
              {activeNasheed.title}
            </h3>
            {activeMunshidProfile && (
              <p className="text-xs text-[var(--text-muted)]">
                {activeMunshidProfile.country} — {activeMunshidProfile.bio}
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleStepNasheed(-1)}
              aria-label="الأنشودة السابقة"
              className="w-10 h-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] flex items-center justify-center text-[var(--text-primary)] cursor-pointer"
            >
              <SkipForward className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => void handlePlayNasheed(activeNasheed)}
              className="min-h-[42px] px-4 rounded-2xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
              style={{
                backgroundColor: isPlaying ? '#d97706' : 'var(--accent-primary)',
                color: '#FFFFFF',
              }}
            >
              {isLoadingAudio ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : isPlaying ? (
                <Pause className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
              <span>{isLoadingAudio ? 'جارٍ جلب التسجيل...' : isPlaying ? 'إيقاف الصوت' : 'تشغيل التسجيل الحقيقي'}</span>
            </button>
            <button
              type="button"
              onClick={handleTogglePercussion}
              className="min-h-[42px] px-3.5 rounded-2xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: removePercussion ? '#047857' : 'var(--bg-surface-alt)',
                color: removePercussion ? '#FFFFFF' : 'var(--text-primary)',
                borderColor: removePercussion ? '#047857' : 'var(--border-subtle)',
              }}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>{removePercussion ? 'إضافة الإيقاع' : 'حذف الإيقاع'}</span>
            </button>
            {isPlaying && (
              <button
                type="button"
                onClick={stopAllPlayback}
                aria-label="إيقاف نهائي"
                className="w-10 h-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] flex items-center justify-center text-rose-500 cursor-pointer"
              >
                <Square className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => handleStepNasheed(1)}
              aria-label="الأنشودة التالية"
              className="w-10 h-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] flex items-center justify-center text-[var(--text-primary)] cursor-pointer"
            >
              <SkipBack className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => void handleCopyLyrics(activeNasheed)}
              className="min-h-[42px] px-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs font-bold inline-flex items-center gap-1.5 text-[var(--text-primary)] cursor-pointer"
            >
              {copiedId === activeNasheed.id ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              <span>{copiedId === activeNasheed.id ? 'تم النسخ' : 'نسخ'}</span>
            </button>
            <button
              type="button"
              onClick={() => toggleFavorite(activeNasheed.id)}
              aria-label="المفضلة"
              className="w-11 h-11 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] flex items-center justify-center cursor-pointer"
              style={{ color: favorites.includes(activeNasheed.id) ? '#DC2626' : 'var(--text-muted)' }}
            >
              <Heart className="w-4 h-4" fill={favorites.includes(activeNasheed.id) ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>

        {(isPlaying || playbackModeLabel) && (
          <div className="px-4 py-2.5 rounded-2xl text-xs font-bold flex flex-wrap items-center justify-between gap-2 bg-[var(--accent-soft)] text-[var(--accent-primary)]">
            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>{playbackModeLabel || 'جاري التشغيل الصوتي...'}</span>
            </span>
            <span className="text-[11px] opacity-85">
              {removePercussion ? 'مرشح حذف الإيقاع نشط (صوت بشري صافٍ)' : 'تسجيل حقيقي مباشر'}
            </span>
          </div>
        )}

        {audioNotice && (
          <div className="px-4 py-2.5 rounded-2xl text-xs font-medium bg-[var(--gold-soft)] text-[var(--accent-gold)]">
            {audioNotice}
          </div>
        )}

        {/* Hidden-by-Default Collapsible Lyrics Tab + Direct Source Link */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={() => setShowLyrics((v) => !v)}
            aria-expanded={showLyrics}
            className="min-h-[42px] px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition"
            style={{
              backgroundColor: showLyrics ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
              color: showLyrics ? 'var(--accent-contrast)' : 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <FileText className="w-4 h-4" />
            <span>{showLyrics ? 'إخفاء كلمات الأنشودة' : 'كلمات الأنشودة (اضغط للإظهار)'}</span>
            {showLyrics ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {(activeArchiveTrack?.mp3Url || activeNasheed.audioUrl) && (
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`/api/anasheed/stream?url=${encodeURIComponent(activeArchiveTrack?.mp3Url || activeNasheed.audioUrl)}`}
                download={`${activeArchiveTrack?.title || activeNasheed.title}.mp3`}
                className="min-h-[38px] px-3.5 py-1.5 rounded-2xl text-xs font-bold inline-flex items-center gap-1.5 bg-emerald-600 text-white"
              >
                <Download className="w-3.5 h-3.5" />
                <span>تحميل MP3</span>
              </a>
              <a
                href={activeArchiveTrack?.archiveUrl || activeNasheed.audioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[38px] px-3.5 py-1.5 rounded-2xl text-xs font-bold inline-flex items-center gap-1.5 border"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: 'var(--accent-primary)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>رابط الملف الصوتي المباشر</span>
              </a>
            </div>
          )}
        </div>

        {showLyrics && (
          <div className="p-5 rounded-2xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] space-y-2">
            <p className="text-xs text-[var(--text-secondary)]">{activeNasheed.description}</p>
            <pre
              dir="rtl"
              className="whitespace-pre-wrap font-arabic-serif text-base sm:text-lg leading-[2.2] text-[var(--text-primary)]"
            >
              {activeNasheed.lyrics}
            </pre>
          </div>
        )}
      </section>

      {/* Catalog Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filteredList.map((item) => {
          const selected = activeNasheed.id === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => void handlePlayNasheed(item)}
              className="text-start p-4 rounded-2xl border flex flex-col justify-between gap-3 transition cursor-pointer"
              style={{
                backgroundColor: selected ? 'var(--accent-soft)' : 'var(--bg-surface)',
                borderColor: selected ? 'var(--accent-primary)' : 'var(--border-subtle)',
              }}
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[var(--accent-primary)]">
                  <span>{item.munshidName}</span>
                  <span>{formatDigits(item.year)}</span>
                </div>
                <h4 className="font-bold text-sm text-[var(--text-primary)] font-arabic-serif">{item.title}</h4>
                <p className="text-xs text-[var(--text-muted)] line-clamp-2">{item.description}</p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] text-[11px] font-bold text-[var(--text-secondary)]">
                <span>{CAT_LABELS[item.category]}</span>
                <span className="text-[var(--accent-primary)] flex items-center gap-1">
                  <Play className="w-3 h-3" />
                  <span>تسجيل حقيقي + كلمات</span>
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
