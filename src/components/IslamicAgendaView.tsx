import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Bell,
  BellRing,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Download,
  Palette,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { IslamicOccasionItem, Language } from '../types';
import { ISLAMIC_AGENDA_EVENTS } from '../data/kidsAgendaCharity';
import { formatDigits } from '../data/adhkar';
import { formatTebessaDates } from '../i18n/translations';
import { HijriConverterView } from './HijriConverterView';
import { OnThisDayLivePanel } from './OnThisDayLivePanel';

interface IslamicAgendaViewProps {
  language: Language;
}

type AgendaViewMode = 'list' | 'month' | 'week';
type AgendaThemeId = 'teal' | 'gold' | 'night' | 'parchment';

interface CustomAgendaEvent {
  id: string;
  title: string;
  dateStr: string; // YYYY-MM-DD
  notes: string;
  alarmEnabled: boolean;
}

const CUSTOM_EVENTS_STORAGE_KEY = 'maalem_custom_agenda_events_v1';

const AGENDA_THEMES: Record<AgendaThemeId, { labelAr: string; bg: string; border: string; accent: string }> = {
  teal: { labelAr: 'زمردي', bg: 'var(--bg-surface)', border: 'var(--border-subtle)', accent: '#0f766e' },
  gold: { labelAr: 'ذهبي أندلسي', bg: 'rgba(251, 191, 36, 0.08)', border: 'rgba(217, 119, 6, 0.35)', accent: '#b45309' },
  night: { labelAr: 'ليلي عميق', bg: '#0f172a', border: 'rgba(56, 189, 248, 0.3)', accent: '#38bdf8' },
  parchment: { labelAr: 'رقعة كلاسيكية', bg: '#fdf8ec', border: 'rgba(180, 132, 36, 0.3)', accent: '#92400e' },
};

function estimateDaysUntilHijri(
  currentMonth: number,
  currentDay: number,
  targetMonth: number,
  targetDay: number
): number {
  const currentTotal = (currentMonth - 1) * 29.5 + currentDay;
  const targetTotal = (targetMonth - 1) * 29.5 + targetDay;
  let diff = targetTotal - currentTotal;
  if (diff < 0) diff += 354;
  return Math.round(diff);
}

function getHijriPartsForDate(date: Date): { day: number; month: number; monthName: string } {
  try {
    const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'numeric',
    }).formatToParts(date);
    const day = Number(parts.find((p) => p.type === 'day')?.value || date.getDate());
    const month = Number(parts.find((p) => p.type === 'month')?.value || 1);
    const monthName = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
      month: 'short',
    }).format(date);
    return { day, month, monthName };
  } catch {
    return { day: date.getDate(), month: date.getMonth() + 1, monthName: '' };
  }
}

