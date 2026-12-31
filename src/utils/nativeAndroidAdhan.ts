import { PrayerNameKey } from '../types';

export interface NativeAdhanStatus {
  isNative: boolean;
  packageName: string;
  notificationsEnabled: boolean;
  exactAlarmAllowed: boolean;
  batteryUnrestricted: boolean;
  locationGranted?: boolean;
  microphoneGranted?: boolean;
  cameraGranted?: boolean;
  gpsEnabled?: boolean;
  appSha1?: string;
  scheduledCount: number;
  defaultMuezzinName?: string;
}

export interface NativeAdhanSchedulePayload {
  timings: Record<PrayerNameKey, string>;
  enabledPrayers?: Partial<Record<Exclude<PrayerNameKey, 'Sunrise'>, boolean>>;
  cityLabel?: string;
  muezzinName?: string;
  audioUrl?: string;
  isEnabled?: boolean;
}

interface AdhanNativePluginInterface {
  getStatus: () => Promise<Partial<NativeAdhanStatus>>;
  requestPermissions: () => Promise<Partial<NativeAdhanStatus>>;
  scheduleAlarms: (payload: {
    timingsJson: string;
    enabledPrayersJson: string;
    cityLabel: string;
    muezzinName: string;
    audioUrl: string;
    isEnabled: boolean;
  }) => Promise<{ scheduledCount?: number; ok?: boolean }>;
  cancelAllAlarms: () => Promise<{ ok?: boolean }>;
  stopAdhan: () => Promise<{ ok?: boolean }>;
  testAdhanNow: (payload: { muezzinName: string; audioUrl: string; cityLabel: string }) => Promise<{ ok?: boolean }>;
  openAppSettings: () => Promise<{ ok?: boolean }>;
  openNotificationSettings: () => Promise<{ ok?: boolean }>;
  openBatterySettings: () => Promise<{ ok?: boolean }>;
  openExactAlarmSettings: () => Promise<{ ok?: boolean }>;
  openLocationSettings?: () => Promise<{ ok?: boolean }>;
  requestAllPermissions?: () => Promise<Partial<NativeAdhanStatus>>;
  getCurrentLocation?: () => Promise<{
    lat?: number;
    lng?: number;
    accuracy?: number;
    altitude?: number | null;
  }>;
  signInWithGoogleNative: (payload: { webClientId: string }) => Promise<{
    idToken?: string;
    email?: string;
    displayName?: string;
    photoUrl?: string;
  }>;
}

declare global {
  interface Window {
    Capacitor?: {
      isNativePlatform?: () => boolean;
      getPlatform?: () => string;
      Plugins?: {
        AdhanNative?: AdhanNativePluginInterface;
      };
    };
  }
}

function getPlugin(): AdhanNativePluginInterface | null {
  if (typeof window === 'undefined') return null;
  return window.Capacitor?.Plugins?.AdhanNative ?? null;
}

export function isNativeAndroidApp(): boolean {
  if (typeof window === 'undefined') return false;
  const cap = window.Capacitor;
  if (!cap) return false;
  if (typeof cap.isNativePlatform === 'function' && cap.isNativePlatform()) {
    return typeof cap.getPlatform === 'function' ? cap.getPlatform() === 'android' : Boolean(getPlugin());
  }
  return Boolean(getPlugin());
}

export async function getNativeAdhanStatus(): Promise<NativeAdhanStatus | null> {
  const plugin = getPlugin();
  if (!plugin) return null;
  try {
    const res = await plugin.getStatus();
    return {
      isNative: true,
      packageName: res.packageName || 'com.maalem.adhkar',
      notificationsEnabled: Boolean(res.notificationsEnabled),
      exactAlarmAllowed: Boolean(res.exactAlarmAllowed),
      batteryUnrestricted: Boolean(res.batteryUnrestricted),
      locationGranted: Boolean(res.locationGranted),
      microphoneGranted: Boolean(res.microphoneGranted),
      cameraGranted: Boolean(res.cameraGranted),
      gpsEnabled: Boolean(res.gpsEnabled),
      appSha1: res.appSha1 || '',
      scheduledCount: Number(res.scheduledCount || 0),
      defaultMuezzinName: res.defaultMuezzinName,
    };
  } catch {
    return null;
  }
}

export async function requestNativeAdhanPermissions(): Promise<NativeAdhanStatus | null> {
  const plugin = getPlugin();
  if (!plugin) return null;
  try {
    await plugin.requestPermissions();
    return await getNativeAdhanStatus();
  } catch {
    return null;
  }
}

