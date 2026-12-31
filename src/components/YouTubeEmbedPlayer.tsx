import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Film,
  Loader2,
  Moon,
  RefreshCw,
  SkipForward,
  Youtube,
} from 'lucide-react';
import { bindLockScreenMediaSession } from '../utils/mediaSessionAndMixers';

export interface YouTubeEmbedPlayerProps {
  videoId?: string;
  embedUrl?: string;
  mp4Url?: string;
  fallbackMp4Url?: string;
  audioUrl?: string;
  title: string;
  searchFallbackQuery?: string;
  preferLive?: boolean;
  autoplay?: boolean;
  muted?: boolean;
  aspectClassName?: string;
  className?: string;
  showBar?: boolean;
  onEnableSleepAudio?: () => void;
}

type EmbedMode = 'direct' | 'resolved' | 'nocookie' | 'mp4';

interface ResolveCacheEntry {
  candidates: string[];
  playlistId?: string | null;
}

const CLIENT_YT_RESOLVE_CACHE = new Map<string, ResolveCacheEntry>();

function isDeprecatedSearchEmbed(url?: string): boolean {
  if (!url) return false;
  return url.includes('listType=search') || url.startsWith('yt-resolve://');
}

function extractQueryFromResolveUrl(url?: string): string | null {
  if (!url) return null;
  if (url.startsWith('yt-resolve://')) {
    try {
      return decodeURIComponent(url.slice('yt-resolve://'.length)).trim();
    } catch {
      return url.slice('yt-resolve://'.length).trim();
    }
  }
  if (url.includes('listType=search')) {
    try {
      const parsed = new URL(url);
      const listParam = parsed.searchParams.get('list');
      return listParam ? listParam.trim() : null;
    } catch {
      return null;
    }
  }
  return null;
}

