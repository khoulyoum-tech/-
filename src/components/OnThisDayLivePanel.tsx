import React, { useEffect, useState } from 'react';
import { CalendarDays, ExternalLink, Loader2, RefreshCw, Sparkles } from 'lucide-react';
import { formatDigits } from '../data/adhkar';

interface OnThisDayEvent {
  year?: number;
  text: string;
  pages?: Array<{
    title?: string;
    normalizedtitle?: string;
    description?: string;
    content_urls?: { desktop?: { page?: string } };
  }>;
}

interface OnThisDayApiResponse {
  selected?: OnThisDayEvent[];
  events?: OnThisDayEvent[];
  births?: OnThisDayEvent[];
  deaths?: OnThisDayEvent[];
  holidays?: OnThisDayEvent[];
}

export const OnThisDayLivePanel: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState(() => {
    const now = new Date();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    return `${now.getFullYear()}-${mm}-${dd}`;
  });
  const [tab, setTab] = useState<'events' | 'births' | 'deaths' | 'holidays'>('events');
  const [data, setData] = useState<OnThisDayApiResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDay = async (isoDate: string) => {
    const [, mm = '01', dd = '01'] = isoDate.split('-');
    setLoading(true);
    setError(null);
    try {
      const arResp = await fetch(
        `https://api.wikimedia.org/feed/v1/wikipedia/ar/onthisday/all/${mm}/${dd}`
      );
      if (arResp.ok) {
        const json = (await arResp.json()) as OnThisDayApiResponse;
        setData(json);
        return;
      }
      const enResp = await fetch(
        `https://api.wikimedia.org/feed/v1/wikipedia/en/onthisday/all/${mm}/${dd}`
      );
      if (enResp.ok) {
        const json = (await enResp.json()) as OnThisDayApiResponse;
        setData(json);
        return;
      }
      setError('تعذر جلب أحداث هذا اليوم حالياً.');
    } catch {
      setError('تحقق من الاتصال بالإنترنت لجلب أحداث هذا اليوم المباشرة من ويكيبيديا.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchDay(selectedDate);
  }, [selectedDate]);

  const items: OnThisDayEvent[] =
    tab === 'events'
      ? data?.events || data?.selected || []
      : tab === 'births'
        ? data?.births || []
        : tab === 'deaths'
          ? data?.deaths || []
          : data?.holidays || [];

  const [, mmDisp = '01', ddDisp = '01'] = selectedDate.split('-');

  return (
    <section className="rounded-3xl border border-[var(--accent-gold)]/40 bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3.5 shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-9 h-9 rounded-xl bg-[var(--gold-soft)] text-[var(--accent-gold)] flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-extrabold text-[var(--text-primary)]">
              حدث في مثل هذا اليوم ({formatDigits(ddDisp)} / {formatDigits(mmDisp)})
            </h3>
            <p className="text-[11px] text-[var(--text-muted)]">
              تحديث يومي حي مباشر من موسوعة ويكيبيديا — تصفح جميع أيام السنة الـ 365
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] px-2.5 py-1.5 text-xs">
            <CalendarDays className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
              className="bg-transparent text-xs text-[var(--text-primary)] outline-none"
            />
          </label>
          <button
            type="button"
            onClick={() => void fetchDay(selectedDate)}
            disabled={loading}
            aria-label="تحديث"
            className="w-9 h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] flex items-center justify-center cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[var(--accent-primary)]' : ''}`} />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {(
          [
            { id: 'events', label: 'أحداث تاريخية' },
            { id: 'births', label: 'مواليد' },
            { id: 'deaths', label: 'وفيات' },
            { id: 'holidays', label: 'مناسبات وأعياد' },
          ] as const
        ).map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className="min-h-[34px] px-3 rounded-xl text-xs font-bold border cursor-pointer transition"
              style={{
                backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
              }}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="py-8 flex items-center justify-center gap-2 text-xs text-[var(--text-muted)]">
          <Loader2 className="w-4 h-4 animate-spin text-[var(--accent-primary)]" />
          <span>جارٍ جلب أحداث التاريخ الحية لهذا اليوم...</span>
        </div>
      ) : error ? (
        <div className="rounded-2xl bg-[var(--gold-soft)] text-[var(--accent-gold)] p-3 text-xs font-medium">
          {error}
        </div>
      ) : items.length === 0 ? (
        <div className="py-6 text-center text-xs text-[var(--text-muted)]">
          لا توجد سجلات متاحة في هذا التبويب لهذا التاريخ — جرّب تبويباً آخر أو يوماً مختلفاً.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-[420px] overflow-y-auto pe-1">
          {items.slice(0, 24).map((ev, idx) => {
            const pageUrl = ev.pages?.[0]?.content_urls?.desktop?.page;
            return (
              <div
                key={`${tab}-${ev.year || 'x'}-${idx}`}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-3 flex flex-col justify-between gap-2"
              >
                <div className="space-y-1">
                  {ev.year && (
                    <span className="inline-block rounded-lg bg-[var(--accent-soft)] text-[var(--accent-primary)] px-2 py-0.5 text-[11px] font-extrabold tabular-nums">
                      {formatDigits(ev.year)} م
                    </span>
                  )}
                  <p className="text-xs leading-relaxed text-[var(--text-primary)]">{ev.text}</p>
                </div>
                {pageUrl && (
                  <a
                    href={pageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-bold text-[var(--accent-primary)] inline-flex items-center gap-1 hover:underline w-fit"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>اقرأ القصة الكاملة في ويكيبيديا</span>
                  </a>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
