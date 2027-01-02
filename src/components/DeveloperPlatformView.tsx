import React, { useEffect, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Activity,
  BookOpen,
  Check,
  CheckCircle2,
  Coins,
  Copy,
  Database,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  Heart,
  History,
  Layers,
  Link2,
  LogOut,
  Megaphone,
  MessageSquare,
  Mic,
  Palette,
  Pin,
  Plus,
  Radio,
  RefreshCw,
  Rocket,
  Search,
  Send,
  Server,
  Shield,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Square,
  Trash2,
  Upload,
  UserCheck,
  UserPlus,
  Users,
  Volume2,
} from 'lucide-react';
import {
  DeveloperVoiceBroadcastDeck,
  PermissionsManagerCard,
} from './DeveloperVoiceBroadcastDeck';
import {
  ArabicFontFamily,
  DEFAULT_REMINDER_SETTINGS,
  DEFAULT_TICKER_SETTINGS,
  Language,
  ReminderSettings,
  TickerSettings,
} from '../types';
import { ARABIC_FONT_OPTIONS, getArabicFontCss } from '../data/arabicFonts';
import {
  ONLINE_CONTENT_SYNC_EVENT,
  OnlineContentLink,
  OnlineLinkCategory,
  addOnlineLink,
  loadOnlineContentStore,
} from '../utils/onlineContentManager';
import {
  APP_SECTIONS_REGISTRY,
  RESOURCE_TYPE_LABELS,
  SectionResourceType,
  getSectionMeta,
} from '../utils/sectionCatalog';
import {
  AccessRole,
  AppUpdateConfigRecord,
  BACKEND_WEB_ORIGIN,
  BroadcastKind,
  BroadcastRecord,
  CommunityMessageRecord,
  DEFAULT_APP_UPDATE_CONFIG,
  DEFAULT_DEDICATION_CONFIG,
  DEFAULT_FEATURE_FLAGS,
  DEVELOPER_EMAIL,
  DedicationCardWidth,
  DedicationConfigRecord,
  DedicationFrameStyle,
  DeveloperPermissions,
  FOUNDER_ALL_PERMS,
  FeatureFlagsRecord,
  LoginLogRecord,
  ModeratorEmailRecord,
  PlatformConfigRecord,
  SectionResourceRecord,
  StaffDirectoryRole,
  SubscriberRecord,
  TIER1_DEFAULT_PERMS,
  TIER2_DEFAULT_PERMS,
  addModeratorEmail,
  createBroadcast,
  deleteBroadcast,
  deleteCommunityMessage,
  deleteSectionResource,
  hasDeveloperPortalAccess,
  postCommunityMessage,
  removeModeratorEmail,
  sanitizeDeveloperPermissions,
  saveAppUpdatesConfig,
  saveDedicationConfig,
  saveFeatureFlags,
  saveLiveSeatRoomConfig,
  savePlatformConfig,
  saveSectionToggles,
  signOutFirebase,
  subscribeToAppUpdatesConfig,
  subscribeToBroadcasts,
  subscribeToCommunityMessages,
  subscribeToDedicationConfig,
  subscribeToFeatureFlags,
  subscribeToLoginLogs,
  subscribeToModeratorEmails,
  subscribeToMyDeveloperPermissions,
  subscribeToPlatformConfig,
  subscribeToSectionResources,
  subscribeToSectionToggles,
  subscribeToSubscribers,
  toggleBroadcastActive,
  togglePinCommunityMessage,
  updateModeratorEmailPermissions,
  updateSubscriberStatusOrRole,
  upsertSectionResource,
} from '../firebase';

const DEVELOPER_SECTION_CONTROLS: { id: string; labelAr: string; labelEn: string }[] = [
  { id: 'live_room', labelAr: 'غرفة البث والمقاعد (بيغو)', labelEn: 'Live Audio Room' },
  { id: 'audio_studio', labelAr: 'استوديو التسجيل الصوتي', labelEn: 'Audio Studio' },
  { id: 'podcast_studio', labelAr: 'استوديو البودكاست والمنشدين', labelEn: 'Podcast Studio' },
  { id: 'anasheed', labelAr: 'الأناشيد الإسلامية', labelEn: 'Islamic Anasheed' },
  { id: 'arabic_poetry', labelAr: 'الموسوعة الشعرية والأدباء العرب', labelEn: 'Arabic Poetry & Writers' },
  { id: 'radio_live', labelAr: 'الإذاعات العالمية حسب الدول', labelEn: 'Global Radio' },
  { id: 'tv_live', labelAr: 'القنوات التلفزية العالمية', labelEn: 'Global TV' },
  { id: 'news', labelAr: 'الأخبار والجرائد', labelEn: 'News & Press' },
  { id: 'religious_series', labelAr: 'المسلسلات الدينية والتاريخية', labelEn: 'Religious Series' },
  { id: 'documentaries', labelAr: 'الأفلام الوثائقية والمنوعات', labelEn: 'Documentary Films' },
  { id: 'language_academy', labelAr: 'أكاديمية اللغات (دولينغو)', labelEn: 'Language Academy' },
  { id: 'algeria_education', labelAr: 'بوابة التعليم الجزائري', labelEn: 'Algerian Education' },
  { id: 'office_suite', labelAr: 'مكتب وورد وإكسل', labelEn: 'Word & Excel Office' },
  { id: 'games', labelAr: 'الألعاب الفكرية', labelEn: 'Games Arcade' },
  { id: 'competitions', labelAr: 'المسابقات الدينية', labelEn: 'Competitions' },
  { id: 'weather_radar', labelAr: 'رادار الطقس الحي', labelEn: 'Weather Radar' },
  { id: 'sky_map', labelAr: 'خريطة السماء والنجوم', labelEn: 'Sky Map' },
  { id: 'jobs', labelAr: 'بوابة التوظيف', labelEn: 'Jobs Portal' },
  { id: 'editor_corner', labelAr: 'ركن المحرر', labelEn: 'Editor Corner' },
  { id: 'public_services', labelAr: 'تطبيقات خدمة الناس والمجتمع', labelEn: 'Public Services Hub' },
  { id: 'file_converters', labelAr: 'محول الوثائق والصور والصوتيات', labelEn: 'Universal File Converters' },
  { id: 'khatma_planner', labelAr: 'مخطط ختمة القرآن والورد الأسبوعي', labelEn: 'Quran Khatma Planner' },
  { id: 'fiqh_encyclopedia', labelAr: 'موسوعة الفقه الميسر والعبادات', labelEn: 'Simplified Fiqh Encyclopedia' },
  { id: 'first_aid_guide', labelAr: 'دليل الإسعافات الأولية والطوارئ', labelEn: 'First Aid & Emergency Guide' },
  { id: 'ramadan', labelAr: 'ركن الشهر الفضيل رمضان والتهجد والتراويح', labelEn: 'Ramadan Corner' },
  { id: 'algeria_salary', labelAr: 'حاسبة الأجور لكل الأسلاك (الجزائر)', labelEn: 'Algerian Salary Calculator' },
];

interface DeveloperPlatformViewProps {
  language: Language;
  user: User | null;
  accessRole: AccessRole;
  onOpenAuth: () => void;
  onOpenLiveRoom?: () => void;
}

