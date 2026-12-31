import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Brain,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Copy,
  Download,
  Eraser,
  FileText,
  Heart,
  Maximize2,
  Palette,
  Printer,
  RotateCcw,
  ScrollText,
  Search,
  Sparkles,
  Star,
  Trash2,
  Tv,
  Users,
  X,
} from 'lucide-react';
import { KidsSectionTab, KidsStory, Language } from '../types';
import { YouTubeEmbedPlayer } from './YouTubeEmbedPlayer';
import { KidsFocusGamesLab } from './KidsFocusGamesLab';
import { KidsDrawingCalligraphyStudio } from './KidsDrawingCalligraphyStudio';
import {
  KIDS_FUNDAMENTALS,
  KIDS_GOLDEN_TIPS,
  KIDS_STORIES,
} from '../data/kidsAgendaCharity';
import { formatDigits, stripTashkeel } from '../data/adhkar';
import { expandStoryToFullText } from '../utils/fullContentExpander';
import {
  downloadTextFile,
  downloadWordDoc,
  ExportSection,
  printOrSaveAsPdf,
} from '../utils/bookExporter';
import { useHistoryBackStep } from '../utils/appHistory';
import { scrollToViewportTop } from '../utils/scrollTop';

interface KidsCornerViewProps {
  language: Language;
}

