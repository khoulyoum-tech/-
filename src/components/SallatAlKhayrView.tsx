import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  BookCopy,
  BookMarked,
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Download,
  FileText,
  GraduationCap,
  HeartHandshake,
  History,
  Library,
  Mail,
  Plus,
  Printer,
  Search,
  ShoppingBasket,
  Users,
  X,
} from 'lucide-react';
import { Language, LibrarySubTab, SallatProgramId } from '../types';
import { formatDigits } from '../data/adhkar';
import {
  downloadTextFile,
  downloadWordDoc,
  ExportSection,
  printOrSaveAsPdf,
} from '../utils/bookExporter';
import {
  ExchangeBookItem,
  HIFZ_JUZ_TRACKS,
  INITIAL_EXCHANGE_BOOKS,
  KHAYR_INITIATIVES,
  MUTUN_HADITH_TRACKS,
  MutunDiscipline,
  MutunTrackItem,
  SALLAT_PROGRAMS_META,
  SIYAR_STUDY_CIRCLES,
} from '../data/sallatAlKhayr';
import { useHistoryBackStep } from '../utils/appHistory';
import { scrollToViewportTop } from '../utils/scrollTop';

interface SallatAlKhayrViewProps {
  language: Language;
  initialProgram?: SallatProgramId;
  onOpenQuran: () => void;
  onOpenLibrary: (subTab: LibrarySubTab) => void;
  onOpenAdhkar: () => void;
  onOpenCharityOrphans: () => void;
}

