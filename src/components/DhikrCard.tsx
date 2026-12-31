import React, { useEffect, useState } from 'react';
import { Check, Copy, Heart, Loader2, Maximize2, NotebookPen, RotateCcw, Square, Volume2 } from 'lucide-react';
import { DhikrItem, FontScale, Language } from '../types';
import { DHIKR_CATEGORIES, formatDigits } from '../data/adhkar';
import { UI_TEXT } from '../i18n/translations';
import { CircularProgressRing } from './IslamicOrnament';
import { ShareActionButton } from './ShareActionButton';
import {
  RecitationSnapshot,
  getAudioVoiceSummary,
  getRecitationSnapshot,
  subscribeRecitation,
  toggleDhikrRecitation,
} from '../utils/dhikrRecitation';

interface DhikrCardProps {
  dhikr: DhikrItem;
  language: Language;
  currentCount: number;
  isFavorite: boolean;
  journalCount: number;
  hasTodayJournal: boolean;
  fontScale: FontScale;
  onIncrement: (id: string, target: number) => void;
  onReset: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onOpenJournal: (dhikr: DhikrItem) => void;
  onOpenDetail: (dhikr: DhikrItem) => void;
}

const FONT_SIZE_MAP: Record<FontScale, string> = {
  sm: 'text-lg leading-[2.0]',
  md: 'text-xl sm:text-[22px] leading-[2.05]',
  lg: 'text-2xl sm:text-[26px] leading-[2.1]',
  xl: 'text-[26px] sm:text-[30px] leading-[2.15]',
};

