import React, { useEffect, useMemo, useRef, useState } from 'react';
import Hls from 'hls.js';
import {
  Bookmark,
  ExternalLink,
  Film,
  FolderOpen,
  History,
  Maximize2,
  Minimize2,
  Pause,
  PictureInPicture2,
  Play,
  Plus,
  Repeat,
  RotateCcw,
  Trash2,
  Video,
  Volume2,
  VolumeX,
  ZoomIn,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';
import { YouTubeEmbedPlayer } from './YouTubeEmbedPlayer';

interface VideoReaderItem {
  id: string;
  title: string;
  speaker: string;
  category: string;
  url: string;
  addedAt: number;
  lastPositionSec?: number;
}

const DEFAULT_VIDEO_LIBRARY: VideoReaderItem[] = [
  {
    id: 'vid-suwaidan-seerah-1',
    title: 'السيرة النبوية (1) — مقدمات وعالم ما قبل البعثة',
    speaker: 'د. طارق السويدان',
    category: 'التراجم والسير',
    url: 'https://www.youtube.com/watch?v=PzVUqMYsfro',
    addedAt: 1730000001000,
  },
  {
    id: 'vid-mishari-seerah-1',
    title: 'السيرة النبوية المباركة — البداية المباركة',
    speaker: 'الشيخ بدر المشاري',
    category: 'التراجم والسير',
    url: 'https://www.youtube.com/watch?v=NtlnwlBNztE',
    addedAt: 1730000002000,
  },
  {
    id: 'vid-mishari-omar-1',
    title: 'قصة الفاروق عمر بن الخطاب رضي الله عنه',
    speaker: 'الشيخ بدر المشاري',
    category: 'سير الخلفاء',
    url: 'https://www.youtube.com/watch?v=PX009fvMDUM',
    addedAt: 1730000003000,
  },
  {
    id: 'vid-suwaidan-andalus-1',
    title: 'تاريخ الأندلس المفقود — الفتح وبناء الحضارة',
    speaker: 'د. طارق السويدان',
    category: 'التاريخ الإسلامي',
    url: 'https://www.youtube.com/watch?v=DNgybER1KQE',
    addedAt: 1730000004000,
  },
  {
    id: 'vid-shaarawi-1',
    title: 'خواطر الشيخ محمد متولي الشعراوي — تفسير سورة الفاتحة',
    speaker: 'الشيخ محمد متولي الشعراوي',
    category: 'التفسير والخواطر',
    url: 'https://www.youtube.com/watch?v=4gJY8Fop_Jw',
    addedAt: 1730000005000,
  },
  {
    id: 'vid-makkah-hls',
    title: 'البث المباشر للقرآن الكريم (HLS / قناة مكة)',
    speaker: 'قناة القرآن الكريم السعودية',
    category: 'البث المباشر HLS',
    url: 'https://win.holol.com/live/quran/playlist.m3u8',
    addedAt: 1730000006000,
  },
];

const VIDEO_STORAGE_KEY = 'maalem_video_reader_library_v1';

function extractYouTubeVideoId(raw: string): string | null {
  const trimmed = raw.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const u = new URL(trimmed);
    if (u.hostname.includes('youtu.be')) {
      const p = u.pathname.replace('/', '').trim();
      return /^[a-zA-Z0-9_-]{11}$/.test(p) ? p : null;
    }
    if (u.hostname.includes('youtube.com')) {
      const v = u.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const parts = u.pathname.split('/').filter(Boolean);
      const last = parts[parts.length - 1] || '';
      if (/^[a-zA-Z0-9_-]{11}$/.test(last)) return last;
    }
  } catch {
    // ignore malformed url
  }
  return null;
}

