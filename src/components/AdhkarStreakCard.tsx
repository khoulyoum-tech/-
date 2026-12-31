import React, { useEffect, useMemo } from 'react';
import { Award, Check, Flame } from 'lucide-react';
import { Language } from '../types';
import { ADHKAR_DATA, formatDigits } from '../data/adhkar';
import { UI_TEXT } from '../i18n/translations';

interface AdhkarStreakCardProps {
  language: Language;
  progressMap: Record<string, number>;
  todayKey: string;
  dailyGoal: number;
  onChangeDailyGoal: (goal: number) => void;
}

const GOAL_OPTIONS = [5, 10, 15, 20];
const LOOKBACK_DAYS = 365;
const BEST_STREAK_STORAGE_KEY = 'maalem_adhkar_best_streak';

function getDateKeyDaysAgo(daysAgo: number): { key: string; date: Date } {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return { key: `${y}-${m}-${day}`, date: d };
}

function countCompletedAdhkarInMap(dayMap: Record<string, number>): number {
  let count = 0;
  for (const item of ADHKAR_DATA) {
    if ((dayMap[item.id] || 0) >= item.count) {
      count += 1;
    }
  }
  return count;
}

function readDayCompletedCount(
  dateKey: string,
  todayKey: string,
  todayProgressMap: Record<string, number>
): number {
  if (dateKey === todayKey) {
    return countCompletedAdhkarInMap(todayProgressMap);
  }
  try {
    const raw = localStorage.getItem(`maalem_adhkar_progress_${dateKey}`);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as Record<string, number>;
    return countCompletedAdhkarInMap(parsed);
  } catch {
    return 0;
  }
}

