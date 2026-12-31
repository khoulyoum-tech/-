import React, { useMemo } from 'react';
import { Calendar, Sparkles } from 'lucide-react';
import { formatDigits } from '../data/adhkar';

interface IslamicEvent2027 {
  id: string;
  titleAr: string;
  hijriDateAr: string;
  isoDate: string; // Approximate astronomical Gregorian date for 2027 (1448–1449 AH)
  badge: string;
  accent: string;
}

const ISLAMIC_EVENTS_2027: IslamicEvent2027[] = [
  {
    id: 'ramadan-2027',
    titleAr: 'شهر رمضان المبارك 2027',
    hijriDateAr: '1 رمضان 1448 هـ',
    isoDate: '2027-02-08',
    badge: 'موسم القرآن',
    accent: '#059669',
  },
  {
    id: 'eid-fitr-2027',
    titleAr: 'عيد الفطر المبارك 2027',
    hijriDateAr: '1 شوال 1448 هـ',
    isoDate: '2027-03-10',
    badge: 'فرحة العيد',
    accent: '#D97706',
  },
  {
    id: 'arafah-2027',
    titleAr: 'يوم عرفة 2027',
    hijriDateAr: '9 ذو الحجة 1448 هـ',
    isoDate: '2027-05-16',
    badge: 'خير يوم طلعت فيه الشمس',
    accent: '#0284C7',
  },
  {
    id: 'eid-adha-2027',
    titleAr: 'عيد الأضحى المبارك 2027',
    hijriDateAr: '10 ذو الحجة 1448 هـ',
    isoDate: '2027-05-17',
    badge: 'العيد الكبير',
    accent: '#B45309',
  },
  {
    id: 'hijri-newyear-1449',
    titleAr: 'رأس السنة الهجرية 1449 هـ',
    hijriDateAr: '1 محرم 1449 هـ',
    isoDate: '2027-06-06',
    badge: 'هجرة نبوية',
    accent: '#0F766E',
  },
  {
    id: 'ashura-2027',
    titleAr: 'يوم عاشوراء 2027',
    hijriDateAr: '10 محرم 1449 هـ',
    isoDate: '2027-06-15',
    badge: 'صيام مستحب',
    accent: '#6366F1',
  },
  {
    id: 'mawlid-2027',
    titleAr: 'المولد النبوي الشريف 2027',
    hijriDateAr: '12 ربيع الأول 1449 هـ',
    isoDate: '2027-08-15',
    badge: 'ذكرى عاطرة',
    accent: '#0D9488',
  },
];

export const IslamicEvents2027Card: React.FC = () => {
  const eventsWithCountdown = useMemo(() => {
    const now = Date.now();
    return ISLAMIC_EVENTS_2027.map((ev) => {
      const targetMs = new Date(`${ev.isoDate}T00:00:00`).getTime();
      const diffMs = targetMs - now;
      const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
      return { ...ev, daysLeft };
    }).sort((a, b) => {
      if (a.daysLeft >= 0 && b.daysLeft < 0) return -1;
      if (a.daysLeft < 0 && b.daysLeft >= 0) return 1;
      return a.daysLeft - b.daysLeft;
    });
  }, []);

  const nextEvent = eventsWithCountdown.find((e) => e.daysLeft >= 0) || eventsWithCountdown[0];

  return (
    <section className="glass-2027 rounded-3xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div
            className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
          >
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-black text-[var(--text-primary)]">
              التقويم والمناسبات الإسلامية 2027
            </h3>
            <p className="text-[11px] text-[var(--text-secondary)]">
              العد التنازلي الفلكي التقريبي لأبرز المواسم الإيمانية لعامي 1448–1449 هـ
            </p>
          </div>
        </div>
        {nextEvent && nextEvent.daysLeft >= 0 && (
          <div
            className="px-3 py-1.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              القادم: {nextEvent.titleAr.replace(' 2027', '')} · بعد {formatDigits(nextEvent.daysLeft)} يوماً
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {eventsWithCountdown.map((ev) => {
          const isUpcoming = ev.daysLeft >= 0;
          const isNext = nextEvent?.id === ev.id && isUpcoming;
          return (
            <div
              key={ev.id}
              className="rounded-2xl p-3 border transition"
              style={{
                backgroundColor: isNext ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                borderColor: isNext ? 'var(--accent-primary)' : 'var(--border-subtle)',
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-[var(--text-primary)] truncate">
                    {ev.titleAr}
                  </div>
                  <div className="text-[10px] font-bold text-[var(--text-muted)] mt-0.5">
                    {ev.hijriDateAr} · {ev.isoDate}
                  </div>
                </div>
                <span
                  className="px-2 py-0.5 rounded-lg text-[10px] font-black text-white shrink-0 tabular-nums"
                  style={{ backgroundColor: isUpcoming ? ev.accent : '#64748B' }}
                >
                  {ev.daysLeft === 0
                    ? 'اليوم'
                    : isUpcoming
                      ? `${formatDigits(ev.daysLeft)} يوم`
                      : 'مضت'}
                </span>
              </div>
              <div className="mt-1.5 text-[10px] font-semibold" style={{ color: ev.accent }}>
                {ev.badge}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
