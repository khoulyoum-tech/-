import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  ExternalLink,
  Globe,
  HardDriveDownload,
  Link2,
  Loader2,
  Printer,
  RefreshCw,
  Search,
  Trash2,
  WifiOff,
} from 'lucide-react';
import { formatDigits } from '../data/adhkar';

export type CleanReaderSiteId = 'eddirasa' | 'midad' | 'islamweb';

export interface CleanReaderPreset {
  label: string;
  url: string;
}

interface CleanReaderBlock {
  type: 'h2' | 'h3' | 'p' | 'li';
  text: string;
}

interface CleanReaderLink {
  label: string;
  url: string;
}

interface CleanReaderPage {
  url: string;
  domain: string;
  title: string;
  description: string;
  blocks: CleanReaderBlock[];
  links: CleanReaderLink[];
  fetchedAt: number;
  siteId: CleanReaderSiteId;
}

interface CleanWebReaderHubProps {
  siteId: CleanReaderSiteId;
  title: string;
  subtitle: string;
  accentColor: string;
  presets: CleanReaderPreset[];
  autoLoadFirst?: boolean;
}

const STORAGE_KEY = 'maalem_offline_reader_v1';
const MAX_SAVED_PAGES = 60;

const ALLOWED_DOMAINS: Record<CleanReaderSiteId, string[]> = {
  eddirasa: ['eddirasa.com', 'www.eddirasa.com'],
  midad: ['midad.com', 'www.midad.com'],
  islamweb: ['islamweb.net', 'www.islamweb.net'],
};

function loadOfflinePages(): Record<string, CleanReaderPage> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, CleanReaderPage>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveOfflinePages(pages: Record<string, CleanReaderPage>): void {
  try {
    const entries = Object.entries(pages).sort((a, b) => b[1].fetchedAt - a[1].fetchedAt);
    const trimmed = Object.fromEntries(entries.slice(0, MAX_SAVED_PAGES));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // storage quota fallback: keep latest 25
    try {
      const entries = Object.entries(pages).sort((a, b) => b[1].fetchedAt - a[1].fetchedAt);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Object.fromEntries(entries.slice(0, 25))));
    } catch {
      // ignore
    }
  }
}

