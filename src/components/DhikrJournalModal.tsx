import React, { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Check, NotebookPen, Pencil, Trash2, X } from 'lucide-react';
import { DhikrItem, DhikrJournalEntry, Language } from '../types';
import { formatDigits } from '../data/adhkar';
import { UI_TEXT } from '../i18n/translations';

interface DhikrJournalModalProps {
  dhikr: DhikrItem | null;
  language: Language;
  todayKey: string;
  entries: DhikrJournalEntry[];
  onClose: () => void;
  onSaveEntry: (dhikrId: string, dateKey: string, note: string) => void;
  onDeleteEntry: (entryId: string) => void;
}

function formatReadableDate(dateKey: string, language: Language): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return formatDigits(dateKey);
  const dt = new Date(y, m - 1, d, 12, 0, 0);
  const locale =
    language === 'ar'
      ? 'ar-DZ-u-nu-latn'
      : language === 'fr'
        ? 'fr-FR'
        : 'en-GB';
  try {
    return formatDigits(
      new Intl.DateTimeFormat(locale, {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(dt)
    );
  } catch {
    return formatDigits(dateKey);
  }
}

export const DhikrJournalModal: React.FC<DhikrJournalModalProps> = ({
  dhikr,
  language,
  todayKey,
  entries,
  onClose,
  onSaveEntry,
  onDeleteEntry,
}) => {
  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayKey);
  const [draftNote, setDraftNote] = useState<string>('');
  const [savedToast, setSavedToast] = useState<boolean>(false);

  const dhikrEntries = useMemo(() => {
    if (!dhikr) return [];
    return entries
      .filter((e) => e.dhikrId === dhikr.id)
      .sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  }, [dhikr, entries]);

  const existingForSelectedDate = useMemo(
    () => dhikrEntries.find((e) => e.dateKey === selectedDateKey),
    [dhikrEntries, selectedDateKey]
  );

  // Reset selected date to today when opening modal for a Dhikr
  useEffect(() => {
    if (!dhikr) return;
    setSelectedDateKey(todayKey);
    setSavedToast(false);
  }, [dhikr, todayKey]);

  // Sync textarea when selectedDateKey or dhikrEntries change
  useEffect(() => {
    setDraftNote(existingForSelectedDate?.note ?? '');
  }, [existingForSelectedDate]);

  useEffect(() => {
    if (!dhikr) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dhikr, onClose]);

  if (!dhikr) return null;

  const t = UI_TEXT[language];
  const j = t.journal;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draftNote.trim();
    if (!trimmed) return;
    onSaveEntry(dhikr.id, selectedDateKey, trimmed);
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center p-2 pt-3 sm:p-5 sm:pt-6"
      role="dialog"
      aria-modal="true"
      aria-label={j.modalTitle}
    >
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div
        className="relative w-full sm:max-w-xl rounded-3xl p-5 sm:p-7 space-y-5 mb-6"
        style={{
          backgroundColor: 'var(--bg-surface)',
          color: 'var(--text-primary)',
          border: '1px solid var(--border-subtle)',
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.28)',
        }}
      >

        {/* Header */}
        <div
          className="flex items-start justify-between gap-4 pb-4"
          style={{ borderBottom: '1px solid var(--border-subtle)' }}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--accent-gold)' }}>
              <NotebookPen className="w-4 h-4 shrink-0" />
              <span>{j.modalTitle}</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold mt-1 truncate">
              {dhikr.title[language]}
            </h2>
            <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
              {j.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.actions.close}
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center shrink-0 transition-colors"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              color: 'var(--text-primary)',
            }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dhikr Context Excerpt */}
        <p
          dir="rtl"
          className="font-arabic-serif text-base sm:text-lg leading-relaxed text-right line-clamp-2"
          style={{ color: 'var(--text-secondary)' }}
        >
          {dhikr.text}
        </p>

        {/* Journal Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label
              htmlFor="journal-date-input"
              className="text-xs sm:text-sm font-semibold flex items-center gap-2"
              style={{ color: 'var(--text-secondary)' }}
            >
              <CalendarDays className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
              <span>{j.dateLabel}</span>
            </label>

            <input
              id="journal-date-input"
              type="date"
              value={selectedDateKey}
              onChange={(e) => setSelectedDateKey(e.target.value || todayKey)}
              className="min-h-[40px] px-3 rounded-xl text-xs sm:text-sm tabular-nums outline-none"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="journal-note-input"
              className="block text-xs font-medium"
              style={{ color: 'var(--text-muted)' }}
            >
              {j.noteLabel}
            </label>
            <textarea
              id="journal-note-input"
              rows={4}
              value={draftNote}
              onChange={(e) => setDraftNote(e.target.value)}
              placeholder={j.notePlaceholder}
              className="w-full p-3.5 rounded-2xl text-sm leading-relaxed outline-none resize-y"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-medium" style={{ color: 'var(--accent-primary)' }}>
              {savedToast && (
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-4 h-4" />
                  <span>{j.savedFeedback}</span>
                </span>
              )}
            </div>

            <button
              type="submit"
              disabled={!draftNote.trim()}
              className="min-h-[44px] px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-transform active:scale-[0.98] disabled:opacity-50"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-contrast)',
              }}
            >
              {existingForSelectedDate ? j.updateBtn : j.saveBtn}
            </button>
          </div>
        </form>

        {/* Dated Entries History */}
        <div className="pt-4 space-y-3" style={{ borderTop: '1px solid var(--border-subtle)' }}>
          <div className="flex items-center justify-between text-xs sm:text-sm font-semibold">
            <span style={{ color: 'var(--text-secondary)' }}>{j.historyTitle}</span>
            <span className="tabular-nums" style={{ color: 'var(--text-muted)' }}>
              {formatDigits(dhikrEntries.length)}
            </span>
          </div>

          {dhikrEntries.length > 0 ? (
            <div className="space-y-2.5">
              {dhikrEntries.map((entry) => {
                const isSelected = entry.dateKey === selectedDateKey;
                return (
                  <div
                    key={entry.id}
                    className="p-3.5 rounded-2xl space-y-2"
                    style={{
                      backgroundColor: 'var(--bg-surface-alt)',
                      border: `1px solid ${isSelected ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="text-xs font-semibold tabular-nums"
                        style={{ color: 'var(--accent-gold)' }}
                      >
                        {formatReadableDate(entry.dateKey, language)}
                      </span>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setSelectedDateKey(entry.dateKey)}
                          aria-label={j.editBtn}
                          title={j.editBtn}
                          className="min-h-[34px] min-w-[34px] rounded-lg flex items-center justify-center transition-colors"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteEntry(entry.id)}
                          aria-label={j.deleteBtn}
                          title={j.deleteBtn}
                          className="min-h-[34px] min-w-[34px] rounded-lg flex items-center justify-center transition-colors"
                          style={{ color: '#C94A4A' }}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <p
                      className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {entry.note}
                    </p>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              {j.emptyHistory}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
