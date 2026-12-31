import React, { useEffect, useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  Globe2,
  KeyRound,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Wind,
} from 'lucide-react';
import { Language } from '../types';

const WORLD_CITIES = [
  { id: 'dz', ar: 'الجزائر', en: 'Algiers', tz: 'Africa/Algiers' },
  { id: 'sa', ar: 'مكة المكرمة', en: 'Makkah', tz: 'Asia/Riyadh' },
  { id: 'eg', ar: 'القاهرة', en: 'Cairo', tz: 'Africa/Cairo' },
  { id: 'ma', ar: 'الرباط', en: 'Rabat', tz: 'Africa/Casablanca' },
  { id: 'tn', ar: 'تونس', en: 'Tunis', tz: 'Africa/Tunis' },
  { id: 'ae', ar: 'دبي', en: 'Dubai', tz: 'Asia/Dubai' },
  { id: 'tr', ar: 'إسطنبول', en: 'Istanbul', tz: 'Europe/Istanbul' },
  { id: 'fr', ar: 'باريس', en: 'Paris', tz: 'Europe/Paris' },
  { id: 'gb', ar: 'لندن', en: 'London', tz: 'Europe/London' },
  { id: 'us', ar: 'نيويورك', en: 'New York', tz: 'America/New_York' },
  { id: 'jp', ar: 'طوكيو', en: 'Tokyo', tz: 'Asia/Tokyo' },
  { id: 'my', ar: 'كوالالمبور', en: 'Kuala Lumpur', tz: 'Asia/Kuala_Lumpur' },
];