export const DhikrCard: React.FC<DhikrCardProps> = ({
  dhikr,
  language,
  currentCount,
  isFavorite,
  journalCount,
  hasTodayJournal,
  fontScale,
  onIncrement,
  onReset,
  onToggleFavorite,
  onOpenJournal,
  onOpenDetail,
}) => {
  const [copied, setCopied] = useState(false);
  const [recitationState, setRecitationState] = useState<RecitationSnapshot>(getRecitationSnapshot);
  const t = UI_TEXT[language];

  useEffect(() => {
    return subscribeRecitation(setRecitationState);
  }, []);

  const isThisCard = recitationState.activeDhikrId === dhikr.id;
  const audioStatus = isThisCard ? recitationState.status : 'idle';
  const audioError = isThisCard && audioStatus === 'error' ? recitationState.errorMessage : null;

  const isCompleted = currentCount >= dhikr.count;
  const remaining = Math.max(0, dhikr.count - currentCount);
  const progress = dhikr.count > 0 ? currentCount / dhikr.count : 1;
  const categoryTitle =
    DHIKR_CATEGORIES.find((c) => c.id === dhikr.category)?.title[language] ?? '';

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const extra =
        language !== 'ar' ? `\n${dhikr.translation[language]}` : '';
      await navigator.clipboard.writeText(
        `${dhikr.text}${extra}\n— ${dhikr.source[language]}`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API fallback ignored
    }
  };

  const handleToggleRecitation = (e: React.MouseEvent) => {
    e.stopPropagation();
    void toggleDhikrRecitation(dhikr.id, dhikr.text, t.adhkar.recitationError);
  };

  return (
    <article
      className="rounded-2xl transition-all duration-200 flex flex-col justify-between"
      style={{
        backgroundColor: 'var(--bg-surface)',
        border: `1px solid ${isCompleted ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
        boxShadow: 'var(--shadow-card)',
        opacity: isCompleted ? 0.92 : 1,
      }}
    >
      {/* Top quiet metadata & actions row */}
      <div className="px-4 sm:px-6 pt-4 sm:pt-5 pb-3 flex flex-col gap-2.5">
        <button
          type="button"
          onClick={() => onOpenDetail(dhikr)}
          className="min-w-0 w-full text-start group"
        >
          <h3
            className="text-base sm:text-lg font-semibold leading-snug group-hover:underline"
            style={{ color: 'var(--text-primary)' }}
          >
            {dhikr.title[language]}
          </h3>
          <p
            className="mt-1 text-xs flex flex-wrap items-center gap-x-1.5 gap-y-0.5"
            style={{ color: 'var(--text-muted)' }}
          >
            <span>{categoryTitle}</span>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap">
              {t.adhkar.repeatLabel}: {formatDigits(dhikr.count)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate max-w-[220px] sm:max-w-xs">
              {dhikr.source[language]}
            </span>
          </p>
          <p className="mt-1 text-[11px] font-medium truncate" style={{ color: 'var(--accent-gold)' }}>
            {getAudioVoiceSummary(dhikr.id, language)}
          </p>
        </button>

        <div className="flex flex-wrap items-center justify-end gap-1.5 w-full">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenDetail(dhikr);
            }}
            title={language === 'ar' ? 'فتح صفحة الذكر' : language === 'fr' ? 'Ouvrir les détails' : 'Open details'}
            aria-label={language === 'ar' ? 'فتح صفحة الذكر' : language === 'fr' ? 'Ouvrir les détails' : 'Open details'}
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center transition-colors duration-150"
            style={{
              color: 'var(--accent-gold)',
              backgroundColor: 'var(--bg-surface-alt)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <Maximize2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleToggleRecitation}
            aria-busy={audioStatus === 'loading'}
            aria-label={
              audioStatus === 'playing'
                ? t.adhkar.stopRecitation
                : audioStatus === 'loading'
                  ? t.adhkar.loadingRecitation
                  : t.adhkar.playRecitation
            }
            title={
              audioStatus === 'playing'
                ? t.adhkar.stopRecitation
                : t.adhkar.playRecitation
            }
            className="min-h-[44px] px-3 rounded-xl flex items-center justify-center gap-1.5 text-xs font-semibold whitespace-nowrap transition-colors duration-150"
            style={{
              backgroundColor:
                audioStatus === 'playing'
                  ? 'var(--accent-primary)'
                  : audioStatus === 'loading'
                    ? 'var(--gold-soft)'
                    : 'var(--bg-surface-alt)',
              color:
                audioStatus === 'playing'
                  ? 'var(--accent-contrast)'
                  : audioStatus === 'loading'
                    ? 'var(--accent-gold)'
                    : 'var(--text-primary)',
              border:
                audioStatus === 'playing'
                  ? 'none'
                  : '1px solid var(--border-subtle)',
            }}
          >
            {audioStatus === 'loading' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : audioStatus === 'playing' ? (
              <Square className="w-3.5 h-3.5 fill-current" />
            ) : (
              <Volume2 className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
            )}
            <span className="hidden sm:inline">
              {audioStatus === 'loading'
                ? t.adhkar.loadingRecitation
                : audioStatus === 'playing'
                  ? t.adhkar.stopRecitation
                  : t.adhkar.playRecitation}
            </span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenJournal(dhikr);
            }}
            title={t.adhkar.journalBtn}
            aria-label={t.adhkar.journalBtn}
            className="min-h-[44px] px-2.5 rounded-xl flex items-center justify-center gap-1.5 text-xs font-semibold whitespace-nowrap transition-colors duration-150"
            style={{
              color: hasTodayJournal || journalCount > 0 ? 'var(--accent-gold)' : 'var(--text-secondary)',
              backgroundColor: hasTodayJournal ? 'var(--gold-soft)' : 'transparent',
              border: hasTodayJournal ? '1px solid var(--accent-gold)' : '1px solid var(--border-subtle)',
            }}
          >
            <NotebookPen className="w-4 h-4 shrink-0" />
            <span>{t.adhkar.journalBtn}</span>
            {journalCount > 0 && (
              <span className="tabular-nums opacity-85">({formatDigits(journalCount)})</span>
            )}
          </button>

          <ShareActionButton
            compact
            language={language}
            title={categoryTitle || dhikr.title[language] || 'ذكر'}
            text={`${dhikr.text}\n\n${dhikr.virtue[language] || ''}${dhikr.source?.[language] ? `\nالمصدر: ${dhikr.source[language]}` : ''}`}
          />

          <button
            type="button"
            onClick={handleCopy}
            title={t.actions.copy}
            aria-label={t.actions.copy}
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center transition-colors duration-150"
            style={{
              color: copied ? 'var(--accent-gold)' : 'var(--text-muted)',
              backgroundColor: copied ? 'var(--gold-soft)' : 'transparent',
            }}
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => onToggleFavorite(dhikr.id)}
            title={isFavorite ? t.actions.favoriteRemove : t.actions.favoriteAdd}
            aria-label={isFavorite ? t.actions.favoriteRemove : t.actions.favoriteAdd}
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center transition-colors duration-150"
            style={{
              color: isFavorite ? '#C94A4A' : 'var(--text-muted)',
              backgroundColor: isFavorite ? 'rgba(201, 74, 74, 0.08)' : 'transparent',
            }}
          >
            <Heart className="w-4 h-4" fill={isFavorite ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>

      {/* Main Dhikr Arabic Calligraphy Block */}
      <div
        onClick={() => !isCompleted && onIncrement(dhikr.id, dhikr.count)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !isCompleted) {
            e.preventDefault();
            onIncrement(dhikr.id, dhikr.count);
          }
        }}
        aria-label={`${dhikr.title[language]} — ${remaining}`}
        className={`px-6 py-4 select-none transition-opacity duration-150 ${
          isCompleted ? 'cursor-default' : 'cursor-pointer active:opacity-80'
        }`}
      >
        <p
          dir="rtl"
          className={`font-arabic-serif ${FONT_SIZE_MAP[fontScale]} text-right`}
          style={{ color: 'var(--text-primary)' }}
        >
          {dhikr.text}
        </p>

        {language !== 'ar' && (
          <p
            className="mt-3 text-sm leading-relaxed italic"
            style={{ color: 'var(--text-secondary)' }}
          >
            {dhikr.translation[language]}
          </p>
        )}

        {audioError && (
          <p className="mt-3 text-xs font-medium" style={{ color: '#C94A4A' }}>
            {audioError}
          </p>
        )}

        <div
          className="mt-4 pt-3 flex items-center justify-between gap-2 text-xs sm:text-[13px] leading-relaxed"
          style={{
            color: 'var(--text-secondary)',
            borderTop: '1px solid var(--border-subtle)',
          }}
        >
          <p className="min-w-0 flex-1">{dhikr.virtue[language]}</p>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenDetail(dhikr);
            }}
            className="shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--accent-soft)',
              color: 'var(--accent-primary)',
            }}
          >
            <Maximize2 className="w-3 h-3" />
            <span>{language === 'ar' ? 'نافذة الذكر' : language === 'fr' ? 'Ouvrir' : 'Open View'}</span>
          </button>
        </div>
      </div>

      {/* Footer interactive counter bar */}
      <div
        className="px-6 py-3.5 rounded-b-2xl flex items-center justify-between gap-3"
        style={{
          backgroundColor: 'var(--bg-surface-alt)',
          borderTop: '1px solid var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-3">
          <CircularProgressRing progress={progress} size={46} strokeWidth={3}>
            <span
              className="text-xs font-semibold tabular-nums"
              style={{ color: isCompleted ? 'var(--accent-gold)' : 'var(--text-primary)' }}
            >
              {isCompleted ? <Check className="w-4 h-4" /> : formatDigits(remaining)}
            </span>
          </CircularProgressRing>

          <div className="text-xs">
            <div className="font-semibold" style={{ color: 'var(--text-primary)' }}>
              {isCompleted
                ? t.adhkar.completedMessage
                : t.adhkar.remainingOf
                    .replace('{rem}', formatDigits(remaining))
                    .replace('{total}', formatDigits(dhikr.count))}
            </div>
            <div className="tabular-nums mt-0.5" style={{ color: 'var(--text-muted)' }}>
              {t.adhkar.doneLabel}: {formatDigits(currentCount)}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {currentCount > 0 && (
            <button
              type="button"
              onClick={() => onReset(dhikr.id)}
              title={t.actions.reset}
              aria-label={t.actions.reset}
              className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center transition-colors duration-150"
              style={{
                color: 'var(--text-secondary)',
                border: '1px solid var(--border-subtle)',
                backgroundColor: 'var(--bg-surface)',
              }}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            disabled={isCompleted}
            onClick={() => onIncrement(dhikr.id, dhikr.count)}
            className="min-h-[44px] px-5 py-2 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition-transform duration-150 active:scale-[0.97] disabled:opacity-60"
            style={{
              backgroundColor: isCompleted ? 'var(--gold-soft)' : 'var(--accent-primary)',
              color: isCompleted ? 'var(--accent-gold)' : 'var(--accent-contrast)',
              border: isCompleted ? '1px solid var(--accent-gold)' : 'none',
            }}
          >
            {isCompleted ? t.actions.completedBtn : t.actions.countBtn}
          </button>
        </div>
      </div>
    </article>
  );
};
