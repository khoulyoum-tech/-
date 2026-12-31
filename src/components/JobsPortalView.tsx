import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Briefcase,
  Building2,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Globe,
  Laptop,
  MapPin,
  Plus,
  Printer,
  Scale,
  Search,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { User } from 'firebase/auth';
import {
  AccessRole,
  JobCategory,
  JobPostingRecord,
  JobWorkMode,
  createJobPosting,
  deleteJobPosting,
  subscribeToJobPostings,
  updateJobPostingStatus,
} from '../firebase';
import { Language } from '../types';
import { formatDigits, stripTashkeel } from '../data/adhkar';
import {
  CURATED_HALAL_JOBS,
  CuratedJobItem,
  HALAL_WORK_ETHICS,
  OFFICIAL_CAREER_PORTALS,
} from '../data/jobsDirectory';
import { downloadTextFile, printOrSaveAsPdf } from '../utils/bookExporter';
import { useHistoryBackStep } from '../utils/appHistory';
import { scrollToViewportTop } from '../utils/scrollTop';

interface JobsPortalViewProps {
  language: Language;
  firebaseUser?: User | null;
  accessRole?: AccessRole;
  onOpenAuth?: () => void;
}

type JobsSubTab = 'listings' | 'portals' | 'cv_builder' | 'ethics';

interface UnifiedJobView {
  id: string;
  isLiveCommunity: boolean;
  title: string;
  company: string;
  category: JobCategory;
  workMode: JobWorkMode;
  location: string;
  salaryLabel: string;
  description: string;
  requirements: string[];
  contactInfo: string;
  postedLabel: string;
  authorUid?: string;
  authorName?: string;
  status: 'open' | 'closed';
}

interface QuickCvData {
  fullName: string;
  headline: string;
  city: string;
  contact: string;
  summary: string;
  skills: string;
  experience: string;
  education: string;
}

const SAVED_JOBS_STORAGE_KEY = 'maalem_saved_jobs_v1';
const CV_STORAGE_KEY = 'maalem_job_cv_v1';

const EMPTY_CV: QuickCvData = {
  fullName: '',
  headline: '',
  city: '',
  contact: '',
  summary: '',
  skills: '',
  experience: '',
  education: '',
};

