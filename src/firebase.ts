import { initializeApp } from 'firebase/app';
import {
  FacebookAuthProvider,
  GoogleAuthProvider,
  TwitterAuthProvider,
  User,
  getAuth,
  getRedirectResult,
  signInWithCredential,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { isNativeAndroidApp, signInWithGoogleNativeBridge } from './utils/nativeAndroidAdhan';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const DEVELOPER_EMAIL = 'khoulyoum@gmail.com';
export const BACKEND_WEB_ORIGIN = 'https://ais-pre-tgrkjd33giumrer44rsm67-313133823876.europe-west2.run.app';

export function resolveAppApiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return isNativeAndroidApp() ? `${BACKEND_WEB_ORIGIN}${normalized}` : normalized;
}

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

const facebookProvider = new FacebookAuthProvider();
facebookProvider.setCustomParameters({ display: 'popup' });

const twitterProvider = new TwitterAuthProvider();

export async function signInWithGoogle() {
  if (isNativeAndroidApp()) {
    const webClientId = firebaseConfig.oAuthClientId || '';
    const nativeAccount = await signInWithGoogleNativeBridge(webClientId);
    const credential = GoogleAuthProvider.credential(nativeAccount.idToken);
    return signInWithCredential(auth, credential);
  }
  return signInWithPopup(auth, googleProvider);
}

export async function signInWithFacebook() {
  return signInWithPopup(auth, facebookProvider);
}

export async function checkRedirectAuthResult() {
  try {
    return await getRedirectResult(auth);
  } catch {
    return null;
  }
}

export async function signInWithTwitter() {
  return signInWithPopup(auth, twitterProvider);
}