export const IslamicAgendaView: React.FC<IslamicAgendaViewProps> = ({ language }) => {
  const [filterCat, setFilterCat] = useState<'all' | 'eid' | 'fasting' | 'season'>('all');
  const [viewMode, setViewMode] = useState<AgendaViewMode>('list');
  const [agendaTheme, setAgendaTheme] = useState<AgendaThemeId>('teal');
  const [showConverter, setShowConverter] = useState(false);
  const [monthCursor, setMonthCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDateStr, setNewDateStr] = useState(() => new Date().toISOString().slice(0, 10));
  const [newNotes, setNewNotes] = useState('');
  const [newAlarm, setNewAlarm] = useState(true);

  const [customEvents, setCustomEvents] = useState<CustomAgendaEvent[]>(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_EVENTS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CustomAgendaEvent[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_EVENTS_STORAGE_KEY, JSON.stringify(customEvents));
    } catch {
      // ignore
    }
  }, [customEvents]);

  const [savedOccasionIds, setSavedOccasionIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('maalem_saved_occasions');
      return raw ? (JSON.parse(raw) as string[]) : ['occ-ramadan', 'occ-eid-fitr', 'occ-eid-adha'];
    } catch {
      return [];
    }
  });

  const tebessa = useMemo(() => formatTebessaDates(language), [language]);
  const [mStr, dStr] = tebessa.hijriMonthDayKey.split('-');
  const currentHijriMonth = Number(mStr) || 1;
  const currentHijriDay = Number(dStr) || 1;

  const toggleSaveOccasion = (id: string) => {
    setSavedOccasionIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem('maalem_saved_occasions', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleAddCustomEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setCustomEvents((prev) => [
      {
        id: `cev-${Date.now()}`,
        title: newTitle.trim(),
        dateStr: newDateStr,
        notes: newNotes.trim(),
        alarmEnabled: newAlarm,
      },
      ...prev,
    ]);
    setNewTitle('');
    setNewNotes('');
    setCustomModalOpen(false);
  };

  const handleExportJson = () => {
    const payload = { occasions: ISLAMIC_AGENDA_EVENTS, customEvents, savedOccasionIds };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `islamic-agenda-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportIcs = () => {
    const nowStamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Maalem//Islamic Agenda//AR',
    ];
    for (const ev of customEvents) {
      const ymd = ev.dateStr.replace(/-/g, '');
      lines.push(
        'BEGIN:VEVENT',
        `UID:${ev.id}@maalem.app`,
        `DTSTAMP:${nowStamp}`,
        `DTSTART;VALUE=DATE:${ymd}`,
        `SUMMARY:${ev.title}`,
        `DESCRIPTION:${ev.notes || ev.title}`,
        'END:VEVENT'
      );
    }
    const todayYmd = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    for (const ev of ISLAMIC_AGENDA_EVENTS.filter((e) => savedOccasionIds.includes(e.id))) {
      const target = new Date(Date.now() + estimateDaysUntilHijri(currentHijriMonth, currentHijriDay, ev.hijriMonth, ev.hijriDay) * 86400000);
      const ymd = target.toISOString().slice(0, 10).replace(/-/g, '') || todayYmd;
      lines.push(
        'BEGIN:VEVENT',
        `UID:${ev.id}@maalem.app`,
        `DTSTAMP:${nowStamp}`,
        `DTSTART;VALUE=DATE:${ymd}`,
        `SUMMARY:${ev.title[language]} (${ev.hijriDateLabel[language]})`,
        `DESCRIPTION:${ev.virtue[language]}`,
        'END:VEVENT'
      );
    }
    lines.push('END:VCALENDAR');
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'islamic-agenda.ics';
    a.click();
    URL.revokeObjectURL(url);
  };

  const enrichedEvents = useMemo(() => {
    return ISLAMIC_AGENDA_EVENTS.map((ev) => ({
      ...ev,
      daysRemaining: estimateDaysUntilHijri(
        currentHijriMonth,
        currentHijriDay,
        ev.hijriMonth,
        ev.hijriDay
      ),
    }))
      .filter((ev) => filterCat === 'all' || ev.category === filterCat)
      .sort((a, b) => a.daysRemaining - b.daysRemaining);
  }, [currentHijriMonth, currentHijriDay, filterCat]);

  const nearestEvent = enrichedEvents[0];

  const monthCells = useMemo(() => {
    const year = monthCursor.getFullYear();
    const month = monthCursor.getMonth();
    const firstDayIdx = new Date(year, month, 1).getDay();
    const daysCount = new Date(year, month + 1, 0).getDate();
    const cells: Array<Date | null> = [];
    for (let i = 0; i < firstDayIdx; i++) cells.push(null);
    for (let d = 1; d <= daysCount; d++) cells.push(new Date(year, month, d));
    return cells;
  }, [monthCursor]);

  const weekDates = useMemo(() => {
    const base = new Date();
    const start = new Date(base);
    start.setDate(base.getDate() - base.getDay());
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, []);

  const tLocal = {
    ar: {
      heading: 'أجندا المناسبات الدينية والأعياد الإسلامية',
      subheading: 'تقويم سنوي متجدد حسب التاريخ الهجري والميلادي مع جدول شهري وأسبوعي ومواعيدك الخاصة',
      todayHijri: 'اليوم في تبسة',
      nextNearest: 'أقرب مناسبة قادمة',
      daysLeft: 'بعد نحو {n} يوماً',
      todayOccasion: 'اليوم المبارك!',
      filterAll: 'جميع المناسبات',
      filterEid: 'الأعياد',
      filterFasting: 'مواسم الصيام',
      filterSeason: 'المواسم والأشهر الحرم',
      sunnahTitle: 'السنن والأعمال المستحبة',
      remindMe: 'تفعيل المتابعة',
      reminding: 'مُتابَعة',
    },
    fr: {
      heading: 'Agenda des Fêtes et Occasions Islamiques',
      subheading: 'Calendrier hégirien et grégorien mensuel/hebdomadaire avec vos événements personnalisés',
      todayHijri: 'Aujourd’hui à Tébessa',
      nextNearest: 'Prochaine occasion',
      daysLeft: 'Dans ~{n} jours',
      todayOccasion: 'Aujourd’hui !',
      filterAll: 'Toutes',
      filterEid: 'Les deux Aïds',
      filterFasting: 'Jeûnes recommandés',
      filterSeason: 'Saisons sacrées',
      sunnahTitle: 'Pratiques Sunnah recommandées',
      remindMe: 'Suivre',
      reminding: 'Suivi actif',
    },
    en: {
      heading: 'Islamic Occasions & Eids Agenda',
      subheading: 'Dual Hijri & Gregorian monthly/weekly calendar with custom reminders and ICS export',
      todayHijri: 'Today in Tebessa',
      nextNearest: 'Nearest Upcoming Occasion',
      daysLeft: 'In ~{n} days',
      todayOccasion: 'Today!',
      filterAll: 'All Occasions',
      filterEid: 'Eids',
      filterFasting: 'Fasting Days',
      filterSeason: 'Sacred Seasons',
      sunnahTitle: 'Recommended Sunnah Deeds',
      remindMe: 'Bookmark',
      reminding: 'Bookmarked',
    },
  }[language];

  const themeCfg = AGENDA_THEMES[agendaTheme];

  return (
    <section className="space-y-6">
      <div
        className="rounded-3xl p-6 sm:p-8 space-y-5 transition-colors"
        style={{
          backgroundColor: themeCfg.bg,
          border: `1px solid ${themeCfg.border}`,
          color: agendaTheme === 'night' ? '#f8fafc' : agendaTheme === 'parchment' ? '#2b2112' : 'var(--text-primary)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
            >
              <CalendarDays className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold">{tLocal.heading}</h2>
              <p className="text-xs sm:text-sm mt-1 opacity-80">{tLocal.subheading}</p>
            </div>
          </div>

          <div
            className="p-4 rounded-2xl text-xs sm:text-sm space-y-1 shrink-0"
            style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
          >
            <div style={{ color: 'var(--text-muted)' }}>{tLocal.todayHijri}</div>
            <div className="font-bold" style={{ color: 'var(--accent-primary)' }}>
              {tebessa.hijri}
            </div>
          </div>
        </div>

        {nearestEvent && (
          <div
            className="p-4 sm:p-5 rounded-2xl flex flex-wrap items-center justify-between gap-3"
            style={{
              backgroundColor: 'var(--accent-soft)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div>
              <div className="text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
                {tLocal.nextNearest} · {nearestEvent.hijriDateLabel[language]}
              </div>
              <div className="text-base sm:text-lg font-bold mt-0.5" style={{ color: 'var(--text-primary)' }}>
                {nearestEvent.title[language]}
              </div>
            </div>
            <div className="text-sm sm:text-base font-bold tabular-nums" style={{ color: 'var(--accent-gold)' }}>
              {nearestEvent.daysRemaining === 0
                ? tLocal.todayOccasion
                : tLocal.daysLeft.replace('{n}', formatDigits(nearestEvent.daysRemaining))}
            </div>
          </div>
        )}

        {/* View Mode + Actions + Themes */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'list', label: language === 'fr' ? 'Liste' : language === 'en' ? 'Occasions' : 'قائمة المناسبات' },
                { id: 'month', label: language === 'fr' ? 'Calendrier Mensuel' : language === 'en' ? 'Monthly Grid' : 'التقويم الشهري' },
                { id: 'week', label: language === 'fr' ? 'Hebdomadaire' : language === 'en' ? 'Weekly' : 'الأسبوعي' },
              ] as const
            ).map((vm) => (
              <button
                key={vm.id}
                type="button"
                onClick={() => setViewMode(vm.id)}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition"
                style={{
                  backgroundColor: viewMode === vm.id ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                  color: viewMode === vm.id ? 'var(--accent-contrast)' : 'var(--text-primary)',
                }}
              >
                {vm.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCustomModalOpen(true)}
              className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer bg-emerald-600 text-white"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{language === 'fr' ? 'Ajouter événement' : 'موعد خاص + تنبيه'}</span>
            </button>

            <button
              type="button"
              onClick={handleExportIcs}
              className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
            >
              <Download className="w-3.5 h-3.5" />
              <span>.ICS</span>
            </button>

            <button
              type="button"
              onClick={handleExportJson}
              className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
            >
              <Download className="w-3.5 h-3.5" />
              <span>.JSON</span>
            </button>

            <button
              type="button"
              onClick={() => setShowConverter((v) => !v)}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: showConverter ? 'var(--accent-gold)' : 'var(--gold-soft)',
                color: showConverter ? '#fff' : 'var(--accent-gold)',
              }}
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'محوّل التاريخ' : 'Converter'}</span>
            </button>
          </div>
        </div>

        {/* Category Filters & Agenda Themes */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: tLocal.filterAll },
                { id: 'eid', label: tLocal.filterEid },
                { id: 'fasting', label: tLocal.filterFasting },
                { id: 'season', label: tLocal.filterSeason },
              ] as const
            ).map((tab) => {
              const active = filterCat === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterCat(tab.id)}
                  className="min-h-[36px] px-3.5 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                    color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 opacity-70" />
            {(Object.keys(AGENDA_THEMES) as AgendaThemeId[]).map((tid) => (
              <button
                key={tid}
                type="button"
                onClick={() => setAgendaTheme(tid)}
                className="px-2.5 py-1 rounded-lg text-[10px] font-bold border cursor-pointer"
                style={{
                  backgroundColor: agendaTheme === tid ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                  color: agendaTheme === tid ? 'var(--accent-contrast)' : 'var(--text-primary)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                {AGENDA_THEMES[tid].labelAr}
              </button>
            ))}
          </div>
        </div>
      </div>

      {showConverter && <HijriConverterView language={language} />}

      {/* Custom Events Strip */}
      {customEvents.length > 0 && (
        <div
          className="rounded-3xl p-4 sm:p-5 space-y-3"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
            {language === 'fr' ? 'Mes événements personnalisés' : `مواعيدي وتنبيهاتي الخاصة (${formatDigits(customEvents.length)})`}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {customEvents.map((ev) => (
              <div
                key={ev.id}
                className="rounded-2xl p-3 border flex items-start justify-between gap-2"
                style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold flex items-center gap-1.5" style={{ color: 'var(--accent-primary)' }}>
                    {ev.alarmEnabled && <BellRing className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
                    <span className="truncate">{ev.title}</span>
                  </div>
                  <div className="text-[11px] opacity-75 mt-0.5 tabular-nums">{ev.dateStr}</div>
                  {ev.notes && <p className="text-[11px] opacity-80 mt-1 line-clamp-2">{ev.notes}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => setCustomEvents((prev) => prev.filter((x) => x.id !== ev.id))}
                  className="p-1.5 rounded-lg hover:bg-rose-500/15 text-rose-500 cursor-pointer shrink-0"
                  aria-label="Delete event"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Monthly Dual Hijri+Gregorian Calendar View */}
      {viewMode === 'month' && (
        <div
          className="rounded-3xl p-5 sm:p-6 space-y-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setMonthCursor((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))}
              className="p-2 rounded-xl border cursor-pointer"
              style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <h3 className="text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
              {monthCursor.toLocaleDateString(language === 'fr' ? 'fr-FR' : 'ar-DZ', {
                month: 'long',
                year: 'numeric',
              })}
            </h3>
            <button
              type="button"
              onClick={() => setMonthCursor((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))}
              className="p-2 rounded-xl border cursor-pointer"
              style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold opacity-70">
            {['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'].map((d) => (
              <div key={d} className="py-1">{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {monthCells.map((cell, idx) => {
              if (!cell) return <div key={`empty-${idx}`} className="min-h-[68px]" />;
              const hijri = getHijriPartsForDate(cell);
              const iso = cell.toISOString().slice(0, 10);
              const isToday = iso === new Date().toISOString().slice(0, 10);
              const islamicHit = ISLAMIC_AGENDA_EVENTS.find(
                (ev) => ev.hijriMonth === hijri.month && ev.hijriDay === hijri.day
              );
              const customHit = customEvents.filter((c) => c.dateStr === iso);
              return (
                <div
                  key={iso}
                  className="min-h-[72px] rounded-xl p-1.5 border flex flex-col justify-between text-right transition"
                  style={{
                    backgroundColor: isToday
                      ? 'var(--accent-soft)'
                      : islamicHit
                        ? 'var(--gold-soft)'
                        : 'var(--bg-surface-alt)',
                    borderColor: isToday ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  }}
                >
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span>{formatDigits(cell.getDate())}</span>
                    <span className="text-[10px]" style={{ color: 'var(--accent-gold)' }}>
                      {formatDigits(hijri.day)} {hijri.monthName}
                    </span>
                  </div>
                  {islamicHit && (
                    <div className="text-[9px] font-bold text-amber-700 dark:text-amber-300 truncate">
                      {islamicHit.title[language]}
                    </div>
                  )}
                  {customHit.length > 0 && (
                    <div className="text-[9px] font-bold text-emerald-700 dark:text-emerald-300 truncate">
                      ● {customHit[0].title}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Weekly Dual Agenda View */}
      {viewMode === 'week' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
          {weekDates.map((d) => {
            const hijri = getHijriPartsForDate(d);
            const iso = d.toISOString().slice(0, 10);
            const isToday = iso === new Date().toISOString().slice(0, 10);
            const dayCustoms = customEvents.filter((c) => c.dateStr === iso);
            const islamicHit = ISLAMIC_AGENDA_EVENTS.find(
              (ev) => ev.hijriMonth === hijri.month && ev.hijriDay === hijri.day
            );
            return (
              <div
                key={iso}
                className="rounded-2xl p-3.5 border space-y-2"
                style={{
                  backgroundColor: isToday ? 'var(--accent-soft)' : 'var(--bg-surface)',
                  borderColor: isToday ? 'var(--accent-primary)' : 'var(--border-subtle)',
                }}
              >
                <div className="text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
                  {d.toLocaleDateString(language === 'fr' ? 'fr-FR' : 'ar-DZ', { weekday: 'long' })}
                </div>
                <div className="text-sm font-extrabold tabular-nums">
                  {d.toLocaleDateString(language === 'fr' ? 'fr-FR' : 'ar-DZ', { day: 'numeric', month: 'short' })}
                </div>
                <div className="text-xs font-bold" style={{ color: 'var(--accent-gold)' }}>
                  {formatDigits(hijri.day)} {hijri.monthName}
                </div>
                {islamicHit && (
                  <div className="p-1.5 rounded-lg bg-amber-500/15 text-[11px] font-bold text-amber-700 dark:text-amber-300">
                    {islamicHit.title[language]}
                  </div>
                )}
                {dayCustoms.map((c) => (
                  <div key={c.id} className="p-1.5 rounded-lg bg-emerald-500/15 text-[11px] font-bold">
                    {c.title}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}

      {/* Occasions List View */}
      {viewMode === 'list' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
          {enrichedEvents.map((ev: IslamicOccasionItem & { daysRemaining: number }) => {
            const saved = savedOccasionIds.includes(ev.id);
            return (
              <article
                key={ev.id}
                className="rounded-3xl p-6 flex flex-col justify-between gap-4"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: `1px solid ${saved ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold" style={{ color: 'var(--accent-gold)' }}>
                      {ev.hijriDateLabel[language]}
                    </span>
                    <span className="tabular-nums font-medium" style={{ color: 'var(--text-muted)' }}>
                      {ev.daysRemaining === 0
                        ? tLocal.todayOccasion
                        : tLocal.daysLeft.replace('{n}', formatDigits(ev.daysRemaining))}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                    {ev.title[language]}
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {ev.virtue[language]}
                  </p>

                  <div className="pt-2 space-y-1">
                    <div className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                      {tLocal.sunnahTitle}
                    </div>
                    <ul className="space-y-1 text-xs sm:text-sm list-disc list-inside" style={{ color: 'var(--text-primary)' }}>
                      {ev.sunnahActions[language].map((act, idx) => (
                        <li key={idx}>{act}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-3 flex justify-end" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                  <button
                    type="button"
                    onClick={() => toggleSaveOccasion(ev.id)}
                    className="min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                    style={{
                      backgroundColor: saved ? 'var(--gold-soft)' : 'var(--bg-surface-alt)',
                      color: saved ? 'var(--accent-gold)' : 'var(--text-secondary)',
                    }}
                  >
                    {saved ? <BellRing className="w-3.5 h-3.5" /> : <Bell className="w-3.5 h-3.5" />}
                    <span>{saved ? tLocal.reminding : tLocal.remindMe}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Custom Event Modal */}
      {customModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs">
          <form
            onSubmit={handleAddCustomEvent}
            className="w-full max-w-md rounded-3xl p-5 sm:p-6 space-y-4 border shadow-2xl"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--accent-gold)' }}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                {language === 'fr' ? 'Nouvel événement' : 'إضافة موعد ومناسبة خاصة'}
              </h3>
              <button
                type="button"
                onClick={() => setCustomModalOpen(false)}
                className="p-1.5 rounded-xl bg-[var(--bg-surface-alt)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold mb-1">عنوان الموعد:</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="مثال: صيام الإثنين أو درس علمي..."
                  className="w-full min-h-[40px] px-3 rounded-xl border outline-none bg-transparent"
                  style={{ borderColor: 'var(--border-subtle)' }}
                />
              </div>
              <div>
                <label className="block font-bold mb-1">التاريخ الميلادي:</label>
                <input
                  type="date"
                  required
                  value={newDateStr}
                  onChange={(e) => setNewDateStr(e.target.value)}
                  className="w-full min-h-[40px] px-3 rounded-xl border outline-none bg-transparent"
                  style={{ borderColor: 'var(--border-subtle)' }}
                />
              </div>
              <div>
                <label className="block font-bold mb-1">ملاحظات:</label>
                <textarea
                  rows={2}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="w-full p-2.5 rounded-xl border outline-none bg-transparent"
                  style={{ borderColor: 'var(--border-subtle)' }}
                />
              </div>
              <label className="flex items-center gap-2 font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={newAlarm}
                  onChange={(e) => setNewAlarm(e.target.checked)}
                  className="w-4 h-4 accent-emerald-600"
                />
                <span>تفعيل جرس التذكير للموعد</span>
              </label>
            </div>

            <button
              type="submit"
              className="w-full min-h-[44px] rounded-2xl text-sm font-bold bg-emerald-600 text-white cursor-pointer"
            >
              حفظ في الأجندا
            </button>
          </form>
        </div>
      )}

      <OnThisDayLivePanel />
    </section>
  );
};
