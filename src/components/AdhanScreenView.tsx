import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowRight,
  Bell,
  CalendarPlus,
  Check,
  CheckCircle2,
  Download,
  Film,
  Image as ImageIcon,
  Loader2,
  Maximize2,
  Mic,
  Minimize2,
  Play,
  Radio,
  Search,
  Smartphone,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import {
  AdhanWallpaperItem,
  Language,
  MuezzinEntry,
  MuezzinRegionId,
  PrayerNameKey,
} from '../types';
import { ADHAN_WALLPAPERS, MUEZZINS_100 } from '../data/adhanAndWallpapers';
import {
  ADHAN_WALLPAPER_SYNC_EVENT,
  MOSQUE_BG_SYNC_EVENT,
  loadMosqueBgConfig,
  mapAdhanStyleToMotionEffect,
  saveMosqueBgConfig,
} from '../data/mosqueBackgrounds';
import {
  AdhanAnimatedBackdrop,
  LIVE_ADHAN_SCENES,
  LIVE_ADHAN_SCENE_STORAGE_KEY,
  LiveAdhanSceneId,
  getLiveAdhanScene,
  loadSavedLiveAdhanSceneId,
} from './AdhanAnimatedBackdrop';
import { formatDigits, stripTashkeel } from '../data/adhkar';
import {
  clearCustomMedia,
  getCustomMediaErrorAr,
  saveCustomMediaFile,
  useCustomMedia,
} from '../utils/customMediaStore';
import {
  ADHAN_LINES_FAJR,
  ADHAN_LINES_REGULAR,
  AdhanPlaybackState,
  getAudioContextState,
  playPreAdhanChime,
  stopAdhanPlayback,
  subscribeAdhanAudio,
  toggleMuezzinAdhan,
  unlockAdhanAudioContext,
} from '../utils/adhanAudio';
import { getEffectiveVolume, updateAudioVolumeSettings } from '../utils/audioVolume';
import { loadAdhanAlertConfig, saveAdhanAlertConfig } from '../utils/adhanAlertConfig';
import {
  downloadAnimatedWallpaperWebm,
  downloadWallpaperPng,
} from '../utils/wallpaperExport';
import { getTebessaTimeString } from './TebessaClockBadge';
import { AdhanPhoneSetupModal } from './AdhanPhoneSetupModal';
import {
  enableAdhanWebPush,
  getWebPushStatus,
  sendTestAdhanWebPush,
} from '../utils/webPushClient';
import { downloadPrayerTimesAlarmCalendar } from '../utils/prayerCalendarExport';
import { ImeSafeSearchInput } from './ImeSafeSearchInput';

export const GLOBAL_LIVE_BG_STORAGE_KEY = 'zad_live_bg_wallpaper_v1';
export const GLOBAL_LIVE_BG_EVENT = 'zad-live-bg-changed';

export interface GlobalLiveBgPayload {
  id: string;
  imageUrl?: string;
  videoUrl?: string;
  gradientColors: [string, string, string];
  accentColor: string;
  animationStyle: AdhanWallpaperItem['animationStyle'];
  title: string;
}