export const AdhkarStreakCard: React.FC<AdhkarStreakCardProps> = ({
  language,
  progressMap,
  todayKey,
  dailyGoal,
  onChangeDailyGoal,
}) => {
  const t = UI_TEXT[language].streak;

  const streakMetrics = useMemo(() => {
    const locale =
      language === 'ar'
        ? 'ar-DZ-u-nu-latn'
        : language === 'fr'
          ? 'fr-FR'
          : 'en-GB';

    const dailyCounts: number[] = [];
    for (let i = 0; i < LOOKBACK_DAYS; i++) {
      const { key } = getDateKeyDaysAgo(i);
      dailyCounts.push(readDayCompletedCount(key, todayKey, progressMap));
    }

    const todayDone = dailyCounts[0] ?? 0;
    const todayGoalMet = todayDone >= dailyGoal;

    // Consecutive streak: includes today if met, or preserves active streak ending yesterday while today is still open
    let currentStreak = 0;
    const startIdx = todayGoalMet ? 0 : 1;
    for (let i = startIdx; i < dailyCounts.length; i++) {
      if (dailyCounts[i] >= dailyGoal) {
        currentStreak += 1;
      } else {
        break;
      }
    }

    // Longest historical consecutive run
    let computedBest = 0;
    let running = 0;
    for (let i = 0; i < dailyCounts.length; i++) {
      if (dailyCounts[i] >= dailyGoal) {
        running += 1;
        if (running > computedBest) computedBest = running;
      } else {
        running = 0;
      }
    }

    let storedBest = 0;
    try {
      storedBest = Number(localStorage.getItem(BEST_STREAK_STORAGE_KEY)) || 0;
    } catch {
      storedBest = 0;
    }
    const bestStreak = Math.max(computedBest, currentStreak, storedBest);

    // Last 7 days chronological timeline (oldest -> today)
    const last7Days = [];
    for (let daysAgo = 6; daysAgo >= 0; daysAgo--) {
      const { date, key } = getDateKeyDaysAgo(daysAgo);
      const done = dailyCounts[daysAgo] ?? 0;
      const met = done >= dailyGoal;
      const weekdayShort = new Intl.DateTimeFormat(locale, {
        timeZone: 'Africa/Algiers',
        weekday: 'short',
      }).format(date);

      last7Days.push({
        key,
        label: daysAgo === 0 ? t.todayShort : weekdayShort,
        done,
        met,
        isToday: daysAgo === 0,
      });
    }

    return {
      todayDone,
      todayGoalMet,
      currentStreak,
      bestStreak,
      last7Days,
    };
  }, [language, progressMap, todayKey, dailyGoal, t.todayShort]);

  useEffect(() => {
    try {
      const prev = Number(localStorage.getItem(BEST_STREAK_STORAGE_KEY)) || 0;
      if (streakMetrics.bestStreak > prev) {
        localStorage.setItem(BEST_STREAK_STORAGE_KEY, String(streakMetrics.bestStreak));
      }
    } catch {
      // Ignore storage error
    }
  }, [streakMetrics.bestStreak]);

  const remainingToday = Math.max(0, dailyGoal - streakMetrics.todayDone);
  const todayPct = dailyGoal > 0 ? Math.min(100, Math.round((streakMetrics.todayDone / dailyGoal) * 100)) : 0;
  const daysUnit = streakMetrics.currentStreak === 1 ? t.daySingular : t.daysPlural;
  const bestUnit = streakMetrics.bestStreak === 1 ? t.daySingular : t.daysPlural;

  const statusMessage = streakMetrics.todayGoalMet
    ? t.statusCompleted
    : streakMetrics.currentStreak > 0
      ? t.statusKeepGoing
          .replace('{rem}', formatDigits(remainingToday))
          .replace('{streak}', formatDigits(streakMetrics.currentStreak))
      : t.statusStartToday.replace('{goal}', formatDigits(dailyGoal));

  return (
    <section
      className="rounded-3xl p-6 sm:p-7 space-y-5"
      style={{
        backgroundColor: 'var(--bg-surface)',
        border: '1px solid var(--border-subtle)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        {/* Left: Streak Count & Status */}
        <div className="flex items-start gap-4">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor:
                streakMetrics.currentStreak > 0 ? 'var(--gold-soft)' : 'var(--bg-surface-alt)',
              color:
                streakMetrics.currentStreak > 0 ? 'var(--accent-gold)' : 'var(--text-muted)',
            }}
          >
            <Flame className="w-6 h-6" />
          </div>

          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 className="text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                {t.title}
              </h2>
              <span
                className="text-xl sm:text-2xl font-bold tabular-nums"
                style={{
                  color:
                    streakMetrics.currentStreak > 0
                      ? 'var(--accent-gold)'
                      : 'var(--text-primary)',
                }}
              >
                {formatDigits(streakMetrics.currentStreak)} {daysUnit}
              </span>
            </div>

            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {statusMessage}
            </p>

            <div
              className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 text-xs tabular-nums"
              style={{ color: 'var(--text-muted)' }}
            >
              <span className="inline-flex items-center gap-1">
                <Award className="w-3.5 h-3.5" style={{ color: 'var(--accent-primary)' }} />
                <span>
                  {t.bestLabel}:{' '}
                  <strong style={{ color: 'var(--text-primary)' }}>
                    {formatDigits(streakMetrics.bestStreak)} {bestUnit}
                  </strong>
                </span>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {t.todayProgressLabel}:{' '}
                <strong style={{ color: 'var(--accent-primary)' }}>
                  {formatDigits(streakMetrics.todayDone)} / {formatDigits(dailyGoal)}
                </strong>
              </span>
            </div>
          </div>
        </div>

        {/* Right: Daily Goal Selector */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 shrink-0">
          <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            {t.dailyGoalLabel}:
          </span>
          <div
            className="inline-flex items-center gap-1 p-1 rounded-xl"
            style={{ backgroundColor: 'var(--bg-surface-alt)' }}
            role="group"
            aria-label={t.dailyGoalLabel}
          >
            {GOAL_OPTIONS.map((goal) => {
              const active = dailyGoal === goal;
              return (
                <button
                  key={goal}
                  type="button"
                  onClick={() => onChangeDailyGoal(goal)}
                  className="min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold tabular-nums whitespace-nowrap transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--accent-primary)' : 'transparent',
                    color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                  }}
                >
                  {formatDigits(goal)}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 7-Day Consistency Strip + Today's Goal Bar */}
      <div
        className="pt-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center"
        style={{ borderTop: '1px solid var(--border-subtle)' }}
      >
        <div className="md:col-span-8 grid grid-cols-7 gap-2">
          {streakMetrics.last7Days.map((day) => (
            <div key={day.key} className="flex flex-col items-center gap-1.5 text-center">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold tabular-nums transition-colors"
                style={{
                  backgroundColor: day.met
                    ? 'var(--accent-primary)'
                    : day.done > 0
                      ? 'var(--gold-soft)'
                      : 'var(--bg-surface-alt)',
                  color: day.met
                    ? 'var(--accent-contrast)'
                    : day.done > 0
                      ? 'var(--accent-gold)'
                      : 'var(--text-muted)',
                  border: day.isToday && !day.met
                    ? '1.5px solid var(--accent-gold)'
                    : '1px solid var(--border-subtle)',
                }}
                title={`${day.label}: ${formatDigits(day.done)} / ${formatDigits(dailyGoal)}`}
              >
                {day.met ? <Check className="w-4 h-4" /> : formatDigits(day.done)}
              </div>
              <span
                className="text-[11px] font-medium truncate max-w-full"
                style={{
                  color: day.isToday ? 'var(--text-primary)' : 'var(--text-muted)',
                }}
              >
                {day.label}
              </span>
            </div>
          ))}
        </div>

        <div className="md:col-span-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs tabular-nums">
            <span style={{ color: 'var(--text-muted)' }}>{t.todayBarLabel}</span>
            <span className="font-bold" style={{ color: 'var(--accent-primary)' }}>
              {formatDigits(todayPct)}%
            </span>
          </div>
          <div
            className="w-full h-2.5 rounded-full overflow-hidden"
            style={{ backgroundColor: 'var(--bg-surface-alt)' }}
          >
            <div
              className="h-full rounded-full transition-all duration-200"
              style={{
                width: `${todayPct}%`,
                backgroundColor: streakMetrics.todayGoalMet
                  ? 'var(--accent-primary)'
                  : 'var(--accent-gold)',
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
