import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import { Language } from '../types';
import { ADHKAR_DATA, formatDigits } from '../data/adhkar';
import { UI_TEXT } from '../i18n/translations';

interface AdhkarWeeklyChartProps {
  language: Language;
  progressMap: Record<string, number>;
  todayKey: string;
}

interface DayProgressPoint {
  dateKey: string;
  shortLabel: string;
  fullLabel: string;
  morningPct: number;
  eveningPct: number;
  morningDone: number;
  morningTotal: number;
  eveningDone: number;
  eveningTotal: number;
}

function formatDateKeyOffset(daysAgo: number): {
  key: string;
  date: Date;
} {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return { key: `${y}-${m}-${day}`, date: d };
}

export const AdhkarWeeklyChart: React.FC<AdhkarWeeklyChartProps> = ({
  language,
  progressMap,
  todayKey,
}) => {
  const t = UI_TEXT[language];

  const morningItems = useMemo(
    () => ADHKAR_DATA.filter((item) => item.category === 'morning'),
    []
  );
  const eveningItems = useMemo(
    () => ADHKAR_DATA.filter((item) => item.category === 'evening'),
    []
  );

  const chartData: DayProgressPoint[] = useMemo(() => {
    const locale =
      language === 'ar'
        ? 'ar-DZ-u-nu-latn'
        : language === 'fr'
          ? 'fr-FR'
          : 'en-GB';

    const points: DayProgressPoint[] = [];

    for (let daysAgo = 6; daysAgo >= 0; daysAgo--) {
      const { key, date } = formatDateKeyOffset(daysAgo);
      let dayMap: Record<string, number> = {};

      if (key === todayKey) {
        dayMap = progressMap;
      } else {
        try {
          const raw = localStorage.getItem(`maalem_adhkar_progress_${key}`);
          dayMap = raw ? (JSON.parse(raw) as Record<string, number>) : {};
        } catch {
          dayMap = {};
        }
      }

      const morningDone = morningItems.filter(
        (item) => (dayMap[item.id] || 0) >= item.count
      ).length;
      const eveningDone = eveningItems.filter(
        (item) => (dayMap[item.id] || 0) >= item.count
      ).length;

      const morningPct =
        morningItems.length > 0
          ? Math.round((morningDone / morningItems.length) * 100)
          : 0;
      const eveningPct =
        eveningItems.length > 0
          ? Math.round((eveningDone / eveningItems.length) * 100)
          : 0;

      const weekdayShort = new Intl.DateTimeFormat(locale, {
        timeZone: 'Africa/Algiers',
        weekday: 'short',
      }).format(date);

      const fullDate = new Intl.DateTimeFormat(locale, {
        timeZone: 'Africa/Algiers',
        weekday: 'long',
        day: 'numeric',
        month: 'short',
      }).format(date);

      points.push({
        dateKey: key,
        shortLabel: daysAgo === 0 ? t.weeklyChart.todayTag : weekdayShort,
        fullLabel: fullDate,
        morningPct,
        eveningPct,
        morningDone,
        morningTotal: morningItems.length,
        eveningDone,
        eveningTotal: eveningItems.length,
      });
    }

    return points;
  }, [language, progressMap, todayKey, morningItems, eveningItems, t.weeklyChart.todayTag]);

  const stats = useMemo(() => {
    const morningAvg = Math.round(
      chartData.reduce((acc, d) => acc + d.morningPct, 0) / chartData.length
    );
    const eveningAvg = Math.round(
      chartData.reduce((acc, d) => acc + d.eveningPct, 0) / chartData.length
    );
    const activeDays = chartData.filter(
      (d) => d.morningDone > 0 || d.eveningDone > 0
    ).length;
    const hasAnyData = chartData.some((d) => d.morningPct > 0 || d.eveningPct > 0);
    return { morningAvg, eveningAvg, activeDays, hasAnyData };
  }, [chartData]);

  return (
    <section
      className="rounded-3xl p-6 sm:p-7 space-y-5"
      style={{
        backgroundColor: 'var(--bg-surface)',
        border: '1px solid var(--border-subtle)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      {/* Header & Summary Metrics */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" style={{ color: 'var(--accent-gold)' }} />
            <h2 className="text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
              {t.weeklyChart.title}
            </h2>
          </div>
          <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
            {t.weeklyChart.subtitle}
          </p>
        </div>

        {/* Clean Tabular Summary Stats */}
        <div className="flex flex-wrap items-center gap-5 text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-sm shrink-0"
              style={{ backgroundColor: 'var(--accent-gold)' }}
            />
            <span style={{ color: 'var(--text-muted)' }}>{t.weeklyChart.morningAvg}:</span>
            <strong className="tabular-nums" style={{ color: 'var(--text-primary)' }}>
              {formatDigits(stats.morningAvg)}%
            </strong>
          </div>

          <div className="flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-sm shrink-0"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            />
            <span style={{ color: 'var(--text-muted)' }}>{t.weeklyChart.eveningAvg}:</span>
            <strong className="tabular-nums" style={{ color: 'var(--text-primary)' }}>
              {formatDigits(stats.eveningAvg)}%
            </strong>
          </div>

          <div className="flex items-center gap-1.5">
            <span style={{ color: 'var(--text-muted)' }}>{t.weeklyChart.activeDays}:</span>
            <strong className="tabular-nums" style={{ color: 'var(--accent-primary)' }}>
              {formatDigits(stats.activeDays)} / {formatDigits(7)}
            </strong>
          </div>
        </div>
      </div>

      {/* Recharts BarChart (wrapped LTR so SVG axes/tooltip orient cleanly) */}
      <div dir="ltr" className="w-full h-60 sm:h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 10, right: 12, left: -12, bottom: 4 }}
            barGap={6}
            barCategoryGap="24%"
          >
            <CartesianGrid
              stroke="var(--border-subtle)"
              strokeDasharray="3 3"
              vertical={false}
            />
            <XAxis
              dataKey="shortLabel"
              tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
              axisLine={{ stroke: 'var(--border-subtle)' }}
              tickLine={false}
            />
            <YAxis
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              tickFormatter={(val) => `${formatDigits(val)}%`}
              tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: 'var(--bg-surface-alt)', opacity: 0.6 }}
              content={({ active, payload }) => {
                if (!active || !payload || payload.length === 0) return null;
                const d = payload[0].payload as DayProgressPoint;
                return (
                  <div
                    dir={language === 'ar' ? 'rtl' : 'ltr'}
                    className="rounded-2xl p-3.5 text-xs space-y-1.5"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--accent-gold)',
                      boxShadow: '0 10px 30px rgba(0,0,0,0.16)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <div className="font-bold pb-1" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                      {d.fullLabel}
                    </div>
                    <div className="flex items-center justify-between gap-4 tabular-nums">
                      <span className="flex items-center gap-1.5" style={{ color: 'var(--accent-gold)' }}>
                        <span
                          className="w-2 h-2 rounded-xs"
                          style={{ backgroundColor: 'var(--accent-gold)' }}
                        />
                        {t.weeklyChart.morningLabel}:
                      </span>
                      <span className="font-semibold">
                        {t.weeklyChart.completedTooltip
                          .replace('{done}', formatDigits(d.morningDone))
                          .replace('{total}', formatDigits(d.morningTotal))
                          .replace('{pct}', formatDigits(d.morningPct))}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-4 tabular-nums">
                      <span className="flex items-center gap-1.5" style={{ color: 'var(--accent-primary)' }}>
                        <span
                          className="w-2 h-2 rounded-xs"
                          style={{ backgroundColor: 'var(--accent-primary)' }}
                        />
                        {t.weeklyChart.eveningLabel}:
                      </span>
                      <span className="font-semibold">
                        {t.weeklyChart.completedTooltip
                          .replace('{done}', formatDigits(d.eveningDone))
                          .replace('{total}', formatDigits(d.eveningTotal))
                          .replace('{pct}', formatDigits(d.eveningPct))}
                      </span>
                    </div>
                  </div>
                );
              }}
            />
            <Bar
              dataKey="morningPct"
              name={t.weeklyChart.morningLabel}
              fill="var(--accent-gold)"
              radius={[6, 6, 0, 0]}
              maxBarSize={24}
            />
            <Bar
              dataKey="eveningPct"
              name={t.weeklyChart.eveningLabel}
              fill="var(--accent-primary)"
              radius={[6, 6, 0, 0]}
              maxBarSize={24}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {!stats.hasAnyData && (
        <p className="text-xs text-center" style={{ color: 'var(--text-muted)' }}>
          {t.weeklyChart.emptyHint}
        </p>
      )}
    </section>
  );
};