function isSafeSiteUrl(raw: string, siteId: CleanReaderSiteId): boolean {
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== 'https:') return false;
    return ALLOWED_DOMAINS[siteId].includes(u.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export const EDDIRASA_PRESETS: CleanReaderPreset[] = [
  { label: 'الرئيسية', url: 'https://eddirasa.com/' },
  { label: 'التعليم الابتدائي', url: 'https://eddirasa.com/primary/' },
  { label: 'التعليم المتوسط', url: 'https://eddirasa.com/middle/' },
  { label: 'التعليم الثانوي', url: 'https://eddirasa.com/secondary/' },
  { label: 'شهادة البكالوريا', url: 'https://eddirasa.com/bac/' },
  { label: 'شهادة التعليم المتوسط', url: 'https://eddirasa.com/bem/' },
  { label: 'شهادة الابتدائي', url: 'https://eddirasa.com/5ap/' },
  { label: 'بنك الفروض والاختبارات', url: 'https://eddirasa.com/exams/' },
];

export const MIDAD_PRESETS: CleanReaderPreset[] = [
  { label: 'الرئيسية', url: 'https://midad.com/' },
  { label: 'المقالات', url: 'https://midad.com/articles' },
  { label: 'الخطب', url: 'https://midad.com/sermons' },
  { label: 'المحاضرات', url: 'https://midad.com/lessons' },
  { label: 'الكتب', url: 'https://midad.com/books' },
  { label: 'الفتاوى', url: 'https://midad.com/fatawa' },
  { label: 'تلاوات القرآن', url: 'https://midad.com/recitations' },
  { label: 'المكتبة المرئية', url: 'https://midad.com/videos' },
];

export const ISLAMWEB_PRESETS: CleanReaderPreset[] = [
  { label: 'الرئيسية', url: 'https://www.islamweb.net/ar/' },
  { label: 'مركز الفتوى', url: 'https://www.islamweb.net/ar/fatwa/' },
  { label: 'الاستشارات', url: 'https://www.islamweb.net/ar/consult/' },
  { label: 'المقالات', url: 'https://www.islamweb.net/ar/articles/' },
  { label: 'المكتبة الإسلامية', url: 'https://www.islamweb.net/ar/library/' },
  { label: 'الصوتيات', url: 'https://www.islamweb.net/ar/audio/' },
  { label: 'القرآن الكريم', url: 'https://www.islamweb.net/ar/quran/' },
  { label: 'السيرة النبوية', url: 'https://www.islamweb.net/ar/seerah/' },
  { label: 'بنين وبنات (الأطفال)', url: 'https://www.islamweb.net/ar/kids/' },
  { label: 'رمضان', url: 'https://www.islamweb.net/ar/ramadan/' },
];

export const CleanWebReaderHub: React.FC<CleanWebReaderHubProps> = ({
  siteId,
  title,
  subtitle,
  accentColor,
  presets,
  autoLoadFirst = false,
}) => {
  const [savedPages, setSavedPages] = useState<Record<string, CleanReaderPage>>(() => loadOfflinePages());
  const [activePage, setActivePage] = useState<CleanReaderPage | null>(null);
  const [historyStack, setHistoryStack] = useState<CleanReaderPage[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'browse' | 'saved'>('browse');
  const [searchTerm, setSearchTerm] = useState('');
  const [isOfflineLoaded, setIsOfflineLoaded] = useState(false);

  const siteSavedList = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return Object.values(savedPages)
      .filter((p) => p.siteId === siteId)
      .filter((p) => !q || `${p.title} ${p.description} ${p.url}`.toLowerCase().includes(q))
      .sort((a, b) => b.fetchedAt - a.fetchedAt);
  }, [savedPages, siteId, searchTerm]);

  const persistPage = (page: CleanReaderPage) => {
    setSavedPages((prev) => {
      const next = { ...prev, [page.url]: page };
      saveOfflinePages(next);
      return next;
    });
  };

  const removeSavedPage = (url: string) => {
    setSavedPages((prev) => {
      const next = { ...prev };
      delete next[url];
      saveOfflinePages(next);
      return next;
    });
  };

  const openUrl = async (targetUrl: string, forceRefresh = false) => {
    if (!isSafeSiteUrl(targetUrl, siteId)) {
      setErrorMsg('هذا الرابط خارج النطاق الموثّق لهذا القسم.');
      return;
    }
    setViewMode('browse');
    setErrorMsg(null);
    setNoticeMsg(null);

    const cached = savedPages[targetUrl];
    if (!forceRefresh && cached && !navigator.onLine) {
      if (activePage) setHistoryStack((prev) => [...prev.slice(-14), activePage]);
      setActivePage(cached);
      setIsOfflineLoaded(true);
      setNoticeMsg('تم الفتح من الذاكرة المحلية المحفوظة بدون إنترنت.');
      return;
    }

    setLoading(true);
    try {
      const resp = await fetch(`/api/reader/clean-fetch?url=${encodeURIComponent(targetUrl)}`);
      if (!resp.ok) {
        const errData = (await resp.json().catch(() => ({}))) as { error?: string };
        throw new Error(errData.error || 'تعذّر جلب الصفحة حالياً.');
      }
      const data = (await resp.json()) as Omit<CleanReaderPage, 'siteId'>;
      const fullPage: CleanReaderPage = { ...data, siteId };
      if (activePage && activePage.url !== fullPage.url) {
        setHistoryStack((prev) => [...prev.slice(-14), activePage]);
      }
      setActivePage(fullPage);
      setIsOfflineLoaded(false);
      // Automatically save for offline ad-free access
      persistPage(fullPage);
      setNoticeMsg('تمت تصفية الصفحة من جميع الإعلانات وحفظها تلقائياً للتصفح بدون إنترنت.');
    } catch (err) {
      if (cached) {
        if (activePage && activePage.url !== cached.url) {
          setHistoryStack((prev) => [...prev.slice(-14), activePage]);
        }
        setActivePage(cached);
        setIsOfflineLoaded(true);
        setNoticeMsg('تم فتح النسخة المحفوظة بدون إنترنت لتعذّر الاتصال الآن.');
      } else {
        setErrorMsg(err instanceof Error ? err.message : 'تعذّر تحميل الصفحة، حاول مجدداً.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (autoLoadFirst && presets.length > 0 && !activePage) {
      void openUrl(presets[0].url);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoLoadFirst, siteId]);

  const handleGoBack = () => {
    setHistoryStack((prev) => {
      if (prev.length === 0) return prev;
      const next = [...prev];
      const last = next.pop() || null;
      setActivePage(last);
      return next;
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <section
      className="rounded-3xl border p-4 sm:p-5 space-y-4 shadow-[var(--shadow-card)]"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: `${accentColor}55`,
      }}
      dir="rtl"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 text-xs font-extrabold" style={{ color: accentColor }}>
            <Globe className="w-4 h-4 shrink-0" />
            <span>قارئ مدمج نظيف · بدون إعلانات · يدعم التصفح بدون إنترنت</span>
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-[var(--text-primary)]">{title}</h3>
          <p className="text-xs text-[var(--text-secondary)]">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setViewMode('browse')}
            className="min-h-[38px] px-3.5 rounded-xl text-xs font-bold border cursor-pointer"
            style={{
              backgroundColor: viewMode === 'browse' ? accentColor : 'var(--bg-surface-alt)',
              color: viewMode === 'browse' ? '#FFFFFF' : 'var(--text-primary)',
              borderColor: viewMode === 'browse' ? accentColor : 'var(--border-subtle)',
            }}
          >
            الأقسام والتصفح
          </button>
          <button
            type="button"
            onClick={() => setViewMode('saved')}
            className="min-h-[38px] px-3.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: viewMode === 'saved' ? accentColor : 'var(--bg-surface-alt)',
              color: viewMode === 'saved' ? '#FFFFFF' : 'var(--text-primary)',
              borderColor: viewMode === 'saved' ? accentColor : 'var(--border-subtle)',
            }}
          >
            <HardDriveDownload className="w-3.5 h-3.5" />
            <span>المحفوظ بدون إنترنت ({formatDigits(siteSavedList.length)})</span>
          </button>
        </div>
      </div>

      {/* Preset Quick Sections */}
      <div className="flex flex-wrap gap-2">
        {presets.map((p) => {
          const active = activePage?.url === p.url && viewMode === 'browse';
          const isSaved = Boolean(savedPages[p.url]);
          return (
            <button
              key={p.url}
              type="button"
              onClick={() => void openUrl(p.url)}
              className="min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer transition"
              style={{
                backgroundColor: active ? accentColor : 'var(--bg-surface-alt)',
                color: active ? '#FFFFFF' : 'var(--text-primary)',
                borderColor: active ? accentColor : 'var(--border-subtle)',
              }}
            >
              <span>{p.label}</span>
              {isSaved && <BookmarkCheck className="w-3.5 h-3.5 opacity-80" />}
            </button>
          );
        })}
      </div>

      {/* Saved Offline Library View */}
      {viewMode === 'saved' && (
        <div className="space-y-3 pt-1">
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ابحث داخل الصفحات المحفوظة بدون إنترنت..."
              className="w-full min-h-[40px] ps-9 pe-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs text-[var(--text-primary)] outline-none"
            />
          </div>

          {siteSavedList.length === 0 ? (
            <div className="rounded-2xl p-6 text-center bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
              لا توجد صفحات محفوظة بعد — اضغط على أي قسم أعلاه ليُحفظ تلقائياً لتصفحه لاحقاً بدون إنترنت.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {siteSavedList.map((page) => (
                <div
                  key={page.url}
                  className="rounded-2xl p-3 border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] flex items-start justify-between gap-2"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActivePage(page);
                      setIsOfflineLoaded(true);
                      setViewMode('browse');
                    }}
                    className="text-start min-w-0 flex-1 cursor-pointer space-y-1"
                  >
                    <div className="text-xs font-extrabold text-[var(--text-primary)] line-clamp-1">{page.title}</div>
                    <div className="text-[11px] text-[var(--text-muted)] line-clamp-2">
                      {page.description || `${formatDigits(page.blocks.length)} فقرة محفوظة بدون إنترنت`}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => removeSavedPage(page.url)}
                    aria-label="حذف الصفحة المحفوظة"
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-rose-500 hover:bg-rose-500/10 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Status Messages */}
      {loading && (
        <div className="rounded-2xl p-5 bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] flex items-center justify-center gap-2 text-xs font-bold text-[var(--text-primary)]">
          <Loader2 className="w-4 h-4 animate-spin" style={{ color: accentColor }} />
          <span>جارٍ فتح الصفحة وتصفيتها من الإعلانات وحفظها بدون إنترنت...</span>
        </div>
      )}

      {errorMsg && !loading && (
        <div className="rounded-2xl p-3.5 bg-rose-500/10 border border-rose-500/30 text-xs font-bold text-rose-600 dark:text-rose-300 flex items-center gap-2">
          <WifiOff className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {noticeMsg && !loading && viewMode === 'browse' && (
        <div className="rounded-2xl px-3.5 py-2 bg-emerald-500/10 border border-emerald-500/30 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
          {isOfflineLoaded ? <WifiOff className="w-3.5 h-3.5 shrink-0" /> : <BookmarkCheck className="w-3.5 h-3.5 shrink-0" />}
          <span>{noticeMsg}</span>
        </div>
      )}

      {/* Active Clean Article Reader */}
      {viewMode === 'browse' && activePage && !loading && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
            <div className="flex items-center gap-2 min-w-0">
              {historyStack.length > 0 && (
                <button
                  type="button"
                  onClick={handleGoBack}
                  className="min-h-[34px] px-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                  <span>رجوع</span>
                </button>
              )}
              <div className="min-w-0">
                <h4 className="text-sm sm:text-base font-extrabold text-[var(--text-primary)] truncate">
                  {activePage.title}
                </h4>
                <div className="text-[10.5px] text-[var(--text-muted)] truncate">{activePage.domain} · بدون إعلانات</div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => persistPage(activePage)}
                className="min-h-[32px] px-2.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 bg-emerald-600 text-white cursor-pointer"
              >
                <BookmarkPlus className="w-3.5 h-3.5" />
                <span>محفوظ</span>
              </button>
              <button
                type="button"
                onClick={() => void openUrl(activePage.url, true)}
                className="min-h-[32px] px-2.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>تحديث</span>
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="min-h-[32px] w-8 rounded-lg inline-flex items-center justify-center border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] cursor-pointer"
                aria-label="طباعة أو حفظ PDF"
              >
                <Printer className="w-3.5 h-3.5" />
              </button>
              <a
                href={activePage.url}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[32px] w-8 rounded-lg inline-flex items-center justify-center border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                aria-label="فتح المصدر الأصلي"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {activePage.description && (
            <p className="text-xs sm:text-sm font-semibold text-[var(--text-secondary)] leading-relaxed">
              {activePage.description}
            </p>
          )}

          {/* Safe React JSX Rendered Content (zero dangerouslySetInnerHTML!) */}
          <div className="space-y-2.5 text-sm leading-relaxed text-[var(--text-primary)] max-h-[420px] overflow-y-auto pe-1">
            {activePage.blocks.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                تحتوي هذه الصفحة أساساً على روابط أقسام وملفات — اختر أحد الأقسام والروابط أدناه لفتحه بدون إعلانات.
              </p>
            ) : (
              activePage.blocks.map((block, idx) => {
                if (block.type === 'h2') {
                  return (
                    <h2 key={idx} className="text-base font-extrabold pt-2" style={{ color: accentColor }}>
                      {block.text}
                    </h2>
                  );
                }
                if (block.type === 'h3') {
                  return (
                    <h3 key={idx} className="text-sm font-bold pt-1 text-[var(--text-primary)]">
                      {block.text}
                    </h3>
                  );
                }
                if (block.type === 'li') {
                  return (
                    <div key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-[var(--text-secondary)]">
                      <span className="mt-2 w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: accentColor }} />
                      <span>{block.text}</span>
                    </div>
                  );
                }
                return (
                  <p key={idx} className="text-xs sm:text-sm text-[var(--text-primary)] leading-7">
                    {block.text}
                  </p>
                );
              })
            )}
          </div>

          {/* Navigable Same-Site Links */}
          {activePage.links.length > 0 && (
            <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
              <div className="text-xs font-extrabold flex items-center gap-1.5 text-[var(--text-primary)]">
                <Link2 className="w-3.5 h-3.5" style={{ color: accentColor }} />
                <span>أقسام وروابط داخلية من {activePage.domain} ({formatDigits(activePage.links.length)})</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-56 overflow-y-auto pe-1">
                {activePage.links.map((lk) => (
                  <button
                    key={lk.url}
                    type="button"
                    onClick={() => void openUrl(lk.url)}
                    className="text-start px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:opacity-90 text-xs font-bold text-[var(--text-primary)] truncate cursor-pointer"
                  >
                    {lk.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
