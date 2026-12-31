import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Layers,
  Loader2,
  RotateCcw,
  Search,
  Shield,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { Language } from '../types';
import {
  ARKAN_SECTIONS,
  AllahNameCategory,
  NAMES_OF_ALLAH_GEMS,
  NameOfAllahEntry,
  RUQYAH_SHARIYYAH_LIST,
} from '../data/arkansAndNames';
import { formatDigits, stripTashkeel } from '../data/adhkar';
import {
  RecitationSnapshot,
  getRecitationSnapshot,
  subscribeRecitation,
  toggleDhikrRecitation,
} from '../utils/dhikrRecitation';
import { useHistoryBackStep } from '../utils/appHistory';
import { scrollToViewportTop } from '../utils/scrollTop';
import { SectionListManager } from './SectionListManager';
import {
  SectionListPreference,
  applySectionListPref,
  loadSectionListPref,
} from '../utils/sectionListPrefs';

interface ArkanAndNamesViewProps {
  language: Language;
  mode: 'arkan' | 'names_ruqyah';
  canManageVisibility?: boolean;
}

export const ArkanAndNamesView: React.FC<ArkanAndNamesViewProps> = ({
  language,
  mode,
  canManageVisibility = false,
}) => {
  const [selectedSectionId, setSelectedSectionId] = useState<string>(ARKAN_SECTIONS[0].id);
  const [checkedPillars, setCheckedPillars] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('maalem_arkan_checked');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [subMode, setSubMode] = useState<'names' | 'ruqyah'>('names');
  const [nameCategory, setNameCategory] = useState<'all' | AllahNameCategory>('all');
  const [nameSearch, setNameSearch] = useState<string>('');
  const [selectedNameDetail, setSelectedNameDetail] = useState<NameOfAllahEntry | null>(null);
  const [memorizedNames, setMemorizedNames] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('maalem_names99_memorized');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [ruqyahCounts, setRuqyahCounts] = useState<Record<string, number>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [recitationState, setRecitationState] = useState<RecitationSnapshot>(getRecitationSnapshot);
  const [arkanListPref, setArkanListPref] = useState<SectionListPreference>(() =>
    loadSectionListPref('corner_arkan_sections')
  );
  const [ruqyahListPref, setRuqyahListPref] = useState<SectionListPreference>(() =>
    loadSectionListPref('corner_ruqyah_items')
  );

  useHistoryBackStep(Boolean(selectedNameDetail), () => setSelectedNameDetail(null));
  useHistoryBackStep(subMode === 'ruqyah', () => {
    setSubMode('names');
    scrollToViewportTop();
  });

  useEffect(() => subscribeRecitation(setRecitationState), []);

  useEffect(() => {
    try {
      localStorage.setItem('maalem_arkan_checked', JSON.stringify(checkedPillars));
    } catch {
      // ignore storage errors
    }
  }, [checkedPillars]);

  useEffect(() => {
    try {
      localStorage.setItem('maalem_names99_memorized', JSON.stringify(memorizedNames));
    } catch {
      // ignore
    }
  }, [memorizedNames]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedNameDetail(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const visibleArkanSections = useMemo(
    () => applySectionListPref(ARKAN_SECTIONS, arkanListPref),
    [arkanListPref]
  );

  const activeSection = useMemo(
    () => visibleArkanSections.find((s) => s.id === selectedSectionId) ?? visibleArkanSections[0] ?? ARKAN_SECTIONS[0],
    [visibleArkanSections, selectedSectionId]
  );

  const filteredNames = useMemo(() => {
    const q = stripTashkeel(nameSearch.trim());
    return NAMES_OF_ALLAH_GEMS.filter((entry) => {
      if (nameCategory !== 'all' && entry.category !== nameCategory) return false;
      if (!q) return true;
      const hay = stripTashkeel(
        `${entry.number ?? 0} ${entry.arabicName} ${entry.transliteration} ${entry.meaning[language]} ${entry.detailedExplanation?.[language] ?? ''}`
      );
      return hay.includes(q);
    });
  }, [nameCategory, nameSearch, language]);

  const toggleChecked = (id: string) => {
    setCheckedPillars((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleMemorizedName = (id: string) => {
    setMemorizedNames((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 1800);
    } catch {
      // ignore
    }
  };

  const labels = {
    ar: {
      arkanHeading: 'ركن أركان الإسلام والإيمان والعبادات وشروط الصلاة',
      arkanSubheading: 'يحتوي على: أركان الإسلام، أركان الإيمان، شروط وأركان وواجبات الصلاة، مبطلات الصلاة، أركان الوضوء، أركان الحج، وأركان التوبة والأعمال القلبية',
      studiedCount: 'تمت مراجعته وتطبيقه:',
      evidenceLabel: 'الدليل من الكتاب والسنة:',
      benefitLabel: 'الثمرة العملية للمسلم:',
      markStudied: 'فهمتُه وأعمل به',
      studiedDone: 'تم الإتقان ✓',
      namesTab: 'أسماء الله الحسنى (٩٩)',
      ruqyahTab: 'الرقية الشرعية الصحيحة',
      namesHeading: 'أسماء الله الحسنى التسعة والتسعون وشرحها',
      namesSubheading: '«ولله الأسماء الحسنى فادعوه بها» — شرح مفصل، دليل قرآني أو نبوي، وتطبيق في الدعاء',
      ruqyahHeading: 'الرقية الشرعية من القرآن والسنة',
      ruqyahSubheading: 'آيات وأدعية نبوية صحيحة للتحصين والسكينة والشفاء بإذن الله',
      duaUsageLabel: 'الدعاء بهذا الاسم:',
      explanationLabel: 'الشرح والتأمل الإيماني:',
      memorizedLabel: 'حفظتُ الاسم وفهمت معناه',
      memorizedDone: 'محفوظ ✓',
      memorizedProgress: 'المحفوظ:',
      searchNamesPlaceholder: 'ابحث عن اسم من أسماء الله أو معناه (مثل: اللطيف، الشافي، الصمد)...',
      readMoreBtn: 'الشرح الكامل والدليل',
      copyBtn: 'نسخ',
      copiedBtn: 'تم النسخ',
      listenBtn: 'استماع',
      stopBtn: 'إيقاف',
      loadingBtn: 'جارٍ التحضير...',
      repeatWord: 'التكرار:',
      countWord: 'قراءة',
      resetBtn: 'تصفير',
      cats: {
        all: 'الكل (٩٩)',
        mercy: 'الرحمة واللطف',
        majesty: 'العظمة والملك',
        knowledge: 'العلم والحكمة',
        provision: 'الرزق والفتح',
        forgiveness: 'المغفرة والعفو',
        nearness: 'القرب والهداية',
      },
    },
    fr: {
      arkanHeading: 'Listes des Piliers et Fondements de l’Islam',
      arkanSubheading: 'Sept listes structurées couvrant Islam, Foi, Prière, Wudu, Hajj, Repentir et Cœur',
      studiedCount: 'Appris et appliqué :',
      evidenceLabel: 'Preuve du Coran & Sunnah :',
      benefitLabel: 'Mise en pratique :',
      markStudied: 'Marquer comme maîtrisé',
      studiedDone: 'Maîtrisé ✓',
      namesTab: '99 Noms d’Allah',
      ruqyahTab: 'Roqya Légiférée',
      namesHeading: 'Les 99 Plus Beaux Noms d’Allah & Explications',
      namesSubheading: '« C’est à Allah qu’appartiennent les noms les plus beaux. Invoquez-Le par ces noms »',
      ruqyahHeading: 'La Roqya Légiférée du Coran et de la Sunnah',
      ruqyahSubheading: 'Versets et invocations authentiques pour la protection et la guérison par la permission d’Allah',
      duaUsageLabel: 'Invocation par ce Nom :',
      explanationLabel: 'Explication & Méditation :',
      memorizedLabel: 'Nom appris et médité',
      memorizedDone: 'Mémorisé ✓',
      memorizedProgress: 'Mémorisés :',
      searchNamesPlaceholder: 'Rechercher un Nom d’Allah ou un sens...',
      readMoreBtn: 'Explication & Preuve',
      copyBtn: 'Copier',
      copiedBtn: 'Copié',
      listenBtn: 'Écouter',
      stopBtn: 'Arrêter',
      loadingBtn: 'Chargement...',
      repeatWord: 'Répétitions :',
      countWord: 'Compter',
      resetBtn: 'Réinitialiser',
      cats: {
        all: 'Tous (99)',
        mercy: 'Miséricorde',
        majesty: 'Souveraineté',
        knowledge: 'Savoir & Sagesse',
        provision: 'Subsistance',
        forgiveness: 'Pardon',
        nearness: 'Proximité & Guidée',
      },
    },
    en: {
      arkanHeading: 'Comprehensive Lists of Islamic Pillars',
      arkanSubheading: 'Seven structured guides for Islam, Iman, Prayer, Wudu, Hajj, Repentance, and Heart Deeds',
      studiedCount: 'Reviewed & practiced:',
      evidenceLabel: 'Quran & Sunnah Evidence:',
      benefitLabel: 'Practical Action:',
      markStudied: 'Mark as Mastered',
      studiedDone: 'Mastered ✓',
      namesTab: '99 Names of Allah',
      ruqyahTab: 'Prophetic Ruqyah',
      namesHeading: 'All 99 Beautiful Names of Allah & Explanations',
      namesSubheading: '"And to Allah belong the best names, so invoke Him by them" — Meaning, proof & Dua guidance',
      ruqyahHeading: 'Authentic Ruqyah from the Quran & Sunnah',
      ruqyahSubheading: 'Verified verses and Prophetic supplications for protection, healing, and peace',
      duaUsageLabel: 'Invoke Allah by this Name:',
      explanationLabel: 'Detailed Explanation & Reflection:',
      memorizedLabel: 'Mark as Learned',
      memorizedDone: 'Learned ✓',
      memorizedProgress: 'Learned:',
      searchNamesPlaceholder: 'Search any of the 99 Names or meanings...',
      readMoreBtn: 'Full Explanation & Proof',
      copyBtn: 'Copy',
      copiedBtn: 'Copied',
      listenBtn: 'Listen',
      stopBtn: 'Stop',
      loadingBtn: 'Loading...',
      repeatWord: 'Repeat:',
      countWord: 'Count',
      resetBtn: 'Reset',
      cats: {
        all: 'All (99)',
        mercy: 'Mercy & Gentleness',
        majesty: 'Majesty & Sovereignty',
        knowledge: 'Knowledge & Wisdom',
        provision: 'Provision & Granting',
        forgiveness: 'Forgiveness',
        nearness: 'Nearness & Guidance',
      },
    },
  }[language];

  if (mode === 'arkan') {
    const sectionDoneCount = activeSection.items.filter((i) =>
      checkedPillars.includes(i.id)
    ).length;

    return (
      <div className="space-y-5">
        {/* Top Section Header + Section Selector Tabs */}
        <div
          className="rounded-3xl p-5 sm:p-6 space-y-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span
                className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
              >
                <Layers className="w-5 h-5" />
              </span>
              <div>
                <h2 className="font-arabic-serif text-lg sm:text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                  {labels.arkanHeading}
                </h2>
                <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                  {labels.arkanSubheading}
                </p>
              </div>
            </div>

            <div
              className="px-3.5 py-2 rounded-2xl text-xs font-bold tabular-nums"
              style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
            >
              {labels.studiedCount} {formatDigits(sectionDoneCount)} / {formatDigits(activeSection.items.length)}
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {visibleArkanSections.map((sec) => {
              const active = sec.id === activeSection.id;
              const doneInSec = sec.items.filter((it) => checkedPillars.includes(it.id)).length;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setSelectedSectionId(sec.id)}
                  className="min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 flex items-center gap-2 transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                    color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                    border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                  }}
                >
                  <span>{sec.title[language]}</span>
                  <span className="text-[11px] opacity-85 tabular-nums">
                    ({formatDigits(doneInSec)}/{formatDigits(sec.items.length)})
                  </span>
                </button>
              );
            })}
          </div>

          <SectionListManager
            scopeKey="corner_arkan_sections"
            language={language}
            title={{ ar: 'أقسام الركن', fr: 'des Piliers', en: 'Pillars Sections' }}
            items={ARKAN_SECTIONS.map((s) => ({ id: s.id, label: s.title[language] }))}
            onPrefChange={setArkanListPref}
            canManageVisibility={canManageVisibility}
          />
        </div>

        {/* Active Arkan List Subtitle */}
        <div
          className="rounded-2xl px-4 py-3 text-xs sm:text-sm font-medium flex items-center gap-2.5"
          style={{
            backgroundColor: 'var(--gold-soft)',
            color: 'var(--text-primary)',
            border: '1px solid var(--accent-gold)',
          }}
        >
          <BookOpen className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-gold)' }} />
          <span>{activeSection.subtitle[language]}</span>
        </div>

        {/* Structured Pillars Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
          {activeSection.items.map((item, idx) => {
            const isChecked = checkedPillars.includes(item.id);
            return (
              <article
                key={item.id}
                className="rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-4 transition-all"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: `1.5px solid ${isChecked ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold tabular-nums shrink-0"
                        style={{
                          backgroundColor: isChecked ? 'var(--accent-primary)' : 'var(--gold-soft)',
                          color: isChecked ? 'var(--accent-contrast)' : 'var(--accent-gold)',
                        }}
                      >
                        {formatDigits(idx + 1)}
                      </span>
                      <h3 className="font-arabic-serif text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                        {item.title[language]}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        void handleCopy(
                          item.id,
                          `${item.title[language]}\n${item.explanation[language]}\n${item.evidence[language]}`
                        )
                      }
                      aria-label={labels.copyBtn}
                      className="min-h-[36px] px-2.5 rounded-xl text-xs font-semibold flex items-center gap-1 shrink-0"
                      style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-secondary)' }}
                    >
                      {copiedId === item.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {item.explanation[language]}
                  </p>

                  <div
                    className="p-3.5 rounded-2xl text-xs font-arabic-serif leading-relaxed"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                  >
                    <strong style={{ color: 'var(--accent-primary)' }}>{labels.evidenceLabel} </strong>
                    {item.evidence[language]}
                  </div>

                  <div
                    className="p-3.5 rounded-2xl text-xs leading-relaxed"
                    style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--text-primary)' }}
                  >
                    <strong style={{ color: 'var(--accent-gold)' }}>{labels.benefitLabel} </strong>
                    {item.practicalBenefit[language]}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleChecked(item.id)}
                  className="w-full min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors"
                  style={{
                    backgroundColor: isChecked ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                    color: isChecked ? 'var(--accent-contrast)' : 'var(--text-primary)',
                    border: `1px solid ${isChecked ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                  }}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isChecked ? labels.studiedDone : labels.markStudied}</span>
                </button>
              </article>
            );
          })}

          {arkanListPref.customItems.map((c) => (
            <article
              key={c.id}
              className="rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-3"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1.5px solid var(--accent-gold)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-arabic-serif text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                    {c.title}
                  </h3>
                  {c.subtitle && (
                    <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-bold" style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}>
                      {c.subtitle}
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {c.body}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  }

  // Mode: names_ruqyah
  const categoryList: { id: 'all' | AllahNameCategory; label: string }[] = [
    { id: 'all', label: labels.cats.all },
    { id: 'mercy', label: labels.cats.mercy },
    { id: 'majesty', label: labels.cats.majesty },
    { id: 'knowledge', label: labels.cats.knowledge },
    { id: 'provision', label: labels.cats.provision },
    { id: 'forgiveness', label: labels.cats.forgiveness },
    { id: 'nearness', label: labels.cats.nearness },
  ];

  return (
    <div className="space-y-5">
      {/* Sub-mode Toggle Bar */}
      <div
        className="rounded-3xl p-5 sm:p-6 space-y-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
            >
              {subMode === 'names' ? <BookOpen className="w-5 h-5" /> : <Shield className="w-5 h-5" />}
            </span>
            <div>
              <h2 className="font-arabic-serif text-lg sm:text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {subMode === 'names' ? labels.namesHeading : labels.ruqyahHeading}
              </h2>
              <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                {subMode === 'names' ? labels.namesSubheading : labels.ruqyahSubheading}
              </p>
            </div>
          </div>

          <div
            className="inline-flex items-center gap-1.5 p-1.5 rounded-2xl shrink-0"
            style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
          >
            <button
              type="button"
              onClick={() => setSubMode('names')}
              className="min-h-[44px] px-4 py-1.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors"
              style={{
                backgroundColor: subMode === 'names' ? 'var(--accent-primary)' : 'transparent',
                color: subMode === 'names' ? 'var(--accent-contrast)' : 'var(--text-secondary)',
              }}
            >
              <BookOpen className="w-4 h-4" />
              <span>{labels.namesTab}</span>
            </button>
            <button
              type="button"
              onClick={() => setSubMode('ruqyah')}
              className="min-h-[44px] px-4 py-1.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors"
              style={{
                backgroundColor: subMode === 'ruqyah' ? 'var(--accent-primary)' : 'transparent',
                color: subMode === 'ruqyah' ? 'var(--accent-contrast)' : 'var(--text-secondary)',
              }}
            >
              <Shield className="w-4 h-4" />
              <span>{labels.ruqyahTab} ({formatDigits(RUQYAH_SHARIYYAH_LIST.length)})</span>
            </button>
          </div>
        </div>

        {subMode === 'names' && (
          <div className="space-y-3 pt-3" style={{ borderTop: '1px solid var(--border-subtle)' }}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 absolute top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{
                    color: 'var(--text-muted)',
                    right: language === 'ar' ? '12px' : undefined,
                    left: language !== 'ar' ? '12px' : undefined,
                  }}
                />
                <input
                  type="search"
                  value={nameSearch}
                  onChange={(e) => setNameSearch(e.target.value)}
                  placeholder={labels.searchNamesPlaceholder}
                  aria-label={labels.searchNamesPlaceholder}
                  className={`w-full min-h-[44px] py-2 rounded-xl text-xs sm:text-sm outline-none ${
                    language === 'ar' ? 'pr-9 pl-4' : 'pl-9 pr-4'
                  }`}
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                />
              </div>

              <div
                className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold tabular-nums flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
              >
                {labels.memorizedProgress} {formatDigits(memorizedNames.length)} / {formatDigits(NAMES_OF_ALLAH_GEMS.length)}
              </div>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {categoryList.map((cat) => {
                const active = nameCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setNameCategory(cat.id)}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--gold-soft)' : 'var(--bg-surface-alt)',
                      color: active ? 'var(--accent-gold)' : 'var(--text-secondary)',
                      border: `1px solid ${active ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
                    }}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {subMode === 'ruqyah' && (
          <SectionListManager
            scopeKey="corner_ruqyah_items"
            language={language}
            title={{ ar: 'قائمة الرقية', fr: 'de Roqya', en: 'Ruqyah List' }}
            items={RUQYAH_SHARIYYAH_LIST.map((r) => ({ id: r.id, label: r.title[language] }))}
            onPrefChange={setRuqyahListPref}
            canManageVisibility={canManageVisibility}
          />
        )}
      </div>

      {subMode === 'names' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
          {filteredNames.map((entry) => {
            const memorized = memorizedNames.includes(entry.id);
            return (
              <article
                key={entry.id}
                className="rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-4 transition-all"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: `1.5px solid ${memorized ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="px-2.5 py-1 rounded-xl text-[11px] font-bold tabular-nums"
                      style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
                    >
                      #{formatDigits(entry.number ?? 0)} · {labels.cats[entry.category ?? 'mercy']}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        void handleCopy(
                          entry.id,
                          `${entry.arabicName} — ${entry.meaning[language]}\n${entry.detailedExplanation?.[language] ?? ''}\n${entry.evidence ?? ''}\n${entry.duaUsage[language]}`
                        )
                      }
                      className="min-h-[36px] px-2.5 rounded-xl text-xs font-semibold flex items-center gap-1"
                      style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-secondary)' }}
                    >
                      {copiedId === entry.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedId === entry.id ? labels.copiedBtn : labels.copyBtn}</span>
                    </button>
                  </div>

                  <div className="text-center py-2">
                    <h3
                      dir="rtl"
                      className="font-arabic-serif text-2xl sm:text-3xl font-bold"
                      style={{ color: 'var(--accent-primary)' }}
                    >
                      {entry.arabicName}
                    </h3>
                    <div className="text-xs font-medium mt-1" style={{ color: 'var(--text-muted)' }}>
                      {entry.transliteration}
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm font-bold leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                    {entry.meaning[language]}
                  </p>

                  <p className="text-xs leading-relaxed line-clamp-3" style={{ color: 'var(--text-secondary)' }}>
                    {entry.detailedExplanation?.[language] ?? entry.meaning[language]}
                  </p>
                </div>

                <div className="space-y-2 pt-2" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                  <div
                    className="p-3 rounded-2xl text-xs leading-relaxed"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-secondary)' }}
                  >
                    <strong style={{ color: 'var(--accent-gold)' }}>{labels.duaUsageLabel} </strong>
                    {entry.duaUsage[language]}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedNameDetail(entry)}
                      className="flex-1 min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                      style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>{labels.readMoreBtn}</span>
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleMemorizedName(entry.id)}
                      aria-pressed={memorized}
                      className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                      style={{
                        backgroundColor: memorized ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                        color: memorized ? 'var(--accent-contrast)' : 'var(--text-primary)',
                      }}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{memorized ? labels.memorizedDone : labels.memorizedLabel}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
          {RUQYAH_SHARIYYAH_LIST.map((rq) => {
            const count = ruqyahCounts[rq.id] || 0;
            const done = count >= rq.repeatCount;
            const isThisAudio = recitationState.activeDhikrId === rq.id;
            const status = isThisAudio ? recitationState.status : 'idle';

            return (
              <article
                key={rq.id}
                className="rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-4"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: `1.5px solid ${done ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-arabic-serif text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                      {rq.title[language]}
                    </h3>
                    <span
                      className="px-2.5 py-1 rounded-xl text-[11px] font-bold"
                      style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
                    >
                      {labels.repeatWord} {formatDigits(rq.repeatCount)}
                    </span>
                  </div>

                  <p
                    dir="rtl"
                    className="font-arabic-serif text-lg sm:text-xl leading-[2.0] text-right p-4 rounded-2xl"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                  >
                    {rq.arabicText}
                  </p>

                  <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {rq.source[language]}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void toggleDhikrRecitation(rq.id, rq.arabicText, '')}
                      className="min-h-[44px] px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
                      style={{
                        backgroundColor: status === 'playing' ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                        color: status === 'playing' ? 'var(--accent-contrast)' : 'var(--text-primary)',
                      }}
                    >
                      {status === 'loading' ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : status === 'playing' ? (
                        <Square className="w-3.5 h-3.5" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {status === 'loading'
                          ? labels.loadingBtn
                          : status === 'playing'
                            ? labels.stopBtn
                            : labels.listenBtn}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleCopy(rq.id, `${rq.title[language]}\n${rq.arabicText}`)}
                      className="min-h-[44px] px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1"
                      style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-secondary)' }}
                    >
                      {copiedId === rq.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedId === rq.id ? labels.copiedBtn : labels.copyBtn}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    {count > 0 && (
                      <button
                        type="button"
                        onClick={() => setRuqyahCounts((prev) => ({ ...prev, [rq.id]: 0 }))}
                        aria-label={labels.resetBtn}
                        className="min-h-[44px] w-11 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-secondary)' }}
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        setRuqyahCounts((prev) => ({
                          ...prev,
                          [rq.id]: Math.min(rq.repeatCount, (prev[rq.id] || 0) + 1),
                        }))
                      }
                      className="min-h-[44px] px-4 py-1.5 rounded-xl text-xs font-bold tabular-nums"
                      style={{
                        backgroundColor: done ? 'var(--accent-primary)' : 'var(--gold-soft)',
                        color: done ? 'var(--accent-contrast)' : 'var(--accent-gold)',
                      }}
                    >
                      {labels.countWord} ({formatDigits(count)} / {formatDigits(rq.repeatCount)})
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
          {ruqyahListPref.customItems.map((c) => (
            <article
              key={c.id}
              className="rounded-3xl p-5 sm:p-6 space-y-2"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1.5px solid var(--accent-gold)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-arabic-serif text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                  {c.title}
                </h3>
                {c.subtitle && (
                  <span className="text-[11px] font-bold" style={{ color: 'var(--accent-gold)' }}>
                    {c.subtitle}
                  </span>
                )}
              </div>
              <p className="text-sm leading-loose font-arabic-serif" style={{ color: 'var(--text-secondary)' }}>
                {c.body}
              </p>
            </article>
          ))}
        </div>
      )}

      {/* Detailed Modal for any of the 99 Beautiful Names of Allah */}
      {selectedNameDetail && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedNameDetail.arabicName}
          className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center p-2 pt-3 sm:p-5 sm:pt-6"
        >
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
            onClick={() => setSelectedNameDetail(null)}
          />
          <div
            className="relative z-10 w-full sm:max-w-xl max-h-[88vh] flex flex-col rounded-3xl overflow-hidden mb-6"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1.5px solid var(--accent-gold)',
              boxShadow: '0 24px 64px rgba(0,0,0,0.4)',
            }}
          >
            <div
              className="px-5 py-4 flex items-center justify-between gap-3 shrink-0"
              style={{ borderBottom: '1px solid var(--border-subtle)' }}
            >
              <div className="flex items-center gap-2">
                <span
                  className="px-2.5 py-1 rounded-xl text-xs font-bold tabular-nums"
                  style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
                >
                  #{formatDigits(selectedNameDetail.number ?? 0)}
                </span>
                <span className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
                  {selectedNameDetail.transliteration}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNameDetail(null)}
                aria-label="Close"
                className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
              <div className="text-center py-2">
                <h3
                  dir="rtl"
                  className="font-arabic-serif text-3xl sm:text-4xl font-bold"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  {selectedNameDetail.arabicName}
                </h3>
                <p className="mt-2 text-sm sm:text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                  {selectedNameDetail.meaning[language]}
                </p>
              </div>

              <div
                className="p-4 rounded-2xl space-y-1.5 text-xs sm:text-sm leading-relaxed"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-secondary)' }}
              >
                <div className="font-bold" style={{ color: 'var(--accent-primary)' }}>
                  {labels.explanationLabel}
                </div>
                <p>{selectedNameDetail.detailedExplanation?.[language] ?? selectedNameDetail.meaning[language]}</p>
              </div>

              {selectedNameDetail.evidence && (
                <div
                  className="p-4 rounded-2xl space-y-1.5 text-xs sm:text-sm font-arabic-serif leading-relaxed"
                  style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--text-primary)' }}
                >
                  <div className="font-sans font-bold text-xs" style={{ color: 'var(--accent-gold)' }}>
                    {labels.evidenceLabel}
                  </div>
                  <p>{selectedNameDetail.evidence}</p>
                </div>
              )}

              <div
                className="p-4 rounded-2xl space-y-1 text-xs sm:text-sm leading-relaxed"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--accent-primary)',
                }}
              >
                <div className="font-bold" style={{ color: 'var(--accent-primary)' }}>
                  {labels.duaUsageLabel}
                </div>
                <p className="font-arabic-serif text-base font-bold">{selectedNameDetail.duaUsage[language]}</p>
              </div>
            </div>

            <div
              className="px-5 py-3.5 flex items-center justify-between gap-2 shrink-0"
              style={{ borderTop: '1px solid var(--border-subtle)' }}
            >
              <button
                type="button"
                onClick={() =>
                  void handleCopy(
                    `modal-${selectedNameDetail.id}`,
                    `${selectedNameDetail.arabicName} — ${selectedNameDetail.meaning[language]}\n${selectedNameDetail.detailedExplanation?.[language] ?? ''}\n${selectedNameDetail.evidence ?? ''}\n${selectedNameDetail.duaUsage[language]}`
                  )
                }
                className="min-h-[44px] px-4 rounded-xl text-xs font-bold flex items-center gap-1.5"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
              >
                {copiedId === `modal-${selectedNameDetail.id}` ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedId === `modal-${selectedNameDetail.id}` ? labels.copiedBtn : labels.copyBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleMemorizedName(selectedNameDetail.id)}
                className="min-h-[44px] px-4 rounded-xl text-xs font-bold flex items-center gap-1.5"
                style={{
                  backgroundColor: memorizedNames.includes(selectedNameDetail.id)
                    ? 'var(--accent-primary)'
                    : 'var(--gold-soft)',
                  color: memorizedNames.includes(selectedNameDetail.id)
                    ? 'var(--accent-contrast)'
                    : 'var(--accent-gold)',
                }}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {memorizedNames.includes(selectedNameDetail.id)
                    ? labels.memorizedDone
                    : labels.memorizedLabel}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