export const SmartUtilitiesView: React.FC<{ language: Language }> = ({ language }) => {
  const isAr = language === 'ar';
  const [tab, setTab] = useState<'clocks' | 'pomodoro' | 'breath' | 'password'>('clocks');

  // World clocks tick
  const [now, setNow] = useState<Date>(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Pomodoro timer
  const [pomoMinutes, setPomoMinutes] = useState<number>(25);
  const [pomoLeft, setPomoLeft] = useState<number>(25 * 60);
  const [pomoRunning, setPomoRunning] = useState<boolean>(false);
  useEffect(() => {
    if (!pomoRunning) return;
    const id = window.setInterval(() => {
      setPomoLeft((s) => {
        if (s <= 1) {
          setPomoRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [pomoRunning]);

  // 4-7-8 Breathing guide
  const [breathActive, setBreathActive] = useState<boolean>(false);
  const [breathStep, setBreathStep] = useState<number>(0);
  useEffect(() => {
    if (!breathActive) return;
    const durations = [4000, 7000, 8000];
    const id = window.setTimeout(() => {
      setBreathStep((p) => (p + 1) % 3);
    }, durations[breathStep]);
    return () => window.clearTimeout(id);
  }, [breathActive, breathStep]);

  // Strong password generator
  const [pwLen, setPwLen] = useState<number>(16);
  const [pwSymbols, setPwSymbols] = useState<boolean>(true);
  const [password, setPassword] = useState<string>('');
  const [copiedPw, setCopiedPw] = useState<boolean>(false);

  const generatePassword = (len = pwLen, withSym = pwSymbols) => {
    const chars =
      'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789' +
      (withSym ? '!@#$%^&*()-_=+?' : '');
    const arr = new Uint32Array(len);
    crypto.getRandomValues(arr);
    let out = '';
    for (let i = 0; i < len; i++) {
      out += chars[arr[i] % chars.length];
    }
    setPassword(out);
    setCopiedPw(false);
  };

  useEffect(() => {
    if (!password) generatePassword(16, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const mm = String(Math.floor(pomoLeft / 60)).padStart(2, '0');
  const ss = String(pomoLeft % 60).padStart(2, '0');
  const breathLabels = isAr
    ? ['شهيق هادئ (٤ ثوانٍ)', 'اكتم النفس (٧ ثوانٍ)', 'زفير بطيء (٨ ثوانٍ)']
    : ['Inhale (4s)', 'Hold (7s)', 'Exhale (8s)'];

  return (
    <section className="space-y-5 pb-12">
      <div
        className="rounded-3xl p-5 sm:p-6 text-white shadow-xl flex items-center gap-3.5"
        style={{ background: 'linear-gradient(135deg, #0F172A 0%, #0F766E 65%, #0284C7 100%)' }}
      >
        <span className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
          <Sparkles className="w-6 h-6" />
        </span>
        <div>
          <h2 className="font-arabic-serif text-xl sm:text-2xl font-bold">
            {isAr ? 'حقيبة البرامج والأدوات الذكية' : 'Smart Utility Suite'}
          </h2>
          <p className="text-xs sm:text-sm text-white/85">
            {isAr
              ? 'الساعة العالمية، مؤقت التركيز بومودورو، تمارين التنفس للاسترخاء، ومولّد كلمات المرور الآمنة'
              : 'World clocks, Pomodoro focus timer, 4-7-8 breathing & secure password generator'}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'clocks', ar: 'الساعة العالمية', en: 'World Clocks', icon: Globe2 },
            { id: 'pomodoro', ar: 'مؤقت التركيز', en: 'Focus Timer', icon: Clock },
            { id: 'breath', ar: 'تمرين التنفس', en: 'Breathing', icon: Wind },
            { id: 'password', ar: 'مولّد كلمات المرور', en: 'Password Gen', icon: KeyRound },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className="min-h-[44px] px-4 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 whitespace-nowrap"
              style={{
                backgroundColor: active ? '#0F766E' : 'var(--bg-surface)',
                color: active ? '#FFFFFF' : 'var(--text-primary)',
                border: `1px solid ${active ? '#0F766E' : 'var(--border-subtle)'}`,
              }}
            >
              <Icon className="w-4 h-4" />
              <span>{isAr ? item.ar : item.en}</span>
            </button>
          );
        })}
      </div>

      {tab === 'clocks' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {WORLD_CITIES.map((c) => {
            const timeStr = new Intl.DateTimeFormat('en-GB', {
              timeZone: c.tz,
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
              hour12: false,
            }).format(now);
            const dateStr = new Intl.DateTimeFormat(isAr ? 'ar-DZ' : 'en-GB', {
              timeZone: c.tz,
              weekday: 'short',
              day: 'numeric',
              month: 'short',
            }).format(now);
            return (
              <div
                key={c.id}
                className="rounded-2xl p-4 space-y-1 shadow-xs"
                style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
              >
                <div className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                  {isAr ? c.ar : c.en}
                </div>
                <div dir="ltr" className="font-mono text-2xl font-extrabold" style={{ color: '#0F766E' }}>
                  {timeStr}
                </div>
                <div className="text-[11px] opacity-70" style={{ color: 'var(--text-secondary)' }}>
                  {dateStr}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'pomodoro' && (
        <div className="rounded-3xl p-6 text-center space-y-5 max-w-md mx-auto shadow-md" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
          <div className="flex justify-center gap-2">
            {[15, 25, 45, 60].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setPomoRunning(false);
                  setPomoMinutes(m);
                  setPomoLeft(m * 60);
                }}
                className="min-h-[38px] px-3 rounded-xl text-xs font-bold"
                style={{
                  backgroundColor: pomoMinutes === m ? '#0F766E' : 'var(--bg-surface-alt)',
                  color: pomoMinutes === m ? '#FFFFFF' : 'var(--text-primary)',
                }}
              >
                {m} {isAr ? 'د' : 'm'}
              </button>
            ))}
          </div>
          <div dir="ltr" className="font-mono text-6xl font-black tracking-tight" style={{ color: '#0F766E' }}>
            {mm}:{ss}
          </div>
          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={() => setPomoRunning((v) => !v)}
              className="min-h-[48px] px-6 rounded-2xl text-sm font-bold text-white flex items-center gap-2"
              style={{ backgroundColor: '#0F766E' }}
            >
              {pomoRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{pomoRunning ? (isAr ? 'إيقاف مؤقت' : 'Pause') : isAr ? 'ابدأ الجلسة' : 'Start'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPomoRunning(false);
                setPomoLeft(pomoMinutes * 60);
              }}
              className="min-h-[48px] px-4 rounded-2xl text-sm font-bold flex items-center gap-1.5"
              style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {tab === 'breath' && (
        <div className="rounded-3xl p-8 text-center space-y-5 max-w-md mx-auto shadow-md" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
          <div
            className="w-44 h-44 mx-auto rounded-full flex items-center justify-center text-white font-bold text-sm px-4 shadow-xl transition-transform duration-[4000ms] ease-in-out"
            style={{
              background: 'radial-gradient(circle, #14B8A6 0%, #0F766E 70%, #064E3B 100%)',
              transform: breathActive ? (breathStep === 2 ? 'scale(0.88)' : 'scale(1.16)') : 'scale(1)',
            }}
          >
            {breathActive ? breathLabels[breathStep] : isAr ? 'تنفّس باطمئنان' : 'Breathe Calmly'}
          </div>
          <button
            type="button"
            onClick={() => {
              setBreathStep(0);
              setBreathActive((v) => !v);
            }}
            className="min-h-[48px] px-6 rounded-2xl text-sm font-bold text-white"
            style={{ backgroundColor: breathActive ? '#DC2626' : '#0F766E' }}
          >
            {breathActive ? (isAr ? 'إيقاف التمرين' : 'Stop') : isAr ? 'ابدأ تمرين ٤-٧-٨' : 'Start 4-7-8'}
          </button>
        </div>
      )}

      {tab === 'password' && (
        <div className="rounded-3xl p-5 space-y-4 max-w-xl mx-auto shadow-md" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
          <div
            dir="ltr"
            className="p-4 rounded-2xl font-mono text-lg font-extrabold text-center break-all"
            style={{ backgroundColor: '#0F172A', color: '#38BDF8' }}
          >
            {password}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
            <label className="flex items-center gap-2">
              <span>{isAr ? `الطول: ${pwLen}` : `Length: ${pwLen}`}</span>
              <input
                type="range"
                min={8}
                max={32}
                value={pwLen}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  setPwLen(next);
                  generatePassword(next, pwSymbols);
                }}
              />
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={pwSymbols}
                onChange={(e) => {
                  setPwSymbols(e.target.checked);
                  generatePassword(pwLen, e.target.checked);
                }}
              />
              <span>{isAr ? 'رموز خاصة (!@#$)' : 'Symbols'}</span>
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => generatePassword()}
              className="min-h-[46px] rounded-2xl text-sm font-bold text-white flex items-center justify-center gap-2"
              style={{ backgroundColor: '#0F766E' }}
            >
              <RefreshCw className="w-4 h-4" />
              <span>{isAr ? 'توليد جديدة' : 'Generate'}</span>
            </button>
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(password);
                  setCopiedPw(true);
                  setTimeout(() => setCopiedPw(false), 1500);
                } catch {
                  // ignore
                }
              }}
              className="min-h-[46px] rounded-2xl text-sm font-bold flex items-center justify-center gap-2"
              style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
            >
              {copiedPw ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              <span>{copiedPw ? (isAr ? 'تم النسخ' : 'Copied') : isAr ? 'نسخ' : 'Copy'}</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
