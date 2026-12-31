import React from 'react';
import { BookOpenCheck, Check, MoonStar, Plus, RotateCcw } from 'lucide-react';
import { Language } from '../types';
import { NAWAFIL_ITEMS } from '../data/worship';
import { formatDigits } from '../data/adhkar';
import { UI_TEXT } from '../i18n/translations';
import { CircularProgressRing } from './IslamicOrnament';

interface WorshipViewProps {
  language: Language;
  isFriday: boolean;
  pagesToday: number;
  dailyGoalPages: number;
  completedNawafilIds: string[];
  onAddPages: (delta: number) => void;
  onResetPages: () => void;
  onChangeDailyGoal: (pages: number) => void;
  onToggleNawafil: (id: string) => void;
}

const GOAL_OPTIONS = [4, 10, 20];

export const WorshipView: React.FC<WorshipViewProps> = ({
  language,
  isFriday,
  pagesToday,
  dailyGoalPages,
  completedNawafilIds,
  onAddPages,
  onResetPages,
  onChangeDailyGoal,
  onToggleNawafil,
}) => {
  const t = UI_TEXT[language];
  const progress = dailyGoalPages > 0 ? Math.min(1, pagesToday / dailyGoalPages) : 0;

  const rawatibList = NAWAFIL_ITEMS.filter((item) => item.kind === 'rawatib');
  const nawafilList = NAWAFIL_ITEMS.filter((item) => item.kind === 'nawafil');
  const rawatibDoneCount = rawatibList.filter((i) => completedNawafilIds.includes(i.id)).length;

  return (
    <section className="space-y-8">
      {/* Daily Quran Wird Section */}
      <div
        className="rounded-3xl p-6 sm:p-8"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2.5">
              <BookOpenCheck className="w-5 h-5" style={{ color: 'var(--accent-gold)' }} />
              <h1 className="text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {t.worship.quranTitle}
              </h1>
            </div>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
              {t.worship.quranSubtitle}
            </p>
            {isFriday && (
              <p
                className="pt-2 text-xs sm:text-sm font-medium"
                style={{ color: 'var(--accent-gold)' }}
              >
                {t.worship.fridayKahf}
              </p>
            )}
          </div>

          {/* Goal Switcher */}
          <div className="shrink-0">
            <div className="text-xs mb-1.5 font-medium" style={{ color: 'var(--text-muted)' }}>
              {t.worship.dailyGoalPages}
            </div>
            <div
              className="grid grid-cols-3 gap-1.5 p-1.5 rounded-xl"
              style={{ backgroundColor: 'var(--bg-surface-alt)' }}
            >
              {GOAL_OPTIONS.map((goal) => {
                const active = dailyGoalPages === goal;
                return (
                  <button
                    key={goal}
                    type="button"
                    onClick={() => onChangeDailyGoal(goal)}
                    className="min-h-[42px] px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold tabular-nums whitespace-nowrap transition-colors"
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

        {/* Progress Bar & Action Controls */}
        <div
          className="mt-6 pt-6 flex flex-col sm:flex-row items-center justify-between gap-6"
          style={{ borderTop: '1px solid var(--border-subtle)' }}
        >
          <div className="flex items-center gap-5">
            <CircularProgressRing progress={progress} size={82} strokeWidth={6}>
              <span
                className="text-base font-bold tabular-nums"
                style={{ color: 'var(--text-primary)' }}
              >
                {formatDigits(Math.round(progress * 100))}%
              </span>
            </CircularProgressRing>
            <div>
              <div className="text-2xl font-bold tabular-nums" style={{ color: 'var(--text-primary)' }}>
                {formatDigits(pagesToday)} / {formatDigits(dailyGoalPages)}
              </div>
              <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {t.worship.pagesToday}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onAddPages(1)}
              className="min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 whitespace-nowrap transition-transform active:scale-[0.97]"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-contrast)',
              }}
            >
              <Plus className="w-4 h-4" />
              <span>{t.worship.addPage}</span>
            </button>

            <button
              type="button"
              onClick={() => onAddPages(5)}
              className="min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {t.worship.addFivePages}
            </button>

            {pagesToday > 0 && (
              <button
                type="button"
                onClick={onResetPages}
                className="min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-medium flex items-center gap-1.5 whitespace-nowrap"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <RotateCcw className="w-4 h-4" />
                <span>{t.worship.resetPages}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Sunnah Rawatib & Nawafil Section */}
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <MoonStar className="w-5 h-5" style={{ color: 'var(--accent-gold)' }} />
              <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {t.worship.nawafilTitle}
              </h2>
            </div>
            <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
              {t.worship.nawafilSubtitle}
            </p>
          </div>
          <div className="text-xs sm:text-sm font-semibold tabular-nums" style={{ color: 'var(--accent-gold)' }}>
            {t.worship.rawatibCompleted}: {formatDigits(rawatibDoneCount)} / {formatDigits(rawatibList.length)}
          </div>
        </div>

        {/* Rawatib Heading */}
        <h3 className="text-sm font-semibold pt-2" style={{ color: 'var(--text-secondary)' }}>
          {t.worship.rawatibSection}
        </h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
          {rawatibList.map((item) => {
            const done = completedNawafilIds.includes(item.id);
            return (
              <article
                key={item.id}
                className="rounded-2xl p-5 flex flex-col justify-between transition-all duration-150"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: `1px solid ${done ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                        {item.title[language]}
                      </h4>
                      <p className="text-xs mt-1 flex flex-wrap items-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
                        <span>{item.rakaat[language]}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.timing[language]}</span>
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleNawafil(item.id)}
                      className="min-h-[42px] px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                      style={{
                        backgroundColor: done ? 'var(--gold-soft)' : 'var(--accent-primary)',
                        color: done ? 'var(--accent-gold)' : 'var(--accent-contrast)',
                        border: done ? '1px solid var(--accent-gold)' : 'none',
                      }}
                    >
                      {done && <Check className="w-3.5 h-3.5" />}
                      <span>{done ? t.worship.doneToday : t.worship.markDone}</span>
                    </button>
                  </div>

                  <div
                    className="mt-4 pt-3 text-sm leading-relaxed"
                    style={{ borderTop: '1px solid var(--border-subtle)' }}
                  >
                    <p
                      dir="rtl"
                      className="font-arabic-serif text-lg leading-[1.9] text-right"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {item.hadithText}
                    </p>
                    {language !== 'ar' && (
                      <p className="mt-1.5 text-xs italic" style={{ color: 'var(--text-secondary)' }}>
                        {item.hadithTranslation[language]}
                      </p>
                    )}
                    <p className="mt-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                      {t.worship.hadithEvidence}: {item.hadithSource[language]}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* General Nawafil Heading */}
        <h3 className="text-sm font-semibold pt-3" style={{ color: 'var(--text-secondary)' }}>
          {t.worship.nawafilSection}
        </h3>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
          {nawafilList.map((item) => {
            const done = completedNawafilIds.includes(item.id);
            return (
              <article
                key={item.id}
                className="rounded-2xl p-5 flex flex-col justify-between transition-all duration-150"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: `1px solid ${done ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                        {item.title[language]}
                      </h4>
                      <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                        {item.rakaat[language]} · {item.timing[language]}
                      </p>
                    </div>
                  </div>

                  <div
                    className="mt-4 pt-3"
                    style={{ borderTop: '1px solid var(--border-subtle)' }}
                  >
                    <p
                      dir="rtl"
                      className="font-arabic-serif text-base leading-[1.9] text-right"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {item.hadithText}
                    </p>
                    {language !== 'ar' && (
                      <p className="mt-1.5 text-xs italic" style={{ color: 'var(--text-secondary)' }}>
                        {item.hadithTranslation[language]}
                      </p>
                    )}
                    <p className="mt-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                      {item.hadithSource[language]}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleNawafil(item.id)}
                  className="mt-4 w-full min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  style={{
                    backgroundColor: done ? 'var(--gold-soft)' : 'var(--bg-surface-alt)',
                    color: done ? 'var(--accent-gold)' : 'var(--text-primary)',
                    border: `1px solid ${done ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
                  }}
                >
                  {done && <Check className="w-3.5 h-3.5" />}
                  <span>{done ? t.worship.doneToday : t.worship.markDone}</span>
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