function formatTimeSec(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

interface VideoReaderViewProps {
  language: Language;
  initialUrl?: string;
  initialTitle?: string;
}

export const VideoReaderView: React.FC<VideoReaderViewProps> = ({
  language,
  initialUrl,
  initialTitle,
}) => {
  const [videos, setVideos] = useState<VideoReaderItem[]>(() => {
    try {
      const raw = localStorage.getItem(VIDEO_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as VideoReaderItem[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return DEFAULT_VIDEO_LIBRARY;
  });

  const [activeId, setActiveId] = useState<string>(() => videos[0]?.id || DEFAULT_VIDEO_LIBRARY[0].id);
  const [customUrl, setCustomUrl] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [customSpeaker, setCustomSpeaker] = useState('');
  const [localBlobUrl, setLocalBlobUrl] = useState<string | null>(null);
  const [localFileName, setLocalFileName] = useState<string | null>(null);

  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [zoomScale, setZoomScale] = useState<100 | 115 | 130>(100);
  const [theaterMode, setTheaterMode] = useState<boolean>(false);
  const [loopA, setLoopA] = useState<number | null>(null);
  const [loopB, setLoopB] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [currentTimeSec, setCurrentTimeSec] = useState<number>(0);
  const [durationSec, setDurationSec] = useState<number>(0);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);

  // Sync with server DB if available
  useEffect(() => {
    fetch('/api/db/section/video_reader')
      .then((r) => (r.ok ? r.json() : null))
      .then((res: { data?: { items?: VideoReaderItem[] } } | null) => {
        if (res?.data?.items && res.data.items.length > 0) {
          setVideos((prev) => {
            const seen = new Set(prev.map((x) => x.url));
            const merged = [...prev];
            for (const it of res.data!.items!) {
              if (it.url && !seen.has(it.url)) merged.push(it);
            }
            return merged;
          });
        }
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!initialUrl) return;
    const found = videos.find((v) => v.url === initialUrl);
    if (found) {
      setActiveId(found.id);
      return;
    }
    const created: VideoReaderItem = {
      id: `vid-ext-${Date.now()}`,
      title: initialTitle || 'مقطع مرئي مضاف',
      speaker: 'مكتبة الفيديو',
      category: 'مختارات',
      url: initialUrl,
      addedAt: Date.now(),
    };
    setVideos((prev) => [created, ...prev]);
    setActiveId(created.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialUrl, initialTitle]);

  useEffect(() => {
    try {
      localStorage.setItem(VIDEO_STORAGE_KEY, JSON.stringify(videos));
    } catch {
      // ignore
    }
  }, [videos]);

  useEffect(() => {
    return () => {
      if (localBlobUrl) URL.revokeObjectURL(localBlobUrl);
    };
  }, [localBlobUrl]);

  const activeItem = useMemo(
    () => videos.find((v) => v.id === activeId) || videos[0],
    [videos, activeId]
  );

  const activeSourceUrl = localBlobUrl || activeItem?.url || '';
  const youtubeId = useMemo(
    () => (localBlobUrl ? null : extractYouTubeVideoId(activeSourceUrl)),
    [activeSourceUrl, localBlobUrl]
  );
  const isHlsSource = !youtubeId && /\.m3u8(\?|$)/i.test(activeSourceUrl);

  // Attach native MP4/WebM or HLS.js when active source changes
  useEffect(() => {
    const vid = videoRef.current;
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }
    if (!vid || youtubeId || !activeSourceUrl) return;

    if (isHlsSource && Hls.isSupported()) {
      const hls = new Hls({ enableWorker: true });
      hls.loadSource(activeSourceUrl);
      hls.attachMedia(vid);
      hlsRef.current = hls;
    } else {
      vid.src = activeSourceUrl;
    }

    vid.playbackRate = playbackRate;
    if (activeItem?.lastPositionSec && activeItem.lastPositionSec > 3 && !localBlobUrl) {
      vid.currentTime = activeItem.lastPositionSec;
    }
    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [activeSourceUrl, youtubeId, isHlsSource, localBlobUrl]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  // A-B Loop & Resume position saving
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || youtubeId) return;
    const onTime = () => {
      const cur = vid.currentTime || 0;
      setCurrentTimeSec(cur);
      setDurationSec(vid.duration || 0);
      if (loopA !== null && loopB !== null && loopB > loopA && cur >= loopB) {
        vid.currentTime = loopA;
      }
    };
    const onPlay = () => setIsPlaying(true);
    const onPause = () => {
      setIsPlaying(false);
      if (activeItem && !localBlobUrl && vid.currentTime > 2) {
        setVideos((prev) =>
          prev.map((it) => (it.id === activeItem.id ? { ...it, lastPositionSec: Math.floor(vid.currentTime) } : it))
        );
      }
    };
    vid.addEventListener('timeupdate', onTime);
    vid.addEventListener('play', onPlay);
    vid.addEventListener('pause', onPause);
    return () => {
      vid.removeEventListener('timeupdate', onTime);
      vid.removeEventListener('play', onPlay);
      vid.removeEventListener('pause', onPause);
    };
  }, [youtubeId, loopA, loopB, activeItem, localBlobUrl]);

  const notify = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(null), 3000);
  };

  const handleAddVideoUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUrl = customUrl.trim();
    if (!cleanUrl) return;
    const item: VideoReaderItem = {
      id: `vid-${Date.now()}`,
      title: customTitle.trim() || 'مقطع فيديو تعليمي / دعوي',
      speaker: customSpeaker.trim() || 'مضاف من المستخدم',
      category: 'مكتبتي المرئية',
      url: cleanUrl,
      addedAt: Date.now(),
    };
    const nextList = [item, ...videos];
    setVideos(nextList);
    setLocalBlobUrl(null);
    setLocalFileName(null);
    setActiveId(item.id);
    setCustomUrl('');
    setCustomTitle('');
    setCustomSpeaker('');
    notify('تمت إضافة الفيديو وتشغيله في قارئ الفيديو ✓');
    void fetch('/api/db/section/video_reader', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ data: { items: nextList.slice(0, 40) } }),
    }).catch(() => undefined);
  };

  const handleOpenLocalFile = (file: File | null) => {
    if (!file) return;
    if (localBlobUrl) URL.revokeObjectURL(localBlobUrl);
    const url = URL.createObjectURL(file);
    setLocalBlobUrl(url);
    setLocalFileName(file.name);
    setLoopA(null);
    setLoopB(null);
    notify(`تم فتح ملف الفيديو المحلي: ${file.name}`);
  };

  const handlePiP = async () => {
    const vid = videoRef.current;
    if (!vid || youtubeId) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (document.pictureInPictureEnabled) {
        await vid.requestPictureInPicture();
      }
    } catch {
      notify('المتصفح الحالي لا يدعم نافذة داخل نافذة لهذا المقطع.');
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <section
        className="rounded-3xl p-5 sm:p-6 space-y-3"
        style={{
          background: 'linear-gradient(135deg, color-mix(in srgb, var(--accent-primary) 16%, var(--bg-surface)) 0%, var(--bg-surface) 100%)',
          border: '1.5px solid var(--accent-primary)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
            >
              <Film className="w-6 h-6" />
            </span>
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
                {language === 'ar' ? 'قارئ ومشغل الفيديو الشامل المتقدم' : 'Integrated Pro Video Reader'}
              </h1>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                {language === 'ar'
                  ? 'يدعم يوتيوب، MP4، WebM، البث المباشر HLS (.m3u8)، وملفات الفيديو المحلية مع تسريع وتكرار A-B وحفظ الموضع'
                  : 'Plays YouTube, MP4, WebM, HLS (.m3u8) & local videos with speed, A-B loop & PiP'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label
              className="min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: 'var(--gold-soft)',
                color: 'var(--accent-gold)',
                border: '1px solid var(--accent-gold)',
              }}
            >
              <FolderOpen className="w-4 h-4" />
              <span>{language === 'ar' ? 'فتح فيديو من الجهاز' : 'Open Local File'}</span>
              <input
                type="file"
                accept="video/*,.mp4,.webm,.mkv,.m3u8"
                onChange={(e) => {
                  handleOpenLocalFile(e.target.files?.[0] || null);
                  e.currentTarget.value = '';
                }}
                className="hidden"
              />
            </label>

            <button
              type="button"
              onClick={() => setTheaterMode((v) => !v)}
              className="min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: theaterMode ? 'var(--accent-primary)' : 'var(--bg-surface)',
                color: theaterMode ? '#fff' : 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {theaterMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              <span>{theaterMode ? 'إنهاء المسرح' : 'وضع المسرح'}</span>
            </button>
          </div>
        </div>

        {statusMsg && (
          <div className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
            {statusMsg}
          </div>
        )}
      </section>

      {/* Main Theater Player Card */}
      <section
        className={`rounded-3xl p-4 sm:p-5 space-y-4 ${
          theaterMode ? 'fixed inset-2 sm:inset-6 z-50 overflow-y-auto' : ''
        }`}
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[11px] font-bold" style={{ color: 'var(--accent-gold)' }}>
              {localFileName ? 'ملف محلي من جهازك' : `${activeItem?.category || 'فيديو'} · ${activeItem?.speaker || ''}`}
            </div>
            <h2 className="text-sm sm:text-base font-extrabold truncate" style={{ color: 'var(--text-primary)' }}>
              {localFileName || activeItem?.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {([100, 115, 130] as const).map((z) => (
              <button
                key={z}
                type="button"
                onClick={() => setZoomScale(z)}
                className="min-h-[32px] px-2.5 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                style={{
                  backgroundColor: zoomScale === z ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                  color: zoomScale === z ? '#fff' : 'var(--text-secondary)',
                }}
              >
                <ZoomIn className="w-3 h-3" />
                <span>{z}%</span>
              </button>
            ))}
            {localBlobUrl && (
              <button
                type="button"
                onClick={() => {
                  setLocalBlobUrl(null);
                  setLocalFileName(null);
                }}
                className="min-h-[32px] px-2.5 rounded-lg text-[11px] font-bold bg-rose-500/15 text-rose-600 cursor-pointer"
              >
                إغلاق الملف المحلي
              </button>
            )}
          </div>
        </div>

        {/* Viewport Container with Smooth Scale (transform only when zoomed so fixed fullscreen works cleanly) */}
        <div className="w-full overflow-hidden rounded-2xl bg-black border border-white/10">
          {youtubeId ? (
            <YouTubeEmbedPlayer
              key={youtubeId}
              videoId={youtubeId}
              title={activeItem?.title || 'Video Player'}
              searchFallbackQuery={`${activeItem?.speaker || ''} ${activeItem?.title || ''}`.trim()}
            />
          ) : (
            <div
              className="w-full aspect-video transition-transform duration-200 origin-center"
              style={zoomScale !== 100 ? { transform: `scale(${zoomScale / 100})` } : undefined}
            >
              <video
                ref={videoRef}
                controls
                playsInline
                className="w-full h-full bg-black"
              />
            </div>
          )}
        </div>

        {/* Advanced Controls Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
          {!youtubeId ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const v = videoRef.current;
                  if (!v) return;
                  if (v.paused) void v.play();
                  else v.pause();
                }}
                className="min-h-[36px] px-3 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)', color: '#fff' }}
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? 'إيقاف' : 'تشغيل'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const v = videoRef.current;
                  if (!v) return;
                  v.muted = !v.muted;
                  setIsMuted(v.muted);
                }}
                className="min-h-[36px] px-2.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>

              <span className="text-xs font-mono tabular-nums px-2" style={{ color: 'var(--text-secondary)' }}>
                {formatTimeSec(currentTimeSec)} / {formatTimeSec(durationSec)}
              </span>

              <div className="flex items-center gap-1">
                {[0.75, 1, 1.25, 1.5, 2].map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => setPlaybackRate(spd)}
                    className="min-h-[32px] px-2 rounded-lg text-[11px] font-bold cursor-pointer"
                    style={{
                      backgroundColor: playbackRate === spd ? 'var(--accent-gold)' : 'var(--bg-surface-alt)',
                      color: playbackRate === spd ? '#fff' : 'var(--text-secondary)',
                    }}
                  >
                    {spd}x
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  const t = Math.floor(videoRef.current?.currentTime || 0);
                  if (loopA === null) setLoopA(t);
                  else if (loopB === null && t > loopA) setLoopB(t);
                  else {
                    setLoopA(null);
                    setLoopB(null);
                  }
                }}
                className="min-h-[34px] px-2.5 rounded-xl text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                style={{
                  backgroundColor: loopA !== null ? 'var(--gold-soft)' : 'var(--bg-surface-alt)',
                  color: loopA !== null ? 'var(--accent-gold)' : 'var(--text-secondary)',
                }}
              >
                <Repeat className="w-3.5 h-3.5" />
                <span>
                  {loopA === null
                    ? 'تكرار A-B'
                    : loopB === null
                      ? `نقطة A (${formatTimeSec(loopA)}) → حدد B`
                      : `تكرار ${formatTimeSec(loopA)}–${formatTimeSec(loopB)}`}
                </span>
              </button>

              <button
                type="button"
                onClick={() => void handlePiP()}
                className="min-h-[34px] px-2.5 rounded-xl text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
              >
                <PictureInPicture2 className="w-3.5 h-3.5" />
                <span>صورة مصغرة</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2 w-full justify-between">
              <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                إذا تعذّر العرض داخل المشغل المدمج لأي مقطع، استخدم زر الفتح المباشر في يوتيوب:
              </span>
              <a
                href={`https://www.youtube.com/watch?v=${youtubeId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 bg-red-600 text-white hover:opacity-95"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>المشاهدة على يوتيوب</span>
              </a>
            </div>
          )}
        </div>
      </section>

      {/* Add External Video URL / HLS / YouTube Form */}
      <form
        onSubmit={handleAddVideoUrl}
        className="rounded-3xl p-4 sm:p-5 space-y-3"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="text-xs font-extrabold flex items-center gap-1.5" style={{ color: 'var(--accent-primary)' }}>
          <Plus className="w-4 h-4" />
          <span>إضافة رابط فيديو (يوتيوب · MP4 · WebM · بث HLS .m3u8) لقارئ الفيديو</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input
            type="text"
            dir="ltr"
            required
            value={customUrl}
            onChange={(e) => setCustomUrl(e.target.value)}
            placeholder="https://youtube.com/watch?v=... أو رابط .mp4 / .m3u8"
            className="min-h-[40px] px-3 rounded-xl text-xs outline-none border"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              color: 'var(--text-primary)',
              borderColor: 'var(--border-subtle)',
            }}
          />
          <input
            type="text"
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            placeholder="عنوان المحاضرة أو المقطع..."
            className="min-h-[40px] px-3 rounded-xl text-xs outline-none border"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              color: 'var(--text-primary)',
              borderColor: 'var(--border-subtle)',
            }}
          />
          <div className="flex gap-2">
            <input
              type="text"
              value={customSpeaker}
              onChange={(e) => setCustomSpeaker(e.target.value)}
              placeholder="الشيخ / المصدر..."
              className="flex-1 min-h-[40px] px-3 rounded-xl text-xs outline-none border"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                color: 'var(--text-primary)',
                borderColor: 'var(--border-subtle)',
              }}
            />
            <button
              type="submit"
              className="min-h-[40px] px-4 rounded-xl text-xs font-bold shrink-0 cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)', color: '#fff' }}
            >
              تشغيل وحفظ
            </button>
          </div>
        </div>
      </form>

      {/* Saved Video Playlist & Resume History */}
      <section
        className="rounded-3xl p-4 sm:p-5 space-y-3"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold" style={{ color: 'var(--text-primary)' }}>
            <History className="w-4 h-4 text-[var(--accent-gold)]" />
            <span>قائمة الفيديوهات وسجل المشاهدة ({formatDigits(videos.length)})</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setVideos(DEFAULT_VIDEO_LIBRARY);
              setActiveId(DEFAULT_VIDEO_LIBRARY[0].id);
            }}
            className="text-[11px] font-bold flex items-center gap-1 cursor-pointer"
            style={{ color: 'var(--accent-primary)' }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>استعادة القائمة الافتراضية</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {videos.map((v) => {
            const isActive = activeItem?.id === v.id && !localBlobUrl;
            return (
              <div
                key={v.id}
                className="rounded-2xl p-3 flex flex-col justify-between gap-2 transition"
                style={{
                  backgroundColor: isActive ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                  border: `1.5px solid ${isActive ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setLocalBlobUrl(null);
                    setLocalFileName(null);
                    setActiveId(v.id);
                    setLoopA(null);
                    setLoopB(null);
                  }}
                  className="text-start space-y-1 cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 text-[10px] font-bold" style={{ color: 'var(--accent-gold)' }}>
                    <span>{v.category}</span>
                    {v.lastPositionSec && v.lastPositionSec > 3 && (
                      <span className="inline-flex items-center gap-0.5 text-emerald-600">
                        <Bookmark className="w-3 h-3" />
                        <span>{formatTimeSec(v.lastPositionSec)}</span>
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-extrabold line-clamp-2" style={{ color: 'var(--text-primary)' }}>
                    {v.title}
                  </div>
                  <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                    {v.speaker}
                  </div>
                </button>

                <div className="flex items-center justify-between gap-2 pt-1 border-t border-[var(--border-subtle)]">
                  <button
                    type="button"
                    onClick={() => {
                      setLocalBlobUrl(null);
                      setLocalFileName(null);
                      setActiveId(v.id);
                    }}
                    className="text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>{isActive ? 'قيد التشغيل ✓' : 'تشغيل الآن'}</span>
                  </button>
                  {videos.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setVideos((prev) => prev.filter((x) => x.id !== v.id))}
                      className="text-rose-500 p-1 rounded-lg hover:bg-rose-500/10 cursor-pointer"
                      aria-label="Remove video"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
