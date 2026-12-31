import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Globe, Heart, Loader2, Maximize2, Search, Square, Volume2, X } from 'lucide-react';
import { FontScale, Language, SupplicationFilter, SupplicationItem } from '../types';
import { SUPPLICATIONS_DATA } from '../data/duas';
import { formatDigits, stripTashkeel } from '../data/adhkar';
import { UI_TEXT } from '../i18n/translations';
import { IslamicStarMotif } from './IslamicOrnament';
import {
  RecitationSnapshot,
  getRecitationSnapshot,
  subscribeRecitation,
  toggleDhikrRecitation,
} from '../utils/dhikrRecitation';
import { useHistoryBackStep } from '../utils/appHistory';
import {
  ONLINE_CONTENT_SYNC_EVENT,
  applyElementControls,
  loadOnlineContentStore,
} from '../utils/onlineContentManager';
import { OnlineContentManagerModal } from './OnlineContentManagerModal';
import { ShareActionButton } from './ShareActionButton';

interface DuasViewProps {
  language: Language;
  fontScale: FontScale;
  favoriteDuaIds: string[];
  onToggleFavoriteDua: (id: string) => void;
}

const FONT_SIZE_MAP: Record<FontScale, string> = {
  sm: 'text-lg leading-[2.0]',
  md: 'text-xl sm:text-[22px] leading-[2.05]',
  lg: 'text-2xl sm:text-[26px] leading-[2.1]',
  xl: 'text-[26px] sm:text-[30px] leading-[2.15]',
};

