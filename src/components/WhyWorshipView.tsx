import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Copy,
  Heart,
} from 'lucide-react';
import { Language } from '../types';
import {
  WHY_WE_WORSHIP_ALLAH_MODULES,
  WhyWorshipPillar,
} from '../data/whyWeWorshipAllah';
import { formatDigits } from '../data/adhkar';
import { SectionListManager } from './SectionListManager';
import {
  SectionListPreference,
  applySectionListPref,
  loadSectionListPref,
} from '../utils/sectionListPrefs';

interface WhyWorshipViewProps {
  language: Language;
  canManageVisibility?: boolean;
}

export const WhyWorshipView: React.FC<WhyWorshipViewProps> = ({ language, canManageVisibility = false }) => {
  const [expandedId, setExpandedId] = useState<string>(WHY_WE_WORSHIP_ALLAH_MODULES[0].id);
  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('maalem_why_worship_read');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [listPref, setListPref] = useState<SectionListPreference>(() =>
    loadSectionListPref('corner_why_worship_list')
  );
  const visibleModules = applySectionListPref(WHY_WE_WORSHIP_ALLAH_MODULES, listPref);

  useEffect(() => {
    try {
      localStorage.setItem('maalem_why_worship_read', JSON.stringify(completedIds));
    } catch {
      // ignore
    }
  }, [completedIds]);

  const toggleCompleted = (id: string) => {
    setCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCopy = async (item: WhyWorshipPillar) => {
    const content = [
      item.question[language],
      item.quranVerse.arabic,
      item.coreAnswer[language],
      item.deepReflection[language],
      item.practicalFruit[language],
    ].join('\n\n');
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId((cur) => (cur === item.id ? null : cur)), 1800);
    } catch {
      // ignore
    }
  };

  const labels = {
    ar: {
      heading: 'ركن لماذا نعبد الله؟',
      subheading: 'رحلة إيمانية وعقلية مؤصلة تجيب عن أعظم سؤال وجودي: غاية الخلق، حلاوة العبودية، والحرية الحقيقية',
      completedLabel: 'التأملات المكتملة:',
      answerLabel: 'الجواب المنهجي الشافي',
      reflectionLabel: 'تأمل قلبي عميق',
      fruitLabel: 'تطبيق عملي لقلبك اليوم',
      markDone: 'استوعبتُ المعنى وأعمل به',
      doneText: 'تم الاستيعاب ✓',
      copyBtn: 'نسخ الفائدة',
      copiedBtn: 'تم النسخ ✓',
    },
    fr: {
      heading: 'Pourquoi adorons-nous Allah ?',
      subheading: 'Un parcours spirituel et rationnel répondant à la question essentielle du sens de la vie et de la paix intérieure',
      completedLabel: 'Réflexions méditées :',
      answerLabel: 'Réponse claire et fondée',
      reflectionLabel: 'Méditation profonde',
      fruitLabel: 'Mise en pratique aujourd’hui',
      markDone: 'Médité et assimilé',
      doneText: 'Assimilé ✓',
      copyBtn: 'Copier',
      copiedBtn: 'Copié ✓',
    },
    en: {
      heading: 'Why Do We Worship Allah?',
      subheading: 'A faith and reason journey answering life’s deepest question: purpose, inner peace, gratitude, and true liberation',
      completedLabel: 'Reflections Studied:',
      answerLabel: 'Clear Grounded Answer',
      reflectionLabel: 'Deeper Heart Reflection',
      fruitLabel: 'Practical Step for Today',
      markDone: 'Mark as Reflected',
      doneText: 'Reflected ✓',
      copyBtn: 'Copy',
      copiedBtn: 'Copied ✓',
    },
  }[language];

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div
        className="rounded-3xl p-5 sm:p-6 space-y-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span
              className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
            >
              <Compass className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-arabic-serif text-lg sm:text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {labels.heading}
              </h2>
              <p className="text-xs sm:text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                {labels.subheading}
              </p>
            </div>
          </div>

          <div
            className="px-4 py-2 rounded-2xl text-xs font-bold tabular-nums shrink-0"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
          >
            {labels.completedLabel} {formatDigits(completedIds.length)} / {formatDigits(WHY_WE_WORSHIP_ALLAH_MODULES.length)}
          </div>
        </div>

        <SectionListManager
          scopeKey="corner_why_worship_list"
          language={language}
          title={{ ar: 'قائمة لماذا نعبد الله', fr: 'Pourquoi Adorer', en: 'Why Worship Modules' }}
          items={WHY_WE_WORSHIP_ALLAH_MODULES.map((m) => ({ id: m.id, label: m.question[language] }))}
          onPrefChange={setListPref}
          canManageVisibility={canManageVisibility}
        />
      </div>

      {/* Interactive Modules */}
      <div className="grid grid-cols-1 gap-4">
        {visibleModules.map((mod) => {
          const isOpen = expandedId === mod.id;
          const done = completedIds.includes(mod.id);
          return (
            <article
              key={mod.id}
              className="rounded-3xl overflow-hidden transition-all"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: `1.5px solid ${done ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <button
                type="button"
                onClick={() => setExpandedId(isOpen ? '' : mod.id)}
                aria-expanded={isOpen}
                className="w-full p-5 sm:p-6 flex items-center justify-between gap-3 text-start"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold tabular-nums shrink-0"
                    style={{
                      backgroundColor: done ? 'var(--accent-primary)' : 'var(--gold-soft)',
                      color: done ? 'var(--accent-contrast)' : 'var(--accent-gold)',
                    }}
                  >
                    {formatDigits(mod.number)}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold" style={{ color: 'var(--accent-gold)' }}>
                      {mod.category[language]}
                    </div>
                    <h3 className="font-arabic-serif text-base sm:text-lg font-bold leading-snug" style={{ color: 'var(--text-primary)' }}>
                      {mod.question[language]}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {done && <CheckCircle2 className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />}
                  {isOpen ? (
                    <ChevronUp className="w-5 h-5" style={{ color: 'var(--text-muted)' }} />
                  ) : (
                    <ChevronDown className="w-5 h-5" style={{ color: 'var(--text-muted)' }} />
                  )}
                </div>
              </button>

              {isOpen && (
                <div
                  className="px-5 pb-5 sm:px-6 sm:pb-6 space-y-4 pt-3"
                  style={{ borderTop: '1px solid var(--border-subtle)' }}
                >
                  <div
                    className="p-4 rounded-2xl space-y-1 text-center"
                    style={{ backgroundColor: 'var(--gold-soft)', border: '1px solid var(--accent-gold)' }}
                  >
                    <p dir="rtl" className="font-arabic-serif text-lg sm:text-xl font-bold leading-loose" style={{ color: 'var(--text-primary)' }}>
                      {mod.quranVerse.arabic}
                    </p>
                    <div className="text-xs font-semibold" style={{ color: 'var(--accent-gold)' }}>
                      {mod.quranVerse.reference}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    <div className="p-4 rounded-2xl space-y-1.5" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                      <div className="text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
                        {labels.answerLabel}
                      </div>
                      <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                        {mod.coreAnswer[language]}
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl space-y-1.5" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                      <div className="text-xs font-bold" style={{ color: 'var(--accent-gold)' }}>
                        {labels.reflectionLabel}
                      </div>
                      <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        {mod.deepReflection[language]}
                      </p>
                    </div>
                  </div>

                  <div
                    className="p-4 rounded-2xl flex items-start gap-2.5 text-xs sm:text-sm leading-relaxed"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--text-primary)' }}
                  >
                    <Heart className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent-primary)' }} />
                    <div>
                      <strong style={{ color: 'var(--accent-primary)' }}>{labels.fruitLabel}: </strong>
                      {mod.practicalFruit[language]}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => void handleCopy(mod)}
                      className="min-h-[44px] px-4 rounded-xl text-xs font-semibold flex items-center gap-1.5"
                      style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                    >
                      {copiedId === mod.id ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      <span>{copiedId === mod.id ? labels.copiedBtn : labels.copyBtn}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleCompleted(mod.id)}
                      className="min-h-[44px] px-5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2"
                      style={{
                        backgroundColor: done ? 'var(--accent-primary)' : 'var(--gold-soft)',
                        color: done ? 'var(--accent-contrast)' : 'var(--accent-gold)',
                      }}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{done ? labels.doneText : labels.markDone}</span>
                    </button>
                  </div>
                </div>
              )}
            </article>
          );
        })}

        {listPref.customItems.map((c) => (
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
                <span className="text-xs font-bold" style={{ color: 'var(--accent-gold)' }}>
                  {c.subtitle}
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {c.body}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
};
