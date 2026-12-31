import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Copy,
  Globe,
  Lightbulb,
  Search,
  X,
} from 'lucide-react';
import { DailyInfoFact, Language } from '../types';
import { DAILY_INFO_FACTS, getDailyInfoPair } from '../data/dailyInfoFacts';
import { formatDigits, stripTashkeel } from '../data/adhkar';
import { useHistoryBackStep } from '../utils/appHistory';
import {
  ManagedSectionElement,
  ONLINE_CONTENT_SYNC_EVENT,
  applyElementControls,
  loadOnlineContentStore,
} from '../utils/onlineContentManager';
import { OnlineContentManagerModal } from './OnlineContentManagerModal';

interface DailyInfoAndBenefitsViewProps {
  language: Language;
}

export const DailyInfoAndBenefitsView: React.FC<DailyInfoAndBenefitsViewProps> = ({
  language,
}) => {
  const [dayOffset, setDayOffset] = useState(0);
  const [kindFilter, setKindFilter] = useState<'all' | 'benefit' | 'fact'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeItem, setActiveItem] = useState<DailyInfoFact | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [managerOpen, setManagerOpen] = useState(false);
  const [contentTick, setContentTick] = useState(0);

  useEffect(() => {
    const reload = () => setContentTick((v) => v + 1);
    window.addEventListener(ONLINE_CONTENT_SYNC_EVENT, reload);
    return () => window.removeEventListener(ONLINE_CONTENT_SYNC_EVENT, reload);
  }, []);

  useHistoryBackStep(Boolean(activeItem), () => setActiveItem(null));

  const dailyPair = useMemo(() => getDailyInfoPair(dayOffset), [dayOffset]);
  const q = stripTashkeel(searchQuery);

  const customElements = useMemo<ManagedSectionElement[]>(() => {
    void contentTick;
    return (loadOnlineContentStore().elementsBySection.daily_info || []).filter((e) => !e.hidden);
  }, [contentTick]);

  const filteredItems = useMemo(() => {
    void contentTick;
    const controlled = applyElementControls('daily_info', DAILY_INFO_FACTS).map((item) =>
      item.override
        ? {
            ...item,
            title: { ...item.title, ar: item.override.titleAr || item.title.ar },
            body: { ...item.body, ar: item.override.bodyAr || item.body.ar },
          }
        : item
    );
    return controlled.filter((item) => {
      if (kindFilter !== 'all' && item.kind !== kindFilter) return false;
      if (!q) return true;
      return stripTashkeel(
        `${item.title[language]} ${item.body[language]} ${item.reference[language]} ${item.actionOrLesson[language]}`
      ).includes(q);
    });
  }, [kindFilter, q, language, contentTick]);

  const handleCopy = async (item: DailyInfoFact) => {
    try {
      await navigator.clipboard.writeText(
        `${item.category[language]}: ${item.title[language]}\n\n${item.body[language]}\n\n${item.actionOrLesson[language]}\n— ${item.reference[language]}`
      );
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  };

  const tLocal = {
    ar: {
      heading: 'كل يوم فائدة · كل يوم معلومة',
      subheading: `${formatDigits(DAILY_INFO_FACTS.length)} فائدة إيمانية وفقهية ومعلومة قرآنية وتاريخية تتجدد يومياً`,
      todayBenefit: 'فائدة اليوم',
      todayFact: 'معلومة اليوم',
      prevDay: 'اليوم السابق',
      nextDay: 'اليوم التالي',
      todayBtn: 'اليوم',
      allTab: 'الكل',
      benefitsTab: 'فوائد يومية',
      factsTab: 'معلومات إسلامية',
      searchPlaceholder: 'ابحث في الفوائد والمعلومات...',
      actionLabel: 'العمل أو الخلاصة',
      referenceLabel: 'المرجع',
      copy: 'نسخ',
      copied: 'تم النسخ',
      close: 'إغلاق',
      readMore: 'عرض التفاصيل',
    },
    fr: {
      heading: 'Chaque Jour une Sagesse · Chaque Jour un Savoir',
      subheading: `${DAILY_INFO_FACTS.length} perles spirituelles, fiqh, faits du Coran et de l’histoire islamique`,
      todayBenefit: 'Sagesse du Jour',
      todayFact: 'Savoir du Jour',
      prevDay: 'Jour précédent',
      nextDay: 'Jour suivant',
      todayBtn: 'Aujourd’hui',
      allTab: 'Tout',
      benefitsTab: 'Sagesses',
      factsTab: 'Faits & Histoire',
      searchPlaceholder: 'Rechercher une sagesse ou un fait...',
      actionLabel: 'Application pratique',
      referenceLabel: 'Référence',
      copy: 'Copier',
      copied: 'Copié',
      close: 'Fermer',
      readMore: 'Détails',
    },
    en: {
      heading: 'Daily Benefit · Daily Islamic Fact',
      subheading: `${DAILY_INFO_FACTS.length} curated spiritual benefits, Fiqh gems, Quranic & historical facts`,
      todayBenefit: 'Benefit of the Day',
      todayFact: 'Fact of the Day',
      prevDay: 'Previous Day',
      nextDay: 'Next Day',
      todayBtn: 'Today',
      allTab: 'All',
      benefitsTab: 'Daily Benefits',
      factsTab: 'Islamic Facts',
      searchPlaceholder: 'Search benefits or facts...',
      actionLabel: 'Practical Takeaway',
      referenceLabel: 'Reference',
      copy: 'Copy',
      copied: 'Copied',
      close: 'Close',
      readMore: 'View Details',
    },
  }[language];

  return (
    <section className="space-y-6">
      {/* Daily Featured Pair Banner */}
      <div
        className="rounded-3xl p-6 sm:p-8 space-y-6"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
            >
              <Lightbulb className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {tLocal.heading}
              </h2>
              <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                {tLocal.subheading}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setDayOffset((d) => d - 1)}
              aria-label={tLocal.prevDay}
              className="min-h-[40px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {language === 'ar' ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
              <span>{tLocal.prevDay}</span>
            </button>
            <button
              type="button"
              onClick={() => setDayOffset(0)}
              className="min-h-[40px] px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
              style={{
                backgroundColor: dayOffset === 0 ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: dayOffset === 0 ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>{tLocal.todayBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => setDayOffset((d) => d + 1)}
              aria-label={tLocal.nextDay}
              className="min-h-[40px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <span>{tLocal.nextDay}</span>
              {language === 'ar' ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setManagerOpen(true)}
              className="min-h-[40px] px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-contrast)',
              }}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'تحديث وإدارة المحتوى' : 'Sync & Edit'}</span>
            </button>
          </div>
        </div>

        {/* Today's Pair Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {[
            { item: dailyPair.benefit, label: tLocal.todayBenefit, isGold: false },
            { item: dailyPair.fact, label: tLocal.todayFact, isGold: true },
          ].map(({ item, label, isGold }) => (
            <article
              key={`${item.id}-${dayOffset}`}
              className="rounded-2xl p-5 flex flex-col justify-between gap-4"
              style={{
                backgroundColor: isGold ? 'var(--gold-soft)' : 'var(--accent-soft)',
                border: `1px solid ${isGold ? 'var(--accent-gold)' : 'var(--accent-primary)'}`,
              }}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-xs font-bold flex items-center gap-1.5"
                    style={{ color: isGold ? 'var(--accent-gold)' : 'var(--accent-primary)' }}
                  >
                    {isGold ? <Compass className="w-4 h-4" /> : <Lightbulb className="w-4 h-4" />}
                    <span>{label}</span>
                  </span>
                  <span className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>
                    {item.category[language]}
                  </span>
                </div>

                <h3 className="text-lg font-bold leading-snug" style={{ color: 'var(--text-primary)' }}>
                  {item.title[language]}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {item.body[language]}
                </p>
                <div
                  className="p-3 rounded-xl text-xs font-medium leading-relaxed"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <strong style={{ color: isGold ? 'var(--accent-gold)' : 'var(--accent-primary)' }}>
                    {tLocal.actionLabel}:{' '}
                  </strong>
                  {item.actionOrLesson[language]}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2">
                <span className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                  {item.reference[language]}
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopy(item)}
                  className="min-h-[36px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 shrink-0"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {copiedId === item.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedId === item.id ? tLocal.copied : tLocal.copy}</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Filter & Archive Search */}
      <div
        className="rounded-3xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: tLocal.allTab, count: DAILY_INFO_FACTS.length },
              { id: 'benefit', label: tLocal.benefitsTab, count: DAILY_INFO_FACTS.filter((x) => x.kind === 'benefit').length },
              { id: 'fact', label: tLocal.factsTab, count: DAILY_INFO_FACTS.filter((x) => x.kind === 'fact').length },
            ] as const
          ).map((tab) => {
            const active = kindFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setKindFilter(tab.id)}
                className="min-h-[40px] px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2"
                style={{
                  backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                  color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                  border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                }}
              >
                <span>{tab.label}</span>
                <span className="tabular-nums opacity-85">({formatDigits(tab.count)})</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72">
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
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={tLocal.searchPlaceholder}
            className={`w-full min-h-[42px] py-2 rounded-xl text-sm outline-none ${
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

      {/* Cards Archive */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
        {filteredItems.map((item) => {
          const isFact = item.kind === 'fact';
          return (
            <article
              key={item.id}
              className="rounded-3xl p-5 flex flex-col justify-between gap-4"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-[11px] font-bold"
                    style={{ color: isFact ? 'var(--accent-gold)' : 'var(--accent-primary)' }}
                  >
                    {item.category[language]}
                  </span>
                  <span className="text-[11px] font-mono tabular-nums" style={{ color: 'var(--text-muted)' }}>
                    {item.id.toUpperCase()}
                  </span>
                </div>
                <h3 className="text-base font-bold leading-snug" style={{ color: 'var(--text-primary)' }}>
                  {item.title[language]}
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed line-clamp-3" style={{ color: 'var(--text-secondary)' }}>
                  {item.body[language]}
                </p>
              </div>

              <div
                className="pt-3 flex items-center justify-between gap-2"
                style={{ borderTop: '1px solid var(--border-subtle)' }}
              >
                <button
                  type="button"
                  onClick={() => setActiveItem(item)}
                  className="text-xs font-semibold flex items-center gap-1.5"
                  style={{ color: isFact ? 'var(--accent-gold)' : 'var(--accent-primary)' }}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{tLocal.readMore}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopy(item)}
                  aria-label={tLocal.copy}
                  className="min-h-[34px] px-2.5 rounded-xl text-xs font-semibold flex items-center gap-1"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {copiedId === item.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedId === item.id ? tLocal.copied : tLocal.copy}</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Synced / Added Online Elements */}
      {customElements.length > 0 && (
        <div
          className="rounded-3xl p-5 space-y-3"
          style={{ backgroundColor: 'var(--bg-surface)', border: '1.5px solid var(--accent-primary)' }}
        >
          <div className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--accent-primary)' }}>
            <Globe className="w-4 h-4" />
            <span>{language === 'ar' ? 'فوائد ومعلومات محدّثة عبر الإنترنت ومضافة يدوياً' : 'Synced & Custom Items'}</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {customElements.map((el) => (
              <article
                key={el.id}
                className="rounded-2xl p-4 space-y-1.5"
                style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold" style={{ color: 'var(--accent-gold)' }}>
                  <span>{el.tagAr}</span>
                  <span>{el.source}</span>
                </div>
                <h4 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{el.titleAr}</h4>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{el.bodyAr}</p>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title[language]}
          className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center p-2 pt-3 sm:p-5 sm:pt-6"
        >
          <div className="fixed inset-0 bg-black/55 backdrop-blur-xs" onClick={() => setActiveItem(null)} />
          <div
            className="relative z-10 w-full sm:max-w-xl rounded-3xl p-5 sm:p-7 space-y-4 mb-6"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--accent-gold)',
              boxShadow: '0 24px 60px rgba(0,0,0,0.32)',
            }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-bold" style={{ color: 'var(--accent-gold)' }}>
                  {activeItem.category[language]}
                </div>
                <h3 className="text-lg sm:text-xl font-bold mt-1" style={{ color: 'var(--text-primary)' }}>
                  {activeItem.title[language]}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                aria-label={tLocal.close}
                className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm sm:text-base leading-loose" style={{ color: 'var(--text-secondary)' }}>
              {activeItem.body[language]}
            </p>

            <div
              className="p-4 rounded-2xl text-xs sm:text-sm leading-relaxed"
              style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--text-primary)' }}
            >
              <strong style={{ color: 'var(--accent-gold)' }}>{tLocal.actionLabel}: </strong>
              {activeItem.actionOrLesson[language]}
            </div>

            <div className="flex items-center justify-between pt-2" style={{ borderTop: '1px solid var(--border-subtle)' }}>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {tLocal.referenceLabel}: {activeItem.reference[language]}
              </span>
              <button
                type="button"
                onClick={() => void handleCopy(activeItem)}
                className="min-h-[40px] px-4 rounded-xl text-xs font-semibold flex items-center gap-1.5"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-contrast)',
                }}
              >
                {copiedId === activeItem.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedId === activeItem.id ? tLocal.copied : tLocal.copy}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <OnlineContentManagerModal
        open={managerOpen}
        onClose={() => setManagerOpen(false)}
        language={language}
        sectionId="daily_info"
        sectionLabelAr="كل يوم فائدة وكل يوم معلومة"
        baseItems={DAILY_INFO_FACTS.map((x) => ({ id: x.id, titleAr: x.title.ar, subtitleAr: x.body.ar }))}
      />
    </section>
  );
};
