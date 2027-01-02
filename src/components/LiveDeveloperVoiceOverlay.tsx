import React, { useEffect, useRef, useState } from 'react';
import { Radio, Volume2, VolumeX, Users, X } from 'lucide-react';

interface LiveVoiceStatus {
  isLive: boolean;
  title: string;
  speakerName: string;
  startedAt: number | null;
  listenerCount: number;
}

function buildWsUrl(path: string): string {
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${window.location.host}${path}`;
}

function base64ToInt16(b64: string): Int16Array {
  const bin = window.atob(b64);
  const len = bin.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new Int16Array(bytes.buffer);
}

export const LiveDeveloperVoiceOverlay: React.FC = () => {
  const [status, setStatus] = useState<LiveVoiceStatus>({
    isLive: false,
    title: '',
    speakerName: 'المطور',
    startedAt: null,
    listenerCount: 0,
  });
  const [listening, setListening] = useState(true);
  const [needsGesture, setNeedsGesture] = useState(false);
  const [dismissedAt, setDismissedAt] = useState<number | null>(null);
  const [audioLevel, setAudioLevel] = useState(0);

  const wsRef = useRef<WebSocket | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const nextPlayTimeRef = useRef<number>(0);
  const listeningRef = useRef(true);
  const reconnectTimerRef = useRef<number | null>(null);
  const aliveRef = useRef(true);
  const levelDecayRef = useRef<number | null>(null);

  useEffect(() => {
    listeningRef.current = listening;
  }, [listening]);

  const ensureAudioContext = () => {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume().then(
        () => setNeedsGesture(false),
        () => setNeedsGesture(true)
      );
    }
    return audioCtxRef.current;
  };

  const playPcmChunk = (b64: string, sampleRate: number) => {
    if (!listeningRef.current) return;
    try {
      const ctx = ensureAudioContext();
      if (!ctx) return;
      if (ctx.state === 'suspended') {
        setNeedsGesture(true);
        return;
      }
      setNeedsGesture(false);

      const int16 = base64ToInt16(b64);
      if (int16.length === 0) return;
      const safeRate = Math.max(8000, Math.min(48000, Number(sampleRate) || 16000));
      const buffer = ctx.createBuffer(1, int16.length, safeRate);
      const channelData = buffer.getChannelData(0);
      let peak = 0;
      for (let i = 0; i < int16.length; i += 1) {
        const sample = int16[i] / 32768;
        channelData[i] = sample;
        const abs = Math.abs(sample);
        if (abs > peak) peak = abs;
      }
      setAudioLevel(Math.min(1, peak * 2.2));
      if (levelDecayRef.current) window.clearTimeout(levelDecayRef.current);
      levelDecayRef.current = window.setTimeout(() => setAudioLevel(0), 260);

      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.connect(ctx.destination);
      const now = ctx.currentTime;
      if (nextPlayTimeRef.current < now || nextPlayTimeRef.current > now + 1.2) {
        nextPlayTimeRef.current = now + 0.08;
      }
      src.start(nextPlayTimeRef.current);
      nextPlayTimeRef.current += buffer.duration;
    } catch {
      // ignore decoding edge cases
    }
  };

  useEffect(() => {
    aliveRef.current = true;
    let backoffMs = 1500;

    const connect = () => {
      if (!aliveRef.current) return;
      try {
        const ws = new WebSocket(buildWsUrl('/ws/live-voice'));
        wsRef.current = ws;

        ws.onopen = () => {
          backoffMs = 1500;
          ws.send(JSON.stringify({ type: 'join_listener' }));
        };

        ws.onmessage = (ev) => {
          try {
            const msg = JSON.parse(String(ev.data)) as {
              type?: string;
              isLive?: boolean;
              title?: string;
              speakerName?: string;
              startedAt?: number | null;
              listenerCount?: number;
              pcmBase64?: string;
              rate?: number;
            };
            if (msg.type === 'status') {
              setStatus({
                isLive: Boolean(msg.isLive),
                title: msg.title || 'بث صوتي مباشر من المطور',
                speakerName: msg.speakerName || 'المطور',
                startedAt: msg.startedAt ?? null,
                listenerCount: Number(msg.listenerCount) || 0,
              });
              if (!msg.isLive) {
                setDismissedAt(null);
                setAudioLevel(0);
              }
            } else if (msg.type === 'audio_pcm' && msg.pcmBase64) {
              playPcmChunk(msg.pcmBase64, msg.rate || 16000);
            }
          } catch {
            // ignore malformed frame
          }
        };

        ws.onclose = () => {
          wsRef.current = null;
          if (!aliveRef.current) return;
          reconnectTimerRef.current = window.setTimeout(() => {
            backoffMs = Math.min(12000, backoffMs * 1.5);
            connect();
          }, backoffMs);
        };

        ws.onerror = () => {
          try {
            ws.close();
          } catch {
            // ignore
          }
        };
      } catch {
        // retry silently
      }
    };

    connect();
    const pingTimer = window.setInterval(() => {
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: 'ping' }));
      }
    }, 25000);

    return () => {
      aliveRef.current = false;
      window.clearInterval(pingTimer);
      if (reconnectTimerRef.current) window.clearTimeout(reconnectTimerRef.current);
      if (levelDecayRef.current) window.clearTimeout(levelDecayRef.current);
      try {
        wsRef.current?.close();
      } catch {
        // ignore
      }
      wsRef.current = null;
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  if (!status.isLive) return null;
  if (dismissedAt && status.startedAt && dismissedAt === status.startedAt) return null;

  return (
    <div
      dir="rtl"
      className="mx-auto w-full max-w-4xl px-3 pt-2"
      role="region"
      aria-label="البث الصوتي المباشر من المطور"
    >
      <div
        className="rounded-2xl border p-3 sm:p-3.5 shadow-lg flex flex-wrap items-center justify-between gap-3"
        style={{
          background: 'linear-gradient(135deg, #064E3B 0%, #0F172A 65%, #1E293B 100%)',
          borderColor: 'rgba(250, 204, 21, 0.55)',
          color: '#FFFFFF',
        }}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-600 shadow-md">
            <Radio className="w-4 h-4 text-white animate-pulse" />
            <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-amber-300 ring-2 ring-slate-900 animate-ping" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold text-amber-300">
              <span>بث صوتي مباشر الآن · {status.speakerName}</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-emerald-100 tabular-nums">
                <Users className="w-3 h-3" />
                {status.listenerCount}
              </span>
            </div>
            <div className="text-xs sm:text-sm font-bold truncate text-white">{status.title}</div>
            <div className="mt-1.5 h-1.5 w-full max-w-[180px] rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-400 transition-all duration-100"
                style={{ width: `${Math.max(8, Math.round(audioLevel * 100))}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              const next = !listening;
              setListening(next);
              if (next) ensureAudioContext();
            }}
            className="min-h-[36px] px-3.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition"
            style={{
              backgroundColor: listening && !needsGesture ? '#10B981' : '#F59E0B',
              color: '#052E16',
            }}
          >
            {listening && !needsGesture ? (
              <>
                <Volume2 className="w-4 h-4" />
                <span>يستمع الآن</span>
              </>
            ) : needsGesture ? (
              <>
                <Volume2 className="w-4 h-4" />
                <span>انقر لسماع الصوت</span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4" />
                <span>تشغيل الصوت</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => setDismissedAt(status.startedAt || Date.now())}
            aria-label="إخفاء لافتة البث"
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