export async function signOutFirebase() {
  return signOut(auth);
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Startup connection validation
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

// ---------------------------------------------------------------------------
// Developer / Moderator RBAC, Subscribers, Broadcasts & Live Meeting Helpers
// ---------------------------------------------------------------------------
export type AccessRole =
  | 'subscriber'
  | 'editor'
  | 'moderator'
  | 'super_admin'
  | 'tier2_developer'
  | 'tier1_developer'
  | 'developer';
export type StaffDirectoryRole =
  | 'moderator'
  | 'editor'
  | 'super_admin'
  | 'tier1_developer'
  | 'tier2_developer';
export type SubscriberStatus = 'active' | 'muted' | 'suspended';

export interface DeveloperPermissions {
  canManageTicker: boolean;
  canManageThemes: boolean;
  canManageContent: boolean;
  canManageChannels: boolean;
  canManageEducation: boolean;
  canManageMembers: boolean;
  canManageStaff: boolean;
  canManageOtaUpdates: boolean;
  canBroadcastNotice: boolean;
  canManageSubDevelopers: boolean;
}

export const FOUNDER_ALL_PERMS: DeveloperPermissions = {
  canManageTicker: true,
  canManageThemes: true,
  canManageContent: true,
  canManageChannels: true,
  canManageEducation: true,
  canManageMembers: true,
  canManageStaff: true,
  canManageOtaUpdates: true,
  canBroadcastNotice: true,
  canManageSubDevelopers: true,
};

export const TIER1_DEFAULT_PERMS: DeveloperPermissions = {
  canManageTicker: true,
  canManageThemes: true,
  canManageContent: true,
  canManageChannels: true,
  canManageEducation: true,
  canManageMembers: true,
  canManageStaff: true,
  canManageOtaUpdates: true,
  canBroadcastNotice: true,
  canManageSubDevelopers: false,
};

export const TIER2_DEFAULT_PERMS: DeveloperPermissions = {
  canManageTicker: true,
  canManageThemes: true,
  canManageContent: true,
  canManageChannels: true,
  canManageEducation: true,
  canManageMembers: false,
  canManageStaff: false,
  canManageOtaUpdates: false,
  canBroadcastNotice: true,
  canManageSubDevelopers: false,
};

export function hasDeveloperPortalAccess(role?: AccessRole): boolean {
  return role === 'developer' || role === 'tier1_developer' || role === 'tier2_developer';
}

export function isSubDeveloperRole(role?: AccessRole): boolean {
  return role === 'tier1_developer' || role === 'tier2_developer';
}

export function sanitizeDeveloperPermissions(
  raw?: Partial<DeveloperPermissions> | null,
  role: AccessRole = 'tier2_developer'
): DeveloperPermissions {
  if (role === 'developer') return { ...FOUNDER_ALL_PERMS };
  const base = role === 'tier1_developer' ? TIER1_DEFAULT_PERMS : TIER2_DEFAULT_PERMS;
  return {
    canManageTicker: raw?.canManageTicker ?? base.canManageTicker,
    canManageThemes: raw?.canManageThemes ?? base.canManageThemes,
    canManageContent: raw?.canManageContent ?? base.canManageContent,
    canManageChannels: raw?.canManageChannels ?? base.canManageChannels,
    canManageEducation: raw?.canManageEducation ?? base.canManageEducation,
    canManageMembers: raw?.canManageMembers ?? base.canManageMembers,
    canManageStaff: raw?.canManageStaff ?? base.canManageStaff,
    canManageOtaUpdates: raw?.canManageOtaUpdates ?? base.canManageOtaUpdates,
    canBroadcastNotice: raw?.canBroadcastNotice ?? base.canBroadcastNotice,
    canManageSubDevelopers: false,
  };
}

export interface SubscriberRecord {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  role: AccessRole;
  status: SubscriberStatus;
  totalDhikr: number;
  quranPages: number;
  coins: number;
  cashBalance?: number;
  loginCount: number;
  lastLoginAt?: unknown;
  lastActivityLabel: string;
  joinedAt?: unknown;
  lastSeenAt?: unknown;
}

export type LoginPortalMode = 'subscriber' | 'developer';

export interface LoginLogRecord {
  id: string;
  uid: string;
  email: string;
  displayName: string;
  role: AccessRole;
  portalMode: LoginPortalMode;
  activityLabel: string;
  createdAt?: unknown;
}

export interface FeatureFlagsRecord {
  configKey: 'feature_flags';
  liveRoomsEnabled: boolean;
  competitionsEnabled: boolean;
  jobsEnabled: boolean;
  weatherRadarEnabled: boolean;
  radioTvEnabled: boolean;
  gamesEnabled: boolean;
  kidsEnabled: boolean;
  directChatEnabled: boolean;
  maintenanceBanner: string;
  updatedBy: string;
  updatedAt?: unknown;
}

export const DEFAULT_FEATURE_FLAGS: FeatureFlagsRecord = {
  configKey: 'feature_flags',
  liveRoomsEnabled: true,
  competitionsEnabled: true,
  jobsEnabled: true,
  weatherRadarEnabled: true,
  radioTvEnabled: true,
  gamesEnabled: true,
  kidsEnabled: true,
  directChatEnabled: true,
  maintenanceBanner: '',
  updatedBy: 'المطور',
};

export interface ModeratorEmailRecord {
  email: string;
  role: StaffDirectoryRole;
  note: string;
  permissions?: DeveloperPermissions;
  addedByUid: string;
  createdAt?: unknown;
}

export type BroadcastKind = 'announcement' | 'reminder' | 'live_meeting' | 'friday_hour';

export interface BroadcastRecord {
  id: string;
  title: string;
  message: string;
  kind: BroadcastKind;
  streamUrl: string;
  isActive: boolean;
  authorUid: string;
  authorName: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PlatformConfigRecord {
  configKey: string;
  meetingTitle: string;
  meetingDesc: string;
  isLive: boolean;
  streamUrl: string;
  meetingSchedule: string;
  updatedBy: string;
  updatedAt?: unknown;
}

export interface CommunityMessageRecord {
  id: string;
  authorUid: string;
  authorName: string;
  authorRole: AccessRole;
  text: string;
  isPinned: boolean;
  createdAt?: unknown;
}

export function isDeveloperUser(user: User | null | undefined): boolean {
  return Boolean(
    user &&
      user.emailVerified &&
      user.email &&
      user.email.trim().toLowerCase() === DEVELOPER_EMAIL
  );
}

export async function resolveUserAccessRole(user: User | null): Promise<AccessRole> {
  if (!user || !user.email || !user.emailVerified) return 'subscriber';
  const normalizedEmail = user.email.trim().toLowerCase();
  if (normalizedEmail === DEVELOPER_EMAIL) return 'developer';

  try {
    const modSnap = await getDoc(doc(db, 'moderator_emails', normalizedEmail));
    if (modSnap.exists()) {
      const r = modSnap.data()?.role;
      if (
        r === 'tier1_developer' ||
        r === 'tier2_developer' ||
        r === 'super_admin' ||
        r === 'moderator' ||
        r === 'editor'
      ) {
        return r;
      }
    }
  } catch {
    // Non-moderator reads on another doc or transient offline return fallback
  }
  return 'subscriber';
}

export function subscribeToMyDeveloperPermissions(
  user: User | null,
  role: AccessRole,
  onPerms: (perms: DeveloperPermissions) => void
): () => void {
  if (role === 'developer' && isDeveloperUser(user)) {
    onPerms({ ...FOUNDER_ALL_PERMS });
    return () => undefined;
  }
  if (!user?.email || !user.emailVerified || !isSubDeveloperRole(role)) {
    onPerms({
      canManageTicker: false,
      canManageThemes: false,
      canManageContent: false,
      canManageChannels: false,
      canManageEducation: false,
      canManageMembers: false,
      canManageStaff: false,
      canManageOtaUpdates: false,
      canBroadcastNotice: false,
      canManageSubDevelopers: false,
    });
    return () => undefined;
  }
  const normalized = user.email.trim().toLowerCase();
  return onSnapshot(
    doc(db, 'moderator_emails', normalized),
    (snap) => {
      if (!snap.exists()) {
        onPerms(sanitizeDeveloperPermissions(undefined, role));
        return;
      }
      const data = snap.data();
      onPerms(
        sanitizeDeveloperPermissions(
          data.permissions as Partial<DeveloperPermissions> | undefined,
          role
        )
      );
    },
    () => onPerms(sanitizeDeveloperPermissions(undefined, role))
  );
}

export async function syncSubscriberRecord(
  user: User,
  stats: { totalDhikr?: number; quranPages?: number; activityLabel?: string; isLoginEvent?: boolean } = {}
): Promise<void> {
  if (!user.email || !user.emailVerified) return;
  const subRef = doc(db, 'subscribers', user.uid);
  const safeName = (user.displayName || user.email.split('@')[0] || 'مسلم ذاكر')
    .trim()
    .slice(0, 80);
  const safeEmail = user.email.trim().toLowerCase().slice(0, 120);
  const safePhoto = (user.photoURL || '').trim().slice(0, 500);
  const safeDhikr = Math.min(100000000, Math.max(0, Math.floor(stats.totalDhikr || 0)));
  const safePages = Math.min(100000, Math.max(0, Math.floor(stats.quranPages || 0)));
  const safeLabel = (stats.activityLabel || 'تواجد ونشاط في التطبيق').trim().slice(0, 120);
  const isDev = isDeveloperUser(user);

  try {
    const existingSnap = await getDoc(subRef);
    if (!existingSnap.exists()) {
      await setDoc(subRef, {
        uid: user.uid,
        displayName: safeName,
        email: safeEmail,
        photoURL: safePhoto,
        role: isDev ? 'developer' : 'subscriber',
        status: 'active',
        totalDhikr: safeDhikr,
        quranPages: safePages,
        coins: isDev ? 5000 : 100,
        loginCount: 1,
        lastLoginAt: serverTimestamp(),
        lastActivityLabel: safeLabel,
        joinedAt: serverTimestamp(),
        lastSeenAt: serverTimestamp(),
      });
    } else {
      const prev = existingSnap.data();
      const prevCount = Math.max(1, Number(prev?.loginCount || 1));
      const updateBody: Record<string, unknown> = {
        displayName: safeName,
        photoURL: safePhoto,
        totalDhikr: Math.max(Number(prev?.totalDhikr || 0), safeDhikr),
        quranPages: Math.max(Number(prev?.quranPages || 0), safePages),
        lastActivityLabel: safeLabel,
        lastSeenAt: serverTimestamp(),
      };
      if (typeof prev?.coins !== 'number') {
        updateBody.coins = 100;
      }
      if (stats.isLoginEvent) {
        updateBody.loginCount = Math.min(1000000, prevCount + 1);
        updateBody.lastLoginAt = serverTimestamp();
      } else if (typeof prev?.loginCount !== 'number') {
        updateBody.loginCount = 1;
        updateBody.lastLoginAt = serverTimestamp();
      }
      await updateDoc(subRef, updateBody);
    }
  } catch (err) {
    console.warn('Subscriber sync skipped:', err);
  }
}

export async function recordLoginLog(
  user: User,
  role: AccessRole,
  portalMode: LoginPortalMode,
  activityLabel: string
): Promise<void> {
  if (!user.email || !user.emailVerified) return;
  const id = `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`.replace(/[^a-zA-Z0-9_-]/g, '');
  try {
    await setDoc(doc(db, 'login_logs', id), {
      id,
      uid: user.uid,
      email: user.email.trim().toLowerCase().slice(0, 120),
      displayName: (user.displayName || user.email.split('@')[0] || 'مستخدم').trim().slice(0, 80),
      role,
      portalMode,
      activityLabel: activityLabel.trim().slice(0, 120) || 'تسجيل دخول',
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Login log write skipped:', err);
  }
}

export function subscribeToLoginLogs(
  isDev: boolean,
  uid: string,
  onData: (rows: LoginLogRecord[]) => void
): () => void {
  const colRef = collection(db, 'login_logs');
  const q = isDev
    ? query(colRef, orderBy('createdAt', 'desc'), limit(80))
    : query(colRef, where('uid', '==', sanitizeSafeId(uid, 128)), limit(30));
  return onSnapshot(
    q,
    (snap) => {
      const list: LoginLogRecord[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          uid: String(data.uid || ''),
          email: String(data.email || ''),
          displayName: String(data.displayName || ''),
          role: (data.role as AccessRole) || 'subscriber',
          portalMode: data.portalMode === 'developer' ? 'developer' : 'subscriber',
          activityLabel: String(data.activityLabel || ''),
          createdAt: data.createdAt,
        };
      });
      list.sort((a, b) => {
        const ta = (a.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
        const tb = (b.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
        return tb - ta;
      });
      onData(list);
    },
    (err) => console.warn('Login logs listener warning:', err)
  );
}

export function subscribeToFeatureFlags(
  onData: (flags: FeatureFlagsRecord) => void
): () => void {
  return onSnapshot(
    doc(db, 'platform_config', 'feature_flags'),
    (snap) => {
      if (!snap.exists()) {
        onData(DEFAULT_FEATURE_FLAGS);
        return;
      }
      const d = snap.data();
      onData({
        configKey: 'feature_flags',
        liveRoomsEnabled: d.liveRoomsEnabled !== false,
        competitionsEnabled: d.competitionsEnabled !== false,
        jobsEnabled: d.jobsEnabled !== false,
        weatherRadarEnabled: d.weatherRadarEnabled !== false,
        radioTvEnabled: d.radioTvEnabled !== false,
        gamesEnabled: d.gamesEnabled !== false,
        kidsEnabled: d.kidsEnabled !== false,
        directChatEnabled: d.directChatEnabled !== false,
        maintenanceBanner: String(d.maintenanceBanner || ''),
        updatedBy: String(d.updatedBy || 'المطور'),
        updatedAt: d.updatedAt,
      });
    },
    (err) => console.warn('Feature flags listener warning:', err)
  );
}

export async function saveFeatureFlags(
  developerUser: User,
  flags: Omit<FeatureFlagsRecord, 'configKey' | 'updatedBy' | 'updatedAt'>
): Promise<void> {
  const ref = doc(db, 'platform_config', 'feature_flags');
  const existing = await getDoc(ref);
  const body = {
    configKey: 'feature_flags' as const,
    liveRoomsEnabled: Boolean(flags.liveRoomsEnabled),
    competitionsEnabled: Boolean(flags.competitionsEnabled),
    jobsEnabled: Boolean(flags.jobsEnabled),
    weatherRadarEnabled: Boolean(flags.weatherRadarEnabled),
    radioTvEnabled: Boolean(flags.radioTvEnabled),
    gamesEnabled: Boolean(flags.gamesEnabled),
    kidsEnabled: Boolean(flags.kidsEnabled),
    directChatEnabled: Boolean(flags.directChatEnabled),
    maintenanceBanner: (flags.maintenanceBanner || '').trim().slice(0, 240),
    updatedBy: (developerUser.displayName || developerUser.email || 'المطور').trim().slice(0, 80),
    updatedAt: serverTimestamp(),
  };
  try {
    if (!existing.exists()) {
      await setDoc(ref, body);
    } else {
      await updateDoc(ref, body);
    }
  } catch (err) {
    handleFirestoreError(err, existing.exists() ? OperationType.UPDATE : OperationType.CREATE, 'platform_config/feature_flags');
  }
}

// ---------------------------------------------------------------------------
// Developer OTA App Updates, Dedication Plaque, & Section Toggles
// ---------------------------------------------------------------------------
export interface AppUpdateConfigRecord {
  configKey: 'app_updates';
  version: string;
  headline: string;
  notes: string;
  downloadUrl?: string;
  packageFileName?: string;
  packageSizeLabel?: string;
  forceRefresh: boolean;
  isActive: boolean;
  updatedBy: string;
  updatedAt?: unknown;
}

export const DEFAULT_APP_UPDATE_CONFIG: AppUpdateConfigRecord = {
  configKey: 'app_updates',
  version: '2.6.0',
  headline: 'تحديث جديد: تحسينات الصوت والبث والمكتبة واللغة والتعليم',
  notes: 'تطوير استوديو الصوت والبث الحي، وفهرس الكتب الشامل، وأكاديمية اللغات وبوابة التعليم الجزائري.',
  downloadUrl: '',
  packageFileName: '',
  packageSizeLabel: '',
  forceRefresh: false,
  isActive: false,
  updatedBy: 'المطور',
};

export function subscribeToAppUpdatesConfig(
  onData: (cfg: AppUpdateConfigRecord) => void
): () => void {
  return onSnapshot(
    doc(db, 'platform_config', 'app_updates'),
    (snap) => {
      if (!snap.exists()) {
        onData(DEFAULT_APP_UPDATE_CONFIG);
        return;
      }
      const d = snap.data();
      onData({
        configKey: 'app_updates',
        version: String(d.version || DEFAULT_APP_UPDATE_CONFIG.version),
        headline: String(d.headline || DEFAULT_APP_UPDATE_CONFIG.headline),
        notes: String(d.notes || ''),
        downloadUrl: String(d.downloadUrl || ''),
        packageFileName: String(d.packageFileName || ''),
        packageSizeLabel: String(d.packageSizeLabel || ''),
        forceRefresh: Boolean(d.forceRefresh),
        isActive: Boolean(d.isActive),
        updatedBy: String(d.updatedBy || 'المطور'),
        updatedAt: d.updatedAt,
      });
    },
    (err) => console.warn('App updates listener warning:', err)
  );
}

export async function saveAppUpdatesConfig(
  developerUser: User,
  cfg: Omit<AppUpdateConfigRecord, 'configKey' | 'updatedBy' | 'updatedAt'>
): Promise<void> {
  const ref = doc(db, 'platform_config', 'app_updates');
  const existing = await getDoc(ref);
  const body = {
    configKey: 'app_updates' as const,
    version: (cfg.version || '2.6.0').trim().slice(0, 40) || '2.6.0',
    headline: (cfg.headline || 'تحديث جديد للتطبيق').trim().slice(0, 140) || 'تحديث جديد للتطبيق',
    notes: (cfg.notes || '').trim().slice(0, 600),
    downloadUrl: (cfg.downloadUrl || '').trim().slice(0, 1000),
    packageFileName: (cfg.packageFileName || '').trim().slice(0, 160),
    packageSizeLabel: (cfg.packageSizeLabel || '').trim().slice(0, 60),
    forceRefresh: Boolean(cfg.forceRefresh),
    isActive: Boolean(cfg.isActive),
    updatedBy: (developerUser.displayName || developerUser.email || 'المطور').trim().slice(0, 80),
    updatedAt: serverTimestamp(),
  };
  try {
    if (!existing.exists()) {
      await setDoc(ref, body);
    } else {
      await updateDoc(ref, body);
    }
  } catch (err) {
    handleFirestoreError(err, existing.exists() ? OperationType.UPDATE : OperationType.CREATE, 'platform_config/app_updates');
  }
}

export type DedicationFrameStyle =
  | 'gold_royal'
  | 'emerald_andalusi'
  | 'sapphire_glass'
  | 'classic_minimal'
  | 'ottoman_marble'
  | 'moroccan_zellij'
  | 'kaaba_kiswah'
  | 'crescent_starlight'
  | 'parchment_calligraphy'
  | 'alhambra_palace';

export const ALL_DEDICATION_FRAME_STYLES: DedicationFrameStyle[] = [
  'gold_royal',
  'emerald_andalusi',
  'sapphire_glass',
  'classic_minimal',
  'ottoman_marble',
  'moroccan_zellij',
  'kaaba_kiswah',
  'crescent_starlight',
  'parchment_calligraphy',
  'alhambra_palace',
];

export type DedicationCardWidth = 'compact' | 'standard' | 'wide' | 'full';

export interface DedicationConfigRecord {
  configKey: 'dedication_config';
  badgeText?: string;
  headline: string;
  body: string;
  subline: string;
  fontScale?: 'sm' | 'md' | 'lg' | 'xl';
  fontFamily?: string;
  frameStyle?: DedicationFrameStyle;
  cardWidth?: DedicationCardWidth;
  accentColor?: string;
  updatedBy: string;
  updatedAt?: unknown;
}

export const DEFAULT_DEDICATION_CONFIG: DedicationConfigRecord = {
  configKey: 'dedication_config',
  badgeText: 'إهداء ووقف خيري',
  headline: 'صدقة جارية وإهداء مبارك',
  body: 'اللهم اجعل هذا العمل صدقة جارية عن صاحبه وكل من انتفع به وعن والديه والمشرفين وجميع المسلمين، وعن عبد الله وعبد الكريم وآل بيته الطاهرين، وعلى كل من أحببناه في الله وأحبنا فيه، وعن عائلة معلم بتبسة ذَكرهم وأنثاهم رحم الله أمواتهم وحفظ أحياءهم.',
  subline: 'منصة شاملة لنشر العلم النافع وذكر الله وتيسير الخير للجميع',
  fontScale: 'md',
  fontFamily: 'amiri',
  frameStyle: 'gold_royal',
  cardWidth: 'standard',
  accentColor: '#D97706',
  updatedBy: 'المطور',
};

export function subscribeToDedicationConfig(
  onData: (cfg: DedicationConfigRecord) => void
): () => void {
  return onSnapshot(
    doc(db, 'platform_config', 'dedication_config'),
    (snap) => {
      if (!snap.exists()) {
        onData(DEFAULT_DEDICATION_CONFIG);
        return;
      }
      const d = snap.data();
      const rawScale = String(d.fontScale || 'md');
      const rawFrame = String(d.frameStyle || 'gold_royal');
      const rawWidth = String(d.cardWidth || 'standard');
      const validFrame = ALL_DEDICATION_FRAME_STYLES.includes(rawFrame as DedicationFrameStyle)
        ? (rawFrame as DedicationFrameStyle)
        : 'gold_royal';
      onData({
        configKey: 'dedication_config',
        badgeText: String(d.badgeText ?? DEFAULT_DEDICATION_CONFIG.badgeText),
        headline: String(d.headline || DEFAULT_DEDICATION_CONFIG.headline),
        body: String(d.body || DEFAULT_DEDICATION_CONFIG.body),
        subline: String(d.subline || DEFAULT_DEDICATION_CONFIG.subline),
        fontScale: (rawScale === 'sm' || rawScale === 'md' || rawScale === 'lg' || rawScale === 'xl' ? rawScale : 'md'),
        fontFamily: String(d.fontFamily || 'amiri'),
        frameStyle: validFrame,
        cardWidth: (rawWidth === 'compact' || rawWidth === 'standard' || rawWidth === 'wide' || rawWidth === 'full' ? rawWidth : 'standard'),
        accentColor: String(d.accentColor || '#D97706'),
        updatedBy: String(d.updatedBy || 'المطور'),
        updatedAt: d.updatedAt,
      });
    },
    (err) => console.warn('Dedication config listener warning:', err)
  );
}

export async function saveDedicationConfig(
  developerUser: User,
  cfg: Omit<DedicationConfigRecord, 'configKey' | 'updatedBy' | 'updatedAt'>
): Promise<void> {
  const ref = doc(db, 'platform_config', 'dedication_config');
  const existing = await getDoc(ref);
  const body = {
    configKey: 'dedication_config' as const,
    badgeText: (cfg.badgeText ?? DEFAULT_DEDICATION_CONFIG.badgeText ?? 'إهداء ووقف خيري').trim().slice(0, 80),
    headline: (cfg.headline || DEFAULT_DEDICATION_CONFIG.headline).trim().slice(0, 160),
    body: (cfg.body || DEFAULT_DEDICATION_CONFIG.body).trim().slice(0, 800),
    subline: (cfg.subline || '').trim().slice(0, 300),
    fontScale: cfg.fontScale || 'md',
    fontFamily: (cfg.fontFamily || 'amiri').trim().slice(0, 32),
    frameStyle: cfg.frameStyle || 'gold_royal',
    cardWidth: cfg.cardWidth || 'standard',
    accentColor: (cfg.accentColor || '#D97706').trim().slice(0, 24),
    updatedBy: (developerUser.displayName || developerUser.email || 'المطور').trim().slice(0, 80),
    updatedAt: serverTimestamp(),
  };
  try {
    if (!existing.exists()) {
      await setDoc(ref, body);
    } else {
      await updateDoc(ref, body);
    }
  } catch (err) {
    handleFirestoreError(err, existing.exists() ? OperationType.UPDATE : OperationType.CREATE, 'platform_config/dedication_config');
  }
}

export interface SectionTogglesRecord {
  configKey: 'section_toggles';
  disabledIds: string[];
  hiddenTabIds: string[];
  updatedBy: string;
  updatedAt?: unknown;
}

export const DEFAULT_SECTION_TOGGLES: SectionTogglesRecord = {
  configKey: 'section_toggles',
  disabledIds: [],
  hiddenTabIds: [],
  updatedBy: 'المطور',
};

export function subscribeToSectionToggles(
  onData: (cfg: SectionTogglesRecord) => void
): () => void {
  return onSnapshot(
    doc(db, 'platform_config', 'section_toggles'),
    (snap) => {
      if (!snap.exists()) {
        onData(DEFAULT_SECTION_TOGGLES);
        return;
      }
      const d = snap.data();
      onData({
        configKey: 'section_toggles',
        disabledIds: Array.isArray(d.disabledIds) ? d.disabledIds.map(String).slice(0, 80) : [],
        hiddenTabIds: Array.isArray(d.hiddenTabIds) ? d.hiddenTabIds.map(String).slice(0, 30) : [],
        updatedBy: String(d.updatedBy || 'المطور'),
        updatedAt: d.updatedAt,
      });
    },
    (err) => console.warn('Section toggles listener warning:', err)
  );
}

export async function saveSectionToggles(
  developerUser: User,
  cfg: { disabledIds: string[]; hiddenTabIds: string[] }
): Promise<void> {
  const ref = doc(db, 'platform_config', 'section_toggles');
  const existing = await getDoc(ref);
  const body = {
    configKey: 'section_toggles' as const,
    disabledIds: cfg.disabledIds.map((s) => String(s).slice(0, 64)).slice(0, 80),
    hiddenTabIds: cfg.hiddenTabIds.map((s) => String(s).slice(0, 64)).slice(0, 30),
    updatedBy: (developerUser.displayName || developerUser.email || 'المطور').trim().slice(0, 80),
    updatedAt: serverTimestamp(),
  };
  try {
    if (!existing.exists()) {
      await setDoc(ref, body);
    } else {
      await updateDoc(ref, body);
    }
  } catch (err) {
    handleFirestoreError(err, existing.exists() ? OperationType.UPDATE : OperationType.CREATE, 'platform_config/section_toggles');
  }
}

export function subscribeToBroadcasts(
  onData: (items: BroadcastRecord[]) => void,
  onlyActive = true
): () => void {
  const colRef = collection(db, 'broadcasts');
  const q = onlyActive
    ? query(colRef, where('isActive', '==', true), limit(25))
    : query(colRef, orderBy('createdAt', 'desc'), limit(40));

  return onSnapshot(
    q,
    (snap) => {
      const rows: BroadcastRecord[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          title: String(data.title || ''),
          message: String(data.message || ''),
          kind: (data.kind as BroadcastKind) || 'announcement',
          streamUrl: String(data.streamUrl || ''),
          isActive: Boolean(data.isActive),
          authorUid: String(data.authorUid || ''),
          authorName: String(data.authorName || ''),
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        };
      });
      onData(rows);
    },
    (err) => {
      console.warn('Broadcasts listener error:', err);
    }
  );
}

export async function createBroadcast(
  user: User,
  payload: { title: string; message: string; kind: BroadcastKind; streamUrl?: string }
): Promise<void> {
  const id = `b_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`.replace(/[^a-zA-Z0-9_-]/g, '');
  const ref = doc(db, 'broadcasts', id);
  try {
    await setDoc(ref, {
      id,
      title: payload.title.trim().slice(0, 120),
      message: payload.message.trim().slice(0, 600),
      kind: payload.kind,
      streamUrl: (payload.streamUrl || '').trim().slice(0, 500),
      isActive: true,
      authorUid: user.uid,
      authorName: (user.displayName || user.email || 'المطور').trim().slice(0, 80),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `broadcasts/${id}`);
  }
}

export async function toggleBroadcastActive(item: BroadcastRecord): Promise<void> {
  try {
    await updateDoc(doc(db, 'broadcasts', item.id), {
      isActive: !item.isActive,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `broadcasts/${item.id}`);
  }
}

export async function deleteBroadcast(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'broadcasts', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `broadcasts/${id}`);
  }
}

export function subscribeToPlatformConfig(
  onData: (cfg: PlatformConfigRecord | null) => void
): () => void {
  const ref = doc(db, 'platform_config', 'live_meeting');
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const d = snap.data();
      onData({
        configKey: String(d.configKey || 'live_meeting'),
        meetingTitle: String(d.meetingTitle || ''),
        meetingDesc: String(d.meetingDesc || ''),
        isLive: Boolean(d.isLive),
        streamUrl: String(d.streamUrl || ''),
        meetingSchedule: String(d.meetingSchedule || ''),
        updatedBy: String(d.updatedBy || ''),
        updatedAt: d.updatedAt,
      });
    },
    (err) => {
      console.warn('Platform config listener error:', err);
    }
  );
}

