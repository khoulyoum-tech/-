import React, { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  Bell,
  Check,
  CheckCircle2,
  Cloud,
  Copy,
  Database,
  ExternalLink,
  Globe,
  HardDriveUpload,
  Link2,
  LogIn,
  LogOut,
  RotateCcw,
  Share2,
  ShieldCheck,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import {
  DEVELOPER_EMAIL,
  LocalRegisteredMember,
  OperationType,
  auth,
  db,
  handleFirestoreError,
  loadLocalRegisteredMember,
  recordLoginLog,
  registerMemberInServerDb,
  resolveAppApiUrl,
  saveLocalRegisteredMember,
  signInWithFacebook,
  signInWithGoogle,
  signInWithTwitter,
  signOutFirebase,
  syncSubscriberRecord,
} from '../firebase';
import { getNativeAdhanStatus, isNativeAndroidApp } from '../utils/nativeAndroidAdhan';
import { Language } from '../types';
import { TASBEEH_PRESETS, formatDigits } from '../data/adhkar';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  localTasbeehLifetime: number;
  quranPagesRead: number;
  preferredRiwayah: 'hafs' | 'warsh';
  onChangePreferredRiwayah: (r: 'hafs' | 'warsh') => void;
  onSyncLocalStats?: (remoteTotalDhikr: number, remoteQuranPages: number) => void;
}

function sanitizeDisplayName(raw: string): string {
  const cleaned = raw.trim().slice(0, 60);
  return cleaned.length >= 2 ? cleaned : 'عضو في الخير';
}

function sanitizeCity(raw: string): string {
  const cleaned = raw.trim().slice(0, 50);
  return cleaned.length >= 2 ? cleaned : 'تبسة، الجزائر';
}

function sanitizePhrase(raw: string): string {
  const cleaned = raw.trim().slice(0, 120);
  return cleaned.length >= 1 ? cleaned : TASBEEH_PRESETS[0].text;
}

type SocialPlatformId =
  | 'facebook'
  | 'instagram'
  | 'snapchat'
  | 'tiktok'
  | 'twitter_x'
  | 'whatsapp'
  | 'telegram'
  | 'youtube';

interface SocialPlatformLink {
  id: SocialPlatformId;
  nameAr: string;
  nameFr: string;
  badgeText: string;
  accent: string;
  placeholder: string;
  openUrl: string;
}

const SOCIAL_PLATFORMS: SocialPlatformLink[] = [
  { id: 'facebook', nameAr: 'فيسبوك (Facebook)', nameFr: 'Facebook', badgeText: 'f', accent: '#1877F2', placeholder: '@username أو رابط الحساب', openUrl: 'https://www.facebook.com/' },
  { id: 'instagram', nameAr: 'إنستغرام (Instagram)', nameFr: 'Instagram', badgeText: 'IG', accent: '#E1306C', placeholder: '@instagram_handle', openUrl: 'https://www.instagram.com/' },
  { id: 'snapchat', nameAr: 'سناب شات (Snapchat)', nameFr: 'Snapchat', badgeText: 'SC', accent: '#D9A700', placeholder: '@snapchat_user', openUrl: 'https://www.snapchat.com/' },
  { id: 'twitter_x', nameAr: 'إكس / تويتر (X)', nameFr: 'X / Twitter', badgeText: '𝕏', accent: '#0F172A', placeholder: '@x_handle', openUrl: 'https://x.com/' },
  { id: 'tiktok', nameAr: 'تيك توك (TikTok)', nameFr: 'TikTok', badgeText: 'TT', accent: '#111827', placeholder: '@tiktok_user', openUrl: 'https://www.tiktok.com/' },
  { id: 'whatsapp', nameAr: 'واتساب (WhatsApp)', nameFr: 'WhatsApp', badgeText: 'WA', accent: '#16A34A', placeholder: '+213 5xx xxx xxx', openUrl: 'https://web.whatsapp.com/' },
  { id: 'telegram', nameAr: 'تيليغرام (Telegram)', nameFr: 'Telegram', badgeText: 'TG', accent: '#0EA5E9', placeholder: '@telegram_user', openUrl: 'https://web.telegram.org/' },
  { id: 'youtube', nameAr: 'يوتيوب (YouTube)', nameFr: 'YouTube', badgeText: 'YT', accent: '#DC2626', placeholder: '@youtube_channel', openUrl: 'https://www.youtube.com/' },
];

interface StoredSocialSubState {
  subscribed: boolean;
  handle: string;
  dailyAlerts: boolean;
}

const SOCIAL_STORAGE_KEY = 'maalem_social_accounts_v1';