export const DuasView: React.FC<DuasViewProps> = ({
  language,
  fontScale,
  favoriteDuaIds,
  onToggleFavoriteDua,
}) => {
  const [filter, setFilter] = useState<SupplicationFilter>('all');
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedDua, setSelectedDua] = useState<SupplicationItem | null>(null);
  const [recitationState, setRecitationState] = useState<RecitationSnapshot>(getRecitationSnapshot);
  const [managerOpen, setManagerOpen] = useState(false);
  const [contentTick, setContentTick] = useState(0);

  const t = UI_TEXT[language];

  useHistoryBackStep(Boolean(selectedDua), () => setSelectedDua(null));

  useEffect(() => subscribeRecitation(setRecitationState), []);
  useEffect(() => {
    const reload = () => setContentTick((v) => v + 1);
    window.addEventListener(ONLINE_CONTENT_SYNC_EVENT, reload);
    return () => window.removeEventListener(ONLINE_CONTENT_SYNC_EVENT, reload);
  }, []);

  useEffect(() => {
    if (!selectedDua) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedDua(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedDua]);

  const customDuas = useMemo(() => {
    void contentTick;
    return (loadOnlineContentStore().elementsBySection.duas || []).filter((e) => !e.hidden);
  }, [contentTick]);

  const filteredDuas = useMemo(() => {
    void contentTick;
    const q = stripTashkeel(query);
    const controlled = applyElementControls('duas', SUPPLICATIONS_DATA).map((item) =>
      item.override
        ? {
            ...item,
            title: { ...item.title, ar: item.override.titleAr || item.title.ar },
            text: item.override.bodyAr || item.text,
          }
        : item
    );
    return controlled.filter((item) => {
      if (filter === 'quranic' && item.kind !== 'quranic') return false;
      if (filter === 'prophetic' && item.kind !== 'prophetic') return false;
      if (filter === 'favorites' && !favoriteDuaIds.includes(item.id)) return false;
      if (!q) return true;
      const haystack = stripTashkeel(
        `${item.title.ar} ${item.title.fr} ${item.title.en} ${item.text} ${item.translation.fr} ${item.translation.en} ${item.benefit[language]} ${item.source[language]}`
      );
      return haystack.includes(q);
    });
  }, [filter, query, favoriteDuaIds, language, contentTick]);

  const handleCopy = async (id: string, text: string, translation: string, source: string) => {
    try {
      const extra = language !== 'ar' ? `\n${translation}` : '';
      await navigator.clipboard.writeText(`${text}${extra}\n— ${source}`);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const filterButtons: { id: SupplicationFilter; label: string }[] = [
    { id: 'all', label: t.duas.filterAll },
    { id: 'quranic', label: t.duas.filterQuranic },
    { id: 'prophetic', label: t.duas.filterProphetic },
    {
      id: 'favorites',
      label: `${t.duas.filterFavorites} (${formatDigits(favoriteDuaIds.length)})`,
    },
  ];

  return (
    <section className="space-y-6">
      {/* Header Banner */}
      <div
        className="rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div>
          <h1 className="text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            {t.duas.heading}
          </h1>
          <p className="text-xs sm:text-sm mt-1.5 max-w-2xl" style={{ color: 'var(--text-secondary)' }}>
            {t.duas.subheading}
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-80 shrink-0">
          <Search
            className="w-4 h-4 absolute top-1/2 -translate-y-1/2 pointer-events-none"
            style={{
              color: 'var(--text-muted)',
              right: language === 'ar' ? '14px' : undefined,
              left: language !== 'ar' ? '14px' : undefined,
            }}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.duas.searchPlaceholder}
            aria-label={t.duas.searchPlaceholder}
            className={`w-full min-h-[44px] py-2 rounded-xl text-sm outline-none transition-colors ${
              language === 'ar' ? 'pr-10 pl-4' : 'pl-10 pr-4'
            }`}
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
            }}
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {filterButtons.map((btn) => {
          const active = filter === btn.id;
          return (
            <button
              key={btn.id}
              type="button"
              onClick={() => setFilter(btn.id)}
              className="min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-all duration-150"
              style={{
                backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
              }}
            >
              {btn.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setManagerOpen(true)}
          className="min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer"
          style={{
            backgroundColor: 'var(--gold-soft)',
            color: 'var(--accent-gold)',
            border: '1px solid var(--accent-gold)',
          }}
        >
          <Globe className="w-4 h-4" />
          <span>{language === 'ar' ? 'تحديث وإدارة الأدعية' : 'Sync & Edit Duas'}</span>
        </button>
      </div>

      {customDuas.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {customDuas.map((el) => (
            <article
              key={el.id}
              className="rounded-2xl p-5 space-y-2"
              style={{ backgroundColor: 'var(--bg-surface)', border: '1.5px solid var(--accent-primary)' }}
            >
              <div className="flex items-center justify-between text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
                <span>{el.titleAr}</span>
                <span>{el.tagAr}</span>
              </div>
              <p dir="rtl" className="font-arabic-serif text-lg leading-[2.0]" style={{ color: 'var(--text-primary)' }}>
                {el.bodyAr}
              </p>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>{el.source}</div>
            </article>
          ))}
        </div>
      )}

      {/* Duas Grid */}
      {filteredDuas.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
          {filteredDuas.map((dua) => {
            const isFav = favoriteDuaIds.includes(dua.id);
            const isCopied = copiedId === dua.id;
            const kindLabel =
              dua.kind === 'quranic' ? t.duas.quranicTag : t.duas.propheticTag;
            const isThisAudio = recitationState.activeDhikrId === dua.id;
            const audioStatus = isThisAudio ? recitationState.status : 'idle';

            return (
              <article
                key={dua.id}
                className="rounded-2xl p-6 flex flex-col justify-between transition-all duration-200"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: `1px solid ${isFav ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 pb-3">
                    <button
                      type="button"
                      onClick={() => setSelectedDua(dua)}
                      className="min-w-0 flex-1 text-start group"
                    >
                      <h3
                        className="text-base sm:text-lg font-semibold truncate group-hover:underline"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {dua.title[language]}
                      </h3>
                      <p
                        className="mt-1 text-xs flex flex-wrap items-center gap-1.5"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        <span>{kindLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{dua.source[language]}</span>
                      </p>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          void toggleDhikrRecitation(dua.id, dua.text, t.adhkar.recitationError)
                        }
                        title={audioStatus === 'playing' ? t.adhkar.stopRecitation : t.adhkar.playRecitation}
                        aria-label={audioStatus === 'playing' ? t.adhkar.stopRecitation : t.adhkar.playRecitation}
                        className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center transition-colors"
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
                                : 'var(--accent-primary)',
                        }}
                      >
                        {audioStatus === 'loading' ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : audioStatus === 'playing' ? (
                          <Square className="w-3.5 h-3.5 fill-current" />
                        ) : (
                          <Volume2 className="w-4 h-4" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setSelectedDua(dua)}
                        title={language === 'ar' ? 'فتح الدعاء' : language === 'fr' ? 'Ouvrir' : 'Open'}
                        aria-label={language === 'ar' ? 'فتح الدعاء' : language === 'fr' ? 'Ouvrir' : 'Open'}
                        className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center transition-colors"
                        style={{
                          color: 'var(--accent-gold)',
                          backgroundColor: 'var(--bg-surface-alt)',
                        }}
                      >
                        <Maximize2 className="w-4 h-4" />
                      </button>

                      <ShareActionButton
                        compact
                        language={language}
                        title={dua.source[language]}
                        text={`${dua.text}\n\n${dua.benefit[language]}\n(${dua.source[language]})`}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            dua.id,
                            dua.text,
                            dua.translation[language === 'ar' ? 'fr' : language],
                            dua.source[language]
                          )
                        }
                        title={t.actions.copy}
                        aria-label={t.actions.copy}
                        className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center transition-colors"
                        style={{
                          color: isCopied ? 'var(--accent-gold)' : 'var(--text-muted)',
                          backgroundColor: isCopied ? 'var(--gold-soft)' : 'transparent',
                        }}
                      >
                        {isCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleFavoriteDua(dua.id)}
                        title={isFav ? t.actions.favoriteRemove : t.actions.favoriteAdd}
                        aria-label={isFav ? t.actions.favoriteRemove : t.actions.favoriteAdd}
                        className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center transition-colors"
                        style={{
                          color: isFav ? '#C94A4A' : 'var(--text-muted)',
                          backgroundColor: isFav ? 'rgba(201, 74, 74, 0.08)' : 'transparent',
                        }}
                      >
                        <Heart className="w-4 h-4" fill={isFav ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  </div>

                  <p
                    dir="rtl"
                    onClick={() => setSelectedDua(dua)}
                    className={`font-arabic-serif ${FONT_SIZE_MAP[fontScale]} text-right py-3 cursor-pointer`}
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {dua.text}
                  </p>

                  {language !== 'ar' && (
                    <p
                      className="mt-2 text-sm leading-relaxed italic"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {dua.translation[language]}
                    </p>
                  )}
                </div>

                <p
                  className="mt-4 pt-3 text-xs sm:text-[13px] leading-relaxed"
                  style={{
                    color: 'var(--text-secondary)',
                    borderTop: '1px solid var(--border-subtle)',
                  }}
                >
                  {dua.benefit[language]}
                </p>
              </article>
            );
          })}
        </div>
      ) : (
        <div
          className="rounded-3xl p-10 text-center max-w-lg mx-auto my-8"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <IslamicStarMotif className="w-9 h-9 mx-auto mb-3 opacity-60" />
          <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
            {t.duas.emptyTitle}
          </h3>
          <p className="text-xs sm:text-sm mt-1.5" style={{ color: 'var(--text-muted)' }}>
            {t.duas.emptyBody}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setFilter('all');
            }}
            className="mt-5 min-h-[44px] px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold"
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--accent-contrast)',
            }}
          >
            {t.actions.showAll}
          </button>
        </div>
      )}

      {/* Dua Detail Popup Modal */}
      {selectedDua && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center p-2 pt-3 sm:p-5 sm:pt-6"
          role="dialog"
          aria-modal="true"
          aria-label={selectedDua.title[language]}
        >
          <div className="fixed inset-0 bg-black/55 backdrop-blur-xs" onClick={() => setSelectedDua(null)} />
          <div
            className="relative z-10 w-full sm:max-w-2xl rounded-3xl p-5 sm:p-7 space-y-5 mb-6"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--accent-gold)',
              boxShadow: '0 24px 64px rgba(0, 0, 0, 0.35)',
            }}
          >
            <div className="flex items-start justify-between gap-3 pb-4" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              <div>
                <div className="text-xs font-semibold" style={{ color: 'var(--accent-gold)' }}>
                  {selectedDua.kind === 'quranic' ? t.duas.quranicTag : t.duas.propheticTag} · {selectedDua.source[language]}
                </div>
                <h2 className="mt-1 text-lg sm:text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                  {selectedDua.title[language]}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDua(null)}
                aria-label={t.actions.close}
                className="min-h-[42px] min-w-[42px] rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  void toggleDhikrRecitation(selectedDua.id, selectedDua.text, t.adhkar.recitationError)
                }
                className="min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2"
                style={{
                  backgroundColor:
                    recitationState.activeDhikrId === selectedDua.id && recitationState.status === 'playing'
                      ? 'var(--accent-primary)'
                      : 'var(--accent-soft)',
                  color:
                    recitationState.activeDhikrId === selectedDua.id && recitationState.status === 'playing'
                      ? 'var(--accent-contrast)'
                      : 'var(--accent-primary)',
                }}
              >
                {recitationState.activeDhikrId === selectedDua.id && recitationState.status === 'loading' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : recitationState.activeDhikrId === selectedDua.id && recitationState.status === 'playing' ? (
                  <Square className="w-4 h-4 fill-current" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
                <span>
                  {recitationState.activeDhikrId === selectedDua.id && recitationState.status === 'playing'
                    ? t.adhkar.stopRecitation
                    : t.adhkar.playRecitation}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    selectedDua.id,
                    selectedDua.text,
                    selectedDua.translation[language === 'ar' ? 'fr' : language],
                    selectedDua.source[language]
                  )
                }
                className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5"
                style={{
                  backgroundColor: copiedId === selectedDua.id ? 'var(--gold-soft)' : 'var(--bg-surface-alt)',
                  color: copiedId === selectedDua.id ? 'var(--accent-gold)' : 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {copiedId === selectedDua.id ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedId === selectedDua.id ? t.actions.copied : t.actions.copy}</span>
              </button>

              <ShareActionButton
                language={language}
                title={selectedDua.source[language]}
                text={`${selectedDua.text}\n\n${selectedDua.benefit[language]}\n(${selectedDua.source[language]})`}
              />
            </div>

            <div className="p-5 rounded-2xl" style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}>
              <p dir="rtl" className={`font-arabic-serif ${FONT_SIZE_MAP[fontScale]} text-right`} style={{ color: 'var(--text-primary)' }}>
                {selectedDua.text}
              </p>
            </div>

            <div className="p-4 rounded-2xl space-y-1.5" style={{ backgroundColor: 'var(--gold-soft)' }}>
              <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                {selectedDua.benefit[language]}
              </p>
            </div>

            <div className="p-4 rounded-2xl space-y-2 text-xs sm:text-sm" style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-secondary)' }}>
              <p dir="ltr" className="italic">FR: {selectedDua.translation.fr}</p>
              <p dir="ltr">EN: {selectedDua.translation.en}</p>
            </div>
          </div>
        </div>
      )}

      <OnlineContentManagerModal
        open={managerOpen}
        onClose={() => setManagerOpen(false)}
        language={language}
        sectionId="duas"
        sectionLabelAr="الأدعية المأثورة"
        baseItems={SUPPLICATIONS_DATA.map((x) => ({
          id: x.id,
          titleAr: x.title.ar,
          subtitleAr: x.text,
        }))}
      />
    </section>
  );
};