function broadcastGlobalLiveBg(payload: GlobalLiveBgPayload) {
  try {
    localStorage.setItem(GLOBAL_LIVE_BG_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage quota errors
  }
  window.dispatchEvent(new CustomEvent(GLOBAL_LIVE_BG_EVENT, { detail: payload }));
}

interface AdhanScreenViewProps {
  language: Language;
  livePrayerTimings: Record<PrayerNameKey, string> | null;
  prayerNotifPrefs?: Partial<Record<Exclude<PrayerNameKey, 'Sunrise'>, boolean>>;
  cityLabel?: string;
  bgAdhanEnabled?: boolean;
  onToggleBgAdhan?: () => void;
  onTestBgAdhanOverlay?: () => void;
  initialPanel?: 'stage' | 'muezzins' | 'wallpapers' | 'setup';
  panelNonce?: number;
}

export const AdhanScreenView: React.FC<AdhanScreenViewProps> = ({
  language,
  livePrayerTimings,
  prayerNotifPrefs,
  cityLabel,
  bgAdhanEnabled = true,
  onToggleBgAdhan,
  onTestBgAdhanOverlay,
  initialPanel = 'stage',
  panelNonce = 0,
}) => {
  const [selectedWallpaperId, setSelectedWallpaperId] = useState<string>(() => {
    return localStorage.getItem('maalem_adhan_wallpaper') || ADHAN_WALLPAPERS[0].id;
  });
  const [customWallpaperUrl, setCustomWallpaperUrl] = useState<string>(() => {
    return localStorage.getItem('maalem_adhan_custom_wallpaper') || '';
  });
  const customAdhanMedia = useCustomMedia('adhan_bg_v1');
  const [mediaFeedback, setMediaFeedback] = useState<string | null>(null);
  const [liveSceneId, setLiveSceneId] = useState<LiveAdhanSceneId>(() => loadSavedLiveAdhanSceneId());
  const [motionOverride, setMotionOverride] = useState<'auto' | AdhanWallpaperItem['animationStyle']>('auto');
  const [syncedNotice, setSyncedNotice] = useState(false);
  const [adhanSubView, setAdhanSubView] = useState<'none' | 'muezzins' | 'wallpapers'>(() =>
    initialPanel === 'muezzins' ? 'muezzins' : initialPanel === 'wallpapers' ? 'wallpapers' : 'none'
  );
  const [adhanVolPct, setAdhanVolPct] = useState<number>(() => Math.round(getEffectiveVolume('adhan') * 100));
  const [defaultMuezzinId, setDefaultMuezzinId] = useState<string>(() => {
    const saved = localStorage.getItem('maalem_default_muezzin');
    if (saved && MUEZZINS_100.some((m) => m.id === saved)) return saved;
    return (MUEZZINS_100.find((m) => m.city.en === 'Tebessa') ?? MUEZZINS_100[0]).id;
  });
  const [notifPerm, setNotifPerm] = useState<string>(() =>
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported'
  );
  const [audioCtxState, setAudioCtxState] = useState<string>(() => getAudioContextState());
  const [phoneTestFeedback, setPhoneTestFeedback] = useState<string | null>(null);
  const [phoneSetupModalOpen, setPhoneSetupModalOpen] = useState<boolean>(initialPanel === 'setup');
  const [pushSubscribed, setPushSubscribed] = useState(false);
  const [pushSupported, setPushSupported] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);
  const [regionFilter, setRegionFilter] = useState<MuezzinRegionId>('all');
  const [muezzinQuery, setMuezzinQuery] = useState('');
  const [isFajrAdhan, setIsFajrAdhan] = useState(false);
  const [preferAuthenticVoice, setPreferAuthenticVoice] = useState(true);
  const [isFullscreenStage, setIsFullscreenStage] = useState(false);
  const [includeClockInExport, setIncludeClockInExport] = useState(true);
  const [exportProgress, setExportProgress] = useState<{
    id: string;
    kind: 'png' | 'video';
    pct: number;
  } | null>(null);
  const [tebessaClock, setTebessaClock] = useState(getTebessaTimeString);
  const [playback, setPlayback] = useState<AdhanPlaybackState>({
    playingMuezzinId: null,
    status: 'idle',
    lineIndex: 0,
    mode: 'voice',
    errorMsg: null,
  });

  const handleEnablePhoneNotifications = async () => {
    unlockAdhanAudioContext();
    playPreAdhanChime();
    setAudioCtxState(getAudioContextState());
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const res = await Notification.requestPermission();
        setNotifPerm(res);
        if (res === 'granted') {
          const title = language === 'ar' ? 'تم تفعيل أذان وإشعارات المعالم بنجاح' : 'Adhan & Notifications Enabled';
          const body =
            language === 'ar'
              ? 'ستصلك تنبيهات الأذان ومواقيت الصلاة الآن تلقائياً.'
              : 'Prayer notifications and Adhan alerts are now active.';
          try {
            if ('serviceWorker' in navigator) {
              const reg = await navigator.serviceWorker.ready;
              await reg.showNotification(title, { body, dir: language === 'ar' ? 'rtl' : 'ltr', lang: language });
            } else {
              new Notification(title, { body });
            }
          } catch {
            try {
              new Notification(title, { body });
            } catch {
              // ignore notification error
            }
          }
          setPhoneTestFeedback(
            language === 'ar'
              ? 'ممتاز! تم فتح الصوت وإرسال إشعار تجريبي إلى هاتفك.'
              : 'Notifications & Audio unlocked successfully!'
          );
        } else {
          setPhoneTestFeedback(
            language === 'ar'
              ? 'تم فتح الصوت، يرجى السماح بالإشعارات من أيقونة القفل في شريط المتصفح أو إعدادات الهاتف.'
              : 'Audio unlocked. Please allow notifications in browser/phone settings.'
          );
        }
      } catch {
        setPhoneTestFeedback(
          language === 'ar' ? 'تم فتح مشغل الصوت التلقائي في التطبيق.' : 'Audio playback unlocked.'
        );
      }
    }
  };

  useEffect(() => {
    const unsub = subscribeAdhanAudio(setPlayback);
    void getWebPushStatus().then((st) => {
      setPushSupported(st.supported);
      setPushSubscribed(st.subscribed);
    });
    return () => {
      unsub();
    };
  }, []);

  // Pause 1-second clock tick whenever a full-screen portal (Muezzins / Wallpapers) is open
  // so background re-renders never interfere with Android Gboard Arabic IME typing or scrolling.
  useEffect(() => {
    if (adhanSubView !== 'none') return;
    setTebessaClock(getTebessaTimeString());
    const timer = window.setInterval(() => {
      setTebessaClock(getTebessaTimeString());
    }, 1000);
    return () => {
      window.clearInterval(timer);
    };
  }, [adhanSubView]);

  useEffect(() => {
    if (!panelNonce) return;
    if (initialPanel === 'muezzins') {
      setPhoneSetupModalOpen(false);
      setAdhanSubView('muezzins');
    } else if (initialPanel === 'wallpapers') {
      setPhoneSetupModalOpen(false);
      setAdhanSubView('wallpapers');
    } else if (initialPanel === 'setup') {
      setAdhanSubView('none');
      setPhoneSetupModalOpen(true);
    } else {
      setPhoneSetupModalOpen(false);
      setAdhanSubView('none');
    }
  }, [initialPanel, panelNonce]);

  useEffect(() => {
    if (adhanSubView === 'none' || typeof document === 'undefined') return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [adhanSubView]);

  const handleEnableWebPush = async () => {
    if (pushBusy) return;
    setPushBusy(true);
    try {
      const selectedMuezzin =
        MUEZZINS_100.find((m) => m.id === defaultMuezzinId) ?? MUEZZINS_100[0];
      const res = await enableAdhanWebPush({
        timings: livePrayerTimings,
        enabledPrayers: prayerNotifPrefs,
        cityLabel: cityLabel || 'الجزائر',
        muezzinName: selectedMuezzin.name[language] || selectedMuezzin.name.ar,
      });
      if (res.ok) {
        setPushSubscribed(true);
        setNotifPerm(
          typeof window !== 'undefined' && 'Notification' in window
            ? Notification.permission
            : 'granted'
        );
        const testOk = await sendTestAdhanWebPush();
        setPhoneTestFeedback(
          testOk
            ? language === 'ar'
              ? 'تم تفعيل إشعارات الخلفية Web Push وإرسال إشعار تجريبي إلى هاتفك!'
              : 'Web Push enabled and test alert sent!'
            : language === 'ar'
              ? 'تم تفعيل إشعارات الخلفية Web Push بنجاح وجدولة مواقيت صلاتك.'
              : 'Web Push enabled and prayer times scheduled.'
        );
      } else {
        setPhoneTestFeedback(res.error || 'تعذر تفعيل إشعارات الخلفية.');
      }
    } finally {
      setPushBusy(false);
    }
  };

  const handleTestWebPush = async () => {
    if (pushBusy) return;
    setPushBusy(true);
    try {
      const ok = await sendTestAdhanWebPush();
      setPhoneTestFeedback(
        ok
          ? language === 'ar'
            ? 'تم إرسال إشعار أذان تجريبي عبر الخادم — اضغط عليه لفتح شاشة الأذان وسماع الصوت.'
            : 'Test push notification sent!'
          : 'تعذر إرسال الإشعار التجريبي.'
      );
    } finally {
      setPushBusy(false);
    }
  };

  const handleDownloadIcsAlarm = () => {
    if (!livePrayerTimings) {
      setPhoneTestFeedback(
        language === 'ar'
          ? 'انتظر لحظة حتى يتم تحميل مواقيت الصلاة الحالية ثم أعد المحاولة.'
          : 'Waiting for prayer timings to load.'
      );
      return;
    }
    const count = downloadPrayerTimesAlarmCalendar({
      timings: livePrayerTimings,
      cityLabel: cityLabel || 'الجزائر',
      days: 30,
      preAlertMinutes: 0,
      enabledPrayers: prayerNotifPrefs,
    });
    setPhoneTestFeedback(
      language === 'ar'
        ? `تم تنزيل ملف منبّه الصلاة لـ 30 يوماً (${count} تنبيه). افتحه وأضفه إلى تقويم الهاتف ليرن حتى بدون إنترنت أو بعد إغلاق التطبيق تماماً.`
        : `Downloaded 30-day prayer alarm calendar (${count} events).`
    );
  };

  useEffect(() => {
    try {
      localStorage.setItem('maalem_adhan_wallpaper', selectedWallpaperId);
    } catch {
      // ignore
    }
  }, [selectedWallpaperId]);

  const selectDefaultMuezzin = (id: string) => {
    stopAdhanPlayback();
    setDefaultMuezzinId(id);
    try {
      localStorage.setItem('maalem_default_muezzin', id);
      const currentCfg = loadAdhanAlertConfig();
      saveAdhanAlertConfig({ ...currentCfg, defaultMuezzinId: id });
      window.dispatchEvent(new CustomEvent('maalem-default-muezzin-changed', { detail: id }));
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem('maalem_default_muezzin', defaultMuezzinId);
    } catch {
      // ignore
    }
  }, [defaultMuezzinId]);

  useEffect(() => {
    const onAdhanSync = (ev: Event) => {
      const detail = (ev as CustomEvent<{ motionStyle?: AdhanWallpaperItem['animationStyle'] }>).detail;
      if (detail?.motionStyle) {
        setMotionOverride(detail.motionStyle);
      }
    };
    window.addEventListener(ADHAN_WALLPAPER_SYNC_EVENT, onAdhanSync);
    return () => window.removeEventListener(ADHAN_WALLPAPER_SYNC_EVENT, onAdhanSync);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LIVE_ADHAN_SCENE_STORAGE_KEY, liveSceneId);
    } catch {
      // ignore
    }
  }, [liveSceneId]);

  const activeLiveScene = useMemo(() => getLiveAdhanScene(liveSceneId), [liveSceneId]);

  const activeWallpaper = useMemo(() => {
    const resolvedCustomUrl = customAdhanMedia?.objectUrl || customWallpaperUrl;
    if (selectedWallpaperId === 'custom_adhan_upload' && resolvedCustomUrl) {
      return {
        id: 'custom_adhan_upload',
        title: { ar: customAdhanMedia?.kind === 'video' ? 'خلفية الفيديو الحية' : 'خلفيتي المخصصة', fr: 'Fond personnalisé', en: 'My Backdrop' },
        subtitle: { ar: customAdhanMedia?.name || 'وسائط مرفوعة', fr: 'Média importé', en: 'Custom uploaded backdrop' },
        aspect: '9:16' as const,
        imageUrl: resolvedCustomUrl,
        isVideo: customAdhanMedia?.kind === 'video',
        gradientColors: ['#09152B', '#143A5E', '#B48332'] as [string, string, string],
        accentColor: '#FDE047',
        animationStyle: 'stars' as const,
      };
    }
    const base = ADHAN_WALLPAPERS.find((w) => w.id === selectedWallpaperId) ?? ADHAN_WALLPAPERS[0];
    return { ...base, isVideo: false };
  }, [selectedWallpaperId, customWallpaperUrl, customAdhanMedia]);

  const effectiveAnimationStyle: AdhanWallpaperItem['animationStyle'] =
    motionOverride === 'auto' ? activeWallpaper.animationStyle : motionOverride;

  const syncAdhanEffectToHome = () => {
    const prev = loadMosqueBgConfig();
    const mapped = mapAdhanStyleToMotionEffect(effectiveAnimationStyle);
    const next = { ...prev, motionEffect: mapped };
    saveMosqueBgConfig(next);
    window.dispatchEvent(new CustomEvent(MOSQUE_BG_SYNC_EVENT, { detail: next }));
    setSyncedNotice(true);
    window.setTimeout(() => setSyncedNotice(false), 2600);
  };

  const activeMuezzin = useMemo(() => {
    const playingMatch = playback.playingMuezzinId
      ? MUEZZINS_100.find((m) => m.id === playback.playingMuezzinId)
      : null;
    if (playingMatch) return playingMatch;
    return MUEZZINS_100.find((m) => m.id === defaultMuezzinId) ?? MUEZZINS_100[0];
  }, [playback.playingMuezzinId, defaultMuezzinId]);

  const filteredMuezzins = useMemo(() => {
    const q = stripTashkeel(muezzinQuery);
    return MUEZZINS_100.filter((m) => {
      if (regionFilter !== 'all' && m.region !== regionFilter) return false;
      if (!q) return true;
      return stripTashkeel(
        `${m.name.ar} ${m.name.fr} ${m.name.en} ${m.mosque.ar} ${m.mosque.en} ${m.city.ar} ${m.city.fr} ${m.city.en} ${m.country.ar} ${m.maqam}`
      ).includes(q);
    });
  }, [regionFilter, muezzinQuery]);

  const adhanLines = isFajrAdhan ? ADHAN_LINES_FAJR : ADHAN_LINES_REGULAR;
  const activeAdhanLine = adhanLines[playback.lineIndex % adhanLines.length];

  const handleDownloadPng = async (wp: AdhanWallpaperItem) => {
    setExportProgress({ id: wp.id, kind: 'png', pct: 40 });
    await downloadWallpaperPng(
      wp,
      language,
      includeClockInExport ? tebessaClock.time : undefined
    );
    setExportProgress(null);
  };

  const applyWallpaperEverywhere = (wp: AdhanWallpaperItem, videoUrl?: string) => {
    setSelectedWallpaperId(wp.id);
    setMotionOverride(wp.animationStyle);
    try {
      localStorage.setItem('maalem_adhan_wallpaper', wp.id);
    } catch {
      // ignore
    }
    const prev = loadMosqueBgConfig();
    const mapped = mapAdhanStyleToMotionEffect(wp.animationStyle);
    const next = { ...prev, motionEffect: mapped };
    saveMosqueBgConfig(next);
    window.dispatchEvent(new CustomEvent(MOSQUE_BG_SYNC_EVENT, { detail: next }));
    broadcastGlobalLiveBg({
      id: wp.id,
      imageUrl: wp.imageUrl,
      videoUrl,
      gradientColors: wp.gradientColors,
      accentColor: wp.accentColor,
      animationStyle: wp.animationStyle,
      title: wp.title[language] || wp.title.ar,
    });
    setMediaFeedback(
      language === 'ar'
        ? `تم دمج واعتماد الخلفية الحية «${wp.title.ar}» تلقائياً على كامل التطبيق ✓`
        : `Live wallpaper "${wp.title[language]}" integrated across the app ✓`
    );
    window.setTimeout(() => setMediaFeedback(null), 3600);
  };

  const handleDownloadAnimated = async (wp: AdhanWallpaperItem) => {
    setExportProgress({ id: wp.id, kind: 'video', pct: 5 });
    const res = await downloadAnimatedWallpaperWebm(
      wp,
      language,
      includeClockInExport ? tebessaClock.time : undefined,
      (pct) => setExportProgress({ id: wp.id, kind: 'video', pct })
    );
    setExportProgress(null);
    // Automatically integrate the downloaded animated wallpaper into the Adhan screen & app background
    applyWallpaperEverywhere(wp);
    if (res === 'webm' || res === 'svg') {
      setSyncedNotice(true);
      window.setTimeout(() => setSyncedNotice(false), 3000);
    }
  };

  const regionCounts = useMemo(() => {
    const counts: Record<MuezzinRegionId, number> = {
      all: MUEZZINS_100.length,
      haramain: 0,
      algeria_maghreb: 0,
      egypt_sham: 0,
      turkey_europe: 0,
      gulf: 0,
      global: 0,
    };
    MUEZZINS_100.forEach((m) => {
      counts[m.region] = (counts[m.region] || 0) + 1;
    });
    return counts;
  }, []);

  const regions: { id: MuezzinRegionId; label: Record<Language, string> }[] = [
    { id: 'all', label: { ar: `الكل (${formatDigits(regionCounts.all)})`, fr: `Tous (${regionCounts.all})`, en: `All (${regionCounts.all})` } },
    { id: 'haramain', label: { ar: `الحرمان الشريفان (${formatDigits(regionCounts.haramain)})`, fr: `Haramain (${regionCounts.haramain})`, en: `Haramain (${regionCounts.haramain})` } },
    { id: 'algeria_maghreb', label: { ar: `الجزائر والمغرب العربي (${formatDigits(regionCounts.algeria_maghreb)})`, fr: `Algérie & Maghreb (${regionCounts.algeria_maghreb})`, en: `Algeria & Maghreb (${regionCounts.algeria_maghreb})` } },
    { id: 'egypt_sham', label: { ar: `الأقصى والشام والأردن (${formatDigits(regionCounts.egypt_sham)})`, fr: `Al-Aqsa & Cham (${regionCounts.egypt_sham})`, en: `Aqsa & Sham (${regionCounts.egypt_sham})` } },
    { id: 'turkey_europe', label: { ar: `تركيا وأوروبا (${formatDigits(regionCounts.turkey_europe)})`, fr: `Turquie & Europe (${regionCounts.turkey_europe})`, en: `Turkey & Europe (${regionCounts.turkey_europe})` } },
    { id: 'gulf', label: { ar: `الخليج العربي (${formatDigits(regionCounts.gulf)})`, fr: `Golfe (${regionCounts.gulf})`, en: `Gulf (${regionCounts.gulf})` } },
    { id: 'global', label: { ar: `آسيا وإفريقيا والعالم (${formatDigits(regionCounts.global)})`, fr: `Monde (${regionCounts.global})`, en: `Global (${regionCounts.global})` } },
  ];

  const tLocal = {
    ar: {
      stageTitle: 'شاشة الأذان التفاعلية — توقيت تبسة',
      playAdhan: 'تشغيل الأذان',
      stopAdhan: 'إيقاف الأذان',
      fajrToggle: 'أذان الفجر (الصلاة خير من النوم)',
      authenticVoiceToggle: 'صوت المؤذن الأصيل',
      fullscreenBtn: 'ملء الشاشة',
      exitFullscreen: 'تصغير',
      wallpapersTitle: 'خلفيات إسلامية متحركة قابلة للتنزيل',
      wallpapersSub: 'اختر الخلفية لشاشة الأذان أو نزّلها بدقة عالية (PNG) أو فيديو متحرك (WebM) لهاتفك',
      includeClock: 'تضمين ساعة تبسة على الخلفية عند التنزيل',
      useBackdrop: 'اعتماد لشاشة الأذان',
      selectedBackdrop: 'معتمدة للشاشة',
      downloadPng: 'تنزيل صورة HD',
      downloadVideo: 'تنزيل متحركة (WebM)',
      muezzinsTitle: `مكتبة ${formatDigits(MUEZZINS_100.length)} صوتاً معتمداً للمؤذنين`,
      muezzinsSub: 'نخبة المؤذنين الرسميين من المسجد الحرام والنبوي وتبسة والجزائر والأقصى ودمشق وإسطنبول والخليج بنبرات ومقامات متمايزة',
      searchMuezzin: 'ابحث باسم المؤذن أو المسجد أو المدينة أو المقام...',
      setDefault: 'تعيين افتراضياً',
      isDefault: 'المؤذن الافتراضي',
      playBtn: 'استماع',
      stopBtn: 'إيقاف',
      loadingBtn: 'جاري التحميل',
    },
    fr: {
      stageTitle: 'Écran d’Adhan Interactif — Heure de Tébessa',
      playAdhan: 'Lancer l’Adhan',
      stopAdhan: 'Arrêter l’Adhan',
      fajrToggle: 'Adhan du Fajr',
      authenticVoiceToggle: 'Voix authentique du Muezzin',
      fullscreenBtn: 'Plein écran',
      exitFullscreen: 'Réduire',
      wallpapersTitle: 'Fonds d’écran islamiques animés téléchargeables',
      wallpapersSub: 'Prévisualisez les animations et téléchargez en image HD (PNG) ou vidéo animée (WebM)',
      includeClock: 'Inclure l’heure de Tébessa lors du téléchargement',
      useBackdrop: 'Appliquer à l’écran',
      selectedBackdrop: 'Actif sur l’écran',
      downloadPng: 'Image HD',
      downloadVideo: 'Animé (WebM)',
      muezzinsTitle: `Répertoire authentifié de ${MUEZZINS_100.length} Muezzins`,
      muezzinsSub: 'Muezzins officiels de La Mecque, Médine, Tébessa, Alger, Al-Aqsa, Damas, Istanbul et du monde',
      searchMuezzin: 'Rechercher un muezzin, mosquée, ville ou maqam...',
      setDefault: 'Par défaut',
      isDefault: 'Muezzin par défaut',
      playBtn: 'Écouter',
      stopBtn: 'Stop',
      loadingBtn: 'Chargement',
    },
    en: {
      stageTitle: 'Interactive Adhan Screen — Tebessa Time',
      playAdhan: 'Play Adhan',
      stopAdhan: 'Stop Adhan',
      fajrToggle: 'Fajr Adhan Wording',
      authenticVoiceToggle: 'Authentic Muezzin Voice',
      fullscreenBtn: 'Fullscreen',
      exitFullscreen: 'Exit Fullscreen',
      wallpapersTitle: 'Downloadable Animated Islamic Wallpapers',
      wallpapersSub: 'Preview animated backdrops for your Adhan display and download HD PNG or animated WebM video',
      includeClock: 'Stamp live Tebessa clock on exported wallpaper',
      useBackdrop: 'Use on Adhan Screen',
      selectedBackdrop: 'Active Backdrop',
      downloadPng: 'HD Image',
      downloadVideo: 'Animated Video',
      muezzinsTitle: `Curated Directory of ${MUEZZINS_100.length} Mosque Muezzins`,
      muezzinsSub: 'Official Muezzins from Makkah, Madinah, Tebessa, Algiers, Al-Aqsa, Damascus & Istanbul with distinct vocal profiles',
      searchMuezzin: 'Search muezzin, mosque, city, or maqam...',
      setDefault: 'Set Default',
      isDefault: 'Default Voice',
      playBtn: 'Play',
      stopBtn: 'Stop',
      loadingBtn: 'Loading',
    },
  }[language];

  const isPlayingCurrent =
    playback.playingMuezzinId === activeMuezzin.id && playback.status !== 'idle';

  return (
    <section className="space-y-6">
      {/* 1. Compact Above-the-Fold Live Adhan Screen & All Shortcuts (Zero Scroll) */}
      <div
        className={`${
          isFullscreenStage
            ? 'fixed inset-0 z-50 rounded-none p-5 sm:p-10'
            : 'relative rounded-3xl p-4 sm:p-6'
        } overflow-hidden flex flex-col justify-between text-white transition-all`}
        style={{
          backgroundColor: '#07111F',
          border: isFullscreenStage ? 'none' : '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        {/* Live Photographic Cinema Backdrop or User Uploaded Video */}
        {selectedWallpaperId === 'custom_adhan_upload' && activeWallpaper.imageUrl && activeWallpaper.isVideo ? (
          <>
            <video
              src={activeWallpaper.imageUrl}
              autoPlay
              loop
              muted
              playsInline
              className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
            />
            <AdhanAnimatedBackdrop sceneId={liveSceneId} hidePhotoLayer />
          </>
        ) : (
          <AdhanAnimatedBackdrop sceneId={liveSceneId} />
        )}

        {/* Top Bar on Adhan Stage */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2.5">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-amber-200 truncate">
              {tLocal.stageTitle}
              {cityLabel ? ` · ${cityLabel}` : ''}
            </div>
            <div className="text-[11px] sm:text-xs text-white/85 mt-0.5 truncate">
              {activeMuezzin.name[language]} · {activeMuezzin.mosque[language]} · {activeMuezzin.maqam}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[11px] text-white/80 whitespace-nowrap">
              {notifPerm === 'granted'
                ? language === 'ar'
                  ? 'الإشعارات مفعّلة'
                  : 'Alerts On'
                : language === 'ar'
                  ? 'بانتظار الإذن'
                  : 'Alerts Off'}
              {' · '}
              {pushSubscribed
                ? language === 'ar'
                  ? 'الخلفية متصلة'
                  : 'Push Ready'
                : language === 'ar'
                  ? audioCtxState === 'running'
                    ? 'الصوت جاهز'
                    : 'اضغط للتفعيل'
                  : audioCtxState}
            </span>
            <button
              type="button"
              onClick={() => setIsFullscreenStage((v) => !v)}
              className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 bg-black/35 hover:bg-black/50 backdrop-blur-md text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              {isFullscreenStage ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              <span className="hidden sm:inline">{isFullscreenStage ? tLocal.exitFullscreen : tLocal.fullscreenBtn}</span>
            </button>
          </div>
        </div>

        {/* Center Live Clock + Active Adhan Wording + Prayer Times */}
        <div className="relative z-10 my-2.5 sm:my-4 text-center space-y-1.5">
          <div
            dir="ltr"
            className="text-3xl sm:text-5xl font-mono font-bold tabular-nums tracking-wider drop-shadow-md"
          >
            {tebessaClock.time}
          </div>

          <p
            dir="rtl"
            className="font-arabic-serif text-lg sm:text-2xl font-bold text-amber-200 leading-snug drop-shadow"
          >
            {activeAdhanLine}
          </p>

          {livePrayerTimings && (
            <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 text-[11px] sm:text-xs text-white/90 tabular-nums">
              {(
                [
                  { k: 'Fajr', ar: 'الفجر' },
                  { k: 'Dhuhr', ar: 'الظهر' },
                  { k: 'Asr', ar: 'العصر' },
                  { k: 'Maghrib', ar: 'المغرب' },
                  { k: 'Isha', ar: 'العشاء' },
                ] as const
              ).map(({ k, ar }, idx) => (
                <React.Fragment key={k}>
                  {idx > 0 && <span aria-hidden="true" className="text-white/40">·</span>}
                  <span>
                    {language === 'ar' ? ar : k}{' '}
                    <strong className="font-mono">{formatDigits(livePrayerTimings[k])}</strong>
                  </span>
                </React.Fragment>
              ))}
            </div>
          )}
        </div>

        {/* Bottom All-in-One Adhan Shortcut Bar & Live Scene Selector (NO SCROLLING) */}
        <div className="relative z-10 space-y-2.5 pt-3 border-t border-white/15">
          {adhanVolPct <= 5 && (
            <button
              type="button"
              onClick={() => {
                updateAudioVolumeSettings({ masterVolume: 95, adhanVolume: 100, isMuted: false });
                setAdhanVolPct(95);
                unlockAdhanAudioContext();
                setPhoneTestFeedback('تم رفع صوت الأذان إلى 95% بنجاح ✓');
              }}
              className="w-full min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white cursor-pointer"
            >
              صوت الأذان مكتوم أو منخفض جداً — اضغط هنا لرفع الصوت فوراً
            </button>
          )}
          {/* Primary Adhan Actions Right Inside the Screen */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (getEffectiveVolume('adhan') <= 0.01) {
                  updateAudioVolumeSettings({ masterVolume: 95, adhanVolume: 100, isMuted: false });
                  setAdhanVolPct(95);
                }
                void toggleMuezzinAdhan(activeMuezzin, {
                  isFajr: isFajrAdhan,
                  preferAuthenticVoice,
                  repeatCount: 1,
                });
              }}
              className="min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors whitespace-nowrap cursor-pointer"
            >
              {playback.status === 'loading' && isPlayingCurrent ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : isPlayingCurrent ? (
                <Square className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
              <span>{isPlayingCurrent ? tLocal.stopAdhan : tLocal.playAdhan}</span>
            </button>

            {onToggleBgAdhan && (
              <button
                type="button"
                role="switch"
                aria-checked={bgAdhanEnabled}
                onClick={onToggleBgAdhan}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                  bgAdhanEnabled
                    ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                    : 'bg-black/40 hover:bg-black/55 text-white border border-white/20'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {bgAdhanEnabled
                    ? language === 'ar' ? 'الأذان التلقائي مفعّل' : 'Auto Adhan On'
                    : language === 'ar' ? 'تفعيل الأذان التلقائي' : 'Enable Auto Adhan'}
                </span>
              </button>
            )}

            <button
              type="button"
              disabled={pushBusy}
              onClick={() => {
                if (!pushSupported) {
                  void handleEnablePhoneNotifications();
                } else if (pushSubscribed) {
                  void handleTestWebPush();
                } else {
                  void handleEnableWebPush();
                }
              }}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60 ${
                pushSubscribed
                  ? 'bg-teal-600 hover:bg-teal-500 text-white'
                  : 'bg-white/18 hover:bg-white/28 text-white backdrop-blur-md'
              }`}
            >
              <Bell className="w-4 h-4" />
              <span>
                {pushBusy
                  ? language === 'ar' ? 'جارٍ التفعيل...' : 'Working...'
                  : pushSubscribed
                    ? language === 'ar' ? 'تجربة إشعار الخلفية' : 'Test Push Alert'
                    : language === 'ar' ? 'تفعيل إشعارات الخلفية' : 'Enable Background Push'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleDownloadIcsAlarm}
              className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 bg-white/18 hover:bg-white/28 text-white backdrop-blur-md transition-colors whitespace-nowrap cursor-pointer"
            >
              <CalendarPlus className="w-4 h-4" />
              <span>{language === 'ar' ? 'منبّه 30 يوماً (.ics)' : '30-day Alarm (.ics)'}</span>
            </button>

            {onTestBgAdhanOverlay && (
              <button
                type="button"
                onClick={onTestBgAdhanOverlay}
                className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 bg-white/15 hover:bg-white/25 text-amber-100 backdrop-blur-md transition-colors whitespace-nowrap cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{language === 'ar' ? 'معاينة الشاشة الكاملة' : 'Preview Overlay'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setPhoneSetupModalOpen(true)}
              className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 bg-black/35 hover:bg-black/50 text-white backdrop-blur-md transition-colors whitespace-nowrap cursor-pointer"
            >
              <Smartphone className="w-4 h-4" />
              <span>{language === 'ar' ? 'إعدادات الهاتف' : 'Phone Setup'}</span>
            </button>
          </div>

          {/* Live Scene Selector (replaces all 11 deleted synthetic effects) + Voice Toggles */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
            <div className="flex flex-wrap items-center gap-1.5">
              {LIVE_ADHAN_SCENES.map((scene) => {
                const active = liveSceneId === scene.id && selectedWallpaperId !== 'custom_adhan_upload';
                return (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => {
                      setLiveSceneId(scene.id);
                      if (selectedWallpaperId === 'custom_adhan_upload') {
                        setSelectedWallpaperId(ADHAN_WALLPAPERS[0].id);
                      }
                      window.dispatchEvent(
                        new CustomEvent(ADHAN_WALLPAPER_SYNC_EVENT, {
                          detail: { liveSceneId: scene.id },
                        })
                      );
                    }}
                    className={`min-h-[38px] px-3 py-1 rounded-xl text-[11px] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-black/35 text-white/90 hover:bg-black/50 backdrop-blur-sm'
                    }`}
                  >
                    {language === 'ar' ? scene.labelAr : language === 'fr' ? scene.labelFr : scene.labelEn}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsFajrAdhan((v) => !v)}
                aria-pressed={isFajrAdhan}
                className={`min-h-[38px] px-3 py-1 rounded-xl text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  isFajrAdhan ? 'bg-white text-slate-900' : 'bg-black/35 text-white/90 hover:bg-black/50'
                }`}
              >
                {language === 'ar' ? 'أذان الفجر' : 'Fajr'}
              </button>

              <button
                type="button"
                onClick={() => setPreferAuthenticVoice((v) => !v)}
                aria-pressed={preferAuthenticVoice}
                className={`min-h-[38px] px-3 py-1 rounded-xl text-[11px] font-semibold flex items-center gap-1 transition-colors whitespace-nowrap cursor-pointer ${
                  preferAuthenticVoice ? 'bg-emerald-400 text-slate-950' : 'bg-black/35 text-white/90 hover:bg-black/50'
                }`}
              >
                <Mic className="w-3.5 h-3.5" />
                <span>{tLocal.authenticVoiceToggle}</span>
              </button>
            </div>
          </div>

          {/* Inline feedback for playback errors, mute warnings, Push, or ICS export */}
          {(phoneTestFeedback || playback.errorMsg) && (
            <div className="px-3 py-2 rounded-xl bg-black/55 backdrop-blur-md text-amber-100 text-xs font-semibold">
              {playback.errorMsg || phoneTestFeedback}
            </div>
          )}

          {/* Concise honest OS limit note */}
          <p className="text-[11px] leading-relaxed text-white/75">
            {language === 'ar'
              ? 'ملاحظة: بعد إغلاق المتصفح كلياً يمنع نظام أندرويد و iOS التشغيل التلقائي لصوت MP3؛ فعّل إشعارات الخلفية Web Push أو نزّل منبّه التقويم (.ics) ليرنّ بدون إنترنت، وبلمس الإشعار يفتح الأذان ويبدأ الصوت فوراً.'
              : 'Honest OS limit: Mobile browsers/PWAs cannot autoplay full MP3 after being completely killed by Android/iOS. Use Web Push or import the .ics alarm calendar for offline OS alerts.'}
          </p>
        </div>

        <AdhanPhoneSetupModal
          open={phoneSetupModalOpen}
          language={language}
          livePrayerTimings={livePrayerTimings}
          cityLabel={cityLabel}
          onClose={() => setPhoneSetupModalOpen(false)}
          onOpenAdhanStage={() => setAdhanSubView('none')}
          onOpenMuezzins={() => setAdhanSubView('muezzins')}
          onOpenWallpapers={() => setAdhanSubView('wallpapers')}
          onEnabled={() => {
            setNotifPerm(typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'granted');
            setAudioCtxState(getAudioContextState());
            setAdhanVolPct(Math.round(getEffectiveVolume('adhan') * 100));
            void getWebPushStatus().then((st) => {
              setPushSupported(st.supported);
              setPushSubscribed(st.subscribed);
            });
          }}
        />
      </div>

      {/* 3 Standalone Screen Launchers (1 Tap Opens Each Screen on Its Own Full Page) */}
      <div
        aria-label={language === 'ar' ? 'أقسام شاشة الأذان' : 'Adhan Sections'}
        className="grid grid-cols-1 sm:grid-cols-3 gap-3"
      >
        <button
          type="button"
          onClick={() => setAdhanSubView('muezzins')}
          className="rounded-2xl p-4 flex items-center justify-between gap-3 text-start transition-transform active:scale-[0.98] cursor-pointer shadow-sm"
          style={{
            backgroundColor: '#0b6a73',
            color: '#FFFFFF',
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              <Mic className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold truncate">
                {language === 'ar'
                  ? `المؤذنون (${formatDigits(MUEZZINS_100.length)} صوت)`
                  : `Muezzins (${MUEZZINS_100.length})`}
              </div>
              <div className="text-[11px] text-white/85 truncate mt-0.5">
                {activeMuezzin.name[language]}
              </div>
            </div>
          </div>
          <ArrowRight className={`w-4 h-4 shrink-0 ${language === 'ar' ? 'rotate-180' : ''}`} />
        </button>

        <button
          type="button"
          onClick={() => setAdhanSubView('wallpapers')}
          className="rounded-2xl p-4 flex items-center justify-between gap-3 text-start transition-transform active:scale-[0.98] cursor-pointer shadow-sm"
          style={{
            backgroundColor: '#b45309',
            color: '#FFFFFF',
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              <ImageIcon className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold truncate">
                {language === 'ar'
                  ? `الخلفيات الحية (${formatDigits(ADHAN_WALLPAPERS.length)})`
                  : `Wallpapers (${ADHAN_WALLPAPERS.length})`}
              </div>
              <div className="text-[11px] text-white/85 truncate mt-0.5">
                {language === 'ar' ? 'فتح شاشة الخلفيات كاملة' : 'Open full-page gallery'}
              </div>
            </div>
          </div>
          <ArrowRight className={`w-4 h-4 shrink-0 ${language === 'ar' ? 'rotate-180' : ''}`} />
        </button>

        <button
          type="button"
          onClick={() => setPhoneSetupModalOpen(true)}
          className="rounded-2xl p-4 flex items-center justify-between gap-3 text-start transition-transform active:scale-[0.98] cursor-pointer shadow-sm"
          style={{
            backgroundColor: '#1e293b',
            color: '#FFFFFF',
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold truncate">
                {language === 'ar' ? 'تفعيل الأذان والهاتف' : 'Adhan Phone Setup'}
              </div>
              <div className="text-[11px] text-white/85 truncate mt-0.5">
                {notifPerm === 'granted' ? 'الإشعارات مسموحة ✓' : 'فتح شاشة التفعيل المستقلة'}
              </div>
            </div>
          </div>
          <ArrowRight className={`w-4 h-4 shrink-0 ${language === 'ar' ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* 2. Standalone Full-Page Wallpapers Screen (Portal) */}
      {adhanSubView === 'wallpapers' && typeof document !== 'undefined' && createPortal(
      <div
        role="dialog"
        aria-modal="true"
        dir={language === 'ar' ? 'rtl' : 'ltr'}
        className="fixed inset-0 z-[9990] w-full h-[100dvh] flex flex-col overflow-hidden"
        style={{ backgroundColor: 'var(--bg-page, #f4f7f8)', color: 'var(--text-primary, #0f172a)' }}
      >
        <header
          className="w-full shrink-0 shadow-sm"
          style={{
            backgroundColor: '#b45309',
            color: '#FFFFFF',
            paddingTop: 'max(env(safe-area-inset-top, 0px), 10px)',
          }}
        >
          <div className="max-w-6xl mx-auto px-4 pb-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-bold truncate">{tLocal.wallpapersTitle}</h2>
                <p className="text-[11px] text-white/85 truncate">{tLocal.wallpapersSub}</p>
              </div>
              <button
                type="button"
                onClick={() => setAdhanSubView('none')}
                aria-label="Close"
                className="w-10 h-10 rounded-full border border-white/50 bg-white/10 text-white flex items-center justify-center hover:bg-white/20 shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
              <button
                type="button"
                onClick={() => setAdhanSubView('muezzins')}
                className="min-h-[36px] px-3 rounded-xl text-xs font-bold bg-white/15 hover:bg-white/25 text-white flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Mic className="w-3.5 h-3.5" />
                <span>{language === 'ar' ? `المؤذنون (${formatDigits(MUEZZINS_100.length)})` : 'Muezzins'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAdhanSubView('none');
                  setPhoneSetupModalOpen(true);
                }}
                className="min-h-[36px] px-3 rounded-xl text-xs font-bold bg-white/15 hover:bg-white/25 text-white flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>{language === 'ar' ? 'التفعيل والهاتف' : 'Setup'}</span>
              </button>
              <button
                type="button"
                onClick={() => setAdhanSubView('none')}
                className="min-h-[36px] px-3 rounded-xl text-xs font-bold bg-black/25 hover:bg-black/35 text-white flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Radio className="w-3.5 h-3.5" />
                <span>{language === 'ar' ? 'شاشة الأذان' : 'Adhan Stage'}</span>
              </button>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-4">
        <div
          className="max-w-6xl mx-auto rounded-3xl p-4 sm:p-6 space-y-5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
        {/* Quick Live Photographic Scenes Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {LIVE_ADHAN_SCENES.map((scene) => {
            const active = liveSceneId === scene.id && selectedWallpaperId !== 'custom_adhan_upload';
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => {
                  setLiveSceneId(scene.id);
                  if (selectedWallpaperId === 'custom_adhan_upload') {
                    setSelectedWallpaperId(ADHAN_WALLPAPERS[0].id);
                  }
                  window.dispatchEvent(
                    new CustomEvent(ADHAN_WALLPAPER_SYNC_EVENT, {
                      detail: { liveSceneId: scene.id },
                    })
                  );
                }}
                className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                }`}
              >
                {language === 'ar' ? scene.labelAr : language === 'fr' ? scene.labelFr : scene.labelEn}
                {active ? ' ✓' : ''}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-xs sm:text-sm cursor-pointer" style={{ color: 'var(--text-primary)' }}>
            <input
              type="checkbox"
              checked={includeClockInExport}
              onChange={(e) => setIncludeClockInExport(e.target.checked)}
              className="w-4 h-4 rounded accent-emerald-700"
            />
            <span>{tLocal.includeClock}</span>
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <label
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer border"
              style={{
                backgroundColor: selectedWallpaperId === 'custom_adhan_upload' ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: selectedWallpaperId === 'custom_adhan_upload' ? 'var(--accent-contrast)' : 'var(--text-primary)',
                borderColor: 'var(--accent-gold)',
              }}
            >
              <ImageIcon className="w-4 h-4" />
              <span>{language === 'ar' ? 'رفع صورة أو فيديو حي (MP4/WebM) للمؤذن' : 'Upload Image / Live Video Backdrop'}</span>
              <input
                type="file"
                accept="image/*,video/mp4,video/webm,video/quicktime"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (!file) return;
                  try {
                    const meta = await saveCustomMediaFile('adhan_bg_v1', file);
                    setCustomWallpaperUrl(meta.objectUrl);
                    try {
                      localStorage.setItem('maalem_adhan_wallpaper', 'custom_adhan_upload');
                      localStorage.removeItem('maalem_adhan_custom_wallpaper');
                    } catch {
                      // ignore
                    }
                    setSelectedWallpaperId('custom_adhan_upload');
                    setMotionOverride((prev) => (prev === 'auto' ? 'stars' : prev));
                    window.dispatchEvent(
                      new CustomEvent(ADHAN_WALLPAPER_SYNC_EVENT, {
                        detail: { wallpaperId: 'custom_adhan_upload', motionOverride: 'stars' },
                      })
                    );
                    broadcastGlobalLiveBg({
                      id: 'custom_adhan_upload',
                      imageUrl: meta.kind === 'image' ? meta.objectUrl : undefined,
                      videoUrl: meta.kind === 'video' ? meta.objectUrl : undefined,
                      gradientColors: ['#09152B', '#143A5E', '#B48332'],
                      accentColor: '#FDE047',
                      animationStyle: 'stars',
                      title: meta.name || 'خلفية فيديو حية',
                    });
                    setMediaFeedback(
                      meta.kind === 'video'
                        ? `تم دمج خلفية الفيديو الحية على كامل التطبيق تلقائياً: ${meta.name} ✓`
                        : `تم دمج الخلفية الحية على كامل التطبيق تلقائياً: ${meta.name} ✓`
                    );
                    setSyncedNotice(true);
                    window.setTimeout(() => {
                      setSyncedNotice(false);
                      setMediaFeedback(null);
                    }, 3600);
                  } catch (err) {
                    setMediaFeedback(getCustomMediaErrorAr(err));
                    window.setTimeout(() => setMediaFeedback(null), 4200);
                  }
                }}
              />
            </label>

            {(customAdhanMedia || customWallpaperUrl) && (
              <button
                type="button"
                onClick={async () => {
                  await clearCustomMedia('adhan_bg_v1');
                  setCustomWallpaperUrl('');
                  try {
                    localStorage.removeItem('maalem_adhan_custom_wallpaper');
                  } catch {
                    // ignore
                  }
                  if (selectedWallpaperId === 'custom_adhan_upload') {
                    setSelectedWallpaperId(ADHAN_WALLPAPERS[0].id);
                  }
                  setMediaFeedback('تمت إزالة الخلفية المخصصة');
                  window.setTimeout(() => setMediaFeedback(null), 2200);
                }}
                className="px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: 'var(--text-muted)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                {language === 'ar' ? 'إزالة المرفوعة' : 'Remove'}
              </button>
            )}
          </div>
          {mediaFeedback && (
            <div
              className="w-full px-3 py-2 rounded-xl text-xs font-bold border"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-primary)',
                borderColor: 'var(--accent-primary)',
              }}
            >
              {mediaFeedback}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
          {ADHAN_WALLPAPERS.map((wp) => {
            const isSelected = wp.id === selectedWallpaperId;
            const exportingThis = exportProgress?.id === wp.id;

            return (
              <article
                key={wp.id}
                className="rounded-2xl overflow-hidden flex flex-col justify-between"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  border: `1.5px solid ${isSelected ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
                }}
              >
                <div
                  className="relative h-48 overflow-hidden flex items-end p-3.5"
                  style={{
                    background: `linear-gradient(135deg, ${wp.gradientColors[0]}, ${wp.gradientColors[1]}, ${wp.gradientColors[2]})`,
                  }}
                >
                  {wp.imageUrl && (
                    <img
                      src={wp.imageUrl}
                      alt={wp.title[language]}
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
                  />
                  <AdhanAnimatedBackdrop
                    styleType={wp.animationStyle}
                    accentColor={wp.accentColor}
                    compact
                    hidePhotoLayer={Boolean(wp.imageUrl)}
                  />
                  <div className="relative z-10 text-white w-full">
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <span className="text-[11px] font-mono text-amber-200">{wp.aspect}</span>
                      <span className="px-2 py-0.5 rounded-md bg-white/15 backdrop-blur-sm text-[10px] font-bold text-amber-100">
                        متحركة ✦
                      </span>
                    </div>
                    <h3 className="text-sm font-bold leading-snug">{wp.title[language]}</h3>
                  </div>
                </div>

                <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
                  <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                    {wp.subtitle[language]}
                  </p>

                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => applyWallpaperEverywhere(wp)}
                      className="w-full min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                      style={{
                        backgroundColor: isSelected ? 'var(--accent-primary)' : 'var(--bg-surface)',
                        color: isSelected ? 'var(--accent-contrast)' : 'var(--text-primary)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5" />}
                      <span>{isSelected ? tLocal.selectedBackdrop : tLocal.useBackdrop}</span>
                    </button>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={Boolean(exportProgress)}
                        onClick={() => void handleDownloadPng(wp)}
                        className="min-h-[36px] px-2 py-1 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          color: 'var(--text-primary)',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        <ImageIcon className="w-3.5 h-3.5" />
                        <span>{tLocal.downloadPng}</span>
                      </button>

                      <button
                        type="button"
                        disabled={Boolean(exportProgress)}
                        onClick={() => void handleDownloadAnimated(wp)}
                        className="min-h-[36px] px-2 py-1 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1"
                        style={{
                          backgroundColor: 'var(--gold-soft)',
                          color: 'var(--accent-gold)',
                        }}
                      >
                        {exportingThis && exportProgress?.kind === 'video' ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span className="tabular-nums">{formatDigits(exportProgress.pct)}%</span>
                          </>
                        ) : (
                          <>
                            <Film className="w-3.5 h-3.5" />
                            <span>{tLocal.downloadVideo}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        </div>
        </div>
      </div>,
      document.body
      )}

      {/* 3. Standalone Full-Page 100 Muezzins Screen (Portal) */}
      {adhanSubView === 'muezzins' && typeof document !== 'undefined' && createPortal(
      <div
        role="dialog"
        aria-modal="true"
        dir={language === 'ar' ? 'rtl' : 'ltr'}
        className="fixed inset-0 z-[9990] w-full h-[100dvh] flex flex-col overflow-hidden"
        style={{ backgroundColor: 'var(--bg-page, #f4f7f8)', color: 'var(--text-primary, #0f172a)' }}
      >
        <header
          className="w-full shrink-0 shadow-sm"
          style={{
            backgroundColor: '#0b6a73',
            color: '#FFFFFF',
            paddingTop: 'max(env(safe-area-inset-top, 0px), 10px)',
          }}
        >
          <div className="max-w-6xl mx-auto px-4 pb-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-bold truncate">{tLocal.muezzinsTitle}</h2>
                <p className="text-[11px] text-white/85 truncate">{tLocal.muezzinsSub}</p>
              </div>
              <button
                type="button"
                onClick={() => setAdhanSubView('none')}
                aria-label="Close"
                className="w-10 h-10 rounded-full border border-white/50 bg-white/10 text-white flex items-center justify-center hover:bg-white/20 shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
              <button
                type="button"
                onClick={() => setAdhanSubView('wallpapers')}
                className="min-h-[36px] px-3 rounded-xl text-xs font-bold bg-white/15 hover:bg-white/25 text-white flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>{language === 'ar' ? `الخلفيات (${formatDigits(ADHAN_WALLPAPERS.length)})` : 'Wallpapers'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAdhanSubView('none');
                  setPhoneSetupModalOpen(true);
                }}
                className="min-h-[36px] px-3 rounded-xl text-xs font-bold bg-white/15 hover:bg-white/25 text-white flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>{language === 'ar' ? 'التفعيل والهاتف' : 'Setup'}</span>
              </button>
              <button
                type="button"
                onClick={() => setAdhanSubView('none')}
                className="min-h-[36px] px-3 rounded-xl text-xs font-bold bg-black/25 hover:bg-black/35 text-white flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Radio className="w-3.5 h-3.5" />
                <span>{language === 'ar' ? 'شاشة الأذان' : 'Adhan Stage'}</span>
              </button>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-4">
        <div
          className="max-w-6xl mx-auto rounded-3xl p-4 sm:p-6 space-y-5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
            {language === 'ar'
              ? `المؤذن الافتراضي الحالي: ${activeMuezzin.name[language]}`
              : `Default: ${activeMuezzin.name[language]}`}
          </div>

          <ImeSafeSearchInput
            value={muezzinQuery}
            onValueChange={setMuezzinQuery}
            placeholder={tLocal.searchMuezzin}
            ariaLabel={tLocal.searchMuezzin}
            isRtl={language === 'ar'}
            className="w-full lg:w-80 shrink-0"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
            }}
          />
        </div>

        {/* Region Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {regions.map((r) => {
            const active = regionFilter === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setRegionFilter(r.id)}
                className="min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
                style={{
                  backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                  color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                }}
              >
                {r.label[language]}
              </button>
            );
          })}
        </div>

        {/* Muezzins Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredMuezzins.map((m: MuezzinEntry) => {
            const playing = playback.playingMuezzinId === m.id && playback.status !== 'idle';
            const isDefault = defaultMuezzinId === m.id;
            return (
              <article
                key={m.id}
                className="rounded-2xl p-4 flex flex-col justify-between gap-3 transition-colors"
                style={{
                  backgroundColor: playing ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                  border: `1px solid ${
                    playing
                      ? 'var(--accent-primary)'
                      : isDefault
                        ? 'var(--accent-gold)'
                        : 'var(--border-subtle)'
                  }`,
                }}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-[11px] tabular-nums">
                    <span className="font-mono font-semibold" style={{ color: 'var(--accent-gold)' }}>
                      #{formatDigits(m.number)} · {m.maqam}
                    </span>
                    <span style={{ color: 'var(--text-muted)' }}>
                      {m.city[language]} · {m.country[language]}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                    {m.name[language]}
                  </h3>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {m.mosque[language]}
                  </p>
                  <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {m.styleNote[language]}
                  </p>
                  {m.attributionNote && language === 'ar' && (
                    <p className="text-[10px] font-semibold" style={{ color: 'var(--accent-primary)' }}>
                      {m.attributionNote}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                  <button
                    type="button"
                    onClick={() => {
                      if (getEffectiveVolume('adhan') <= 0.01) {
                        updateAudioVolumeSettings({ masterVolume: 95, adhanVolume: 100, isMuted: false });
                        setAdhanVolPct(95);
                      }
                      void toggleMuezzinAdhan(m, {
                        isFajr: isFajrAdhan,
                        preferAuthenticVoice,
                        repeatCount: 1,
                        previewDurationMs: 18000,
                      });
                    }}
                    className="flex-1 min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                    style={{
                      backgroundColor: playing ? 'var(--accent-gold)' : 'var(--accent-primary)',
                      color: 'var(--accent-contrast)',
                    }}
                  >
                    {playing && playback.status === 'loading' ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>{tLocal.loadingBtn}</span>
                      </>
                    ) : playing ? (
                      <>
                        <Square className="w-3.5 h-3.5" />
                        <span>{tLocal.stopBtn}</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        <span>{tLocal.playBtn}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => selectDefaultMuezzin(m.id)}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl text-[11px] font-semibold whitespace-nowrap cursor-pointer"
                    style={{
                      backgroundColor: isDefault ? 'var(--gold-soft)' : 'var(--bg-surface)',
                      color: isDefault ? 'var(--accent-gold)' : 'var(--text-secondary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    {isDefault ? tLocal.isDefault : tLocal.setDefault}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {playback.status === 'playing' && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={stopAdhanPlayback}
              className="min-h-[40px] px-4 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2"
              style={{
                backgroundColor: 'var(--gold-soft)',
                color: 'var(--accent-gold)',
              }}
            >
              <Download className="w-3.5 h-3.5 hidden" />
              <Square className="w-3.5 h-3.5" />
              <span>{tLocal.stopAdhan}</span>
            </button>
          </div>
        )}
        </div>
        </div>
      </div>,
      document.body
      )}
    </section>
  );
};
