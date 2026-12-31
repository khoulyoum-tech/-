import { PrayerNameKey } from '../types';

const PRAYER_NAMES_AR: Record<Exclude<PrayerNameKey, 'Sunrise'>, string> = {
  Fajr: 'صلاة الفجر',
  Dhuhr: 'صلاة الظهر',
  Asr: 'صلاة العصر',
  Maghrib: 'صلاة المغرب',
  Isha: 'صلاة العشاء',
};

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatIcsLocalDateTime(date: Date, hhmm: string): string {
  const [hRaw, mRaw] = hhmm.split(':');
  const h = Math.max(0, Math.min(23, Number(hRaw) || 0));
  const m = Math.max(0, Math.min(59, Number(mRaw) || 0));
  return `${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}T${pad2(h)}${pad2(m)}00`;
}

function formatIcsUtcStamp(date: Date): string {
  return `${date.getUTCFullYear()}${pad2(date.getUTCMonth() + 1)}${pad2(date.getUTCDate())}T${pad2(date.getUTCHours())}${pad2(date.getUTCMinutes())}${pad2(date.getUTCSeconds())}Z`;
}

export interface PrayerCalendarExportOptions {
  timings: Record<PrayerNameKey, string>;
  cityLabel?: string;
  days?: number;
  preAlertMinutes?: number;
  enabledPrayers?: Partial<Record<Exclude<PrayerNameKey, 'Sunrise'>, boolean>>;
}

/**
 * Exports a genuine RFC-5545 .ics calendar file containing daily prayer events
 * with native OS VALARM triggers. Once imported into Google Calendar, Samsung Calendar,
 * or Apple Calendar, the phone rings at every prayer time even when the app & browser
 * are completely force-closed, offline, or after a device restart.
 */
export function downloadPrayerTimesAlarmCalendar(opts: PrayerCalendarExportOptions): number {
  const days = Math.max(1, Math.min(60, opts.days ?? 30));
  const preMin = Math.max(0, Math.min(30, opts.preAlertMinutes ?? 0));
  const cityLabel = (opts.cityLabel || 'الجزائر').replace(/[\r\n,;]/g, ' ');
  const nowStamp = formatIcsUtcStamp(new Date());
  const prayerKeys: Exclude<PrayerNameKey, 'Sunrise'>[] = [
    'Fajr',
    'Dhuhr',
    'Asr',
    'Maghrib',
    'Isha',
  ];

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//AdhkarAlMuslim//PrayerAlarms//AR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:أذان ومواقيت الصلاة — ${cityLabel}`,
    'X-WR-TIMEZONE:Africa/Algiers',
  ];

  let eventCount = 0;
  const startDay = new Date();
  startDay.setHours(0, 0, 0, 0);

  for (let d = 0; d < days; d += 1) {
    const dayDate = new Date(startDay);
    dayDate.setDate(startDay.getDate() + d);

    for (const p of prayerKeys) {
      if (opts.enabledPrayers && opts.enabledPrayers[p] === false) continue;
      const tStr = opts.timings[p];
      if (!tStr || !/^\d{1,2}:\d{2}/.test(tStr)) continue;

      const cleanHHMM = tStr.slice(0, 5);
      const dtStart = formatIcsLocalDateTime(dayDate, cleanHHMM);
      const endDate = new Date(dayDate);
      const [h, m] = cleanHHMM.split(':').map((x) => Number(x) || 0);
      endDate.setHours(h, m + 15, 0, 0);
      const dtEnd = `${endDate.getFullYear()}${pad2(endDate.getMonth() + 1)}${pad2(endDate.getDate())}T${pad2(endDate.getHours())}${pad2(endDate.getMinutes())}00`;
      const pName = PRAYER_NAMES_AR[p];

      lines.push('BEGIN:VEVENT');
      lines.push(`UID:maalem-adhan-${p}-${dayDate.getFullYear()}${pad2(dayDate.getMonth() + 1)}${pad2(dayDate.getDate())}@adhkar`);
      lines.push(`DTSTAMP:${nowStamp}`);
      lines.push(`DTSTART:${dtStart}`);
      lines.push(`DTEND:${dtEnd}`);
      lines.push(`SUMMARY:حان وقت ${pName} (${cleanHHMM})`);
      lines.push(`DESCRIPTION:تذكير تلقائي بأذان ${pName} في ${cityLabel}. يعمل منبّه التقويم حتى بعد إغلاق التطبيق وبدون إنترنت.`);
      lines.push('CATEGORIES:PRAYER,ADHAN');
      lines.push('STATUS:CONFIRMED');

      // Main exact-time alarm
      lines.push('BEGIN:VALARM');
      lines.push('ACTION:DISPLAY');
      lines.push(`DESCRIPTION:حان الآن موعد ${pName}`);
      lines.push('TRIGGER:PT0S');
      lines.push('END:VALARM');

      // Optional pre-Adhan warning alarm
      if (preMin > 0) {
        lines.push('BEGIN:VALARM');
        lines.push('ACTION:DISPLAY');
        lines.push(`DESCRIPTION:اقترب موعد ${pName} بعد ${preMin} دقائق`);
        lines.push(`TRIGGER:-PT${preMin}M`);
        lines.push('END:VALARM');
      }

      lines.push('END:VEVENT');
      eventCount += 1;
    }
  }

  lines.push('END:VCALENDAR');

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `adhan-alarms-${days}d.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);

  return eventCount;
}
