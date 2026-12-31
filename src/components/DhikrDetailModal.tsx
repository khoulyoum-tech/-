import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  Heart,
  Loader2,
  NotebookPen,
  RotateCcw,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { DhikrItem, FontScale, Language } from '../types';
import { DHIKR_CATEGORIES, formatDigits } from '../data/adhkar';
import { UI_TEXT } from '../i18n/translations';
import { CircularProgressRing } from './IslamicOrnament';
import {
  RecitationSnapshot,
  getRecitationSnapshot,
  subscribeRecitation,
  toggleDhikrRecitation,
} from '../utils/dhikrRecitation';
import { VoiceRoleSelector } from './VoiceRoleSelector';

interface DhikrDetailModalProps {
  dhikr: DhikrItem | null;
  language: Language;
  fontScale: FontScale;
  currentCount: number;
  isFavorite: boolean;
  journalCount: number;
  onClose: () => void;
  onIncrement: (id: string, target: number) => void;
  onReset: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onOpenJournal: (dhikr: DhikrItem) => void;
}

const DETAIL_FONT_MAP: Record<FontScale, string> = {
  sm: 'text-xl sm:text-2xl leading-[2.1]',
  md: 'text-2xl sm:text-[26px] leading-[2.15]',
  lg: 'text-[26px] sm:text-3xl leading-[2.2]',
  xl: 'text-3xl sm:text-[34px] leading-[2.25]',
};