export async function savePlatformConfig(
  user: User,
  cfg: { meetingTitle: string; meetingDesc: string; isLive: boolean; streamUrl: string; meetingSchedule: string }
): Promise<void> {
  const ref = doc(db, 'platform_config', 'live_meeting');
  const existing = await getDoc(ref);
  const body = {
    configKey: 'live_meeting',
    meetingTitle: cfg.meetingTitle.trim().slice(0, 120) || 'مجلس اللقاء مع المطور والمشتركين',
    meetingDesc: cfg.meetingDesc.trim().slice(0, 600),
    isLive: Boolean(cfg.isLive),
    streamUrl: cfg.streamUrl.trim().slice(0, 500),
    meetingSchedule: cfg.meetingSchedule.trim().slice(0, 160),
    updatedBy: (user.displayName || user.email || 'المطور').trim().slice(0, 80),
    updatedAt: serverTimestamp(),
  };
  try {
    if (!existing.exists()) {
      await setDoc(ref, body);
    } else {
      await updateDoc(ref, body);
    }
  } catch (err) {
    handleFirestoreError(err, existing.exists() ? OperationType.UPDATE : OperationType.CREATE, 'platform_config/live_meeting');
  }
}

export function subscribeToCommunityMessages(
  onData: (items: CommunityMessageRecord[]) => void
): () => void {
  const q = query(collection(db, 'community_messages'), orderBy('createdAt', 'desc'), limit(60));
  return onSnapshot(
    q,
    (snap) => {
      const items: CommunityMessageRecord[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          authorUid: String(data.authorUid || ''),
          authorName: String(data.authorName || ''),
          authorRole: (data.authorRole as AccessRole) || 'subscriber',
          text: String(data.text || ''),
          isPinned: Boolean(data.isPinned),
          createdAt: data.createdAt,
        };
      });
      onData(items);
    },
    (err) => {
      console.warn('Community messages error:', err);
    }
  );
}

export async function postCommunityMessage(
  user: User,
  role: AccessRole,
  text: string
): Promise<void> {
  const clean = text.trim().slice(0, 800);
  if (!clean) return;
  const id = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`.replace(/[^a-zA-Z0-9_-]/g, '');
  try {
    await setDoc(doc(db, 'community_messages', id), {
      id,
      authorUid: user.uid,
      authorName: (user.displayName || user.email?.split('@')[0] || 'مشترك').trim().slice(0, 80),
      authorRole: role,
      text: clean,
      isPinned: false,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `community_messages/${id}`);
  }
}

export async function togglePinCommunityMessage(msg: CommunityMessageRecord): Promise<void> {
  try {
    await updateDoc(doc(db, 'community_messages', msg.id), {
      isPinned: !msg.isPinned,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `community_messages/${msg.id}`);
  }
}

export async function deleteCommunityMessage(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'community_messages', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `community_messages/${id}`);
  }
}

export function subscribeToSubscribers(
  onData: (items: SubscriberRecord[]) => void
): () => void {
  const q = query(collection(db, 'subscribers'), orderBy('lastSeenAt', 'desc'), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      const list: SubscriberRecord[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          uid: String(data.uid || d.id),
          displayName: String(data.displayName || ''),
          email: String(data.email || ''),
          photoURL: String(data.photoURL || ''),
          role: (data.role as AccessRole) || 'subscriber',
          status: (data.status as SubscriberStatus) || 'active',
          totalDhikr: Number(data.totalDhikr || 0),
          quranPages: Number(data.quranPages || 0),
          coins: typeof data.coins === 'number' ? data.coins : 100,
          loginCount: typeof data.loginCount === 'number' ? data.loginCount : 1,
          lastLoginAt: data.lastLoginAt,
          lastActivityLabel: String(data.lastActivityLabel || ''),
          joinedAt: data.joinedAt,
          lastSeenAt: data.lastSeenAt,
        };
      });
      onData(list);
    },
    (err) => {
      console.warn('Subscribers listener error:', err);
    }
  );
}

export function subscribeToMySubscriberRecord(
  uid: string,
  onData: (sub: SubscriberRecord | null) => void
): () => void {
  const safeUid = sanitizeSafeId(uid, 128);
  return onSnapshot(
    doc(db, 'subscribers', safeUid),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const data = snap.data();
      onData({
        uid: String(data.uid || snap.id),
        displayName: String(data.displayName || ''),
        email: String(data.email || ''),
        photoURL: String(data.photoURL || ''),
        role: (data.role as AccessRole) || 'subscriber',
        status: (data.status as SubscriberStatus) || 'active',
        totalDhikr: Number(data.totalDhikr || 0),
        quranPages: Number(data.quranPages || 0),
        coins: typeof data.coins === 'number' ? data.coins : 100,
        loginCount: typeof data.loginCount === 'number' ? data.loginCount : 1,
        lastLoginAt: data.lastLoginAt,
        lastActivityLabel: String(data.lastActivityLabel || ''),
        joinedAt: data.joinedAt,
        lastSeenAt: data.lastSeenAt,
      });
    },
    (err) => console.warn('Self subscriber listener warning:', err)
  );
}

export async function updateSubscriberStatusOrRole(
  uid: string,
  updates: {
    status?: SubscriberStatus;
    role?: AccessRole;
    coins?: number;
    cashBalance?: number;
    lastActivityLabel?: string;
  }
): Promise<void> {
  try {
    const cleanUpdates: Record<string, unknown> = {
      ...updates,
      lastSeenAt: serverTimestamp(),
    };
    if (typeof updates.coins === 'number') {
      cleanUpdates.coins = Math.min(10000000, Math.max(0, Math.floor(updates.coins)));
    }
    if (typeof updates.cashBalance === 'number') {
      cleanUpdates.cashBalance = Math.min(100000000, Math.max(0, Math.floor(updates.cashBalance)));
    }
    await updateDoc(doc(db, 'subscribers', uid), cleanUpdates);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `subscribers/${uid}`);
  }
}

export async function syncEarnedCoinsToFirestore(
  user: User,
  deltaCoins: number,
  reason: string
): Promise<number | null> {
  if (!user.emailVerified) return null;
  const safeDelta = Math.min(250, Math.max(1, Math.floor(deltaCoins)));
  try {
    const subRef = doc(db, 'subscribers', user.uid);
    const snap = await getDoc(subRef);
    if (!snap.exists()) return null;
    const prev = Number(snap.data()?.coins ?? 100);
    const next = Math.min(10000000, prev + safeDelta);
    await updateDoc(subRef, {
      coins: next,
      lastActivityLabel: reason.trim().slice(0, 120) || 'تفاعل ومضاعفة العملات',
      lastSeenAt: serverTimestamp(),
    });
    return next;
  } catch {
    return null;
  }
}

export function subscribeToModeratorEmails(
  onData: (items: ModeratorEmailRecord[]) => void
): () => void {
  const q = query(collection(db, 'moderator_emails'), orderBy('createdAt', 'desc'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const list: ModeratorEmailRecord[] = snap.docs.map((d) => {
        const data = d.data();
        const rawRole = String(data.role || 'moderator');
        const role: StaffDirectoryRole =
          rawRole === 'tier1_developer' ||
          rawRole === 'tier2_developer' ||
          rawRole === 'super_admin' ||
          rawRole === 'editor'
            ? rawRole
            : 'moderator';
        return {
          email: String(data.email || d.id),
          role,
          note: String(data.note || ''),
          permissions:
            data.permissions && typeof data.permissions === 'object'
              ? sanitizeDeveloperPermissions(data.permissions as Partial<DeveloperPermissions>, role)
              : undefined,
          addedByUid: String(data.addedByUid || ''),
          createdAt: data.createdAt,
        };
      });
      onData(list);
    },
    (err) => {
      console.warn('Moderator emails listener error:', err);
    }
  );
}

export async function addModeratorEmail(
  developerUser: User,
  email: string,
  role: StaffDirectoryRole,
  note = '',
  permissions?: Partial<DeveloperPermissions>
): Promise<void> {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(normalized)) {
    throw new Error('INVALID_EMAIL');
  }
  const ref = doc(db, 'moderator_emails', normalized);
  const payload: Record<string, unknown> = {
    email: normalized,
    role,
    note: note.trim().slice(0, 160),
    addedByUid: developerUser.uid,
    createdAt: serverTimestamp(),
  };
  if (role === 'tier1_developer' || role === 'tier2_developer') {
    payload.permissions = sanitizeDeveloperPermissions(permissions, role);
  }
  try {
    await setDoc(ref, payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `moderator_emails/${normalized}`);
  }
}

export async function updateModeratorEmailPermissions(
  email: string,
  role: 'tier1_developer' | 'tier2_developer',
  permissions: Partial<DeveloperPermissions>
): Promise<void> {
  const normalized = email.trim().toLowerCase();
  try {
    await updateDoc(doc(db, 'moderator_emails', normalized), {
      role,
      permissions: sanitizeDeveloperPermissions(permissions, role),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `moderator_emails/${normalized}`);
  }
}

export async function removeModeratorEmail(email: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  try {
    await deleteDoc(doc(db, 'moderator_emails', normalized));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `moderator_emails/${normalized}`);
  }
}

export type CompetitionScorePeriod = 'daily' | 'weekly' | 'monthly';

export interface CompetitionScoreRecord {
  id: string;
  userId: string;
  displayName: string;
  seasonKey: string;
  periodType: CompetitionScorePeriod;
  score: number;
  maxScore: number;
  correctCount: number;
  timeSeconds: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export async function submitCompetitionScore(
  user: User,
  payload: {
    seasonKey: string;
    periodType: CompetitionScorePeriod;
    score: number;
    maxScore: number;
    correctCount: number;
    timeSeconds: number;
  }
): Promise<void> {
  if (!user.emailVerified) return;
  const cleanSeason = payload.seasonKey.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) || '2026';
  const id = `${user.uid}_${payload.periodType}_${cleanSeason}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  const safeName = (user.displayName || user.email?.split('@')[0] || 'متسابق').trim().slice(0, 60) || 'متسابق';
  const safeScore = Math.min(10000, Math.max(0, Math.floor(payload.score)));
  const safeMax = Math.min(10000, Math.max(1, Math.floor(payload.maxScore)));
  const safeCorrect = Math.min(200, Math.max(0, Math.floor(payload.correctCount)));
  const safeTime = Math.min(86400, Math.max(0, Math.floor(payload.timeSeconds)));
  const ref = doc(db, 'competition_scores', id);

  try {
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        id,
        userId: user.uid,
        displayName: safeName,
        seasonKey: cleanSeason,
        periodType: payload.periodType,
        score: safeScore,
        maxScore: safeMax,
        correctCount: safeCorrect,
        timeSeconds: safeTime,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const prevScore = Number(existing.data()?.score || 0);
      if (safeScore >= prevScore) {
        await updateDoc(ref, {
          displayName: safeName,
          score: safeScore,
          maxScore: safeMax,
          correctCount: safeCorrect,
          timeSeconds: safeTime,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `competition_scores/${id}`);
  }
}

export function subscribeToCompetitionScores(
  periodType: CompetitionScorePeriod,
  onData: (rows: CompetitionScoreRecord[]) => void
): () => void {
  const q = query(
    collection(db, 'competition_scores'),
    where('periodType', '==', periodType),
    orderBy('score', 'desc'),
    limit(30)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list: CompetitionScoreRecord[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          userId: String(data.userId || ''),
          displayName: String(data.displayName || 'متسابق'),
          seasonKey: String(data.seasonKey || ''),
          periodType: (data.periodType as CompetitionScorePeriod) || periodType,
          score: Number(data.score || 0),
          maxScore: Number(data.maxScore || 100),
          correctCount: Number(data.correctCount || 0),
          timeSeconds: Number(data.timeSeconds || 0),
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        };
      });
      onData(list);
    },
    (err) => {
      console.warn('Competition scores listener error:', err);
    }
  );
}

