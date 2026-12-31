import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  CloudDownload,
  Download,
  FileDown,
  FileUp,
  History,
  PackageCheck,
  RefreshCw,
  Rocket,
  Share2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Wifi,
} from 'lucide-react';
import { AccessRole, AppUpdateConfigRecord, hasDeveloperPortalAccess } from '../firebase';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';
import {
  APP_BUILD_VERSION,
  ServerUpdateHistoryItem,
  executeAppUpdateAction,
  exportUserAppBackupJson,
  getUpdateReleaseToken,
  importUserAppBackupJson,
  purgeCachesAndUpdateSw,
} from '../utils/appUpdateHelper';

interface AppUpdatesViewProps {
  language: Language;
  effectiveUpdate: AppUpdateConfigRecord;
  installedReleaseToken: string;
  onMarkUpdated: (token: string) => void;
  accessRole?: AccessRole;
  onOpenDeveloperSpace?: () => void;
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const AppUpdatesView: React.FC<AppUpdatesViewProps> = ({
  language,
  effectiveUpdate,
  installedReleaseToken,
  onMarkUpdated,
  accessRole = 'subscriber',
  onOpenDeveloperSpace,
}) => {
  const [releases, setReleases] = useState<ServerUpdateHistoryItem[]>([]);
  const [checking, setChecking] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [lastCheckedAt, setLastCheckedAt] = useState<string | null>(null);
  const [installPromptEvt, setInstallPromptEvt] = useState<BeforeInstallPromptEvent | null>(null);
  const [autoCheckOta, setAutoCheckOta] = useState<boolean>(() => {
    try {
      return localStorage.getItem('maalem_auto_ota_enabled') !== 'false';
    } catch {
      return true;
    }
  });

  const latestToken = getUpdateReleaseToken(effectiveUpdate);
  const hasNewUpdate = Boolean(effectiveUpdate.isActive && installedReleaseToken !== latestToken);

  const fetchReleases = useCallback(async (showSpinner = false) => {
    if (showSpinner) setChecking(true);
    try {
      const res = await fetch('/api/app-update/latest', { cache: 'no-store' });
      if (!res.ok) throw new Error('fetch_failed');
      const data = (await res.json()) as {
        latest?: ServerUpdateHistoryItem;
        history?: ServerUpdateHistoryItem[];
      };
      const hist = Array.isArray(data.history) ? data.history : [];
      if (data.latest && data.latest.isActive) {
        const hasLatestInHist = hist.some(
          (h) =>
            (h.releaseId && data.latest?.releaseId && h.releaseId === data.latest.releaseId) ||
            (h.version === data.latest?.version && h.downloadUrl === data.latest?.downloadUrl)
        );
        setReleases(hasLatestInHist ? hist : [data.latest, ...hist]);
      } else {
        setReleases(hist);
      }
      setLastCheckedAt(
        new Date().toLocaleTimeString(language === 'ar' ? 'ar-DZ' : 'en-GB', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
      if (showSpinner) {
        setStatusBanner(
          language === 'ar'
            ? 'تم فحص خادم التحديثات بنجاح ✓'
            : 'OTA update check completed ✓'
        );
      }
    } catch {
      if (showSpinner) {
        setStatusBanner(
          language === 'ar'
            ? 'تعذر الاتصال بخادم التحديثات مؤقتاً — يمكنك تنزيل النسخة المعلنة مباشرة.'
            : 'Update server unreachable temporarily.'
        );
      }
    } finally {
      if (showSpinner) setChecking(false);
    }
  }, [language]);

  useEffect(() => {
    void fetchReleases(false);
  }, [fetchReleases]);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPromptEvt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);

  const handleInstallMainUpdate = async () => {
    setUpdatingId('main');
    setStatusBanner(
      language === 'ar'
        ? 'جاري فحص التحديث وتجهيز التنزيل الآمن...'
        : 'Checking release & preparing safe update...'
    );
    try {
      const result = await executeAppUpdateAction(effectiveUpdate, onMarkUpdated);
      if (result.error) {
        setStatusBanner(result.error);
      } else if (result.downloaded && !result.reloaded) {
        setStatusBanner(
          language === 'ar'
            ? `تم بدء تنزيل الحزمة (${effectiveUpdate.packageFileName || effectiveUpdate.version}) بأمان دون إغلاق التطبيق ✓`
            : 'Package download started safely ✓'
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handleInstallSpecificRelease = async (rel: ServerUpdateHistoryItem, idx: number) => {
    const key = rel.releaseId || `${rel.version}-${idx}`;
    setUpdatingId(key);
    try {
      const result = await executeAppUpdateAction(
        {
          version: rel.version,
          downloadUrl: rel.downloadUrl,
          packageFileName: rel.packageFileName,
          forceRefresh: rel.forceRefresh,
          isActive: true,
          updatedAt: rel.updatedAt,
        },
        onMarkUpdated
      );
      if (result.error) {
        setStatusBanner(result.error);
      } else {
        setStatusBanner(
          result.downloaded
            ? language === 'ar'
              ? `تم بدء تنزيل الإصدار v${rel.version} (${rel.packageFileName || 'حزمة التطبيق'}) في الخلفية ✓`
              : `Downloading v${rel.version} ✓`
            : language === 'ar'
              ? `تم تطبيق التحديث الهوائي للإصدار v${rel.version} ✓`
              : `Updated to v${rel.version} ✓`
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handleExportBackup = () => {
    const { count, jsonText, fileName } = exportUserAppBackupJson();
    const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    window.setTimeout(() => {
      try {
        document.body.removeChild(a);
      } catch {
        // ignore
      }
      URL.revokeObjectURL(url);
    }, 500);
    setStatusBanner(`تم حفظ نسخة احتياطية لإعداداتك وأذكارك (${formatDigits(count)} عنصر) ✓`);
  };

  const handleImportBackupFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const res = importUserAppBackupJson(text);
      if (res.ok) {
        setStatusBanner(`تم استعادة ${formatDigits(res.restoredCount)} من إعداداتك بنجاح ✓ جاري تطبيقها...`);
        window.setTimeout(() => window.location.reload(), 650);
      } else {
        setStatusBanner('الملف المختار لا يحتوي على نسخة احتياطية صالحة للتطبيق.');
      }
    } catch {
      setStatusBanner('تعذر قراءة ملف النسخة الاحتياطية.');
    }
  };

  const handleForceCacheRepair = async () => {
    setUpdatingId('repair');
    setStatusBanner(
      language === 'ar'
        ? 'جاري تحديث خدمة العمل دون اتصال وتنشيط أحدث ملفات التطبيق...'
        : 'Refreshing Service Worker & reloading latest build...'
    );
    await purgeCachesAndUpdateSw(true);
    window.setTimeout(() => window.location.reload(), 500);
  };

  const handleShareUpdateLink = async () => {
    const shareText = `تطبيق أذكار المسلم (إهداء عائلة معلم تبسة) — قسم التحديثات:\nالإصدار الحالي: v${effectiveUpdate.version || APP_BUILD_VERSION}\n${window.location.href}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'تحديث تطبيق أذكار المسلم',
          text: shareText,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(shareText);
        setStatusBanner('تم نسخ رابط التطبيق والتحديث لمشاركته مع الأعضاء ✓');
      }
    } catch {
      // user canceled share
    }
  };

  const handleInstallPwa = async () => {
    if (!installPromptEvt) {
      setStatusBanner(
        language === 'ar'
          ? 'لتثبيت التطبيق على هاتفك: اضغط قائمة المتصفح (⋮ أو مشاركة) ثم اختر «تثبيت التطبيق / إضافة للشاشة الرئيسية».'
          : 'Open browser menu and tap Install App / Add to Home Screen.'
      );
      return;
    }
    await installPromptEvt.prompt();
    const res = await installPromptEvt.userChoice;
    if (res.outcome === 'accepted') {
      setInstallPromptEvt(null);
      setStatusBanner('تم تثبيت التطبيق على جهازك بنجاح ✓');
    }
  };

  return (
    <section className="space-y-5">
      {/* Hero Banner */}
      <div
        className="rounded-3xl p-5 sm:p-6 text-white relative overflow-hidden shadow-lg"
        style={{
          background: 'linear-gradient(135deg, #047857 0%, #0369A1 55%, #0F172A 100%)',
          border: '1.5px solid rgba(251, 191, 36, 0.55)',
        }}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-[11px] font-extrabold text-amber-200">
              <Rocket className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'مركز التحديثات الهوائي (OTA) لجميع النسخ' : 'Universal OTA Updates Hub'}</span>
            </div>
            <h1 className="font-arabic-serif text-xl sm:text-2xl font-extrabold">
              {language === 'ar'
                ? 'قسم التحديثات وتنزيل نسخ التطبيق'
                : language === 'fr'
                  ? 'Centre de Mises à Jour & Téléchargements'
                  : 'App Updates & Downloads Center'}
            </h1>
            <p className="text-xs sm:text-sm text-sky-100/95 leading-relaxed">
              {language === 'ar'
                ? 'يمكن لكل عضو وزائر ومشترك النقر على أي تحديث أو حزمة يرفعها المطور هنا لتحديث التطبيق فوراً وتنزيل أحدث نسخة.'
                : 'Any member, subscriber, or guest can tap any uploaded build or OTA release here to update immediately.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void fetchReleases(true)}
              disabled={checking}
              className="min-h-[42px] px-4 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/30 text-xs font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} />
              <span>{language === 'ar' ? 'فحص وجود تحديثات' : 'Check Updates'}</span>
            </button>

            <button
              type="button"
              onClick={() => void handleShareUpdateLink()}
              className="min-h-[42px] px-3.5 rounded-2xl bg-amber-400 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              <span>{language === 'ar' ? 'مشاركة' : 'Share'}</span>
            </button>
          </div>
        </div>

        {/* Version Comparison Strip */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
          <div className="rounded-2xl bg-white/10 border border-white/15 px-3 py-2.5">
            <div className="text-[10px] text-sky-100/80">النسخة المثبتة لديك</div>
            <div className="font-extrabold text-sm tabular-nums mt-0.5">v{APP_BUILD_VERSION}</div>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/15 px-3 py-2.5">
            <div className="text-[10px] text-sky-100/80">أحدث إصدار منشور</div>
            <div className="font-extrabold text-sm text-amber-300 tabular-nums mt-0.5">
              v{effectiveUpdate.version || APP_BUILD_VERSION}
            </div>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/15 px-3 py-2.5">
            <div className="text-[10px] text-sky-100/80">حالة التحديث الهوائي</div>
            <div className="font-extrabold text-sm mt-0.5 flex items-center gap-1">
              <Wifi className="w-3.5 h-3.5 text-emerald-300" />
              <span>{hasNewUpdate ? 'تحديث متاح الآن' : 'محدّث وجاهز ✓'}</span>
            </div>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/15 px-3 py-2.5">
            <div className="text-[10px] text-sky-100/80">آخر فحص</div>
            <div className="font-bold text-xs mt-0.5 truncate">{lastCheckedAt || 'فحص تلقائي مفعل'}</div>
          </div>
        </div>
      </div>

      {statusBanner && (
        <div
          className="rounded-2xl px-4 py-3 text-xs sm:text-sm font-bold flex items-center gap-2"
          style={{
            backgroundColor: 'var(--accent-soft)',
            color: 'var(--accent-primary)',
            border: '1.5px solid var(--accent-primary)',
          }}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusBanner}</span>
        </div>
      )}

      {/* Primary Click-to-Update App Card */}
      <div
        className="rounded-3xl p-5 space-y-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: hasNewUpdate ? '2px solid var(--accent-gold)' : '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <span
              className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-sm"
              style={{
                background: hasNewUpdate
                  ? 'linear-gradient(135deg, #F59E0B, #D97706)'
                  : 'linear-gradient(135deg, #059669, #0284C7)',
                color: '#FFFFFF',
              }}
            >
              {hasNewUpdate ? <Sparkles className="w-7 h-7" /> : <PackageCheck className="w-7 h-7" />}
            </span>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="px-2.5 py-0.5 rounded-lg text-[11px] font-extrabold text-white"
                  style={{ backgroundColor: hasNewUpdate ? '#D97706' : '#059669' }}
                >
                  v{effectiveUpdate.version || APP_BUILD_VERSION}
                </span>
                {effectiveUpdate.packageFileName && (
                  <span
                    className="px-2.5 py-0.5 rounded-lg text-[11px] font-bold"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--accent-primary)' }}
                  >
                    {effectiveUpdate.packageFileName}
                    {effectiveUpdate.packageSizeLabel ? ` · ${effectiveUpdate.packageSizeLabel}` : ''}
                  </span>
                )}
              </div>
              <h2 className="font-arabic-serif text-base sm:text-lg font-extrabold" style={{ color: 'var(--text-primary)' }}>
                {effectiveUpdate.headline || 'أذكار المسلم | إهداء عائلة معلم تبسة'}
              </h2>
              <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {effectiveUpdate.notes || 'أحدث نسخة متاحة من التطبيق مع جميع التحسينات والمزايا.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              disabled={updatingId === 'main'}
              onClick={() => void handleInstallMainUpdate()}
              className="flex-1 sm:flex-initial min-h-[48px] px-6 rounded-2xl text-sm font-extrabold flex items-center justify-center gap-2 shadow-md transition-transform active:scale-[0.98] cursor-pointer disabled:opacity-60"
              style={{
                backgroundColor: hasNewUpdate ? 'var(--accent-gold)' : 'var(--accent-primary)',
                color: '#FFFFFF',
              }}
            >
              {effectiveUpdate.downloadUrl ? (
                <Download className="w-5 h-5" />
              ) : (
                <RefreshCw className={`w-5 h-5 ${updatingId === 'main' ? 'animate-spin' : ''}`} />
              )}
              <span>
                {updatingId === 'main'
                  ? 'جاري التحديث...'
                  : effectiveUpdate.downloadUrl
                    ? 'النقر لتنزيل وتحديث التطبيق الآن'
                    : hasNewUpdate
                      ? 'تحديث التطبيق هوائياً (OTA) الآن'
                      : 'إعادة تثبيت وتحديث النسخة الحالية'}
              </span>
            </button>
          </div>
        </div>

        {/* Utility Action Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--border-subtle)] text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleForceCacheRepair()}
              disabled={updatingId === 'repair'}
              className="min-h-[38px] px-3.5 rounded-xl font-bold inline-flex items-center gap-1.5 border cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <CloudDownload className="w-4 h-4 text-[var(--accent-primary)]" />
              <span>تحديث فوري للملفات والكاش (OTA Sync)</span>
            </button>

            <button
              type="button"
              onClick={() => void handleInstallPwa()}
              className="min-h-[38px] px-3.5 rounded-xl font-bold inline-flex items-center gap-1.5 border cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                borderColor: 'var(--accent-gold)',
                color: 'var(--accent-gold)',
              }}
            >
              <Smartphone className="w-4 h-4" />
              <span>تثبيت كـ تطبيق على الهاتف</span>
            </button>

            {hasDeveloperPortalAccess(accessRole) && onOpenDeveloperSpace && (
              <button
                type="button"
                onClick={onOpenDeveloperSpace}
                className="min-h-[38px] px-3.5 rounded-xl font-bold inline-flex items-center gap-1.5 cursor-pointer"
                style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
              >
                <Rocket className="w-4 h-4" />
                <span>رفع ونشر إصدار جديد (للمطور)</span>
              </button>
            )}
          </div>

          <label className="inline-flex items-center gap-2 font-semibold cursor-pointer" style={{ color: 'var(--text-secondary)' }}>
            <input
              type="checkbox"
              checked={autoCheckOta}
              onChange={(e) => {
                const next = e.target.checked;
                setAutoCheckOta(next);
                try {
                  localStorage.setItem('maalem_auto_ota_enabled', String(next));
                } catch {
                  // ignore
                }
              }}
              className="w-4 h-4 accent-[var(--accent-primary)]"
            />
            <span>فحص وتنبيه التحديثات تلقائياً في الشعار</span>
          </label>
        </div>
      </div>

      {/* Uploaded Apps & Previous Releases Clickable List */}
      <div
        className="rounded-3xl p-5 space-y-3"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-[var(--accent-primary)]" />
            <h3 className="font-arabic-serif text-base font-bold" style={{ color: 'var(--text-primary)' }}>
              جميع النسخ وحزم التطبيق المرفوعة ({formatDigits(releases.length)})
            </h3>
          </div>
          <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
            انقر على أي نسخة للتحديث أو التنزيل المباشر
          </span>
        </div>

        {releases.length === 0 ? (
          <div
            className="rounded-2xl p-4 text-xs text-center"
            style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-secondary)' }}
          >
            لا توجد حزم إضافية مرفوعة بعد — عند رفع أي ملف APK أو حزمة تحديث من المطور سيظهر هنا فوراً لجميع الأعضاء.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {releases.map((rel, idx) => {
              const relKey = rel.releaseId || `${rel.version}-${idx}`;
              const isBusy = updatingId === relKey;
              return (
                <button
                  key={relKey}
                  type="button"
                  disabled={isBusy}
                  onClick={() => void handleInstallSpecificRelease(rel, idx)}
                  className="rounded-2xl p-4 text-start flex items-center justify-between gap-3 transition-transform active:scale-[0.98] hover:brightness-[0.98] cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    border: idx === 0 ? '1.5px solid var(--accent-primary)' : '1px solid var(--border-subtle)',
                  }}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className="px-2 py-0.5 rounded-lg text-[10px] font-extrabold text-white"
                        style={{ backgroundColor: idx === 0 ? 'var(--accent-primary)' : 'var(--accent-gold)' }}
                      >
                        v{rel.version}
                      </span>
                      {idx === 0 && (
                        <span className="text-[10px] font-extrabold text-emerald-600">الأحدث ★</span>
                      )}
                      {rel.packageSizeLabel && (
                        <span className="text-[10px] font-bold" style={{ color: 'var(--text-muted)' }}>
                          {rel.packageSizeLabel}
                        </span>
                      )}
                    </div>
                    <div className="text-xs sm:text-sm font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                      {rel.headline || rel.packageFileName || 'تحديث التطبيق'}
                    </div>
                    {rel.notes && (
                      <div className="text-[11px] line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                        {rel.notes}
                      </div>
                    )}
                    <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                      {rel.packageFileName ? `الملف: ${rel.packageFileName} · ` : ''}
                      {rel.updatedAt ? new Date(rel.updatedAt).toLocaleDateString('ar-DZ') : ''}
                    </div>
                  </div>

                  <span
                    className="min-w-[44px] min-h-[44px] px-3 rounded-xl flex items-center justify-center gap-1 text-xs font-bold shrink-0 text-white"
                    style={{ backgroundColor: idx === 0 ? 'var(--accent-primary)' : 'var(--accent-gold)' }}
                  >
                    {rel.downloadUrl ? <Download className="w-4 h-4" /> : <RefreshCw className="w-4 h-4" />}
                    <span>{isBusy ? '...' : rel.downloadUrl ? 'تثبيت' : 'تحديث'}</span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Backup & Safe Android APK Install Guidance */}
      <div
        className="rounded-3xl p-4 sm:p-5 space-y-3"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
            <h3 className="font-arabic-serif text-sm sm:text-base font-bold" style={{ color: 'var(--text-primary)' }}>
              حماية بياناتك ونسخة الإعدادات الاحتياطية (قبل أي تثبيت APK)
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportBackup}
              className="min-h-[40px] px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer text-white"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              <FileDown className="w-4 h-4" />
              <span>حفظ نسخة احتياطية (JSON)</span>
            </button>
            <label
              className="min-h-[40px] px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer border"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                borderColor: 'var(--accent-gold)',
                color: 'var(--accent-gold)',
              }}
            >
              <FileUp className="w-4 h-4" />
              <span>استعادة نسخة محفوظة</span>
              <input type="file" accept=".json,application/json" onChange={handleImportBackupFile} className="hidden" />
            </label>
          </div>
        </div>

        <div
          className="rounded-2xl p-3.5 text-xs leading-relaxed space-y-1"
          style={{
            backgroundColor: 'var(--gold-soft)',
            border: '1px solid var(--accent-gold)',
            color: 'var(--text-primary)',
          }}
        >
          <div className="font-extrabold">تثبيت آمن ومستقر على الأندرويد والمتصفح:</div>
          <p style={{ color: 'var(--text-secondary)' }}>
            التحديث الهوائي (OTA) يحدّث الشاشات والمحتوى دون أي مسح أو خروج للتطبيق. أما عند تثبيت ملف APK خارجي لأول مرة أو بتوقيع مختلف على أندرويد، يُنصح بتفعيل «السماح بالتثبيت من هذا المصدر»، وإذا تعذر التثبيت فوق النسخة القديمة بسبب اختلاف التوقيع فاحفظ نسخة إعداداتك أولاً من الزر أعلاه ثم ثبّت الحزمة الجديدة بسلاسة.
          </p>
        </div>
      </div>
    </section>
  );
};
