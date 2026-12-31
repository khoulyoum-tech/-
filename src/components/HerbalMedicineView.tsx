import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  FlaskConical,
  Leaf,
  Maximize2,
  Search,
  X,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits, stripTashkeel } from '../data/adhkar';
import {
  HERBAL_MEDICINE_ITEMS,
  HERB_CATEGORY_LABELS,
  HerbCategoryId,
  MedicinalHerbItem,
} from '../data/herbalAndPropheticMedicine';
import { useHistoryBackStep } from '../utils/appHistory';

interface HerbalMedicineViewProps {
  language: Language;
}

const CATEGORIES: HerbCategoryId[] = [
  'all',
  'digestion',
  'immunity',
  'nerves',
  'heart',
  'skin',
  'joints',
];

export const HerbalMedicineView: React.FC<HerbalMedicineViewProps> = ({ language }) => {
  const [selectedCategory, setSelectedCategory] = useState<HerbCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedHerb, setSelectedHerb] = useState<MedicinalHerbItem | null>(null);

  useHistoryBackStep(Boolean(selectedHerb), () => setSelectedHerb(null));

  const filteredHerbs = useMemo(() => {
    const q = stripTashkeel(searchQuery.trim());
    return HERBAL_MEDICINE_ITEMS.filter((herb) => {
      if (selectedCategory !== 'all' && herb.category !== selectedCategory) return false;
      if (!q) return true;
      const haystack = stripTashkeel(
        `${herb.name[language]} ${herb.name.ar} ${herb.latinName} ${herb.summary[language]} ${herb.activeCompounds[language]} ${herb.benefits[language].join(' ')}`
      );
      return haystack.includes(q);
    });
  }, [selectedCategory, searchQuery, language]);

  return (
    <section className="space-y-6">
      {/* Botanical Hero */}
      <div
        className="rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #114232 0%, #1F6E4A 58%, #4C8C4A 100%)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-13 h-13 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0 text-emerald-200">
              <Leaf className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-emerald-200">
                {language === 'ar'
                  ? `أطلس النباتات الطبية · ${formatDigits(HERBAL_MEDICINE_ITEMS.length)} عشبة موثقة`
                  : language === 'fr'
                    ? `Encyclopédie Phytothérapie · ${HERBAL_MEDICINE_ITEMS.length} plantes`
                    : `Herbal Encyclopedia · ${HERBAL_MEDICINE_ITEMS.length} Medicinal Plants`}
              </div>
              <h2 className="font-arabic-serif text-2xl sm:text-3xl font-bold">
                {language === 'ar'
                  ? 'موسوعة التداوي بالأعشاب الطبيعية'
                  : language === 'fr'
                    ? 'Phytothérapie & Plantes Médicinales'
                    : 'Herbal Medicine Encyclopedia'}
              </h2>
              <p className="text-xs sm:text-sm text-white/85 max-w-2xl leading-relaxed">
                {language === 'ar'
                  ? 'دليل شامل للمركبات الفعالة، الفوائد الصحية المثبتة، طرق التحضير والجرعة الآمنة، وموانع الاستعمال لكل عشبة'
                  : language === 'fr'
                    ? 'Composés actifs, bienfaits détaillés, mode de préparation, posologie et précautions d’emploi'
                    : 'Active phytochemicals, therapeutic benefits, preparation instructions, dosages, and safety precautions'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Medical Safety Disclaimer */}
      <div
        className="rounded-2xl p-4 flex items-start gap-3 text-xs sm:text-sm"
        style={{
          backgroundColor: 'var(--gold-soft)',
          border: '1px solid var(--accent-gold)',
          color: 'var(--text-primary)',
        }}
      >
        <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--accent-gold)' }} />
        <p className="leading-relaxed">
          {language === 'ar'
            ? 'تنبيه معرفي مهم: هذه المعلومات تثقيفية مستمدة من علم العقاقير والتداوي بالأعشاب، ولا تغني عن استشارة الطبيب المختص خاصة للحوامل والمرضى المزمنين ومن يتناولون أدوية دائمة.'
            : language === 'fr'
              ? 'Information éducative : consultez votre médecin avant toute cure si vous êtes enceinte ou suivez un traitement médical.'
              : 'Educational reference only: consult a qualified physician before therapeutic herbal use during pregnancy or chronic prescriptions.'}
        </p>
      </div>

      {/* Search & Categories */}
      <div
        className="rounded-3xl p-4 sm:p-5 space-y-3"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="relative">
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
            placeholder={
              language === 'ar'
                ? 'ابحث باسم العشبة، الفائدة (قولون، ضغط، نوم، سعال) أو المادة الفعالة...'
                : language === 'fr'
                  ? 'Rechercher une plante, un bienfait ou un composé...'
                  : 'Search herb name, benefit, or active compound...'
            }
            className={`w-full min-h-[44px] py-2 rounded-xl text-sm outline-none ${
              language === 'ar' ? 'pr-10 pl-4' : 'pl-10 pr-4'
            }`}
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
            }}
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            const count =
              cat === 'all'
                ? HERBAL_MEDICINE_ITEMS.length
                : HERBAL_MEDICINE_ITEMS.filter((h) => h.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className="min-h-[36px] px-3.5 py-1 rounded-xl text-xs font-bold transition-colors"
                style={{
                  backgroundColor: active ? '#1F6E4A' : 'var(--bg-surface-alt)',
                  color: active ? '#FFFFFF' : 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {HERB_CATEGORY_LABELS[cat][language]} ({formatDigits(count)})
              </button>
            );
          })}
        </div>
      </div>

      {/* Herbs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredHerbs.map((herb) => (
          <article
            key={herb.id}
            className="rounded-3xl p-5 flex flex-col justify-between gap-3.5 transition-shadow hover:shadow-lg"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1.5px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span
                    className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-lg"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
                  >
                    {HERB_CATEGORY_LABELS[herb.category][language]}
                  </span>
                  <h3 className="mt-1.5 font-arabic-serif text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                    {herb.name[language]}
                  </h3>
                  <div className="text-[11px] italic" style={{ color: 'var(--text-muted)' }} dir="ltr">
                    {herb.latinName}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedHerb(herb)}
                  aria-label={herb.name[language]}
                  className="min-h-[36px] min-w-[36px] rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--accent-primary)' }}
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {herb.summary[language]}
              </p>

              <div
                className="p-3 rounded-2xl text-xs space-y-1"
                style={{ backgroundColor: 'var(--bg-surface-alt)' }}
              >
                <div className="font-bold flex items-center gap-1.5" style={{ color: 'var(--accent-primary)' }}>
                  <FlaskConical className="w-3.5 h-3.5" />
                  <span>{language === 'ar' ? 'المركبات الفعالة:' : 'Active Compounds:'}</span>
                </div>
                <div style={{ color: 'var(--text-primary)' }}>{herb.activeCompounds[language]}</div>
              </div>

              <ul className="space-y-1 text-xs" style={{ color: 'var(--text-primary)' }}>
                {herb.benefits[language].slice(0, 3).map((b, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span style={{ color: '#1F6E4A' }}>•</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-3 flex items-center justify-between gap-2" style={{ borderTop: '1px solid var(--border-subtle)' }}>
              <span className="text-[11px] font-semibold truncate" style={{ color: 'var(--text-muted)' }}>
                {herb.dosage[language]}
              </span>
              <button
                type="button"
                onClick={() => setSelectedHerb(herb)}
                className="min-h-[36px] px-3 py-1 rounded-xl text-xs font-bold shrink-0"
                style={{ backgroundColor: '#1F6E4A', color: '#FFFFFF' }}
              >
                {language === 'ar' ? 'التفاصيل والتحضير' : language === 'fr' ? 'Fiche complète' : 'Full Guide'}
              </button>
            </div>
          </article>
        ))}
      </div>

      {filteredHerbs.length === 0 && (
        <div
          className="rounded-3xl p-8 text-center text-sm"
          style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-muted)' }}
        >
          {language === 'ar' ? 'لا توجد عشبة مطابقة لبحثك حالياً.' : 'No matching herb found.'}
        </div>
      )}

      {/* Detail Modal */}
      {selectedHerb && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center p-2 pt-3 sm:p-5 sm:pt-6"
          role="dialog"
          aria-modal="true"
          aria-label={selectedHerb.name[language]}
        >
          <div className="fixed inset-0 bg-black/55 backdrop-blur-xs" onClick={() => setSelectedHerb(null)} />
          <div
            className="relative z-10 w-full sm:max-w-2xl rounded-3xl p-5 sm:p-7 space-y-4 mb-6"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1.5px solid #1F6E4A',
              boxShadow: '0 24px 64px rgba(0, 0, 0, 0.35)',
            }}
          >
            <div className="flex items-start justify-between gap-3 pb-3" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              <div>
                <div className="text-xs font-bold" style={{ color: '#1F6E4A' }}>
                  {HERB_CATEGORY_LABELS[selectedHerb.category][language]} · <span className="italic" dir="ltr">{selectedHerb.latinName}</span>
                </div>
                <h3 className="mt-1 font-arabic-serif text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                  {selectedHerb.name[language]}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedHerb(null)}
                aria-label="Close"
                className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {selectedHerb.summary[language]}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div className="p-3.5 rounded-2xl" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                <div className="font-bold mb-1" style={{ color: 'var(--accent-primary)' }}>
                  {language === 'ar' ? 'الجزء المستعمل' : 'Part Used'}
                </div>
                <div style={{ color: 'var(--text-primary)' }}>{selectedHerb.partUsed[language]}</div>
              </div>
              <div className="p-3.5 rounded-2xl" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                <div className="font-bold mb-1" style={{ color: 'var(--accent-primary)' }}>
                  {language === 'ar' ? 'الجرعة الآمنة المعتادة' : 'Recommended Dosage'}
                </div>
                <div style={{ color: 'var(--text-primary)' }}>{selectedHerb.dosage[language]}</div>
              </div>
            </div>

            <div className="p-4 rounded-2xl space-y-1.5" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
              <div className="font-bold text-xs flex items-center gap-1.5" style={{ color: '#1F6E4A' }}>
                <BookOpen className="w-4 h-4" />
                <span>{language === 'ar' ? 'الفوائد والاستخدامات العلاجية' : 'Therapeutic Benefits'}</span>
              </div>
              <ul className="space-y-1.5 text-sm" style={{ color: 'var(--text-primary)' }}>
                {selectedHerb.benefits[language].map((b, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="font-bold" style={{ color: '#1F6E4A' }}>✓</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-2xl space-y-1" style={{ backgroundColor: 'var(--accent-soft)' }}>
              <div className="font-bold text-xs" style={{ color: 'var(--accent-primary)' }}>
                {language === 'ar' ? 'طريقة التحضير الصحيحة' : 'Proper Preparation'}
              </div>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                {selectedHerb.preparation[language]}
              </p>
            </div>

            <div
              className="p-4 rounded-2xl space-y-1"
              style={{
                backgroundColor: 'var(--gold-soft)',
                border: '1px solid var(--accent-gold)',
              }}
            >
              <div className="font-bold text-xs flex items-center gap-1.5" style={{ color: 'var(--accent-gold)' }}>
                <AlertTriangle className="w-4 h-4" />
                <span>{language === 'ar' ? 'محاذير وموانع الاستعمال' : 'Precautions & Contraindications'}</span>
              </div>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                {selectedHerb.precautions[language]}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