// ---------------------------------------------------------------------------
// Live Multi-Seat Stage Room & Mic Moderation (/live_seat_rooms/{roomId})
// ---------------------------------------------------------------------------
export type LiveSeatRoomThemeStyle = 'royal_azure' | 'gold_majlis' | 'emerald_dome' | 'night_stars';
export type LiveSeatRoomType = 'general' | 'quran_hifz' | 'vip_elite' | 'developers';
export type RoomGiftKey =
  | 'rose'
  | 'tasbeeh'
  | 'lantern'
  | 'crescent'
  | 'mushaf'
  | 'qalam'
  | 'crown'
  | 'diamond'
  | 'kaaba'
  | 'palace';

export interface LiveSeatRoomRecord {
  roomId: string;
  title: string;
  announcement: string;
  hostUid: string;
  hostName: string;
  seatCount: 4 | 6 | 8 | 12;
  isLive: boolean;
  chatEnabled: boolean;
  requestsEnabled: boolean;
  themeStyle: LiveSeatRoomThemeStyle;
  roomType: LiveSeatRoomType;
  assistantUid: string;
  assistantName: string;
  youtubeVideoId: string;
  callHallEnabled?: boolean;
  callHallMuteAll?: boolean;
  bannedUids: string[];
  updatedAt?: unknown;
}

export interface CallHallMemberRecord {
  uid: string;
  roomId: string;
  displayName: string;
  role: AccessRole;
  isMuted: boolean;
  isSpeaking: boolean;
  handRaised: boolean;
  joinedAt?: unknown;
  updatedAt?: unknown;
}

export interface RoomGiftRecord {
  id: string;
  roomId: string;
  senderUid: string;
  senderName: string;
  recipientName: string;
  giftKey: RoomGiftKey;
  giftLabel: string;
  coinCost: number;
  createdAt?: unknown;
}

export const ROOM_GIFT_CATALOG: {
  key: RoomGiftKey;
  label: string;
  emoji: string;
  cost: number;
  tier: 'standard' | 'royal' | 'legendary';
  gradient: string;
  fxHint: string;
}[] = [
  { key: 'rose', label: 'وردة الإخاء', emoji: '🌹', cost: 2, tier: 'standard', gradient: 'from-rose-500/85 to-pink-600/85', fxHint: 'بتلات ومودة' },
  { key: 'tasbeeh', label: 'سبحة نور', emoji: '📿', cost: 5, tier: 'standard', gradient: 'from-emerald-500/85 to-teal-600/85', fxHint: 'شعاع تسبيح' },
  { key: 'lantern', label: 'فانوس المجلس', emoji: '🏮', cost: 10, tier: 'standard', gradient: 'from-amber-500/85 to-orange-600/85', fxHint: 'نور وضوء ذهبي' },
  { key: 'crescent', label: 'هلال البركة', emoji: '🌙', cost: 15, tier: 'standard', gradient: 'from-indigo-500/85 to-cyan-600/85', fxHint: 'نجوم السحر' },
  { key: 'mushaf', label: 'مصحف مذهب', emoji: '📖', cost: 20, tier: 'royal', gradient: 'from-emerald-600/90 to-amber-500/85', fxHint: 'تاج القرآن ونغم' },
  { key: 'qalam', label: 'قلم الحكمة', emoji: '🖋️', cost: 25, tier: 'royal', gradient: 'from-sky-500/90 to-blue-700/90', fxHint: 'فيض العلم' },
  { key: 'crown', label: 'تاج الوقار', emoji: '👑', cost: 35, tier: 'royal', gradient: 'from-yellow-400/90 to-amber-600/90', fxHint: 'تتويج ملكي' },
  { key: 'diamond', label: 'جوهرة التميز', emoji: '💎', cost: 50, tier: 'legendary', gradient: 'from-cyan-400/90 to-indigo-600/90', fxHint: 'انفجار كرستالي' },
  { key: 'kaaba', label: 'تحية الحرمين', emoji: '🕋', cost: 75, tier: 'legendary', gradient: 'from-amber-500/95 to-stone-900/95', fxHint: 'موكب مهيب وصوت' },
  { key: 'palace', label: 'قصر الأندلس', emoji: '🏰', cost: 120, tier: 'legendary', gradient: 'from-purple-500/95 via-amber-500/90 to-rose-600/95', fxHint: 'أكبر عرض غرافيكي' },
];

export interface LiveSeatSlotRecord {
  seatId: string;
  roomId: string;
  seatIndex: number;
  occupantUid: string;
  occupantName: string;
  occupantRole: 'none' | AccessRole;
  isLocked: boolean;
  isMuted: boolean;
  isSpeaking: boolean;
  updatedAt?: unknown;
}

export interface LiveSeatRequestRecord {
  userId: string;
  roomId: string;
  displayName: string;
  note: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export function subscribeToLiveSeatRoom(
  roomId: string,
  onData: (room: LiveSeatRoomRecord | null) => void
): () => void {
  const safeRoomId = roomId.replace(/[^a-zA-Z0-9_-]/g, '') || 'main';
  return onSnapshot(
    doc(db, 'live_seat_rooms', safeRoomId),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const d = snap.data();
      const rawSeatCount = Number(d.seatCount || 8);
      const seatCount: 4 | 6 | 8 | 12 =
        rawSeatCount === 4 || rawSeatCount === 6 || rawSeatCount === 12 ? rawSeatCount : 8;
      const rawTheme = String(d.themeStyle || 'royal_azure');
      const themeStyle: LiveSeatRoomThemeStyle =
        rawTheme === 'gold_majlis' || rawTheme === 'emerald_dome' || rawTheme === 'night_stars'
          ? rawTheme
          : 'royal_azure';
      const rawType = String(d.roomType || (safeRoomId === 'quran_hifz' ? 'quran_hifz' : safeRoomId === 'vip_elite' ? 'vip_elite' : safeRoomId === 'developers_lounge' ? 'developers' : 'general'));
      const roomType: LiveSeatRoomType =
        rawType === 'quran_hifz' || rawType === 'vip_elite' || rawType === 'developers' ? rawType : 'general';
      onData({
        roomId: String(d.roomId || safeRoomId),
        title: String(d.title || 'مجلس الذكر والحوار المفتوح'),
        announcement: String(d.announcement || ''),
        hostUid: String(d.hostUid || ''),
        hostName: String(d.hostName || 'المشرف العام'),
        seatCount,
        isLive: Boolean(d.isLive),
        chatEnabled: d.chatEnabled !== false,
        requestsEnabled: d.requestsEnabled !== false,
        themeStyle,
        roomType,
        assistantUid: String(d.assistantUid || ''),
        assistantName: String(d.assistantName || ''),
        youtubeVideoId: String(d.youtubeVideoId || ''),
        callHallEnabled: d.callHallEnabled !== false,
        callHallMuteAll: Boolean(d.callHallMuteAll),
        bannedUids: Array.isArray(d.bannedUids) ? d.bannedUids.map(String) : [],
        updatedAt: d.updatedAt,
      });
    },
    (err) => {
      console.warn('LiveSeatRoom listener error:', err);
    }
  );
}

export function subscribeToLiveSeatSlots(
  roomId: string,
  onData: (slots: LiveSeatSlotRecord[]) => void
): () => void {
  const safeRoomId = roomId.replace(/[^a-zA-Z0-9_-]/g, '') || 'main';
  const q = query(
    collection(db, 'live_seat_rooms', safeRoomId, 'seats'),
    orderBy('seatIndex', 'asc'),
    limit(12)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list: LiveSeatSlotRecord[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          seatId: String(data.seatId || d.id),
          roomId: String(data.roomId || safeRoomId),
          seatIndex: Number(data.seatIndex || 0),
          occupantUid: String(data.occupantUid || ''),
          occupantName: String(data.occupantName || ''),
          occupantRole: (data.occupantRole as 'none' | AccessRole) || 'none',
          isLocked: Boolean(data.isLocked),
          isMuted: Boolean(data.isMuted),
          isSpeaking: Boolean(data.isSpeaking),
          updatedAt: data.updatedAt,
        };
      });
      onData(list);
    },
    (err) => {
      console.warn('LiveSeatSlots listener error:', err);
    }
  );
}

export function subscribeToLiveSeatRequests(
  roomId: string,
  onData: (reqs: LiveSeatRequestRecord[]) => void
): () => void {
  const safeRoomId = roomId.replace(/[^a-zA-Z0-9_-]/g, '') || 'main';
  const q = query(
    collection(db, 'live_seat_rooms', safeRoomId, 'requests'),
    orderBy('createdAt', 'asc'),
    limit(60)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list: LiveSeatRequestRecord[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          userId: String(data.userId || d.id),
          roomId: String(data.roomId || safeRoomId),
          displayName: String(data.displayName || 'مشترك'),
          note: String(data.note || ''),
          status:
            data.status === 'approved' || data.status === 'rejected' ? data.status : 'pending',
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        };
      });
      onData(list);
    },
    (err) => {
      console.warn('LiveSeatRequests listener error:', err);
    }
  );
}