export const YouTubeEmbedPlayer: React.FC<YouTubeEmbedPlayerProps> = ({
  videoId,
  embedUrl,
  mp4Url,
  fallbackMp4Url,
  audioUrl,
  title,
  searchFallbackQuery,
  preferLive = false,
  autoplay = false,
  muted = false,
  aspectClassName = 'aspect-video',
  className = '',
  showBar = true,
  onEnableSleepAudio,
}) => {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [sleepAudioActive, setSleepAudioActive] = useState(false);
  const [mp4Index, setMp4Index] = useState(0);
  const [resolvedCandidates, setResolvedCandidates] = useState<string[]>([]);
  const [resolvedPlaylistId, setResolvedPlaylistId] = useState<string | null>(null);
  const [candidateIdx, setCandidateIdx] = useState(0);
  const [resolving, setResolving] = useState(false);

  const sanitizedDirectEmbed = useMemo(() => {
    if (!embedUrl || !embedUrl.trim() || isDeprecatedSearchEmbed(embedUrl)) return undefined;
    return embedUrl.trim();
  }, [embedUrl]);

  const effectiveSearchQuery = useMemo(() => {
    const fromUrl = extractQueryFromResolveUrl(embedUrl);
    return (fromUrl || searchFallbackQuery || title || 'تلاوة القرآن الكريم').trim();
  }, [embedUrl, searchFallbackQuery, title]);

  const hasDirectYouTubeTarget = Boolean((videoId && videoId.trim()) || sanitizedDirectEmbed);
  const initialMode: EmbedMode = mp4Url && !hasDirectYouTubeTarget
    ? 'mp4'
    : hasDirectYouTubeTarget
      ? 'direct'
      : 'resolved';

  const [embedMode, setEmbedMode] = useState<EmbedMode>(initialMode);

  const mp4Candidates = useMemo(
    () => [mp4Url, fallbackMp4Url].filter((u): u is string => Boolean(u && u.trim())),
    [mp4Url, fallbackMp4Url]
  );

  // Reset mode whenever selected episode/channel changes
  useEffect(() => {
    setMp4Index(0);
    setCandidateIdx(0);
    setResolvedCandidates([]);
    setResolvedPlaylistId(null);

    if ((videoId && videoId.trim()) || sanitizedDirectEmbed) {
      setEmbedMode('direct');
    } else if (mp4Url) {
      setEmbedMode('mp4');
    } else {
      setEmbedMode('resolved');
    }
  }, [videoId, sanitizedDirectEmbed, mp4Url, effectiveSearchQuery]);

  // Resolve real playable YouTube video IDs via server resolver whenever needed (never uses deprecated listType=search)
  useEffect(() => {
    if (embedMode !== 'resolved') return;
    const cacheKey = `${preferLive ? 'live:' : 'vod:'}${effectiveSearchQuery}`;
    const cached = CLIENT_YT_RESOLVE_CACHE.get(cacheKey);
    if (cached && cached.candidates.length > 0) {
      setResolvedCandidates(cached.candidates);
      setResolvedPlaylistId(cached.playlistId || null);
      setCandidateIdx(0);
      return;
    }

    let cancelled = false;
    setResolving(true);
    const params = new URLSearchParams({ q: effectiveSearchQuery, v: '3' });
    if (preferLive) params.set('live', '1');

    fetch(`/api/media/youtube-resolve?${params.toString()}`)
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (
          data: {
            candidates?: string[];
            videoId?: string | null;
            playlistId?: string | null;
          } | null
        ) => {
          if (cancelled) return;
          const list = Array.isArray(data?.candidates)
            ? data.candidates.filter((id) => typeof id === 'string' && /^[A-Za-z0-9_-]{11}$/.test(id))
            : [];
          if (data?.videoId && /^[A-Za-z0-9_-]{11}$/.test(data.videoId) && !list.includes(data.videoId)) {
            list.unshift(data.videoId);
          }
          if (list.length > 0) {
            CLIENT_YT_RESOLVE_CACHE.set(cacheKey, {
              candidates: list,
              playlistId: data?.playlistId || null,
            });
            setResolvedCandidates(list);
            setResolvedPlaylistId(data?.playlistId || null);
            setCandidateIdx(0);
          } else if (mp4Candidates.length > 0) {
            setEmbedMode('mp4');
          }
        }
      )
      .catch(() => {
        if (!cancelled && mp4Candidates.length > 0) {
          setEmbedMode('mp4');
        }
      })
      .finally(() => {
        if (!cancelled) setResolving(false);
      });

    return () => {
      cancelled = true;
    };
  }, [embedMode, effectiveSearchQuery, preferLive, mp4Candidates.length]);

  // Bind MediaSession & wake lock when sleep mode / MP4 plays
  useEffect(() => {
    if (!sleepAudioActive) return;
    bindLockScreenMediaSession(
      {
        title,
        artist: 'أذكار المسلم · تشغيل في وضع السكون',
        album: 'المكتبة المرئية والصوتية',
      },
      {
        onPlay: () => {
          void videoRef.current?.play().catch(() => undefined);
          void audioRef.current?.play().catch(() => undefined);
        },
        onPause: () => {
          videoRef.current?.pause();
          audioRef.current?.pause();
        },
      },
      'playing'
    );
  }, [sleepAudioActive, title]);

  const sendYouTubeHandshake = () => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    try {
      win.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), '*');
      win.postMessage(
        JSON.stringify({ event: 'command', func: 'addEventListener', args: ['onError'] }),
        '*'
      );
    } catch {
      // ignore cross-origin restrictions
    }
  };

  // Automatically recover when an individual YouTube ID fails or blocks embedding (codes 2/5/100/101/150/153)
  useEffect(() => {
    if (embedMode === 'mp4') return;
    const onMessage = (ev: MessageEvent) => {
      if (!ev.origin || !ev.origin.includes('youtube')) return;
      if (iframeRef.current && ev.source !== iframeRef.current.contentWindow) return;
      try {
        const data = typeof ev.data === 'string' ? JSON.parse(ev.data) : ev.data;
        const errCode =
          data?.event === 'onError'
            ? Number(data.info)
            : data?.info?.playerState === -1 && typeof data?.info?.errorCode === 'number'
              ? Number(data.info.errorCode)
              : null;
        if (errCode !== null && [2, 5, 100, 101, 150, 153].includes(errCode)) {
          if (embedMode === 'direct') {
            setEmbedMode('resolved');
          } else if (embedMode === 'resolved') {
            if (candidateIdx + 1 < resolvedCandidates.length) {
              setCandidateIdx((i) => i + 1);
            } else {
              setEmbedMode(mp4Candidates.length > 0 ? 'mp4' : 'nocookie');
            }
          } else if (embedMode === 'nocookie') {
            setEmbedMode('resolved');
          }
        }
      } catch {
        // ignore non-JSON YouTube messages
      }
    };
    window.addEventListener('message', onMessage);
    const t1 = window.setTimeout(sendYouTubeHandshake, 500);
    const t2 = window.setTimeout(sendYouTubeHandshake, 1300);
    return () => {
      window.removeEventListener('message', onMessage);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [embedMode, candidateIdx, resolvedCandidates.length, mp4Candidates.length]);

  const activeResolvedVideoId = resolvedCandidates[candidateIdx] || '';

  const resolvedSrc = useMemo(() => {
    const originParam =
      typeof window !== 'undefined' && window.location.origin.startsWith('https://')
        ? `&origin=${encodeURIComponent(window.location.origin)}`
        : '';
    const commonParams = `rel=0&playsinline=1&fs=1&modestbranding=1&enablejsapi=1${
      autoplay ? '&autoplay=1' : ''
    }${muted ? '&mute=1' : ''}${originParam}`;

    if (embedMode === 'resolved') {
      if (activeResolvedVideoId) {
        return `https://www.youtube.com/embed/${activeResolvedVideoId}?${commonParams}`;
      }
      if (resolvedPlaylistId) {
        return `https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(resolvedPlaylistId)}&${commonParams}`;
      }
      return '';
    }

    if (sanitizedDirectEmbed) {
      const sep = sanitizedDirectEmbed.includes('?') ? '&' : '?';
      let base = sanitizedDirectEmbed;
      if (embedMode === 'nocookie') {
        base = base.replace('https://www.youtube.com/', 'https://www.youtube-nocookie.com/');
      }
      if (base.includes('playsinline=')) {
        return base;
      }
      return `${base}${sep}playsinline=1&fs=1&rel=0&enablejsapi=1${muted ? '&mute=1' : ''}${originParam}`;
    }

    if (videoId && videoId.trim()) {
      const host =
        embedMode === 'nocookie' ? 'https://www.youtube-nocookie.com' : 'https://www.youtube.com';
      return `${host}/embed/${videoId.trim()}?${commonParams}`;
    }

    return '';
  }, [
    videoId,
    sanitizedDirectEmbed,
    embedMode,
    autoplay,
    muted,
    activeResolvedVideoId,
    resolvedPlaylistId,
  ]);

  const externalWatchUrl = useMemo(() => {
    if (embedMode === 'resolved' && activeResolvedVideoId) {
      return `https://www.youtube.com/watch?v=${activeResolvedVideoId}`;
    }
    if (videoId && videoId.trim()) return `https://www.youtube.com/watch?v=${videoId.trim()}`;
    if (sanitizedDirectEmbed) {
      const chMatch = sanitizedDirectEmbed.match(/channel=([A-Za-z0-9_-]+)/);
      if (chMatch) return `https://www.youtube.com/channel/${chMatch[1]}/live`;
      return sanitizedDirectEmbed;
    }
    return `https://www.youtube.com/results?search_query=${encodeURIComponent(effectiveSearchQuery)}`;
  }, [embedMode, activeResolvedVideoId, videoId, sanitizedDirectEmbed, effectiveSearchQuery]);

  const toggleSleepAudio = () => {
    const next = !sleepAudioActive;
    setSleepAudioActive(next);
    if (next) {
      onEnableSleepAudio?.();
      if (audioUrl && audioRef.current) {
        void audioRef.current.play().catch(() => undefined);
      }
      if (mp4Candidates.length > 0 && videoRef.current) {
        setEmbedMode('mp4');
        void videoRef.current.play().catch(() => undefined);
      }
      bindLockScreenMediaSession(
        {
          title,
          artist: 'تشغيل الخلفية والسكون',
          album: 'أذكار المسلم',
        },
        {
          onPlay: () => {
            void videoRef.current?.play().catch(() => undefined);
            void audioRef.current?.play().catch(() => undefined);
          },
          onPause: () => {
            videoRef.current?.pause();
            audioRef.current?.pause();
          },
        },
        'playing'
      );
    } else {
      audioRef.current?.pause();
    }
  };

  const handleNextCandidate = () => {
    if (embedMode !== 'resolved') {
      setEmbedMode('resolved');
      return;
    }
    if (resolvedCandidates.length > 1) {
      setCandidateIdx((i) => (i + 1) % resolvedCandidates.length);
    } else {
      setEmbedMode(hasDirectYouTubeTarget ? 'nocookie' : 'resolved');
    }
  };

  const cycleFallbackMode = () => {
    const order: EmbedMode[] = hasDirectYouTubeTarget
      ? ['direct', 'resolved', 'nocookie']
      : ['resolved'];
    if (mp4Candidates.length > 0) order.push('mp4');
    setEmbedMode((prev) => {
      const idx = order.indexOf(prev);
      return order[(idx + 1) % order.length];
    });
  };

  const activeMp4Url = mp4Candidates[mp4Index] || '';

  return (
    <div className={`w-full max-w-full overflow-hidden rounded-2xl bg-black ${className}`}>
      {/* Pure YouTube-native player stage with zero floating display/rotate/fullscreen popups */}
      <div className={`${aspectClassName} w-full relative bg-black overflow-hidden flex items-center justify-center`}>
        {embedMode === 'mp4' && activeMp4Url ? (
          <video
            ref={videoRef}
            key={`mp4-${activeMp4Url}`}
            src={activeMp4Url}
            controls
            playsInline
            autoPlay={autoplay}
            muted={muted}
            preload="metadata"
            onError={() => {
              if (mp4Index + 1 < mp4Candidates.length) {
                setMp4Index((i) => i + 1);
              } else {
                setEmbedMode('resolved');
              }
            }}
            className="w-full h-full bg-black object-contain"
          />
        ) : resolvedSrc ? (
          <iframe
            ref={iframeRef}
            key={`${resolvedSrc}`}
            src={resolvedSrc}
            title={title}
            onLoad={sendYouTubeHandshake}
            referrerPolicy="strict-origin-when-cross-origin"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
            allowFullScreen
            className="w-full h-full border-0"
          />
        ) : (
          <div className="flex flex-col items-center justify-center gap-2.5 p-6 text-center text-white/90">
            {resolving ? (
              <>
                <Loader2 className="w-7 h-7 animate-spin text-amber-300" />
                <p className="text-xs font-bold">جاري جلب رابط يوتيوب المباشر الصالح للتشغيل...</p>
              </>
            ) : (
              <>
                <Youtube className="w-8 h-8 text-rose-400" />
                <p className="text-xs text-slate-300">تعذر تحميل الفيديو تلقائياً — جرب التحديث أو الفتح في يوتيوب</p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      CLIENT_YT_RESOLVE_CACHE.delete(`${preferLive ? 'live:' : 'vod:'}${effectiveSearchQuery}`);
                      setEmbedMode('resolved');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer"
                  >
                    إعادة جلب الفيديو
                  </button>
                  <a
                    href={externalWatchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold"
                  >
                    فتح في يوتيوب
                  </a>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Slim, completely external source switcher & sleep-audio footer (never overlays the video) */}
      {showBar && (
        <div className="bg-slate-950/95 border-t border-white/10 px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-200">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={cycleFallbackMode}
              title="تبديل مصدر العرض"
              className="min-h-[30px] px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-amber-200 font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              <span>
                {embedMode === 'mp4'
                  ? 'خادم MP4 المباشر'
                  : embedMode === 'resolved'
                    ? 'بث يوتيوب التلقائي'
                    : embedMode === 'nocookie'
                      ? 'مشغل يوتيوب بديل'
                      : 'يوتيوب المباشر'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleNextCandidate}
              className="min-h-[30px] px-2.5 py-1 rounded-lg bg-sky-600/25 hover:bg-sky-600/40 text-sky-200 font-bold inline-flex items-center gap-1 cursor-pointer"
              title="التبديل إلى نتيجة أو خادم يوتيوب بديل"
            >
              <SkipForward className="w-3 h-3" />
              <span>
                {embedMode === 'resolved' && resolvedCandidates.length > 1
                  ? `رابط بديل (${candidateIdx + 1}/${resolvedCandidates.length})`
                  : 'رابط يوتيوب بديل'}
              </span>
            </button>

            {mp4Candidates.length > 0 && embedMode !== 'mp4' && (
              <button
                type="button"
                onClick={() => setEmbedMode('mp4')}
                className="min-h-[30px] px-2.5 py-1 rounded-lg bg-emerald-600/25 hover:bg-emerald-600/40 text-emerald-300 font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Film className="w-3 h-3" />
                <span>نسخة MP4 كاملة</span>
              </button>
            )}

            {(audioUrl || mp4Candidates.length > 0 || onEnableSleepAudio) && (
              <button
                type="button"
                onClick={toggleSleepAudio}
                className={`min-h-[30px] px-2.5 py-1 rounded-lg font-bold inline-flex items-center gap-1 cursor-pointer ${
                  sleepAudioActive ? 'bg-emerald-500 text-slate-950' : 'bg-white/10 hover:bg-white/20 text-amber-200'
                }`}
              >
                <Moon className="w-3 h-3" />
                <span>{sleepAudioActive ? 'وضع السكون مفعل' : 'استماع في وضع السكون'}</span>
              </button>
            )}
          </div>

          <a
            href={externalWatchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[30px] px-2.5 py-1 rounded-lg bg-rose-600/85 hover:bg-rose-500 text-white font-bold inline-flex items-center gap-1 shrink-0"
          >
            <Youtube className="w-3.5 h-3.5" />
            <span>فتح في يوتيوب</span>
          </a>
        </div>
      )}

      {sleepAudioActive && (audioUrl || activeMp4Url) && (
        <div className="px-3 py-2 bg-slate-950 text-amber-200 text-xs flex flex-wrap items-center justify-between gap-2 border-t border-white/10">
          <span className="font-bold">وضع الاستماع في الخلفية والسكون نشط</span>
          {audioUrl && (
            <audio ref={audioRef} controls autoPlay src={audioUrl} className="h-8 max-w-[260px]" />
          )}
        </div>
      )}
    </div>
  );
};