export const JobsPortalView: React.FC<JobsPortalViewProps> = ({
  language,
  firebaseUser = null,
  accessRole = 'subscriber',
  onOpenAuth,
}) => {
  const [subTab, setSubTab] = useState<JobsSubTab>('listings');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'saved' | JobCategory>('all');
  const [workModeFilter, setWorkModeFilter] = useState<'all' | JobWorkMode>('all');
  const [livePostings, setLivePostings] = useState<JobPostingRecord[]>([]);
  const [savedJobIds, setSavedJobIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_JOBS_STORAGE_KEY);
      const parsed = raw ? (JSON.parse(raw) as unknown) : [];
      return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
    } catch {
      return [];
    }
  });
  const [selectedJob, setSelectedJob] = useState<UnifiedJobView | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Publish job modal state
  const [publishOpen, setPublishOpen] = useState(false);

  useHistoryBackStep(Boolean(selectedJob), () => setSelectedJob(null));
  useHistoryBackStep(publishOpen, () => setPublishOpen(false));
  useHistoryBackStep(subTab !== 'listings', () => {
    setSubTab('listings');
    scrollToViewportTop();
  });
  const [pubTitle, setPubTitle] = useState('');
  const [pubCompany, setPubCompany] = useState('');
  const [pubCategory, setPubCategory] = useState<JobCategory>('education');
  const [pubWorkMode, setPubWorkMode] = useState<JobWorkMode>('onsite');
  const [pubLocation, setPubLocation] = useState('');
  const [pubSalary, setPubSalary] = useState('');
  const [pubContact, setPubContact] = useState('');
  const [pubDescription, setPubDescription] = useState('');
  const [pubSubmitting, setPubSubmitting] = useState(false);
  const [pubNotice, setPubNotice] = useState<{ kind: 'error' | 'ok'; text: string } | null>(null);

  // Quick CV Builder
  const [cvData, setCvData] = useState<QuickCvData>(() => {
    try {
      const raw = localStorage.getItem(CV_STORAGE_KEY);
      return raw ? { ...EMPTY_CV, ...(JSON.parse(raw) as Partial<QuickCvData>) } : EMPTY_CV;
    } catch {
      return EMPTY_CV;
    }
  });
  const [cvCopied, setCvCopied] = useState(false);

  const isStaff = accessRole === 'developer' || accessRole === 'moderator' || accessRole === 'editor';

  useEffect(() => {
    return subscribeToJobPostings(setLivePostings, isStaff);
  }, [isStaff]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_JOBS_STORAGE_KEY, JSON.stringify(savedJobIds));
    } catch {
      // ignore storage error
    }
  }, [savedJobIds]);

  useEffect(() => {
    try {
      localStorage.setItem(CV_STORAGE_KEY, JSON.stringify(cvData));
    } catch {
      // ignore storage error
    }
  }, [cvData]);

  const categoryLabels: Record<'all' | 'saved' | JobCategory, string> = {
    all: language === 'ar' ? 'جميع التخصصات' : 'All Fields',
    saved: language === 'ar' ? 'المحفوظة' : 'Saved',
    education: language === 'ar' ? 'التعليم والتحفيظ' : 'Education & Quran',
    tech: language === 'ar' ? 'التقنية والبرمجة' : 'Tech & Software',
    health: language === 'ar' ? 'الصحة والتمريض' : 'Healthcare',
    admin: language === 'ar' ? 'الإدارة والمحاسبة' : 'Admin & Finance',
    engineering: language === 'ar' ? 'الهندسة' : 'Engineering',
    craft: language === 'ar' ? 'المهن والحرف' : 'Trades & Energy',
    other: language === 'ar' ? 'تخصصات أخرى' : 'Other',
  };

  const workModeLabels: Record<'all' | JobWorkMode, string> = {
    all: language === 'ar' ? 'الكل' : 'All',
    remote: language === 'ar' ? 'عن بُعد' : 'Remote',
    onsite: language === 'ar' ? 'حضوري' : 'On-site',
    hybrid: language === 'ar' ? 'هجين' : 'Hybrid',
    freelance: language === 'ar' ? 'عمل حر' : 'Freelance',
  };

  const unifiedJobs = useMemo<UnifiedJobView[]>(() => {
    const liveMapped: UnifiedJobView[] = livePostings.map((p) => ({
      id: p.id,
      isLiveCommunity: true,
      title: p.title,
      company: p.company,
      category: p.category,
      workMode: p.workMode,
      location: p.location,
      salaryLabel: p.salaryLabel || (language === 'ar' ? 'يُحدد عند المقابلة' : 'Negotiable'),
      description: p.description,
      requirements: [],
      contactInfo: p.contactInfo,
      postedLabel:
        p.status === 'closed'
          ? language === 'ar'
            ? 'مغلق'
            : 'Closed'
          : language === 'ar'
            ? `نشره: ${p.authorName}`
            : `By ${p.authorName}`,
      authorUid: p.authorUid,
      authorName: p.authorName,
      status: p.status,
    }));

    const curatedMapped: UnifiedJobView[] = CURATED_HALAL_JOBS.map((c: CuratedJobItem) => ({
      id: c.id,
      isLiveCommunity: false,
      title: c.title[language],
      company: c.company[language],
      category: c.category,
      workMode: c.workMode,
      location: c.location[language],
      salaryLabel: c.salaryLabel[language],
      description: c.description[language],
      requirements: c.requirements[language],
      contactInfo: c.contactInfo,
      postedLabel: c.postedLabel[language],
      status: 'open',
    }));

    return [...liveMapped, ...curatedMapped];
  }, [livePostings, language]);

  const filteredJobs = useMemo(() => {
    const q = stripTashkeel(searchQuery.trim());
    return unifiedJobs.filter((job) => {
      if (categoryFilter === 'saved') {
        if (!savedJobIds.includes(job.id)) return false;
      } else if (categoryFilter !== 'all' && job.category !== categoryFilter) {
        return false;
      }
      if (workModeFilter !== 'all' && job.workMode !== workModeFilter) return false;
      if (!q) return true;
      const hay = stripTashkeel(
        `${job.title} ${job.company} ${job.location} ${job.description} ${job.salaryLabel}`
      );
      return hay.includes(q);
    });
  }, [unifiedJobs, categoryFilter, workModeFilter, searchQuery, savedJobIds]);

  const toggleSaveJob = (id: string) => {
    setSavedJobIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev]
    );
  };

  const handleCopyText = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(key);
      window.setTimeout(() => setCopiedId(null), 2200);
    } catch {
      // ignore clipboard restriction
    }
  };

  const handlePublishSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) {
      onOpenAuth?.();
      return;
    }
    if (pubTitle.trim().length < 2 || pubCompany.trim().length < 1 || pubLocation.trim().length < 2) {
      setPubNotice({
        kind: 'error',
        text:
          language === 'ar'
            ? 'يرجى كتابة المسمى الوظيفي واسم المؤسسة والموقع بوضوح.'
            : 'Please complete title, company, and location.',
      });
      return;
    }
    if (pubDescription.trim().length < 10 || pubContact.trim().length < 3) {
      setPubNotice({
        kind: 'error',
        text:
          language === 'ar'
            ? 'يرجى كتابة وصف للوظيفة (١٠ أحرف فأكثر) ووسيلة تواصل صالحة.'
            : 'Please enter a clear description (min 10 chars) and contact method.',
      });
      return;
    }

    setPubSubmitting(true);
    setPubNotice(null);
    try {
      await createJobPosting(firebaseUser, {
        title: pubTitle,
        company: pubCompany,
        category: pubCategory,
        workMode: pubWorkMode,
        location: pubLocation,
        salaryLabel: pubSalary || (language === 'ar' ? 'يُحدد عند الاتفاق' : 'Negotiable'),
        description: pubDescription,
        contactInfo: pubContact,
      });
      setPubTitle('');
      setPubCompany('');
      setPubLocation('');
      setPubSalary('');
      setPubContact('');
      setPubDescription('');
      setPubNotice({
        kind: 'ok',
        text:
          language === 'ar'
            ? 'تم نشر إعلان الوظيفة في البوابة بنجاح ✓'
            : 'Job opportunity published successfully ✓',
      });
      window.setTimeout(() => {
        setPublishOpen(false);
        setPubNotice(null);
      }, 1200);
    } catch {
      setPubNotice({
        kind: 'error',
        text:
          language === 'ar'
            ? 'تعذر نشر الإعلان حالياً، تأكد من تفعيل الحساب عبر Google واتصالك بالإنترنت.'
            : 'Unable to publish right now. Ensure your account is verified.',
      });
    } finally {
      setPubSubmitting(false);
    }
  };

  const formatCvPlainText = () => {
    return [
      cvData.fullName || (language === 'ar' ? 'الاسم الكامل' : 'Full Name'),
      cvData.headline,
      `${cvData.city} · ${cvData.contact}`,
      '='.repeat(44),
      `${language === 'ar' ? 'نبذة مهنية:' : 'Summary:'}\n${cvData.summary}`,
      '',
      `${language === 'ar' ? 'الخبرات العملية:' : 'Experience:'}\n${cvData.experience}`,
      '',
      `${language === 'ar' ? 'المؤهلات العلمية:' : 'Education:'}\n${cvData.education}`,
      '',
      `${language === 'ar' ? 'المهارات:' : 'Skills:'}\n${cvData.skills}`,
    ]
      .filter((line) => line.trim().length > 0)
      .join('\n');
  };

  const exportCvPdf = () => {
    const title = cvData.fullName.trim() || (language === 'ar' ? 'السيرة الذاتية' : 'Curriculum Vitae');
    const subtitle = [cvData.headline, cvData.city, cvData.contact].filter(Boolean).join(' · ');
    printOrSaveAsPdf(
      title,
      subtitle,
      [
        { title: language === 'ar' ? 'النبذة المهنية' : 'Professional Summary', body: cvData.summary || '—' },
        { title: language === 'ar' ? 'الخبرات والمسار العملي' : 'Experience', body: cvData.experience || '—' },
        { title: language === 'ar' ? 'الشهادات والمؤهلات' : 'Education', body: cvData.education || '—' },
        { title: language === 'ar' ? 'المهارات والكفاءات' : 'Skills', body: cvData.skills || '—' },
      ],
      language
    );
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header Banner */}
      <section
        className="rounded-3xl p-5 sm:p-7 space-y-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
              <Briefcase className="w-4 h-4" />
              <span>
                {language === 'ar'
                  ? 'فرص عمل، عمل عن بُعد، بوابات رسمية، وبناء سيرة ذاتية'
                  : 'Halal Careers, Remote Work, Official Portals & Resume Builder'}
              </span>
            </div>
            <h2 className="font-arabic-serif text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
              {language === 'ar'
                ? 'بوابة الوظائف وفرص العمل والتوظيف'
                : language === 'fr'
                  ? 'Portail Emploi & Carrières'
                  : 'Halal Jobs & Career Opportunities'}
            </h2>
            <p className="text-xs sm:text-sm max-w-2xl leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {language === 'ar'
                ? 'تصفح عروض العمل الحلال، انشر فرص التوظيف لأعضاء التطبيق، صمّم سيرتك الذاتية بصيغة PDF مجاناً، وتابع البوابات الوطنية للوظيف العمومي.'
                : 'Browse verified jobs, publish community openings, create a printable PDF resume, and access official portals.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setPubNotice(null);
              setPublishOpen(true);
            }}
            className="min-h-[46px] px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 shrink-0 transition-transform active:scale-95"
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--accent-contrast)',
            }}
          >
            <Plus className="w-4 h-4" />
            <span>{language === 'ar' ? 'نشر وظيفة جديدة' : 'Post a Job'}</span>
          </button>
        </div>

        {/* Sub-navigation Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(
            [
              {
                id: 'listings',
                label: language === 'ar' ? `الوظائف المتاحة (${formatDigits(unifiedJobs.length)})` : `Jobs (${unifiedJobs.length})`,
                icon: <Briefcase className="w-4 h-4" />,
              },
              {
                id: 'portals',
                label: language === 'ar' ? 'بوابات التوظيف الرسمية' : 'Official Portals',
                icon: <Globe className="w-4 h-4" />,
              },
              {
                id: 'cv_builder',
                label: language === 'ar' ? 'صانع السيرة الذاتية' : 'CV Builder',
                icon: <FileText className="w-4 h-4" />,
              },
              {
                id: 'ethics',
                label: language === 'ar' ? 'أخلاقيات الكسب الحلال' : 'Work Ethics',
                icon: <Scale className="w-4 h-4" />,
              },
            ] as const
          ).map((t) => {
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className="min-h-[44px] px-3 py-2 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                style={{
                  backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                  color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {t.icon}
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* TAB 1: JOB LISTINGS */}
      {subTab === 'listings' && (
        <div className="space-y-4">
          {/* Search + Filters */}
          <div
            className="rounded-3xl p-4 sm:p-5 space-y-3"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <div className="md:col-span-6 relative">
                <Search
                  className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
                  style={{ color: 'var(--text-muted)' }}
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={language === 'ar' ? 'ابحث بمسمى الوظيفة، الولاية، أو التخصص...' : 'Search role, city, or field...'}
                  className="w-full min-h-[44px] ps-10 pe-4 py-2 rounded-2xl text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                />
              </div>

              <div className="md:col-span-6 flex flex-wrap gap-1.5">
                {(['all', 'remote', 'onsite', 'hybrid', 'freelance'] as const).map((wm) => {
                  const active = workModeFilter === wm;
                  return (
                    <button
                      key={wm}
                      type="button"
                      onClick={() => setWorkModeFilter(wm)}
                      className="min-h-[38px] px-3 py-1 rounded-xl text-xs font-bold transition-colors"
                      style={{
                        backgroundColor: active ? 'var(--accent-gold)' : 'var(--bg-surface-alt)',
                        color: active ? '#FFFFFF' : 'var(--text-secondary)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      {workModeLabels[wm]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {(['all', 'saved', 'education', 'tech', 'health', 'admin', 'engineering', 'craft', 'other'] as const).map(
                (cat) => {
                  const active = categoryFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryFilter(cat)}
                      className="min-h-[36px] px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0"
                      style={{
                        backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                        color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                        border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                      }}
                    >
                      {categoryLabels[cat]}
                      {cat === 'saved' ? ` (${formatDigits(savedJobIds.length)})` : ''}
                    </button>
                  );
                }
              )}
            </div>
          </div>

          {/* Results Grid */}
          {filteredJobs.length === 0 ? (
            <div
              className="rounded-3xl p-10 text-center space-y-2"
              style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
            >
              <Briefcase className="w-8 h-8 mx-auto opacity-50" style={{ color: 'var(--accent-primary)' }} />
              <p className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>
                {language === 'ar'
                  ? 'لا توجد وظائف مطابقة لهذا البحث حالياً. جرب توسيع الفلتر أو نشر عرض عمل جديد.'
                  : 'No matching jobs found right now.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
              {filteredJobs.map((job) => {
                const isSaved = savedJobIds.includes(job.id);
                const canManage =
                  job.isLiveCommunity && (isStaff || (firebaseUser && job.authorUid === firebaseUser.uid));
                return (
                  <article
                    key={job.id}
                    className="rounded-3xl p-5 flex flex-col justify-between gap-4 transition-all"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: `1.5px solid ${job.isLiveCommunity ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                      boxShadow: 'var(--shadow-card)',
                    }}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                          <span
                            className="px-2.5 py-0.5 rounded-lg"
                            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
                          >
                            {categoryLabels[job.category]}
                          </span>
                          <span
                            className="px-2.5 py-0.5 rounded-lg inline-flex items-center gap-1"
                            style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
                          >
                            <Laptop className="w-3 h-3" />
                            {workModeLabels[job.workMode]}
                          </span>
                          {job.isLiveCommunity && (
                            <span className="px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-700">
                              {language === 'ar' ? 'إعلان أعضاء مباشر' : 'Community Live'}
                            </span>
                          )}
                          {job.status === 'closed' && (
                            <span className="px-2 py-0.5 rounded-lg bg-red-500/15 text-red-600">
                              {language === 'ar' ? 'مغلق' : 'Closed'}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleSaveJob(job.id)}
                          aria-label={language === 'ar' ? 'حفظ الوظيفة' : 'Bookmark job'}
                          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: isSaved ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                            color: isSaved ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                          }}
                        >
                          <Bookmark className="w-4 h-4" />
                        </button>
                      </div>

                      <div>
                        <h3 className="font-arabic-serif text-lg font-bold leading-snug" style={{ color: 'var(--text-primary)' }}>
                          {job.title}
                        </h3>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                          <span className="inline-flex items-center gap-1 font-semibold">
                            <Building2 className="w-3.5 h-3.5" style={{ color: 'var(--accent-primary)' }} />
                            {job.company}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5" style={{ color: 'var(--accent-gold)' }} />
                            {job.location}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs sm:text-sm leading-relaxed line-clamp-3" style={{ color: 'var(--text-secondary)' }}>
                        {job.description}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
                        <span className="font-bold" style={{ color: 'var(--accent-primary)' }}>
                          {job.salaryLabel}
                        </span>
                        <span style={{ color: 'var(--text-muted)' }}>{job.postedLabel}</span>
                      </div>
                    </div>

                    <div className="pt-3 flex flex-wrap items-center gap-2" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                      <button
                        type="button"
                        onClick={() => setSelectedJob(job)}
                        className="flex-1 min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold"
                        style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                      >
                        {language === 'ar' ? 'عرض التفاصيل والتقديم' : 'View & Apply'}
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleCopyText(job.id, job.contactInfo)}
                        className="min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
                        style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                      >
                        {copiedId === job.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedId === job.id ? (language === 'ar' ? 'تم النسخ' : 'Copied') : (language === 'ar' ? 'بيانات التقديم' : 'Contact')}</span>
                      </button>

                      {canManage && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              void updateJobPostingStatus(job.id, job.status === 'open' ? 'closed' : 'open')
                            }
                            className="min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold"
                            style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
                          >
                            {job.status === 'open' ? (language === 'ar' ? 'إغلاق' : 'Close') : (language === 'ar' ? 'فتح' : 'Reopen')}
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteJobPosting(job.id)}
                            aria-label={language === 'ar' ? 'حذف الإعلان' : 'Delete job'}
                            className="w-10 h-10 rounded-xl flex items-center justify-center bg-red-500/10 text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: OFFICIAL CAREER PORTALS */}
      {subTab === 'portals' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
          {OFFICIAL_CAREER_PORTALS.map((portal) => (
            <div
              key={portal.id}
              className="rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-4"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs font-bold">
                  <span style={{ color: 'var(--accent-primary)' }}>{portal.country[language]}</span>
                  <span
                    className="px-2.5 py-0.5 rounded-lg"
                    style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
                  >
                    {portal.tag[language]}
                  </span>
                </div>
                <h3 className="font-arabic-serif text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                  {portal.name[language]}
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {portal.summary[language]}
                </p>
              </div>
              <a
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-4 py-2 rounded-2xl text-xs font-bold inline-flex items-center justify-center gap-2"
                style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
              >
                <ExternalLink className="w-4 h-4" />
                <span>{language === 'ar' ? 'فتح البوابة الرسمية' : 'Open Official Portal'}</span>
              </a>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: QUICK RESUME / CV BUILDER */}
      {subTab === 'cv_builder' && (
        <section
          className="rounded-3xl p-5 sm:p-7 space-y-5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-arabic-serif text-lg sm:text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {language === 'ar' ? 'منشئ السيرة الذاتية الاحترافية السريع' : 'Quick Professional Resume Builder'}
              </h3>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {language === 'ar'
                  ? 'تُحفظ بياناتك تلقائياً في جهازك ويمكنك تصديرها فوراً بصيغة PDF أو نصية للتقديم على أي وظيفة'
                  : 'Saved automatically on your device; export anytime as printable PDF or TXT'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={exportCvPdf}
                className="min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
                style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
              >
                <Printer className="w-4 h-4" />
                <span>{language === 'ar' ? 'حفظ بصيغة PDF' : 'Save PDF'}</span>
              </button>
              <button
                type="button"
                onClick={() => downloadTextFile('my-cv-resume.txt', formatCvPlainText())}
                className="min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
              >
                <Download className="w-4 h-4" />
                <span>TXT</span>
              </button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(formatCvPlainText());
                    setCvCopied(true);
                    window.setTimeout(() => setCvCopied(false), 2000);
                  } catch {
                    // ignore
                  }
                }}
                className="min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
                style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
              >
                {cvCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{cvCopied ? (language === 'ar' ? 'تم النسخ ✓' : 'Copied ✓') : (language === 'ar' ? 'نسخ السيرة' : 'Copy CV')}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {(
              [
                { key: 'fullName', label: language === 'ar' ? 'الاسم الكامل' : 'Full Name', placeholder: 'محمد بن عبد الله' },
                { key: 'headline', label: language === 'ar' ? 'المسمى الوظيفي / التخصص' : 'Job Title / Specialty', placeholder: 'معلم قرآن / محاسب / مطور ويب...' },
                { key: 'city', label: language === 'ar' ? 'الولاية / المدينة' : 'City / Wilaya', placeholder: 'تبسة، الجزائر' },
                { key: 'contact', label: language === 'ar' ? 'رقم الهاتف أو البريد الإلكتروني' : 'Phone / Email', placeholder: 'name@example.com' },
              ] as const
            ).map((field) => (
              <div key={field.key} className="space-y-1">
                <label className="text-xs font-bold block" style={{ color: 'var(--text-secondary)' }}>
                  {field.label}
                </label>
                <input
                  type="text"
                  value={cvData[field.key]}
                  onChange={(e) => setCvData((prev) => ({ ...prev, [field.key]: e.target.value }))}
                  placeholder={field.placeholder}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {(
              [
                { key: 'summary', label: language === 'ar' ? 'نبذة مختصرة عنك' : 'Career Summary', rows: 3 },
                { key: 'experience', label: language === 'ar' ? 'الخبرات والأعمال السابقة' : 'Work Experience', rows: 3 },
                { key: 'education', label: language === 'ar' ? 'الشهادات والمؤهلات العلمية' : 'Education & Certificates', rows: 3 },
                { key: 'skills', label: language === 'ar' ? 'المهارات واللغات' : 'Skills & Languages', rows: 3 },
              ] as const
            ).map((area) => (
              <div key={area.key} className="space-y-1">
                <label className="text-xs font-bold block" style={{ color: 'var(--text-secondary)' }}>
                  {area.label}
                </label>
                <textarea
                  rows={area.rows}
                  value={cvData[area.key]}
                  onChange={(e) => setCvData((prev) => ({ ...prev, [area.key]: e.target.value }))}
                  className="w-full p-3.5 rounded-xl text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 4: ISLAMIC WORK ETHICS */}
      {subTab === 'ethics' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          {HALAL_WORK_ETHICS.map((item) => (
            <article
              key={item.id}
              className="rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-4"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div className="space-y-2">
                <h3 className="font-arabic-serif text-lg font-bold" style={{ color: 'var(--accent-primary)' }}>
                  {item.title[language]}
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                  {item.body[language]}
                </p>
              </div>
              <div
                className="p-3.5 rounded-2xl text-xs font-arabic-serif leading-relaxed"
                style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--text-primary)' }}
              >
                {item.evidence[language]}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Job Details & Quick Application Modal */}
      {selectedJob && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedJob.title}
          className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center p-2 pt-3 sm:p-5 sm:pt-6"
        >
          <div className="fixed inset-0 bg-black/55 backdrop-blur-xs" onClick={() => setSelectedJob(null)} />
          <div
            className="relative z-10 w-full sm:max-w-xl rounded-3xl p-5 sm:p-6 space-y-4 mb-6"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1.5px solid var(--accent-primary)',
              boxShadow: '0 24px 64px rgba(0,0,0,0.35)',
            }}
          >
            <div className="flex items-start justify-between gap-3 pb-3" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              <div>
                <div className="text-xs font-bold" style={{ color: 'var(--accent-gold)' }}>
                  {selectedJob.company} · {selectedJob.location}
                </div>
                <h3 className="font-arabic-serif text-xl font-bold mt-1" style={{ color: 'var(--text-primary)' }}>
                  {selectedJob.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedJob(null)}
                aria-label={language === 'ar' ? 'إغلاق' : 'Close'}
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2 text-xs font-bold">
              <span className="px-3 py-1 rounded-xl" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}>
                {categoryLabels[selectedJob.category]}
              </span>
              <span className="px-3 py-1 rounded-xl" style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}>
                {workModeLabels[selectedJob.workMode]}
              </span>
              <span className="px-3 py-1 rounded-xl" style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}>
                {selectedJob.salaryLabel}
              </span>
            </div>

            <p className="text-sm leading-relaxed whitespace-pre-line" style={{ color: 'var(--text-primary)' }}>
              {selectedJob.description}
            </p>

            {selectedJob.requirements.length > 0 && (
              <div className="p-4 rounded-2xl space-y-2" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                <div className="text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
                  {language === 'ar' ? 'المتطلبات والشروط:' : 'Requirements:'}
                </div>
                <ul className="space-y-1.5 text-xs sm:text-sm list-disc ps-5" style={{ color: 'var(--text-secondary)' }}>
                  {selectedJob.requirements.map((req, idx) => (
                    <li key={idx}>{req}</li>
                  ))}
                </ul>
              </div>
            )}

            <div
              className="p-4 rounded-2xl space-y-2"
              style={{ backgroundColor: 'var(--accent-soft)', border: '1px solid var(--accent-primary)' }}
            >
              <div className="text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
                {language === 'ar' ? 'بيانات التقديم والتواصل المباشر:' : 'Direct Application Contact:'}
              </div>
              <div className="text-sm font-bold break-all" style={{ color: 'var(--text-primary)' }}>
                {selectedJob.contactInfo}
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => void handleCopyText('modal-contact', selectedJob.contactInfo)}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
                  style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                >
                  {copiedId === 'modal-contact' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>
                    {copiedId === 'modal-contact'
                      ? language === 'ar'
                        ? 'تم نسخ وسيلة التقديم ✓'
                        : 'Copied ✓'
                      : language === 'ar'
                        ? 'نسخ وسيلة التقديم'
                        : 'Copy Contact'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedJob(null);
                    setSubTab('cv_builder');
                  }}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
                  style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>{language === 'ar' ? 'تجهيز سيرتي الذاتية PDF' : 'Prepare My CV'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Publish New Job Modal */}
      {publishOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={language === 'ar' ? 'نشر وظيفة جديدة' : 'Post a New Job'}
          className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center p-2 pt-3 sm:p-5 sm:pt-6"
        >
          <div className="fixed inset-0 bg-black/55 backdrop-blur-xs" onClick={() => setPublishOpen(false)} />
          <form
            onSubmit={handlePublishSubmit}
            className="relative z-10 w-full sm:max-w-lg rounded-3xl p-5 sm:p-6 space-y-4 mb-6"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1.5px solid var(--accent-primary)',
              boxShadow: '0 24px 64px rgba(0,0,0,0.35)',
            }}
          >
            <div className="flex items-center justify-between gap-3 pb-3" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              <h3 className="font-arabic-serif text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                {language === 'ar' ? 'نشر فرصة عمل جديدة للأعضاء' : 'Publish a Job Opening'}
              </h3>
              <button
                type="button"
                onClick={() => setPublishOpen(false)}
                aria-label={language === 'ar' ? 'إغلاق' : 'Close'}
                className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!firebaseUser ? (
              <div className="p-5 rounded-2xl text-center space-y-3" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                <UserCheck className="w-8 h-8 mx-auto" style={{ color: 'var(--accent-primary)' }} />
                <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {language === 'ar'
                    ? 'سجّل الدخول بحساب Google الموثق لتتمكن من نشر إعلانات الوظائف ومتابعتها.'
                    : 'Sign in with your verified Google account to publish job listings.'}
                </p>
                {onOpenAuth && (
                  <button
                    type="button"
                    onClick={() => {
                      setPublishOpen(false);
                      onOpenAuth();
                    }}
                    className="min-h-[42px] px-5 py-2 rounded-xl text-xs font-bold"
                    style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                  >
                    {language === 'ar' ? 'تسجيل الدخول الآن' : 'Sign In'}
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                      {language === 'ar' ? 'المسمى الوظيفي *' : 'Job Title *'}
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={pubTitle}
                      onChange={(e) => setPubTitle(e.target.value)}
                      placeholder={language === 'ar' ? 'مثال: محاسب / أستاذ رياضيات / مصمم' : 'e.g. Accountant / Teacher'}
                      className="w-full min-h-[42px] px-3.5 rounded-xl text-sm outline-none"
                      style={{
                        backgroundColor: 'var(--bg-surface-alt)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                      {language === 'ar' ? 'اسم المؤسسة أو الجهة *' : 'Company / Organization *'}
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={100}
                      value={pubCompany}
                      onChange={(e) => setPubCompany(e.target.value)}
                      className="w-full min-h-[42px] px-3.5 rounded-xl text-sm outline-none"
                      style={{
                        backgroundColor: 'var(--bg-surface-alt)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                      {language === 'ar' ? 'الموقع / الولاية *' : 'Location *'}
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={pubLocation}
                      onChange={(e) => setPubLocation(e.target.value)}
                      placeholder={language === 'ar' ? 'الجزائر / عن بُعد...' : 'City / Remote'}
                      className="w-full min-h-[42px] px-3.5 rounded-xl text-sm outline-none"
                      style={{
                        backgroundColor: 'var(--bg-surface-alt)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                      {language === 'ar' ? 'التخصص' : 'Category'}
                    </label>
                    <select
                      value={pubCategory}
                      onChange={(e) => setPubCategory(e.target.value as JobCategory)}
                      className="w-full min-h-[42px] px-3 rounded-xl text-sm outline-none"
                      style={{
                        backgroundColor: 'var(--bg-surface-alt)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      {(['education', 'tech', 'health', 'admin', 'engineering', 'craft', 'other'] as const).map((c) => (
                        <option key={c} value={c}>
                          {categoryLabels[c]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                      {language === 'ar' ? 'نمط العمل' : 'Work Mode'}
                    </label>
                    <select
                      value={pubWorkMode}
                      onChange={(e) => setPubWorkMode(e.target.value as JobWorkMode)}
                      className="w-full min-h-[42px] px-3 rounded-xl text-sm outline-none"
                      style={{
                        backgroundColor: 'var(--bg-surface-alt)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      {(['onsite', 'remote', 'hybrid', 'freelance'] as const).map((m) => (
                        <option key={m} value={m}>
                          {workModeLabels[m]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                      {language === 'ar' ? 'الراتب أو المكافأة المتوقعة' : 'Salary / Compensation'}
                    </label>
                    <input
                      type="text"
                      maxLength={80}
                      value={pubSalary}
                      onChange={(e) => setPubSalary(e.target.value)}
                      placeholder={language === 'ar' ? 'مثال: 60,000 دج شهرياً' : 'Optional'}
                      className="w-full min-h-[42px] px-3.5 rounded-xl text-sm outline-none"
                      style={{
                        backgroundColor: 'var(--bg-surface-alt)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                      {language === 'ar' ? 'وسيلة التواصل والتقديم *' : 'Contact Info *'}
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={160}
                      value={pubContact}
                      onChange={(e) => setPubContact(e.target.value)}
                      placeholder={language === 'ar' ? 'البريد أو الهاتف أو رابط التقديم' : 'Email / Phone / Link'}
                      className="w-full min-h-[42px] px-3.5 rounded-xl text-sm outline-none"
                      style={{
                        backgroundColor: 'var(--bg-surface-alt)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    />
                  </div>

                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                      {language === 'ar' ? 'تفاصيل الوظيفة والشروط *' : 'Description & Requirements *'}
                    </label>
                    <textarea
                      required
                      rows={4}
                      maxLength={1500}
                      value={pubDescription}
                      onChange={(e) => setPubDescription(e.target.value)}
                      placeholder={language === 'ar' ? 'اكتب المهام المطلوبة والشهادات وساعات العمل...' : 'Describe role, duties, and qualifications...'}
                      className="w-full p-3.5 rounded-xl text-sm outline-none"
                      style={{
                        backgroundColor: 'var(--bg-surface-alt)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    />
                  </div>
                </div>

                {pubNotice && (
                  <p
                    className="text-xs font-bold text-center p-2.5 rounded-xl"
                    style={{
                      backgroundColor: pubNotice.kind === 'error' ? 'rgba(220,38,38,0.1)' : 'var(--accent-soft)',
                      color: pubNotice.kind === 'error' ? '#DC2626' : 'var(--accent-primary)',
                    }}
                  >
                    {pubNotice.text}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={pubSubmitting}
                  className="w-full min-h-[46px] rounded-2xl text-sm font-bold disabled:opacity-60"
                  style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                >
                  {pubSubmitting
                    ? language === 'ar'
                      ? 'جارٍ النشر...'
                      : 'Publishing...'
                    : language === 'ar'
                      ? 'اعتماد ونشر الوظيفة'
                      : 'Publish Job Opening'}
                </button>
              </>
            )}
          </form>
        </div>
      )}
    </div>
  );
};