export const SallatAlKhayrView: React.FC<SallatAlKhayrViewProps> = ({
  language,
  initialProgram = 'book_exchange',
  onOpenQuran,
  onOpenLibrary,
  onOpenAdhkar,
  onOpenCharityOrphans,
}) => {
  const [activeProgram, setActiveProgram] = useState<SallatProgramId>(initialProgram);

  useEffect(() => {
    setActiveProgram(initialProgram);
    scrollToViewportTop();
  }, [initialProgram]);

  // 1. Book Exchange state
  const [books, setBooks] = useState<ExchangeBookItem[]>(() => {
    try {
      const raw = localStorage.getItem('maalem_sallat_exchange_books');
      return raw ? (JSON.parse(raw) as ExchangeBookItem[]) : INITIAL_EXCHANGE_BOOKS;
    } catch {
      return INITIAL_EXCHANGE_BOOKS;
    }
  });
  const [bookSearch, setBookSearch] = useState('');
  const [requestedBookIds, setRequestedBookIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('maalem_sallat_requested_books');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [newTitle, setNewTitle] = useState('');
  const [newAuthor, setNewAuthor] = useState('');
  const [newCity, setNewCity] = useState('تبسة');
  const [newMode, setNewMode] = useState<'exchange' | 'loan'>('exchange');
  const [showAddBookForm, setShowAddBookForm] = useState(false);

  // 2. Quran Hifz state
  const [memorizedJuzs, setMemorizedJuzs] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem('maalem_sallat_hifz_juz');
      return raw ? (JSON.parse(raw) as number[]) : [30];
    } catch {
      return [30];
    }
  });
  const [dailyNewPages, setDailyNewPages] = useState<number>(() => {
    const raw = localStorage.getItem('maalem_sallat_hifz_daily_pages');
    return raw ? Number(raw) || 1 : 1;
  });

  // 3. Hadith & Mutun progress + Interactive Reader state
  const [mutunProgress, setMutunProgress] = useState<Record<string, number>>(() => {
    try {
      const raw = localStorage.getItem('maalem_sallat_mutun_progress');
      return raw ? (JSON.parse(raw) as Record<string, number>) : { 'mutun-nawawi': 5 };
    } catch {
      return { 'mutun-nawawi': 5 };
    }
  });
  const [mutunDisciplineFilter, setMutunDisciplineFilter] = useState<MutunDiscipline | 'all'>('all');
  const [studyingMutn, setStudyingMutn] = useState<MutunTrackItem | null>(null);
  const [copiedMutnUnitId, setCopiedMutnUnitId] = useState<string | null>(null);

  useHistoryBackStep(Boolean(studyingMutn), () => setStudyingMutn(null));

  // 4. Siyar circles joined/completed
  const [completedCircles, setCompletedCircles] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('maalem_sallat_siyar_circles');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  // 5. Volunteer Khayr initiatives joined
  const [joinedInitiatives, setJoinedInitiatives] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('maalem_sallat_initiatives');
      return raw ? (JSON.parse(raw) as string[]) : ['ki-iqra'];
    } catch {
      return ['ki-iqra'];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('maalem_sallat_exchange_books', JSON.stringify(books));
      localStorage.setItem('maalem_sallat_requested_books', JSON.stringify(requestedBookIds));
      localStorage.setItem('maalem_sallat_hifz_juz', JSON.stringify(memorizedJuzs));
      localStorage.setItem('maalem_sallat_hifz_daily_pages', String(dailyNewPages));
      localStorage.setItem('maalem_sallat_mutun_progress', JSON.stringify(mutunProgress));
      localStorage.setItem('maalem_sallat_siyar_circles', JSON.stringify(completedCircles));
      localStorage.setItem('maalem_sallat_initiatives', JSON.stringify(joinedInitiatives));
    } catch {
      // ignore
    }
  }, [
    books,
    requestedBookIds,
    memorizedJuzs,
    dailyNewPages,
    mutunProgress,
    completedCircles,
    joinedInitiatives,
  ]);

  const filteredBooks = useMemo(() => {
    const q = bookSearch.trim().toLowerCase();
    if (!q) return books;
    return books.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.city.toLowerCase().includes(q)
    );
  }, [books, bookSearch]);

  const totalJoinedPrograms =
    requestedBookIds.length +
    memorizedJuzs.length +
    Object.values(mutunProgress).filter((v) => v > 0).length +
    completedCircles.length +
    joinedInitiatives.length;

  const handleAddExchangeBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newAuthor.trim()) return;
    const item: ExchangeBookItem = {
      id: `ex_user_${Date.now()}`,
      title: newTitle.trim(),
      author: newAuthor.trim(),
      category: { ar: 'مشاركة عضو', fr: 'Partage membre', en: 'Member Offer' },
      city: newCity.trim() || 'تبسة',
      condition: { ar: 'نسخة صالحة للقراءة', fr: 'Bon état', en: 'Good reading copy' },
      ownerLabel: language === 'ar' ? 'مساهمتي في تبادل الكتب' : 'My Offer',
      loanDays: 21,
      mode: newMode,
    };
    setBooks((prev) => [item, ...prev]);
    setNewTitle('');
    setNewAuthor('');
    setShowAddBookForm(false);
  };

  const buildMutnSections = (mutn: MutunTrackItem): ExportSection[] => {
    const units = mutn.studyUnits ?? [];
    if (units.length === 0) {
      return [{ title: mutn.title[language], body: `${mutn.summary[language]}\n\n${mutn.sampleArabic}` }];
    }
    return units.map((u, i) => ({
      title: `${i + 1}. ${u.title[language]}`,
      body: `${u.arabicText}\n\n${u.commentary[language]}`,
    }));
  };

  const handleDownloadMutn = (mutn: MutunTrackItem) => {
    const units = mutn.studyUnits ?? [];
    const text = [
      mutn.title[language],
      `${mutn.author[language]} · ${mutn.level[language]}`,
      '='.repeat(44),
      mutn.summary[language],
      '',
      mutn.sampleArabic,
      '',
      ...units.flatMap((u, i) => [
        `${i + 1}. ${u.title[language]}`,
        '-'.repeat(30),
        u.arabicText,
        u.commentary[language],
        '',
      ]),
    ].join('\n');
    downloadTextFile(`${mutn.id}.txt`, text);
  };

  const t = {
    ar: {
      title: 'سلة الخير — برامج العلم والعمل الصالح',
      subtitle:
        'مساحة متكاملة للتعاون على البر والتقوى: تبادل الكتب وإعارتها، حفظ القرآن الكريم، حفظ الأحاديث والمتون، تدارس السير والتراجم، ومبادرات التطوع النافع.',
      enrolledCount: 'إنجازات وبرامج مفعّلة في سلتك',
      goCharity: 'انتقل إلى كفالة اليتامى والمساكين',
      addBookBtn: 'اعرض كتاباً للتبادل أو الإعارة',
      searchBooks: 'ابحث عن كتاب، مؤلف، أو مدينة...',
      exchangeBadge: 'متاح للتبادل',
      loanBadge: 'إعارة مجانية',
      requestBook: 'اطلب الاستعارة / التبادل',
      requestedBook: 'تم الحجز في سلتك ✓',
      openDigitalLib: 'تصفح المكتبة الرقمية (308 كتاباً)',
      hifzProgressLabel: 'الأجزاء المحفوظة والمراجعة',
      openMushaf: 'افتح المصحف المزخرف للمتابعة',
      mutunAddUnit: '+ درس جديد',
      mutunOpenLib: 'تصفح الكتب والفتاوى',
      siyarToggle: 'تفعيل في ورد المدارسة الأسبوعي',
      siyarJoined: 'مُدرج في خطة المدارسة ✓',
      siyarOpenSection: 'انتقل إلى قسم السير والتاريخ',
      joinInitiative: 'انضم للبرنامج',
      joinedInitiative: 'مشارك ✓',
    },
    fr: {
      title: 'Panier du Bien — Savoir & Initiatives Utiles',
      subtitle:
        'Espace dédié aux programmes de bienfaisance : échange de livres, mémorisation du Coran, Hadiths & Moutoun, cercles de Sîrah et actions bénévoles.',
      enrolledCount: 'Programmes et suivis actifs',
      goCharity: 'Aller au Parrainage des Orphelins',
      addBookBtn: 'Proposer un livre',
      searchBooks: 'Rechercher un livre, auteur ou ville...',
      exchangeBadge: 'Échange',
      loanBadge: 'Prêt gratuit',
      requestBook: 'Réserver ce livre',
      requestedBook: 'Ajouté à votre panier ✓',
      openDigitalLib: 'Ouvrir la Bibliothèque (308 livres)',
      hifzProgressLabel: 'Jouz mémorisés & révisés',
      openMushaf: 'Ouvrir le Moushaf Orné',
      mutunAddUnit: '+ 1 leçon',
      mutunOpenLib: 'Voir les livres & fatawa',
      siyarToggle: 'Suivre ce cercle d’étude',
      siyarJoined: 'Dans votre programme ✓',
      siyarOpenSection: 'Ouvrir Sîrah & Histoire',
      joinInitiative: 'Rejoindre',
      joinedInitiative: 'Inscrit ✓',
    },
    en: {
      title: 'Basket of Goodness — Knowledge & Community Programs',
      subtitle:
        'A dedicated space for uplifting programs: book exchange & lending, Quran memorization, Hadith & Mutun tracks, Seerah study circles, and community outreach.',
      enrolledCount: 'Active Programs & Milestones',
      goCharity: 'Go to Orphans & Needy Care',
      addBookBtn: 'Offer a Book for Swap/Loan',
      searchBooks: 'Search book title, author, or city...',
      exchangeBadge: 'Book Swap',
      loanBadge: 'Free Loan',
      requestBook: 'Request Swap / Loan',
      requestedBook: 'Added to Your Basket ✓',
      openDigitalLib: 'Browse 308-Book Library',
      hifzProgressLabel: 'Juz Tracked & Reviewed',
      openMushaf: 'Open Ornate Mushaf',
      mutunAddUnit: '+1 Unit',
      mutunOpenLib: 'Open Books & Fatwas',
      siyarToggle: 'Join Study Circle',
      siyarJoined: 'Enrolled ✓',
      siyarOpenSection: 'Open Biographies & History',
      joinInitiative: 'Join Program',
      joinedInitiative: 'Joined ✓',
    },
  }[language];

  const getTabIcon = (id: SallatProgramId) => {
    switch (id) {
      case 'book_exchange':
        return <ArrowLeftRight className="w-4 h-4 shrink-0" />;
      case 'quran_hifz':
        return <BookOpen className="w-4 h-4 shrink-0" />;
      case 'hadith_mutun':
        return <GraduationCap className="w-4 h-4 shrink-0" />;
      case 'siyar_study':
        return <History className="w-4 h-4 shrink-0" />;
      case 'volunteer_khayr':
        return <HeartHandshake className="w-4 h-4 shrink-0" />;
    }
  };

  return (
    <section className="space-y-6">
      {/* Header Banner clearly separated from Orphans Care */}
      <div
        className="rounded-3xl p-6 sm:p-8 space-y-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
            >
              <ShoppingBasket className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {t.title}
              </h2>
              <p className="text-xs sm:text-sm mt-1 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {t.subtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div
              className="px-4 py-2 rounded-2xl text-xs font-bold tabular-nums flex items-center gap-2"
              style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
            >
              <Check className="w-4 h-4" />
              <span>
                {formatDigits(totalJoinedPrograms)} · {t.enrolledCount}
              </span>
            </div>

            <button
              type="button"
              onClick={onOpenCharityOrphans}
              className="min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <HeartHandshake className="w-4 h-4" style={{ color: 'var(--accent-gold)' }} />
              <span>{t.goCharity}</span>
            </button>
          </div>
        </div>

        {/* Program Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 pt-2">
          {SALLAT_PROGRAMS_META.map((prog) => {
            const active = activeProgram === prog.id;
            return (
              <button
                key={prog.id}
                type="button"
                onClick={() => setActiveProgram(prog.id)}
                className="min-h-[44px] px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all"
                style={{
                  backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                  color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                  border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                }}
              >
                {getTabIcon(prog.id)}
                <span>{prog.title[language]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Program 1: تبادل الكتب وإعارتها */}
      {activeProgram === 'book_exchange' && (
        <div className="space-y-5">
          <div
            className="rounded-3xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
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
                value={bookSearch}
                onChange={(e) => setBookSearch(e.target.value)}
                placeholder={t.searchBooks}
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

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowAddBookForm((v) => !v)}
                className="min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5"
                style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
              >
                <Plus className="w-4 h-4" />
                <span>{t.addBookBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenLibrary('books')}
                className="min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5"
                style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
              >
                <Library className="w-4 h-4" />
                <span>{t.openDigitalLib}</span>
              </button>
            </div>
          </div>

          {showAddBookForm && (
            <form
              onSubmit={handleAddExchangeBook}
              className="rounded-3xl p-6 space-y-4"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1.5px solid var(--accent-primary)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={language === 'ar' ? 'عنوان الكتاب' : 'Book title'}
                  className="min-h-[44px] px-3.5 rounded-xl text-sm outline-none"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
                />
                <input
                  type="text"
                  required
                  value={newAuthor}
                  onChange={(e) => setNewAuthor(e.target.value)}
                  placeholder={language === 'ar' ? 'اسم المؤلف' : 'Author'}
                  className="min-h-[44px] px-3.5 rounded-xl text-sm outline-none"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
                />
                <input
                  type="text"
                  value={newCity}
                  onChange={(e) => setNewCity(e.target.value)}
                  placeholder={language === 'ar' ? 'المدينة' : 'City'}
                  className="min-h-[44px] px-3.5 rounded-xl text-sm outline-none"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
                />
                <select
                  value={newMode}
                  onChange={(e) => setNewMode(e.target.value as 'exchange' | 'loan')}
                  className="min-h-[44px] px-3.5 rounded-xl text-sm outline-none"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
                >
                  <option value="exchange">{t.exchangeBadge}</option>
                  <option value="loan">{t.loanBadge}</option>
                </select>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="submit"
                  className="min-h-[42px] px-5 rounded-xl text-xs sm:text-sm font-bold"
                  style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                >
                  {language === 'ar' ? 'إضافة الكتاب لقائمة التبادل' : 'Publish Book Offer'}
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
            {filteredBooks.map((book) => {
              const requested = requestedBookIds.includes(book.id);
              return (
                <article
                  key={book.id}
                  className="rounded-3xl p-5 flex flex-col justify-between gap-4"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: `1.5px solid ${requested ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                    boxShadow: 'var(--shadow-card)',
                  }}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                      <span
                        className="px-2.5 py-1 rounded-lg"
                        style={{
                          backgroundColor: book.mode === 'exchange' ? 'var(--gold-soft)' : 'var(--accent-soft)',
                          color: book.mode === 'exchange' ? 'var(--accent-gold)' : 'var(--accent-primary)',
                        }}
                      >
                        {book.mode === 'exchange' ? t.exchangeBadge : t.loanBadge}
                      </span>
                      <span style={{ color: 'var(--text-muted)' }}>
                        {book.city} · {formatDigits(book.loanDays)} {language === 'ar' ? 'يوماً' : 'd'}
                      </span>
                    </div>

                    <h3 className="text-base font-bold leading-snug" style={{ color: 'var(--text-primary)' }}>
                      {book.title}
                    </h3>
                    <p className="text-xs font-medium" style={{ color: 'var(--accent-primary)' }}>
                      {book.author}
                    </p>
                    <div className="text-xs space-y-0.5" style={{ color: 'var(--text-secondary)' }}>
                      <div>{book.category[language]} · {book.condition[language]}</div>
                      <div style={{ color: 'var(--text-muted)' }}>{book.ownerLabel}</div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setRequestedBookIds((prev) =>
                        prev.includes(book.id) ? prev.filter((id) => id !== book.id) : [...prev, book.id]
                      )
                    }
                    className="w-full min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                    style={{
                      backgroundColor: requested ? 'var(--accent-soft)' : 'var(--accent-primary)',
                      color: requested ? 'var(--accent-primary)' : 'var(--accent-contrast)',
                    }}
                  >
                    <BookCopy className="w-4 h-4" />
                    <span>{requested ? t.requestedBook : t.requestBook}</span>
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Program 2: حفظ القرآن الكريم ومراجعته */}
      {activeProgram === 'quran_hifz' && (
        <div
          className="rounded-3xl p-6 sm:p-7 space-y-6"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                {t.hifzProgressLabel}: {formatDigits(memorizedJuzs.length)} / {formatDigits(HIFZ_JUZ_TRACKS.length)}
              </h3>
              <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                {language === 'ar'
                  ? `هدفك اليومي للحفظ الجديد: ${formatDigits(dailyNewPages)} صفحة يومياً مع مراجعة جزء قديم`
                  : `Daily goal: ${dailyNewPages} new page(s)/day + consistent revision`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-1.5 p-1 rounded-xl" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                {[1, 2, 3].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setDailyNewPages(p)}
                    className="min-h-[36px] px-3 rounded-lg text-xs font-bold tabular-nums"
                    style={{
                      backgroundColor: dailyNewPages === p ? 'var(--accent-primary)' : 'transparent',
                      color: dailyNewPages === p ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                    }}
                  >
                    {formatDigits(p)} {language === 'ar' ? 'صفحة/يوم' : 'p/day'}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={onOpenQuran}
                className="min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
                style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
              >
                <BookOpen className="w-4 h-4" />
                <span>{t.openMushaf}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {HIFZ_JUZ_TRACKS.map((juz) => {
              const done = memorizedJuzs.includes(juz.juzNumber);
              return (
                <button
                  key={juz.juzNumber}
                  type="button"
                  onClick={() =>
                    setMemorizedJuzs((prev) =>
                      prev.includes(juz.juzNumber)
                        ? prev.filter((x) => x !== juz.juzNumber)
                        : [...prev, juz.juzNumber]
                    )
                  }
                  className="p-4 rounded-2xl text-start flex items-center justify-between gap-3 transition-all"
                  style={{
                    backgroundColor: done ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                    border: `1.5px solid ${done ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                  }}
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                      {juz.titleAr}
                    </div>
                    <div className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>
                      {language === 'ar' ? juz.surahRangeAr : juz.surahRangeEn} · {formatDigits(juz.pagesCount)}{' '}
                      {language === 'ar' ? 'صفحة' : 'pages'}
                    </div>
                  </div>
                  <span
                    className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: done ? 'var(--accent-primary)' : 'var(--bg-surface)',
                      color: done ? 'var(--accent-contrast)' : 'var(--text-muted)',
                      border: done ? 'none' : '1px solid var(--border-subtle)',
                    }}
                  >
                    {done ? <Check className="w-4 h-4" /> : <span className="text-[11px] font-bold">{formatDigits(juz.juzNumber)}</span>}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Program 3: حفظ الأحاديث والمتون العلمية (14 متناً علمياً مؤصلاً) */}
      {activeProgram === 'hadith_mutun' && (
        <div className="space-y-5">
          {/* Discipline Filter Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', ar: `جميع المتون (${formatDigits(MUTUN_HADITH_TRACKS.length)})`, fr: 'Tous', en: `All (${MUTUN_HADITH_TRACKS.length})` },
                  { id: 'aqidah', ar: 'العقيدة', fr: 'Aqidah', en: 'Creed' },
                  { id: 'hadith', ar: 'الحديث', fr: 'Hadith', en: 'Hadith' },
                  { id: 'fiqh', ar: 'الفقه', fr: 'Fiqh', en: 'Fiqh' },
                  { id: 'tajweed', ar: 'التجويد والقرآن', fr: 'Tajwid', en: 'Tajweed' },
                  { id: 'arabic', ar: 'اللغة والنحو', fr: 'Langue Arabe', en: 'Arabic' },
                  { id: 'usul', ar: 'أصول الفقه', fr: 'Usul al-Fiqh', en: 'Usul' },
                ] as const
              ).map((cat) => {
                const active = mutunDisciplineFilter === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setMutunDisciplineFilter(cat.id)}
                    className="min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                      color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    {cat[language]}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onOpenLibrary('books')}
              className="min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
              style={{
                backgroundColor: 'var(--gold-soft)',
                color: 'var(--accent-gold)',
                border: '1px solid var(--accent-gold)',
              }}
            >
              <Library className="w-4 h-4" />
              <span>
                {language === 'ar'
                  ? 'المكتبة الرقمية الكاملة (+٣٢٤ كتاباً)'
                  : language === 'fr'
                    ? 'Bibliothèque (+324 livres)'
                    : 'Full Library (324+ Books)'}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
            {MUTUN_HADITH_TRACKS.filter(
              (m) => mutunDisciplineFilter === 'all' || m.discipline === mutunDisciplineFilter
            ).map((mutun) => {
              const doneUnits = mutunProgress[mutun.id] || 0;
              const pct = Math.min(100, Math.round((doneUnits / mutun.totalUnits) * 100));
              return (
                <article
                  key={mutun.id}
                  className="rounded-3xl p-6 flex flex-col justify-between gap-4"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    boxShadow: 'var(--shadow-card)',
                  }}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs font-bold">
                      <span style={{ color: 'var(--accent-gold)' }}>{mutun.level[language]}</span>
                      <span className="tabular-nums" style={{ color: 'var(--accent-primary)' }}>
                        {formatDigits(doneUnits)} / {formatDigits(mutun.totalUnits)} {mutun.unitLabel[language]} ({formatDigits(pct)}%)
                      </span>
                    </div>

                    <div>
                      <button
                        type="button"
                        onClick={() => setStudyingMutn(mutun)}
                        className="text-start block w-full group"
                      >
                        <h3 className="text-base sm:text-lg font-bold group-hover:underline" style={{ color: 'var(--text-primary)' }}>
                          {mutun.title[language]}
                        </h3>
                      </button>
                      <p className="text-xs font-semibold mt-0.5" style={{ color: 'var(--text-muted)' }}>
                        {mutun.author[language]}
                      </p>
                    </div>

                    <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {mutun.summary[language]}
                    </p>

                    <div
                      dir="rtl"
                      className="p-3.5 rounded-2xl font-arabic-serif text-sm sm:text-base leading-relaxed text-right"
                      style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                    >
                      {mutun.sampleArabic}
                    </div>

                    {/* Progress Track */}
                    <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                      <div
                        className="h-full rounded-full transition-all duration-200"
                        style={{ width: `${pct}%`, backgroundColor: 'var(--accent-primary)' }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setStudyingMutn(mutun)}
                      className="min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
                      style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                    >
                      <BookOpen className="w-4 h-4" />
                      <span>
                        {language === 'ar'
                          ? `دراسة المتن (${formatDigits((mutun.studyUnits ?? []).length)} أبواب)`
                          : `Study Text (${(mutun.studyUnits ?? []).length} units)`}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setMutunProgress((prev) => ({
                          ...prev,
                          [mutun.id]: Math.min(mutun.totalUnits, (prev[mutun.id] || 0) + 1),
                        }))
                      }
                      className="min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
                      style={{
                        backgroundColor: 'var(--bg-surface-alt)',
                        color: 'var(--accent-primary)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <Plus className="w-4 h-4" />
                      <span>{t.mutunAddUnit}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        printOrSaveAsPdf(
                          mutun.title[language],
                          `${mutun.author[language]} · ${mutun.level[language]}`,
                          buildMutnSections(mutun),
                          language
                        )
                      }
                      className="min-h-[40px] px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1"
                      style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>PDF</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDownloadMutn(mutun)}
                      className="min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1"
                      style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>TXT</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenLibrary('books')}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5"
                      style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                    >
                      <BookMarked className="w-4 h-4" style={{ color: 'var(--accent-gold)' }} />
                      <span>{t.mutunOpenLib}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Interactive Mutn Study Modal */}
          {studyingMutn && (
            <div
              role="dialog"
              aria-modal="true"
              className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center p-2 pt-3 sm:p-5 sm:pt-6 bg-black/55 backdrop-blur-xs"
            >
              <div
                className="w-full max-w-2xl rounded-3xl p-5 sm:p-7 space-y-5 mb-6"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1.5px solid var(--accent-gold)',
                  boxShadow: '0 24px 60px rgba(0,0,0,0.32)',
                }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-xs font-bold" style={{ color: 'var(--accent-gold)' }}>
                      {studyingMutn.level[language]} · {studyingMutn.author[language]}
                    </span>
                    <h3 className="text-xl font-bold mt-1" style={{ color: 'var(--text-primary)' }}>
                      {studyingMutn.title[language]}
                    </h3>
                    <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                      {studyingMutn.summary[language]}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        printOrSaveAsPdf(
                          studyingMutn.title[language],
                          `${studyingMutn.author[language]} · ${studyingMutn.level[language]}`,
                          buildMutnSections(studyingMutn),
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
                          studyingMutn.id,
                          studyingMutn.title[language],
                          `${studyingMutn.author[language]} · ${studyingMutn.level[language]}`,
                          buildMutnSections(studyingMutn),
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
                      onClick={() => handleDownloadMutn(studyingMutn)}
                      className="min-h-[40px] px-2.5 rounded-xl text-xs font-semibold flex items-center gap-1"
                      style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>TXT</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStudyingMutn(null)}
                      aria-label={language === 'ar' ? 'إغلاق' : 'Close'}
                      className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  {(studyingMutn.studyUnits ?? []).map((unit, idx) => {
                    const unitNum = idx + 1;
                    const doneUnits = mutunProgress[studyingMutn.id] || 0;
                    const isUnitDone = doneUnits >= unitNum;
                    const unitKey = `${studyingMutn.id}-${idx}`;
                    const copiedThis = copiedMutnUnitId === unitKey;
                    const unitTitle = unit.title[language];
                    return (
                      <div
                        key={unitKey}
                        className="rounded-2xl p-4 sm:p-5 space-y-3"
                        style={{
                          backgroundColor: 'var(--bg-surface-alt)',
                          border: `1px solid ${isUnitDone ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                        }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold" style={{ color: 'var(--accent-primary)' }}>
                            {formatDigits(unitNum)}. {unitTitle}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                void navigator.clipboard?.writeText(`${unitTitle}\n${unit.arabicText}\n${unit.commentary[language]}`);
                                setCopiedMutnUnitId(unitKey);
                                setTimeout(() => setCopiedMutnUnitId(null), 1600);
                              }}
                              className="min-h-[32px] px-2.5 rounded-lg text-[11px] font-semibold flex items-center gap-1"
                              style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                            >
                              {copiedThis ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                              <span>{copiedThis ? (language === 'ar' ? 'تم' : 'Copied') : language === 'ar' ? 'نسخ' : 'Copy'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setMutunProgress((prev) => ({
                                  ...prev,
                                  [studyingMutn.id]: Math.max(prev[studyingMutn.id] || 0, unitNum),
                                }))
                              }
                              className="min-h-[32px] px-2.5 rounded-lg text-[11px] font-bold flex items-center gap-1"
                              style={{
                                backgroundColor: isUnitDone ? 'var(--accent-primary)' : 'var(--bg-surface)',
                                color: isUnitDone ? 'var(--accent-contrast)' : 'var(--accent-primary)',
                              }}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{isUnitDone ? (language === 'ar' ? 'محفوظ ✓' : 'Done ✓') : language === 'ar' ? 'تم الحفظ' : 'Mark Done'}</span>
                            </button>
                          </div>
                        </div>

                        <p
                          dir="rtl"
                          className="font-arabic-serif text-base sm:text-lg leading-loose text-right"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {unit.arabicText}
                        </p>

                        <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                          <strong style={{ color: 'var(--accent-gold)' }}>
                            {language === 'ar' ? 'الفائدة والشرح: ' : 'Commentary: '}
                          </strong>
                          {unit.commentary[language]}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Program 4: تدارس السير والتراجم والتاريخ */}
      {activeProgram === 'siyar_study' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
          {SIYAR_STUDY_CIRCLES.map((circle) => {
            const joined = completedCircles.includes(circle.id);
            return (
              <article
                key={circle.id}
                className="rounded-3xl p-6 flex flex-col justify-between gap-4"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: `1.5px solid ${joined ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                    <span style={{ color: 'var(--accent-gold)' }}>{circle.schedule[language]}</span>
                    <Users className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                  </div>

                  <h3 className="text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                    {circle.title[language]}
                  </h3>

                  <div className="text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
                    {circle.scholarOrBook[language]}
                  </div>

                  <ul className="space-y-2 text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {circle.keyLessons[language].map((pt, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span style={{ color: 'var(--accent-gold)' }}>•</span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2 pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      setCompletedCircles((prev) =>
                        prev.includes(circle.id)
                          ? prev.filter((id) => id !== circle.id)
                          : [...prev, circle.id]
                      )
                    }
                    className="w-full min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                    style={{
                      backgroundColor: joined ? 'var(--accent-soft)' : 'var(--accent-primary)',
                      color: joined ? 'var(--accent-primary)' : 'var(--accent-contrast)',
                    }}
                  >
                    <Check className="w-4 h-4" />
                    <span>{joined ? t.siyarJoined : t.siyarToggle}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenLibrary(circle.libraryTarget)}
                    className="w-full min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                  >
                    <Compass className="w-4 h-4" style={{ color: 'var(--accent-gold)' }} />
                    <span>{t.siyarOpenSection}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Program 5: برامج الخير والتطوع الدعوي */}
      {activeProgram === 'volunteer_khayr' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
            {KHAYR_INITIATIVES.map((init) => {
              const joined = joinedInitiatives.includes(init.id);
              return (
                <article
                  key={init.id}
                  className="rounded-3xl p-5 flex flex-col justify-between gap-4"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: `1.5px solid ${joined ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                    boxShadow: 'var(--shadow-card)',
                  }}
                >
                  <div className="space-y-2">
                    <span
                      className="inline-block text-[11px] font-bold px-2.5 py-1 rounded-lg"
                      style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
                    >
                      {init.category[language]}
                    </span>
                    <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                      {init.title[language]}
                    </h3>
                    <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {init.description[language]}
                    </p>
                    <div className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
                      {init.weeklyCommitment[language]}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setJoinedInitiatives((prev) =>
                          prev.includes(init.id) ? prev.filter((x) => x !== init.id) : [...prev, init.id]
                        )
                      }
                      className="flex-1 min-h-[42px] px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                      style={{
                        backgroundColor: joined ? 'var(--accent-soft)' : 'var(--accent-primary)',
                        color: joined ? 'var(--accent-primary)' : 'var(--accent-contrast)',
                      }}
                    >
                      <Check className="w-4 h-4" />
                      <span>{joined ? t.joinedInitiative : t.joinInitiative}</span>
                    </button>

                    {init.actionTarget && (
                      <button
                        type="button"
                        onClick={() => {
                          if (init.actionTarget === 'quran') onOpenQuran();
                          else if (init.actionTarget === 'alf_sunnah') onOpenLibrary('alf_sunnah');
                          else if (init.actionTarget === 'booklets') onOpenLibrary('booklets');
                          else onOpenAdhkar();
                        }}
                        className="min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold"
                        style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                      >
                        {language === 'ar' ? 'فتح' : 'Open'}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          <div
            className="rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4"
            style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
          >
            <div className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
              {language === 'ar'
                ? 'لتنسيق حلقات تحفيظ أو إهداء مصاحف وكتب ورقية في تبسة وسائر الولايات:'
                : 'To coordinate community study circles or book donations:'}
            </div>
            <a
              href="mailto:khoulyoum@gmail.com?subject=%D8%A8%D8%B1%D8%A7%D9%85%D8%AC%20%D8%B3%D9%84%D8%A9%20%D8%A7%D9%84%D8%AE%D9%8A%D8%B1"
              className="min-h-[42px] px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shrink-0"
              style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
            >
              <Mail className="w-4 h-4" />
              <span dir="ltr">khoulyoum@gmail.com</span>
            </a>
          </div>
        </div>
      )}
    </section>
  );
};
