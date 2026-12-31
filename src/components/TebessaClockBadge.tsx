import React, { useEffect, useState } from 'react';
import { Clock, MapPin } from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';

interface TebessaClockBadgeProps {
  language: Language;
  variant?: 'inline' | 'panel';
}

export function getTebessaTimeString(): { time: string; period: 'AM' | 'PM'; tzLabel: string } {
  const now = new Date();
  try {
    const formatted = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Algiers',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(now);
    const hourNum = Number(formatted.split(':')[0] || '0');
    return {
      time: formatDigits(formatted),
      period: hourNum < 12 ? 'AM' : 'PM',
      tzLabel: 'CET · UTC+1',
    };
  } catch {
    return {
      time: formatDigits(now.toTimeString().slice(0, 8)),
      period: now.getHours() < 12 ? 'AM' : 'PM',
      tzLabel: 'UTC+1',
    };
  }
}

export const TebessaClockBadge: React.FC<TebessaClockBadgeProps> = ({
  language,
  variant = 'inline',
}) => {
  const [clock, setClock] = useState(getTebessaTimeString);

  useEffect(() => {
    const id = window.setInterval(() => {
      setClock(getTebessaTimeString());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const labels: Record<Language, { title: string; city: string }> = {
    ar: { title: 'الساعة الموافقة لتوقيت تبسة', city: 'تبسة · الجزائر' },
    fr: { title: 'Heure exacte de Tébessa', city: 'Tébessa · Algérie' },
    en: { title: 'Live Tebessa Local Time', city: 'Tebessa · Algeria' },
  };

  if (variant === 'inline') {
    return (
      <div
        className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl"
        style={{
          backgroundColor: 'var(--bg-surface-alt)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <Clock className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-gold)' }} />
        <div className="flex items-center gap-2 text-xs sm:text-sm">
          <span className="font-medium" style={{ color: 'var(--text-secondary)' }}>
            {labels[language].city}
          </span>
          <span aria-hidden="true" style={{ color: 'var(--text-muted)' }}>·</span>
          <span
            dir="ltr"
            className="font-mono font-bold text-sm sm:text-base tabular-nums tracking-wider"
            style={{ color: 'var(--accent-primary)' }}
          >
            {clock.time}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className="rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4"
      style={{
        backgroundColor: 'var(--bg-surface)',
        border: '1px solid var(--border-subtle)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      <div className="flex items-center gap-3">
        <div
          className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
        >
          <Clock className="w-5 h-5" />
        </div>
        <div>
          <div className="text-xs font-semibold" style={{ color: 'var(--accent-gold)' }}>
            {labels[language].title}
          </div>
          <div className="flex items-center gap-1.5 text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
            <MapPin className="w-3.5 h-3.5" />
            <span>{labels[language].city}</span>
            <span aria-hidden="true">·</span>
            <span dir="ltr">{clock.tzLabel}</span>
          </div>
        </div>
      </div>

      <div
        dir="ltr"
        className="text-2xl sm:text-3xl font-mono font-bold tabular-nums tracking-wider"
        style={{ color: 'var(--text-primary)' }}
      >
        {clock.time}
      </div>
    </div>
  );
};
