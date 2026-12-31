import React, { useState } from 'react';
import { CheckCircle2, Droplets, Heart, RotateCcw } from 'lucide-react';
import { Language } from '../types';
import { TAHARA_TOPICS, WUDU_INTERACTIVE_STEPS } from '../data/scholarsAndCorners';
import { formatDigits } from '../data/adhkar';
import { SectionListManager } from './SectionListManager';
import {
  SectionListPreference,
  applySectionListPref,
  loadSectionListPref,
} from '../utils/sectionListPrefs';

interface TaharaViewProps {
  language: Language;
  canManageVisibility?: boolean;
}

export const TaharaView: React.FC<TaharaViewProps> = ({ language, canManageVisibility = false }) => {
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [listPref, setListPref] = useState<SectionListPreference>(() =>
    loadSectionListPref('corner_tahara_list')
  );
  const visibleTopics = applySectionListPref(TAHARA_TOPICS, listPref);

  const toggleStep = (stepNum: number) => {
    setCompletedSteps((prev) =>
      prev.includes(stepNum) ? prev.filter((s) => s !== stepNum) : [...prev, stepNum]
    );
  };

  const tLocal = {
    ar: {
      heading: 'ركن الطهارة — أحكام الوضوء والغسل والتيمم والنواقض',
      subheading: 'دليل تفاعلي عملي للطهارة على هدي السنة النبوية وفقه الشيخين ابن باز وابن عثيمين',
      wuduTitle: 'خطوات الوضوء الصحيح بالترتيب (تفاعلي)',
      wuduProgress: 'مكتمل {done} من {total}',
      resetSteps: 'إعادة الخطوات',
      duaBeforeTitle: 'عند البدء',
      duaBefore: 'بِسْمِ اللَّهِ',
      duaAfterTitle: 'الذكر بعد الفراغ من الوضوء',
      duaAfter:
        'أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ، اللَّهُمَّ اجْعَلْنِي مِنَ التَّوَّابِينَ وَاجْعَلْنِي مِنَ الْمُتَطَهِّرِينَ.',
      evidence: 'الدليل الشرعي',
    },
    fr: {
      heading: 'Espace Purification (Tahara) — Wudu, Ghusl & Tayammum',
      subheading: 'Guide interactif des ablutions étape par étape selon la Sunnah authentique',
      wuduTitle: 'Étapes du Wudu dans l’ordre (interactif)',
      wuduProgress: '{done} / {total} étapes',
      resetSteps: 'Réinitialiser',
      duaBeforeTitle: 'Avant de commencer',
      duaBefore: 'بِسْمِ اللَّهِ',
      duaAfterTitle: 'Invocation après les ablutions',
      duaAfter:
        'أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ، اللَّهُمَّ اجْعَلْنِي مِنَ التَّوَّابِينَ وَاجْعَلْنِي مِنَ الْمُتَطَهِّرِينَ.',
      evidence: 'Preuve scripturaire',
    },
    en: {
      heading: 'Purification Corner (Tahara) — Wudu, Ghusl & Tayammum',
      subheading: 'Interactive step-by-step purification guide grounded in the Prophetic Sunnah',
      wuduTitle: 'Step-by-Step Interactive Wudu Guide',
      wuduProgress: '{done} of {total} steps',
      resetSteps: 'Reset Steps',
      duaBeforeTitle: 'Before Starting',
      duaBefore: 'بِسْمِ اللَّهِ',
      duaAfterTitle: 'Supplication Upon Completing Wudu',
      duaAfter:
        'أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ، اللَّهُمَّ اجْعَلْنِي مِنَ التَّوَّابِينَ وَاجْعَلْنِي مِنَ الْمُتَطَهِّرِينَ.',
      evidence: 'Evidence',
    },
  }[language];

  return (
    <section className="space-y-6">
      <div
        className="rounded-3xl p-6 sm:p-8 space-y-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex items-start gap-3">
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
          >
            <Droplets className="w-5 h-5" />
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

        <SectionListManager
          scopeKey="corner_tahara_list"
          language={language}
          title={{ ar: 'قائمة الطهارة', fr: 'de Purification', en: 'Tahara Topics' }}
          items={TAHARA_TOPICS.map((tp) => ({ id: tp.id, label: tp.title[language] }))}
          onPrefChange={setListPref}
          canManageVisibility={canManageVisibility}
        />
      </div>

      {/* Interactive Wudu Steps */}
      <div
        className="rounded-3xl p-6 sm:p-7 space-y-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
              {tLocal.wuduTitle}
            </h3>
            <p className="text-xs font-semibold mt-0.5 tabular-nums" style={{ color: 'var(--accent-gold)' }}>
              {tLocal.wuduProgress
                .replace('{done}', formatDigits(completedSteps.length))
                .replace('{total}', formatDigits(WUDU_INTERACTIVE_STEPS.length))}
            </p>
          </div>

          {completedSteps.length > 0 && (
            <button
              type="button"
              onClick={() => setCompletedSteps([])}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                color: 'var(--text-secondary)',
              }}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{tLocal.resetSteps}</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {WUDU_INTERACTIVE_STEPS.map((st) => {
            const done = completedSteps.includes(st.step);
            return (
              <button
                key={st.step}
                type="button"
                onClick={() => toggleStep(st.step)}
                className="text-start p-4 rounded-2xl flex items-start gap-3 transition-colors"
                style={{
                  backgroundColor: done ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                  border: `1px solid ${done ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                }}
              >
                <span
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold tabular-nums shrink-0"
                  style={{
                    backgroundColor: done ? 'var(--accent-primary)' : 'var(--bg-surface)',
                    color: done ? 'var(--accent-contrast)' : 'var(--text-primary)',
                  }}
                >
                  {done ? <CheckCircle2 className="w-4 h-4" /> : formatDigits(st.step)}
                </span>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                      {st.title[language]}
                    </span>
                    <span className="text-[11px] font-medium" style={{ color: 'var(--accent-gold)' }}>
                      · {st.rulingTag[language]}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {st.description[language]}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <div
          className="p-4 sm:p-5 rounded-2xl space-y-2"
          style={{
            backgroundColor: 'var(--gold-soft)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--accent-gold)' }}>
            <Heart className="w-4 h-4" />
            <span>{tLocal.duaAfterTitle}</span>
          </div>
          <p dir="rtl" className="font-arabic-serif text-lg leading-loose text-right" style={{ color: 'var(--text-primary)' }}>
            {tLocal.duaAfter}
          </p>
        </div>
      </div>

      {/* Water, Nullifiers, Ghusl, Tayammum */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        {visibleTopics.map((topic) => (
          <article
            key={topic.id}
            className="rounded-3xl p-6 flex flex-col justify-between gap-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="space-y-3">
              <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                {topic.title[language]}
              </h3>
              <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {topic.summary[language]}
              </p>
              <ul className="space-y-2 text-xs sm:text-sm list-disc list-inside" style={{ color: 'var(--text-primary)' }}>
                {topic.points[language].map((pt, i) => (
                  <li key={i} className="leading-relaxed">
                    {pt}
                  </li>
                ))}
              </ul>
            </div>

            <div
              className="pt-3 text-xs font-arabic-serif leading-relaxed"
              style={{
                borderTop: '1px solid var(--border-subtle)',
                color: 'var(--accent-primary)',
              }}
            >
              {tLocal.evidence}: {topic.evidence[language]}
            </div>
          </article>
        ))}

        {listPref.customItems.map((c) => (
          <article
            key={c.id}
            className="rounded-3xl p-6 space-y-2"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1.5px solid var(--accent-gold)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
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
    </section>
  );
};
