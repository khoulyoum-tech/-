import React, { useMemo, useState } from 'react';
import {
  BookMarked,
  BookOpen,
  Compass,
  Moon,
  Plus,
  Search,
  Sparkles,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits, stripTashkeel } from '../data/adhkar';
import {
  DREAM_CATEGORIES,
  DREAM_SCHOLARS,
  DREAM_SUNNAH_ADAB,
  DREAM_SYMBOLS_CATALOG,
  DreamCategoryId,
  DreamInterpreterId,
  DreamerStateId,
} from '../data/dreamInterpretationData';

interface DreamDiaryEntry {
  id: string;
  title: string;
  notes: string;
  scholarTag: string;
  date: string;
}

const DREAM_DIARY_STORAGE_KEY = 'maalem_dream_diary_v1';

export const DreamInterpretationView: React.FC<{ language: Language }> = ({ language }) => {
  const isFr = language === 'fr';
  const [selectedScholar, setSelectedScholar] = useState<'all' | DreamInterpreterId>('all');
  const [selectedCategory, setSelectedCategory] = useState<DreamCategoryId>('all');
  const [dreamerState, setDreamerState] = useState<DreamerStateId>('general');
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'encyclopedia' | 'adab' | 'diary'>('encyclopedia');
  const [expandedId, setExpandedId] = useState<string>(DREAM_SYMBOLS_CATALOG[0]?.id ?? '');

  // Personal Dream Diary State
  const [diaryEntries, setDiaryEntries] = useState<DreamDiaryEntry[]>(() => {
    try {
      const raw = localStorage.getItem(DREAM_DIARY_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as DreamDiaryEntry[]) : [];
    } catch {
      return [];
    }
  });
  const [newDreamTitle, setNewDreamTitle] = useState('');
  const [newDreamNotes, setNewDreamNotes] = useState('');

  const filteredSymbols = useMemo(() => {
    const cleanQ = stripTashkeel(query.trim()).toLowerCase();
    return DREAM_SYMBOLS_CATALOG.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (!cleanQ) return true;
      const haystack = [
        item.symbol.ar,
        item.symbol.fr,
        item.symbol.en,
        ...item.keywords,
        ...Object.values(item.interpretations).map((v) => v[language] || v.ar),
      ]
        .map((s) => stripTashkeel(s).toLowerCase())
        .join(' ');
      return haystack.includes(cleanQ);
    });
  }, [query, selectedCategory, language]);

  const handleSaveDiary = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDreamTitle.trim() && !newDreamNotes.trim()) return;
    const entry: DreamDiaryEntry = {
      id: `dr-${Date.now()}`,
      title: newDreamTitle.trim() || 'رؤيا بدون عنوان',
      notes: newDreamNotes.trim(),
      scholarTag:
        selectedScholar === 'all'
          ? 'جميع المفسرين'
          : DREAM_SCHOLARS.find((s) => s.id === selectedScholar)?.name[language] || 'ابن سيرين',
      date: new Date().toLocaleDateString('ar-DZ'),
    };
    const next = [entry, ...diaryEntries];
    setDiaryEntries(next);
    setNewDreamTitle('');
    setNewDreamNotes('');
    try {
      localStorage.setItem(DREAM_DIARY_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleDeleteDiary = (id: string) => {
    const next = diaryEntries.filter((d) => d.id !== id);
    setDiaryEntries(next);
    try {
      localStorage.setItem(DREAM_DIARY_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  return (
    <section className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7 shadow-[var(--shadow-card)] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-lg"
              style={{
                background: 'linear-gradient(135deg, #0f172a 0%, #312e81 60%, #7c3aed 100%)',
                color: '#fde047',
              }}
            >
              <Moon className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-[var(--text-primary)]">
                {isFr
                  ? 'Encyclopédie de l’Interprétation des Rêves'
                  : 'موسوعة تفسير الأحلام الشاملة لجميع المفسرين'}
              </h1>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
                {isFr
                  ? 'Ibn Sirin, An-Nabulsi, Ibn Chahine, Imam As-Sâdiq, Al-Ahsa’i & Ibn Ghannam'
                  : 'ابن سيرين · عبد الغني النابلسي · ابن شاهين الظاهري · جعفر الصادق · الإحسائي · ابن غنّام'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'encyclopedia', label: isFr ? 'Symboles & Savants' : 'قاموس الرموز والمفسرين', icon: BookOpen },
                { id: 'adab', label: isFr ? 'Éthique de la Sunna' : 'آداب الرؤيا في السنة', icon: Compass },
                { id: 'diary', label: isFr ? 'Journal des Rêves' : `مفكرتي (${formatDigits(diaryEntries.length)})`, icon: BookMarked },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className="min-h-[42px] px-4 py-2 rounded-xl text-xs font-extrabold border inline-flex items-center gap-1.5 cursor-pointer transition"
                  style={{
                    backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                    color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                    borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  }}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scholar Strip Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2">
          <button
            type="button"
            onClick={() => setSelectedScholar('all')}
            className="min-h-[48px] px-3 py-2 rounded-2xl border text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition"
            style={{
              backgroundColor: selectedScholar === 'all' ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
              color: selectedScholar === 'all' ? 'var(--accent-contrast)' : 'var(--text-primary)',
              borderColor: selectedScholar === 'all' ? 'var(--accent-primary)' : 'var(--border-subtle)',
            }}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>جميع المفسرين (٦)</span>
          </button>

          {DREAM_SCHOLARS.map((sch) => {
            const active = selectedScholar === sch.id;
            return (
              <button
                key={sch.id}
                type="button"
                onClick={() => setSelectedScholar(sch.id)}
                className="min-h-[48px] px-3 py-2 rounded-2xl border text-start cursor-pointer transition flex flex-col justify-center"
                style={{
                  backgroundColor: active ? sch.badgeColor : 'var(--bg-surface-alt)',
                  color: active ? '#ffffff' : 'var(--text-primary)',
                  borderColor: active ? sch.badgeColor : 'var(--border-subtle)',
                }}
              >
                <span className="text-xs font-extrabold truncate">{sch.name[language]}</span>
                <span className={`text-[10px] truncate ${active ? 'text-white/85' : 'text-[var(--text-muted)]'}`}>
                  {sch.era[language]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ==================== TAB 1: SYMBOLS & INTERPRETERS ==================== */}
      {activeTab === 'encyclopedia' && (
        <div className="space-y-5">
          {/* Search + Category + Dreamer State Controls */}
          <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <div className="md:col-span-7 relative">
                <Search className="w-4 h-4 text-[var(--text-muted)] absolute top-1/2 -translate-y-1/2 start-3.5" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={isFr ? 'Rechercher un rêve (ex: pluie, or, mer...)' : 'ابحث عن رمز في المنام (مثلاً: المطر، الكعبة، الذهب، السيارة، الحمام...)'}
                  className="w-full min-h-[46px] ps-10 pe-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent-primary)]"
                />
              </div>

              <div className="md:col-span-5 flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
                <select
                  value={dreamerState}
                  onChange={(e) => setDreamerState(e.target.value as DreamerStateId)}
                  aria-label="حالة الرائي"
                  className="w-full min-h-[46px] px-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs font-bold text-[var(--text-primary)] outline-none"
                >
                  <option value="general">تأويل عام حسب حال الرائي</option>
                  <option value="single_f">حالة الرائية: عزباء</option>
                  <option value="married_f">حالة الرائية: متزوجة</option>
                  <option value="man">حالة الرائي: رجل / موظف</option>
                  <option value="merchant">حالة الرائي: تاجر / صاحب مشروع</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {DREAM_CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition"
                    style={{
                      backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                      color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                      borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                    }}
                  >
                    {cat.label[language]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Scholar Methodology Banner if single scholar chosen */}
          {selectedScholar !== 'all' && (() => {
            const sch = DREAM_SCHOLARS.find((s) => s.id === selectedScholar)!;
            return (
              <div
                className="rounded-2xl border p-4 text-xs sm:text-sm space-y-1"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: sch.badgeColor,
                }}
              >
                <div className="font-black text-[var(--text-primary)]">
                  {sch.name[language]} — كتاب «{sch.bookTitle[language]}»
                </div>
                <p className="text-[var(--text-secondary)]">{sch.methodology[language]}</p>
              </div>
            );
          })()}

          {/* Symbols Accordion Cards */}
          <div className="space-y-3">
            {filteredSymbols.length === 0 ? (
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-muted)]">
                لم يُعثر على نتائج مطابقة — جرّب كلمة أخرى أو امسح البحث.
              </div>
            ) : (
              filteredSymbols.map((entry) => {
                const isOpen = expandedId === entry.id || Boolean(query.trim());
                const scholarsToShow =
                  selectedScholar === 'all'
                    ? DREAM_SCHOLARS
                    : DREAM_SCHOLARS.filter((s) => s.id === selectedScholar);

                return (
                  <article
                    key={entry.id}
                    className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden shadow-[var(--shadow-card)]"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedId((cur) => (cur === entry.id ? '' : entry.id))}
                      className="w-full p-4 sm:p-5 text-start flex flex-wrap items-center justify-between gap-3 cursor-pointer hover:bg-[var(--bg-surface-alt)]/60 transition"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-base sm:text-lg font-black text-[var(--text-primary)]">
                            {entry.symbol[language]}
                          </h2>
                          <span
                            className="px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold"
                            style={{
                              backgroundColor:
                                entry.summaryTone === 'good'
                                  ? 'rgba(16,185,129,0.16)'
                                  : entry.summaryTone === 'caution'
                                    ? 'rgba(239,68,68,0.16)'
                                    : 'rgba(245,158,11,0.16)',
                              color:
                                entry.summaryTone === 'good'
                                  ? '#059669'
                                  : entry.summaryTone === 'caution'
                                    ? '#dc2626'
                                    : '#b45309',
                            }}
                          >
                            {entry.summaryTone === 'good' ? 'بشرى وخير' : entry.summaryTone === 'caution' ? 'تنبيه وحذر' : 'حسب تفاصيل الحلم'}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--text-muted)]">
                          الكلمات المفتاحية: {entry.keywords.join(' · ')}
                        </p>
                      </div>

                      <span className="text-xs font-extrabold text-[var(--accent-primary)]">
                        {isOpen ? 'إخفاء التفاسير ▲' : 'عرض أقوال المفسرين الستة ▼'}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="p-4 sm:p-5 pt-0 space-y-4 border-t border-[var(--border-subtle)]">
                        {dreamerState !== 'general' && (
                          <div className="mt-3 rounded-2xl bg-[var(--gold-soft)] border border-[var(--accent-gold)]/40 p-3 text-xs font-bold text-[var(--text-primary)]">
                            دلالة خاصة بحال الرائي: {entry.stateNuance[dreamerState as keyof typeof entry.stateNuance] || entry.stateNuance.man}
                          </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                          {scholarsToShow.map((sch) => (
                            <div
                              key={sch.id}
                              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-3.5 space-y-1.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className="px-2.5 py-0.5 rounded-lg text-[11px] font-black text-white"
                                  style={{ backgroundColor: sch.badgeColor }}
                                >
                                  {sch.name[language]}
                                </span>
                                <span className="text-[10px] font-bold text-[var(--text-muted)]">
                                  {sch.bookTitle[language]}
                                </span>
                              </div>
                              <p className="text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
                                {entry.interpretations[sch.id][language] || entry.interpretations[sch.id].ar}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB 2: SUNNAH ETIQUETTE ==================== */}
      {activeTab === 'adab' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {DREAM_SUNNAH_ADAB.map((card, i) => (
            <div
              key={i}
              className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-2.5 shadow-[var(--shadow-card)]"
            >
              <h3 className="text-base font-extrabold text-[var(--accent-primary)]">{card.title[language]}</h3>
              <p className="text-sm text-[var(--text-primary)] leading-relaxed">{card.body[language]}</p>
            </div>
          ))}
        </div>
      )}

      {/* ==================== TAB 3: PERSONAL DREAM DIARY ==================== */}
      {activeTab === 'diary' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <form
            onSubmit={handleSaveDiary}
            className="lg:col-span-5 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4"
          >
            <h3 className="text-base font-extrabold text-[var(--text-primary)] flex items-center gap-2">
              <Plus className="w-4 h-4 text-[var(--accent-primary)]" />
              <span>تدوين رؤيا أو حلم في مفكرتي الخاصة</span>
            </h3>
            <input
              type="text"
              value={newDreamTitle}
              onChange={(e) => setNewDreamTitle(e.target.value)}
              placeholder="عنوان مختصر للرؤيا (مثلاً: المطر والنجوم)..."
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-sm outline-none"
            />
            <textarea
              rows={4}
              value={newDreamNotes}
              onChange={(e) => setNewDreamNotes(e.target.value)}
              placeholder="اكتب تفاصيل الرؤيا والوقت والمشاعر والمفسر المعتمد..."
              className="w-full p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-sm outline-none"
            />
            <button
              type="submit"
              className="w-full min-h-[46px] rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] font-extrabold text-sm cursor-pointer"
            >
              حفظ في المفكرة الآمنة (على جهازك)
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {diaryEntries.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-muted)]">
                لم تدوّن أي رؤى بعد — احفظ رؤاك الصالحة وتواريخ تحققها هنا.
              </div>
            ) : (
              diaryEntries.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-sm text-[var(--text-primary)]">{item.title}</span>
                      <span className="text-[11px] font-bold text-[var(--accent-primary)]">{item.scholarTag}</span>
                      <span className="text-[11px] text-[var(--text-muted)]">{item.date}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] whitespace-pre-line leading-relaxed">
                      {item.notes}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteDiary(item.id)}
                    className="p-2 rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 cursor-pointer shrink-0"
                    aria-label="حذف"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </section>
  );
};