export async function scheduleNativeAdhanAlarms(
  payload: NativeAdhanSchedulePayload
): Promise<{ ok: boolean; scheduledCount: number }> {
  const plugin = getPlugin();
  if (!plugin) return { ok: false, scheduledCount: 0 };
  try {
    const res = await plugin.scheduleAlarms({
      timingsJson: JSON.stringify(payload.timings),
      enabledPrayersJson: JSON.stringify(payload.enabledPrayers || {}),
      cityLabel: payload.cityLabel || 'الجزائر',
      muezzinName: payload.muezzinName || 'المؤذن الافتراضي',
      audioUrl: payload.audioUrl || '',
      isEnabled: payload.isEnabled !== false,
    });
    return {
      ok: Boolean(res.ok ?? true),
      scheduledCount: Number(res.scheduledCount || 0),
    };
  } catch {
    return { ok: false, scheduledCount: 0 };
  }
}

export async function cancelNativeAdhanAlarms(): Promise<boolean> {
  const plugin = getPlugin();
  if (!plugin) return false;
  try {
    const res = await plugin.cancelAllAlarms();
    return Boolean(res.ok ?? true);
  } catch {
    return false;
  }
}

export async function stopNativeAdhan(): Promise<boolean> {
  const plugin = getPlugin();
  if (!plugin) return false;
  try {
    const res = await plugin.stopAdhan();
    return Boolean(res.ok ?? true);
  } catch {
    return false;
  }
}

export async function testNativeAdhanNow(opts: {
  muezzinName?: string;
  audioUrl?: string;
  cityLabel?: string;
}): Promise<boolean> {
  const plugin = getPlugin();
  if (!plugin) return false;
  try {
    const res = await plugin.testAdhanNow({
      muezzinName: opts.muezzinName || 'المؤذن الافتراضي',
      audioUrl: opts.audioUrl || '',
      cityLabel: opts.cityLabel || 'الجزائر',
    });
    return Boolean(res.ok ?? true);
  } catch {
    return false;
  }
}

export async function openNativeAppSettings(): Promise<boolean> {
  const plugin = getPlugin();
  if (!plugin) return false;
  try {
    await plugin.openAppSettings();
    return true;
  } catch {
    return false;
  }
}

export async function openNativeNotificationSettings(): Promise<boolean> {
  const plugin = getPlugin();
  if (!plugin) return false;
  try {
    await plugin.openNotificationSettings();
    return true;
  } catch {
    return false;
  }
}

export async function openNativeBatterySettings(): Promise<boolean> {
  const plugin = getPlugin();
  if (!plugin) return false;
  try {
    await plugin.openBatterySettings();
    return true;
  } catch {
    return false;
  }
}

export async function openNativeExactAlarmSettings(): Promise<boolean> {
  const plugin = getPlugin();
  if (!plugin) return false;
  try {
    await plugin.openExactAlarmSettings();
    return true;
  } catch {
    return false;
  }
}

export async function signInWithGoogleNativeBridge(webClientId: string): Promise<{
  idToken: string;
  email: string;
  displayName: string;
  photoUrl: string;
}> {
  const plugin = getPlugin();
  if (!plugin || typeof plugin.signInWithGoogleNative !== 'function') {
    throw new Error('NATIVE_GOOGLE_PLUGIN_UNAVAILABLE');
  }
  const res = await plugin.signInWithGoogleNative({ webClientId });
  if (!res?.idToken) {
    throw new Error('MISSING_ID_TOKEN');
  }
  return {
    idToken: res.idToken,
    email: res.email || '',
    displayName: res.displayName || '',
    photoUrl: res.photoUrl || '',
  };
}

export async function requestAllNativePermissions(): Promise<NativeAdhanStatus | null> {
  const plugin = getPlugin();
  if (!plugin || typeof plugin.requestAllPermissions !== 'function') return null;
  try {
    await plugin.requestAllPermissions();
    return await getNativeAdhanStatus();
  } catch {
    return null;
  }
}

export async function getNativeCurrentLocation(): Promise<{
  lat: number;
  lng: number;
  accuracy: number;
  altitude: number | null;
}> {
  const plugin = getPlugin();
  if (!plugin || typeof plugin.getCurrentLocation !== 'function') {
    throw new Error('NATIVE_LOCATION_UNAVAILABLE');
  }
  const res = await plugin.getCurrentLocation();
  if (typeof res?.lat !== 'number' || typeof res?.lng !== 'number') {
    throw new Error('LOCATION_UNAVAILABLE');
  }
  return {
    lat: res.lat,
    lng: res.lng,
    accuracy: Number(res.accuracy || 0),
    altitude: typeof res.altitude === 'number' ? res.altitude : null,
  };
}

export async function openNativeLocationSettings(): Promise<boolean> {
  const plugin = getPlugin();
  if (!plugin || typeof plugin.openLocationSettings !== 'function') return false;
  try {
    await plugin.openLocationSettings();
    return true;
  } catch {
    return false;
  }
}
