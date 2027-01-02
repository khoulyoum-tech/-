import React, { useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Bell,
  HardDrive,
  MapPin,
  Mic,
  MicOff,
  Radio,
  ShieldCheck,
  Square,
  Users,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';

interface DeveloperVoiceBroadcastDeckProps {
  authUser: User | null;
  onPublishAnnouncement?: (title: string, message: string) => Promise<void>;
}

function buildWsUrl(path: string): string {
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${window.location.host}${path}`;
}

function int16ToBase64(pcm: Int16Array): string {
  const bytes = new Uint8Array(pcm.buffer);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return window.btoa(bin);
}

export const DeveloperVoiceBroadcastDeck: React.FC<DeveloperVoiceBroadcastDeckProps> = ({
  authUser,
  onPublishAnnouncement,
}) => {
  const [broadcastTitle, setBroadcastTitle] = useState('كلمة مباشرة من المطور لجميع الزوار والمشتركين');
  const [isLive, setIsLive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [listenerCount, setListenerCount] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [micLevel, setMicLevel] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [notifySubscribers, setNotifySubscribers] = useState(true);

  const wsRef = useRef<WebSocket | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const mutedRef = useRef(false);

  useEffect(() => {
    mutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    const fetchStatus = () => {
      fetch('/api/live-voice/status')
        .then((r) => (r.ok ? r.json() : null))
        .then((d: { listenerCount?: number } | null) => {
          if (typeof d?.listenerCount === 'number') setListenerCount(d.listenerCount);
        })
        .catch(() => {});
    };
    fetchStatus();
    const t = window.setInterval(fetchStatus, 5000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    if (!isLive) {
      setElapsedSec(0);
      return;
    }
    const timer = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [isLive]);

  const stopBroadcast = () => {
    try {
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: 'stop_broadcast' }));
      }
      wsRef.current?.close();
    } catch {
      // ignore
    }
    wsRef.current = null;
    try {
      processorRef.current?.disconnect();
    } catch {
      // ignore
    }
    processorRef.current = null;
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
    setIsLive(false);
    setConnecting(false);
    setIsMuted(false);
    setMicLevel(0);
  };

  useEffect(() => () => stopBroadcast(), []);

  const startBroadcast = async () => {
    setErrorMsg(null);
    if (!authUser) {
      setErrorMsg('يرجى تسجيل الدخول بحساب المطور أولاً لبدء البث المباشر.');
      return;
    }
    setConnecting(true);
    try {
      const idToken = await authUser.getIdToken(true);
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      streamRef.current = stream;

      const ws = new WebSocket(buildWsUrl('/ws/live-voice'));
      wsRef.current = ws;

      await new Promise<void>((resolve, reject) => {
        const timeout = window.setTimeout(() => reject(new Error('انتهت مهلة الاتصال بخادم البث.')), 8000);
        ws.onopen = () => {
          ws.send(
            JSON.stringify({
              type: 'start_broadcast',
              idToken,
              title: broadcastTitle.trim() || 'بث صوتي مباشر من المطور',
              speakerName: authUser.displayName || 'المطور المؤسس',
            })
          );
        };
        ws.onmessage = (ev) => {
          try {
            const msg = JSON.parse(String(ev.data)) as {
              type?: string;
              error?: string;
              listenerCount?: number;
            };
            if (msg.type === 'broadcast_started') {
              window.clearTimeout(timeout);
              if (typeof msg.listenerCount === 'number') setListenerCount(msg.listenerCount);
              resolve();
            } else if (msg.type === 'error') {
              window.clearTimeout(timeout);
              reject(new Error(msg.error || 'تعذر بدء البث المباشر.'));
            } else if (msg.type === 'status' && typeof msg.listenerCount === 'number') {
              setListenerCount(msg.listenerCount);
            }
          } catch {
            // ignore
          }
        };
        ws.onerror = () => {
          window.clearTimeout(timeout);
          reject(new Error('تعذر الاتصال بخادم البث الصوتي.'));
        };
      });

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const processor = ctx.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      const targetRate = 16000;
      const ratio = ctx.sampleRate / targetRate;

      processor.onaudioprocess = (ev) => {
        if (mutedRef.current || ws.readyState !== WebSocket.OPEN) {
          setMicLevel(0);
          return;
        }
        const input = ev.inputBuffer.getChannelData(0);
        const outLen = Math.max(1, Math.floor(input.length / ratio));
        const pcm = new Int16Array(outLen);
        let peak = 0;
        for (let i = 0; i < outLen; i += 1) {
          const sample = input[Math.min(input.length - 1, Math.floor(i * ratio))] || 0;
          const clamped = Math.max(-1, Math.min(1, sample));
          const abs = Math.abs(clamped);
          if (abs > peak) peak = abs;
          pcm[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
        }
        setMicLevel(Math.min(1, peak * 2.4));
        ws.send(
          JSON.stringify({
            type: 'audio_pcm',
            rate: targetRate,
            pcmBase64: int16ToBase64(pcm),
          })
        );
      };

      source.connect(processor);
      processor.connect(ctx.destination);

      setIsLive(true);
      setConnecting(false);

      if (notifySubscribers && onPublishAnnouncement) {
        void onPublishAnnouncement(
          'بث صوتي مباشر الآن من المطور',
          broadcastTitle.trim() || 'انضم الآن للاستماع مباشرة لصوت المطور داخل التطبيق.'
        );
      }
    } catch (err) {
      stopBroadcast();
      setErrorMsg(err instanceof Error ? err.message : 'تعذر تشغيل الميكروفون أو البث المباشر.');
    }
  };

  const mins = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
  const secs = String(elapsedSec % 60).padStart(2, '0');

  return (
    <div
      className="rounded-3xl border p-4 sm:p-5 space-y-4 shadow-[var(--shadow-card)]"
      style={{
        background: isLive
          ? 'linear-gradient(135deg, #4C0519 0%, #0F172A 65%, #064E3B 100%)'
          : 'linear-gradient(135deg, #064E3B 0%, #0F172A 100%)',
        borderColor: isLive ? 'rgba(251, 113, 133, 0.7)' : 'rgba(250, 204, 21, 0.45)',
        color: '#FFFFFF',
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
              isLive ? 'bg-rose-600 animate-pulse' : 'bg-amber-400/20 border border-amber-300/50'
            }`}
          >
            <Radio className={`w-5 h-5 ${isLive ? 'text-white' : 'text-amber-300'}`} />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-extrabold text-amber-200">
              التحدث المباشر لجميع الزوار والمشتركين (لايف صوتي فوري)
            </h3>
            <p className="text-[11px] sm:text-xs text-emerald-100/85">
              عند تفعيل الميكروفون يسمعك جميع من يفتح التطبيق مباشرةً عبر خادم البث الفوري (WebSocket PCM16).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 text-xs font-bold">
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 tabular-nums">
            <Users className="w-3.5 h-3.5 text-emerald-300" />
            <span>{listenerCount} مستمع متصل</span>
          </span>
          {isLive && (
            <span className="rounded-xl bg-rose-600 px-3 py-1.5 tabular-nums">
              مباشر {mins}:{secs}
            </span>
          )}
        </div>
      </div>

      <div className="space-y-2.5">
        <input
          type="text"
          value={broadcastTitle}
          onChange={(e) => setBroadcastTitle(e.target.value)}
          disabled={isLive}
          placeholder="عنوان البث الصوتي المباشر..."
          className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-white/10 border border-white/20 text-xs sm:text-sm text-white placeholder:text-white/60 outline-none"
        />

        <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-100"
            style={{
              width: `${isLive ? Math.max(4, Math.round(micLevel * 100)) : 0}%`,
              backgroundColor: isMuted ? '#F59E0B' : '#10B981',
            }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <label className="inline-flex items-center gap-2 text-xs text-emerald-100/90 cursor-pointer">
            <input
              type="checkbox"
              checked={notifySubscribers}
              onChange={(e) => setNotifySubscribers(e.target.checked)}
              disabled={isLive}
              className="w-4 h-4 accent-amber-400"
            />
            <span>إرسال إشعار فوري في الشريط الإخباري عند بدء البث</span>
          </label>

          <div className="flex flex-wrap items-center gap-2">
            {!isLive ? (
              <button
                type="button"
                disabled={connecting}
                onClick={() => void startBroadcast()}
                className="min-h-[42px] px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <Mic className="w-4 h-4" />
                <span>{connecting ? 'جارٍ الاتصال بالميكروفون...' : 'ابدأ التحدث المباشر للجميع'}</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setIsMuted((v) => !v)}
                  className="min-h-[42px] px-4 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                  style={{
                    backgroundColor: isMuted ? '#F59E0B' : 'rgba(255,255,255,0.16)',
                    color: isMuted ? '#0F172A' : '#FFFFFF',
                  }}
                >
                  {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  <span>{isMuted ? 'إلغاء الكتم' : 'كتم مؤقت'}</span>
                </button>
                <button
                  type="button"
                  onClick={stopBroadcast}
                  className="min-h-[42px] px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Square className="w-4 h-4" />
                  <span>إنهاء البث المباشر</span>
                </button>
              </>
            )}
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-xl bg-rose-500/20 border border-rose-400/50 px-3 py-2 text-xs text-rose-100 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>
    </div>
  );
};