export function subscribeToRoomGifts(
  roomId: string,
  onData: (gifts: RoomGiftRecord[]) => void
): () => void {
  const safeRoomId = roomId.replace(/[^a-zA-Z0-9_-]/g, '') || 'main';
  const q = query(
    collection(db, 'live_seat_rooms', safeRoomId, 'gifts'),
    orderBy('createdAt', 'desc'),
    limit(20)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list: RoomGiftRecord[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          roomId: String(data.roomId || safeRoomId),
          senderUid: String(data.senderUid || ''),
          senderName: String(data.senderName || 'مشترك'),
          recipientName: String(data.recipientName || 'المجلس'),
          giftKey: (data.giftKey as RoomGiftKey) || 'rose',
          giftLabel: String(data.giftLabel || 'وردة'),
          coinCost: Number(data.coinCost || 2),
          createdAt: data.createdAt,
        };
      });
      onData(list);
    },
    (err) => console.warn('Room gifts listener error:', err)
  );
}

export async function sendRoomGift(
  roomId: string,
  sender: User,
  recipientName: string,
  gift: { key: RoomGiftKey; label: string; cost: number },
  quantity = 1
): Promise<number> {
  if (!sender.emailVerified) throw new Error('EMAIL_NOT_VERIFIED');
  const safeRoomId = roomId.replace(/[^a-zA-Z0-9_-]/g, '') || 'main';
  const safeQty = Math.min(20, Math.max(1, Math.floor(quantity)));
  const totalCost = Math.min(10000, Math.max(1, gift.cost * safeQty));
  const subRef = doc(db, 'subscribers', sender.uid);
  const subSnap = await getDoc(subRef);
  const currentCoins = subSnap.exists() ? Number(subSnap.data()?.coins ?? 100) : 100;
  if (currentCoins < totalCost) {
    throw new Error('INSUFFICIENT_COINS');
  }
  const nextCoins = currentCoins - totalCost;
  const giftId = `gift_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`.replace(/[^a-zA-Z0-9_-]/g, '');
  const giftRef = doc(db, 'live_seat_rooms', safeRoomId, 'gifts', giftId);
  const labelWithQty = safeQty > 1 ? `${gift.label} ×${safeQty}` : gift.label;
  const batch = writeBatch(db);
  batch.set(giftRef, {
    id: giftId,
    roomId: safeRoomId,
    senderUid: sender.uid,
    senderName: (sender.displayName || sender.email?.split('@')[0] || 'مشترك').trim().slice(0, 80),
    recipientName: recipientName.trim().slice(0, 80) || 'المجلس',
    giftKey: gift.key,
    giftLabel: labelWithQty.trim().slice(0, 60),
    coinCost: totalCost,
    createdAt: serverTimestamp(),
  });
  if (subSnap.exists()) {
    batch.update(subRef, {
      coins: nextCoins,
      lastSeenAt: serverTimestamp(),
    });
  }
  try {
    await batch.commit();
    return nextCoins;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `live_seat_rooms/${safeRoomId}/gifts/${giftId}`);
  }
}