export const DhikrDetailModal: React.FC<DhikrDetailModalProps> = ({
  dhikr,
  language,
  fontScale,
  currentCount,
  isFavorite,
  journalCount,
  onClose,
  onIncrement,
  onReset,
  onToggleFavorite,
  onOpenJournal,
}) => {
  const [copied, setCopied] = useState(false);
  const [recitationState, setRecitationState] = useState<RecitationSnapshot>(getRecitationSnapshot);

  useEffect(() => subscribeRecitation(setRecitationState), []);

  useEffect(() => {
    if (!dhikr) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dhikr, onClose]);

  if (!dhikr) return null;

  const t = UI_TEXT[language];
  const isCompleted = currentCount >= dhikr.count;
  const remaining = Math.max(0, dhikr.count - currentCount);
  const progress = dhikr.count > 0 ? currentCount / dhikr.count : 1;
  const categoryTitle =
    DHIKR_CATEGORIES.find((c) => c.id === dhikr.category)?.title[language] ?? '';

  const isThisAudio = recitationState.activeDhikrId === dhikr.id;
  const audioStatus = isThisAudio ? recitationState.status : 'idle';
  const audioError = isThisAudio && audioStatus === 'error' ? recitationState.errorMessage : null;

  const labels = {
    ar: {
      virtueTitle: 'فضل الذكر وثوابه',
      sourceTitle: 'التخريج والمصدر',
      translationTitle: 'المعنى والترجمة',
    },
    fr: {
      virtueTitle: 'Mérite & Sagesse',
      sourceTitle: 'Source authentique',
      translationTitle: 'Sens et traduction',
    },
    en: {
      virtueTitle: 'Virtue & Reward',
      sourceTitle: 'Authentic Reference',
      translationTitle: 'Meaning & Translation',
    },
  }[language];

  const handleCopy = async () => {
    try {
      const extra = language !== 'ar' ? `\n${dhikr.translation[language]}` : '';
      await navigator.clipboard.writeText(
        `${dhikr.text}${extra}\n— ${dhikr.source[language]}`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center p-2 pt-3 sm:p-5 sm:pt-6"
      role="dialog"
      aria-modal="true"
      aria-label={dhikr.title[language]}
    >
      <div
        className="fixed inset-0 bg-black/55 backdrop-blur-xs"
        onClick={onClose}
      />

      <div
        className="relative z-10 w-full sm:max-w-2xl rounded-3xl p-5 sm:p-7 space-y-5 mb-6"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--accent-gold)',
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.35)',
        }}
      >

        {/* Header */}
        <div
          className="flex items-start justify-between gap-3 pb-4"
          style={{ borderBottom: '1px solid var(--border-subtle)' }}
        >
          <div className="min-w-0">
            <div className="text-xs font-semibold flex flex-wrap items-center gap-1.5" style={{ color: 'var(--accent-gold)' }}>
              <span>{categoryTitle}</span>
              <span aria-hidden="true">·</span>
              <span>
                {t.adhkar.repeatLabel}: {formatDigits(dhikr.count)}
              </span>
            </div>
            <h2 className="mt-1 text-lg sm:text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
              {dhikr.title[language]}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.actions.close}
            className="min-h-[42px] min-w-[42px] rounded-xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              color: 'var(--text-primary)',
            }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Strip */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              void toggleDhikrRecitation(dhikr.id, dhikr.text, t.adhkar.recitationError)
            }
            className="min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2"
            style={{
              backgroundColor:
                audioStatus === 'playing' ? 'var(--accent-primary)' : 'var(--accent-soft)',
              color:
                audioStatus === 'playing' ? 'var(--accent-contrast)' : 'var(--accent-primary)',
            }}
          >
            {audioStatus === 'loading' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : audioStatus === 'playing' ? (
              <Square className="w-4 h-4 fill-current" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
            <span>
              {audioStatus === 'loading'
                ? t.adhkar.loadingRecitation
                : audioStatus === 'playing'
                  ? t.adhkar.stopRecitation
                  : t.adhkar.playRecitation}
            </span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5"
            style={{
              backgroundColor: copied ? 'var(--gold-soft)' : 'var(--bg-surface-alt)',
              color: copied ? 'var(--accent-gold)' : 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? t.actions.copied : t.actions.copy}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleFavorite(dhikr.id)}
            className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5"
            style={{
              backgroundColor: isFavorite ? 'rgba(201, 74, 74, 0.1)' : 'var(--bg-surface-alt)',
              color: isFavorite ? '#C94A4A' : 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <Heart className="w-4 h-4" fill={isFavorite ? 'currentColor' : 'none'} />
            <span>{isFavorite ? t.actions.favoriteRemove : t.actions.favoriteAdd}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenJournal(dhikr);
            }}
            className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <NotebookPen className="w-4 h-4" />
            <span>
              {t.adhkar.journalBtn} {journalCount > 0 ? `(${formatDigits(journalCount)})` : ''}
            </span>
          </button>
        </div>

        {/* Truthful Voice Selector matched to Dhikr availability */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <VoiceRoleSelector language={language} compact dhikrId={dhikr.id} />
        </div>

        {/* Full Dhikr Calligraphy Block */}
        <div
          className="p-5 sm:p-6 rounded-2xl space-y-3"
          style={{
            backgroundColor: 'var(--bg-surface-alt)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <p
            dir="rtl"
            className={`font-arabic-serif ${DETAIL_FONT_MAP[fontScale]} text-right`}
            style={{ color: 'var(--text-primary)' }}
          >
            {dhikr.text}
          </p>
          {audioError && (
            <p className="text-xs font-medium" style={{ color: '#C94A4A' }}>
              {audioError}
            </p>
          )}
        </div>

        {/* Virtue, Reference & Translation */}
        <div className="space-y-3">
          <div
            className="p-4 rounded-2xl space-y-1.5"
            style={{ backgroundColor: 'var(--gold-soft)' }}
          >
            <div className="text-xs font-bold flex items-center gap-1.5" style={{ color: 'var(--accent-gold)' }}>
              <BookOpen className="w-3.5 h-3.5" />
              <span>{labels.virtueTitle}</span>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
              {dhikr.virtue[language]}
            </p>
          </div>

          <div
            className="p-4 rounded-2xl space-y-1.5"
            style={{ backgroundColor: 'var(--bg-surface-alt)' }}
          >
            <div className="text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
              {labels.sourceTitle}
            </div>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
              {dhikr.source[language]}
            </p>
          </div>

          <div
            className="p-4 rounded-2xl space-y-2"
            style={{ backgroundColor: 'var(--bg-surface-alt)' }}
          >
            <div className="text-xs font-bold" style={{ color: 'var(--text-muted)' }}>
              {labels.translationTitle}
            </div>
            <p dir="ltr" className="text-xs sm:text-sm italic" style={{ color: 'var(--text-secondary)' }}>
              FR: {dhikr.translation.fr}
            </p>
            <p dir="ltr" className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
              EN: {dhikr.translation.en}
            </p>
          </div>
        </div>

        {/* Interactive Counter Bar */}
        <div
          className="pt-4 flex flex-wrap items-center justify-between gap-3"
          style={{ borderTop: '1px solid var(--border-subtle)' }}
        >
          <div className="flex items-center gap-3">
            <CircularProgressRing progress={progress} size={50} strokeWidth={4}>
              <span className="text-xs font-bold tabular-nums" style={{ color: 'var(--text-primary)' }}>
                {isCompleted ? <Check className="w-4 h-4" /> : formatDigits(remaining)}
              </span>
            </CircularProgressRing>
            <div className="text-xs">
              <div className="font-bold" style={{ color: 'var(--text-primary)' }}>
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

          <div className="flex items-center gap-2">
            {currentCount > 0 && (
              <button
                type="button"
                onClick={() => onReset(dhikr.id)}
                aria-label={t.actions.reset}
                className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              disabled={isCompleted}
              onClick={() => onIncrement(dhikr.id, dhikr.count)}
              className="min-h-[44px] px-6 py-2 rounded-xl text-sm font-bold transition-transform active:scale-[0.97] disabled:opacity-60"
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
      </div>
    </div>
  );
};