interface PermItem {
  id: 'microphone' | 'geolocation' | 'notifications' | 'storage';
  label: string;
  desc: string;
  state: 'granted' | 'denied' | 'prompt' | 'unknown';
}

export const PermissionsManagerCard: React.FC = () => {
  const [perms, setPerms] = useState<PermItem[]>([
    {
      id: 'microphone',
      label: 'الميكروفون (البث المباشر والتسجيل الصوتي)',
      desc: 'ضروري للتحدث المباشر مع جميع الزوار والمشتركين وغرف الصوت.',
      state: 'unknown',
    },
    {
      id: 'geolocation',
      label: 'الموقع الجغرافي (القبلة ومواقيت الصلاة)',
      desc: 'لحساب اتجاه الكعبة المشرفة وأوقات الصلاة وخريطة النجوم الدقيقة.',
      state: 'unknown',
    },
    {
      id: 'notifications',
      label: 'الإشعارات والتنبيهات الفورية (الأذان والبث)',
      desc: 'لوصول تنبيهات الأذان وبداية البث المباشر والتحديثات.',
      state: 'unknown',
    },
    {
      id: 'storage',
      label: 'مساحة التخزين المحلية الدائمة (Offline)',
      desc: 'لحفظ المصحف والأذكار والإعدادات بدون إنترنت.',
      state: 'unknown',
    },
  ]);

  const checkAll = async () => {
    const next = [...perms];
    for (let i = 0; i < next.length; i += 1) {
      const p = next[i];
      try {
        if (p.id === 'notifications' && typeof Notification !== 'undefined') {
          p.state = Notification.permission === 'default' ? 'prompt' : Notification.permission;
        } else if (p.id === 'storage' && navigator.storage?.persisted) {
          p.state = (await navigator.storage.persisted()) ? 'granted' : 'prompt';
        } else if (navigator.permissions?.query) {
          const res = await navigator.permissions.query({
            name: p.id as PermissionName,
          });
          p.state = res.state;
        }
      } catch {
        p.state = 'unknown';
      }
    }
    setPerms(next);
  };

  useEffect(() => {
    void checkAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const requestPerm = async (id: PermItem['id']) => {
    try {
      if (id === 'microphone' && navigator.mediaDevices?.getUserMedia) {
        const s = await navigator.mediaDevices.getUserMedia({ audio: true });
        s.getTracks().forEach((t) => t.stop());
      } else if (id === 'geolocation' && navigator.geolocation) {
        await new Promise((res) =>
          navigator.geolocation.getCurrentPosition(res, res, { timeout: 6000 })
        );
      } else if (id === 'notifications' && typeof Notification !== 'undefined') {
        await Notification.requestPermission();
      } else if (id === 'storage' && navigator.storage?.persist) {
        await navigator.storage.persist();
      }
    } catch {
      // ignore user rejection
    }
    await checkAll();
  };

  const iconFor = (id: PermItem['id']) => {
    if (id === 'microphone') return <Mic className="w-4 h-4" />;
    if (id === 'geolocation') return <MapPin className="w-4 h-4" />;
    if (id === 'notifications') return <Bell className="w-4 h-4" />;
    return <HardDrive className="w-4 h-4" />;
  };

  return (
    <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3 shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-bold text-sm text-[var(--text-primary)]">
          <ShieldCheck className="w-5 h-5 text-emerald-500" />
          <span>مركز إدارة الصلاحيات والأذونات</span>
        </div>
        <button
          type="button"
          onClick={() => void checkAll()}
          className="min-h-[34px] px-3 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>فحص الحالة</span>
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {perms.map((p) => (
          <div
            key={p.id}
            className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-3 flex items-start justify-between gap-2.5"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-primary)] flex items-center justify-center shrink-0">
                {iconFor(p.id)}
              </span>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[var(--text-primary)]">{p.label}</div>
                <div className="text-[11px] text-[var(--text-muted)] mt-0.5">{p.desc}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void requestPerm(p.id)}
              className="min-h-[32px] px-2.5 rounded-xl text-[11px] font-bold shrink-0 inline-flex items-center gap-1 cursor-pointer"
              style={{
                backgroundColor:
                  p.state === 'granted'
                    ? '#10B981'
                    : p.state === 'denied'
                      ? '#EF4444'
                      : 'var(--accent-primary)',
                color: p.state === 'granted' ? '#052E16' : '#FFFFFF',
              }}
            >
              {p.state === 'granted' ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>مفعل</span>
                </>
              ) : p.state === 'denied' ? (
                <span>مرفوض</span>
              ) : (
                <span>تفعيل</span>
              )}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