export async function saveLiveSeatRoomConfig(
  roomId: string,
  staffUser: User,
  payload: {
    title: string;
    announcement: string;
    seatCount: 4 | 6 | 8 | 12;
    isLive: boolean;
    chatEnabled: boolean;
    requestsEnabled: boolean;
    themeStyle: LiveSeatRoomThemeStyle;
    roomType?: LiveSeatRoomType;
    assistantUid?: string;
    assistantName?: string;
    youtubeVideoId?: string;
    callHallEnabled?: boolean;
    callHallMuteAll?: boolean;
    bannedUids?: string[];
  }
): Promise<void> {
  const safeRoomId = roomId.replace(/[^a-zA-Z0-9_-]/g, '') || 'main';
  const ref = doc(db, 'live_seat_rooms', safeRoomId);
  const existing = await getDoc(ref);
  const currentBanned: string[] = existing.exists() && Array.isArray(existing.data()?.bannedUids)
    ? existing.data().bannedUids.map(String)
    : [];
  const nextBanned = (payload.bannedUids ?? currentBanned).slice(0, 100);
  const docBody = {
    roomId: safeRoomId,
    title: payload.title.trim().slice(0, 120) || 'مجلس الذكر والحوار المفتوح',
    announcement: payload.announcement.trim().slice(0, 500),
    hostUid: existing.exists() ? String(existing.data()?.hostUid || staffUser.uid) : staffUser.uid,
    hostName: (staffUser.displayName || staffUser.email?.split('@')[0] || 'المشرف العام').trim().slice(0, 80),
    seatCount: payload.seatCount,
    isLive: payload.isLive,
    chatEnabled: payload.chatEnabled,
    requestsEnabled: payload.requestsEnabled,
    themeStyle: payload.themeStyle,
    roomType: payload.roomType ?? (existing.exists() ? String(existing.data()?.roomType || 'general') : 'general'),
    assistantUid: (payload.assistantUid ?? (existing.exists() ? String(existing.data()?.assistantUid || '') : '')).trim().slice(0, 128),
    assistantName: (payload.assistantName ?? (existing.exists() ? String(existing.data()?.assistantName || '') : '')).trim().slice(0, 80),
    youtubeVideoId: (payload.youtubeVideoId ?? (existing.exists() ? String(existing.data()?.youtubeVideoId || '') : '')).trim().slice(0, 32),
    callHallEnabled: payload.callHallEnabled ?? (existing.exists() ? existing.data()?.callHallEnabled !== false : true),
    callHallMuteAll: payload.callHallMuteAll ?? (existing.exists() ? Boolean(existing.data()?.callHallMuteAll) : false),
    bannedUids: nextBanned,
    updatedAt: serverTimestamp(),
  };
  try {
    if (!existing.exists()) {
      await setDoc(ref, docBody);
    } else {
      await updateDoc(ref, docBody);
    }
    for (let idx = 0; idx < payload.seatCount; idx++) {
      const seatId = `seat_${idx + 1}`;
      const seatRef = doc(db, 'live_seat_rooms', safeRoomId, 'seats', seatId);
      const seatSnap = await getDoc(seatRef);
      if (!seatSnap.exists()) {
        await setDoc(seatRef, {
          seatId,
          roomId: safeRoomId,
          seatIndex: idx,
          occupantUid: '',
          occupantName: '',
          occupantRole: 'none',
          isLocked: false,
          isMuted: false,
          isSpeaking: false,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `live_seat_rooms/${safeRoomId}`);
  }
}

export async function initializeLiveSeatSlotsIfEmpty(
  roomId: string,
  count: number
): Promise<void> {
  const safeRoomId = roomId.replace(/[^a-zA-Z0-9_-]/g, '') || 'main';
  for (let idx = 0; idx < count; idx++) {
    const seatId = `seat_${idx + 1}`;
    const seatRef = doc(db, 'live_seat_rooms', safeRoomId, 'seats', seatId);
    try {
      const snap = await getDoc(seatRef);
      if (!snap.exists()) {
        await setDoc(seatRef, {
          seatId,
          roomId: safeRoomId,
          seatIndex: idx,
          occupantUid: '',
          occupantName: '',
          occupantRole: 'none',
          isLocked: false,
          isMuted: false,
          isSpeaking: false,
          updatedAt: serverTimestamp(),
        });
      }
    } catch {
      // Ignore if non-staff lacks room create rights
    }
  }
}

async function vacateOtherSeatsForUid(
  safeRoomId: string,
  targetUid: string,
  keepSeatId: string
): Promise<void> {
  if (!targetUid) return;
  try {
    const seatsCol = collection(db, 'live_seat_rooms', safeRoomId, 'seats');
    const q = query(seatsCol, where('occupantUid', '==', targetUid), limit(12));
    const snap = await getDocs(q);
    for (const d of snap.docs) {
      if (d.id !== keepSeatId) {
        await updateDoc(d.ref, {
          occupantUid: '',
          occupantName: '',
          occupantRole: 'none',
          isMuted: false,
          isSpeaking: false,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (err) {
    console.warn('Vacate duplicate seats skipped:', err);
  }
}

export async function takeOrLeaveSeat(
  roomId: string,
  seatIndex: number,
  user: User,
  role: AccessRole,
  action: 'take' | 'leave' | 'toggle_mute' | 'speaking',
  options?: { isMuted?: boolean; isSpeaking?: boolean }
): Promise<void> {
  const safeRoomId = roomId.replace(/[^a-zA-Z0-9_-]/g, '') || 'main';
  const seatId = `seat_${seatIndex + 1}`;
  const seatRef = doc(db, 'live_seat_rooms', safeRoomId, 'seats', seatId);
  const safeName = (user.displayName || user.email?.split('@')[0] || 'مشترك').trim().slice(0, 80) || 'مشترك';
  try {
    const snap = await getDoc(seatRef);
    if (!snap.exists()) {
      await setDoc(seatRef, {
        seatId,
        roomId: safeRoomId,
        seatIndex,
        occupantUid: '',
        occupantName: '',
        occupantRole: 'none',
        isLocked: false,
        isMuted: false,
        isSpeaking: false,
        updatedAt: serverTimestamp(),
      });
    }
    const existing = (await getDoc(seatRef)).data();
    if (action === 'take') {
      // Enforce strictly 1 active seat per user: vacate any previous seat held by this user first
      await vacateOtherSeatsForUid(safeRoomId, user.uid, seatId);
      await updateDoc(seatRef, {
        occupantUid: user.uid,
        occupantName: safeName,
        occupantRole:
          role === 'developer' ||
          role === 'tier1_developer' ||
          role === 'tier2_developer' ||
          role === 'super_admin' ||
          role === 'moderator' ||
          role === 'editor'
            ? role
            : 'subscriber',
        isMuted: false,
        isSpeaking: false,
        updatedAt: serverTimestamp(),
      });
    } else if (action === 'leave') {
      await updateDoc(seatRef, {
        occupantUid: '',
        occupantName: '',
        occupantRole: 'none',
        isMuted: false,
        isSpeaking: false,
        updatedAt: serverTimestamp(),
      });
    } else if (action === 'toggle_mute') {
      await updateDoc(seatRef, {
        isMuted: !Boolean(existing?.isMuted),
        isSpeaking: false,
        updatedAt: serverTimestamp(),
      });
    } else if (action === 'speaking') {
      await updateDoc(seatRef, {
        isSpeaking: Boolean(options?.isSpeaking),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `live_seat_rooms/${safeRoomId}/seats/${seatId}`);
  }
}

export async function moderateSeatSlot(
  roomId: string,
  seatIndex: number,
  updates: Partial<{
    occupantUid: string;
    occupantName: string;
    occupantRole: 'none' | AccessRole;
    isLocked: boolean;
    isMuted: boolean;
    isSpeaking: boolean;
  }>
): Promise<void> {
  const safeRoomId = roomId.replace(/[^a-zA-Z0-9_-]/g, '') || 'main';
  const seatId = `seat_${seatIndex + 1}`;
  const seatRef = doc(db, 'live_seat_rooms', safeRoomId, 'seats', seatId);
  try {
    if (updates.occupantUid) {
      // Enforce strictly 1 active seat per member when seating via moderator/developer
      await vacateOtherSeatsForUid(safeRoomId, updates.occupantUid, seatId);
    }
    const snap = await getDoc(seatRef);
    if (!snap.exists()) {
      await setDoc(seatRef, {
        seatId,
        roomId: safeRoomId,
        seatIndex,
        occupantUid: updates.occupantUid ?? '',
        occupantName: updates.occupantName ?? '',
        occupantRole: updates.occupantRole ?? 'none',
        isLocked: Boolean(updates.isLocked),
        isMuted: Boolean(updates.isMuted),
        isSpeaking: Boolean(updates.isSpeaking),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(seatRef, {
        ...updates,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `live_seat_rooms/${safeRoomId}/seats/${seatId}`);
  }
}

export async function submitSeatRequest(
  roomId: string,
  user: User,
  note = ''
): Promise<void> {
  const safeRoomId = roomId.replace(/[^a-zA-Z0-9_-]/g, '') || 'main';
  const reqRef = doc(db, 'live_seat_rooms', safeRoomId, 'requests', user.uid);
  const safeName = (user.displayName || user.email?.split('@')[0] || 'مشترك').trim().slice(0, 80) || 'مشترك';
  try {
    const snap = await getDoc(reqRef);
    if (!snap.exists()) {
      await setDoc(reqRef, {
        userId: user.uid,
        roomId: safeRoomId,
        displayName: safeName,
        note: note.trim().slice(0, 160),
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(reqRef, {
        displayName: safeName,
        note: note.trim().slice(0, 160),
        status: 'pending',
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `live_seat_rooms/${safeRoomId}/requests/${user.uid}`);
  }
}

export async function respondSeatRequest(
  roomId: string,
  userId: string,
  status: 'approved' | 'rejected'
): Promise<void> {
  const safeRoomId = roomId.replace(/[^a-zA-Z0-9_-]/g, '') || 'main';
  try {
    await updateDoc(doc(db, 'live_seat_rooms', safeRoomId, 'requests', userId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `live_seat_rooms/${safeRoomId}/requests/${userId}`);
  }
}

export async function deleteSeatRequest(roomId: string, userId: string): Promise<void> {
  const safeRoomId = roomId.replace(/[^a-zA-Z0-9_-]/g, '') || 'main';
  try {
    await deleteDoc(doc(db, 'live_seat_rooms', safeRoomId, 'requests', userId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `live_seat_rooms/${safeRoomId}/requests/${userId}`);
  }
}

// ---------------------------------------------------------------------------
// Jobs & Halal Career Opportunities (/job_postings/{jobId})
// ---------------------------------------------------------------------------
export type JobCategory = 'education' | 'tech' | 'health' | 'admin' | 'engineering' | 'craft' | 'other';
export type JobWorkMode = 'onsite' | 'remote' | 'hybrid' | 'freelance';

export interface JobPostingRecord {
  id: string;
  title: string;
  company: string;
  category: JobCategory;
  workMode: JobWorkMode;
  location: string;
  salaryLabel: string;
  description: string;
  contactInfo: string;
  authorUid: string;
  authorName: string;
  status: 'open' | 'closed';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export function subscribeToJobPostings(
  onData: (rows: JobPostingRecord[]) => void,
  includeClosed = false
): () => void {
  const colRef = collection(db, 'job_postings');
  const q = includeClosed
    ? query(colRef, orderBy('createdAt', 'desc'), limit(60))
    : query(colRef, where('status', '==', 'open'), limit(60));

  return onSnapshot(
    q,
    (snap) => {
      const list: JobPostingRecord[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          title: String(data.title || ''),
          company: String(data.company || ''),
          category: (data.category as JobCategory) || 'other',
          workMode: (data.workMode as JobWorkMode) || 'onsite',
          location: String(data.location || ''),
          salaryLabel: String(data.salaryLabel || ''),
          description: String(data.description || ''),
          contactInfo: String(data.contactInfo || ''),
          authorUid: String(data.authorUid || ''),
          authorName: String(data.authorName || ''),
          status: data.status === 'closed' ? 'closed' : 'open',
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        };
      });
      onData(list);
    },
    (err) => {
      console.warn('Job postings listener error:', err);
    }
  );
}

export async function createJobPosting(
  user: User,
  payload: {
    title: string;
    company: string;
    category: JobCategory;
    workMode: JobWorkMode;
    location: string;
    salaryLabel: string;
    description: string;
    contactInfo: string;
  }
): Promise<void> {
  if (!user.emailVerified) {
    throw new Error('EMAIL_NOT_VERIFIED');
  }
  const id = `job_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`.replace(/[^a-zA-Z0-9_-]/g, '');
  const ref = doc(db, 'job_postings', id);
  try {
    await setDoc(ref, {
      id,
      title: payload.title.trim().slice(0, 120),
      company: payload.company.trim().slice(0, 100),
      category: payload.category,
      workMode: payload.workMode,
      location: payload.location.trim().slice(0, 80),
      salaryLabel: payload.salaryLabel.trim().slice(0, 80),
      description: payload.description.trim().slice(0, 1500),
      contactInfo: payload.contactInfo.trim().slice(0, 160),
      authorUid: user.uid,
      authorName: (user.displayName || user.email?.split('@')[0] || 'معلن').trim().slice(0, 80),
      status: 'open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `job_postings/${id}`);
  }
}

export async function updateJobPostingStatus(
  id: string,
  status: 'open' | 'closed'
): Promise<void> {
  try {
    await updateDoc(doc(db, 'job_postings', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `job_postings/${id}`);
  }
}

export async function deleteJobPosting(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'job_postings', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `job_postings/${id}`);
  }
}

// ---------------------------------------------------------------------------
// Live Participants Presence, Gathering Circles & Direct 1-on-1 Messaging
// ---------------------------------------------------------------------------
export type GatheringCircleId =
  | 'fajr_dhikr'
  | 'khatmah_weekly'
  | 'ilm_study'
  | 'charity_aid';

export interface GatheringCircleMeta {
  id: GatheringCircleId;
  titleAr: string;
  subtitleAr: string;
  scheduleAr: string;
  goalAr: string;
}

export const GATHERING_CIRCLES: GatheringCircleMeta[] = [
  {
    id: 'fajr_dhikr',
    titleAr: 'حلقة أذكار الفجر والصبح',
    subtitleAr: 'مواظبة جماعية على أذكار الصباح والاستغفار بعد الفجر حتى الشروق',
    scheduleAr: 'يومياً · 05:30 – 07:00',
    goalAr: '300 تسبيحة يومياً',
  },
  {
    id: 'khatmah_weekly',
    titleAr: 'حلقة الختمة الأسبوعية والمقرأة',
    subtitleAr: 'تلاوة متتابعة لكتاب الله بروايتي ورش وحفص مع مراجعة الأحزاب',
    scheduleAr: 'الأثنين والخميس · بعد العصر',
    goalAr: 'حزبان في اليوم',
  },
  {
    id: 'ilm_study',
    titleAr: 'مجلس مدارسة العلم والحديث',
    subtitleAr: 'مذاكرة الأربعين النووية وشمائل النبي ﷺ وفوائد السيرة العطرة',
    scheduleAr: 'الثلاثاء والجمعة · 20:00',
    goalAr: 'حديثان وفائدة يومياً',
  },
  {
    id: 'charity_aid',
    titleAr: 'تجمع قوافل الخير والتكافل',
    subtitleAr: 'تنسيق الصدقات الجارية وإعانة المحتاجين وتبادل الكتب النافعة',
    scheduleAr: 'السبت · صباحاً',
    goalAr: 'مبادرة تكافلية أسبوعية',
  },
];

export interface PublicParticipantRecord {
  uid: string;
  displayName: string;
  wilaya: string;
  online: boolean;
  lastSeen?: unknown;
  dhikrScore: number;
  circleId: GatheringCircleId;
}

export interface DirectThreadRecord {
  threadId: string;
  participantIds: [string, string];
  participantNames: [string, string];
  lastMessage: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface DirectMessageRecord {
  msgId: string;
  threadId: string;
  participantIds: [string, string];
  senderUid: string;
  senderName: string;
  text: string;
  createdAt?: unknown;
}

function sanitizeSafeId(raw: string, maxLen = 128): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, maxLen);
}

function sanitizeDisplayNameForPublic(raw: string | null | undefined, email?: string | null): string {
  const base = (raw || email?.split('@')[0] || 'مشارك ذاكر').trim().slice(0, 60);
  return base.length >= 1 ? base : 'مشارك ذاكر';
}

function sanitizeWilaya(raw: string | undefined): string {
  const cleaned = (raw || 'تبسة، الجزائر').trim().slice(0, 50);
  return cleaned.length >= 2 ? cleaned : 'تبسة';
}

export function getDirectThreadId(uidA: string, uidB: string): string {
  const a = sanitizeSafeId(uidA, 128);
  const b = sanitizeSafeId(uidB, 128);
  const sorted = a <= b ? [a, b] : [b, a];
  return `${sorted[0]}__${sorted[1]}`.slice(0, 260);
}

export async function syncPublicParticipantPresence(
  user: User,
  opts: {
    online: boolean;
    wilaya?: string;
    dhikrScore?: number;
    circleId?: GatheringCircleId;
  }
): Promise<void> {
  if (!user.emailVerified) return;
  const uid = sanitizeSafeId(user.uid, 128);
  if (!uid) return;
  const ref = doc(db, 'public_participants', uid);
  const safeName = sanitizeDisplayNameForPublic(user.displayName, user.email);
  const safeWilaya = sanitizeWilaya(opts.wilaya);
  const safeScore = Math.min(100000000, Math.max(0, Math.floor(opts.dhikrScore ?? 0)));
  const safeCircle: GatheringCircleId =
    opts.circleId && GATHERING_CIRCLES.some((c) => c.id === opts.circleId)
      ? opts.circleId
      : 'fajr_dhikr';

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid,
        displayName: safeName,
        wilaya: safeWilaya,
        online: Boolean(opts.online),
        lastSeen: serverTimestamp(),
        dhikrScore: safeScore,
        circleId: safeCircle,
      });
    } else {
      const prev = snap.data();
      const prevCircle = String(prev?.circleId || 'fajr_dhikr') as GatheringCircleId;
      await updateDoc(ref, {
        displayName: safeName,
        wilaya: opts.wilaya ? safeWilaya : sanitizeWilaya(String(prev?.wilaya || safeWilaya)),
        online: Boolean(opts.online),
        lastSeen: serverTimestamp(),
        dhikrScore: Math.max(Number(prev?.dhikrScore || 0), safeScore),
        circleId: opts.circleId
          ? safeCircle
          : GATHERING_CIRCLES.some((c) => c.id === prevCircle)
            ? prevCircle
            : 'fajr_dhikr',
      });
    }
  } catch (err) {
    console.warn('Presence sync warning:', err);
  }
}

export function subscribeToPublicParticipants(
  onData: (rows: PublicParticipantRecord[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const path = 'public_participants';
  const q = query(collection(db, path), orderBy('lastSeen', 'desc'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const list: PublicParticipantRecord[] = snap.docs.map((d) => {
        const data = d.data();
        const rawCircle = String(data.circleId || 'fajr_dhikr') as GatheringCircleId;
        return {
          uid: String(data.uid || d.id),
          displayName: String(data.displayName || 'مشارك ذاكر'),
          wilaya: String(data.wilaya || 'تبسة'),
          online: Boolean(data.online),
          lastSeen: data.lastSeen,
          dhikrScore: Number(data.dhikrScore || 0),
          circleId: GATHERING_CIRCLES.some((c) => c.id === rawCircle)
            ? rawCircle
            : 'fajr_dhikr',
        };
      });
      onData(list);
    },
    (err) => {
      if (onError) {
        onError(err);
      } else {
        console.warn('Public participants listener error:', err);
      }
    }
  );
}

export async function openOrGetDirectThread(
  currentUser: User,
  target: PublicParticipantRecord,
  existingThreads: DirectThreadRecord[] = []
): Promise<DirectThreadRecord> {
  if (!currentUser.emailVerified) {
    throw new Error('EMAIL_NOT_VERIFIED');
  }
  const myUid = sanitizeSafeId(currentUser.uid, 128);
  const targetUid = sanitizeSafeId(target.uid, 128);
  if (!myUid || !targetUid || myUid === targetUid) {
    throw new Error('INVALID_PARTICIPANTS');
  }
  const threadId = getDirectThreadId(myUid, targetUid);
  const alreadyLoaded = existingThreads.find((t) => t.threadId === threadId);
  if (alreadyLoaded) return alreadyLoaded;

  const myFirst = myUid <= targetUid;
  const participantIds: [string, string] = myFirst ? [myUid, targetUid] : [targetUid, myUid];
  const myName = sanitizeDisplayNameForPublic(currentUser.displayName, currentUser.email);
  const targetName = sanitizeDisplayNameForPublic(target.displayName);
  const participantNames: [string, string] = myFirst ? [myName, targetName] : [targetName, myName];

  try {
    // Query user's threads instead of probing direct_threads/{threadId} with getDoc to respect anti-enumeration
    const q = query(
      collection(db, 'direct_threads'),
      where('participantIds', 'array-contains', myUid),
      limit(50)
    );
    const snap = await getDocs(q);
    const matched = snap.docs.find((d) => d.id === threadId);
    if (matched) {
      const data = matched.data();
      return {
        threadId,
        participantIds: [String(data.participantIds?.[0] || participantIds[0]), String(data.participantIds?.[1] || participantIds[1])],
        participantNames: [String(data.participantNames?.[0] || participantNames[0]), String(data.participantNames?.[1] || participantNames[1])],
        lastMessage: String(data.lastMessage || ''),
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      };
    }

    await setDoc(doc(db, 'direct_threads', threadId), {
      threadId,
      participantIds,
      participantNames,
      lastMessage: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      threadId,
      participantIds,
      participantNames,
      lastMessage: '',
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `direct_threads/${threadId}`);
  }
}

export function subscribeToDirectThreads(
  uid: string,
  onData: (threads: DirectThreadRecord[]) => void
): () => void {
  const safeUid = sanitizeSafeId(uid, 128);
  const q = query(
    collection(db, 'direct_threads'),
    where('participantIds', 'array-contains', safeUid),
    limit(50)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list: DirectThreadRecord[] = snap.docs.map((d) => {
        const data = d.data();
        const ids = Array.isArray(data.participantIds) ? data.participantIds.map(String) : ['', ''];
        const names = Array.isArray(data.participantNames)
          ? data.participantNames.map(String)
          : ['مشارك', 'مشارك'];
        return {
          threadId: String(data.threadId || d.id),
          participantIds: [ids[0] || '', ids[1] || ''],
          participantNames: [names[0] || 'مشارك', names[1] || 'مشارك'],
          lastMessage: String(data.lastMessage || ''),
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        };
      });
      list.sort((a, b) => {
        const ta = (a.updatedAt as { seconds?: number } | undefined)?.seconds ?? 0;
        const tb = (b.updatedAt as { seconds?: number } | undefined)?.seconds ?? 0;
        return tb - ta;
      });
      onData(list);
    },
    (err) => {
      console.warn('Direct threads listener error:', err);
    }
  );
}

export function subscribeToDirectMessages(
  threadId: string,
  uid: string,
  onData: (msgs: DirectMessageRecord[]) => void
): () => void {
  const safeThreadId = sanitizeSafeId(threadId, 260);
  const safeUid = sanitizeSafeId(uid, 128);
  const q = query(
    collection(db, 'direct_threads', safeThreadId, 'messages'),
    where('participantIds', 'array-contains', safeUid),
    limit(100)
  );
  return onSnapshot(
    q,
    (snap) => {
      const msgs: DirectMessageRecord[] = snap.docs.map((d) => {
        const data = d.data();
        const ids = Array.isArray(data.participantIds) ? data.participantIds.map(String) : ['', ''];
        return {
          msgId: String(data.msgId || d.id),
          threadId: String(data.threadId || safeThreadId),
          participantIds: [ids[0] || '', ids[1] || ''],
          senderUid: String(data.senderUid || ''),
          senderName: String(data.senderName || 'مشارك'),
          text: String(data.text || ''),
          createdAt: data.createdAt,
        };
      });
      msgs.sort((a, b) => {
        const ta = (a.createdAt as { seconds?: number; nanoseconds?: number } | undefined);
        const tb = (b.createdAt as { seconds?: number; nanoseconds?: number } | undefined);
        const sa = (ta?.seconds ?? Number.MAX_SAFE_INTEGER) * 1e9 + (ta?.nanoseconds ?? 0);
        const sb = (tb?.seconds ?? Number.MAX_SAFE_INTEGER) * 1e9 + (tb?.nanoseconds ?? 0);
        return sa - sb;
      });
      onData(msgs);
    },
    (err) => {
      console.warn('Direct messages listener error:', err);
    }
  );
}

export async function sendDirectMessage(
  currentUser: User,
  thread: DirectThreadRecord,
  text: string
): Promise<void> {
  if (!currentUser.emailVerified) {
    throw new Error('EMAIL_NOT_VERIFIED');
  }
  const clean = text.trim().slice(0, 800);
  if (!clean) return;
  const msgId = `dm_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`.replace(/[^a-zA-Z0-9_-]/g, '');
  const senderName = sanitizeDisplayNameForPublic(currentUser.displayName, currentUser.email);
  const batch = writeBatch(db);
  const msgRef = doc(db, 'direct_threads', thread.threadId, 'messages', msgId);
  const threadRef = doc(db, 'direct_threads', thread.threadId);

  batch.set(msgRef, {
    msgId,
    threadId: thread.threadId,
    participantIds: thread.participantIds,
    senderUid: currentUser.uid,
    senderName,
    text: clean,
    createdAt: serverTimestamp(),
  });
  batch.update(threadRef, {
    lastMessage: clean.slice(0, 300),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `direct_threads/${thread.threadId}/messages/${msgId}`);
  }
}

// ---------------------------------------------------------------------------
// Live Room All-Members Call Hall (/live_seat_rooms/{roomId}/call_members/{uid})
// ---------------------------------------------------------------------------
export function subscribeToCallHallMembers(
  roomId: string,
  onData: (members: CallHallMemberRecord[]) => void
): () => void {
  const safeRoomId = roomId.replace(/[^a-zA-Z0-9_-]/g, '') || 'main';
  const q = query(
    collection(db, 'live_seat_rooms', safeRoomId, 'call_members'),
    orderBy('joinedAt', 'asc'),
    limit(80)
  );
  return onSnapshot(
    q,
    (snap) => {
      const rows: CallHallMemberRecord[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          uid: String(data.uid || d.id),
          roomId: String(data.roomId || safeRoomId),
          displayName: String(data.displayName || 'مشارك'),
          role: (data.role as AccessRole) || 'subscriber',
          isMuted: Boolean(data.isMuted),
          isSpeaking: Boolean(data.isSpeaking),
          handRaised: Boolean(data.handRaised),
          joinedAt: data.joinedAt,
          updatedAt: data.updatedAt,
        };
      });
      onData(rows);
    },
    (err) => console.warn('Call hall members listener error:', err)
  );
}

export async function joinCallHall(
  roomId: string,
  user: User,
  role: AccessRole,
  mutedInitially = false
): Promise<void> {
  if (!user.emailVerified) throw new Error('EMAIL_NOT_VERIFIED');
  const safeRoomId = roomId.replace(/[^a-zA-Z0-9_-]/g, '') || 'main';
  const uid = sanitizeSafeId(user.uid, 128);
  const ref = doc(db, 'live_seat_rooms', safeRoomId, 'call_members', uid);
  const safeName = sanitizeDisplayNameForPublic(user.displayName, user.email).slice(0, 80);
  const safeRole: AccessRole =
    role === 'developer' ||
    role === 'tier1_developer' ||
    role === 'tier2_developer' ||
    role === 'super_admin' ||
    role === 'moderator' ||
    role === 'editor'
      ? role
      : 'subscriber';
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid,
        roomId: safeRoomId,
        displayName: safeName,
        role: safeRole,
        isMuted: mutedInitially,
        isSpeaking: false,
        handRaised: false,
        joinedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        displayName: safeName,
        isMuted: mutedInitially,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `live_seat_rooms/${safeRoomId}/call_members/${uid}`);
  }
}

export async function updateCallHallMemberState(
  roomId: string,
  memberUid: string,
  updates: Partial<{
    isMuted: boolean;
    isSpeaking: boolean;
    handRaised: boolean;
    displayName: string;
  }>
): Promise<void> {
  const safeRoomId = roomId.replace(/[^a-zA-Z0-9_-]/g, '') || 'main';
  const safeUid = sanitizeSafeId(memberUid, 128);
  try {
    await updateDoc(doc(db, 'live_seat_rooms', safeRoomId, 'call_members', safeUid), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `live_seat_rooms/${safeRoomId}/call_members/${safeUid}`);
  }
}

export async function leaveOrKickCallHallMember(roomId: string, memberUid: string): Promise<void> {
  const safeRoomId = roomId.replace(/[^a-zA-Z0-9_-]/g, '') || 'main';
  const safeUid = sanitizeSafeId(memberUid, 128);
  try {
    await deleteDoc(doc(db, 'live_seat_rooms', safeRoomId, 'call_members', safeUid));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `live_seat_rooms/${safeRoomId}/call_members/${safeUid}`);
  }
}

// ---------------------------------------------------------------------------
// Editorial Corner (/editorial_posts/{postId})
// ---------------------------------------------------------------------------
export type EditorialCategory = 'article' | 'poetry' | 'translation' | 'series_note' | 'news_brief';
export type EditorialLanguage = 'ar' | 'fr' | 'en';

export interface EditorialPostRecord {
  id: string;
  category: EditorialCategory;
  title: string;
  summary: string;
  body: string;
  language: EditorialLanguage;
  isPublished: boolean;
  authorUid: string;
  authorName: string;
  authorRole: 'editor' | 'moderator' | 'developer';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export function subscribeToEditorialPosts(
  onData: (rows: EditorialPostRecord[]) => void,
  includeDrafts = false
): () => void {
  const colRef = collection(db, 'editorial_posts');
  const q = includeDrafts
    ? query(colRef, orderBy('createdAt', 'desc'), limit(60))
    : query(colRef, where('isPublished', '==', true), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      const list: EditorialPostRecord[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          category: (data.category as EditorialCategory) || 'article',
          title: String(data.title || ''),
          summary: String(data.summary || ''),
          body: String(data.body || ''),
          language: (data.language as EditorialLanguage) || 'ar',
          isPublished: Boolean(data.isPublished),
          authorUid: String(data.authorUid || ''),
          authorName: String(data.authorName || 'محرر'),
          authorRole:
            data.authorRole === 'developer' || data.authorRole === 'moderator' ? data.authorRole : 'editor',
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        };
      });
      list.sort((a, b) => {
        const ta = (a.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
        const tb = (b.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
        return tb - ta;
      });
      onData(list);
    },
    (err) => console.warn('Editorial posts listener error:', err)
  );
}

export async function createEditorialPost(
  user: User,
  role: AccessRole,
  payload: {
    category: EditorialCategory;
    title: string;
    summary: string;
    body: string;
    language: EditorialLanguage;
    isPublished: boolean;
  }
): Promise<void> {
  const id = `ed_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`.replace(/[^a-zA-Z0-9_-]/g, '');
  const safeRole: 'editor' | 'moderator' | 'developer' =
    role === 'developer' || role === 'tier1_developer' || role === 'tier2_developer'
      ? 'developer'
      : role === 'super_admin' || role === 'moderator'
        ? 'moderator'
        : 'editor';
  try {
    await setDoc(doc(db, 'editorial_posts', id), {
      id,
      category: payload.category,
      title: payload.title.trim().slice(0, 140),
      summary: payload.summary.trim().slice(0, 300),
      body: payload.body.trim().slice(0, 4000),
      language: payload.language,
      isPublished: Boolean(payload.isPublished),
      authorUid: user.uid,
      authorName: (user.displayName || user.email?.split('@')[0] || 'محرر').trim().slice(0, 80),
      authorRole: safeRole,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `editorial_posts/${id}`);
  }
}

export async function toggleEditorialPostPublish(post: EditorialPostRecord): Promise<void> {
  try {
    await updateDoc(doc(db, 'editorial_posts', post.id), {
      isPublished: !post.isPublished,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `editorial_posts/${post.id}`);
  }
}

export async function deleteEditorialPost(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'editorial_posts', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `editorial_posts/${id}`);
  }
}

// ---------------------------------------------------------------------------
// Algerian Education Teachers & Parents Corner (/parent_teacher_posts/{postId})
// ---------------------------------------------------------------------------
export type EduStage = 'primary' | 'middle' | 'high' | 'general';
export type EduAuthorRole = 'parent' | 'teacher' | 'student' | 'staff';

export interface ParentTeacherPostRecord {
  id: string;
  stage: EduStage;
  gradeLabel: string;
  authorRole: EduAuthorRole;
  title: string;
  body: string;
  authorUid: string;
  authorName: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export function subscribeToParentTeacherPosts(
  onData: (rows: ParentTeacherPostRecord[]) => void
): () => void {
  const q = query(collection(db, 'parent_teacher_posts'), orderBy('createdAt', 'desc'), limit(60));
  return onSnapshot(
    q,
    (snap) => {
      const list: ParentTeacherPostRecord[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          stage: (data.stage as EduStage) || 'general',
          gradeLabel: String(data.gradeLabel || 'عام'),
          authorRole: (data.authorRole as EduAuthorRole) || 'parent',
          title: String(data.title || ''),
          body: String(data.body || ''),
          authorUid: String(data.authorUid || ''),
          authorName: String(data.authorName || 'مشارك'),
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        };
      });
      onData(list);
    },
    (err) => console.warn('ParentTeacher posts listener error:', err)
  );
}

export async function createParentTeacherPost(
  user: User,
  payload: {
    stage: EduStage;
    gradeLabel: string;
    authorRole: EduAuthorRole;
    title: string;
    body: string;
  }
): Promise<void> {
  if (!user.emailVerified) throw new Error('EMAIL_NOT_VERIFIED');
  const id = `edu_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`.replace(/[^a-zA-Z0-9_-]/g, '');
  try {
    await setDoc(doc(db, 'parent_teacher_posts', id), {
      id,
      stage: payload.stage,
      gradeLabel: payload.gradeLabel.trim().slice(0, 40) || 'عام',
      authorRole: payload.authorRole,
      title: payload.title.trim().slice(0, 120),
      body: payload.body.trim().slice(0, 1200),
      authorUid: user.uid,
      authorName: (user.displayName || user.email?.split('@')[0] || 'ولي/أستاذ').trim().slice(0, 80),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `parent_teacher_posts/${id}`);
  }
}

export async function deleteParentTeacherPost(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'parent_teacher_posts', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `parent_teacher_posts/${id}`);
  }
}

// ---------------------------------------------------------------------------
// Unified In-App & Facebook Member Account + Authoritative Backend Room DB
// ---------------------------------------------------------------------------
export interface LocalRegisteredMember {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  wilaya?: string;
  provider: 'in_app' | 'facebook' | 'google';
  facebookProfileUrl?: string;
  photoURL?: string;
  role: AccessRole;
  joinedAt: string;
}

const LOCAL_MEMBER_KEY = 'maalem_registered_member_v1';

export function loadLocalRegisteredMember(): LocalRegisteredMember | null {
  try {
    const raw = localStorage.getItem(LOCAL_MEMBER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LocalRegisteredMember>;
    if (!parsed.uid || !parsed.displayName) return null;
    return {
      uid: String(parsed.uid),
      displayName: String(parsed.displayName),
      email: String(parsed.email || `${parsed.uid}@maalem.app`),
      phone: parsed.phone ? String(parsed.phone) : '',
      wilaya: parsed.wilaya ? String(parsed.wilaya) : 'تبسة',
      provider: parsed.provider === 'facebook' || parsed.provider === 'google' ? parsed.provider : 'in_app',
      facebookProfileUrl: parsed.facebookProfileUrl ? String(parsed.facebookProfileUrl) : '',
      photoURL: parsed.photoURL ? String(parsed.photoURL) : '',
      role: (parsed.role as AccessRole) || 'subscriber',
      joinedAt: String(parsed.joinedAt || new Date().toISOString()),
    };
  } catch {
    return null;
  }
}

export function saveLocalRegisteredMember(member: LocalRegisteredMember | null): void {
  try {
    if (member) {
      localStorage.setItem(LOCAL_MEMBER_KEY, JSON.stringify(member));
    } else {
      localStorage.removeItem(LOCAL_MEMBER_KEY);
    }
    window.dispatchEvent(new CustomEvent('maalem-member-changed', { detail: member }));
  } catch {
    // ignore storage errors
  }
}

export async function registerMemberInServerDb(payload: {
  uid?: string;
  displayName: string;
  email?: string;
  phone?: string;
  wilaya?: string;
  provider: 'in_app' | 'facebook' | 'google';
  facebookProfileUrl?: string;
  photoURL?: string;
}): Promise<LocalRegisteredMember> {
  const fallbackUid =
    payload.uid || `${payload.provider}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const fallback: LocalRegisteredMember = {
    uid: fallbackUid,
    displayName: payload.displayName.trim(),
    email: (payload.email || '').trim() || `${fallbackUid}@maalem.app`,
    phone: (payload.phone || '').trim(),
    wilaya: (payload.wilaya || 'تبسة').trim(),
    provider: payload.provider,
    facebookProfileUrl: payload.facebookProfileUrl || '',
    photoURL: payload.photoURL || '',
    role: (payload.email || '').toLowerCase() === DEVELOPER_EMAIL.toLowerCase() ? 'developer' : 'subscriber',
    joinedAt: new Date().toISOString(),
  };

  try {
    const res = await fetch(resolveAppApiUrl('/api/db/members/register'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = (await res.json()) as { member?: LocalRegisteredMember };
      if (data.member?.uid) {
        saveLocalRegisteredMember(data.member);
        return data.member;
      }
    }
  } catch {
    // fall back to local member record
  }
  saveLocalRegisteredMember(fallback);
  return fallback;
}

export interface BackendRoomSeat {
  seatNumber: number;
  status: 'open' | 'occupied' | 'locked';
  occupantUid: string | null;
  occupantName: string | null;
  occupantRole: string | null;
  occupantPhoto: string | null;
  isMuted: boolean;
  isSpeaking: boolean;
  joinedAt?: string;
}

export interface BackendRoomFullState {
  roomId: string;
  config: {
    roomId: string;
    roomTitle: string;
    roomTopic: string;
    roomType: string;
    themeStyle: string;
    isLive: boolean;
    allowMemberJoinRequests: boolean;
    callHallEnabled: boolean;
    callHallTitle: string;
    podcastBroadcastActive: boolean;
    podcastBroadcastTitle: string;
    podcastBroadcastUrl: string;
    updatedBy: string;
  };
  seats: BackendRoomSeat[];
  requests: Array<{
    id: string;
    seatNumber: number;
    requesterUid: string;
    requesterName: string;
    requesterRole: string;
    note: string;
    status: 'pending' | 'approved' | 'rejected';
    createdAt: string;
  }>;
  callHallMembers: CallHallMemberRecord[];
  gifts: Array<{
    id: string;
    giftKey: string;
    giftLabel: string;
    emoji: string;
    senderUid: string;
    senderName: string;
    recipientUid: string;
    recipientName: string;
    seatNumber: number;
    createdAt: string;
  }>;
  chatMessages: Array<{
    id: string;
    senderUid: string;
    senderName: string;
    text: string;
    createdAt: string;
  }>;
  updatedAt: string;
}

export async function fetchBackendRoomState(roomId: string): Promise<BackendRoomFullState | null> {
  try {
    const res = await fetch(resolveAppApiUrl(`/api/db/rooms/${encodeURIComponent(roomId)}/state`));
    if (!res.ok) return null;
    const data = (await res.json()) as { ok?: boolean; state?: BackendRoomFullState };
    return data.state || null;
  } catch {
    return null;
  }
}

export async function postBackendRoomAction(
  roomId: string,
  payload: Record<string, unknown>
): Promise<BackendRoomFullState | null> {
  try {
    const res = await fetch(resolveAppApiUrl(`/api/db/rooms/${encodeURIComponent(roomId)}/action`), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { ok?: boolean; state?: BackendRoomFullState };
    return data.state || null;
  } catch {
    return null;
  }
}

// --- Universal Developer Section Resources (/section_resources/{resourceId}) ---
export type FirestoreSectionResourceType =
  | 'link'
  | 'book'
  | 'lesson'
  | 'story'
  | 'media'
  | 'tool_item'
  | 'announcement';

export interface SectionResourceRecord {
  id: string;
  section: string;
  resourceType: FirestoreSectionResourceType;
  title: string;
  url: string;
  description: string;
  fullContent: string;
  authorOrSource: string;
  tag: string;
  language: 'ar' | 'fr' | 'en';
  sortOrder: number;
  isPublished: boolean;
  authorUid: string;
  authorName: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

const SECTION_RESOURCES_LOCAL_KEY = 'maalem_section_resources_cache_v1';
export const SECTION_RESOURCES_SYNC_EVENT = 'maalem-section-resources-sync';

export function sanitizeSafeHttpUrl(rawUrl: string): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString().slice(0, 1200);
    }
    return '';
  } catch {
    if (/^https?:\/\/\S+/i.test(trimmed)) {
      return trimmed.slice(0, 1200);
    }
    return '';
  }
}

export function loadLocalSectionResources(sectionFilter?: string): SectionResourceRecord[] {
  try {
    const raw = localStorage.getItem(SECTION_RESOURCES_LOCAL_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SectionResourceRecord[];
    if (!Array.isArray(parsed)) return [];
    const cleaned = parsed.filter((r) => r && r.id && r.section && r.title);
    return sectionFilter && sectionFilter !== 'all'
      ? cleaned.filter((r) => r.section === sectionFilter)
      : cleaned;
  } catch {
    return [];
  }
}

function saveLocalSectionResources(items: SectionResourceRecord[]) {
  try {
    localStorage.setItem(SECTION_RESOURCES_LOCAL_KEY, JSON.stringify(items.slice(0, 300)));
  } catch {
    // ignore quota issues
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(SECTION_RESOURCES_SYNC_EVENT));
  }
}

export function subscribeToSectionResources(
  sectionId: string | 'all',
  includeDrafts: boolean,
  onData: (items: SectionResourceRecord[]) => void
): () => void {
  const emitLocal = () => {
    const localItems = loadLocalSectionResources(sectionId).filter(
      (r) => includeDrafts || r.isPublished
    );
    localItems.sort((a, b) => (a.sortOrder ?? 100) - (b.sortOrder ?? 100));
    onData(localItems);
  };

  emitLocal();

  const onSync = () => emitLocal();
  if (typeof window !== 'undefined') {
    window.addEventListener(SECTION_RESOURCES_SYNC_EVENT, onSync);
  }

  let unsubFirestore = () => {};
  try {
    const colRef = collection(db, 'section_resources');
    const q = includeDrafts
      ? sectionId !== 'all'
        ? query(colRef, where('section', '==', sectionId), limit(150))
        : query(colRef, limit(250))
      : sectionId !== 'all'
        ? query(colRef, where('section', '==', sectionId), where('isPublished', '==', true), limit(150))
        : query(colRef, where('isPublished', '==', true), limit(250));

    unsubFirestore = onSnapshot(
      q,
      (snap) => {
        const docs = snap.docs.map((d) => d.data() as SectionResourceRecord);
        const existingLocal = loadLocalSectionResources();
        if (sectionId === 'all') {
          const mergedIds = new Set(docs.map((d) => d.id));
          const merged = [
            ...docs,
            ...existingLocal.filter((l) => !mergedIds.has(l.id) && l.id.startsWith('local-')),
          ];
          if (includeDrafts) {
            saveLocalSectionResources(merged);
          }
          merged.sort((a, b) => (a.sortOrder ?? 100) - (b.sortOrder ?? 100));
          onData(includeDrafts ? merged : merged.filter((r) => r.isPublished));
        } else {
          const docsIds = new Set(docs.map((d) => d.id));
          const filteredLocalOnly = existingLocal.filter(
            (l) => l.section === sectionId && !docsIds.has(l.id) && l.id.startsWith('local-')
          );
          const mergedForSection = [...docs, ...filteredLocalOnly].filter(
            (r) => includeDrafts || r.isPublished
          );
          mergedForSection.sort((a, b) => (a.sortOrder ?? 100) - (b.sortOrder ?? 100));
          onData(mergedForSection);
        }
      },
      () => {
        emitLocal();
      }
    );
  } catch {
    // stay on local mirror
  }

  return () => {
    unsubFirestore();
    if (typeof window !== 'undefined') {
      window.removeEventListener(SECTION_RESOURCES_SYNC_EVENT, onSync);
    }
  };
}

export async function upsertSectionResource(
  user: User | null,
  payload: {
    id?: string;
    section: string;
    resourceType: FirestoreSectionResourceType;
    title: string;
    url?: string;
    description?: string;
    fullContent?: string;
    authorOrSource?: string;
    tag?: string;
    language?: 'ar' | 'fr' | 'en';
    sortOrder?: number;
    isPublished?: boolean;
  }
): Promise<{ ok: boolean; id: string; storedInCloud: boolean }> {
  const safeId = (payload.id || `sr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`)
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 120);
  const safeSection = payload.section.trim().toLowerCase().replace(/[^a-z0-9_]/g, '_').slice(0, 48);
  const safeUrl = sanitizeSafeHttpUrl(payload.url || '');
  const cleanTitle = payload.title.trim().slice(0, 160);
  const cleanDesc = (payload.description || '').trim().slice(0, 600);
  const cleanFullContent = (payload.fullContent || '').trim().slice(0, 12000);
  const cleanSource = (payload.authorOrSource || '').trim().slice(0, 100);
  const cleanTag = (payload.tag || '').trim().slice(0, 50);
  const lang = payload.language || 'ar';
  const sortOrder = Math.max(0, Math.min(10000, Math.round(payload.sortOrder ?? 10)));
  const isPublished = payload.isPublished !== false;

  const localList = loadLocalSectionResources();
  const idx = localList.findIndex((i) => i.id === safeId);
  const localRecord: SectionResourceRecord = {
    id: safeId,
    section: safeSection,
    resourceType: payload.resourceType,
    title: cleanTitle,
    url: safeUrl,
    description: cleanDesc,
    fullContent: cleanFullContent,
    authorOrSource: cleanSource,
    tag: cleanTag,
    language: lang,
    sortOrder,
    isPublished,
    authorUid: user?.uid || 'local-dev',
    authorName: (user?.displayName || 'المطور العام').slice(0, 80),
  };
  if (idx >= 0) {
    localList[idx] = localRecord;
  } else {
    localList.unshift(localRecord);
  }
  saveLocalSectionResources(localList);

  if (user && user.uid) {
    try {
      const ref = doc(db, 'section_resources', safeId);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        await updateDoc(ref, {
          section: safeSection,
          resourceType: payload.resourceType,
          title: cleanTitle,
          url: safeUrl,
          description: cleanDesc,
          fullContent: cleanFullContent,
          authorOrSource: cleanSource,
          tag: cleanTag,
          language: lang,
          sortOrder,
          isPublished,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, {
          id: safeId,
          section: safeSection,
          resourceType: payload.resourceType,
          title: cleanTitle,
          url: safeUrl,
          description: cleanDesc,
          fullContent: cleanFullContent,
          authorOrSource: cleanSource,
          tag: cleanTag,
          language: lang,
          sortOrder,
          isPublished,
          authorUid: user.uid,
          authorName: (user.displayName || 'المطور العام').slice(0, 80),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      return { ok: true, id: safeId, storedInCloud: true };
    } catch {
      // Fallback safely persisted locally
      return { ok: true, id: safeId, storedInCloud: false };
    }
  }

  return { ok: true, id: safeId, storedInCloud: false };
}

export async function deleteSectionResource(id: string): Promise<void> {
  const remaining = loadLocalSectionResources().filter((item) => item.id !== id);
  saveLocalSectionResources(remaining);
  try {
    await deleteDoc(doc(db, 'section_resources', id));
  } catch {
    // ignore if offline or already deleted
  }
}