export const KidsCornerView: React.FC<KidsCornerViewProps> = ({ language }) => {
  const [activeSubTab, setActiveSubTab] = useState<KidsSectionTab>('fundamentals');
  const [selectedStory, setSelectedStory] = useState<KidsStory | null>(null);
  const [copiedStory, setCopiedStory] = useState<boolean>(false);
  const kidsCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const kidsDrawingRef = useRef<boolean>(false);
  const [drawColor, setDrawColor] = useState<string>('#059669');
  const [drawBrush, setDrawBrush] = useState<number>(6);
  const [drawEraser, setDrawEraser] = useState<boolean>(false);
  const [savedArtCount, setSavedArtCount] = useState<number>(0);
  const [selectedCartoonIdx, setSelectedCartoonIdx] = useState<number>(0);
  const [selectedCartoonId, setSelectedCartoonId] = useState<string>('kc-1');
  const [cartoonCategory, setCartoonCategory] = useState<
    'all' | 'quran_prophets' | 'seerah_heroes' | 'ethics_learning' | 'classics_clean'
  >('all');
  const [cartoonSearch, setCartoonSearch] = useState<string>('');
  const [earnedGameStars, setEarnedGameStars] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('maalem_kids_game_stars') || '0') || 0;
    } catch {
      return 0;
    }
  });

  useHistoryBackStep(Boolean(selectedStory), () => setSelectedStory(null));
  useHistoryBackStep(activeSubTab !== 'fundamentals', () => {
    setActiveSubTab('fundamentals');
    scrollToViewportTop();
  });
  const [storySearch, setStorySearch] = useState<string>('');
  const [visibleStoryCount, setVisibleStoryCount] = useState<number>(20);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [appliedTipIds, setAppliedTipIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('maalem_kids_applied_tips');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [completedStories, setCompletedStories] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('maalem_kids_stories_read');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('maalem_kids_game_stars', String(earnedGameStars));
    } catch {
      // ignore
    }
  }, [earnedGameStars]);

  useEffect(() => {
    try {
      localStorage.setItem('maalem_kids_applied_tips', JSON.stringify(appliedTipIds));
    } catch {
      // ignore
    }
  }, [appliedTipIds]);

  useEffect(() => {
    try {
      localStorage.setItem('maalem_kids_stories_read', JSON.stringify(completedStories));
    } catch {
      // ignore
    }
  }, [completedStories]);

  const correctQuizCount = KIDS_FUNDAMENTALS.filter(
    (f) => quizAnswers[f.id] === f.correctOptionIndex
  ).length;
  const totalStars = correctQuizCount + appliedTipIds.length + completedStories.length + savedArtCount + earnedGameStars;

  const toggleStoryDone = (id: string) => {
    setCompletedStories((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const toggleTipDone = (id: string) => {
    setAppliedTipIds((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  };

  const buildStoryExportSections = (story: KidsStory): ExportSection[] => {
    const sections = expandStoryToFullText(story, language);
    return [
      { title: story.title[language], body: sections.opening },
      { title: language === 'ar' ? 'أحداث القصة الكاملة' : 'Full Narrative', body: sections.events },
      { title: language === 'ar' ? 'الحكمة والعبرة' : 'Moral & Wisdom', body: sections.dialogueAndWisdom },
      ...(sections.familyPractice.trim()
        ? [{ title: language === 'ar' ? 'التطبيق الأسري' : 'Family Practice', body: sections.familyPractice }]
        : []),
    ];
  };

  const handleDownloadStory = (story: KidsStory) => {
    const sections = expandStoryToFullText(story, language);
    const content = [
      story.title[language],
      `${story.heroName[language]} · ${story.ageNote[language]}`,
      '='.repeat(40),
      sections.opening,
      '',
      sections.events,
      '',
      sections.dialogueAndWisdom,
      ...(sections.familyPractice.trim() ? ['', sections.familyPractice] : []),
    ].join('\n');
    downloadTextFile(`${story.id}.txt`, content);
  };

  const tabs: { id: KidsSectionTab; label: Record<Language, string>; icon: React.ReactNode }[] = [
    {
      id: 'fundamentals',
      label: { ar: 'الثوابت في الدين', fr: 'Piliers de la Foi', en: 'Faith Basics' },
      icon: <Compass className="w-4 h-4" />,
    },
    {
      id: 'prophets',
      label: { ar: 'قصص الأنبياء', fr: 'Prophètes', en: 'Prophets’ Stories' },
      icon: <ScrollText className="w-4 h-4" />,
    },
    {
      id: 'sahabah',
      label: { ar: 'قصص الصحابة', fr: 'Compagnons', en: 'Sahabah Stories' },
      icon: <Users className="w-4 h-4" />,
    },
    {
      id: 'kids_stories',
      label: { ar: 'قصص الأطفال', fr: 'Histoires Enfants', en: 'Kids Stories' },
      icon: <BookOpen className="w-4 h-4" />,
    },
    {
      id: 'wisdom',
      label: { ar: 'التربية والحكمة', fr: 'Éducation & Sagesse', en: 'Tarbiyah & Wisdom' },
      icon: <Heart className="w-4 h-4" />,
    },
    {
      id: 'golden_tips',
      label: { ar: 'نصائح من ذهب', fr: 'Conseils en Or', en: 'Golden Tips' },
      icon: <Award className="w-4 h-4" />,
    },
    {
      id: 'drawing_studio',
      label: { ar: 'مرسم التلوين والرسم', fr: 'Atelier Dessin', en: 'Drawing Studio' },
      icon: <Palette className="w-4 h-4" />,
    },
    {
      id: 'cartoons',
      label: { ar: 'الرسوم المتحركة', fr: 'Dessins animés', en: 'Cartoons' },
      icon: <Tv className="w-4 h-4" />,
    },
    {
      id: 'focus_games',
      label: { ar: 'ألعاب التركيز والذكاء', fr: 'Jeux Focus & Logique', en: 'Focus & Brain Games' },
      icon: <Brain className="w-4 h-4" />,
    },
  ];

  const tLocal = {
    ar: {
      heading: 'ركن الأطفال والنشء الصالح',
      subheading: 'تعليم ثوابت الدين بأسلوب محبب مع قصص الأنبياء والصحابة وقصص التربية والحكمة ونصائح من ذهب',
      starsCollected: 'نجومك المكتسبة: {n} نجمة',
      quizCorrect: 'إجابة موفقة! أحسنت يا بطل',
      quizRetry: 'حاول مرة أخرى',
      markRead: 'قرأت القصة (+1 نجمة)',
      readDone: 'تمت القراءة',
      applyTip: 'طبّقت النصيحة اليوم',
      tipApplied: 'مطبّقة اليوم',
    },
    fr: {
      heading: 'Espace Enfants — Foi, Histoires & Sagesse',
      subheading: 'Fondements de l’Islam, récits des Prophètes et Compagnons, contes éducatifs et conseils en or',
      starsCollected: 'Étoiles gagnées : {n}',
      quizCorrect: 'Bravo ! Bonne réponse',
      quizRetry: 'Essaie encore',
      markRead: 'Histoire lue (+1 étoile)',
      readDone: 'Lue',
      applyTip: 'Appliqué aujourd’hui',
      tipApplied: 'Bravo, appliqué !',
    },
    en: {
      heading: 'Kids & Youth Corner — Faith, Stories & Golden Advice',
      subheading: 'Core Islamic teachings, stories of Prophets and Companions, children’s tales, wisdom & golden tips',
      starsCollected: 'Earned Stars: {n}',
      quizCorrect: 'Great job! Correct answer',
      quizRetry: 'Try again',
      markRead: 'Finished Reading (+1 star)',
      readDone: 'Read',
      applyTip: 'Practiced Today',
      tipApplied: 'Practiced!',
    },
  }[language];

  const isStoryTab =
    activeSubTab === 'prophets' ||
    activeSubTab === 'sahabah' ||
    activeSubTab === 'kids_stories' ||
    activeSubTab === 'wisdom';

  const sectionCounts = useMemo(() => {
    const counts: Record<string, number> = {
      prophets: 0,
      sahabah: 0,
      kids_stories: 0,
      wisdom: 0,
    };
    for (const s of KIDS_STORIES) {
      counts[s.section] = (counts[s.section] || 0) + 1;
    }
    return counts;
  }, []);

  const storyList = useMemo(() => {
    const base = KIDS_STORIES.filter((s) => s.section === activeSubTab);
    const q = stripTashkeel(storySearch.trim());
    if (!q) return base;
    return base.filter((s) =>
      stripTashkeel(
        `${s.title[language]} ${s.heroName[language]} ${s.ageNote[language]} ${s.story[language]} ${s.moralLesson[language]}`
      ).includes(q)
    );
  }, [activeSubTab, storySearch, language]);

  const visibleStories = useMemo(() => {
    if (storySearch.trim()) return storyList;
    return storyList.slice(0, visibleStoryCount);
  }, [storyList, storySearch, visibleStoryCount]);

  return (
    <section className="space-y-6">
      <div
        className="rounded-3xl p-6 sm:p-8 space-y-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-baseline gap-2.5">
              <h2 className="text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {tLocal.heading}
              </h2>
              <span className="text-xs font-bold tabular-nums" style={{ color: 'var(--accent-primary)' }}>
                · {language === 'ar'
                  ? `${formatDigits(KIDS_STORIES.length)} قصة أدبية ودينية وتربوية كاملة`
                  : `${KIDS_STORIES.length} Complete Stories`}
              </span>
            </div>
            <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
              {tLocal.subheading}
            </p>
          </div>

          <div
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-bold shrink-0 tabular-nums"
            style={{
              backgroundColor: 'var(--gold-soft)',
              color: 'var(--accent-gold)',
            }}
          >
            <Star className="w-4 h-4 fill-current" />
            <span>{tLocal.starsCollected.replace('{n}', formatDigits(totalStars))}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {tabs.map((tab) => {
            const active = activeSubTab === tab.id;
            const count = sectionCounts[tab.id];
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveSubTab(tab.id);
                  setVisibleStoryCount(20);
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
                style={{
                  backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                  color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                  border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                }}
              >
                {tab.icon}
                <span>{tab.label[language]}</span>
                {typeof count === 'number' && count > 0 && (
                  <span
                    className="px-1.5 py-0.5 rounded-md text-[10px] font-bold tabular-nums"
                    style={{
                      backgroundColor: active ? 'rgba(255,255,255,0.2)' : 'var(--bg-surface)',
                      color: active ? 'var(--accent-contrast)' : 'var(--accent-gold)',
                    }}
                  >
                    {formatDigits(count)}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {isStoryTab && (
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
            <div className="relative flex-1">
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
                value={storySearch}
                onChange={(e) => setStorySearch(e.target.value)}
                placeholder={
                  language === 'ar'
                    ? 'ابحث في القصص الأدبية والدينية والتربوية...'
                    : language === 'fr'
                      ? 'Rechercher une histoire...'
                      : 'Search stories by title or lesson...'
                }
                className={`w-full min-h-[42px] py-2 rounded-2xl text-xs sm:text-sm outline-none ${
                  language === 'ar' ? 'pr-10 pl-4' : 'pl-10 pr-4'
                }`}
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              />
            </div>
            <div className="text-xs font-bold tabular-nums shrink-0" style={{ color: 'var(--text-muted)' }}>
              {language === 'ar'
                ? `عرض ${formatDigits(visibleStories.length)} من ${formatDigits(storyList.length)}`
                : `${visibleStories.length} / ${storyList.length}`}
            </div>
          </div>
        )}
      </div>

      {/* 1. Faith Fundamentals + Interactive Quiz */}
      {activeSubTab === 'fundamentals' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
          {KIDS_FUNDAMENTALS.map((item) => {
            const picked = quizAnswers[item.id];
            const isCorrect = picked === item.correctOptionIndex;
            return (
              <article
                key={item.id}
                className="rounded-3xl p-6 flex flex-col justify-between gap-5"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div className="space-y-3">
                  <div className="text-xs font-semibold" style={{ color: 'var(--accent-gold)' }}>
                    {item.pillarGroup[language]}
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                    {item.title[language]}
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {item.explanation[language]}
                  </p>
                  <ul className="space-y-1.5 pt-1 text-xs sm:text-sm" style={{ color: 'var(--text-primary)' }}>
                    {item.keyPoints[language].map((pt, i) => (
                      <li key={i} className="leading-relaxed">
                        {pt}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Mini Quiz */}
                <div
                  className="p-4 rounded-2xl space-y-3"
                  style={{ backgroundColor: 'var(--bg-surface-alt)' }}
                >
                  <div className="text-xs sm:text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                    {item.quizQuestion[language]}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {item.quizOptions[language].map((opt, idx) => {
                      const selected = picked === idx;
                      const correctChoice = idx === item.correctOptionIndex;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setQuizAnswers((prev) => ({ ...prev, [item.id]: idx }))}
                          className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors"
                          style={{
                            backgroundColor: selected
                              ? correctChoice
                                ? 'var(--accent-primary)'
                                : 'var(--gold-soft)'
                              : 'var(--bg-surface)',
                            color: selected
                              ? correctChoice
                                ? 'var(--accent-contrast)'
                                : 'var(--accent-gold)'
                              : 'var(--text-primary)',
                            border: '1px solid var(--border-subtle)',
                          }}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {picked !== undefined && (
                    <div
                      className="text-xs font-semibold"
                      style={{ color: isCorrect ? 'var(--accent-primary)' : 'var(--accent-gold)' }}
                    >
                      {isCorrect ? tLocal.quizCorrect : tLocal.quizRetry}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* 2-5. Stories Views (Prophets, Sahabah, Kids Stories, Wisdom & Tarbiyah) */}
      {isStoryTab && (
        <div className="space-y-5">
          {visibleStories.length === 0 ? (
            <div
              className="rounded-3xl p-8 text-center text-sm"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-muted)',
              }}
            >
              {language === 'ar' ? 'لا توجد قصص مطابقة لبحثك.' : 'No matching stories found.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
              {visibleStories.map((st) => {
                const done = completedStories.includes(st.id);
                const fullSections = expandStoryToFullText(st, language);
                return (
                  <article
                    key={st.id}
                    className="rounded-3xl p-6 flex flex-col justify-between gap-4"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: `1px solid ${done ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
                      boxShadow: 'var(--shadow-card)',
                    }}
                  >
                    <div className="space-y-3 min-w-0 w-full">
                      <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium min-w-0" style={{ color: 'var(--accent-gold)' }}>
                          <span>{st.heroName[language]}</span>
                          <span aria-hidden="true">·</span>
                          <span style={{ color: 'var(--text-muted)' }}>{st.ageNote[language]}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedStory(st)}
                          aria-label={st.title[language]}
                          className="min-h-[36px] min-w-[36px] rounded-xl flex items-center justify-center shrink-0"
                          style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--accent-gold)' }}
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedStory(st)}
                        className="text-start block w-full min-w-0 group"
                      >
                        <h3 className="font-arabic-serif text-lg font-bold leading-relaxed break-words group-hover:underline" style={{ color: 'var(--text-primary)' }}>
                          {st.title[language]}
                        </h3>
                      </button>
                      <p className="font-arabic-serif text-sm leading-loose whitespace-pre-line break-words" style={{ color: 'var(--text-secondary)' }}>
                        {fullSections.events}
                      </p>
                      {fullSections.dialogueAndWisdom && (
                        <div className="p-3 rounded-2xl text-xs leading-relaxed border" style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}>
                          {fullSections.dialogueAndWisdom}
                        </div>
                      )}
                    </div>

                    <div className="space-y-3 pt-3" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                      <div
                        className="p-3.5 rounded-2xl text-xs sm:text-sm font-medium"
                        style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--text-primary)' }}
                      >
                        {st.moralLesson[language]}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedStory(st)}
                          className="min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold"
                          style={{
                            backgroundColor: 'var(--accent-primary)',
                            color: 'var(--accent-contrast)',
                          }}
                        >
                          {language === 'ar' ? 'قراءة القصة كاملة' : language === 'fr' ? 'Lire l’histoire' : 'Read Full Story'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            printOrSaveAsPdf(
                              st.title[language],
                              `${st.heroName[language]} · ${st.ageNote[language]}`,
                              buildStoryExportSections(st),
                              language
                            )
                          }
                          className="min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5"
                          style={{
                            backgroundColor: 'var(--gold-soft)',
                            color: 'var(--accent-gold)',
                            border: '1px solid var(--accent-gold)',
                          }}
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>PDF</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadStory(st)}
                          className="min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5"
                          style={{
                            backgroundColor: 'var(--bg-surface-alt)',
                            color: 'var(--text-primary)',
                            border: '1px solid var(--border-subtle)',
                          }}
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>TXT</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleStoryDone(st.id)}
                          className="flex-1 min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
                          style={{
                            backgroundColor: done ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                            color: done ? 'var(--accent-primary)' : 'var(--text-primary)',
                            border: '1px solid var(--border-subtle)',
                          }}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>{done ? tLocal.readDone : tLocal.markRead}</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {!storySearch.trim() && visibleStories.length < storyList.length && (
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setVisibleStoryCount((c) => c + 15)}
                className="min-h-[44px] px-6 py-2.5 rounded-2xl text-sm font-bold"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-contrast)',
                }}
              >
                {language === 'ar'
                  ? `عرض المزيد من القصص (+${formatDigits(Math.min(15, storyList.length - visibleStories.length))})`
                  : `Load More (+${Math.min(15, storyList.length - visibleStories.length)})`}
              </button>
              <button
                type="button"
                onClick={() => setVisibleStoryCount(storyList.length)}
                className="min-h-[44px] px-5 py-2.5 rounded-2xl text-sm font-bold"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {language === 'ar'
                  ? `عرض الكل (${formatDigits(storyList.length)})`
                  : `Show All (${storyList.length})`}
              </button>
            </div>
          )}
        </div>
      )}

      {/* 6. Golden Tips (نصائح من ذهب) */}
      {activeSubTab === 'golden_tips' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
          {KIDS_GOLDEN_TIPS.map((tip) => {
            const applied = appliedTipIds.includes(tip.id);
            return (
              <article
                key={tip.id}
                className="rounded-3xl p-5 flex flex-col justify-between gap-4"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: `1px solid ${applied ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div className="space-y-2.5">
                  <div className="text-xs font-mono font-bold tabular-nums" style={{ color: 'var(--accent-gold)' }}>
                    #{formatDigits(tip.number)}
                  </div>
                  <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                    {tip.title[language]}
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {tip.advice[language]}
                  </p>
                  <p className="text-[11px] font-arabic-serif" style={{ color: 'var(--accent-primary)' }}>
                    {tip.evidence[language]}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleTipDone(tip.id)}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                  style={{
                    backgroundColor: applied ? 'var(--gold-soft)' : 'var(--bg-surface-alt)',
                    color: applied ? 'var(--accent-gold)' : 'var(--text-primary)',
                  }}
                >
                  <Star className="w-4 h-4" fill={applied ? 'currentColor' : 'none'} />
                  <span>{applied ? tLocal.tipApplied : tLocal.applyTip}</span>
                </button>
              </article>
            );
          })}
        </div>
      )}

      {/* 7. Kids Drawing & Stencil Coloring Studio (مرسم الأطفال) */}
      {activeSubTab === 'drawing_studio' && (
        <div
          className="rounded-3xl p-5 sm:p-6 space-y-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                <Palette className="w-5 h-5 text-emerald-500" />
                <span>{language === 'fr' ? 'Atelier Dessin & Coloriage' : 'مرسم الأطفال والتلوين الإبداعي'}</span>
              </h3>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                {language === 'fr'
                  ? 'Dessinez, ajoutez des tampons et téléchargez votre œuvre (+1 étoile) !'
                  : 'ارسم بحرية أو أضف ملصقات إسلامية وجميلة واحفظ لوحتك لتكسب نجمة إضافية!'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const canvas = kidsCanvasRef.current;
                  if (!canvas) return;
                  const ctx = canvas.getContext('2d');
                  if (!ctx) return;
                  ctx.fillStyle = '#ffffff';
                  ctx.fillRect(0, 0, canvas.width, canvas.height);
                }}
                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-500/15 text-rose-600 inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{language === 'fr' ? 'Effacer' : 'لوحة جديدة'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const canvas = kidsCanvasRef.current;
                  if (!canvas) return;
                  const url = canvas.toDataURL('image/png');
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `kids-drawing-${Date.now()}.png`;
                  a.click();
                  setSavedArtCount((n) => n + 1);
                }}
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{language === 'fr' ? 'Sauvegarder PNG (+1⭐)' : 'حفظ اللوحة (+1 نجمة)'}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3 bg-[var(--bg-surface-alt)]">
            <div className="flex flex-wrap items-center gap-1.5">
              {['#059669', '#0284c7', '#dc2626', '#d97706', '#7c3aed', '#ec4899', '#0f172a'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setDrawEraser(false);
                    setDrawColor(c);
                  }}
                  className="w-7 h-7 rounded-full border-2 cursor-pointer transition-transform hover:scale-110"
                  style={{
                    backgroundColor: c,
                    borderColor: !drawEraser && drawColor === c ? '#fbbf24' : 'transparent',
                  }}
                  aria-label={`Color ${c}`}
                />
              ))}
              <button
                type="button"
                onClick={() => setDrawEraser((v) => !v)}
                className="px-2.5 py-1 rounded-xl text-xs font-bold border inline-flex items-center gap-1 cursor-pointer"
                style={{
                  backgroundColor: drawEraser ? 'var(--accent-primary)' : 'var(--bg-surface)',
                  color: drawEraser ? 'var(--accent-contrast)' : 'var(--text-primary)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <Eraser className="w-3.5 h-3.5" />
                <span>{language === 'fr' ? 'Gomme' : 'ممحاة'}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {[3, 6, 12, 20].map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setDrawBrush(sz)}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer"
                  style={{
                    backgroundColor: drawBrush === sz ? 'var(--accent-primary)' : 'var(--bg-surface)',
                    color: drawBrush === sz ? 'var(--accent-contrast)' : 'var(--text-primary)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  {formatDigits(sz)}px
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              {['🌙', '⭐', '🕌', '🌴', '🦋', '🌸'].map((stamp) => (
                <button
                  key={stamp}
                  type="button"
                  onClick={() => {
                    const canvas = kidsCanvasRef.current;
                    if (!canvas) return;
                    const ctx = canvas.getContext('2d');
                    if (!ctx) return;
                    ctx.font = '44px serif';
                    ctx.fillText(
                      stamp,
                      60 + Math.random() * (canvas.width - 140),
                      60 + Math.random() * (canvas.height - 100)
                    );
                  }}
                  className="w-8 h-8 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-base flex items-center justify-center hover:scale-110 transition cursor-pointer"
                >
                  {stamp}
                </button>
              ))}
            </div>
          </div>

          <canvas
            ref={(el) => {
              kidsCanvasRef.current = el;
              if (el && !el.dataset.init) {
                el.dataset.init = '1';
                const ctx = el.getContext('2d');
                if (ctx) {
                  ctx.fillStyle = '#ffffff';
                  ctx.fillRect(0, 0, el.width, el.height);
                }
              }
            }}
            width={720}
            height={360}
            onPointerDown={(e) => {
              const canvas = kidsCanvasRef.current;
              if (!canvas) return;
              const ctx = canvas.getContext('2d');
              if (!ctx) return;
              canvas.setPointerCapture(e.pointerId);
              kidsDrawingRef.current = true;
              const rect = canvas.getBoundingClientRect();
              const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * canvas.width;
              const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * canvas.height;
              ctx.beginPath();
              ctx.moveTo(x, y);
              ctx.lineCap = 'round';
              ctx.lineJoin = 'round';
              ctx.lineWidth = drawEraser ? drawBrush * 2.5 : drawBrush;
              ctx.strokeStyle = drawEraser ? '#ffffff' : drawColor;
            }}
            onPointerMove={(e) => {
              if (!kidsDrawingRef.current) return;
              const canvas = kidsCanvasRef.current;
              if (!canvas) return;
              const ctx = canvas.getContext('2d');
              if (!ctx) return;
              const rect = canvas.getBoundingClientRect();
              const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * canvas.width;
              const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * canvas.height;
              ctx.lineTo(x, y);
              ctx.stroke();
            }}
            onPointerUp={() => {
              kidsDrawingRef.current = false;
            }}
            onPointerCancel={() => {
              kidsDrawingRef.current = false;
            }}
            className="w-full h-72 sm:h-80 rounded-2xl border-2 border-dashed border-[var(--accent-primary)] bg-white touch-none cursor-crosshair shadow-inner"
          />
        </div>
      )}

      {/* 8. Kids Educational Cartoons (الرسوم المتحركة الهادفة — 56 حلقة وفيلماً تربوياً) */}
      {activeSubTab === 'cartoons' && (() => {
        type CartoonCategory = 'quran_prophets' | 'seerah_heroes' | 'ethics_learning' | 'classics_clean';
        interface CartoonEntry {
          id: string;
          category: CartoonCategory;
          title: string;
          series: string;
          mp4Url: string;
          searchQuery: string;
          lesson: string;
        }
        const cartoons: CartoonEntry[] = [
          {
            id: 'kc-1',
            category: 'quran_prophets',
            title: 'قصص الحيوان في القرآن — الحلقة ١: غراب ابني آدم',
            series: 'سلسلة قصص الحيوان في القرآن (كامل HD)',
            mp4Url:
              'https://archive.org/download/01_20260115/%D9%82%D8%B5%D8%B5%20%D8%A7%D9%84%D8%AD%D9%8A%D9%88%D8%A7%D9%86%20%D9%81%D9%8A%20%D8%A7%D9%84%D9%82%D8%B1%D8%A2%D9%86%20%D8%A7%D9%84%D8%AD%D9%84%D9%82%D8%A9%2001%20%D8%BA%D8%B1%D8%A7%D8%A8%20%D8%A5%D8%A8%D9%86%D9%89%20%D8%A2%D8%AF%D9%85%20%D8%A7%D9%84%D8%AC%D8%B2%D8%A1%20%D8%A7%D9%84%D8%A7%D9%88%D9%84.ia.mp4',
            searchQuery: 'قصص الحيوان في القرآن الحلقة 1 كاملة يوتيوب',
            lesson: 'تعليم خلق الإحسان والندم على الخطأ والأدب في الخلاف.',
          },
          {
            id: 'kc-2',
            category: 'quran_prophets',
            title: 'قصص الحيوان في القرآن — بقرة بني إسرائيل',
            series: 'سلسلة قصص الحيوان في القرآن (720p)',
            mp4Url:
              'https://archive.org/download/15-2-animal-stories-from-qur-an-720-p-hd/%D9%82%D8%B5%D8%B5%20%D8%A7%D9%84%D8%AD%D9%8A%D9%88%D8%A7%D9%86%20%D9%81%D9%8A%20%D8%A7%D9%84%D9%82%D8%B1%D8%A2%D9%86%20_%20%D8%A7%D9%84%D8%AD%D9%84%D9%82%D8%A9%2014%20_%20%D8%A8%D9%82%D8%B1%D8%A9%20%D8%A8%D9%86%D9%8A%20%D8%A5%D8%B3%D8%B1%D8%A7%D8%A6%D9%8A%D9%84%20-%20%D8%AC%201%20_%20Animal%20Stories%20from%20Qur_an(720P_HD).ia.mp4',
            searchQuery: 'قصص الحيوان في القرآن بقرة بني اسرائيل كاملة',
            lesson: 'المبادرة إلى طاعة أوامر الله وبر الوالدين يجلبان البركة العظيمة.',
          },
          {
            id: 'kc-3',
            category: 'quran_prophets',
            title: 'قصص الحيوان في القرآن — أصحاب السبت والحيتان',
            series: 'سلسلة قصص الحيوان في القرآن (720p)',
            mp4Url:
              'https://archive.org/download/16-1-animal-stories-from-qur-an-720-p-hd/%D9%82%D8%B5%D8%B5%20%D8%A7%D9%84%D8%AD%D9%8A%D9%88%D8%A7%D9%86%20%D9%81%D9%8A%20%D8%A7%D9%84%D9%82%D8%B1%D8%A2%D9%86%20_%20%D8%A7%D9%84%D8%AD%D9%84%D9%82%D8%A9%2016%20_%20%D8%A3%D8%B5%D8%AD%D8%A7%D8%A8%20%D8%A7%D9%84%D8%B3%D8%A8%D8%AA%20-%20%D8%AC%201%20_%20Animal%20Stories%20from%20Qur_an(720P_HD).ia.mp4',
            searchQuery: 'قصص الحيوان في القرآن حيتان اصحاب السبت كاملة',
            lesson: 'الصدق في العهد وعدم التحايل على أوامر الله تعالى.',
          },
          {
            id: 'kc-4',
            category: 'quran_prophets',
            title: 'قصص الحيوان في القرآن — كلب أهل الكهف والفتية المؤمنون',
            series: 'سلسلة قصص الحيوان في القرآن (720p)',
            mp4Url:
              'https://archive.org/download/26-2-animal-stories-from-qur-an-720-p-hd/%D9%82%D8%B5%D8%B5%20%D8%A7%D9%84%D8%AD%D9%8A%D9%88%D8%A7%D9%86%20%D9%81%D9%8A%20%D8%A7%D9%84%D9%82%D8%B1%D8%A2%D9%86%20_%20%D8%A7%D9%84%D8%AD%D9%84%D9%82%D8%A9%2025%20_%20%D9%83%D9%84%D8%A8%20%D8%A3%D9%87%D9%84%20%D8%A7%D9%84%D9%83%D9%87%D9%81%20-%20%D8%AC%201%20_%20Animal%20Stories%20from%20Qur_an(720P_HD).mp4',
            searchQuery: 'قصص الحيوان في القرآن كلب اهل الكهف كاملة',
            lesson: 'فضل الصحبة الصالحة والثبات على الإيمان وحفظ الله للمؤمنين.',
          },
          {
            id: 'kc-5',
            category: 'quran_prophets',
            title: 'قصص الأنبياء للأطفال — قصة نبي الله إسماعيل عليه السلام',
            series: 'حكايات إسلامية هادفة للأطفال (بدون موسيقى)',
            mp4Url:
              'https://archive.org/download/chigireiwohK7SieWece/%D9%82%D8%B5%D8%B5%20%D8%A7%D8%B7%D9%81%D8%A7%D9%84%20%7C%20%D9%82%D8%B5%D8%A9%20%D8%A7%D8%B3%D9%85%D8%A7%D8%B9%D9%8A%D9%84%20%D8%B9%D9%84%D9%8A%D9%87%20%D8%A7%D9%84%D8%B3%D9%84%D8%A7%D9%85%20-%D9%82%D8%B5%D8%B5%20%D8%A7%D9%84%D8%A7%D9%86%D8%A8%D9%8A%D8%A7%D8%A1%20%D9%84%D9%84%D8%A7%D8%B7%D9%81%D8%A7%D9%84-%D9%83%D8%B1%D8%AA%D9%88%D9%86%20%D8%A8%D8%B1%D8%A7%D8%B9%D9%85%20-%20%D9%83%D8%B1%D8%AA%D9%88%D9%86%20%D8%A7%D8%B7%D9%81%D8%A7%D9%84%20-%20%D8%AD%D9%83%D8%A7%D9%8A%D8%A7%D8%AA%20%D8%A7%D8%B3%D9%84%D8%A7%D9%85%D9%8A%D8%A9-UC6DWpfBkCY-nomusic.mp4',
            searchQuery: 'كرتون قصة اسماعيل عليه السلام للاطفال بدون موسيقى',
            lesson: 'التوكل على الله وبر الوالدين والطاعة عند الابتلاء.',
          },
          ...(
            [
              ['quran_prophets', 'قصص الحيوان في القرآن — هدهد سليمان عليه السلام', 'سلسلة قصص الحيوان في القرآن', 'قصص الحيوان في القرآن هدهد سليمان كاملة', 'أداء الأمانة ونقل الخبر الصادق والدعوة إلى التوحيد.'],
              ['quran_prophets', 'قصص الحيوان في القرآن — نملة سليمان', 'سلسلة قصص الحيوان في القرآن', 'قصص الحيوان في القرآن نملة سليمان كاملة', 'النصح للآخرين والجد والاجتهاد وحماية الجماعة.'],
              ['quran_prophets', 'قصص الحيوان في القرآن — ناقة نبي الله صالح', 'سلسلة قصص الحيوان في القرآن', 'قصص الحيوان في القرآن ناقة صالح كاملة', 'احترام آيات الله وعدم الاعتداء على المخلوقات.'],
              ['quran_prophets', 'قصص الحيوان في القرآن — حوت نبي الله يونس', 'سلسلة قصص الحيوان في القرآن', 'قصص الحيوان في القرآن حوت يونس كاملة', 'فضل التسبيح والاعتراف بالذنب في تفريج الكربات.'],
              ['quran_prophets', 'قصص الحيوان في القرآن — طير أبابيل وحماية الكعبة', 'سلسلة قصص الحيوان في القرآن', 'قصص الحيوان في القرآن طير ابابيل كاملة', 'حفظ الله لبيته الحرام وللإيمان الصادق.'],
              ['quran_prophets', 'قصص الحيوان في القرآن — ذئب نبي الله يوسف وبراءته', 'سلسلة قصص الحيوان في القرآن', 'قصص الحيوان في القرآن ذئب يوسف كاملة', 'الصبر على الظلم وحفظ الله للصادقين.'],
              ['quran_prophets', 'قصص الإنسان في القرآن — ذو القرنين وبناء السد', 'سلسلة قصص الإنسان في القرآن', 'قصص الانسان في القرآن ذو القرنين كاملة', 'استثمار العلم والقوة في نفع الناس وإعمار الأرض.'],
              ['quran_prophets', 'قصص الإنسان في القرآن — أصحاب الأخدود', 'سلسلة قصص الإنسان في القرآن', 'قصص الانسان في القرآن اصحاب الاخدود كاملة', 'الثبات على الإيمان بالله عز وجل.'],
              ['quran_prophets', 'قصص الإنسان في القرآن — طالوت وجالوت', 'سلسلة قصص الإنسان في القرآن', 'قصص الانسان في القرآن طالوت وجالوت كاملة', 'النصر بالإيمان والصبر والطاعة لا بالكثرة فقط.'],
              ['quran_prophets', 'قصص النساء في القرآن — آسيا امرأة فرعون', 'سلسلة قصص النساء في القرآن', 'قصص النساء في القرآن اسيا امرأة فرعون كاملة', 'طلب الجار قبل الدار والتمسك بالإيمان.'],
              ['quran_prophets', 'قصص النساء في القرآن — أم موسى عليه السلام', 'سلسلة قصص النساء في القرآن', 'قصص النساء في القرآن ام موسى كاملة', 'حسن الظن بالله واليقين بوعده الحق.'],
              ['quran_prophets', 'قصص الآيات في القرآن — آية الكرسي وعظمتها', 'سلسلة قصص الآيات في القرآن', 'قصص الايات في القرآن اية الكرسي كاملة', 'التدبر في أسماء الله وصفاته والتحصن بالأذكار.'],
              ['quran_prophets', 'قصص العجائب في القرآن — مائدة عيسى عليه السلام', 'سلسلة قصص العجائب في القرآن', 'قصص العجائب في القرآن كاملة', 'شكر النعم وتجنب الجحود والشك.'],

              ['seerah_heroes', 'حبيب الله محمد ﷺ — المولد الشريف والطفولة', 'السيرة النبوية بالرسوم المتحركة', 'مسلسل حبيب الله كرتون الحلقة 1 كاملة', 'تعلم محبة النبي ﷺ والاقتداء بأخلاقه من الصغر.'],
              ['seerah_heroes', 'حبيب الله محمد ﷺ — الهجرة إلى المدينة المنورة', 'السيرة النبوية بالرسوم المتحركة', 'مسلسل حبيب الله كرتون الهجرة كاملة', 'الصبر والتخطيط وحسن التوكل على الله.'],
              ['seerah_heroes', 'حبيب الله محمد ﷺ — فتح مكة والعفو العام', 'السيرة النبوية بالرسوم المتحركة', 'مسلسل حبيب الله فتح مكة للاطفال', 'التسامح عند المقدرة والوفاء بالعهود.'],
              ['seerah_heroes', 'أصحاب الرسول ﷺ — الصديق أبو بكر رضي الله عنه', 'كرتون الصحابة الكرام', 'كرتون ابو بكر الصديق للاطفال', 'الصدق والتضحية في سبيل الحق والصحبة الوفية.'],
              ['seerah_heroes', 'أصحاب الرسول ﷺ — الفاروق عمر بن الخطاب', 'كرتون الصحابة الكرام', 'كرتون عمر بن الخطاب للاطفال', 'العدل والشجاعة والرفق بالضعفاء.'],
              ['seerah_heroes', 'محمد الفاتح — فيلم كرتون للأطفال', 'الأبطال التاريخيون بالرسوم', 'فيلم كرتون محمد الفاتح مدبلج كامل', 'الإصرار والعلم وتحقيق البشارة النبوية.'],
              ['seerah_heroes', 'صلاح الدين الأيوبي — بطل حطين للأطفال', 'الأبطال التاريخيون بالرسوم', 'كرتون صلاح الدين الايوبي كامل مدبلج', 'النبل والشهامة والرحمة حتى في القوة.'],
              ['seerah_heroes', 'طارق بن زياد — رحلة الأبطال للأطفال', 'الأبطال التاريخيون بالرسوم', 'كرتون طارق بن زياد كامل', 'العزيمة والاعتماد على الله في الأزمات.'],
              ['seerah_heroes', 'خالد بن الوليد — سيف الله المسلول', 'الأبطال التاريخيون بالرسوم', 'كرتون خالد بن الوليد للاطفال كامل', 'الشجاعة والتخطيط الاستراتيجي والتواضع.'],
              ['seerah_heroes', 'عقبة بن نافع — فاتح المغرب الإسلامي', 'الأبطال التاريخيون بالرسوم', 'كرتون عقبة بن نافع للاطفال', 'عزيمة الدعوة والإخلاص في نشر الخير.'],
              ['seerah_heroes', 'علماء المسلمون — الحسن بن الهيثم وابن سينا للأطفال', 'عباقرة الحضارة الإسلامية', 'كرتون علماء المسلمين الحسن بن الهيثم للاطفال', 'حب البحث العلمي والتجربة والمثابرة.'],
              ['seerah_heroes', 'الأمير عبد القادر الجزائري — قصة بطل للأطفال', 'أبطال الجزائر بالرسوم', 'قصة الامير عبد القادر للاطفال كرتون', 'محبة الوطن والشهامة والوفاء والعلم.'],

              ['ethics_learning', 'آداب المسلم الصغير — النظافة والصدق وبر الوالدين', 'تعليم الأطفال (بدون موسيقى)', 'كرتون تعليم الاطفال الصدق وبر الوالدين بدون موسيقى', 'غرس الآداب الإسلامية بأسلوب شيق للأطفال.'],
              ['ethics_learning', 'تعليم الوضوء والصلاة للأطفال خطوة بخطوة', 'تعليم الأطفال (بدون موسيقى)', 'كرتون تعليم الوضوء والصلاة للاطفال بدون موسيقى', 'تعلّم طهارة البدن وخطوات الصلاة بوضوح.'],
              ['ethics_learning', 'سراج — تعليم الحروف العربية بقصص ممتعة', 'تعليم الصغار التفاعلي', 'برنامج سراج لتعليم الحروف العربية للاطفال', 'تعلم القراءة العربية وحب اللغة الجميلة.'],
              ['ethics_learning', 'زكريا يتعلم أركان الإسلام الخمسة', 'تعليم الأطفال الإيماني', 'تعلم مع زكريا اركان الاسلام للاطفال', 'فهم مبادئ الإسلام الخمسة بيسر وسعادة.'],
              ['ethics_learning', 'زكريا يتعلم القرآن الكريم — جزء عم بالترديد', 'المصحف المعلم للأطفال', 'تعلم مع زكريا سورة الفاتحة وقصار السور', 'تحبيب حفظ قصار السور مع الترديد السليم.'],
              ['ethics_learning', 'أذكار الصباح والمساء والنوم بالرسوم للأطفال', 'حصن المسلم الصغير', 'كرتون اذكار الصباح والمساء للاطفال بدون موسيقى', 'التعود على ذكر الله عند الاستيقاظ والنوم والطعام.'],
              ['ethics_learning', 'مغامرات حمودي — آداب الاستئذان واحترام الجار', 'قيم وأخلاق الأطفال', 'كرتون آداب الاستئذان وحق الجار للاطفال', 'تربية الطفل على الاستئذان ومراعاة حقوق الجيران.'],
              ['ethics_learning', 'كرتون الأمانة والصدق — الراعي الصغير والذئب', 'حكايات تربوية هادفة', 'كرتون الراعي الكذاب القصة كاملة للاطفال', 'التحذير من الكذب وترسيخ قيمة الصدق والوفاء.'],
              ['ethics_learning', 'تعليم الحساب والجمع والطرح بأسلوب الكرتون', 'الرياضيات المرحة للأطفال', 'تعليم الجمع والطرح للاطفال كرتون بالعربي', 'تطوير مهارة الحساب الذهني للأطفال بطريقة بصرية.'],
              ['ethics_learning', 'أعضاء الجسم ووظائفها — رحلة علمية للأطفال', 'العلوم المبسطة بالرسوم', 'شرح جسم الانسان للاطفال كرتون بالعربي', 'التفكر في خلق الله والحفاظ على صحة الجسم.'],
              ['ethics_learning', 'الحيوانات وأصواتها وفوائدها — موسوعة الصغار', 'الطبيعة للأطفال', 'اسماء الحيوانات واصواتها للاطفال بالعربي', 'معرفة أسماء الكائنات والرحمة بالحيوان.'],
              ['ethics_learning', 'البيئة النظيفة وترشيد الماء — كرتون توعوي', 'طفل يحمي البيئة', 'كرتون المحافظة على الماء والبيئة للاطفال', 'الاعتدال في استهلاك الماء وعدم التبذير.'],
              ['ethics_learning', 'أبنائي الأعزاء — آداب الطريق ومساعدة كبار السن', 'آداب المجتمع للصغار', 'كرتون آداب الطريق ومساعدة كبار السن للاطفال', 'تعزيز اللطف واحترام الكبار وأدب السير.'],

              ['classics_clean', 'مغامرات عدنان ولينا — الحلقات الكاملة', 'كرتون الزمن الجميل النظيف', 'عدنان ولينا الحلقة 1 كاملة مدبلج', 'الصداقة وحماية الأرض والعمل الصالح.'],
              ['classics_clean', 'عهد الأصدقاء — روميو وألفريدو', 'كرتون الزمن الجميل الهادف', 'عهد الاصدقاء الحلقة 1 كاملة مدبلج', 'قيمة الصداقة الحقيقية والأمل رغم التعب.'],
              ['classics_clean', 'مغامرات السندباد البحري للأطفال', 'كرتون الزمن الجميل', 'مغامرات سندباد الحلقة 1 كاملة', 'الشجاعة والتعاون والاستكشاف.'],
              ['classics_clean', 'جزيرة الكنز — جيم هوكنز', 'كرتون الزمن الجميل', 'جزيرة الكنز الحلقة 1 كاملة مدبلج', 'الذكاء والحذر والوفاء بالوعد.'],
              ['classics_clean', 'الفتى النبيل — سدريك (القيم واللطف)', 'كرتون تربوي هادف', 'الفتى النبيل الحلقة 1 كاملة مدبلج', 'رقة القلب وكسب الناس بحسن الخلق.'],
              ['classics_clean', 'حكايات ما أحلاها — قصص عالمية تربوية', 'كرتون تربوي للأطفال', 'حكايات ما احلاها الحلقة 1 كاملة', 'الدروس الأخلاقية من حكايات الشعوب.'],
              ['classics_clean', 'السنافر وروح التعاون في القرية', 'كرتون الأطفال اللطيف', 'السنافر الحلقة 1 مدبلج كامل', 'التعاون وحب الخير والبعد عن الأنانية.'],
              ['classics_clean', 'دروب ريمي — الفتى الشريد وقيمة العمل', 'كرتون الزمن الجميل', 'دروب ريمي الحلقة 1 كاملة مدبلج', 'الصبر على الشدائد والكسب الحلال والعلم.'],
              ['classics_clean', 'هايدي — جبال الألب والطفولة البريئة', 'كرتون الزمن الجميل', 'هايدي الحلقة 1 كاملة مدبلج عربي', 'محبة الطبيعة وإدخال السرور على القلوب.'],
              ['classics_clean', 'سنان في الغابة السعيدة — حل النزاعات بالحب', 'كرتون الزمن الجميل', 'مغامرات سنان الحلقة 1 كاملة', 'الإصلاح بين الأصدقاء وتجنب الغضب.'],
              ['classics_clean', 'افتح يا سمسم — الحلقات التعليمية الكلاسيكية', 'كلاسيكيات التعليم العربي', 'افتح يا سمسم حلقة كاملة قديمة', 'التربية الجماعية وتعلم القيم واللغة.'],
              ['classics_clean', 'كابتن ماجد — الروح الرياضية والعمل الجماعي', 'كرتون الرياضة والأخلاق', 'كابتن ماجد الحلقة 1 كاملة مدبلج', 'المثابرة والتدريب وروح الفريق الواحد.'],
              ['classics_clean', 'مغامرات بسمة وعبدو — القراءة والمطالعة', 'كرتون تعليمي عربي', 'بسمة وعبدو الحلقة 1 كاملة مدبلج', 'الشغف بالكتاب والمكتبة وحب الاستطلاع العلمي.'],
            ] as Array<[CartoonCategory, string, string, string, string]>
          ).map((entry, idx) => ({
            id: `kc-${idx + 6}`,
            category: entry[0],
            title: entry[1],
            series: entry[2],
            mp4Url: '',
            searchQuery: entry[3],
            lesson: entry[4],
          })),
        ];

        const filteredCartoons = cartoons.filter((c) => {
          const catMatch = cartoonCategory === 'all' || c.category === cartoonCategory;
          if (!catMatch) return false;
          const q = cartoonSearch.trim().toLowerCase();
          if (!q) return true;
          return (
            c.title.toLowerCase().includes(q) ||
            c.series.toLowerCase().includes(q) ||
            c.lesson.toLowerCase().includes(q)
          );
        });
        const activeCartoon =
          cartoons.find((c) => c.id === selectedCartoonId) ||
          filteredCartoons[0] ||
          cartoons[selectedCartoonIdx % cartoons.length] ||
          cartoons[0];

        const catTabs: { id: 'all' | CartoonCategory; label: string }[] = [
          { id: 'all', label: `الكل (${formatDigits(cartoons.length)})` },
          { id: 'quran_prophets', label: 'قصص القرآن والأنبياء' },
          { id: 'seerah_heroes', label: 'السيرة والأبطال' },
          { id: 'ethics_learning', label: 'تعليم القيم والحروف' },
          { id: 'classics_clean', label: 'كلاسيكيات الزمن الجميل' },
        ];

        return (
          <div
            className="rounded-3xl p-4 sm:p-6 space-y-4 w-full max-w-full min-w-0"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                  <Tv className="w-5 h-5 text-[var(--accent-primary)]" />
                  <span>{language === 'fr' ? 'Dessins Animés Éducatifs' : 'مسرح الرسوم المتحركة الإسلامية والتربوية'}</span>
                </h3>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  مكتبة شاملة تضم {formatDigits(cartoons.length)} حلقة وفيلماً كرتونياً آمناً وهادفا للأطفال
                </p>
              </div>
              <span className="px-3 py-1 rounded-xl bg-[var(--gold-soft)] text-[var(--accent-gold)] text-xs font-bold whitespace-nowrap">
                {formatDigits(filteredCartoons.length)} / {formatDigits(cartoons.length)} حلقة
              </span>
            </div>

            <YouTubeEmbedPlayer
              key={activeCartoon.id}
              mp4Url={activeCartoon.mp4Url}
              title={activeCartoon.title}
              searchFallbackQuery={activeCartoon.searchQuery || activeCartoon.title}
            />

            <div
              className="rounded-2xl p-3.5 text-xs space-y-1"
              style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--text-primary)' }}
            >
              <div className="font-extrabold text-[var(--accent-gold)]">{activeCartoon.series}</div>
              <div className="font-bold text-sm">{activeCartoon.title}</div>
              <p className="text-[var(--text-secondary)]">العبرة التربوية: {activeCartoon.lesson}</p>
            </div>

            {/* Category Filters & Search */}
            <div className="space-y-2.5">
              <div className="relative">
                <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  value={cartoonSearch}
                  onChange={(e) => setCartoonSearch(e.target.value)}
                  placeholder="ابحث عن مسلسل كرتون، قصة نبي، بطل إسلامي، أو كرتون كلاسيكي..."
                  className="w-full min-h-[42px] ps-9 pe-3 rounded-2xl text-xs sm:text-sm border outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    color: 'var(--text-primary)',
                    borderColor: 'var(--border-subtle)',
                  }}
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {catTabs.map((tab) => {
                  const active = cartoonCategory === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setCartoonCategory(tab.id)}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap cursor-pointer transition"
                      style={{
                        backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                        color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                        border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                      }}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {filteredCartoons.map((c, idx) => {
                const isSelected = activeCartoon.id === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setSelectedCartoonId(c.id);
                      setSelectedCartoonIdx(idx);
                    }}
                    className="text-start rounded-2xl p-3.5 border transition cursor-pointer flex flex-col justify-between gap-2 min-h-[96px]"
                    style={{
                      backgroundColor: isSelected ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                      borderColor: isSelected ? 'var(--accent-primary)' : 'var(--border-subtle)',
                    }}
                  >
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-[var(--accent-gold)] block truncate">{c.series}</span>
                      <div className="text-xs sm:text-sm font-extrabold text-[var(--text-primary)]">{c.title}</div>
                      <p className="text-[11px] text-[var(--text-muted)] line-clamp-2">{c.lesson}</p>
                    </div>
                    <span className="text-[11px] font-bold text-[var(--accent-primary)]">
                      {isSelected ? 'قيد التشغيل الآن ✓' : 'تشغيل الحلقة ◀'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* 9. Kids Concentration & Intelligence Lab */}
      {activeSubTab === 'focus_games' && (
        <KidsFocusGamesLab
          language={language}
          earnedGameStars={earnedGameStars}
          onEarnStars={(stars) => setEarnedGameStars((prev) => prev + stars)}
        />
      )}

      {/* Story Popup Modal (Complete Multi-Scene Expanded Narrative) */}
      {selectedStory && (() => {
        const sections = expandStoryToFullText(selectedStory, language);
        const curIdx = storyList.findIndex((s) => s.id === selectedStory.id);
        const fullCopy = `${selectedStory.title[language]}\n${sections.opening}\n\n${sections.events}\n\n${sections.dialogueAndWisdom}\n\n${sections.familyPractice}`;
        return (
          <div
            className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center p-2 pt-3 sm:p-5 sm:pt-6"
            role="dialog"
            aria-modal="true"
            aria-label={selectedStory.title[language]}
          >
            <div className="fixed inset-0 bg-black/55 backdrop-blur-xs" onClick={() => setSelectedStory(null)} />
            <div
              className="relative z-10 w-full sm:max-w-2xl rounded-3xl p-5 sm:p-7 space-y-5 mb-6"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1.5px solid var(--accent-gold)',
                boxShadow: '0 24px 64px rgba(0,0,0,0.35)',
              }}
            >
              <div className="flex items-start justify-between gap-3 pb-4" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                <div>
                  <div className="text-xs font-semibold" style={{ color: 'var(--accent-gold)' }}>
                    {selectedStory.heroName[language]} · {selectedStory.ageNote[language]}
                  </div>
                  <h3 className="mt-1 text-lg sm:text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                    {selectedStory.title[language]}
                  </h3>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      printOrSaveAsPdf(
                        selectedStory.title[language],
                        `${selectedStory.heroName[language]} · ${selectedStory.ageNote[language]}`,
                        buildStoryExportSections(selectedStory),
                        language
                      )
                    }
                    className="min-h-[40px] px-3 rounded-xl text-xs font-bold flex items-center gap-1"
                    style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadWordDoc(
                        selectedStory.id,
                        selectedStory.title[language],
                        `${selectedStory.heroName[language]} · ${selectedStory.ageNote[language]}`,
                        buildStoryExportSections(selectedStory),
                        language
                      )
                    }
                    className="min-h-[40px] px-2.5 rounded-xl text-xs font-semibold flex items-center gap-1"
                    style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>DOC</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadStory(selectedStory)}
                    className="min-h-[40px] px-2.5 rounded-xl text-xs font-semibold flex items-center gap-1"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>TXT</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(fullCopy);
                      setCopiedStory(true);
                      setTimeout(() => setCopiedStory(false), 1600);
                    }}
                    className="min-h-[40px] px-2.5 rounded-xl text-xs font-semibold flex items-center gap-1"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                  >
                    {copiedStory ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedStory ? (language === 'ar' ? 'تم النسخ' : 'Copied') : language === 'ar' ? 'نسخ' : 'Copy'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedStory(null)}
                    aria-label="Close"
                    className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-xs sm:text-sm font-semibold leading-relaxed" style={{ color: 'var(--accent-primary)' }}>
                  {sections.opening}
                </p>

                <p className="font-arabic-serif whitespace-pre-line text-base sm:text-lg leading-[2.05]" style={{ color: 'var(--text-primary)' }}>
                  {sections.events}
                </p>

                <div className="p-4 rounded-2xl text-xs sm:text-sm font-medium whitespace-pre-line leading-relaxed" style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--text-primary)' }}>
                  {sections.dialogueAndWisdom}
                </div>

                {sections.familyPractice.trim() && (
                  <div className="p-4 rounded-2xl text-xs sm:text-sm whitespace-pre-line leading-relaxed" style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-secondary)' }}>
                    {sections.familyPractice}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {curIdx > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedStory(storyList[curIdx - 1])}
                    className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                  >
                    {language === 'ar' ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                    <span>{language === 'ar' ? 'السابقة' : 'Prev'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    toggleStoryDone(selectedStory.id);
                    setSelectedStory(null);
                  }}
                  className="flex-1 min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2"
                  style={{
                    backgroundColor: completedStories.includes(selectedStory.id) ? 'var(--accent-soft)' : 'var(--accent-primary)',
                    color: completedStories.includes(selectedStory.id) ? 'var(--accent-primary)' : 'var(--accent-contrast)',
                  }}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{completedStories.includes(selectedStory.id) ? tLocal.readDone : tLocal.markRead}</span>
                </button>

                {curIdx >= 0 && curIdx < storyList.length - 1 && (
                  <button
                    type="button"
                    onClick={() => setSelectedStory(storyList[curIdx + 1])}
                    className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                  >
                    <span>{language === 'ar' ? 'التالية' : 'Next'}</span>
                    {language === 'ar' ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Always-accessible Interactive Drawing, Coloring Book & Arabic Calligraphy Studio */}
      <div className="pt-2">
        <KidsDrawingCalligraphyStudio language={language} />
      </div>
    </section>
  );
};