export const DeveloperPlatformView: React.FC<DeveloperPlatformViewProps> = ({
  language,
  user,
  accessRole,
  onOpenAuth,
  onOpenLiveRoom,
}) => {
  const isFounder = accessRole === 'developer';
  const hasPortalAccess = hasDeveloperPortalAccess(accessRole);
  const [devPerms, setDevPerms] = useState<DeveloperPermissions>(() =>
    isFounder ? { ...FOUNDER_ALL_PERMS } : sanitizeDeveloperPermissions(undefined, accessRole)
  );
  const isDeveloper = isFounder;
  const isSuperAdmin =
    isFounder || (hasPortalAccess && (devPerms.canManageMembers || devPerms.canManageStaff));
  const isStaff = hasPortalAccess;
  const [pkgCopied, setPkgCopied] = useState(false);

  const handleCopyPackageId = async () => {
    try {
      await navigator.clipboard.writeText('com.maalem.adhkar');
      setPkgCopied(true);
      window.setTimeout(() => setPkgCopied(false), 2500);
    } catch {
      // clipboard blocked in older webview
      setPkgCopied(true);
      window.setTimeout(() => setPkgCopied(false), 2500);
    }
  };

  const [platformCfg, setPlatformCfg] = useState<PlatformConfigRecord | null>(null);
  const [messages, setMessages] = useState<CommunityMessageRecord[]>([]);
  const [broadcasts, setBroadcasts] = useState<BroadcastRecord[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberRecord[]>([]);
  const [moderators, setModerators] = useState<ModeratorEmailRecord[]>([]);
  const [loginLogs, setLoginLogs] = useState<LoginLogRecord[]>([]);
  const [flagsDraft, setFlagsDraft] = useState<Omit<FeatureFlagsRecord, 'configKey' | 'updatedBy' | 'updatedAt'>>({
    liveRoomsEnabled: DEFAULT_FEATURE_FLAGS.liveRoomsEnabled,
    competitionsEnabled: DEFAULT_FEATURE_FLAGS.competitionsEnabled,
    jobsEnabled: DEFAULT_FEATURE_FLAGS.jobsEnabled,
    weatherRadarEnabled: DEFAULT_FEATURE_FLAGS.weatherRadarEnabled,
    radioTvEnabled: DEFAULT_FEATURE_FLAGS.radioTvEnabled,
    gamesEnabled: DEFAULT_FEATURE_FLAGS.gamesEnabled,
    kidsEnabled: DEFAULT_FEATURE_FLAGS.kidsEnabled,
    directChatEnabled: DEFAULT_FEATURE_FLAGS.directChatEnabled,
    maintenanceBanner: '',
  });
  const [savingFlags, setSavingFlags] = useState(false);

  // Server Monitoring Health State
  const [serverChecks, setServerChecks] = useState<{
    apiStatus: 'online' | 'degraded' | 'checking';
    latencyMs: number | null;
    firestoreConnected: boolean;
    audioEngineReady: boolean;
    swActive: boolean;
    checkedAt: string;
  }>({
    apiStatus: 'checking',
    latencyMs: null,
    firestoreConnected: false,
    audioEngineReady: false,
    swActive: false,
    checkedAt: '—',
  });

  // OTA App Updates State
  const [appUpdateDraft, setAppUpdateDraft] = useState<Omit<AppUpdateConfigRecord, 'configKey' | 'updatedBy' | 'updatedAt'>>({
    version: DEFAULT_APP_UPDATE_CONFIG.version,
    headline: DEFAULT_APP_UPDATE_CONFIG.headline,
    notes: DEFAULT_APP_UPDATE_CONFIG.notes,
    downloadUrl: DEFAULT_APP_UPDATE_CONFIG.downloadUrl || '',
    packageFileName: DEFAULT_APP_UPDATE_CONFIG.packageFileName || '',
    packageSizeLabel: DEFAULT_APP_UPDATE_CONFIG.packageSizeLabel || '',
    forceRefresh: false,
    isActive: false,
  });
  const [savingUpdate, setSavingUpdate] = useState(false);
  const [uploadingPackage, setUploadingPackage] = useState(false);
  const [serverUpdateHistory, setServerUpdateHistory] = useState<
    Array<{ version: string; headline: string; updatedAt?: string; packageFileName?: string; downloadUrl?: string; releaseId?: string; packageSizeLabel?: string }>
  >([]);

  // Dedication Plaque Live Editor
  const [dedicationDraft, setDedicationDraft] = useState<Omit<DedicationConfigRecord, 'configKey' | 'updatedBy' | 'updatedAt'>>({
    badgeText: DEFAULT_DEDICATION_CONFIG.badgeText || 'إهداء ووقف خيري',
    headline: DEFAULT_DEDICATION_CONFIG.headline,
    body: DEFAULT_DEDICATION_CONFIG.body,
    subline: DEFAULT_DEDICATION_CONFIG.subline,
    fontScale: DEFAULT_DEDICATION_CONFIG.fontScale || 'md',
    fontFamily: DEFAULT_DEDICATION_CONFIG.fontFamily || 'amiri',
    frameStyle: DEFAULT_DEDICATION_CONFIG.frameStyle || 'gold_royal',
    cardWidth: DEFAULT_DEDICATION_CONFIG.cardWidth || 'standard',
    accentColor: DEFAULT_DEDICATION_CONFIG.accentColor || '#D97706',
  });
  const [savingDedication, setSavingDedication] = useState(false);

  // Section Toggles State
  const [disabledSectionIds, setDisabledSectionIds] = useState<string[]>([]);
  const [hiddenTabIds, setHiddenTabIds] = useState<string[]>([]);
  const [savingSections, setSavingSections] = useState(false);

  // Message composer
  const [newMsgText, setNewMsgText] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);

  // Live meeting editor
  const [meetingTitle, setMeetingTitle] = useState('لقاء المطور الأسبوعي مع المشتركين');
  const [meetingDesc, setMeetingDesc] = useState('فضاء مفتوح للاستماع لمقترحاتكم حول المصحف والمكتبة والتذكير الإيماني.');
  const [meetingSchedule, setMeetingSchedule] = useState('كل خميس بعد صلاة العشاء بتوقيت مكة');
  const [streamUrl, setStreamUrl] = useState('');
  const [isLive, setIsLive] = useState(false);
  const [savingCfg, setSavingCfg] = useState(false);

  // Broadcast composer
  const [bTitle, setBTitle] = useState('');
  const [bMessage, setBMessage] = useState('');
  const [bKind, setBKind] = useState<BroadcastKind>('announcement');
  const [bUrl, setBUrl] = useState('');
  const [savingBroadcast, setSavingBroadcast] = useState(false);

  // Staff & Sub-Developer appointment (Founder only)
  const [modEmail, setModEmail] = useState('');
  const [modRole, setModRole] = useState<StaffDirectoryRole>('tier2_developer');
  const [modNote, setModNote] = useState('');
  const [modPerms, setModPerms] = useState<DeveloperPermissions>({ ...TIER2_DEFAULT_PERMS });
  const [editingPermEmail, setEditingPermEmail] = useState<string | null>(null);
  const [editingPermsDraft, setEditingPermsDraft] = useState<DeveloperPermissions>({ ...TIER2_DEFAULT_PERMS });
  const [savingMod, setSavingMod] = useState(false);

  // Developer Live Server Database Control Center
  const [dbCollections, setDbCollections] = useState<
    Array<{ key: string; labelAr: string; kind: 'array' | 'object'; count: number }>
  >([]);
  const [selectedDbKey, setSelectedDbKey] = useState<string>('custom-services');
  const [dbPayload, setDbPayload] = useState<unknown>([]);
  const [dbLoading, setDbLoading] = useState(false);
  const [dbSearch, setDbSearch] = useState('');
  const [svcTitle, setSvcTitle] = useState('');
  const [svcCategory, setSvcCategory] = useState<'health' | 'civic' | 'family' | 'agriculture' | 'education'>('health');
  const [svcDesc, setSvcDesc] = useState('');
  const [svcContact, setSvcContact] = useState('');
  const [svcWilaya, setSvcWilaya] = useState('جميع الولايات');
  const [rawJsonDraft, setRawJsonDraft] = useState('');
  const [showRawJson, setShowRawJson] = useState(false);

  // Direct Talk to All Subscribers (text + voice broadcast + live invitation)
  const [talkText, setTalkText] = useState('');
  const [talkPinWall, setTalkPinWall] = useState(true);
  const [talkSending, setTalkSending] = useState(false);
  const [isRecordingVoiceMsg, setIsRecordingVoiceMsg] = useState(false);
  const [voiceMsgDataUrl, setVoiceMsgDataUrl] = useState<string | null>(() => {
    try {
      return localStorage.getItem('maalem_dev_voice_message_v1');
    } catch {
      return null;
    }
  });
  const voiceRecorderRef = useRef<MediaRecorder | null>(null);
  const voiceChunksRef = useRef<BlobPart[]>([]);
  const voiceStreamRef = useRef<MediaStream | null>(null);

  // Direct URL Content Publisher (Series, Documentaries, Podcasts, TV/Radio, Books, News) — legacy ref
  const [urlCat] = useState<OnlineLinkCategory>('religious_series_links');
  const [customLinksList, setCustomLinksList] = useState<Partial<Record<OnlineLinkCategory, OnlineContentLink[]>>>(
    () => loadOnlineContentStore().links || {}
  );

  // Universal Per-Section Developer Resource Studio (All 45 App Sections: links, full books, lessons, stories, media, tools)
  const [sectionResources, setSectionResources] = useState<SectionResourceRecord[]>([]);
  const [secEditingId, setSecEditingId] = useState<string | null>(null);
  const [secTargetSection, setSecTargetSection] = useState<string>('algeria_education');
  const [secFilterSection, setSecFilterSection] = useState<string>('all');
  const [secSearchQuery, setSecSearchQuery] = useState('');
  const [secResourceType, setSecResourceType] = useState<SectionResourceType>('lesson');
  const [secTitle, setSecTitle] = useState('');
  const [secUrl, setSecUrl] = useState('');
  const [secAuthorOrSource, setSecAuthorOrSource] = useState('');
  const [secTag, setSecTag] = useState('');
  const [secDesc, setSecDesc] = useState('');
  const [secFullContent, setSecFullContent] = useState('');
  const [secLang, setSecLang] = useState<'ar' | 'fr' | 'en'>('ar');
  const [secSortOrder, setSecSortOrder] = useState<number>(10);
  const [secIsPublished, setSecIsPublished] = useState(true);
  const [secBroadcastAlso, setSecBroadcastAlso] = useState(false);
  const [secSaving, setSecSaving] = useState(false);
  const [secPreviewItem, setSecPreviewItem] = useState<SectionResourceRecord | null>(null);

  // Global UI, Popups, Top Alerts & Ticker Master Control
  const [uiReminderCtrl, setUiReminderCtrl] = useState<ReminderSettings>(() => {
    try {
      const raw = localStorage.getItem('maalem_reminder_settings');
      return raw ? { ...DEFAULT_REMINDER_SETTINGS, ...(JSON.parse(raw) as Partial<ReminderSettings>) } : DEFAULT_REMINDER_SETTINGS;
    } catch {
      return DEFAULT_REMINDER_SETTINGS;
    }
  });
  const [uiTickerCtrl, setUiTickerCtrl] = useState<TickerSettings>(() => {
    try {
      const raw = localStorage.getItem('maalem_ticker_settings_v1');
      return raw ? { ...DEFAULT_TICKER_SETTINGS, ...(JSON.parse(raw) as Partial<TickerSettings>) } : DEFAULT_TICKER_SETTINGS;
    } catch {
      return DEFAULT_TICKER_SETTINGS;
    }
  });

  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const runServerHealthProbe = async (hasFirestoreData = true) => {
    setServerChecks((prev) => ({ ...prev, apiStatus: 'checking' }));
    const t0 = performance.now();
    let apiOk = false;
    let latency: number | null = null;
    try {
      const res = await fetch('/api/health');
      latency = Math.round(performance.now() - t0);
      apiOk = res.ok;
    } catch {
      latency = Math.round(performance.now() - t0);
      apiOk = false;
    }
    const audioReady =
      typeof window !== 'undefined' &&
      Boolean(window.AudioContext || (window as unknown as { webkitAudioContext?: unknown }).webkitAudioContext);
    const swReady =
      typeof navigator !== 'undefined' &&
      'serviceWorker' in navigator &&
      Boolean(navigator.serviceWorker.controller);

    setServerChecks({
      apiStatus: apiOk ? 'online' : 'degraded',
      latencyMs: latency,
      firestoreConnected: hasFirestoreData,
      audioEngineReady: audioReady,
      swActive: swReady,
      checkedAt: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    });
  };

  useEffect(() => {
    const unsubCfg = subscribeToPlatformConfig((cfg) => {
      setPlatformCfg(cfg);
      if (cfg) {
        setMeetingTitle(cfg.meetingTitle || 'لقاء المطور مع المشتركين');
        setMeetingDesc(cfg.meetingDesc || '');
        setMeetingSchedule(cfg.meetingSchedule || '');
        setStreamUrl(cfg.streamUrl || '');
        setIsLive(Boolean(cfg.isLive));
      }
    });
    const unsubMsg = subscribeToCommunityMessages(setMessages);
    const unsubBroadcasts = subscribeToBroadcasts(setBroadcasts, !isStaff);
    const unsubSectionRes = subscribeToSectionResources('all', isStaff, setSectionResources);
    const syncLinks = () => setCustomLinksList(loadOnlineContentStore().links || {});
    window.addEventListener(ONLINE_CONTENT_SYNC_EVENT, syncLinks);
    return () => {
      unsubCfg();
      unsubMsg();
      unsubBroadcasts();
      unsubSectionRes();
      window.removeEventListener(ONLINE_CONTENT_SYNC_EVENT, syncLinks);
      voiceStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [isStaff]);

  // Strictly gate `subscribers`, `moderator_emails`, `login_logs`, and `feature_flags` admin listeners to verified super-admin `khoulyoum@gmail.com`
  useEffect(() => {
    const unsubFlags = subscribeToFeatureFlags((f) => {
      setFlagsDraft({
        liveRoomsEnabled: f.liveRoomsEnabled,
        competitionsEnabled: f.competitionsEnabled,
        jobsEnabled: f.jobsEnabled,
        weatherRadarEnabled: f.weatherRadarEnabled,
        radioTvEnabled: f.radioTvEnabled,
        gamesEnabled: f.gamesEnabled,
        kidsEnabled: f.kidsEnabled,
        directChatEnabled: f.directChatEnabled,
        maintenanceBanner: f.maintenanceBanner || '',
      });
    });

    const unsubUpdates = subscribeToAppUpdatesConfig((upd) => {
      setAppUpdateDraft({
        version: upd.version,
        headline: upd.headline,
        notes: upd.notes,
        downloadUrl: upd.downloadUrl || '',
        packageFileName: upd.packageFileName || '',
        packageSizeLabel: upd.packageSizeLabel || '',
        forceRefresh: upd.forceRefresh,
        isActive: upd.isActive,
      });
    });

    const unsubDedication = subscribeToDedicationConfig((ded) => {
      setDedicationDraft({
        badgeText: ded.badgeText ?? DEFAULT_DEDICATION_CONFIG.badgeText ?? 'إهداء ووقف خيري',
        headline: ded.headline,
        body: ded.body,
        subline: ded.subline,
        fontScale: ded.fontScale || 'md',
        fontFamily: ded.fontFamily || 'amiri',
        frameStyle: ded.frameStyle || 'gold_royal',
        cardWidth: ded.cardWidth || 'standard',
        accentColor: ded.accentColor || '#D97706',
      });
    });

    const unsubSections = subscribeToSectionToggles((sec) => {
      setDisabledSectionIds(sec.disabledIds || []);
      setHiddenTabIds(sec.hiddenTabIds || []);
    });

    void runServerHealthProbe(true);

    // Fetch persistent server OTA release history so updates are visible even for guests/unsubscribed users
    fetch('/api/app-update/latest')
      .then((r) => (r.ok ? r.json() : null))
      .then((payload) => {
        if (payload?.history && Array.isArray(payload.history)) {
          setServerUpdateHistory(payload.history);
        }
      })
      .catch(() => undefined);

    const unsubMyPerms = subscribeToMyDeveloperPermissions(user, accessRole, setDevPerms);

    if (!isSuperAdmin || !user) {
      setSubscribers([]);
      setModerators([]);
      setLoginLogs([]);
      return () => {
        unsubMyPerms();
        unsubFlags();
        unsubUpdates();
        unsubDedication();
        unsubSections();
      };
    }
    const unsubSubs = subscribeToSubscribers(setSubscribers);
    const unsubMods = isDeveloper ? subscribeToModeratorEmails(setModerators) : () => undefined;
    const unsubLogs = isDeveloper ? subscribeToLoginLogs(true, user.uid, setLoginLogs) : () => undefined;
    return () => {
      unsubMyPerms();
      unsubFlags();
      unsubUpdates();
      unsubDedication();
      unsubSections();
      unsubSubs();
      unsubMods();
      unsubLogs();
    };
  }, [accessRole, isDeveloper, isSuperAdmin, user]);

  const showToast = (msg: string) => {
    setFeedbackMsg(msg);
    window.setTimeout(() => setFeedbackMsg(null), 3200);
  };

  const handlePostMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newMsgText.trim()) return;
    setSendingMsg(true);
    try {
      await postCommunityMessage(user, accessRole, newMsgText);
      setNewMsgText('');
    } catch {
      showToast(language === 'ar' ? 'تعذر إرسال الرسالة، تأكد من صلاحية حسابك.' : 'Could not send message.');
    } finally {
      setSendingMsg(false);
    }
  };

  const handleSaveMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isStaff) return;
    setSavingCfg(true);
    try {
      await savePlatformConfig(user, {
        meetingTitle,
        meetingDesc,
        isLive,
        streamUrl,
        meetingSchedule,
      });
      showToast(language === 'ar' ? 'تم حفظ وتحديث إعدادات فضاء اللقاء المباشر.' : 'Live space updated.');
    } catch {
      showToast(language === 'ar' ? 'تعذر حفظ إعدادات اللقاء.' : 'Update failed.');
    } finally {
      setSavingCfg(false);
    }
  };

  const handleCreateBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isStaff || !bMessage.trim()) return;
    setSavingBroadcast(true);
    try {
      await createBroadcast(user, {
        title: bTitle || (language === 'ar' ? 'تنبيه من الإدارة' : 'Notice'),
        message: bMessage,
        kind: bKind,
        streamUrl: bUrl,
      });
      setBTitle('');
      setBMessage('');
      setBUrl('');
      showToast(language === 'ar' ? 'تم بث الرسالة في الشريط المتحرك الرئيسي.' : 'Ticker broadcast published.');
    } catch {
      showToast(language === 'ar' ? 'تعذر نشر الإعلان.' : 'Broadcast failed.');
    } finally {
      setSavingBroadcast(false);
    }
  };

  const handleAddModerator = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isFounder || !modEmail.trim()) return;
    setSavingMod(true);
    try {
      const customPerms =
        modRole === 'tier1_developer' || modRole === 'tier2_developer' ? modPerms : undefined;
      await addModeratorEmail(user, modEmail, modRole, modNote, customPerms);
      setModEmail('');
      setModNote('');
      showToast(language === 'ar' ? 'تم اعتماد الصلاحية بنجاح ✓' : 'Role granted ✓');
    } catch (err) {
      const msg = err instanceof Error && err.message === 'INVALID_EMAIL'
        ? language === 'ar'
          ? 'يرجى إدخال بريد إلكتروني صحيح.'
          : 'Invalid email address.'
        : language === 'ar'
        ? 'تعذر اعتماد الحساب.'
        : 'Failed to grant role.';
      showToast(msg);
    } finally {
      setSavingMod(false);
    }
  };

  const handleSaveFeatureFlags = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isDeveloper) return;
    setSavingFlags(true);
    try {
      await saveFeatureFlags(user, flagsDraft);
      showToast(language === 'ar' ? 'تم حفظ وتعميم إعدادات المزايا وشريط التنبيه على جميع المستخدمين.' : 'Feature flags saved.');
    } catch {
      showToast(language === 'ar' ? 'تعذر حفظ إعدادات المزايا.' : 'Could not save feature flags.');
    } finally {
      setSavingFlags(false);
    }
  };

  const handleUploadAppPackage = async (file: File | null) => {
    if (!file || !user || !(isFounder || devPerms.canManageOtaUpdates)) return;
    if (file.size > 150 * 1024 * 1024) {
      showToast(language === 'ar' ? 'حجم الحزمة يتجاوز الحد الأقصى (150 MB).' : 'Package exceeds 150 MB limit.');
      return;
    }
    setUploadingPackage(true);
    try {
      const qs = new URLSearchParams({
        name: file.name,
        version: appUpdateDraft.version || '2.7.0',
        headline: appUpdateDraft.headline || `تحديث جديد (${file.name})`,
      });
      const res = await fetch(`/api/app-update/package?${qs.toString()}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/octet-stream' },
        body: file,
      });
      const data = (await res.json()) as {
        ok?: boolean;
        fileName?: string;
        sizeLabel?: string;
        downloadUrl?: string;
        releaseId?: string;
        history?: Array<{ version: string; headline: string; updatedAt?: string; packageFileName?: string; downloadUrl?: string; releaseId?: string; packageSizeLabel?: string }>;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.downloadUrl) {
        throw new Error(data.error || 'Upload failed');
      }
      const nextUpdatePayload = {
        ...appUpdateDraft,
        downloadUrl: data.downloadUrl || '',
        packageFileName: data.fileName || file.name,
        packageSizeLabel: data.sizeLabel || '',
        isActive: true,
      };
      setAppUpdateDraft(nextUpdatePayload);
      if (Array.isArray(data.history)) {
        setServerUpdateHistory(data.history);
      }
      // Immediately publish to both Server OTA DB & Firestore so all members & old versions receive it at once
      await Promise.all([
        saveAppUpdatesConfig(user, nextUpdatePayload).catch(() => undefined),
        fetch('/api/app-update/latest', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...nextUpdatePayload,
            releaseId: data.releaseId,
            updatedBy: user.displayName || user.email || 'المطور',
          }),
        })
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => {
            if (Array.isArray(d?.history)) {
              setServerUpdateHistory(d.history);
            }
          })
          .catch(() => undefined),
      ]);
      showToast(
        language === 'ar'
          ? `تم رفع وتفعيل حزمة التحديث (${data.fileName || file.name} · ${data.sizeLabel || ''}) في قسم التحديثات لجميع الأعضاء فوراً ✓`
          : `Package uploaded & published (${data.fileName || file.name}) ✓`
      );
    } catch {
      showToast(language === 'ar' ? 'تعذر رفع ملف الحزمة، يمكنك وضع رابط مباشر بدلاً منه.' : 'Package upload failed.');
    } finally {
      setUploadingPackage(false);
    }
  };

  const handleSaveAppUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !(isFounder || devPerms.canManageOtaUpdates)) return;
    setSavingUpdate(true);
    try {
      await Promise.all([
        saveAppUpdatesConfig(user, appUpdateDraft),
        fetch('/api/app-update/latest', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...appUpdateDraft,
            updatedBy: user.displayName || user.email || 'المطور',
          }),
        })
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => {
            if (Array.isArray(d?.history)) {
              setServerUpdateHistory(d.history);
            } else if (d?.latest && appUpdateDraft.isActive) {
              setServerUpdateHistory((prev) => [d.latest, ...prev.filter((x) => x.version !== d.latest.version)].slice(0, 15));
            }
          })
          .catch(() => undefined),
      ]);
      showToast(
        appUpdateDraft.isActive
          ? language === 'ar'
            ? 'تم نشر إشعار التحديث وحزمة التنزيل على جميع الأجهزة (المشتركين والزوار) ✓'
            : 'OTA App update published ✓'
          : language === 'ar'
            ? 'تم حفظ مسودة التحديث (الشريط مخفي حالياً).'
            : 'Update draft saved.'
      );
    } catch {
      showToast(language === 'ar' ? 'تعذر حفظ التحديث.' : 'Update publish failed.');
    } finally {
      setSavingUpdate(false);
    }
  };

  const handleSaveDedication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isDeveloper) return;
    setSavingDedication(true);
    try {
      await saveDedicationConfig(user, dedicationDraft);
      showToast(language === 'ar' ? 'تم تحديث تصميم ونص لوحة الصدقة الجارية فوراً ✓' : 'Dedication plaque updated ✓');
    } catch {
      showToast(language === 'ar' ? 'تعذر تحديث نص الصدقة الجارية.' : 'Dedication save failed.');
    } finally {
      setSavingDedication(false);
    }
  };

  const handleToggleSectionControl = async (sectionId: string) => {
    if (!user || !isSuperAdmin) return;
    const nextDisabled = disabledSectionIds.includes(sectionId)
      ? disabledSectionIds.filter((id) => id !== sectionId)
      : [...disabledSectionIds, sectionId];
    setDisabledSectionIds(nextDisabled);
    setSavingSections(true);
    try {
      await saveSectionToggles(user, { disabledIds: nextDisabled, hiddenTabIds });
      showToast(language === 'ar' ? 'تم تحديث حالة القسم على مستوى التطبيق ✓' : 'Section visibility updated ✓');
    } catch {
      showToast(language === 'ar' ? 'تعذر حفظ حالة الأقسام.' : 'Failed to save section toggles.');
    } finally {
      setSavingSections(false);
    }
  };

  const loadDbCollections = async () => {
    try {
      const r = await fetch('/api/db/admin/collections', { cache: 'no-store' });
      if (!r.ok) return;
      const d = (await r.json()) as {
        collections?: Array<{ key: string; labelAr: string; kind: 'array' | 'object'; count: number }>;
      };
      if (Array.isArray(d.collections)) setDbCollections(d.collections);
    } catch {
      // ignore
    }
  };

  const loadDbCollectionData = async (key: string) => {
    setDbLoading(true);
    try {
      const r = await fetch(`/api/db/admin/collection/${encodeURIComponent(key)}`, { cache: 'no-store' });
      if (!r.ok) return;
      const d = (await r.json()) as { data?: unknown };
      setDbPayload(d.data ?? []);
      setRawJsonDraft(JSON.stringify(d.data ?? [], null, 2));
    } catch {
      // ignore
    } finally {
      setDbLoading(false);
    }
  };

  useEffect(() => {
    if (!isSuperAdmin) return;
    void loadDbCollections();
    void loadDbCollectionData(selectedDbKey);
  }, [isSuperAdmin, selectedDbKey]);

  const handleAddCommunityService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!svcTitle.trim() || !svcDesc.trim()) return;
    setDbLoading(true);
    try {
      const res = await fetch('/api/db/admin/collection/custom-services', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'upsert_item',
          item: {
            id: `svc_${Date.now()}`,
            title: svcTitle.trim(),
            category: svcCategory,
            description: svcDesc.trim(),
            contactOrAction: svcContact.trim() || 'متاح بالمنصة',
            wilayaScope: svcWilaya.trim() || 'جميع الولايات',
            isActive: true,
          },
        }),
      });
      if (res.ok) {
        setSvcTitle('');
        setSvcDesc('');
        setSvcContact('');
        await loadDbCollections();
        if (selectedDbKey === 'custom-services') {
          const j = (await res.json()) as { data?: unknown };
          setDbPayload(j.data ?? []);
          setRawJsonDraft(JSON.stringify(j.data ?? [], null, 2));
        }
        showToast('تمت إضافة الخدمة المجتمعية في قاعدة البيانات ونشرها في تطبيق خدمة الناس ✓');
      }
    } finally {
      setDbLoading(false);
    }
  };

  const handleDeleteDbRow = async (key: string, rowId: string) => {
    setDbLoading(true);
    try {
      const r = await fetch(`/api/db/admin/collection/${encodeURIComponent(key)}?id=${encodeURIComponent(rowId)}`, {
        method: 'DELETE',
      });
      if (r.ok) {
        const d = (await r.json()) as { data?: unknown };
        setDbPayload(d.data ?? []);
        setRawJsonDraft(JSON.stringify(d.data ?? [], null, 2));
        await loadDbCollections();
        showToast('تم حذف السجل من قاعدة البيانات ✓');
      }
    } finally {
      setDbLoading(false);
    }
  };

  const handleSaveRawJsonDb = async () => {
    try {
      const parsed = JSON.parse(rawJsonDraft);
      setDbLoading(true);
      const r = await fetch(`/api/db/admin/collection/${encodeURIComponent(selectedDbKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'replace', data: parsed }),
      });
      if (r.ok) {
        setDbPayload(parsed);
        await loadDbCollections();
        showToast('تم حفظ وتحديث بيانات الجدول بالكامل في قاعدة البيانات ✓');
      }
    } catch {
      showToast('صيغة JSON غير صالحة — يرجى مراجعة الأقواس والفواصل.');
    } finally {
      setDbLoading(false);
    }
  };

  const handleExportDbJson = () => {
    try {
      const blob = new Blob([JSON.stringify(dbPayload, null, 2)], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `maalem-db-${selectedDbKey}-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      showToast('تعذر تصدير النسخة الاحتياطية.');
    }
  };

  const applyGlobalUiPatch = (remPatch?: Partial<ReminderSettings>, tickPatch?: Partial<TickerSettings>) => {
    if (remPatch) {
      setUiReminderCtrl((prev) => {
        const next = { ...prev, ...remPatch };
        try {
          localStorage.setItem('maalem_reminder_settings', JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    }
    if (tickPatch) {
      setUiTickerCtrl((prev) => {
        const next = { ...prev, ...tickPatch };
        try {
          localStorage.setItem('maalem_ticker_settings_v1', JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    }
    window.dispatchEvent(new Event('maalem-global-ui-sync'));
    showToast('تم تطبيق تعديلات الواجهة والانبثاقات والتبويبات مباشرة على التطبيق ✓');
  };

  const handleToggleVoiceMessageRecord = async () => {
    if (isRecordingVoiceMsg) {
      if (voiceRecorderRef.current && voiceRecorderRef.current.state !== 'inactive') {
        voiceRecorderRef.current.stop();
      }
      setIsRecordingVoiceMsg(false);
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      showToast('متصفحك لا يدعم تسجيل الرسالة الصوتية المباشرة.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      voiceStreamRef.current = stream;
      voiceChunksRef.current = [];
      const mr = new MediaRecorder(stream);
      mr.ondataavailable = (ev) => {
        if (ev.data.size > 0) voiceChunksRef.current.push(ev.data);
      };
      mr.onstop = () => {
        const blob = new Blob(voiceChunksRef.current, { type: mr.mimeType || 'audio/webm' });
        stream.getTracks().forEach((t) => t.stop());
        voiceStreamRef.current = null;
        if (blob.size > 0 && blob.size <= 2_200_000 && typeof FileReader !== 'undefined') {
          const reader = new FileReader();
          reader.onloadend = () => {
            if (typeof reader.result === 'string') {
              setVoiceMsgDataUrl(reader.result);
              try {
                localStorage.setItem('maalem_dev_voice_message_v1', reader.result);
              } catch {
                // ignore
              }
              showToast('تم حفظ الرسالة الصوتية الجاهزة للإرسال لجميع المشتركين ✓');
            }
          };
          reader.readAsDataURL(blob);
        }
      };
      voiceRecorderRef.current = mr;
      mr.start(250);
      setIsRecordingVoiceMsg(true);
    } catch {
      showToast('يرجى السماح بإذن الميكروفون لتسجيل رسالة صوتية للمشتركين.');
    }
  };

  const handleTalkToAllSubscribers = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isStaff || !talkText.trim()) return;
    setTalkSending(true);
    try {
      const senderLabel =
        accessRole === 'developer'
          ? 'كلمة المطور لجميع المشتركين'
          : accessRole === 'super_admin'
            ? 'كلمة المشرف العام للمشتركين'
            : 'رسالة الإدارة والمحررين';
      await createBroadcast(user, {
        title: senderLabel,
        message: talkText.trim(),
        kind: 'announcement',
        streamUrl: streamUrl || '',
      });
      if (talkPinWall) {
        await postCommunityMessage(user, accessRole, `📢 ${senderLabel}:\n${talkText.trim()}`);
      }
      setTalkText('');
      showToast('تم إيصال رسالتك المباشرة لجميع المشتركين في الشريط الرئيسي وقاعة الحوار ✓');
    } catch {
      showToast('تعذر إرسال الرسالة، تأكد من تسجيل الدخول بصلاحية الإدارة.');
    } finally {
      setTalkSending(false);
    }
  };

  const resetSectionResourceForm = () => {
    setSecEditingId(null);
    setSecTitle('');
    setSecUrl('');
    setSecAuthorOrSource('');
    setSecTag('');
    setSecDesc('');
    setSecFullContent('');
    setSecSortOrder(10);
    setSecIsPublished(true);
    setSecBroadcastAlso(false);
  };

  const canDeveloperManageSection = (sectionId: string): boolean => {
    if (isFounder) return true;
    if (devPerms.canManageContent) return true;
    if (sectionId === 'algeria_education' && devPerms.canManageEducation) return true;
    if (
      ['tv_live', 'radio_live', 'religious_series', 'documentaries', 'podcast_studio'].includes(sectionId) &&
      devPerms.canManageChannels
    ) {
      return true;
    }
    return false;
  };

  const handleSaveSectionResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!secTitle.trim() || !canDeveloperManageSection(secTargetSection)) return;
    setSecSaving(true);
    try {
      const res = await upsertSectionResource(user, {
        id: secEditingId || undefined,
        section: secTargetSection,
        resourceType: secResourceType,
        title: secTitle.trim(),
        url: secUrl.trim(),
        description: secDesc.trim(),
        fullContent: secFullContent.trim(),
        authorOrSource: secAuthorOrSource.trim() || 'إدارة المطور المؤسس',
        tag: secTag.trim(),
        language: secLang,
        sortOrder: secSortOrder,
        isPublished: secIsPublished,
      });

      // Mirror link items to legacy OnlineContentStore for backward compatibility in media tabs
      if (secUrl.trim()) {
        const legacyMap: Record<string, OnlineLinkCategory> = {
          religious_series: 'religious_series_links',
          documentaries: 'documentaries_links',
          podcast_studio: 'podcast_links',
          tv_live: 'tv_radio_links',
          radio_live: 'tv_radio_links',
          library_books: 'books_links',
          news: 'news_links',
        };
        const legacyCat = legacyMap[secTargetSection];
        if (legacyCat) {
          addOnlineLink(legacyCat, {
            title: secTitle.trim(),
            url: secUrl.trim(),
            description: secDesc.trim() || secAuthorOrSource.trim() || 'إضافة من لوحة المطور',
          });
          setCustomLinksList(loadOnlineContentStore().links || {});
        }
      }

      if (secBroadcastAlso && secIsPublished && user && isStaff) {
        const secMeta = getSectionMeta(secTargetSection);
        try {
          await createBroadcast(user, {
            title: `جديد في ${secMeta?.labelAr || secTargetSection}: ${secTitle.trim().slice(0, 36)}`,
            message:
              secDesc.trim() ||
              `أضاف المطور «${secTitle.trim()}» في قسم ${secMeta?.labelAr || secTargetSection}. تصفحه الآن!`,
            kind: 'announcement',
            streamUrl: secUrl.trim(),
          });
        } catch {
          // optional broadcast
        }
      }

      resetSectionResourceForm();
      showToast(
        res.storedInCloud
          ? 'تم نشر وحفظ العنصر سحابياً في القسم المختار عبر جميع الأجهزة ✓'
          : 'تم حفظ العنصر ونشره مباشرة في القسم المختار ✓'
      );
    } catch {
      showToast('تعذر حفظ العنصر، تأكد من الصلاحيات وصحة الرابط (https://).');
    } finally {
      setSecSaving(false);
    }
  };

  const startEditSectionResource = (item: SectionResourceRecord) => {
    setSecEditingId(item.id);
    setSecTargetSection(item.section);
    setSecResourceType(item.resourceType);
    setSecTitle(item.title);
    setSecUrl(item.url || '');
    setSecAuthorOrSource(item.authorOrSource || '');
    setSecTag(item.tag || '');
    setSecDesc(item.description || '');
    setSecFullContent(item.fullContent || '');
    setSecLang(item.language || 'ar');
    setSecSortOrder(item.sortOrder ?? 10);
    setSecIsPublished(item.isPublished !== false);
  };

  const handleToggleSectionResourcePublish = async (item: SectionResourceRecord) => {
    if (!canDeveloperManageSection(item.section)) return;
    await upsertSectionResource(user, {
      ...item,
      isPublished: !item.isPublished,
    });
    showToast(item.isPublished ? 'تم إخفاء العنصر كمسودة.' : 'تم إعادة نشر العنصر للجميع ✓');
  };

  const handleDeleteSectionResourceItem = async (item: SectionResourceRecord) => {
    if (!canDeveloperManageSection(item.section)) return;
    await deleteSectionResource(item.id);
    if (secEditingId === item.id) {
      resetSectionResourceForm();
    }
    showToast('تم حذف العنصر من القسم ✓');
  };

  // Unused customLinksList state preserved safely for legacy compatibility
  void urlCat;
  void customLinksList;

  const sortedMessages = [...messages].sort((a, b) => Number(b.isPinned) - Number(a.isPinned));

  const roleLabel = (role: AccessRole) => {
    if (role === 'developer') return language === 'ar' ? 'المطور المؤسس' : 'Founder Developer';
    if (role === 'tier1_developer') return language === 'ar' ? 'مطور فرعي — درجة أولى' : 'Sub-Developer Tier 1';
    if (role === 'tier2_developer') return language === 'ar' ? 'مطور فرعي — درجة ثانية' : 'Sub-Developer Tier 2';
    if (role === 'super_admin') return language === 'ar' ? 'المشرف العام' : 'Super Admin';
    if (role === 'moderator') return language === 'ar' ? 'مشرف معيّن' : 'Moderator';
    if (role === 'editor') return language === 'ar' ? 'محرر محتوى' : 'Editor';
    return language === 'ar' ? 'مشترك' : 'Subscriber';
  };

  if (!user || !hasPortalAccess) {
    return (
      <div className="w-full max-w-2xl mx-auto py-8 px-3">
        <section
          className="rounded-3xl p-6 sm:p-8 text-center space-y-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/15 text-amber-600 flex items-center justify-center">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h2 className="text-lg sm:text-xl font-black text-[var(--text-primary)]">
            {language === 'ar' ? 'فضاء المطور مقتصر على الإدارة العليا' : 'Developer Console Restricted'}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
            {language === 'ar'
              ? `هذا القسم خاص وحصري بحساب المطور المؤسس (${DEVELOPER_EMAIL}) والمطورين الفرعيين المعتمدين (الدرجة الأولى والثانية) بصلاحيات مخصصة.`
              : `This workspace is strictly restricted to ${DEVELOPER_EMAIL} and appointed Tier 1 / Tier 2 Sub-Developers.`}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            {!user ? (
              <button
                type="button"
                onClick={onOpenAuth}
                className="min-h-[44px] px-6 py-2.5 rounded-2xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer"
              >
                <UserCheck className="w-4 h-4" />
                <span>{language === 'ar' ? 'تسجيل الدخول بحساب المطور' : 'Developer Sign In'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void signOutFirebase()}
                className="min-h-[44px] px-5 py-2.5 rounded-2xl border text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                <LogOut className="w-4 h-4" />
                <span>
                  {language === 'ar' ? 'تبديل الحساب والدخول بحساب المطور' : 'Switch to Developer Account'}
                </span>
              </button>
            )}
            <a
              href={BACKEND_WEB_ORIGIN}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-4 py-2.5 rounded-2xl border text-xs sm:text-sm font-bold inline-flex items-center gap-2"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <Globe className="w-4 h-4" />
              <span>{language === 'ar' ? 'فتح لوحة المطور في Chrome' : 'Open Web Console'}</span>
            </a>
          </div>

          <div
            className="mt-4 pt-4 border-t text-start space-y-3"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="space-y-0.5">
                <div className="text-xs font-extrabold text-[var(--text-primary)]">
                  {language === 'ar' ? 'أدوات تفعيل الدخول الرسمي لـ Android APK' : 'Android APK Auth Setup Tools'}
                </div>
                <div className="text-[11px] text-[var(--text-secondary)]">
                  {language === 'ar'
                    ? 'للدخول بحساب Google داخل التطبيق الرسمي، أضف معرّف الحزمة وبصمة SHA-1 في Firebase Console:'
                    : 'To enable native Google Sign-In in the APK, add package ID and SHA-1 in Firebase Console:'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => void handleCopyPackageId()}
                className="min-h-[34px] px-3 rounded-xl border text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                style={{
                  backgroundColor: pkgCopied ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                  borderColor: pkgCopied ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  color: pkgCopied ? 'var(--accent-primary)' : 'var(--text-primary)',
                }}
              >
                {pkgCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span dir="ltr">{pkgCopied ? 'تم النسخ!' : 'com.maalem.adhkar'}</span>
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <a
                href="https://github.com/khoulyoum-tech/-/releases"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] px-3.5 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                <span>{language === 'ar' ? 'جلب بصمة SHA-1 وأحدث APK' : 'Get SHA-1 & Latest APK'}</span>
              </a>
              <a
                href="https://console.firebase.google.com/project/big-synthesis-1g33w/settings/general"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] px-3.5 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                <span>{language === 'ar' ? 'إعدادات Firebase Console' : 'Firebase Console Settings'}</span>
              </a>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="w-full max-w-full min-w-0 overflow-x-clip space-y-5 sm:space-y-6 pb-8">
      {/* Sub-Developer Custom Permissions Summary Card */}
      {!isFounder && (
        <section className="rounded-2xl border border-sky-500/35 bg-sky-500/10 p-3.5 sm:p-4 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-[var(--text-primary)]">
            <span>صلاحياتك المعتمدة من المطور المؤسس · {roleLabel(accessRole)}</span>
          </div>
          <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
            {(
              [
                { k: 'canManageTicker', l: 'الأشرطة المتحركة' },
                { k: 'canBroadcastNotice', l: 'الإعلانات والتنبيهات' },
                { k: 'canManageContent', l: 'إضافة المحتوى والروابط' },
                { k: 'canManageChannels', l: 'القنوات والبث المباشر' },
                { k: 'canManageEducation', l: 'بوابة التعليم' },
                { k: 'canManageThemes', l: 'الثيمات والمظهر' },
                { k: 'canManageMembers', l: 'إدارة المشتركين' },
                { k: 'canManageStaff', l: 'إدارة الطاقم' },
                { k: 'canManageOtaUpdates', l: 'تحديثات التطبيق OTA' },
              ] as const
            ).map((item) => {
              const allowed = Boolean(devPerms[item.k]);
              return (
                <span
                  key={item.k}
                  className={`px-2.5 py-1 rounded-xl border ${
                    allowed
                      ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-700 dark:text-emerald-300'
                      : 'bg-black/5 border-transparent text-[var(--text-muted)] line-through opacity-70'
                  }`}
                >
                  {allowed ? '✓ ' : '✕ '}
                  {item.l}
                </span>
              );
            })}
          </div>
        </section>
      )}
      {/* Header & Live Meeting Space Banner */}
      <section className="min-w-0 w-full max-w-full overflow-x-clip rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 sm:p-7 shadow-[var(--shadow-card)] space-y-4 sm:space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 min-w-0">
          <div className="space-y-1.5 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-[var(--accent-primary)] min-w-0">
              <Shield className="w-4 h-4 shrink-0" />
              <span className="break-all sm:break-words min-w-0">
                {language === 'ar'
                  ? `منصة المطور واللقاء المباشر · الإدارة العليا (${DEVELOPER_EMAIL})`
                  : `Developer & Community Sanctuary (${DEVELOPER_EMAIL})`}
              </span>
            </div>
            <h2 className="text-lg sm:text-2xl font-bold text-[var(--text-primary)] font-serif-arabic break-words">
              {language === 'ar'
                ? 'فضاء اللقاء بالمطور وإدارة المشتركين'
                : language === 'fr'
                ? 'Espace Développeur & Communauté'
                : 'Developer Live Space & Management'}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-2xl leading-relaxed break-words">
              {language === 'ar'
                ? 'قاعة مفتوحة للتواصل المباشر بين المطور والمشتركين، وبث الرسائل الإيمانية في الشريط المتحرك الرئيسي، وإدارة الأعضاء والمشرفين.'
                : 'Interactive space connecting the developer with subscribers, ticker broadcasts, and role governance.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0 max-w-full min-w-0">
            {user ? (
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] px-3.5 py-2 text-xs max-w-full min-w-0">
                <div className="font-bold text-[var(--text-primary)] truncate">{user.displayName || user.email}</div>
                <div className="text-[var(--accent-primary)] font-semibold">{roleLabel(accessRole)}</div>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="min-h-[42px] px-4 py-2 rounded-2xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 max-w-full whitespace-normal text-center"
              >
                <UserCheck className="w-4 h-4 shrink-0" />
                <span>{language === 'ar' ? 'تسجيل الدخول للمشاركة أو الإدارة' : 'Sign In'}</span>
              </button>
            )}
          </div>
        </div>

        {feedbackMsg && (
          <div className="rounded-2xl border border-[var(--accent-primary)]/30 bg-[var(--accent-soft)] px-4 py-3 text-xs sm:text-sm font-semibold text-[var(--accent-primary)] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedbackMsg}</span>
          </div>
        )}

        {/* Live Meeting Card */}
        <div
          className={`rounded-2xl border p-5 space-y-3 ${
            platformCfg?.isLive
              ? 'border-[var(--accent-gold)]/50 bg-[var(--gold-soft)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold text-[var(--accent-primary)]">
                <Radio className="w-4 h-4" />
                <span>
                  {platformCfg?.isLive
                    ? language === 'ar'
                      ? 'المجلس المباشر مفتوح الآن'
                      : 'LIVE SESSION ACTIVE'
                    : language === 'ar'
                    ? 'جدول اللقاء القادم مع المطور'
                    : 'Scheduled Session'}
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
                {platformCfg?.meetingTitle || meetingTitle}
              </h3>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                {platformCfg?.meetingDesc || meetingDesc}
              </p>
              {(platformCfg?.meetingSchedule || meetingSchedule) && (
                <div className="text-xs font-semibold text-[var(--accent-gold)]">
                  {language === 'ar' ? 'الموعد: ' : 'Schedule: '}
                  {platformCfg?.meetingSchedule || meetingSchedule}
                </div>
              )}
            </div>

            {platformCfg?.streamUrl && (
              <a
                href={platformCfg.streamUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 shrink-0"
              >
                <span>{language === 'ar' ? 'الانضمام للبث المباشر' : 'Join Live Broadcast'}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Public Community Meeting Wall + Active Broadcasts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start min-w-0 w-full max-w-full">
        {/* Community Discussion Room */}
        <section className="lg:col-span-7 min-w-0 w-full max-w-full overflow-x-clip rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 sm:p-6 shadow-[var(--shadow-card)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <div className="flex items-center gap-2 font-bold text-sm sm:text-base text-[var(--text-primary)] min-w-0">
              <MessageSquare className="w-5 h-5 shrink-0 text-[var(--accent-primary)]" />
              <span className="truncate">{language === 'ar' ? 'ساحة الحوار مع المطور والمشتركين' : 'Community Dialogue Wall'}</span>
            </div>
            <span className="text-xs text-[var(--text-muted)] shrink-0">
              {sortedMessages.length} {language === 'ar' ? 'رسالة' : 'posts'}
            </span>
          </div>

          {user ? (
            <form onSubmit={handlePostMessage} className="space-y-2.5 min-w-0">
              <textarea
                rows={3}
                value={newMsgText}
                onChange={(e) => setNewMsgText(e.target.value)}
                placeholder={
                  language === 'ar'
                    ? 'اكتب مشاركتك، سؤالك، أو اقتراحك للمطور والمجتمع...'
                    : 'Write a message, question, or suggestion...'
                }
                className="w-full min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-3.5 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={sendingMsg || !newMsgText.trim()}
                  className="min-h-[44px] px-5 py-2 rounded-2xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>{language === 'ar' ? 'إرسال المشاركة' : 'Post'}</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-2.5">
              <span className="text-xs text-[var(--text-secondary)] min-w-0">
                {language === 'ar'
                  ? 'سجل الدخول بحسابك للمشاركة في النقاش المباشر مع المطور.'
                  : 'Sign in to post in the live discussion wall.'}
              </span>
              <button
                type="button"
                onClick={onOpenAuth}
                className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-semibold shrink-0"
              >
                {language === 'ar' ? 'دخول' : 'Sign In'}
              </button>
            </div>
          )}

          <div className="space-y-2.5 max-h-[460px] overflow-y-auto pe-1">
            {sortedMessages.map((msg) => {
              const canDelete = Boolean(isStaff || (user && user.uid === msg.authorUid));
              return (
                <div
                  key={msg.id}
                  className={`rounded-2xl border p-4 space-y-2 ${
                    msg.isPinned
                      ? 'border-[var(--accent-gold)]/50 bg-[var(--gold-soft)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-bold text-[var(--text-primary)]">{msg.authorName}</span>
                      <span className="text-[var(--accent-primary)] font-semibold">
                        · {roleLabel(msg.authorRole)}
                      </span>
                      {msg.isPinned && (
                        <span className="text-[var(--accent-gold)] font-bold">
                          · {language === 'ar' ? 'مثبت' : 'Pinned'}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      {isStaff && (
                        <button
                          type="button"
                          onClick={() => togglePinCommunityMessage(msg)}
                          title={language === 'ar' ? 'تثبيت/إلغاء' : 'Pin'}
                          className="p-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
                        >
                          <Pin className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => deleteCommunityMessage(msg.id)}
                          title={language === 'ar' ? 'حذف' : 'Delete'}
                          className="p-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed whitespace-pre-line">
                    {msg.text}
                  </p>
                </div>
              );
            })}
            {sortedMessages.length === 0 && (
              <div className="p-6 text-center text-xs text-[var(--text-muted)]">
                {language === 'ar' ? 'كن أول من يفتح النقاش في مجلس اللقاء.' : 'No messages yet.'}
              </div>
            )}
          </div>
        </section>

        {/* Active Ticker Broadcasts List */}
        <section className="lg:col-span-5 min-w-0 w-full max-w-full overflow-x-clip rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 sm:p-6 shadow-[var(--shadow-card)] space-y-4">
          <div className="flex items-center gap-2 font-bold text-sm sm:text-base text-[var(--text-primary)] min-w-0">
            <Megaphone className="w-5 h-5 shrink-0 text-[var(--accent-gold)]" />
            <span className="truncate">{language === 'ar' ? 'رسائل البث والتذكير العامة' : 'Active Broadcast Ticker Messages'}</span>
          </div>
          <div className="space-y-2.5 max-h-[420px] overflow-y-auto">
            {broadcasts.map((b) => (
              <div
                key={b.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-3.5 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-bold text-[var(--accent-primary)]">
                    {b.title} · {b.authorName}
                  </div>
                  {isStaff && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleBroadcastActive(b)}
                        className="px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11px] font-semibold"
                      >
                        {b.isActive ? (language === 'ar' ? 'مفعّل' : 'Active') : (language === 'ar' ? 'متوقف' : 'Paused')}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteBroadcast(b.id)}
                        className="p-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
                <p className="text-xs text-[var(--text-primary)] leading-relaxed">{b.message}</p>
                {b.streamUrl && (
                  <a
                    href={b.streamUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent-primary)] hover:underline"
                  >
                    <span>{language === 'ar' ? 'الرابط المرفق' : 'Attached Link'}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            ))}
            {broadcasts.length === 0 && (
              <div className="p-5 text-center text-xs text-[var(--text-muted)]">
                {language === 'ar' ? 'لا توجد رسائل بث مسجلة حالياً.' : 'No broadcasts published yet.'}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Staff Controls (Developer + Appointed Moderators/Editors) */}
      {isStaff && (
        <section className="min-w-0 w-full max-w-full overflow-x-clip rounded-3xl border border-[var(--accent-primary)]/35 bg-[var(--bg-surface)] p-3.5 sm:p-7 shadow-[var(--shadow-card)] space-y-5 sm:space-y-6">
          <div className="flex items-center gap-2.5 border-b border-[var(--border-subtle)] pb-4 min-w-0">
            <Shield className="w-5 h-5 shrink-0 text-[var(--accent-primary)]" />
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)] break-words">
                {language === 'ar' ? 'لوحة المطور وإدارة البث والإعلانات' : 'Staff Broadcast & Live Control'}
              </h3>
              <p className="text-xs text-[var(--text-secondary)] break-words">
                {language === 'ar'
                  ? 'نشر رسائل تذكيرية فورية في الشريط المتحرك الرئيسي وتحديث حالة البث المباشر'
                  : 'Publish scrolling home ticker reminders and update the live meeting status'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6 min-w-0">
            {/* Ticker Publisher */}
            {(isFounder || devPerms.canBroadcastNotice || devPerms.canManageTicker) && (
            <form onSubmit={handleCreateBroadcast} className="min-w-0 w-full space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-3.5 sm:p-4">
              <div className="font-bold text-sm text-[var(--text-primary)]">
                {language === 'ar' ? 'إرسال إعلان متحرك لجميع المشتركين' : 'Publish Ticker Announcement'}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 min-w-0">
                <input
                  type="text"
                  value={bTitle}
                  onChange={(e) => setBTitle(e.target.value)}
                  placeholder={language === 'ar' ? 'عنوان مختصر للتنبيه' : 'Short Title'}
                  className="w-full min-w-0 min-h-[42px] px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)]"
                />
                <select
                  value={bKind}
                  onChange={(e) => setBKind(e.target.value as BroadcastKind)}
                  className="w-full min-w-0 min-h-[42px] px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)]"
                >
                  <option value="announcement">{language === 'ar' ? 'إعلان إداري / رسالة للمتابعين' : 'Announcement'}</option>
                  <option value="reminder">{language === 'ar' ? 'تذكير إيماني بالذكر' : 'Dhikr Reminder'}</option>
                  <option value="live_meeting">{language === 'ar' ? 'دعوة لبث مباشر' : 'Live Meeting Invite'}</option>
                  <option value="friday_hour">{language === 'ar' ? 'تنبيه يوم الجمعة' : 'Friday Notice'}</option>
                </select>
              </div>
              <textarea
                rows={2}
                required
                value={bMessage}
                onChange={(e) => setBMessage(e.target.value)}
                placeholder={language === 'ar' ? 'نص الرسالة التي ستمر في الشاشة الرئيسية...' : 'Ticker message text...'}
                className="w-full p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)]"
              />
              <input
                type="url"
                value={bUrl}
                onChange={(e) => setBUrl(e.target.value)}
                placeholder={language === 'ar' ? 'رابط البث أو الدرس (اختياري)' : 'Optional URL'}
                className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)]"
              />
              <button
                type="submit"
                disabled={savingBroadcast}
                className="min-h-[44px] w-full rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs sm:text-sm font-semibold"
              >
                {savingBroadcast ? '...' : language === 'ar' ? 'بث الرسالة الآن على الشاشة الرئيسية' : 'Publish to Ticker'}
              </button>
            </form>
            )}

            {/* Live Meeting Room Config */}
            {(isFounder || devPerms.canManageChannels) && (
            <form onSubmit={handleSaveMeeting} className="min-w-0 w-full space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-3.5 sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-sm text-[var(--text-primary)]">
                  {language === 'ar' ? 'إدارة فضاء البث المباشر للمطور' : 'Manage Live Space'}
                </span>
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isLive}
                    onChange={(e) => setIsLive(e.target.checked)}
                    className="w-4 h-4 accent-[var(--accent-primary)]"
                  />
                  <span>{language === 'ar' ? 'البث نشط الآن' : 'Go Live'}</span>
                </label>
              </div>
              <input
                type="text"
                value={meetingTitle}
                onChange={(e) => setMeetingTitle(e.target.value)}
                placeholder={language === 'ar' ? 'عنوان اللقاء' : 'Session title'}
                className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)]"
              />
              <input
                type="text"
                value={meetingSchedule}
                onChange={(e) => setMeetingSchedule(e.target.value)}
                placeholder={language === 'ar' ? 'الموعد (مثلاً: الخميس 9 مساءً)' : 'Schedule'}
                className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)]"
              />
              <input
                type="url"
                value={streamUrl}
                onChange={(e) => setStreamUrl(e.target.value)}
                placeholder={language === 'ar' ? 'رابط اللقاء المباشر (YouTube / Google Meet)' : 'Stream URL'}
                className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)]"
              />
              <textarea
                rows={2}
                value={meetingDesc}
                onChange={(e) => setMeetingDesc(e.target.value)}
                placeholder={language === 'ar' ? 'وصف موجز للمجلس أو محاور اللقاء' : 'Short description'}
                className="w-full p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)]"
              />
              <button
                type="submit"
                disabled={savingCfg}
                className="min-h-[44px] w-full rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs sm:text-sm font-semibold"
              >
                {savingCfg ? '...' : language === 'ar' ? 'حفظ حالة اللقاء المباشر' : 'Save Live Settings'}
              </button>
            </form>
            )}
          </div>

          {/* LIVE Developer-to-All-Users Real-Time Voice Broadcast Deck + Permissions Manager */}
          {(isFounder || devPerms.canBroadcastNotice) && (
            <DeveloperVoiceBroadcastDeck
              authUser={user}
              onPublishAnnouncement={async (title, message) => {
                if (!user) return;
                await createBroadcast(user, {
                  title,
                  message,
                  kind: 'live_meeting',
                });
              }}
            />
          )}
          <PermissionsManagerCard />

          {/* Direct Talk-to-All-Subscribers + Direct URL Content Publisher + Global UI Controls */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 min-w-0">
            {/* 1. Direct Talk to All Subscribers */}
            {(isFounder || devPerms.canBroadcastNotice) && (
            <form
              onSubmit={handleTalkToAllSubscribers}
              className="min-w-0 w-full rounded-2xl border border-emerald-500/35 bg-[var(--bg-surface-alt)] p-3.5 sm:p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                <div className="flex items-center gap-2 font-bold text-sm text-[var(--text-primary)] min-w-0">
                  <Volume2 className="w-4 h-4 shrink-0 text-emerald-500" />
                  <span className="truncate">التحدث المباشر مع جميع المشتركين (نصي وصوتي)</span>
                </div>
                <button
                  type="button"
                  onClick={() => void handleToggleVoiceMessageRecord()}
                  className={`min-h-[34px] px-3 rounded-xl text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 ${
                    isRecordingVoiceMsg
                      ? 'bg-rose-600 text-white animate-pulse'
                      : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--accent-primary)]'
                  }`}
                >
                  {isRecordingVoiceMsg ? <Square className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                  <span>{isRecordingVoiceMsg ? 'إيقاف وحفظ الصوت' : 'تسجيل كلمة صوتية'}</span>
                </button>
              </div>

              {voiceMsgDataUrl && (
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 flex flex-wrap items-center justify-between gap-2">
                  <audio controls src={voiceMsgDataUrl} className="h-8 flex-1 min-w-0 max-w-full" />
                  <button
                    type="button"
                    onClick={() => {
                      setVoiceMsgDataUrl(null);
                      try {
                        localStorage.removeItem('maalem_dev_voice_message_v1');
                      } catch {
                        // ignore
                      }
                    }}
                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-500/10 cursor-pointer shrink-0"
                    title="حذف الرسالة الصوتية"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <textarea
                rows={3}
                value={talkText}
                onChange={(e) => setTalkText(e.target.value)}
                placeholder="اكتب خطابك أو توجيهك المباشر لجميع المشتركين (يصل فوراً في الشريط الإخباري وساحة اللقاء)..."
                className="w-full min-w-0 p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)]"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={talkPinWall}
                    onChange={(e) => setTalkPinWall(e.target.checked)}
                    className="w-4 h-4 accent-emerald-600"
                  />
                  <span>نشر في ساحة الحوار العامة أيضاً</span>
                </label>
                <button
                  type="submit"
                  disabled={talkSending || !talkText.trim()}
                  className="min-h-[40px] px-4 rounded-xl bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{talkSending ? 'جاري الإرسال...' : 'إرسال الحديث لجميع المشتركين'}</span>
                </button>
              </div>
            </form>
            )}

            {/* 2. Universal Developer Section Insert Studio (Every App Section: Links, Books, Lessons, Stories, Media, Tools) */}
            {(isFounder || devPerms.canManageContent || devPerms.canManageChannels || devPerms.canManageEducation) && (
            <div className="min-w-0 w-full rounded-2xl border border-amber-500/40 bg-[var(--bg-surface-alt)] p-3.5 sm:p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                <div className="flex items-center gap-2 font-bold text-sm text-[var(--text-primary)] min-w-0">
                  <Sparkles className="w-4 h-4 shrink-0 text-[var(--accent-gold)]" />
                  <span className="truncate">مركز إدراج المحتوى والروابط والكتب لكل أقسام التطبيق</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-black bg-amber-500/15 text-amber-700 dark:text-amber-300">
                  {isFounder ? 'صلاحية المطور الكاملة ✓' : 'صلاحية مسموح بها ✓'} · {sectionResources.length} عنصر
                </span>
              </div>

              <form onSubmit={handleSaveSectionResource} className="space-y-2.5 min-w-0">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 min-w-0">
                  <select
                    value={secTargetSection}
                    onChange={(e) => setSecTargetSection(e.target.value)}
                    className="w-full min-w-0 min-h-[40px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold text-[var(--text-primary)]"
                  >
                    {APP_SECTIONS_REGISTRY.filter((s) => canDeveloperManageSection(s.id)).map((sec) => (
                      <option key={sec.id} value={sec.id}>
                        {sec.labelAr}
                      </option>
                    ))}
                  </select>
                  <select
                    value={secResourceType}
                    onChange={(e) => setSecResourceType(e.target.value as SectionResourceType)}
                    className="w-full min-w-0 min-h-[40px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold text-[var(--text-primary)]"
                  >
                    {(Object.keys(RESOURCE_TYPE_LABELS) as SectionResourceType[]).map((rt) => (
                      <option key={rt} value={rt}>
                        {RESOURCE_TYPE_LABELS[rt].ar}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 min-w-0">
                  <input
                    type="text"
                    required
                    value={secTitle}
                    onChange={(e) => setSecTitle(e.target.value)}
                    placeholder="عنوان الكتاب / الدرس / القصة / الرابط..."
                    className="sm:col-span-2 w-full min-w-0 min-h-[40px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold text-[var(--text-primary)]"
                  />
                  <input
                    type="text"
                    value={secTag}
                    onChange={(e) => setSecTag(e.target.value)}
                    placeholder="تصنيف (مثال: 3ثانوي / كتاب)"
                    className="w-full min-w-0 min-h-[40px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 min-w-0">
                  <input
                    type="url"
                    dir="ltr"
                    value={secUrl}
                    onChange={(e) => setSecUrl(e.target.value)}
                    placeholder="https://... (رابط اختياري لليوتيوب أو PDF أو موقع)"
                    className="w-full min-w-0 min-h-[40px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)]"
                  />
                  <input
                    type="text"
                    value={secAuthorOrSource}
                    onChange={(e) => setSecAuthorOrSource(e.target.value)}
                    placeholder="المؤلف / الأستاذ / المصدر..."
                    className="w-full min-w-0 min-h-[40px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)]"
                  />
                </div>

                <input
                  type="text"
                  value={secDesc}
                  onChange={(e) => setSecDesc(e.target.value)}
                  placeholder="وصف موجز يظهر على البطاقة..."
                  className="w-full min-w-0 min-h-[40px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)]"
                />

                <textarea
                  rows={4}
                  value={secFullContent}
                  onChange={(e) => setSecFullContent(e.target.value)}
                  placeholder="النص الكامل للكتاب أو الدرس أو القصة الدينية أو الشرح المفصل (اختياري — حتى 12,000 حرف، يُفتح للقراءة الكاملة داخل التطبيق)..."
                  className="w-full min-w-0 p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs leading-relaxed text-[var(--text-primary)]"
                />

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={secIsPublished}
                        onChange={(e) => setSecIsPublished(e.target.checked)}
                        className="w-3.5 h-3.5 accent-emerald-600"
                      />
                      <span>منشور للجميع</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={secBroadcastAlso}
                        onChange={(e) => setSecBroadcastAlso(e.target.checked)}
                        className="w-3.5 h-3.5 accent-[var(--accent-gold)]"
                      />
                      <span>إعلان بشريط الأخبار</span>
                    </label>
                    <select
                      value={secLang}
                      onChange={(e) => setSecLang(e.target.value as 'ar' | 'fr' | 'en')}
                      className="px-2 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11px] font-bold"
                    >
                      <option value="ar">العربية</option>
                      <option value="fr">Français</option>
                      <option value="en">English</option>
                    </select>
                    <input
                      type="number"
                      min={0}
                      max={10000}
                      value={secSortOrder}
                      onChange={(e) => setSecSortOrder(Number(e.target.value) || 0)}
                      title="ترتيب الظهور"
                      className="w-16 px-2 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11px] font-mono text-center"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    {secEditingId && (
                      <button
                        type="button"
                        onClick={resetSectionResourceForm}
                        className="min-h-[38px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold cursor-pointer"
                      >
                        إلغاء التعديل
                      </button>
                    )}
                    <button
                      type="submit"
                      disabled={secSaving}
                      className="min-h-[40px] px-4 rounded-xl bg-[var(--accent-gold)] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{secSaving ? 'جارٍ الحفظ...' : secEditingId ? 'حفظ التعديلات' : 'نشر في القسم المختار ✓'}</span>
                    </button>
                  </div>
                </div>
              </form>

              {/* Filter & Manage Published/Draft Section Resources */}
              <div className="pt-2 border-t border-[var(--border-subtle)] space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={secFilterSection}
                    onChange={(e) => setSecFilterSection(e.target.value)}
                    className="min-h-[36px] px-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11px] font-bold"
                  >
                    <option value="all">كل الأقسام ({sectionResources.length})</option>
                    <option value={secTargetSection}>
                      القسم المحدد أعلاه ({sectionResources.filter((r) => r.section === secTargetSection).length})
                    </option>
                    {APP_SECTIONS_REGISTRY.map((sec) => {
                      const cnt = sectionResources.filter((r) => r.section === sec.id).length;
                      if (cnt === 0) return null;
                      return (
                        <option key={sec.id} value={sec.id}>
                          {sec.labelAr} ({cnt})
                        </option>
                      );
                    })}
                  </select>
                  <input
                    type="search"
                    value={secSearchQuery}
                    onChange={(e) => setSecSearchQuery(e.target.value)}
                    placeholder="ابحث في العناصر المضافة..."
                    className="flex-1 min-w-[140px] min-h-[36px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11px]"
                  />
                </div>

                {(() => {
                  const q = secSearchQuery.trim().toLowerCase();
                  const filtered = sectionResources.filter((r) => {
                    if (secFilterSection !== 'all' && r.section !== secFilterSection) return false;
                    if (!q) return true;
                    return (
                      r.title.toLowerCase().includes(q) ||
                      r.description.toLowerCase().includes(q) ||
                      r.tag.toLowerCase().includes(q) ||
                      r.authorOrSource.toLowerCase().includes(q)
                    );
                  });
                  if (filtered.length === 0) {
                    return (
                      <div className="text-[11px] text-center py-3 text-[var(--text-muted)]">
                        لا توجد عناصر مدرجة في هذا الفلتر بعد — يمكنك إدراج رابط أو كتاب أو درس أو قصة في أي قسم أعلاه.
                      </div>
                    );
                  }
                  return (
                    <div className="max-h-56 overflow-y-auto space-y-1.5 pe-1">
                      {filtered.map((item) => {
                        const meta = getSectionMeta(item.section);
                        const typeBadge = RESOURCE_TYPE_LABELS[item.resourceType] || RESOURCE_TYPE_LABELS.link;
                        return (
                          <div
                            key={item.id}
                            className="flex flex-wrap items-center justify-between gap-2 text-[11px] bg-[var(--bg-surface)] px-3 py-2 rounded-xl border border-[var(--border-subtle)]"
                          >
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className="px-2 py-0.5 rounded-md text-[10px] font-extrabold text-white"
                                  style={{ backgroundColor: typeBadge.badgeColor }}
                                >
                                  {typeBadge.ar}
                                </span>
                                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[var(--bg-surface-alt)] text-[var(--text-secondary)]">
                                  {meta?.labelAr || item.section}
                                </span>
                                {!item.isPublished && (
                                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/20 text-amber-700">
                                    مسودة مخفية
                                  </span>
                                )}
                              </div>
                              <div className="font-bold text-[var(--text-primary)] truncate">{item.title}</div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              {item.fullContent && (
                                <button
                                  type="button"
                                  onClick={() => setSecPreviewItem(item)}
                                  className="p-1.5 rounded-lg bg-[var(--bg-surface-alt)] text-[var(--accent-primary)]"
                                  title="معاينة النص الكامل"
                                >
                                  <BookOpen className="w-3.5 h-3.5" />
                                </button>
                              )}
                              {item.url && (
                                <a
                                  href={item.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-1.5 rounded-lg bg-[var(--bg-surface-alt)] text-sky-600"
                                  title="فتح الرابط"
                                >
                                  <Link2 className="w-3.5 h-3.5" />
                                </a>
                              )}
                              {canDeveloperManageSection(item.section) && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => void handleToggleSectionResourcePublish(item)}
                                    className="p-1.5 rounded-lg bg-[var(--bg-surface-alt)] text-amber-600"
                                    title={item.isPublished ? 'إخفاء عن المشتركين' : 'نشر للجميع'}
                                  >
                                    {item.isPublished ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => startEditSectionResource(item)}
                                    className="p-1.5 rounded-lg bg-[var(--bg-surface-alt)] text-emerald-600"
                                    title="تعديل"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => void handleDeleteSectionResourceItem(item)}
                                    className="p-1.5 rounded-lg bg-rose-500/10 text-rose-600"
                                    title="حذف"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>

              {secPreviewItem && (
                <div className="p-3.5 rounded-2xl border border-[var(--accent-gold)] bg-[var(--bg-surface)] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-extrabold text-xs sm:text-sm text-[var(--text-primary)]">{secPreviewItem.title}</div>
                    <button
                      type="button"
                      onClick={() => setSecPreviewItem(null)}
                      className="text-xs font-bold text-rose-600 hover:underline"
                    >
                      إغلاق المعاينة
                    </button>
                  </div>
                  <div className="text-xs leading-loose whitespace-pre-line max-h-48 overflow-y-auto text-[var(--text-secondary)]">
                    {secPreviewItem.fullContent}
                  </div>
                </div>
              )}
            </div>
            )}
          </div>

          {/* 3. Global Popups, Top Notifications, Ticker Speed & UI Tabs Master Control */}
          {(isFounder || devPerms.canManageTicker || devPerms.canManageThemes) && (
          <div className="rounded-2xl border border-sky-500/35 bg-[var(--bg-surface-alt)] p-3.5 sm:p-4 space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <div className="flex items-center gap-2 font-bold text-sm text-[var(--text-primary)]">
                <SlidersHorizontal className="w-4 h-4 shrink-0 text-sky-500" />
                <span>التحكم الشامل بالانبثاقات والتبويبات وسرعة الأشرطة والإشعارات العلوية</span>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
              <label className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 cursor-pointer">
                <span className="font-bold text-[var(--text-primary)]">إظهار إشعارات أعلى الهاتف</span>
                <input
                  type="checkbox"
                  checked={uiReminderCtrl.topNotificationsVisible !== false}
                  onChange={(e) => applyGlobalUiPatch({ topNotificationsVisible: e.target.checked })}
                  className="w-4 h-4 accent-emerald-600"
                />
              </label>

              <label className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 cursor-pointer">
                <span className="font-bold text-[var(--text-primary)]">تفعيل حركات الانبثاق</span>
                <input
                  type="checkbox"
                  checked={!uiReminderCtrl.popupsDisabled}
                  onChange={(e) => applyGlobalUiPatch({ popupsDisabled: !e.target.checked })}
                  className="w-4 h-4 accent-sky-600"
                />
              </label>

              <label className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 cursor-pointer">
                <span className="font-bold text-[var(--text-primary)]">شريط الأخبار بالواجهة</span>
                <input
                  type="checkbox"
                  checked={uiTickerCtrl.showHomeNewsStrip !== false}
                  onChange={(e) => applyGlobalUiPatch(undefined, { showHomeNewsStrip: e.target.checked })}
                  className="w-4 h-4 accent-amber-600"
                />
              </label>

              <label className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 cursor-pointer">
                <span className="font-bold text-[var(--text-primary)]">شريط الأدعية المتحرك</span>
                <input
                  type="checkbox"
                  checked={uiTickerCtrl.showDuas !== false}
                  onChange={(e) => applyGlobalUiPatch(undefined, { showDuas: e.target.checked, enabled: e.target.checked })}
                  className="w-4 h-4 accent-emerald-600"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-1.5">
                <div className="flex items-center justify-between font-bold text-[var(--text-primary)]">
                  <span>سرعة دوران شريط الأخبار والأدعية</span>
                  <span className="text-[var(--accent-primary)]">{uiTickerCtrl.durationSeconds ?? 55} ثانية</span>
                </div>
                <input
                  type="range"
                  min={14}
                  max={90}
                  value={uiTickerCtrl.durationSeconds ?? 55}
                  onChange={(e) =>
                    applyGlobalUiPatch(undefined, {
                      durationSeconds: Number(e.target.value),
                      newsStripDurationSeconds: Number(e.target.value),
                    })
                  }
                  className="w-full accent-[var(--accent-primary)] cursor-pointer"
                />
              </label>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-1.5">
                <div className="font-bold text-[var(--text-primary)]">سرعة الانبثاق والتبويبات</div>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'instant', label: 'فوري' },
                      { id: 'fast', label: 'سريع' },
                      { id: 'normal', label: 'متوسط' },
                      { id: 'slow', label: 'هادئ' },
                    ] as const
                  ).map((sp) => (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => applyGlobalUiPatch({ popupTransitionSpeed: sp.id })}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                        uiReminderCtrl.popupTransitionSpeed === sp.id
                          ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] border-[var(--accent-primary)]'
                          : 'bg-[var(--bg-surface-alt)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                      }`}
                    >
                      {sp.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
          )}

          {/* Live Seat Room Quick Control */}
          <div className="mt-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 font-bold text-sm text-[var(--text-primary)]">
                <Mic className="w-4 h-4 shrink-0 text-[var(--accent-gold)]" />
                <span>
                  {language === 'ar'
                    ? 'غرفة المقاعد الصوتية المباشرة والدردشة الجماعية'
                    : 'Live Audio Seats & Community Chat Room'}
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                {language === 'ar'
                  ? 'فتح الغرفة للمشتركين، قبول طلبات الصعود للمقاعد، أو ضبط القواعد والـ 8 مقاعد من داخل المنصة.'
                  : 'Manage live 8-seat audio room, stage locks, requests, and moderation.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {user && (
                <button
                  type="button"
                  onClick={async () => {
                    await saveLiveSeatRoomConfig('main', user, {
                      title: meetingTitle || 'مجلس الذكر والحوار المفتوح',
                      announcement:
                        meetingDesc ||
                        'غرفة المقاعد الصوتية التفاعلية والدردشة الجماعية بإشراف إدارة التطبيق',
                      seatCount: 8,
                      isLive: true,
                      chatEnabled: true,
                      requestsEnabled: true,
                      themeStyle: 'royal_azure',
                    });
                    setFeedbackMsg(language === 'ar' ? 'تم تفعيل الغرفة المباشرة بنجاح ✓' : 'Live room enabled ✓');
                    onOpenLiveRoom?.();
                  }}
                  className="min-h-[40px] px-4 rounded-xl bg-[var(--accent-gold)] text-white text-xs font-bold cursor-pointer"
                >
                  {language === 'ar' ? 'فتح البث والمقاعد الآن' : 'Start Live Room'}
                </button>
              )}
              {onOpenLiveRoom && (
                <button
                  type="button"
                  onClick={onOpenLiveRoom}
                  className="min-h-[40px] px-4 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-bold cursor-pointer"
                >
                  {language === 'ar' ? 'دخول غرفة المقاعد' : 'Enter Live Room'}
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Super-Admin & Developer Governance Console */}
      {isSuperAdmin && (
        <section className="min-w-0 w-full max-w-full overflow-x-clip rounded-3xl border border-[var(--accent-gold)]/45 bg-[var(--bg-surface)] p-3.5 sm:p-7 shadow-[var(--shadow-card)] space-y-5 sm:space-y-6">
          <div className="flex items-center gap-2.5 border-b border-[var(--border-subtle)] pb-4 min-w-0">
            <ShieldAlert className="w-5 h-5 shrink-0 text-[var(--accent-gold)]" />
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)] break-words">
                {isDeveloper
                  ? language === 'ar'
                    ? 'صلاحيات المطور العليا — المشتركين والمشرفين وقاعدة البيانات'
                    : 'Developer Governance Console'
                  : language === 'ar'
                    ? 'لوحة المشرف العام — إدارة المشتركين والأقسام وقاعدة البيانات'
                    : 'Super Admin Governance Console'}
              </h3>
              <p className="text-xs text-[var(--text-secondary)] break-words">
                {isDeveloper
                  ? language === 'ar'
                    ? `متاح لحساب المطور (${DEVELOPER_EMAIL}) والمشرف العام لمراقبة جميع المشتركين والأقسام وتحديثات التطبيق.`
                    : `Exclusively visible to ${DEVELOPER_EMAIL} and appointed Super Admins.`
                  : language === 'ar'
                    ? 'متاح لحسابك بصلاحية المشرف العام لإدارة الأقسام والمشتركين والخدمات وقاعدة البيانات.'
                    : 'Super Admin governance tools enabled for your account.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start min-w-0">
            {/* Sub-Developer & Moderator Appointment (Founder Exclusive) */}
            {isFounder && (
              <div className="lg:col-span-5 min-w-0 w-full space-y-4">
              <form onSubmit={handleAddModerator} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-3.5 sm:p-4 space-y-3 min-w-0">
                <div className="flex items-center gap-2 font-bold text-sm text-[var(--text-primary)]">
                  <UserPlus className="w-4 h-4 shrink-0 text-[var(--accent-primary)]" />
                  <span>{language === 'ar' ? 'تعيين مطور فرعي (درجة ١ / ٢) أو مشرف' : 'Appoint Sub-Developer / Staff'}</span>
                </div>
                <input
                  type="email"
                  required
                  value={modEmail}
                  onChange={(e) => setModEmail(e.target.value)}
                  placeholder="example@gmail.com"
                  className="w-full min-w-0 min-h-[42px] px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)]"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 min-w-0">
                  <select
                    value={modRole}
                    onChange={(e) => {
                      const nextRole = e.target.value as StaffDirectoryRole;
                      setModRole(nextRole);
                      if (nextRole === 'tier1_developer') setModPerms({ ...TIER1_DEFAULT_PERMS });
                      if (nextRole === 'tier2_developer') setModPerms({ ...TIER2_DEFAULT_PERMS });
                    }}
                    className="w-full min-w-0 min-h-[42px] px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold text-[var(--text-primary)]"
                  >
                    <option value="tier1_developer">مطور فرعي — درجة أولى (صلاحيات واسعة)</option>
                    <option value="tier2_developer">مطور فرعي — درجة ثانية (محتوى وبث)</option>
                    <option value="super_admin">{language === 'ar' ? 'مشرف عام (إدارة خارج قسم المطور)' : 'Super Admin'}</option>
                    <option value="moderator">{language === 'ar' ? 'مشرف (إدارة وإشراف)' : 'Moderator'}</option>
                    <option value="editor">{language === 'ar' ? 'محرر محتوى وتنبيهات' : 'Editor'}</option>
                  </select>
                  <input
                    type="text"
                    value={modNote}
                    onChange={(e) => setModNote(e.target.value)}
                    placeholder={language === 'ar' ? 'ملاحظة أو مهمة' : 'Note'}
                    className="w-full min-w-0 min-h-[42px] px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)]"
                  />
                </div>

                {(modRole === 'tier1_developer' || modRole === 'tier2_developer') && (
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 space-y-1.5">
                    <div className="text-[11px] font-extrabold text-[var(--accent-primary)]">
                      تخصيص صلاحيات المطور الفرعي ({modRole === 'tier1_developer' ? 'درجة أولى' : 'درجة ثانية'}):
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                      {(
                        [
                          { k: 'canManageTicker', l: 'الشريط المتحرك' },
                          { k: 'canBroadcastNotice', l: 'الإعلانات والتنبيهات' },
                          { k: 'canManageContent', l: 'المحتوى والروابط' },
                          { k: 'canManageChannels', l: 'القنوات والغرف' },
                          { k: 'canManageEducation', l: 'التعليم الجزائري' },
                          { k: 'canManageThemes', l: 'الثيمات والمظهر' },
                          { k: 'canManageMembers', l: 'المشتركين والكوينز' },
                          { k: 'canManageOtaUpdates', l: 'تحديثات التطبيق OTA' },
                        ] as const
                      ).map((perm) => (
                        <label key={perm.k} className="flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(modPerms[perm.k])}
                            onChange={(e) =>
                              setModPerms((prev) => ({ ...prev, [perm.k]: e.target.checked }))
                            }
                            className="w-3.5 h-3.5 accent-[var(--accent-primary)]"
                          />
                          <span className="truncate">{perm.l}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={savingMod}
                  className="min-h-[42px] w-full rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-semibold cursor-pointer"
                >
                  {savingMod ? '...' : language === 'ar' ? 'اعتماد الحساب والصلاحيات بالبريد' : 'Grant Role'}
                </button>
              </form>

              <div className="space-y-2">
                <div className="text-xs font-bold text-[var(--text-muted)]">
                  {language === 'ar' ? `المطورون الفرعيون والمشرفون (${moderators.length})` : `Team (${moderators.length})`}
                </div>
                {moderators.map((m) => {
                  const isSubDev = m.role === 'tier1_developer' || m.role === 'tier2_developer';
                  const isEditingThis = editingPermEmail === m.email;
                  return (
                    <div
                      key={m.email}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] px-3.5 py-2.5 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-bold text-[var(--text-primary)] truncate">{m.email}</div>
                          <div className="text-[var(--text-secondary)]">
                            {roleLabel(m.role)}
                            {m.note ? ` · ${m.note}` : ''}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {isSubDev && (
                            <button
                              type="button"
                              onClick={() => {
                                if (isEditingThis) {
                                  setEditingPermEmail(null);
                                } else {
                                  setEditingPermEmail(m.email);
                                  setEditingPermsDraft(
                                    sanitizeDeveloperPermissions(m.permissions, m.role)
                                  );
                                }
                              }}
                              className="px-2 py-1 rounded-lg bg-[var(--accent-soft)] text-[var(--accent-primary)] text-[10px] font-bold cursor-pointer"
                            >
                              {isEditingThis ? 'إغلاق' : 'صلاحيات'}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => removeModeratorEmail(m.email)}
                            className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                            title={language === 'ar' ? 'إلغاء الصلاحية' : 'Revoke'}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      {isSubDev && isEditingThis && (
                        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 space-y-2">
                          <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                            {(
                              [
                                { k: 'canManageTicker', l: 'الشريط المتحرك' },
                                { k: 'canBroadcastNotice', l: 'الإعلانات' },
                                { k: 'canManageContent', l: 'المحتوى' },
                                { k: 'canManageChannels', l: 'القنوات' },
                                { k: 'canManageEducation', l: 'التعليم' },
                                { k: 'canManageThemes', l: 'الثيمات' },
                                { k: 'canManageMembers', l: 'المشتركين' },
                                { k: 'canManageOtaUpdates', l: 'OTA التحديثات' },
                              ] as const
                            ).map((perm) => (
                              <label key={perm.k} className="flex items-center gap-1.5 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={Boolean(editingPermsDraft[perm.k])}
                                  onChange={(e) =>
                                    setEditingPermsDraft((prev) => ({
                                      ...prev,
                                      [perm.k]: e.target.checked,
                                    }))
                                  }
                                  className="w-3.5 h-3.5 accent-[var(--accent-primary)]"
                                />
                                <span className="truncate">{perm.l}</span>
                              </label>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={async () => {
                              await updateModeratorEmailPermissions(
                                m.email,
                                m.role as 'tier1_developer' | 'tier2_developer',
                                editingPermsDraft
                              );
                              setEditingPermEmail(null);
                              showToast('تم تحديث صلاحيات المطور الفرعي بنجاح ✓');
                            }}
                            className="w-full py-1.5 rounded-lg bg-emerald-600 text-white text-[11px] font-bold cursor-pointer"
                          >
                            حفظ الصلاحيات المخصصة
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
            )}

            {/* Subscribers Directory */}
            {(isFounder || devPerms.canManageMembers) && (
            <div className={`${isFounder ? 'lg:col-span-7' : 'lg:col-span-12'} min-w-0 w-full space-y-3`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-sm text-[var(--text-primary)]">
                  <Users className="w-4 h-4 text-[var(--accent-primary)]" />
                  <span>
                    {language === 'ar'
                      ? `سجل المشتركين المسجلين (${subscribers.length})`
                      : `Registered Subscribers (${subscribers.length})`}
                  </span>
                </div>
              </div>
              <div className="space-y-2 max-h-[420px] overflow-y-auto pe-1">
                {subscribers.map((sub) => (
                  <div
                    key={sub.uid}
                    className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="font-bold text-xs sm:text-sm text-[var(--text-primary)] truncate">
                        {sub.displayName || sub.email}
                      </div>
                      <div className="text-[11px] text-[var(--text-secondary)] truncate">
                        {sub.email} · {language === 'ar' ? 'أذكار:' : 'Dhikr:'} {sub.totalDhikr} ·{' '}
                        {language === 'ar' ? 'صفحات:' : 'Pages:'} {sub.quranPages} ·{' '}
                        {language === 'ar' ? 'الكوينز:' : 'Coins:'} <strong>{sub.coins ?? 0}</strong> ·{' '}
                        {language === 'ar' ? 'الرصيد:' : 'Cash:'} <strong>{sub.cashBalance ?? 0} د.ج</strong> ·{' '}
                        {language === 'ar' ? 'دخول:' : 'Logins:'} {sub.loginCount}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          updateSubscriberStatusOrRole(sub.uid, {
                            coins: (sub.coins ?? 100) + 100,
                            lastActivityLabel: 'منحة المطور: +100 كوينز',
                          })
                        }
                        className="min-h-[34px] px-2 py-1 rounded-xl bg-amber-500/20 border border-amber-500/45 text-amber-700 text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer"
                        title={language === 'ar' ? 'منح +100 كوينز' : 'Grant +100 coins'}
                      >
                        <Coins className="w-3 h-3" />
                        <span>+100</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateSubscriberStatusOrRole(sub.uid, {
                            coins: (sub.coins ?? 100) + 500,
                            lastActivityLabel: 'منحة المطور: +500 كوينز',
                          })
                        }
                        className="min-h-[34px] px-2 py-1 rounded-xl bg-amber-500/25 border border-amber-500/50 text-amber-800 text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer"
                        title={language === 'ar' ? 'منح +500 كوينز' : 'Grant +500 coins'}
                      >
                        <Coins className="w-3 h-3" />
                        <span>+500</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const prevCash = sub.cashBalance ?? 0;
                          updateSubscriberStatusOrRole(sub.uid, {
                            coins: (sub.coins ?? 100) + 1000,
                            cashBalance: prevCash + 1000,
                            lastActivityLabel: 'منحة المطور: +1000 د.ج و +1000 كوينز',
                          });
                        }}
                        className="min-h-[34px] px-2.5 py-1 rounded-xl bg-emerald-600 text-white text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer"
                        title={language === 'ar' ? 'منح +1000 د.ج مال و +1000 كوينز' : 'Grant +1000 DZD & coins'}
                      >
                        <span>+1000 د.ج</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateSubscriberStatusOrRole(sub.uid, {
                            coins: Math.max(200, (sub.coins ?? 100) * 2),
                            lastActivityLabel: 'مضاعفة رصيد الكوينز ×2 من المطور',
                          })
                        }
                        className="min-h-[34px] px-2 py-1 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer"
                        title={language === 'ar' ? 'مضاعفة كوينز ×2' : 'Multiply coins x2'}
                      >
                        <span>×2 كوينز</span>
                      </button>
                      <select
                        value={sub.role}
                        onChange={(e) =>
                          updateSubscriberStatusOrRole(sub.uid, {
                            role: e.target.value as AccessRole,
                          })
                        }
                        className="min-h-[36px] px-2 py-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11px] font-semibold text-[var(--text-primary)]"
                      >
                        <option value="subscriber">{language === 'ar' ? 'مشترك' : 'Subscriber'}</option>
                        <option value="editor">{language === 'ar' ? 'عضو / محرر' : 'Member / Editor'}</option>
                        <option value="moderator">{language === 'ar' ? 'مشرف' : 'Moderator'}</option>
                        <option value="super_admin">{language === 'ar' ? 'مشرف عام' : 'Super Admin'}</option>
                      </select>
                      <select
                        value={sub.status}
                        onChange={(e) =>
                          updateSubscriberStatusOrRole(sub.uid, {
                            status: e.target.value as SubscriberRecord['status'],
                          })
                        }
                        className="min-h-[36px] px-2.5 py-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11px] font-semibold text-[var(--text-primary)]"
                      >
                        <option value="active">{language === 'ar' ? 'نشط' : 'Active'}</option>
                        <option value="muted">{language === 'ar' ? 'كتم المشاركات' : 'Muted'}</option>
                        <option value="suspended">{language === 'ar' ? 'موقوف' : 'Suspended'}</option>
                      </select>
                    </div>
                  </div>
                ))}
                {subscribers.length === 0 && (
                  <div className="p-6 text-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs text-[var(--text-muted)]">
                    {language === 'ar'
                      ? 'سيظهر هنا كل مشترك يسجل دخوله في التطبيق للتحكم بحسابه.'
                      : 'Signed-in subscribers will appear here automatically.'}
                  </div>
                )}
              </div>
            </div>
            )}
          </div>

          {/* Developer FeatureFlags + Login Logs Grid (Developer Exclusive) */}
          {isDeveloper && (
          <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 pt-4 border-t border-[var(--border-subtle)] items-start min-w-0">
            {/* Feature Flags & Maintenance Banner */}
            <form
              onSubmit={handleSaveFeatureFlags}
              className="lg:col-span-6 min-w-0 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-3.5 sm:p-4 space-y-3"
            >
              <div className="flex items-center gap-2 font-bold text-sm text-[var(--text-primary)]">
                <SlidersHorizontal className="w-4 h-4 shrink-0 text-[var(--accent-primary)]" />
                <span>{language === 'ar' ? 'إدارة المزايا والشريط الإداري (Feature Flags)' : 'Live Feature Flags'}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs min-w-0">
                {(
                  [
                    { key: 'liveRoomsEnabled', label: language === 'ar' ? 'غرف البث والمقاعد' : 'Live Rooms' },
                    { key: 'competitionsEnabled', label: language === 'ar' ? 'المسابقات الدينية' : 'Competitions' },
                    { key: 'jobsEnabled', label: language === 'ar' ? 'بوابة التوظيف' : 'Jobs Portal' },
                    { key: 'weatherRadarEnabled', label: language === 'ar' ? 'رادار الطقس الحي' : 'Weather Radar' },
                    { key: 'radioTvEnabled', label: language === 'ar' ? 'القنوات والإذاعات' : 'TV & Radio' },
                    { key: 'gamesEnabled', label: language === 'ar' ? 'الألعاب الفكرية' : 'Games Arcade' },
                    { key: 'kidsEnabled', label: language === 'ar' ? 'ركن الأطفال' : 'Kids Corner' },
                    { key: 'directChatEnabled', label: language === 'ar' ? 'الدردشة الخاصة' : 'Direct Chat' },
                  ] as const
                ).map((item) => (
                  <label
                    key={item.key}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 cursor-pointer"
                  >
                    <span className="font-semibold text-[var(--text-primary)]">{item.label}</span>
                    <input
                      type="checkbox"
                      checked={Boolean(flagsDraft[item.key])}
                      onChange={(e) =>
                        setFlagsDraft((prev) => ({ ...prev, [item.key]: e.target.checked }))
                      }
                      className="w-4 h-4 accent-[var(--accent-primary)]"
                    />
                  </label>
                ))}
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[var(--text-secondary)] mb-1">
                  {language === 'ar' ? 'شريط تنبيه الصيانة / الإعلان العلوي:' : 'Global Maintenance Banner:'}
                </label>
                <input
                  type="text"
                  value={flagsDraft.maintenanceBanner}
                  onChange={(e) =>
                    setFlagsDraft((prev) => ({ ...prev, maintenanceBanner: e.target.value }))
                  }
                  placeholder={language === 'ar' ? 'اتركه فارغاً للإخفاء أو اكتب تنبيهاً للمشتركين...' : 'Optional banner message...'}
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)]"
                />
              </div>
              <button
                type="submit"
                disabled={savingFlags}
                className="min-h-[42px] w-full rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {savingFlags ? '...' : language === 'ar' ? 'حفظ ونشر حالة المزايا الآن' : 'Publish Feature Flags'}
              </button>
            </form>

            {/* Real-Time Login Logs */}
            <div className="lg:col-span-6 min-w-0 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-3.5 sm:p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-sm text-[var(--text-primary)]">
                  <History className="w-4 h-4 text-[var(--accent-gold)]" />
                  <span>{language === 'fr' ? `Journal d'accès (${loginLogs.length})` : `سجل دخول المستخدمين والمطور (${loginLogs.length})`}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] font-bold">
                  <span className="px-2 py-0.5 rounded-lg bg-amber-500/15 text-amber-600">
                    {language === 'fr' ? 'Développeur' : 'المطور'}: {loginLogs.filter((l) => l.portalMode === 'developer').length}
                  </span>
                  <span className="px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-600">
                    {language === 'fr' ? 'Membres' : 'المشتركون'}: {loginLogs.filter((l) => l.portalMode !== 'developer').length}
                  </span>
                </div>
              </div>
              <div className="max-h-[300px] overflow-y-auto space-y-2 pe-1">
                {loginLogs.map((log) => {
                  const tsSec = (log.createdAt as { seconds?: number } | undefined)?.seconds;
                  const timeStr = tsSec ? new Date(tsSec * 1000).toLocaleString(language === 'fr' ? 'fr-FR' : 'ar-DZ', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }) : '';
                  return (
                    <div
                      key={log.id}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-[var(--text-primary)] truncate">
                          {log.displayName || log.email}
                        </div>
                        <div className="text-[11px] text-[var(--text-secondary)] truncate">
                          {log.email} · {log.activityLabel} {timeStr ? `· ${timeStr}` : ''}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-bold shrink-0 ${
                          log.portalMode === 'developer'
                            ? 'bg-amber-500/20 text-amber-600'
                            : 'bg-emerald-500/15 text-emerald-600'
                        }`}
                      >
                        {log.portalMode === 'developer'
                          ? language === 'fr' ? 'Portail Dév' : 'بوابة المطور'
                          : language === 'fr' ? 'Membre' : 'مشترك'}
                      </span>
                    </div>
                  );
                })}
                {loginLogs.length === 0 && (
                  <div className="p-5 text-center text-xs text-[var(--text-muted)]">
                    {language === 'fr' ? 'Aucune connexion enregistrée.' : 'لا توجد عمليات دخول مسجلة في هذه الجلسة بعد.'}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 1. Monitoring Servers Health Panel */}
          <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold text-sm text-[var(--text-primary)]">
                <Server className="w-4 h-4 text-emerald-500" />
                <span>{language === 'ar' ? 'خوادم المراقبة وفحص المنظومة الحية' : 'Live Monitoring Servers'}</span>
              </div>
              <button
                type="button"
                onClick={() => void runServerHealthProbe(true)}
                className="min-h-[36px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${serverChecks.apiStatus === 'checking' ? 'animate-spin' : ''}`} />
                <span>{language === 'ar' ? `فحص الآن (${serverChecks.checkedAt})` : 'Ping Servers'}</span>
              </button>
            </div>
            <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs min-w-0">
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-3 space-y-1 min-w-0">
                <div className="text-[11px] text-[var(--text-muted)] flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5 text-emerald-500" />
                  <span>خادم البث والأخبار (API)</span>
                </div>
                <div className={`font-extrabold ${serverChecks.apiStatus === 'online' ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {serverChecks.apiStatus === 'online'
                    ? `متصل ✓ (${serverChecks.latencyMs ?? 0}ms)`
                    : serverChecks.apiStatus === 'checking'
                      ? 'جارٍ الفحص...'
                      : 'استجابة جزئية'}
                </div>
              </div>
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-3 space-y-1">
                <div className="text-[11px] text-[var(--text-muted)]">قاعدة البيانات الفورية</div>
                <div className={`font-extrabold ${serverChecks.firestoreConnected ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {serverChecks.firestoreConnected ? 'متزامنة لحظياً ✓' : 'غير متصلة'}
                </div>
              </div>
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-3 space-y-1">
                <div className="text-[11px] text-[var(--text-muted)]">محرك الصوت والبث DSP</div>
                <div className={`font-extrabold ${serverChecks.audioEngineReady ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {serverChecks.audioEngineReady ? 'جاهز للعمل ✓' : 'قيد الانتظار'}
                </div>
              </div>
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-3 space-y-1">
                <div className="text-[11px] text-[var(--text-muted)]">خدمة العمل دون اتصال (SW)</div>
                <div className={`font-extrabold ${serverChecks.swActive ? 'text-emerald-600' : 'text-slate-500'}`}>
                  {serverChecks.swActive ? 'نشطة ✓' : 'وضع المعاينة'}
                </div>
              </div>
            </div>
          </div>
          </>
          )}

          {/* 2. Section Enable/Disable (Developer + Super Admin) + OTA App Updates (Developer) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-4 border-t border-[var(--border-subtle)] items-start min-w-0">
            {/* Section Enable/Disable Controls */}
            <div className={`${isDeveloper ? 'lg:col-span-5' : 'lg:col-span-12'} min-w-0 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-3.5 sm:p-4 space-y-3`}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-sm text-[var(--text-primary)] min-w-0">
                  <Layers className="w-4 h-4 shrink-0 text-[var(--accent-primary)]" />
                  <span className="truncate">{language === 'ar' ? 'إضافة وإيقاف الأقسام فوراً' : 'Section Visibility'}</span>
                </div>
                {savingSections && <span className="text-[11px] text-[var(--accent-primary)]">...</span>}
              </div>
              <div className="max-h-[290px] overflow-y-auto space-y-1.5 pe-1">
                {DEVELOPER_SECTION_CONTROLS.map((sec) => {
                  const isDisabled = disabledSectionIds.includes(sec.id);
                  return (
                    <label
                      key={sec.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs cursor-pointer"
                    >
                      <span className={`font-semibold ${isDisabled ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'}`}>
                        {language === 'ar' ? sec.labelAr : sec.labelEn}
                      </span>
                      <input
                        type="checkbox"
                        checked={!isDisabled}
                        onChange={() => void handleToggleSectionControl(sec.id)}
                        className="w-4 h-4 accent-[var(--accent-primary)]"
                      />
                    </label>
                  );
                })}
              </div>
            </div>

            {/* OTA App Update Publisher (Founder or Permitted Tier 1 Sub-Dev) */}
            {(isFounder || devPerms.canManageOtaUpdates) && (
            <form
              onSubmit={handleSaveAppUpdate}
              className="lg:col-span-7 min-w-0 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-3.5 sm:p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-sm text-[var(--text-primary)]">
                  <Rocket className="w-4 h-4 text-[var(--accent-gold)]" />
                  <span>{language === 'ar' ? 'إرسال تحديث وإصدار للتطبيق (OTA)' : 'OTA App Update Publisher'}</span>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={appUpdateDraft.isActive}
                    onChange={(e) => setAppUpdateDraft((prev) => ({ ...prev, isActive: e.target.checked }))}
                    className="w-4 h-4 accent-emerald-600"
                  />
                  <span className={appUpdateDraft.isActive ? 'text-emerald-600' : 'text-[var(--text-muted)]'}>
                    {appUpdateDraft.isActive ? 'تفعيل شريط التحديث الآن' : 'إخفاء الشريط'}
                  </span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 min-w-0">
                <input
                  type="text"
                  value={appUpdateDraft.version}
                  onChange={(e) => setAppUpdateDraft((prev) => ({ ...prev, version: e.target.value }))}
                  placeholder="رقم الإصدار (2.6.0)"
                  className="w-full min-w-0 min-h-[40px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold text-[var(--text-primary)]"
                />
                <input
                  type="text"
                  value={appUpdateDraft.headline}
                  onChange={(e) => setAppUpdateDraft((prev) => ({ ...prev, headline: e.target.value }))}
                  placeholder="عنوان التحديث الرئيسي..."
                  className="w-full min-w-0 sm:col-span-2 min-h-[40px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)]"
                />
              </div>

              <textarea
                rows={2}
                value={appUpdateDraft.notes}
                onChange={(e) => setAppUpdateDraft((prev) => ({ ...prev, notes: e.target.value }))}
                placeholder="ملخص المزايا والإصلاحات الجديدة في هذا التحديث..."
                className="w-full min-w-0 p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)]"
              />

              {/* App Package Uploader & Direct Release URL for Member One-Click Update */}
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-2.5 min-w-0 max-w-full">
                <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)] min-w-0">
                    <Upload className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
                    <span className="break-words">{language === 'ar' ? 'رفع حزمة التحديث أو ملف التطبيق ليحدّثه الأعضاء بالنقر' : 'Upload Update Package / Release URL'}</span>
                  </div>
                  <label className="min-h-[34px] px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer max-w-full whitespace-normal text-center">
                    <Upload className="w-3.5 h-3.5 shrink-0" />
                    <span>{uploadingPackage ? 'جاري الرفع...' : 'اختيار ورفع ملف (.apk / .zip / .html)'}</span>
                    <input
                      type="file"
                      accept=".apk,.zip,.aab,.json,.html,.webmanifest"
                      disabled={uploadingPackage}
                      onChange={(e) => {
                        const f = e.target.files?.[0] || null;
                        void handleUploadAppPackage(f);
                        e.currentTarget.value = '';
                      }}
                      className="hidden"
                    />
                  </label>
                </div>

                {(appUpdateDraft.packageFileName || appUpdateDraft.downloadUrl) && (
                  <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-[var(--accent-soft)] text-[11px]">
                    <div className="flex items-center gap-1.5 font-bold text-[var(--accent-primary)] min-w-0">
                      <Download className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">
                        {appUpdateDraft.packageFileName || 'حزمة تحديث جاهزة للتنزيل'}
                        {appUpdateDraft.packageSizeLabel ? ` (${appUpdateDraft.packageSizeLabel})` : ''}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setAppUpdateDraft((prev) => ({
                          ...prev,
                          downloadUrl: '',
                          packageFileName: '',
                          packageSizeLabel: '',
                        }))
                      }
                      className="text-rose-600 font-bold hover:underline cursor-pointer shrink-0"
                    >
                      إزالة الحزمة
                    </button>
                  </div>
                )}

                <input
                  type="text"
                  dir="ltr"
                  value={appUpdateDraft.downloadUrl || ''}
                  onChange={(e) => setAppUpdateDraft((prev) => ({ ...prev, downloadUrl: e.target.value }))}
                  placeholder="/api/app-update/download/... أو رابط تحميل APK / التحديث المباشر"
                  className="w-full min-h-[36px] px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-[11px] text-[var(--text-primary)]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={appUpdateDraft.forceRefresh}
                    onChange={(e) => setAppUpdateDraft((prev) => ({ ...prev, forceRefresh: e.target.checked }))}
                    className="w-4 h-4 accent-[var(--accent-gold)]"
                  />
                  <span>إلزامية التحديث وتنظيف الكاش</span>
                </label>
                <button
                  type="submit"
                  disabled={savingUpdate}
                  className="min-h-[40px] px-5 rounded-xl bg-[var(--accent-gold)] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  {savingUpdate ? '...' : 'حفظ ونشر إشعار التحديث'}
                </button>
              </div>

              {serverUpdateHistory.length > 0 && (
                <div className="pt-2 border-t border-[var(--border-subtle)] space-y-1.5 min-w-0">
                  <div className="text-[11px] font-bold text-[var(--text-muted)]">
                    سجل الإصدارات المحفوظة في قاعدة التحديثات ({serverUpdateHistory.length}):
                  </div>
                  <div className="flex flex-wrap gap-1.5 max-w-full">
                    {serverUpdateHistory.slice(0, 8).map((item, idx) => (
                      <span
                        key={item.releaseId || `${item.version}-${idx}`}
                        className="inline-flex items-center gap-1.5 max-w-full px-2.5 py-1 rounded-lg text-[10px] font-bold border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                      >
                        <span className="truncate max-w-[200px] sm:max-w-xs">
                          v{item.version} · {item.packageFileName || item.headline}
                        </span>
                        {item.releaseId && (
                          <button
                            type="button"
                            onClick={async () => {
                              const r = await fetch(`/api/app-update/release/${encodeURIComponent(item.releaseId!)}`, {
                                method: 'DELETE',
                              });
                              if (r.ok) {
                                const d = (await r.json()) as { history?: typeof serverUpdateHistory };
                                if (Array.isArray(d.history)) setServerUpdateHistory(d.history);
                              }
                            }}
                            title="حذف النسخة"
                            className="text-rose-500 hover:text-rose-700 font-black cursor-pointer shrink-0"
                          >
                            ×
                          </button>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </form>
            )}
          </div>

          {/* 3. Full Dedication Plaque Live Editor (Developer Exclusive) */}
          {isDeveloper && (
          <form
            onSubmit={handleSaveDedication}
            className="rounded-2xl border border-[var(--accent-gold)]/45 bg-[var(--gold-soft)]/50 p-3.5 sm:p-4 space-y-3.5 min-w-0 max-w-full"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold text-sm text-[var(--text-primary)]">
                <Heart className="w-4 h-4 text-[var(--accent-gold)]" />
                <span>
                  {language === 'ar'
                    ? 'التحكم الكامل بلوحة الصدقة الجارية والإهداء (النص والحجم والإطار والألوان)'
                    : 'Full Dedication Plaque Editor'}
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  setDedicationDraft({
                    badgeText: DEFAULT_DEDICATION_CONFIG.badgeText || 'إهداء ووقف خيري',
                    headline: DEFAULT_DEDICATION_CONFIG.headline,
                    body: DEFAULT_DEDICATION_CONFIG.body,
                    subline: DEFAULT_DEDICATION_CONFIG.subline,
                    fontScale: DEFAULT_DEDICATION_CONFIG.fontScale || 'md',
                    fontFamily: DEFAULT_DEDICATION_CONFIG.fontFamily || 'amiri',
                    frameStyle: DEFAULT_DEDICATION_CONFIG.frameStyle || 'gold_royal',
                    cardWidth: DEFAULT_DEDICATION_CONFIG.cardWidth || 'standard',
                    accentColor: DEFAULT_DEDICATION_CONFIG.accentColor || '#D97706',
                  })
                }
                className="text-[11px] font-bold text-[var(--accent-primary)] hover:underline cursor-pointer"
              >
                استعادة الصيغة والتنسيق الافتراضي
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[var(--text-secondary)]">الشارة العلوية</label>
                <input
                  type="text"
                  value={dedicationDraft.badgeText || ''}
                  onChange={(e) => setDedicationDraft((prev) => ({ ...prev, badgeText: e.target.value }))}
                  placeholder="مثال: إهداء ووقف خيري"
                  className="w-full min-h-[40px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold text-[var(--text-primary)]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[var(--text-secondary)]">العنوان الزخرفي</label>
                <input
                  type="text"
                  value={dedicationDraft.headline}
                  onChange={(e) => setDedicationDraft((prev) => ({ ...prev, headline: e.target.value }))}
                  placeholder="العنوان الرئيسي للوحة"
                  className="w-full min-h-[40px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold text-[var(--text-primary)]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[var(--text-secondary)]">السطر السفلي (الدعاء)</label>
                <input
                  type="text"
                  value={dedicationDraft.subline}
                  onChange={(e) => setDedicationDraft((prev) => ({ ...prev, subline: e.target.value }))}
                  placeholder="السطر السفلي"
                  className="w-full min-h-[40px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-[var(--text-secondary)]">
                النص الرئيسي الكامل للوحة (تغيير هذا النص يستبدل النص الكامل في الواجهة)
              </label>
              <textarea
                rows={3}
                value={dedicationDraft.body}
                onChange={(e) => setDedicationDraft((prev) => ({ ...prev, body: e.target.value }))}
                placeholder="اكتب نص الإهداء والصدقة الجارية كاملاً..."
                className="w-full p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs leading-relaxed text-[var(--text-primary)]"
              />
            </div>

            {/* Frame, Width, Font Family, Font Size & Color controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 min-w-0">
              <div className="space-y-1 min-w-0">
                <label className="text-[11px] font-bold text-[var(--text-secondary)]">حجم الخط</label>
                <select
                  value={dedicationDraft.fontScale || 'md'}
                  onChange={(e) =>
                    setDedicationDraft((prev) => ({
                      ...prev,
                      fontScale: e.target.value as 'sm' | 'md' | 'lg' | 'xl',
                    }))
                  }
                  className="w-full min-w-0 min-h-[38px] px-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--text-primary)]"
                >
                  <option value="sm">صغير (Small)</option>
                  <option value="md">متوسط (Medium)</option>
                  <option value="lg">كبير (Large)</option>
                  <option value="xl">بارز جداً (XL)</option>
                </select>
              </div>

              <div className="space-y-1 min-w-0">
                <label className="text-[11px] font-bold text-[var(--text-secondary)]">نوع الخط العربي</label>
                <select
                  value={dedicationDraft.fontFamily || 'amiri'}
                  onChange={(e) => setDedicationDraft((prev) => ({ ...prev, fontFamily: e.target.value }))}
                  className="w-full min-w-0 min-h-[38px] px-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--text-primary)]"
                >
                  {ARABIC_FONT_OPTIONS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label.ar} ({f.id})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1 min-w-0">
                <label className="text-[11px] font-bold text-[var(--text-secondary)]">نمط الإطار الزخرفي (١٠ إطارات)</label>
                <select
                  value={dedicationDraft.frameStyle || 'gold_royal'}
                  onChange={(e) =>
                    setDedicationDraft((prev) => ({
                      ...prev,
                      frameStyle: e.target.value as DedicationFrameStyle,
                    }))
                  }
                  className="w-full min-w-0 min-h-[38px] px-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--text-primary)]"
                >
                  <option value="gold_royal">١. إطار ملكي مذهب ومضيء</option>
                  <option value="emerald_andalusi">٢. إطار زمردي أندلسي</option>
                  <option value="sapphire_glass">٣. زجاجي ياقوتي حديث</option>
                  <option value="classic_minimal">٤. كلاسيكي هادئ</option>
                  <option value="ottoman_marble">٥. رخام عثماني مزخرف</option>
                  <option value="moroccan_zellij">٦. زليج مغاربي هندسي</option>
                  <option value="kaaba_kiswah">٧. كسوة الكعبة (ذهبي على أسود فاخر)</option>
                  <option value="crescent_starlight">٨. هلال وأنجم ليلية مضيئة</option>
                  <option value="parchment_calligraphy">٩. رقعة خط عربي معتقة</option>
                  <option value="alhambra_palace">١٠. زخارف قصر الحمراء الملكية</option>
                </select>
              </div>

              <div className="space-y-1 min-w-0">
                <label className="text-[11px] font-bold text-[var(--text-secondary)]">عرض وحجم اللوحة</label>
                <select
                  value={dedicationDraft.cardWidth || 'standard'}
                  onChange={(e) =>
                    setDedicationDraft((prev) => ({
                      ...prev,
                      cardWidth: e.target.value as DedicationCardWidth,
                    }))
                  }
                  className="w-full min-w-0 min-h-[38px] px-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--text-primary)]"
                >
                  <option value="compact">مضغوط متمركز (Compact)</option>
                  <option value="standard">قياسي متوازن (Standard)</option>
                  <option value="wide">عريض موسّع (Wide)</option>
                  <option value="full">كامل العرض (Full Width)</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--text-secondary)]">
                  <Palette className="w-3.5 h-3.5" />
                  <span>لون الإطار والزخرفة:</span>
                </span>
                {['#D97706', '#059669', '#0284C7', '#7C3AED', '#B91C1C'].map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setDedicationDraft((prev) => ({ ...prev, accentColor: hex }))}
                    className={`w-6 h-6 rounded-full border-2 cursor-pointer transition-transform ${
                      (dedicationDraft.accentColor || '#D97706').toLowerCase() === hex.toLowerCase()
                        ? 'scale-110 border-[var(--text-primary)]'
                        : 'border-white/70'
                    }`}
                    style={{ backgroundColor: hex }}
                    aria-label={hex}
                  />
                ))}
                <input
                  type="color"
                  value={dedicationDraft.accentColor || '#D97706'}
                  onChange={(e) => setDedicationDraft((prev) => ({ ...prev, accentColor: e.target.value }))}
                  className="w-8 h-7 rounded border border-[var(--border-subtle)] bg-transparent cursor-pointer"
                />
              </div>

              <button
                type="submit"
                disabled={savingDedication}
                className="min-h-[40px] px-5 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {savingDedication ? '...' : 'اعتماد ونشر اللوحة للجميع'}
              </button>
            </div>

            {/* Live Miniature Plaque Preview */}
            <div className="rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-2">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--text-muted)]">
                <Eye className="w-3.5 h-3.5" />
                <span>معاينة حية للوحة قبل النشر ({dedicationDraft.cardWidth || 'standard'} · {dedicationDraft.fontScale || 'md'})</span>
              </div>
              <div
                className="rounded-2xl px-4 py-3 text-center mx-auto"
                style={{
                  maxWidth:
                    dedicationDraft.cardWidth === 'compact'
                      ? '28rem'
                      : dedicationDraft.cardWidth === 'wide'
                      ? '56rem'
                      : dedicationDraft.cardWidth === 'full'
                      ? '100%'
                      : '42rem',
                  border: `2px solid ${dedicationDraft.accentColor || '#D97706'}`,
                  background:
                    dedicationDraft.frameStyle === 'emerald_andalusi'
                      ? 'linear-gradient(135deg, rgba(16,185,129,0.14), rgba(5,150,105,0.06))'
                      : dedicationDraft.frameStyle === 'sapphire_glass'
                      ? 'linear-gradient(135deg, rgba(14,165,233,0.14), rgba(37,99,235,0.07))'
                      : dedicationDraft.frameStyle === 'classic_minimal'
                      ? 'var(--bg-surface-alt)'
                      : dedicationDraft.frameStyle === 'ottoman_marble'
                      ? 'linear-gradient(135deg, rgba(241,245,249,0.92), rgba(226,232,240,0.68))'
                      : dedicationDraft.frameStyle === 'moroccan_zellij'
                      ? 'repeating-linear-gradient(45deg, rgba(14,116,144,0.08) 0 12px, rgba(217,119,6,0.07) 12px 24px)'
                      : dedicationDraft.frameStyle === 'kaaba_kiswah'
                      ? 'linear-gradient(135deg, #090D16 0%, #171717 100%)'
                      : dedicationDraft.frameStyle === 'crescent_starlight'
                      ? 'linear-gradient(135deg, #0F172A 0%, #1E1B4B 100%)'
                      : dedicationDraft.frameStyle === 'parchment_calligraphy'
                      ? 'linear-gradient(135deg, #FEF6E4 0%, #F5E6C4 100%)'
                      : dedicationDraft.frameStyle === 'alhambra_palace'
                      ? 'linear-gradient(135deg, rgba(180,83,9,0.14), rgba(190,18,60,0.08))'
                      : `linear-gradient(135deg, color-mix(in srgb, var(--bg-surface) 92%, ${dedicationDraft.accentColor || '#D97706'} 10%), color-mix(in srgb, var(--bg-surface-alt) 90%, var(--accent-primary) 10%))`,
                  color:
                    dedicationDraft.frameStyle === 'kaaba_kiswah' || dedicationDraft.frameStyle === 'crescent_starlight'
                      ? '#F8FAFC'
                      : undefined,
                }}
              >
                {dedicationDraft.badgeText && (
                  <div
                    className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold mb-1"
                    style={{
                      backgroundColor: `color-mix(in srgb, ${dedicationDraft.accentColor || '#D97706'} 16%, transparent)`,
                      color: dedicationDraft.accentColor || '#D97706',
                    }}
                  >
                    {dedicationDraft.badgeText}
                  </div>
                )}
                <div className="text-xs font-extrabold" style={{ color: dedicationDraft.accentColor || '#D97706' }}>
                  ✦ {dedicationDraft.headline} ✦
                </div>
                <p
                  dir="rtl"
                  className={`mt-1 leading-relaxed whitespace-pre-line ${
                    dedicationDraft.fontScale === 'sm'
                      ? 'text-xs'
                      : dedicationDraft.fontScale === 'lg'
                      ? 'text-base'
                      : dedicationDraft.fontScale === 'xl'
                      ? 'text-lg'
                      : 'text-sm'
                  }`}
                  style={{
                    color: 'var(--text-primary)',
                    fontFamily: getArabicFontCss((dedicationDraft.fontFamily || 'amiri') as ArabicFontFamily),
                  }}
                >
                  {dedicationDraft.body}
                </p>
                {dedicationDraft.subline && (
                  <div
                    className="text-[11px] font-semibold mt-1"
                    style={{
                      color: 'var(--accent-primary)',
                      fontFamily: getArabicFontCss((dedicationDraft.fontFamily || 'amiri') as ArabicFontFamily),
                    }}
                  >
                    {dedicationDraft.subline}
                  </div>
                )}
              </div>
            </div>
          </form>
          )}

          {/* 4. Developer & Super Admin Full Live Server Database Control Center */}
          <div className="rounded-2xl border border-sky-500/35 bg-[var(--bg-surface-alt)] p-3.5 sm:p-5 space-y-4 min-w-0 max-w-full">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[var(--text-primary)]">
                <Database className="w-4 h-4 text-sky-500 shrink-0" />
                <span>
                  {language === 'ar'
                    ? 'قاعدة البيانات الشاملة والتحكم الفوري بجداول التطبيق (Server & Cloud DB)'
                    : 'Full App Database Control Center'}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    void loadDbCollections();
                    void loadDbCollectionData(selectedDbKey);
                  }}
                  className="min-h-[34px] px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${dbLoading ? 'animate-spin' : ''}`} />
                  <span>تحديث</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportDbJson}
                  className="min-h-[34px] px-3 rounded-xl bg-emerald-600 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>تصدير نسخة JSON</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowRawJson((v) => !v)}
                  className="min-h-[34px] px-3 rounded-xl bg-slate-800 text-amber-300 text-[11px] font-bold cursor-pointer"
                >
                  {showRawJson ? 'عرض الجدول' : 'محرر JSON المباشر'}
                </button>
              </div>
            </div>

            {/* Collection Switcher Pills */}
            <div className="flex flex-wrap gap-1.5">
              {dbCollections.map((col) => {
                const active = selectedDbKey === col.key;
                return (
                  <button
                    key={col.key}
                    type="button"
                    onClick={() => setSelectedDbKey(col.key)}
                    className={`min-h-[34px] px-3 rounded-xl text-[11px] font-bold border inline-flex items-center gap-1.5 cursor-pointer transition ${
                      active
                        ? 'bg-sky-600 text-white border-sky-500'
                        : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                    }`}
                  >
                    <span>{col.labelAr}</span>
                    <span className="px-1.5 py-0.5 rounded-md bg-black/15 text-[10px] tabular-nums">{col.count}</span>
                  </button>
                );
              })}
            </div>

            {/* Quick Add Public Benefit Service Form */}
            <form
              onSubmit={handleAddCommunityService}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-2.5 min-w-0 w-full"
            >
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-[var(--accent-primary)] min-w-0">
                <Plus className="w-4 h-4 shrink-0" />
                <span className="truncate">إضافة خدمة أو مبادرة جديدة مباشرة إلى «تطبيقات خدمة الناس والمجتمع»</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 min-w-0">
                <input
                  type="text"
                  value={svcTitle}
                  onChange={(e) => setSvcTitle(e.target.value)}
                  placeholder="عنوان الخدمة (مثال: قافلة طبية مجانية)"
                  className="w-full min-w-0 sm:col-span-2 min-h-[36px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs text-[var(--text-primary)]"
                />
                <select
                  value={svcCategory}
                  onChange={(e) => setSvcCategory(e.target.value as typeof svcCategory)}
                  className="w-full min-w-0 min-h-[36px] px-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs font-bold text-[var(--text-primary)]"
                >
                  <option value="health">صحة وطوارئ</option>
                  <option value="civic">إدارية ومدنية</option>
                  <option value="family">أسرة وتكافل</option>
                  <option value="agriculture">فلاحة ومواسم</option>
                  <option value="education">تعليم وتكوين</option>
                </select>
                <input
                  type="text"
                  value={svcWilaya}
                  onChange={(e) => setSvcWilaya(e.target.value)}
                  placeholder="النطاق (مثال: تبسة / الكل)"
                  className="w-full min-w-0 min-h-[36px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs text-[var(--text-primary)]"
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-2 min-w-0">
                <input
                  type="text"
                  value={svcDesc}
                  onChange={(e) => setSvcDesc(e.target.value)}
                  placeholder="وصف الخدمة والتوجيه العملي للناس..."
                  className="w-full flex-1 min-w-0 min-h-[36px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs text-[var(--text-primary)]"
                />
                <input
                  type="text"
                  value={svcContact}
                  onChange={(e) => setSvcContact(e.target.value)}
                  placeholder="رقم / جهة التواصل"
                  className="w-full min-w-0 sm:w-44 min-h-[36px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs text-[var(--text-primary)]"
                />
                <button
                  type="submit"
                  disabled={dbLoading}
                  className="min-h-[36px] px-4 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer shrink-0"
                >
                  حفظ ونشر للناس
                </button>
              </div>
            </form>

            {/* Search or Raw JSON Editor */}
            {showRawJson ? (
              <div className="space-y-2">
                <textarea
                  dir="ltr"
                  rows={10}
                  value={rawJsonDraft}
                  onChange={(e) => setRawJsonDraft(e.target.value)}
                  className="w-full p-3 rounded-xl border border-[var(--border-subtle)] bg-slate-950 text-emerald-300 font-mono text-[11px] leading-relaxed"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => void handleSaveRawJsonDb()}
                    className="min-h-[38px] px-4 rounded-xl bg-sky-600 text-white text-xs font-bold cursor-pointer"
                  >
                    حفظ تعديلات JSON مباشرة على الخادم
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="relative max-w-sm">
                  <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                  <input
                    type="search"
                    value={dbSearch}
                    onChange={(e) => setDbSearch(e.target.value)}
                    placeholder="ابحث داخل السجلات الحالية..."
                    className="w-full min-h-[36px] ps-9 pe-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)]"
                  />
                </div>

                {Array.isArray(dbPayload) ? (
                  <div className="max-h-[280px] overflow-y-auto space-y-1.5 pe-1">
                    {dbPayload
                      .filter((row) =>
                        !dbSearch.trim()
                          ? true
                          : JSON.stringify(row).toLowerCase().includes(dbSearch.trim().toLowerCase())
                      )
                      .slice(0, 60)
                      .map((rawRow, idx) => {
                        const row = (rawRow || {}) as Record<string, unknown>;
                        const rowId = String(row.id || row.uid || row.roomId || row.releaseId || idx);
                        const rowTitle = String(
                          row.title || row.displayName || row.roomTitle || row.headline || row.email || rowId
                        );
                        const rowSub = String(
                          row.description || row.email || row.wilayaScope || row.notes || row.updatedAt || ''
                        );
                        return (
                          <div
                            key={`${rowId}-${idx}`}
                            className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="font-bold text-[var(--text-primary)] truncate">{rowTitle}</div>
                              {rowSub && <div className="text-[10px] text-[var(--text-muted)] truncate">{rowSub}</div>}
                            </div>
                            <button
                              type="button"
                              onClick={() => void handleDeleteDbRow(selectedDbKey, rowId)}
                              className="p-1.5 rounded-lg bg-rose-500/10 text-rose-600 hover:bg-rose-500/20 cursor-pointer shrink-0"
                              title="حذف السجل"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    {dbPayload.length === 0 && (
                      <div className="text-center py-6 text-xs text-[var(--text-muted)]">
                        لا توجد سجلات في هذا الجدول حالياً.
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="max-h-[260px] overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs space-y-1.5">
                    {Object.entries((dbPayload || {}) as Record<string, unknown>).map(([k, v]) => (
                      <div
                        key={k}
                        className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)]/60 pb-1.5 last:border-b-0"
                      >
                        <span className="font-bold text-[var(--accent-primary)] truncate">{k}</span>
                        <span className="text-[11px] text-[var(--text-secondary)] truncate max-w-[60%]">
                          {typeof v === 'object' ? JSON.stringify(v).slice(0, 90) : String(v)}
                        </span>
                        {selectedDbKey === 'rooms-state' && (
                          <button
                            type="button"
                            onClick={() => void handleDeleteDbRow(selectedDbKey, k)}
                            className="p-1 rounded-lg bg-rose-500/10 text-rose-600 cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