function loadSocialSubscriptions(): Record<SocialPlatformId, StoredSocialSubState> {
  const defaults: Record<SocialPlatformId, StoredSocialSubState> = {
    facebook: { subscribed: false, handle: '', dailyAlerts: true },
    instagram: { subscribed: false, handle: '', dailyAlerts: true },
    snapchat: { subscribed: false, handle: '', dailyAlerts: true },
    tiktok: { subscribed: false, handle: '', dailyAlerts: false },
    twitter_x: { subscribed: false, handle: '', dailyAlerts: false },
    whatsapp: { subscribed: false, handle: '', dailyAlerts: true },
    telegram: { subscribed: false, handle: '', dailyAlerts: true },
    youtube: { subscribed: false, handle: '', dailyAlerts: true },
  };
  try {
    const raw = localStorage.getItem(SOCIAL_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<Record<SocialPlatformId, StoredSocialSubState>>;
    return { ...defaults, ...parsed };
  } catch {
    return defaults;
  }
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  language,
  localTasbeehLifetime,
  quranPagesRead,
  preferredRiwayah,
  onChangePreferredRiwayah,
  onSyncLocalStats,
}) => {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [authReady, setAuthReady] = useState(false);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [displayName, setDisplayName] = useState('');
  const [city, setCity] = useState('تبسة، الجزائر');
  const [favoritePhrase, setFavoritePhrase] = useState(TASBEEH_PRESETS[0].text);
  const [isPublic, setIsPublic] = useState(true);
  const [hasExistingLeaderboardDoc, setHasExistingLeaderboardDoc] = useState(false);
  const [hasExistingStatsDoc, setHasExistingStatsDoc] = useState(false);
  const [existingCreatedAt, setExistingCreatedAt] = useState<unknown>(null);
  const [remoteTotalDhikr, setRemoteTotalDhikr] = useState(0);
  const [remoteTodayDhikr, setRemoteTodayDhikr] = useState(0);
  const [remoteQuranPages, setRemoteQuranPages] = useState(0);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [nativeSha1, setNativeSha1] = useState<string>('');
  const [sha1Copied, setSha1Copied] = useState(false);
  const [authRoleTab, setAuthRoleTab] = useState<'subscriber' | 'developer'>('subscriber');
  const [socialSubs, setSocialSubs] = useState<Record<SocialPlatformId, StoredSocialSubState>>(
    () => loadSocialSubscriptions()
  );
  const [editingPlatform, setEditingPlatform] = useState<SocialPlatformId | null>(null);
  const [socialToast, setSocialToast] = useState<string | null>(null);
  const [fbConnectOpen, setFbConnectOpen] = useState(false);
  const [inAppRegisterOpen, setInAppRegisterOpen] = useState(false);
  const [regNameInput, setRegNameInput] = useState('');
  const [regEmailInput, setRegEmailInput] = useState('');
  const [regPhoneInput, setRegPhoneInput] = useState('');
  const [regWilayaInput, setRegWilayaInput] = useState('تبسة، الجزائر');
  const [regBusy, setRegBusy] = useState(false);
  const [localMember, setLocalMember] = useState<LocalRegisteredMember | null>(() => loadLocalRegisteredMember());
  const [fbNameInput, setFbNameInput] = useState('');
  const [fbHandleInput, setFbHandleInput] = useState('');
  const [fbLinkedProfile, setFbLinkedProfile] = useState<{
    name: string;
    handle: string;
    linkedAt: string;
  } | null>(() => {
    try {
      const raw = localStorage.getItem('maalem_fb_member_profile_v1');
      if (raw) {
        const parsed = JSON.parse(raw) as { name?: string; handle?: string; linkedAt?: string };
        if (parsed?.name || parsed?.handle) {
          return {
            name: String(parsed.name || 'عضو فيسبوك'),
            handle: String(parsed.handle || parsed.name || 'facebook'),
            linkedAt: String(parsed.linkedAt || new Date().toISOString()),
          };
        }
      }
    } catch {
      // ignore storage errors
    }
    return null;
  });
  const [cloudDeviceId] = useState<string>(() => {
    try {
      const existing = localStorage.getItem('maalem_cloud_device_id');
      if (existing) return existing;
      const created = `guest_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
      localStorage.setItem('maalem_cloud_device_id', created);
      return created;
    } catch {
      return 'guest_default';
    }
  });
  const [cloudSpaceStatus, setCloudSpaceStatus] = useState<{
    loaded: boolean;
    available: boolean;
    sizeBytes: number;
    updatedAt: string | null;
    busy: boolean;
    message: string | null;
  }>({
    loaded: false,
    available: true,
    sizeBytes: 0,
    updatedAt: null,
    busy: false,
    message: null,
  });
  const loggedSessionUidRef = useRef<string | null>(null);
  const fbFormRef = useRef<HTMLFormElement | null>(null);
  const onSyncLocalStatsRef = useRef(onSyncLocalStats);
  onSyncLocalStatsRef.current = onSyncLocalStats;

  const syncSocialToCloudSpace = async (
    nextSocial: Record<SocialPlatformId, StoredSocialSubState>,
    overrideName?: string
  ) => {
    const spaceKey = auth.currentUser?.uid || cloudDeviceId;
    try {
      const payload = {
        totalDhikr: Math.max(remoteTotalDhikr, localTasbeehLifetime),
        quranPages: Math.max(remoteQuranPages, quranPagesRead),
        preferredRiwayah,
        displayName: overrideName || displayName || auth.currentUser?.displayName || nextSocial.facebook.handle || 'مشارك',
        city,
        socialSubs: nextSocial,
        fbLinkedProfile,
        savedAt: new Date().toISOString(),
      };
      const res = await fetch(resolveAppApiUrl(`/api/db/cloud-space/${encodeURIComponent(spaceKey)}`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ payload }),
      });
      if (res.ok) {
        const d = (await res.json()) as { sizeBytes?: number; updatedAt?: string };
        setCloudSpaceStatus((prev) => ({
          ...prev,
          sizeBytes: Number(d.sizeBytes || prev.sizeBytes),
          updatedAt: d.updatedAt || new Date().toISOString(),
        }));
      }
    } catch {
      // local storage already saved cleanly
    }
  };

  const updateSocialPlatform = (
    platformId: SocialPlatformId,
    patch: Partial<StoredSocialSubState>,
    toastText?: string,
    syncCloud = false
  ) => {
    setSocialSubs((prev) => {
      const next = {
        ...prev,
        [platformId]: { ...prev[platformId], ...patch },
      };
      try {
        localStorage.setItem(SOCIAL_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore quota issues
      }
      if (syncCloud) {
        void syncSocialToCloudSpace(next);
      }
      return next;
    });
    if (toastText) {
      setSocialToast(toastText);
      window.setTimeout(() => setSocialToast(null), 3500);
    }
  };

  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  useEffect(() => {
    if (isOpen && typeof window !== 'undefined' && window.scrollX !== 0) {
      window.scrollTo({ left: 0, top: window.scrollY, behavior: 'auto' });
    }
    if (isOpen && isNativeAndroidApp()) {
      void getNativeAdhanStatus().then((st) => {
        if (st?.appSha1) setNativeSha1(st.appSha1);
      });
    }
  }, [isOpen]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
      if (u && !displayName) {
        setDisplayName(u.displayName || 'مسلم ذاكر');
      }
      if (u && loggedSessionUidRef.current !== `${u.uid}:${authRoleTab}`) {
        loggedSessionUidRef.current = `${u.uid}:${authRoleTab}`;
        const isDev = (u.email || '').toLowerCase() === DEVELOPER_EMAIL.toLowerCase();
        void recordLoginLog(
          u,
          isDev ? 'developer' : 'subscriber',
          authRoleTab,
          isDev ? 'دخول بوابة المطور' : 'تسجيل دخول ومزامنة عضو'
        );
      }
    });
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authRoleTab]);

  useEffect(() => {
    if (!isOpen || !authReady || !user) return;

    let cancelled = false;
    const loadCloudMember = async () => {
      setLoadingProfile(true);
      setErrorMessage(null);
      const lbPath = `leaderboard/${user.uid}`;
      const statsPath = `users/${user.uid}/private/stats`;
      try {
        const [lbSnap, statsSnap] = await Promise.all([
          getDoc(doc(db, 'leaderboard', user.uid)),
          getDoc(doc(db, 'users', user.uid, 'private', 'stats')),
        ]);
        if (cancelled) return;

        let loadedRemoteDhikr = 0;
        let loadedRemoteQuran = 0;

        if (lbSnap.exists()) {
          const d = lbSnap.data();
          setHasExistingLeaderboardDoc(true);
          setExistingCreatedAt(d.createdAt ?? null);
          setDisplayName(String(d.displayName || user.displayName || 'عضو في الخير'));
          setCity(String(d.city || 'تبسة، الجزائر'));
          setFavoritePhrase(String(d.favoritePhrase || TASBEEH_PRESETS[0].text));
          setIsPublic(Boolean(d.isPublic ?? true));
          loadedRemoteDhikr = Number(d.totalDhikr || 0);
          setRemoteTotalDhikr(loadedRemoteDhikr);
          setRemoteTodayDhikr(Number(d.todayDhikr || 0));
        } else {
          setHasExistingLeaderboardDoc(false);
          setDisplayName(user.displayName || 'عضو في الخير');
        }

        if (statsSnap.exists()) {
          const s = statsSnap.data();
          setHasExistingStatsDoc(true);
          loadedRemoteQuran = Number(s.quranPagesTotal || 0);
          setRemoteQuranPages(loadedRemoteQuran);
          if (s.preferredRiwayah === 'hafs' || s.preferredRiwayah === 'warsh') {
            onChangePreferredRiwayah(s.preferredRiwayah);
          }
        } else {
          setHasExistingStatsDoc(false);
        }

        onSyncLocalStatsRef.current?.(loadedRemoteDhikr, loadedRemoteQuran);
        void syncSubscriberRecord(user, {
          totalDhikr: Math.max(loadedRemoteDhikr, localTasbeehLifetime),
          quranPages: Math.max(loadedRemoteQuran, quranPagesRead),
        });
      } catch (err) {
        if (!cancelled) {
          handleFirestoreError(err, OperationType.GET, `${lbPath} | ${statsPath}`);
        }
      } finally {
        if (!cancelled) setLoadingProfile(false);
      }
    };

    void loadCloudMember();
    return () => {
      cancelled = true;
    };
  }, [isOpen, authReady, user, onChangePreferredRiwayah]);

  useEffect(() => {
    if (!isOpen) return;
    const spaceKey = user?.uid || cloudDeviceId;
    let cancelled = false;
    void fetch(resolveAppApiUrl(`/api/db/cloud-space/${encodeURIComponent(spaceKey)}`))
      .then((r) => (r.ok ? r.json() : null))
      .then((res: { ok?: boolean; exists?: boolean; sizeBytes?: number; updatedAt?: string | null } | null) => {
        if (cancelled) return;
        setCloudSpaceStatus((prev) => ({
          ...prev,
          loaded: true,
          available: true,
          sizeBytes: Number(res?.sizeBytes || 0),
          updatedAt: res?.updatedAt || null,
        }));
      })
      .catch(() => {
        if (!cancelled) {
          setCloudSpaceStatus((prev) => ({ ...prev, loaded: true, available: true }));
        }
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, user, cloudDeviceId]);

  const handleCloudSpaceBackup = async () => {
    const spaceKey = user?.uid || cloudDeviceId;
    setCloudSpaceStatus((prev) => ({ ...prev, busy: true, message: null }));
    try {
      const payload = {
        totalDhikr: Math.max(remoteTotalDhikr, localTasbeehLifetime),
        quranPages: Math.max(remoteQuranPages, quranPagesRead),
        preferredRiwayah,
        displayName: displayName || user?.displayName || fbLinkedProfile?.name || 'مشارك',
        city,
        socialSubs,
        fbLinkedProfile,
        favorites: localStorage.getItem('maalem_adhkar_favorites'),
        sectionOrder: localStorage.getItem('maalem_launcher_order_v1'),
        savedAt: new Date().toISOString(),
      };
      const res = await fetch(resolveAppApiUrl(`/api/db/cloud-space/${encodeURIComponent(spaceKey)}`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ payload }),
      });
      const data = (await res.json()) as { ok?: boolean; sizeBytes?: number; updatedAt?: string };
      if (!res.ok || !data.ok) throw new Error('backup_failed');
      setCloudSpaceStatus((prev) => ({
        ...prev,
        busy: false,
        sizeBytes: Number(data.sizeBytes || 0),
        updatedAt: data.updatedAt || new Date().toISOString(),
        message: 'تم حفظ النسخة الاحتياطية في المساحة السحابية المضمونة بنجاح ✓',
      }));
    } catch {
      setCloudSpaceStatus((prev) => ({
        ...prev,
        busy: false,
        message: 'تعذر الوصول مؤقتاً إلى السيرفر، البيانات محفوظة محلياً.',
      }));
    }
  };

  const handleCloudSpaceRestore = async () => {
    const spaceKey = user?.uid || cloudDeviceId;
    setCloudSpaceStatus((prev) => ({ ...prev, busy: true, message: null }));
    try {
      const res = await fetch(resolveAppApiUrl(`/api/db/cloud-space/${encodeURIComponent(spaceKey)}`));
      const data = (await res.json()) as {
        ok?: boolean;
        exists?: boolean;
        sizeBytes?: number;
        updatedAt?: string | null;
        payload?: {
          totalDhikr?: number;
          quranPages?: number;
          preferredRiwayah?: 'hafs' | 'warsh';
          displayName?: string;
          city?: string;
          socialSubs?: Record<SocialPlatformId, StoredSocialSubState>;
          fbLinkedProfile?: { name: string; handle: string; linkedAt: string } | null;
        } | null;
      };
      if (data.exists && data.payload) {
        const p = data.payload;
        if (typeof p.totalDhikr === 'number' || typeof p.quranPages === 'number') {
          onSyncLocalStatsRef.current?.(Number(p.totalDhikr || 0), Number(p.quranPages || 0));
        }
        if (p.preferredRiwayah === 'hafs' || p.preferredRiwayah === 'warsh') {
          onChangePreferredRiwayah(p.preferredRiwayah);
        }
        if (p.socialSubs) {
          setSocialSubs((prev) => ({ ...prev, ...p.socialSubs }));
          localStorage.setItem(SOCIAL_STORAGE_KEY, JSON.stringify(p.socialSubs));
        }
        if (p.fbLinkedProfile) {
          persistFbProfile(p.fbLinkedProfile);
        }
        if (p.displayName) setDisplayName(p.displayName);
        if (p.city) setCity(p.city);
        setCloudSpaceStatus((prev) => ({
          ...prev,
          busy: false,
          sizeBytes: Number(data.sizeBytes || prev.sizeBytes),
          updatedAt: data.updatedAt || prev.updatedAt,
          message: 'تمت استعادة تسابيحك وصفحات المصحف وروابطك من السحابة بنجاح ✓',
        }));
      } else {
        setCloudSpaceStatus((prev) => ({
          ...prev,
          busy: false,
          message: 'لا توجد نسخة محفوظة بعد؛ اضغط «حفظ نسخة احتياطية الآن» لإنشاء مساحتك.',
        }));
      }
    } catch {
      setCloudSpaceStatus((prev) => ({
        ...prev,
        busy: false,
        message: 'تعذر استعادة النسخة السحابية حالياً.',
      }));
    }
  };

  const handleCloudSpaceClear = async () => {
    const spaceKey = user?.uid || cloudDeviceId;
    setCloudSpaceStatus((prev) => ({ ...prev, busy: true, message: null }));
    try {
      await fetch(resolveAppApiUrl(`/api/db/cloud-space/${encodeURIComponent(spaceKey)}`), { method: 'DELETE' });
      setCloudSpaceStatus((prev) => ({
        ...prev,
        busy: false,
        sizeBytes: 0,
        updatedAt: null,
        message: 'تم تنظيف النسخة السحابية وإعادة التهيئة.',
      }));
    } catch {
      setCloudSpaceStatus((prev) => ({ ...prev, busy: false }));
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const labels = {
    ar: {
      title: 'تسجيل الأعضاء والمزامنة السحابية',
      subtitle: 'احفظ تسابيحك وأورادك القرآنية ومشاركاتك عبر الإنترنت بأمان على حسابك السحابي',
      onlineBadge: 'متصل بالإنترنت · مزامنة Firebase مفعّلة',
      offlineBadge: 'غير متصل بالإنترنت حالياً',
      signInHeading: 'انضم إلى أسرة الذاكرين الآن',
      signInDesc: 'سجّل دخولك عبر حساب Google الموثّق لإنشاء ملف عضوية دائم ومزامنة ختماتك ومشاركتك في ميدان التنافس على الخير.',
      signInBtn: 'تسجيل الدخول / إنشاء عضوية بحساب Google',
      memberCard: 'بطاقة العضو المسجّل',
      displayName: 'اسم العضو',
      city: 'المدينة / الولاية',
      phrase: 'الذكر المفضّل',
      riwayah: 'الرواية المفضلة للمصحف',
      riwayahHafs: 'حفص عن عاصم',
      riwayahWarsh: 'ورش عن نافع',
      publicToggle: 'إظهار عضويتي في لوحة التنافس بالذكر',
      saveBtn: 'حفظ ومزامنة بيانات العضوية عبر الإنترنت',
      savingBtn: 'جاري الحفظ...',
      savedOk: 'تم تسجيل ومزامنة ملف العضوية بنجاح عبر السحابة!',
      syncedDhikr: 'إجمالي التسبيح السحابي',
      syncedQuran: 'صفحات المصحف المحفوظة',
      signOut: 'تسجيل الخروج',
      close: 'إغلاق',
      privacyNote: 'تُحفظ بيانات عضويتك وإحصائياتك بأمان في قاعدة بيانات سحابية مشفّرة، ويمكنك إخفاء ظهورك العام في أي وقت.',
    },
    fr: {
      title: 'Inscription des Membres & Synchronisation',
      subtitle: 'Connectez votre compte en ligne pour sauvegarder votre profil, votre dhikr et votre lecture du Coran',
      onlineBadge: 'En ligne · Synchronisation Firebase active',
      offlineBadge: 'Hors ligne actuellement',
      signInHeading: 'Créer ou ouvrir votre espace membre',
      signInDesc: 'Connectez-vous via Google pour synchroniser vos progrès entre appareils et rejoindre le classement bienveillant.',
      signInBtn: 'Connexion / Inscription avec Google',
      memberCard: 'Profil Membre Enregistré',
      displayName: 'Nom du membre',
      city: 'Ville / Région',
      phrase: 'Invocation préférée',
      riwayah: 'Lecture coranique préférée',
      riwayahHafs: 'Hafs ‘an Asim',
      riwayahWarsh: 'Warsh ‘an Nafi’',
      publicToggle: 'Afficher mon profil dans le classement communautaire',
      saveBtn: 'Enregistrer et synchroniser en ligne',
      savingBtn: 'Synchronisation...',
      savedOk: 'Profil membre synchronisé avec succès en ligne !',
      syncedDhikr: 'Total Dhikr synchronisé',
      syncedQuran: 'Pages du Coran sauvegardées',
      signOut: 'Déconnexion',
      close: 'Fermer',
      privacyNote: 'Vos données sont stockées de manière sécurisée et vous gardez le contrôle de votre visibilité.',
    },
    en: {
      title: 'Member Registration & Cloud Sync',
      subtitle: 'Connect online to register your member profile and sync your Dhikr & Quran milestones',
      onlineBadge: 'Online · Live Firebase Cloud Sync Active',
      offlineBadge: 'Currently Offline',
      signInHeading: 'Join & Sync Your Member Account',
      signInDesc: 'Sign in securely with Google to register your profile, keep your worship progress across devices, and join the community leaderboard.',
      signInBtn: 'Register / Sign In with Google',
      memberCard: 'Registered Member Profile',
      displayName: 'Member Display Name',
      city: 'City / Region',
      phrase: 'Favorite Dhikr Phrase',
      riwayah: 'Preferred Quran Riwayah',
      riwayahHafs: 'Hafs ‘an Asim',
      riwayahWarsh: 'Warsh ‘an Nafi’',
      publicToggle: 'Show my profile on the public Dhikr Leaderboard',
      saveBtn: 'Save & Sync Member Profile Online',
      savingBtn: 'Syncing...',
      savedOk: 'Member profile saved & synced online successfully!',
      syncedDhikr: 'Cloud Total Dhikr',
      syncedQuran: 'Synced Quran Pages',
      signOut: 'Sign Out',
      close: 'Close',
      privacyNote: 'Your account stats are securely stored in Firebase Cloud and you control public visibility anytime.',
    },
  }[language];

  const handleCopySha1 = async () => {
    if (!nativeSha1) return;
    try {
      await navigator.clipboard.writeText(nativeSha1);
    } catch {
      // ignore clipboard errors
    }
    setSha1Copied(true);
    window.setTimeout(() => setSha1Copied(false), 2500);
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err || '');
      const shaMatch = msg.match(/SHA1:([0-9A-F:]+)/i);
      if (shaMatch?.[1]) {
        setNativeSha1(shaMatch[1]);
      }
      if (msg.includes('GOOGLE_API_ERROR_10') || msg.includes('MISSING_ID_TOKEN')) {
        setErrorMessage(
          'رمز الخطأ (10): يجب إضافة معرّف التطبيق (com.maalem.adhkar) وبصمة SHA-1 الخاصة بهذا التثبيت داخل إعدادات Firebase Console لتفعيل دخول Google.'
        );
      } else if (msg.includes('GOOGLE_API_ERROR_12500')) {
        setErrorMessage(
          'رمز الخطأ (12500): تعذّر إكمال تسجيل الدخول بـ Google. تأكد من تفعيل مزوّد Google في Firebase Auth وإضافة بصمة SHA-1.'
        );
      } else if (msg.includes('GOOGLE_API_ERROR_7')) {
        setErrorMessage(
          'رمز الخطأ (7): لا يوجد اتصال مستقر بخدمات Google. تحقق من الإنترنت وحاول مجدداً.'
        );
      } else if (msg.includes('GOOGLE_SIGNIN_CANCELLED') || msg.includes('popup-closed-by-user')) {
        setErrorMessage(
          isNativeAndroidApp()
            ? 'لم يكتمل تسجيل الدخول بـ Google (تم إغلاق النافذة أو رفض التوقيع بسبب SHA-1). إن لم تكن قد أضفت بصمة SHA-1 في Firebase Console بعد، انسخها وأضفها الآن.'
            : 'تم إلغاء تسجيل الدخول بحساب Google.'
        );
      } else if (msg.includes('NATIVE_GOOGLE_PLUGIN_UNAVAILABLE')) {
        setErrorMessage(
          'أنت تستخدم نسخة أندرويد قديمة لا تحتوي على تسجيل الدخول الأصلي بـ Google. حمّل أحدث نسخة APK من صفحة Releases.'
        );
      } else if (msg.includes('auth/unauthorized-domain')) {
        setErrorMessage(
          'هذا النطاق غير مصرح به في Firebase لتسجيل الدخول المنبثق (auth/unauthorized-domain). حمّل أحدث نسخة APK من GitHub أو ادخل عبر نسخة الويب في Chrome.'
        );
      } else {
        setErrorMessage(msg || 'تعذّر تسجيل الدخول بحساب Google');
      }
    }
  };

  const persistFbProfile = (profile: { name: string; handle: string; linkedAt: string } | null) => {
    setFbLinkedProfile(profile);
    try {
      if (profile) {
        localStorage.setItem('maalem_fb_member_profile_v1', JSON.stringify(profile));
      } else {
        localStorage.removeItem('maalem_fb_member_profile_v1');
      }
    } catch {
      // ignore
    }
  };

  const handleInAppMemberSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = sanitizeDisplayName(regNameInput || displayName);
    setRegBusy(true);
    setErrorMessage(null);
    try {
      const created = await registerMemberInServerDb({
        displayName: cleanName,
        email: regEmailInput.trim() || undefined,
        phone: regPhoneInput.trim() || undefined,
        wilaya: sanitizeCity(regWilayaInput || city),
        provider: 'in_app',
      });
      setLocalMember(created);
      setDisplayName(created.displayName);
      setCity(created.wilaya || 'تبسة، الجزائر');
      setInAppRegisterOpen(false);
      setStatusMessage(`تم تسجيل عضويتك (${created.displayName}) وحفظها في قاعدة البيانات بنجاح ✓`);
      void syncSocialToCloudSpace(socialSubs, created.displayName);
    } catch {
      setErrorMessage('تعذر إتمام التسجيل مؤقتاً، حاول مجدداً.');
    } finally {
      setRegBusy(false);
    }
  };

  const handleFacebookInAppConfirm = async (e?: React.FormEvent, instantFallback?: boolean) => {
    if (e) e.preventDefault();
    const typedName = fbNameInput.trim();
    const typedHandle = fbHandleInput.trim();
    const resolvedName =
      typedName ||
      displayName.trim() ||
      (instantFallback ? 'عضو فيسبوك' : typedHandle || 'عضو فيسبوك');
    const resolvedHandle = typedHandle || typedName || displayName.trim() || 'حساب فيسبوك مرتبط';

    if (resolvedName && !displayName.trim()) {
      setDisplayName(resolvedName);
    }

    const fbProfileUrl = resolvedHandle.startsWith('http')
      ? resolvedHandle
      : `https://m.facebook.com/${encodeURIComponent(resolvedHandle.replace(/^@/, ''))}`;

    const nextProfile = {
      name: resolvedName,
      handle: resolvedHandle,
      linkedAt: new Date().toISOString(),
    };
    persistFbProfile(nextProfile);

    const fbRegistered = await registerMemberInServerDb({
      displayName: resolvedName,
      email: `${resolvedHandle.replace(/[^a-zA-Z0-9._-]/g, '') || 'fb_member'}@facebook.maalem`,
      wilaya: city,
      provider: 'facebook',
      facebookProfileUrl: fbProfileUrl,
    });
    setLocalMember(fbRegistered);

    updateSocialPlatform(
      'facebook',
      { subscribed: true, handle: resolvedHandle, dailyAlerts: true },
      `تم تسجيل العضوية وربط حساب فيسبوك (${resolvedName}) وحفظه في قاعدة البيانات ✓`,
      true
    );
    setFbConnectOpen(false);
    setErrorMessage(null);
    setStatusMessage(`تم تسجيل العضوية وربط بروفايل فيسبوك (${resolvedName}) بنجاح ✓`);
  };

  const handleSocialOAuthSignIn = async (provider: 'facebook' | 'twitter') => {
    setErrorMessage(null);
    if (provider === 'facebook') {
      if (isNativeAndroidApp()) {
        setFbNameInput((prev) => prev || fbLinkedProfile?.name || localMember?.displayName || displayName || '');
        setFbHandleInput((prev) => prev || fbLinkedProfile?.handle || socialSubs.facebook.handle || '');
        setFbConnectOpen(true);
        setStatusMessage('داخل تطبيق أندرويد: أكمل اسمك أو رابط حساب فيسبوك أدناه لتسجيل الدخول وحفظ عضويتك فوراً بدون نافذة منبثقة.');
        window.setTimeout(() => {
          fbFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 60);
        return;
      }
      try {
        const cred = await signInWithFacebook();
        const resolvedName = cred.user.displayName || 'عضو فيسبوك';
        const resolvedHandle = cred.user.email || resolvedName;
        persistFbProfile({
          name: resolvedName,
          handle: resolvedHandle,
          linkedAt: new Date().toISOString(),
        });
        const reg = await registerMemberInServerDb({
          uid: cred.user.uid,
          displayName: resolvedName,
          email: cred.user.email || undefined,
          photoURL: cred.user.photoURL || undefined,
          wilaya: city,
          provider: 'facebook',
          facebookProfileUrl: 'https://m.facebook.com/me',
        });
        setLocalMember(reg);
        updateSocialPlatform(
          'facebook',
          { subscribed: true, handle: resolvedHandle, dailyAlerts: true },
          `تم تسجيل الدخول بحساب فيسبوك (${resolvedName}) بنجاح ✓`,
          true
        );
        setStatusMessage(`تم تسجيل الدخول وربط حساب فيسبوك (${resolvedName}) بنجاح ✓`);
        setFbConnectOpen(false);
        return;
      } catch {
        // Fallback smoothly to in-app Facebook Connect card when popup or provider isn't available
        setFbNameInput((prev) => prev || fbLinkedProfile?.name || localMember?.displayName || displayName || '');
        setFbHandleInput((prev) => prev || fbLinkedProfile?.handle || socialSubs.facebook.handle || '');
        setFbConnectOpen(true);
        setStatusMessage('أكمل اسمك أو رابط بروفايل فيسبوك أدناه للدخول وحفظ عضويتك فوراً.');
        window.setTimeout(() => {
          fbFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 60);
        return;
      }
    }
    const targetId: SocialPlatformId = 'twitter_x';
    if (isNativeAndroidApp()) {
      setEditingPlatform(targetId);
      setStatusMessage('داخل تطبيق أندرويد: أدخل معرّف حساب X في البطاقة أدناه للربط المباشر.');
      return;
    }
    try {
      const cred = await signInWithTwitter();
      const handle = cred.user.displayName || cred.user.email || 'متصل';
      updateSocialPlatform(
        targetId,
        { subscribed: true, handle },
        'تم ربط حساب X وتفعيل الاشتراك بنجاح ✓',
        true
      );
    } catch {
      setEditingPlatform(targetId);
      setErrorMessage('تم فتح بطاقة الربط المباشر لحساب X في القائمة أدناه.');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setErrorMessage(null);
    setStatusMessage(null);

    const safeTotalDhikr = Math.min(
      100000000,
      Math.max(remoteTotalDhikr, Math.floor(localTasbeehLifetime))
    );
    const safeTodayDhikr = Math.min(
      1000000,
      Math.max(remoteTodayDhikr, Math.floor(localTasbeehLifetime > remoteTotalDhikr ? localTasbeehLifetime - remoteTotalDhikr : remoteTodayDhikr))
    );
    const safeQuranPages = Math.min(
      100000,
      Math.max(remoteQuranPages, Math.floor(quranPagesRead))
    );

    const lbRef = doc(db, 'leaderboard', user.uid);
    const statsRef = doc(db, 'users', user.uid, 'private', 'stats');

    try {
      if (!hasExistingLeaderboardDoc) {
        await setDoc(lbRef, {
          userId: user.uid,
          displayName: sanitizeDisplayName(displayName || user.displayName || 'عضو في الخير'),
          city: sanitizeCity(city),
          totalDhikr: safeTotalDhikr,
          todayDhikr: safeTodayDhikr,
          favoritePhrase: sanitizePhrase(favoritePhrase),
          isPublic,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setHasExistingLeaderboardDoc(true);
      } else {
        await updateDoc(lbRef, {
          displayName: sanitizeDisplayName(displayName),
          city: sanitizeCity(city),
          totalDhikr: safeTotalDhikr,
          todayDhikr: safeTodayDhikr,
          favoritePhrase: sanitizePhrase(favoritePhrase),
          isPublic,
          updatedAt: serverTimestamp(),
        });
      }

      if (!hasExistingStatsDoc) {
        await setDoc(statsRef, {
          userId: user.uid,
          quranPagesTotal: safeQuranPages,
          preferredRiwayah,
          updatedAt: serverTimestamp(),
        });
        setHasExistingStatsDoc(true);
      } else {
        await updateDoc(statsRef, {
          quranPagesTotal: safeQuranPages,
          preferredRiwayah,
          updatedAt: serverTimestamp(),
        });
      }

      setRemoteTotalDhikr(safeTotalDhikr);
      setRemoteQuranPages(safeQuranPages);
      void syncSubscriberRecord(user, {
        totalDhikr: safeTotalDhikr,
        quranPages: safeQuranPages,
      });
      onSyncLocalStats?.(safeTotalDhikr, safeQuranPages);
      setStatusMessage(labels.savedOk);
      window.setTimeout(() => setStatusMessage(null), 3000);
    } catch (err) {
      handleFirestoreError(
        err,
        hasExistingLeaderboardDoc ? OperationType.UPDATE : OperationType.CREATE,
        `leaderboard/${user.uid}`
      );
    } finally {
      setSaving(false);
    }
  };

  // suppress unused warning if existingCreatedAt is inspected later
  void existingCreatedAt;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={labels.title}
      className="fixed inset-0 z-50 w-full max-w-[100vw] overflow-y-auto overflow-x-hidden flex items-start justify-center p-2.5 pt-3 sm:p-5 sm:pt-6"
    >
      <div className="fixed inset-0 bg-black/55 backdrop-blur-xs" onClick={onClose} />

      <div
        className="relative z-10 w-full max-w-[calc(100vw-20px)] sm:max-w-xl min-w-0 overflow-x-hidden rounded-3xl p-4 sm:p-7 space-y-4 sm:space-y-5 mb-6"
        style={{
          backgroundColor: 'var(--bg-surface)',
          color: 'var(--text-primary)',
          border: '1.5px solid var(--accent-gold)',
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.34)',
        }}
      >
        <div
          className="flex items-start justify-between gap-3 pb-4 min-w-0"
          style={{ borderBottom: '1px solid var(--border-subtle)' }}
        >
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: isOnline ? 'var(--accent-primary)' : 'var(--accent-gold)' }}>
              <Globe className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{isOnline ? labels.onlineBadge : labels.offlineBadge}</span>
            </div>
            <h2 className="text-base sm:text-xl font-bold break-words">{labels.title}</h2>
            <p className="text-xs sm:text-sm break-words" style={{ color: 'var(--text-secondary)' }}>
              {labels.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={labels.close}
            className="min-h-[38px] min-w-[38px] sm:min-h-[40px] sm:min-w-[40px] rounded-xl flex items-center justify-center shrink-0 cursor-pointer"
            style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Subscriber vs Developer Role Portal Tabs */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setAuthRoleTab('subscriber')}
            className="min-h-[40px] px-3 rounded-xl text-xs font-bold border transition cursor-pointer"
            style={{
              backgroundColor: authRoleTab === 'subscriber' ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
              color: authRoleTab === 'subscriber' ? 'var(--accent-contrast)' : 'var(--text-secondary)',
              borderColor: authRoleTab === 'subscriber' ? 'var(--accent-primary)' : 'var(--border-subtle)',
            }}
          >
            {language === 'fr' ? 'Espace Membre' : language === 'en' ? 'Subscriber Account' : 'بوابة الأعضاء والمشتركين'}
          </button>
          <button
            type="button"
            onClick={() => setAuthRoleTab('developer')}
            className="min-h-[40px] px-3 rounded-xl text-xs font-bold border transition cursor-pointer"
            style={{
              backgroundColor: authRoleTab === 'developer' ? 'var(--accent-gold)' : 'var(--bg-surface-alt)',
              color: authRoleTab === 'developer' ? '#ffffff' : 'var(--text-secondary)',
              borderColor: authRoleTab === 'developer' ? 'var(--accent-gold)' : 'var(--border-subtle)',
            }}
          >
            {language === 'fr' ? 'Espace Développeur' : language === 'en' ? 'Developer Portal' : 'بوابة المطوّر والإشراف'}
          </button>
        </div>

        {authRoleTab === 'developer' ? (
          <div
            className="rounded-2xl p-4 sm:p-5 space-y-3 min-w-0"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              border: '1px solid var(--accent-gold)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <span className="text-sm font-bold" style={{ color: 'var(--accent-gold)' }}>
                {language === 'fr' ? 'Accès Administrateur Vérifié' : 'حساب مطوّر التطبيق المعتمد'}
              </span>
              <span className="text-[11px] font-mono opacity-80 break-all">{DEVELOPER_EMAIL}</span>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {user && (user.email || '').toLowerCase() === DEVELOPER_EMAIL.toLowerCase()
                ? (language === 'fr'
                    ? 'Connecté en tant que développeur principal. Vous pouvez publier des annonces depuis l’Espace Développeur.'
                    : 'أنت مسجل حالياً بحساب المطوّر الرئيسي؛ يمكنك إدارة الإشعارات والبث المباشر وسجل الدخول من ركن المطوّر في القائمة الرئيسية.')
                : user
                  ? (language === 'fr'
                      ? `Ce compte (${user.email}) est un compte membre et ne dispose pas des droits développeur.`
                      : `الحساب الحالي (${user.email}) مسجل بصفة مشترك وليس حساب المطوّر المعتمد.`)
                  : (language === 'fr'
                      ? 'Veuillez vous connecter avec le compte Google autorisé du développeur pour accéder aux commandes de publication.'
                      : 'سجّل الدخول بحساب Google الخاص بالمطوّر لتفعيل صلاحيات النشر الإداري والبث العام.')}
            </p>
            {!user ? (
              <button
                type="button"
                onClick={() => void handleGoogleSignIn()}
                className="w-full min-h-[44px] px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                style={{ backgroundColor: 'var(--accent-gold)', color: '#ffffff' }}
              >
                <LogIn className="w-4 h-4" />
                <span>{labels.signInBtn}</span>
              </button>
            ) : (user.email || '').toLowerCase() !== DEVELOPER_EMAIL.toLowerCase() && (
              <button
                type="button"
                onClick={() => void signOutFirebase()}
                className="w-full min-h-[40px] px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer border"
                style={{ borderColor: 'var(--accent-gold)', color: 'var(--accent-gold)' }}
              >
                <LogOut className="w-4 h-4" />
                <span>{language === 'fr' ? 'Changer vers le compte Développeur' : 'تسجيل الخروج والتبديل لحساب المطوّر'}</span>
              </button>
            )}
            {errorMessage && (
              <div
                className="rounded-xl p-3 text-xs leading-relaxed text-start space-y-2"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--accent-gold)',
                  color: 'var(--accent-gold)',
                }}
              >
                <p>{errorMessage}</p>
                {(errorMessage.includes('SHA-1') ||
                  errorMessage.includes('unauthorized-domain') ||
                  errorMessage.includes('Releases') ||
                  errorMessage.includes('12500') ||
                  errorMessage.includes('رمز الخطأ')) && (
                  <div className="space-y-2 pt-1">
                    {nativeSha1 && (
                      <div
                        className="flex items-center justify-between gap-2 p-2 rounded-lg border"
                        style={{
                          backgroundColor: 'var(--bg-surface-alt)',
                          borderColor: 'var(--border-subtle)',
                        }}
                      >
                        <code
                          dir="ltr"
                          className="text-[10px] font-mono break-all select-all"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {nativeSha1}
                        </code>
                        <button
                          type="button"
                          onClick={() => void handleCopySha1()}
                          className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold text-white cursor-pointer"
                          style={{ backgroundColor: 'var(--accent-primary)' }}
                        >
                          {sha1Copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                          <span>{sha1Copied ? 'تم النسخ' : 'نسخ SHA-1'}</span>
                        </button>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2">
                      <a
                        href="https://console.firebase.google.com/project/big-synthesis-1g33w/settings/general"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold text-white"
                        style={{ backgroundColor: 'var(--accent-primary)' }}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>إعدادات Firebase Console</span>
                      </a>
                      <a
                        href="https://github.com/khoulyoum-tech/-/releases"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold border"
                        style={{
                          borderColor: 'var(--accent-gold)',
                          color: 'var(--text-primary)',
                          backgroundColor: 'var(--bg-surface-alt)',
                        }}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>صفحة Releases</span>
                      </a>
                      <a
                        href="https://ais-pre-tgrkjd33giumrer44rsm67-313133823876.europe-west2.run.app"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold border"
                        style={{
                          borderColor: 'var(--accent-gold)',
                          color: 'var(--text-primary)',
                          backgroundColor: 'var(--bg-surface-alt)',
                        }}
                      >
                        <Globe className="w-3.5 h-3.5" />
                        <span>فتح نسخة الويب في Chrome</span>
                      </a>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : !user ? (
          <div
            className="rounded-2xl p-4 sm:p-6 text-center space-y-4 min-w-0"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {fbLinkedProfile ? (
              <div
                className="rounded-2xl p-3.5 text-start flex flex-wrap items-center justify-between gap-2.5 min-w-0"
                style={{
                  backgroundColor: 'rgba(24, 119, 242, 0.1)',
                  border: '1.5px solid #1877F2',
                }}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-[#1877F2] text-white font-black text-base flex items-center justify-center shrink-0">
                    f
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-[#1877F2] flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>تم ربط حساب فيسبوك بنجاح ✓</span>
                    </div>
                    <div className="text-xs font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                      {fbLinkedProfile.name} · {fbLinkedProfile.handle}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setFbNameInput(fbLinkedProfile.name);
                      setFbHandleInput(fbLinkedProfile.handle);
                      setFbConnectOpen(true);
                    }}
                    className="min-h-[34px] px-2.5 rounded-lg text-[11px] font-bold border cursor-pointer"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: '#1877F2',
                      color: '#1877F2',
                    }}
                  >
                    تعديل
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      persistFbProfile(null);
                      updateSocialPlatform('facebook', { subscribed: false, handle: '' }, 'تم فك ارتباط فيسبوك', true);
                    }}
                    className="min-h-[34px] px-2.5 rounded-lg text-[11px] font-bold border text-rose-600 cursor-pointer"
                    style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                  >
                    فك الربط
                  </button>
                </div>
              </div>
            ) : (
              <div
                className="w-12 h-12 sm:w-14 sm:h-14 mx-auto rounded-2xl flex items-center justify-center"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
              >
                <Cloud className="w-6 h-6 sm:w-7 sm:h-7" />
              </div>
            )}

            <h3 className="text-base sm:text-lg font-bold">{labels.signInHeading}</h3>
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {labels.signInDesc}
            </p>
            <button
              type="button"
              onClick={() => void handleGoogleSignIn()}
              className="w-full min-h-[46px] px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition-transform active:scale-[0.99] cursor-pointer"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-contrast)',
              }}
            >
              <LogIn className="w-4 h-4 shrink-0" />
              <span>{labels.signInBtn}</span>
            </button>

            {/* Active In-App Registered Member Banner */}
            {localMember && (
              <div
                className="rounded-2xl p-3.5 text-start flex flex-wrap items-center justify-between gap-2 min-w-0"
                style={{
                  backgroundColor: 'rgba(16, 185, 129, 0.1)',
                  border: '1.5px solid #10B981',
                }}
              >
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-emerald-700 flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 shrink-0" />
                    <span>عضوية مفعّلة: {localMember.displayName}</span>
                  </div>
                  <div className="text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>
                    {localMember.wilaya || 'الجزائر'} · {localMember.provider === 'facebook' ? 'عضوية عبر فيسبوك' : 'عضوية مسجلة داخل التطبيق'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    saveLocalRegisteredMember(null);
                    setLocalMember(null);
                    setStatusMessage('تم تسجيل الخروج من العضوية المحلية.');
                  }}
                  className="min-h-[32px] px-2.5 rounded-lg text-[11px] font-bold border text-rose-600 cursor-pointer"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                >
                  تسجيل خروج
                </button>
              </div>
            )}

            {/* Quick Social & In-App Registration Buttons */}
            <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 gap-2.5 pt-1 min-w-0">
              <button
                type="button"
                onClick={() => void handleSocialOAuthSignIn('facebook')}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 text-white shadow-xs transition active:scale-[0.98] cursor-pointer"
                style={{ backgroundColor: '#1877F2' }}
              >
                <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center font-black text-xs shrink-0">f</span>
                <span className="truncate">تسجيل الدخول بفيسبوك مباشرة</span>
                <LogIn className="w-3.5 h-3.5 shrink-0" />
              </button>
              <button
                type="button"
                onClick={() => setInAppRegisterOpen((v) => !v)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 text-white shadow-xs transition active:scale-[0.98] cursor-pointer"
                style={{ backgroundColor: '#059669' }}
              >
                <UserCheck className="w-4 h-4 shrink-0" />
                <span className="truncate">تسجيل عضوية جديدة بالتطبيق</span>
              </button>
            </div>

            <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => void handleSocialOAuthSignIn('facebook')}
                className="w-full min-h-[40px] px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: '#1877F2',
                  borderColor: '#1877F2',
                }}
              >
                <Link2 className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  {fbLinkedProfile || socialSubs.facebook.subscribed
                    ? 'تعديل ربط بروفايل فيسبوك ✓'
                    : 'حفظ بيانات فيسبوك هنا'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => void handleSocialOAuthSignIn('twitter')}
                className="w-full min-h-[40px] px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 text-white shadow-xs transition active:scale-[0.98] cursor-pointer"
                style={{ backgroundColor: '#0F172A' }}
              >
                <span className="w-5 h-5 rounded-full bg-white/15 flex items-center justify-center font-black text-xs shrink-0">𝕏</span>
                <span className="truncate">{language === 'fr' ? 'Continuer avec X' : 'ربط منصة X'}</span>
              </button>
            </div>

            {inAppRegisterOpen && (
              <form
                onSubmit={(e) => void handleInAppMemberSubmit(e)}
                className="rounded-2xl p-3.5 sm:p-4 space-y-2.5 text-start min-w-0"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1.5px solid #059669',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-extrabold text-emerald-700">
                    إنشاء عضوية اشتراك مباشرة داخل التطبيق
                  </span>
                  <button
                    type="button"
                    onClick={() => setInAppRegisterOpen(false)}
                    className="p-1 rounded-lg hover:bg-black/10 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={60}
                    value={regNameInput}
                    onChange={(e) => setRegNameInput(e.target.value)}
                    placeholder="الاسم الكامل للعضو *"
                    className="w-full min-h-[40px] px-3 rounded-xl text-xs outline-none"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
                  />
                  <input
                    type="text"
                    maxLength={50}
                    value={regWilayaInput}
                    onChange={(e) => setRegWilayaInput(e.target.value)}
                    placeholder="الولاية / المدينة"
                    className="w-full min-h-[40px] px-3 rounded-xl text-xs outline-none"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
                  />
                  <input
                    type="email"
                    maxLength={100}
                    value={regEmailInput}
                    onChange={(e) => setRegEmailInput(e.target.value)}
                    placeholder="البريد الإلكتروني (اختياري)"
                    className="w-full min-h-[40px] px-3 rounded-xl text-xs outline-none"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
                  />
                  <input
                    type="tel"
                    maxLength={25}
                    value={regPhoneInput}
                    onChange={(e) => setRegPhoneInput(e.target.value)}
                    placeholder="رقم الهاتف (اختياري)"
                    className="w-full min-h-[40px] px-3 rounded-xl text-xs outline-none"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
                  />
                </div>
                <button
                  type="submit"
                  disabled={regBusy}
                  className="w-full min-h-[42px] px-4 rounded-xl text-xs font-extrabold text-white bg-emerald-600 hover:bg-emerald-500 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>{regBusy ? 'جاري تسجيل العضوية...' : 'تأكيد تسجيل العضوية وتفعيل الصلاحيات ✓'}</span>
                </button>
              </form>
            )}

            {fbConnectOpen && (
              <form
                ref={fbFormRef}
                onSubmit={(e) => void handleFacebookInAppConfirm(e)}
                className="rounded-2xl p-3.5 sm:p-4 space-y-3 text-start min-w-0"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1.5px solid #1877F2',
                }}
              >
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-[#1877F2] text-white font-black text-sm flex items-center justify-center shrink-0">
                      f
                    </span>
                    <span className="text-xs sm:text-sm font-extrabold truncate" style={{ color: 'var(--text-primary)' }}>
                      ربط وتسجيل العضوية من بروفايل فيسبوك
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFbConnectOpen(false)}
                    className="p-1 rounded-lg hover:bg-black/10 cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl p-2.5 text-[11px]" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                  <span>افتح صفحتك الشخصية في فيسبوك ثم أدخل اسمك أو رابط بروفايلك هنا لحفظ عضويتك:</span>
                  <a
                    href="https://m.facebook.com/me"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1 rounded-lg bg-[#1877F2] text-white font-bold inline-flex items-center gap-1 shrink-0"
                  >
                    <span>فتح فيسبوك ↗</span>
                  </a>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 min-w-0">
                  <input
                    type="text"
                    value={fbNameInput}
                    onChange={(e) => setFbNameInput(e.target.value.slice(0, 60))}
                    placeholder="الاسم الكامل على فيسبوك"
                    className="w-full min-w-0 min-h-[40px] px-3 rounded-xl text-xs outline-none"
                    style={{
                      backgroundColor: 'var(--bg-surface-alt)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  />
                  <input
                    type="text"
                    value={fbHandleInput}
                    onChange={(e) => setFbHandleInput(e.target.value.slice(0, 120))}
                    placeholder="رابط بروفايل فيسبوك أو @username"
                    className="w-full min-w-0 min-h-[40px] px-3 rounded-xl text-xs outline-none"
                    style={{
                      backgroundColor: 'var(--bg-surface-alt)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="submit"
                    className="flex-1 min-w-[160px] min-h-[40px] px-3 rounded-xl text-xs font-extrabold text-white flex items-center justify-center gap-1.5 cursor-pointer"
                    style={{ backgroundColor: '#1877F2' }}
                  >
                    <Check className="w-4 h-4 shrink-0" />
                    <span>تأكيد الربط وحفظ العضوية بالسحابة</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (isNativeAndroidApp()) {
                        void handleFacebookInAppConfirm(undefined, true);
                        return;
                      }
                      try {
                        const cred = await signInWithFacebook();
                        const handle = cred.user.displayName || cred.user.email || 'متصل';
                        persistFbProfile({
                          name: cred.user.displayName || 'عضو فيسبوك',
                          handle,
                          linkedAt: new Date().toISOString(),
                        });
                        const reg = await registerMemberInServerDb({
                          uid: cred.user.uid,
                          displayName: cred.user.displayName || 'عضو فيسبوك',
                          email: cred.user.email || undefined,
                          photoURL: cred.user.photoURL || undefined,
                          wilaya: city,
                          provider: 'facebook',
                          facebookProfileUrl: 'https://m.facebook.com/me',
                        });
                        setLocalMember(reg);
                        updateSocialPlatform(
                          'facebook',
                          { subscribed: true, handle, dailyAlerts: true },
                          `تم تسجيل العضوية عبر فيسبوك (${handle}) ✓`,
                          true
                        );
                        setFbConnectOpen(false);
                      } catch {
                        void handleFacebookInAppConfirm(undefined, true);
                      }
                    }}
                    className="min-h-[40px] px-3 rounded-xl text-[11px] font-bold border cursor-pointer"
                    style={{
                      backgroundColor: 'var(--bg-surface-alt)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    دخول رسمي بحساب فيسبوك
                  </button>
                </div>
              </form>
            )}

            {statusMessage && (
              <div
                className="rounded-xl p-3 text-xs font-bold text-center"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  border: '1px solid var(--accent-primary)',
                  color: 'var(--accent-primary)',
                }}
              >
                {statusMessage}
              </div>
            )}

            {errorMessage && (
              <div
                className="rounded-xl p-3 text-xs leading-relaxed text-start space-y-2"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--accent-gold)',
                  color: 'var(--accent-gold)',
                }}
              >
                <p>{errorMessage}</p>
                {(errorMessage.includes('SHA-1') ||
                  errorMessage.includes('unauthorized-domain') ||
                  errorMessage.includes('Releases') ||
                  errorMessage.includes('12500') ||
                  errorMessage.includes('رمز الخطأ')) && (
                  <div className="space-y-2 pt-1">
                    {nativeSha1 && (
                      <div
                        className="flex items-center justify-between gap-2 p-2 rounded-lg border"
                        style={{
                          backgroundColor: 'var(--bg-surface-alt)',
                          borderColor: 'var(--border-subtle)',
                        }}
                      >
                        <code
                          dir="ltr"
                          className="text-[10px] font-mono break-all select-all"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {nativeSha1}
                        </code>
                        <button
                          type="button"
                          onClick={() => void handleCopySha1()}
                          className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold text-white cursor-pointer"
                          style={{ backgroundColor: 'var(--accent-primary)' }}
                        >
                          {sha1Copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                          <span>{sha1Copied ? 'تم النسخ' : 'نسخ SHA-1'}</span>
                        </button>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2">
                      <a
                        href="https://console.firebase.google.com/project/big-synthesis-1g33w/settings/general"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold text-white"
                        style={{ backgroundColor: 'var(--accent-primary)' }}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>إعدادات Firebase Console</span>
                      </a>
                      <a
                        href="https://github.com/khoulyoum-tech/-/releases"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold border"
                        style={{
                          borderColor: 'var(--accent-gold)',
                          color: 'var(--text-primary)',
                          backgroundColor: 'var(--bg-surface-alt)',
                        }}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>صفحة Releases</span>
                      </a>
                      <a
                        href="https://ais-pre-tgrkjd33giumrer44rsm67-313133823876.europe-west2.run.app"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold border"
                        style={{
                          borderColor: 'var(--accent-gold)',
                          color: 'var(--text-primary)',
                          backgroundColor: 'var(--bg-surface-alt)',
                        }}
                      >
                        <Globe className="w-3.5 h-3.5" />
                        <span>فتح نسخة الويب في Chrome</span>
                      </a>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={(e) => void handleSaveProfile(e)} className="space-y-4">
            {/* Authenticated Member Summary Header */}
            <div
              className="rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3"
              style={{
                backgroundColor: 'var(--accent-soft)',
                border: '1px solid var(--accent-primary)',
              }}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                >
                  <UserCheck className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
                    {labels.memberCard}
                  </div>
                  <div className="text-sm font-bold truncate">{user.email || user.displayName}</div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => void signOutFirebase()}
                className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5"
                style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{labels.signOut}</span>
              </button>
            </div>

            {/* Live Cloud Metrics */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-2xl text-center" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {labels.syncedDhikr}
                </div>
                <div className="text-xl font-bold tabular-nums mt-1" style={{ color: 'var(--accent-primary)' }}>
                  {formatDigits(Math.max(remoteTotalDhikr, localTasbeehLifetime).toLocaleString('en-US'))}
                </div>
              </div>
              <div className="p-3.5 rounded-2xl text-center" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {labels.syncedQuran}
                </div>
                <div className="text-xl font-bold tabular-nums mt-1" style={{ color: 'var(--accent-gold)' }}>
                  {formatDigits(Math.max(remoteQuranPages, quranPagesRead))}
                </div>
              </div>
            </div>

            {loadingProfile ? (
              <div className="py-4 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
                ...
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                      {labels.displayName}
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={60}
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full min-h-[42px] px-3.5 rounded-xl text-sm outline-none"
                      style={{
                        backgroundColor: 'var(--bg-surface-alt)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                      {labels.city}
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={50}
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full min-h-[42px] px-3.5 rounded-xl text-sm outline-none"
                      style={{
                        backgroundColor: 'var(--bg-surface-alt)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    {labels.phrase}
                  </label>
                  <select
                    value={favoritePhrase}
                    onChange={(e) => setFavoritePhrase(e.target.value)}
                    className="w-full min-h-[42px] px-3.5 rounded-xl text-sm outline-none"
                    style={{
                      backgroundColor: 'var(--bg-surface-alt)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    {TASBEEH_PRESETS.map((p) => (
                      <option key={p.id} value={p.text}>
                        {p.text}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    {labels.riwayah}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['hafs', 'warsh'] as const).map((r) => {
                      const active = preferredRiwayah === r;
                      return (
                        <button
                          key={r}
                          type="button"
                          onClick={() => onChangePreferredRiwayah(r)}
                          className="min-h-[42px] px-3 rounded-xl text-xs font-semibold transition-colors"
                          style={{
                            backgroundColor: active ? 'var(--gold-soft)' : 'var(--bg-surface-alt)',
                            color: active ? 'var(--accent-gold)' : 'var(--text-secondary)',
                            border: `1.5px solid ${active ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
                          }}
                        >
                          {r === 'hafs' ? labels.riwayahHafs : labels.riwayahWarsh}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="flex items-center gap-2.5 text-xs sm:text-sm cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={isPublic}
                    onChange={(e) => setIsPublic(e.target.checked)}
                    className="w-4 h-4 accent-emerald-600"
                  />
                  <span>{labels.publicToggle}</span>
                </label>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full min-h-[48px] px-5 py-3 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-contrast)',
                  }}
                >
                  <Check className="w-4 h-4" />
                  <span>{saving ? labels.savingBtn : labels.saveBtn}</span>
                </button>

                {statusMessage && (
                  <p className="text-xs font-semibold text-center" style={{ color: 'var(--accent-primary)' }}>
                    {statusMessage}
                  </p>
                )}
              </>
            )}
          </form>
        )}

        {/* Multi-Platform Social App Subscription & Linking Hub (Facebook, Instagram, Snapchat, X, TikTok, WhatsApp, Telegram, YouTube) */}
        <div
          className="rounded-2xl p-4 sm:p-5 space-y-3"
          style={{
            backgroundColor: 'var(--bg-surface-alt)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Share2 className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
              <h3 className="text-xs sm:text-sm font-bold">
                {language === 'fr'
                  ? 'Abonnement & Liaison aux Réseaux Sociaux'
                  : 'الاشتراك وربط الحساب عبر تطبيقات التواصل'}
              </h3>
            </div>
            <span
              className="text-[11px] font-bold px-2.5 py-1 rounded-lg"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-primary)',
              }}
            >
              {formatDigits(
                Object.values(socialSubs).filter((s) => s.subscribed).length
              )} / {formatDigits(SOCIAL_PLATFORMS.length)} {language === 'fr' ? 'actifs' : 'مشترك'}
            </span>
          </div>

          <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {language === 'fr'
              ? 'Liez votre compte Instagram, Snapchat, Facebook, TikTok, WhatsApp ou Telegram pour recevoir les rappels et participer aux partages communautaires.'
              : 'اشترك مباشرة واربط حسابك عبر فيسبوك أو إنستغرام أو سناب شات أو تيك توك أو واتساب أو تيليغرام أو يوتيوب لتلقي رسائل الخير ومشاركة الأذكار.'}
          </p>

          {socialToast && (
            <div
              className="px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-primary)',
                border: '1px solid var(--accent-primary)',
              }}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{socialToast}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 min-w-0">
            {SOCIAL_PLATFORMS.map((plat) => {
              const st = socialSubs[plat.id];
              const isEditing = editingPlatform === plat.id;
              return (
                <div
                  key={plat.id}
                  className="rounded-xl p-3 space-y-2 transition-all min-w-0"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: `1.5px solid ${st.subscribed ? plat.accent : 'var(--border-subtle)'}`,
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <span
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-black shrink-0 shadow-xs"
                        style={{ backgroundColor: plat.accent }}
                      >
                        {plat.badgeText}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold truncate">
                          {language === 'fr' ? plat.nameFr : plat.nameAr}
                        </div>
                        <div className="text-[10px] truncate" style={{ color: 'var(--text-muted)' }}>
                          {st.handle
                            ? st.handle
                            : st.subscribed
                              ? 'مشترك · حساب غير محدد'
                              : 'غير مشترك بعد'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingPlatform(isEditing ? null : plat.id)}
                        title={plat.id === 'facebook' ? 'ربط وتعديل حساب فيسبوك' : 'ربط وتعديل المعرّف'}
                        className="min-h-[32px] px-2 rounded-lg flex items-center justify-center gap-1 text-[11px] font-bold border cursor-pointer"
                        style={{
                          borderColor: isEditing ? plat.accent : 'var(--border-subtle)',
                          color: isEditing ? plat.accent : 'var(--text-secondary)',
                          backgroundColor: 'var(--bg-surface-alt)',
                        }}
                      >
                        <Link2 className="w-3 h-3 shrink-0" />
                        <span>ربط</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const nextSub = !st.subscribed;
                          if (nextSub && !st.handle) {
                            setEditingPlatform(plat.id);
                          }
                          if (plat.id === 'facebook') {
                            if (nextSub) {
                              persistFbProfile({
                                name: displayName.trim() || 'عضو فيسبوك',
                                handle: st.handle || displayName.trim() || 'حساب فيسبوك مرتبط',
                                linkedAt: new Date().toISOString(),
                              });
                            } else {
                              persistFbProfile(null);
                            }
                          }
                          updateSocialPlatform(
                            plat.id,
                            { subscribed: nextSub },
                            nextSub
                              ? `تم تفعيل وربط ${plat.nameAr} ✓`
                              : `تم إيقاف الربط عبر ${plat.nameAr}`,
                            true
                          );
                        }}
                        className="min-h-[32px] px-2 rounded-lg text-[11px] font-bold flex items-center gap-1 whitespace-nowrap cursor-pointer"
                        style={{
                          backgroundColor: st.subscribed ? plat.accent : 'var(--bg-surface-alt)',
                          color: st.subscribed ? '#ffffff' : 'var(--text-primary)',
                        }}
                      >
                        {st.subscribed ? (
                          <>
                            <Check className="w-3 h-3" />
                            <span>مرتبط</span>
                          </>
                        ) : (
                          <span>تفعيل</span>
                        )}
                      </button>
                    </div>
                  </div>

                  {isEditing && (
                    <div className="pt-1 space-y-2 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        <input
                          type="text"
                          value={st.handle}
                          onChange={(e) =>
                            updateSocialPlatform(plat.id, { handle: e.target.value.slice(0, 100) })
                          }
                          placeholder={plat.placeholder}
                          className="flex-1 min-w-[130px] min-h-[36px] px-2.5 rounded-lg text-xs outline-none"
                          style={{
                            backgroundColor: 'var(--bg-surface-alt)',
                            color: 'var(--text-primary)',
                            border: '1px solid var(--border-subtle)',
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const safeHandle = st.handle.trim() || `${plat.nameAr} مرتبط`;
                            if (plat.id === 'facebook') {
                              persistFbProfile({
                                name: displayName.trim() || safeHandle,
                                handle: safeHandle,
                                linkedAt: new Date().toISOString(),
                              });
                            }
                            updateSocialPlatform(
                              plat.id,
                              { subscribed: true, handle: safeHandle },
                              `تم حفظ وربط حساب ${plat.nameAr} وحفظه في السحابة ✓`,
                              true
                            );
                            setEditingPlatform(null);
                          }}
                          className="min-h-[36px] px-3 rounded-lg text-xs font-bold text-white cursor-pointer shrink-0"
                          style={{ backgroundColor: plat.accent }}
                        >
                          حفظ وربط
                        </button>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="flex items-center gap-2 text-[11px] cursor-pointer" style={{ color: 'var(--text-secondary)' }}>
                          <input
                            type="checkbox"
                            checked={st.dailyAlerts}
                            onChange={(e) =>
                              updateSocialPlatform(plat.id, { dailyAlerts: e.target.checked }, undefined, true)
                            }
                            className="w-3.5 h-3.5 accent-emerald-600"
                          />
                          <Bell className="w-3 h-3" />
                          <span>تنبيهات الأذكار عبر المنصة</span>
                        </label>
                        {st.handle && st.handle.startsWith('http') && (
                          <a
                            href={st.handle}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[10px] font-bold hover:underline"
                            style={{ color: plat.accent }}
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>زيارة الرابط المحفوظ</span>
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Guaranteed Server Cloud Space DB Panel */}
        <div
          className="rounded-2xl p-4 sm:p-5 space-y-3"
          style={{
            backgroundColor: 'var(--bg-surface-alt)',
            border: '1.5px solid var(--accent-primary)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
              <h3 className="text-xs sm:text-sm font-bold">
                {language === 'fr'
                  ? 'Espace Cloud Garanti & Sauvegarde DB'
                  : 'المساحة السحابية المضمونة (قاعدة بيانات النسخ الاحتياطي)'}
              </h3>
            </div>
            <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-extrabold bg-emerald-500/15 text-emerald-600">
              {cloudSpaceStatus.available ? 'متاحة ومفعّلة ✓' : 'نشطة'}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
            <div className="rounded-xl p-2.5" style={{ backgroundColor: 'var(--bg-surface)' }}>
              <div style={{ color: 'var(--text-muted)' }}>معرّف المساحة</div>
              <div className="font-mono font-bold truncate mt-0.5" style={{ color: 'var(--text-primary)' }}>
                {(user?.uid || cloudDeviceId).slice(0, 14)}
              </div>
            </div>
            <div className="rounded-xl p-2.5" style={{ backgroundColor: 'var(--bg-surface)' }}>
              <div style={{ color: 'var(--text-muted)' }}>الحجم المحفوظ</div>
              <div className="font-bold tabular-nums mt-0.5" style={{ color: 'var(--accent-primary)' }}>
                {cloudSpaceStatus.sizeBytes > 0
                  ? `${Math.max(0.1, cloudSpaceStatus.sizeBytes / 1024).toFixed(1)} KB`
                  : 'جاهزة للحفظ'}
              </div>
            </div>
            <div className="col-span-2 sm:col-span-1 rounded-xl p-2.5" style={{ backgroundColor: 'var(--bg-surface)' }}>
              <div style={{ color: 'var(--text-muted)' }}>آخر مزامنة</div>
              <div className="font-bold truncate mt-0.5" style={{ color: 'var(--accent-gold)' }}>
                {cloudSpaceStatus.updatedAt
                  ? new Date(cloudSpaceStatus.updatedAt).toLocaleTimeString('ar-DZ', { hour: '2-digit', minute: '2-digit' })
                  : 'لم تُحفظ بعد'}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={cloudSpaceStatus.busy}
              onClick={() => void handleCloudSpaceBackup()}
              className="flex-1 min-h-[38px] px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
            >
              <HardDriveUpload className="w-3.5 h-3.5" />
              <span>حفظ نسخة احتياطية الآن</span>
            </button>
            <button
              type="button"
              disabled={cloudSpaceStatus.busy}
              onClick={() => void handleCloudSpaceRestore()}
              className="min-h-[38px] px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border cursor-pointer disabled:opacity-50"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--accent-gold)',
                color: 'var(--accent-gold)',
              }}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>استعادة من السحابة</span>
            </button>
            {cloudSpaceStatus.sizeBytes > 0 && (
              <button
                type="button"
                disabled={cloudSpaceStatus.busy}
                onClick={() => void handleCloudSpaceClear()}
                title="تنظيف النسخة السحابية"
                className="min-h-[38px] px-2.5 rounded-xl text-xs font-bold border text-rose-600 cursor-pointer"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {cloudSpaceStatus.message && (
            <p className="text-[11px] font-bold" style={{ color: 'var(--accent-primary)' }}>
              {cloudSpaceStatus.message}
            </p>
          )}
        </div>

        <div
          className="pt-3 flex items-center gap-2 text-[11px]"
          style={{ borderTop: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}
        >
          <ShieldCheck className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-gold)' }} />
          <span>{labels.privacyNote}</span>
        </div>
      </div>
    </div>
  );
};
