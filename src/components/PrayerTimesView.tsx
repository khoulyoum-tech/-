import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  BellOff,
  Compass,
  Globe,
  Image as ImageIcon,
  Loader2,
  LocateFixed,
  MapPin,
  Maximize2,
  Mic,
  Moon,
  Navigation,
  Plane,
  Radio,
  RefreshCw,
  Search,
  Sun,
  Sunrise,
  Sunset,
  X,
} from 'lucide-react';
import {
  Language,
  PrayerNameKey,
  PrayerNotificationPrefs,
  QiblaCompassThemeId,
} from '../types';
import {
  PRAYER_CITY_PRESETS,
  TRAVELER_MODE_GUIDE,
  computeQiblaBearing,
  describeQiblaCompass,
} from '../data/prayerCities';
import { ALGERIA_MUNICIPALITIES, getMunicipalitiesForWilaya } from '../data/algeriaMunicipalities';
import { formatDigits, stripTashkeel } from '../data/adhkar';
import { UI_TEXT } from '../i18n/translations';
import { TebessaClockBadge } from './TebessaClockBadge';
import { detectLocationViaInternet, resolveCleanPlaceLabel, reverseGeocodePlaceName } from '../utils/internetLocation';
import { getNativeCurrentLocation, isNativeAndroidApp, openNativeLocationSettings } from '../utils/nativeAndroidAdhan';
import { WeatherWidgetCard } from './WeatherWidgetCard';
import { LiveWeatherData } from '../utils/weatherService';
import { useHistoryBackStep } from '../utils/appHistory';
import { AdhanPhoneSetupModal } from './AdhanPhoneSetupModal';
import { IslamicEvents2027Card } from './IslamicEvents2027Card';
import { ImeSafeSearchInput } from './ImeSafeSearchInput';

function computeDistanceToKaabaKm(latDeg: number, lngDeg: number): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(21.4225 - latDeg);
  const dLon = toRad(39.8262 - lngDeg);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(latDeg)) *
      Math.cos(toRad(21.4225)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

// Compute live astronomical Solar Azimuth (0..360° clockwise from North) & Elevation
function computeSolarPosition(
  date: Date,
  latDeg: number,
  lngDeg: number
): { azimuthDeg: number; elevationDeg: number } {
  const rad = Math.PI / 180;
  const deg = 180 / Math.PI;
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const diff = date.getTime() - start;
  const dayOfYear = Math.floor(diff / 86_400_000);
  const utcHours =
    date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;

  const gamma = ((2 * Math.PI) / 365) * (dayOfYear - 1 + (utcHours - 12) / 24);
  const eqTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));

  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);

  const trueSolarTimeMin = ((utcHours * 60 + eqTime + 4 * lngDeg) % 1440 + 1440) % 1440;
  const hourAngleDeg = trueSolarTimeMin / 4 < 0 ? trueSolarTimeMin / 4 + 180 : trueSolarTimeMin / 4 - 180;
  const ha = hourAngleDeg * rad;
  const latR = latDeg * rad;

  const cosZenith = Math.min(
    1,
    Math.max(-1, Math.sin(latR) * Math.sin(decl) + Math.cos(latR) * Math.cos(decl) * Math.cos(ha))
  );
  const zenith = Math.acos(cosZenith);
  const elevationDeg = Math.round((90 - zenith * deg) * 10) / 10;

  const denom = Math.cos(latR) * Math.sin(zenith);
  let azimuthDeg = 180;
  if (Math.abs(denom) > 1e-6) {
    const cosAz = Math.min(
      1,
      Math.max(-1, (Math.sin(latR) * cosZenith - Math.sin(decl)) / denom)
    );
    const azBase = Math.acos(cosAz) * deg;
    azimuthDeg = hourAngleDeg > 0 ? (azBase + 180) % 360 : (540 - azBase) % 360;
  }
  return { azimuthDeg: Math.round(azimuthDeg), elevationDeg };
}

type CompassInstrumentKind =
  | 'qibla'
  | 'true_north'
  | 'solar_sun'
  | 'lunar_night'
  | 'maritime_tilt'
  | 'wind_traveler'
  | 'precision_360'
  | 'hiking_bearing'
  | 'cosmic_az';

function computeLunarMetrics(
  date: Date,
  latDeg: number,
  lngDeg: number
): {
  illuminationPct: number;
  azimuthDeg: number;
  altitudeDeg: number;
  phaseName: Record<Language, string>;
  ageDays: number;
} {
  const synodicMonth = 29.53058867;
  const refNewMoonMs = Date.UTC(2000, 0, 6, 18, 14, 0);
  const daysSinceRef = (date.getTime() - refNewMoonMs) / 86_400_000;
  const cyclePos = ((daysSinceRef / synodicMonth) % 1 + 1) % 1;
  const ageDays = Math.round(cyclePos * synodicMonth * 10) / 10;
  const illuminationPct = Math.round(((1 - Math.cos(cyclePos * 2 * Math.PI)) / 2) * 100);

  let phaseName: Record<Language, string>;
  if (cyclePos < 0.04 || cyclePos > 0.96) {
    phaseName = { ar: 'محاق', fr: 'Nouvelle lune', en: 'New Moon' };
  } else if (cyclePos < 0.22) {
    phaseName = { ar: 'هلال متزايد', fr: 'Premier croissant', en: 'Waxing Crescent' };
  } else if (cyclePos < 0.28) {
    phaseName = { ar: 'تربيع أول', fr: 'Premier quartier', en: 'First Quarter' };
  } else if (cyclePos < 0.47) {
    phaseName = { ar: 'أحدب متزايد', fr: 'Gibbeuse croissante', en: 'Waxing Gibbous' };
  } else if (cyclePos < 0.53) {
    phaseName = { ar: 'بدر مكتمل', fr: 'Pleine lune', en: 'Full Moon' };
  } else if (cyclePos < 0.72) {
    phaseName = { ar: 'أحدب متناقص', fr: 'Gibbeuse décroissante', en: 'Waning Gibbous' };
  } else if (cyclePos < 0.78) {
    phaseName = { ar: 'تربيع أخير', fr: 'Dernier quartier', en: 'Last Quarter' };
  } else {
    phaseName = { ar: 'هلال متناقص', fr: 'Dernier croissant', en: 'Waning Crescent' };
  }

  // Lunar orbital approximation relative to solar position & lunar elongation
  const rad = Math.PI / 180;
  const deg = 180 / Math.PI;
  const solar = computeSolarPosition(date, latDeg, lngDeg);
  const elongationRad = cyclePos * 2 * Math.PI;
  const utcHours =
    date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;
  const lstDeg = ((utcHours * 15 + lngDeg - cyclePos * 360) % 360 + 360) % 360;
  const lunarHaRad = ((lstDeg - 180) * rad);
  const lunarDeclRad = 23.4 * Math.sin(elongationRad - Math.PI / 2) * rad * 0.85;
  const latR = latDeg * rad;
  const sinAlt = Math.max(
    -1,
    Math.min(
      1,
      Math.sin(latR) * Math.sin(lunarDeclRad) +
        Math.cos(latR) * Math.cos(lunarDeclRad) * Math.cos(lunarHaRad)
    )
  );
  const altitudeDeg = Math.round(Math.asin(sinAlt) * deg * 10) / 10;
  const moonAzBase = (solar.azimuthDeg + (1 - cyclePos) * 360) % 360;
  const azimuthDeg = Math.round((moonAzBase + 360) % 360);

  return { illuminationPct, azimuthDeg, altitudeDeg, phaseName, ageDays };
}

interface PrayerTimesViewProps {
  language: Language;
  travelerMode: boolean;
  onToggleTravelerMode: () => void;
  prayerNotifPrefs: PrayerNotificationPrefs;
  onTogglePrayerNotif: (prayer: keyof PrayerNotificationPrefs) => void;
  selectedCityId: string;
  customCoords: { lat: number; lng: number; label: string } | null;
  onSelectCityPreset: (cityId: string) => void;
  onSetCustomCoords: (coords: { lat: number; lng: number; label: string }) => void;
  onSyncPrayerTimings?: (timings: Record<PrayerNameKey, string>) => void;
  weather?: LiveWeatherData | null;
  weatherLoading?: boolean;
  onRefreshWeather?: () => void;
  onTestRainReminder?: () => void;
  onTestFridayHour?: () => void;
  prioritizeQibla?: boolean;
  onOpenAdhanPanel?: (panel: 'stage' | 'muezzins' | 'wallpapers') => void;
}

const ORDERED_PRAYERS: PrayerNameKey[] = [
  'Fajr',
  'Sunrise',
  'Dhuhr',
  'Asr',
  'Maghrib',
  'Isha',
];

function parseTimeToday(hhmm: string): Date {
  const clean = hhmm.split(' ')[0];
  const [hStr, mStr] = clean.split(':');
  const d = new Date();
  d.setHours(Number(hStr) || 0, Number(mStr) || 0, 0, 0);
  return d;
}

function formatHHMM(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

function getHijriMonthDay(date: Date): { month: number; day: number } {
  try {
    const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      month: 'numeric',
      day: 'numeric',
    }).formatToParts(date);
    const m = Number(parts.find((p) => p.type === 'month')?.value || 0);
    const d = Number(parts.find((p) => p.type === 'day')?.value || 1);
    if (m >= 1 && m <= 12) return { month: m, day: d };
  } catch {
    // fallback
  }
  return { month: 1, day: 15 };
}

function getResidentRakat(prayer: PrayerNameKey): number {
  switch (prayer) {
    case 'Fajr':
      return 2;
    case 'Sunrise':
      return 0;
    case 'Dhuhr':
    case 'Asr':
    case 'Isha':
      return 4;
    case 'Maghrib':
      return 3;
  }
}

export const PrayerTimesView: React.FC<PrayerTimesViewProps> = ({
  language,
  travelerMode,
  onToggleTravelerMode,
  prayerNotifPrefs,
  onTogglePrayerNotif,
  selectedCityId,
  customCoords,
  onSelectCityPreset,
  onSetCustomCoords,
  onSyncPrayerTimings,
  weather = null,
  weatherLoading = false,
  onRefreshWeather,
  onTestRainReminder,
  onTestFridayHour,
  prioritizeQibla = false,
  onOpenAdhanPanel,
}) => {
  const t = UI_TEXT[language];
  const [timings, setTimings] = useState<Record<PrayerNameKey, string> | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [locatingGps, setLocatingGps] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [nowTick, setNowTick] = useState<number>(() => Date.now());
  const [deviceHeading, setDeviceHeading] = useState<number>(0);
  const smoothedHeadingRef = useRef<number>(0);
  const [sensorActive, setSensorActive] = useState<boolean>(false);
  const [qiblaStudioOpen, setQiblaStudioOpen] = useState<boolean>(false);
  // Open activation screen strictly on user click so Prayer Times & Adhan shortcuts are always visible first
  const [adhanSetupOpen, setAdhanSetupOpen] = useState<boolean>(false);

  useHistoryBackStep(qiblaStudioOpen, () => setQiblaStudioOpen(false));
  useHistoryBackStep(adhanSetupOpen, () => setAdhanSetupOpen(false));
  const [showSolarOverlay, setShowSolarOverlay] = useState<boolean>(true);
  const [previewRamadanSuhoor, setPreviewRamadanSuhoor] = useState<boolean>(false);
  const [citySearch, setCitySearch] = useState<string>('');
  const [compassTheme, setCompassTheme] = useState<QiblaCompassThemeId>(() => {
    const saved = localStorage.getItem('maalem_qibla_compass_theme') as QiblaCompassThemeId | null;
    return saved || 'kaaba_gold';
  });

  const [sensorPrecision, setSensorPrecision] = useState<'idle' | 'absolute' | 'relative_fallback'>('idle');
  const hasAbsoluteFixRef = useRef<boolean>(false);
  const [compassCalibOffset, setCompassCalibOffset] = useState<number>(() => {
    try {
      const n = Number(localStorage.getItem('maalem_qibla_calib_offset') || '0');
      return Number.isFinite(n) ? Math.max(-180, Math.min(180, n)) : 0;
    } catch {
      return 0;
    }
  });
  const [compassInvertHeading, setCompassInvertHeading] = useState<boolean>(() => {
    return localStorage.getItem('maalem_qibla_invert') === '1';
  });
  const [compassKind, setCompassKind] = useState<CompassInstrumentKind>(() => {
    const saved = localStorage.getItem('maalem_compass_kind_v1') as CompassInstrumentKind | null;
    return saved || 'qibla';
  });
  const [tiltAngles, setTiltAngles] = useState<{ pitch: number; roll: number }>({ pitch: 0, roll: 0 });

  useEffect(() => {
    try {
      localStorage.setItem('maalem_qibla_compass_theme', compassTheme);
      localStorage.setItem('maalem_qibla_calib_offset', String(compassCalibOffset));
      localStorage.setItem('maalem_qibla_invert', compassInvertHeading ? '1' : '0');
      localStorage.setItem('maalem_compass_kind_v1', compassKind);
    } catch {
      // ignore
    }
  }, [compassTheme, compassCalibOffset, compassInvertHeading, compassKind]);

  const QIBLA_COMPASS_THEMES: {
    id: QiblaCompassThemeId;
    name: Record<Language, string>;
    dialBg: string;
    ringStroke: string;
    needleColor: string;
    rayColor: string;
    cardinalColor: string;
    kaabaBg: string;
  }[] = [
    {
      id: 'kaaba_gold',
      name: { ar: 'الذهبي المكي', fr: 'Or de La Mecque', en: 'Makkah Gold' },
      dialBg: '#1F1810',
      ringStroke: '#EAB308',
      needleColor: '#FACC15',
      rayColor: '#FDE047',
      cardinalColor: '#FEF08A',
      kaabaBg: '#09090B',
    },
    {
      id: 'andalusi_turquoise',
      name: { ar: 'الأزرق الأندلسي', fr: 'Turquoise Andalou', en: 'Andalusi Turquoise' },
      dialBg: '#0A2540',
      ringStroke: '#38BDF8',
      needleColor: '#38BDF8',
      rayColor: '#7DD3FC',
      cardinalColor: '#E0F2FE',
      kaabaBg: '#0F172A',
    },
    {
      id: 'rawdah_emerald',
      name: { ar: 'الزمرد النبوي', fr: 'Émeraude Médine', en: 'Rawdah Emerald' },
      dialBg: '#0C2B22',
      ringStroke: '#34D399',
      needleColor: '#6EE7B7',
      rayColor: '#34D399',
      cardinalColor: '#D1FAE5',
      kaabaBg: '#064E3B',
    },
    {
      id: 'royal_sapphire',
      name: { ar: 'الياقوتي الملكي', fr: 'Saphir Royal', en: 'Royal Sapphire' },
      dialBg: '#131C3A',
      ringStroke: '#818CF8',
      needleColor: '#FBBF24',
      rayColor: '#93C5FD',
      cardinalColor: '#E0E7FF',
      kaabaBg: '#1E1B4B',
    },
    {
      id: 'antique_brass',
      name: { ar: 'النحاسي التراثي', fr: 'Laiton Antique', en: 'Antique Brass' },
      dialBg: '#2F2117',
      ringStroke: '#D97706',
      needleColor: '#F59E0B',
      rayColor: '#FCD34D',
      cardinalColor: '#FDE68A',
      kaabaBg: '#1C130C',
    },
    {
      id: 'madinah_pearl',
      name: { ar: 'لؤلؤة المدينة الأبيض', fr: 'Perle de Médine', en: 'Madinah Pearl' },
      dialBg: '#F8FAFC',
      ringStroke: '#0369A1',
      needleColor: '#0284C7',
      rayColor: '#38BDF8',
      cardinalColor: '#0F172A',
      kaabaBg: '#0C4A6E',
    },
    {
      id: 'obsidian_star',
      name: { ar: 'نجم الأوبسيديان الليلي', fr: 'Étoile Obsidienne', en: 'Obsidian Star' },
      dialBg: '#070A12',
      ringStroke: '#22D3EE',
      needleColor: '#F59E0B',
      rayColor: '#06B6D4',
      cardinalColor: '#ECFEFF',
      kaabaBg: '#090D16',
    },
    {
      id: 'algerian_zellige',
      name: { ar: 'الزليج الجزائري الملكي', fr: 'Zellige Algérien', en: 'Algerian Zellige' },
      dialBg: '#09241E',
      ringStroke: '#10B981',
      needleColor: '#FBBF24',
      rayColor: '#34D399',
      cardinalColor: '#ECFDF5',
      kaabaBg: '#052E25',
    },
    {
      id: 'rose_damascus',
      name: { ar: 'الورد الدمشقي والذهب', fr: 'Rose de Damas', en: 'Damascus Rose' },
      dialBg: '#2D0F1C',
      ringStroke: '#F472B6',
      needleColor: '#FBBF24',
      rayColor: '#F9A8D4',
      cardinalColor: '#FCE7F3',
      kaabaBg: '#4C0519',
    },
    {
      id: 'qibla_jade_crystal',
      name: { ar: 'اليشب الكريستالي', fr: 'Cristal de Jade', en: 'Jade Crystal' },
      dialBg: '#063326',
      ringStroke: '#2DD4BF',
      needleColor: '#5EEAD4',
      rayColor: '#99F6E4',
      cardinalColor: '#CCFBF1',
      kaabaBg: '#042F2E',
    },
    {
      id: 'maghreb_indigo_gold',
      name: { ar: 'النيلي المغربي المذهب', fr: 'Indigo & Or Maghrébin', en: 'Maghrebi Indigo Gold' },
      dialBg: '#171C42',
      ringStroke: '#F59E0B',
      needleColor: '#FCD34D',
      rayColor: '#FBBF24',
      cardinalColor: '#EEF2FF',
      kaabaBg: '#1E1B4B',
    },
    {
      id: 'desert_amber_sun',
      name: { ar: 'عنبر الصحراء المشرق', fr: 'Ambre du Désert', en: 'Desert Amber Sun' },
      dialBg: '#3A1E08',
      ringStroke: '#F97316',
      needleColor: '#FDE047',
      rayColor: '#FDBA74',
      cardinalColor: '#FFEDD5',
      kaabaBg: '#431407',
    },
    {
      id: 'haram_marble_teal',
      name: { ar: 'رخام الحرم الفيروزي', fr: 'Marbre & Turquoise', en: 'Haram Marble Teal' },
      dialBg: '#F0FDF9',
      ringStroke: '#0F766E',
      needleColor: '#B45309',
      rayColor: '#14B8A6',
      cardinalColor: '#134E4A',
      kaabaBg: '#0F172A',
    },
    {
      id: 'celestial_silver_dial',
      name: { ar: 'الفضي الفلكي السماوي', fr: 'Cadran Argent Céleste', en: 'Celestial Silver Dial' },
      dialBg: '#1E293B',
      ringStroke: '#94A3B8',
      needleColor: '#38BDF8',
      rayColor: '#E2E8F0',
      cardinalColor: '#F8FAFC',
      kaabaBg: '#020617',
    },
    {
      id: 'cordoba_crimson_gold',
      name: { ar: 'قرمزي قرطبة المذهب', fr: 'Pourpre de Cordoue', en: 'Cordoba Crimson Gold' },
      dialBg: '#3B0D16',
      ringStroke: '#EAB308',
      needleColor: '#FACC15',
      rayColor: '#FDA4AF',
      cardinalColor: '#FFE4E6',
      kaabaBg: '#1F0409',
    },
    {
      id: 'astrolabe_brass',
      name: { ar: 'بوصلة تكتيكية (X/Y)', fr: 'Boussole Tactique', en: 'Tactical Bearing' },
      dialBg: '#090D12',
      ringStroke: '#94A3B8',
      needleColor: '#EF4444',
      rayColor: '#F87171',
      cardinalColor: '#F8FAFC',
      kaabaBg: '#0F172A',
    },
    {
      id: 'maritime_compass',
      name: { ar: 'بوصلة GPS أفق أزرق', fr: 'GPSTools Horizon', en: 'GPSTools Blue Horizon' },
      dialBg: '#0A2E52',
      ringStroke: '#38BDF8',
      needleColor: '#38BDF8',
      rayColor: '#7DD3FC',
      cardinalColor: '#E0F2FE',
      kaabaBg: '#082F49',
    },
    {
      id: 'digital_qibla_radar',
      name: { ar: 'بوصلة الارتفاع الجبلي', fr: 'Altimètre Montagne', en: 'Altimeter Ler' },
      dialBg: '#0A1922',
      ringStroke: '#22D3EE',
      needleColor: '#38BDF8',
      rayColor: '#67E8F9',
      cardinalColor: '#ECFEFF',
      kaabaBg: '#082F49',
    },
    {
      id: 'algerian_crescent',
      name: { ar: 'بوصلة القبلة البيضاء الخضراء', fr: 'Boussole Qibla Verte', en: 'Boussole Qibla Green' },
      dialBg: '#FFFFFF',
      ringStroke: '#10B981',
      needleColor: '#EF4444',
      rayColor: '#34D399',
      cardinalColor: '#065F46',
      kaabaBg: '#0F172A',
    },
    {
      id: 'classic_nautical',
      name: { ar: 'كلينومتر 45° والملاحية', fr: 'Clinomètre 45°', en: 'Clinometer & Nautical' },
      dialBg: '#FAF5EB',
      ringStroke: '#1E3A8A',
      needleColor: '#DC2626',
      rayColor: '#3B82F6',
      cardinalColor: '#1E293B',
      kaabaBg: '#0F172A',
    },
    {
      id: 'madinah_green_gold',
      name: { ar: 'الأخضر النبوي المذهب', fr: 'Vert Médine & Or', en: 'Madinah Green Gold' },
      dialBg: '#063B2D',
      ringStroke: '#FACC15',
      needleColor: '#FDE047',
      rayColor: '#34D399',
      cardinalColor: '#ECFDF5',
      kaabaBg: '#042F25',
    },
    {
      id: 'quds_dome_gold',
      name: { ar: 'قبة الصخرة الذهبية', fr: 'Dôme du Rocher Or', en: 'Al-Quds Dome Gold' },
      dialBg: '#162844',
      ringStroke: '#F59E0B',
      needleColor: '#FBBF24',
      rayColor: '#93C5FD',
      cardinalColor: '#FEF3C7',
      kaabaBg: '#0F172A',
    },
    {
      id: 'andalus_astrolabe_night',
      name: { ar: 'إسطرلاب الأندلس الليلي', fr: 'Astrolabe Andalou Nuit', en: 'Andalus Astrolabe Night' },
      dialBg: '#0A0D18',
      ringStroke: '#D97706',
      needleColor: '#F59E0B',
      rayColor: '#38BDF8',
      cardinalColor: '#FDE68A',
      kaabaBg: '#111827',
    },
    {
      id: 'royal_pearl_emerald',
      name: { ar: 'اللؤلؤ والزمرد الملكي', fr: 'Perle & Émeraude Royale', en: 'Royal Pearl Emerald' },
      dialBg: '#FFFFFF',
      ringStroke: '#059669',
      needleColor: '#047857',
      rayColor: '#10B981',
      cardinalColor: '#064E3B',
      kaabaBg: '#064E3B',
    },
    {
      id: 'precision_360_nw',
      name: { ar: 'البوصلة الاحترافية 360° NW', fr: 'Boussole Tactique 360° NW', en: 'Precision 360° NW' },
      dialBg: '#E5E7EB',
      ringStroke: '#18181B',
      needleColor: '#DC2626',
      rayColor: '#EF4444',
      cardinalColor: '#111827',
      kaabaBg: '#09090B',
    },
    {
      id: 'royal_3d_brass',
      name: { ar: 'نحاس ملكي مجسم 3D', fr: 'Laiton Royal 3D', en: '3D Royal Brass' },
      dialBg: '#1D1408',
      ringStroke: '#EAB308',
      needleColor: '#FDE047',
      rayColor: '#F59E0B',
      cardinalColor: '#FEF3C7',
      kaabaBg: '#0D0904',
    },
    {
      id: 'sapphire_3d_glass',
      name: { ar: 'ياقوت وزجاج أزرق 3D', fr: 'Verre Saphir 3D', en: '3D Sapphire Glass' },
      dialBg: '#08182E',
      ringStroke: '#38BDF8',
      needleColor: '#7DD3FC',
      rayColor: '#0EA5E9',
      cardinalColor: '#E0F2FE',
      kaabaBg: '#040C18',
    },
    {
      id: 'emerald_3d_marble',
      name: { ar: 'رخام الحرم الزمردي 3D', fr: 'Marbre Émeraude 3D', en: '3D Emerald Marble' },
      dialBg: '#F4FBF8',
      ringStroke: '#047857',
      needleColor: '#059669',
      rayColor: '#D4AF37',
      cardinalColor: '#064E3B',
      kaabaBg: '#022C22',
    },
    {
      id: 'moroccan_zellij_compass',
      name: { ar: 'زليج فاس الفيروزي', fr: 'Zellige Fès Turquoise', en: 'Fez Zellij Turquoise' },
      dialBg: '#0B2433',
      ringStroke: '#2DD4BF',
      needleColor: '#F59E0B',
      rayColor: '#5EEAD4',
      cardinalColor: '#CCFBF1',
      kaabaBg: '#061521',
    },
    {
      id: 'ottoman_tulip_gold',
      name: { ar: 'توليب عثماني مذهب', fr: 'Tulipe Ottomane Or', en: 'Ottoman Tulip Gold' },
      dialBg: '#1F1124',
      ringStroke: '#F59E0B',
      needleColor: '#F43F5E',
      rayColor: '#FCD34D',
      cardinalColor: '#FFF1F2',
      kaabaBg: '#120817',
    },
    {
      id: 'alhambra_terracotta',
      name: { ar: 'قصر الحمراء الأندلسي', fr: 'Alhambra Grenade', en: 'Alhambra Terracotta' },
      dialBg: '#2E150F',
      ringStroke: '#EA580C',
      needleColor: '#FBBF24',
      rayColor: '#FDBA74',
      cardinalColor: '#FFEDD5',
      kaabaBg: '#1C0B07',
    },
    {
      id: 'celestial_star_compass',
      name: { ar: 'فلكي نجوم الليل', fr: 'Astrolabe Céleste', en: 'Celestial Starlight' },
      dialBg: '#04091A',
      ringStroke: '#818CF8',
      needleColor: '#38BDF8',
      rayColor: '#C4B5FD',
      cardinalColor: '#E0E7FF',
      kaabaBg: '#02040D',
    },
    {
      id: 'sahara_dunes_amber',
      name: { ar: 'كثبان الصحراء الذهبية', fr: 'Dunes du Sahara Or', en: 'Sahara Dunes Amber' },
      dialBg: '#2B1D0E',
      ringStroke: '#D97706',
      needleColor: '#FEF08A',
      rayColor: '#F59E0B',
      cardinalColor: '#FEF3C7',
      kaabaBg: '#191007',
    },
    {
      id: 'kaaba_kiswah_royal',
      name: { ar: 'كسوة الكعبة الملكية', fr: 'Kiswah Royale Or', en: 'Kaaba Kiswah Gold' },
      dialBg: '#0A0A0A',
      ringStroke: '#D4AF37',
      needleColor: '#FACC15',
      rayColor: '#FDE68A',
      cardinalColor: '#FFFBEB',
      kaabaBg: '#000000',
    },
    {
      id: 'crystal_ivory_pearl',
      name: { ar: 'لؤلؤ وكريستال أبيض', fr: 'Perle & Cristal Clair', en: 'Crystal Ivory Pearl' },
      dialBg: '#F8FAFC',
      ringStroke: '#0284C7',
      needleColor: '#0369A1',
      rayColor: '#38BDF8',
      cardinalColor: '#0F172A',
      kaabaBg: '#0C4A6E',
    },
    {
      id: 'algerian_atlas_emerald',
      name: { ar: 'زمرد الأطلس الجزائري', fr: 'Émeraude Atlas Algérie', en: 'Atlas Emerald Algeria' },
      dialBg: '#06261A',
      ringStroke: '#10B981',
      needleColor: '#EF4444',
      rayColor: '#FFFFFF',
      cardinalColor: '#ECFDF5',
      kaabaBg: '#03170F',
    },
    {
      id: 'rose_quartz_sunset',
      name: { ar: 'كوارتز وردي وشفق', fr: 'Quartz Rose Crépuscule', en: 'Rose Quartz Sunset' },
      dialBg: '#260E1B',
      ringStroke: '#F472B6',
      needleColor: '#FDE047',
      rayColor: '#FBCFE8',
      cardinalColor: '#FCE7F3',
      kaabaBg: '#16060F',
    },
    {
      id: 'cyber_carbon_neon',
      name: { ar: 'كاربون رقمي حديث 2027', fr: 'Carbone Néon 2027', en: 'Carbon Neon 2027' },
      dialBg: '#0C0F14',
      ringStroke: '#22D3EE',
      needleColor: '#34D399',
      rayColor: '#22D3EE',
      cardinalColor: '#ECFEFF',
      kaabaBg: '#04060A',
    },
  ];
  const activeCompassTheme =
    QIBLA_COMPASS_THEMES.find((c) => c.id === compassTheme) ?? QIBLA_COMPASS_THEMES[0];

  const activePreset = useMemo(
    () => PRAYER_CITY_PRESETS.find((c) => c.id === selectedCityId) ?? PRAYER_CITY_PRESETS[0],
    [selectedCityId]
  );

  const filteredCityPresets = useMemo(() => {
    const q = stripTashkeel(citySearch.trim());
    if (!q) return PRAYER_CITY_PRESETS;
    const communeMatchedWilayas = new Set(
      ALGERIA_MUNICIPALITIES.filter((m) =>
        stripTashkeel(`${m.nameAr} ${m.nameFr} ${m.wilayaNameAr} ${m.wilayaCode}`).includes(q)
      ).map((m) => m.wilayaId)
    );
    return PRAYER_CITY_PRESETS.filter((city) => {
      if (communeMatchedWilayas.has(city.id)) return true;
      const hay = stripTashkeel(
        `${city.wilayaCode ?? ''} ${city.name.ar} ${city.name.fr} ${city.name.en} ${city.country[language]}`
      );
      return hay.includes(q);
    });
  }, [citySearch, language]);

  const municipalityOptions = useMemo(() => {
    const q = stripTashkeel(citySearch.trim());
    if (q) {
      const matched = ALGERIA_MUNICIPALITIES.filter((m) =>
        stripTashkeel(`${m.nameAr} ${m.nameFr} ${m.wilayaNameAr} ${m.wilayaCode}`).includes(q)
      );
      if (matched.length > 0) return matched.slice(0, 35);
    }
    return getMunicipalitiesForWilaya(selectedCityId);
  }, [citySearch, selectedCityId]);

  const activeCoords = useMemo(() => {
    if (customCoords) {
      return {
        lat: customCoords.lat,
        lng: customCoords.lng,
        method: 19,
        label: resolveCleanPlaceLabel(
          customCoords.lat,
          customCoords.lng,
          language,
          customCoords.label
        ),
      };
    }
    return {
      lat: activePreset.lat,
      lng: activePreset.lng,
      method: activePreset.method,
      label: `${activePreset.name[language]}، ${activePreset.country[language]}`,
    };
  }, [customCoords, activePreset, language]);

  const qiblaBearing = useMemo(
    () => Math.round(computeQiblaBearing(activeCoords.lat, activeCoords.lng)),
    [activeCoords.lat, activeCoords.lng]
  );

  const distanceToKaabaKm = useMemo(
    () => computeDistanceToKaabaKm(activeCoords.lat, activeCoords.lng),
    [activeCoords.lat, activeCoords.lng]
  );

  const solarPos = useMemo(
    () => computeSolarPosition(new Date(nowTick), activeCoords.lat, activeCoords.lng),
    [nowTick, activeCoords.lat, activeCoords.lng]
  );

  const lunarPos = useMemo(
    () => computeLunarMetrics(new Date(nowTick), activeCoords.lat, activeCoords.lng),
    [nowTick, activeCoords.lat, activeCoords.lng]
  );

  const qiblaSunOffset = ((qiblaBearing - solarPos.azimuthDeg) % 360 + 360) % 360;

  useEffect(() => {
    if (!sensorActive) {
      hasAbsoluteFixRef.current = false;
      setSensorPrecision('idle');
      return;
    }

    const getScreenOrientationAngle = (): number => {
      const screenAngle =
        typeof window.screen?.orientation?.angle === 'number'
          ? window.screen.orientation.angle
          : typeof (window as unknown as { orientation?: number }).orientation === 'number'
            ? (window as unknown as { orientation: number }).orientation
            : 0;
      return ((screenAngle % 360) + 360) % 360;
    };

    const commitTilt = (event: DeviceOrientationEvent) => {
      if (typeof event.beta === 'number' && !Number.isNaN(event.beta)) {
        const pitch = Math.max(-90, Math.min(90, Math.round(event.beta)));
        const roll =
          typeof event.gamma === 'number' && !Number.isNaN(event.gamma)
            ? Math.max(-90, Math.min(90, Math.round(event.gamma)))
            : 0;
        setTiltAngles({ pitch, roll });
      }
    };

    const commitHeading = (rawMagneticNorthDeg: number) => {
      const screenAngle = getScreenOrientationAngle();
      let corrected = (rawMagneticNorthDeg + screenAngle) % 360;
      if (compassInvertHeading) {
        corrected = (360 - corrected) % 360;
      }
      corrected = (corrected + compassCalibOffset + 720) % 360;

      // Circular low-pass smoothing to eliminate jitter across 0°/360° boundary
      const prev = smoothedHeadingRef.current;
      const diff = ((corrected - prev + 540) % 360) - 180;
      const next = ((prev + diff * 0.28) % 360 + 360) % 360;
      smoothedHeadingRef.current = next;
      setDeviceHeading(Math.round(next));
    };

    const handleAbsolute = (event: DeviceOrientationEvent) => {
      commitTilt(event);
      if (typeof event.alpha !== 'number' || Number.isNaN(event.alpha)) return;
      // On Android Chrome W3C deviceorientationabsolute: alpha rotates CCW from North -> CW heading = (360 - alpha)
      hasAbsoluteFixRef.current = true;
      setSensorPrecision('absolute');
      commitHeading((360 - event.alpha) % 360);
    };

    const handleStandard = (event: DeviceOrientationEvent) => {
      commitTilt(event);
      const webkitHeading = (event as unknown as { webkitCompassHeading?: number })
        .webkitCompassHeading;
      if (typeof webkitHeading === 'number' && !Number.isNaN(webkitHeading)) {
        hasAbsoluteFixRef.current = true;
        setSensorPrecision('absolute');
        commitHeading(webkitHeading);
        return;
      }
      if (event.absolute === true && typeof event.alpha === 'number' && !Number.isNaN(event.alpha)) {
        hasAbsoluteFixRef.current = true;
        setSensorPrecision('absolute');
        commitHeading((360 - event.alpha) % 360);
        return;
      }
      // Strictly ignore relative gyro updates once true absolute North sensor is confirmed
      if (hasAbsoluteFixRef.current) return;
      if (typeof event.alpha === 'number' && !Number.isNaN(event.alpha)) {
        setSensorPrecision('relative_fallback');
        commitHeading((360 - event.alpha) % 360);
      }
    };

    window.addEventListener('deviceorientationabsolute', handleAbsolute as EventListener, true);
    window.addEventListener('deviceorientation', handleStandard, true);
    return () => {
      window.removeEventListener('deviceorientationabsolute', handleAbsolute as EventListener, true);
      window.removeEventListener('deviceorientation', handleStandard, true);
    };
  }, [sensorActive, compassCalibOffset, compassInvertHeading]);

  const handleToggleCompassSensor = async () => {
    if (sensorActive) {
      setSensorActive(false);
      return;
    }
    const DevOrient = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (DevOrient && typeof DevOrient.requestPermission === 'function') {
      try {
        const perm = await DevOrient.requestPermission();
        if (perm === 'granted') setSensorActive(true);
      } catch {
        // user denied or unsupported
      }
    } else {
      setSensorActive(true);
    }
  };

  const fetchTimings = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    const cacheKey = `maalem_prayer_cache_${activeCoords.lat.toFixed(2)}_${activeCoords.lng.toFixed(2)}_${activeCoords.method}`;
    try {
      const url = `https://api.aladhan.com/v1/timings?latitude=${activeCoords.lat}&longitude=${activeCoords.lng}&method=${activeCoords.method}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Network error');
      const json = await res.json();
      if (json.code !== 200 || !json.data?.timings) {
        throw new Error('Invalid timings payload');
      }
      const raw = json.data.timings;
      const cleanTimings: Record<PrayerNameKey, string> = {
        Fajr: String(raw.Fajr).slice(0, 5),
        Sunrise: String(raw.Sunrise).slice(0, 5),
        Dhuhr: String(raw.Dhuhr).slice(0, 5),
        Asr: String(raw.Asr).slice(0, 5),
        Maghrib: String(raw.Maghrib).slice(0, 5),
        Isha: String(raw.Isha).slice(0, 5),
      };
      try {
        localStorage.setItem(cacheKey, JSON.stringify(cleanTimings));
      } catch {
        // Ignore storage quota issues
      }
      setTimings(cleanTimings);
      onSyncPrayerTimings?.(cleanTimings);
    } catch {
      try {
        const cachedRaw = localStorage.getItem(cacheKey);
        if (cachedRaw) {
          const parsed = JSON.parse(cachedRaw) as Record<PrayerNameKey, string>;
          setTimings(parsed);
          onSyncPrayerTimings?.(parsed);
          return;
        }
      } catch {
        // Ignore parse error
      }
      setErrorMsg(t.prayers.errorTimes);
    } finally {
      setLoading(false);
    }
  }, [activeCoords.lat, activeCoords.lng, activeCoords.method, onSyncPrayerTimings, t.prayers.errorTimes]);

  useEffect(() => {
    void fetchTimings();
  }, [fetchTimings]);

  useEffect(() => {
    const timer = window.setInterval(() => setNowTick(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const handleDetectGps = async () => {
    setLocatingGps(true);
    setGpsError(null);
    if (isNativeAndroidApp()) {
      try {
        const pos = await getNativeCurrentLocation();
        const lat = Number(pos.lat.toFixed(4));
        const lng = Number(pos.lng.toFixed(4));
        const cleanLabel = await reverseGeocodePlaceName(lat, lng, language).catch(() =>
          resolveCleanPlaceLabel(lat, lng, language)
        );
        onSetCustomCoords({ lat, lng, label: cleanLabel });
        setLocatingGps(false);
        return;
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err || '');
        if (msg.includes('GPS_DISABLED')) {
          setGpsError('خدمة الموقع (GPS) مغلقة في هاتفك. جارٍ فتح إعدادات الموقع لتفعيلها.');
          void openNativeLocationSettings();
        } else if (msg.includes('LOCATION_PERMISSION_DENIED')) {
          setGpsError('يرجى السماح بصلاحية الموقع للتطبيق من إعدادات الأندرويد ثم إعادة المحاولة.');
        } else {
          setGpsError(t.prayers.gpsError);
        }
        setLocatingGps(false);
        return;
      }
    }
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setGpsError(t.prayers.gpsError);
      setLocatingGps(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lng = Number(pos.coords.longitude.toFixed(4));
        const cleanLabel = await reverseGeocodePlaceName(lat, lng, language).catch(() =>
          resolveCleanPlaceLabel(lat, lng, language)
        );
        onSetCustomCoords({
          lat,
          lng,
          label: cleanLabel,
        });
        setLocatingGps(false);
      },
      () => {
        setGpsError(t.prayers.gpsError);
        setLocatingGps(false);
      },
      { enableHighAccuracy: true, timeout: 9000 }
    );
  };

  const [locatingNet, setLocatingNet] = useState(false);

  const handleDetectViaInternet = async () => {
    setLocatingNet(true);
    setGpsError(null);
    const res = await detectLocationViaInternet(language);
    setLocatingNet(false);
    if (!res) {
      setGpsError(
        language === 'ar'
          ? 'تعذر تحديد الموقع عبر الإنترنت حالياً، يرجى اختيار الولاية أو استخدام GPS.'
          : 'Could not detect location via internet; please select your city or use GPS.'
      );
      return;
    }
    onSetCustomCoords({
      lat: res.lat,
      lng: res.lng,
      label: res.label,
    });
  };

  // Compute Next Prayer & Countdown
  const nextPrayerInfo = useMemo(() => {
    if (!timings) return null;
    const now = new Date(nowTick);
    for (const p of ORDERED_PRAYERS) {
      if (p === 'Sunrise') continue;
      const dt = parseTimeToday(timings[p]);
      if (dt.getTime() > now.getTime()) {
        const diffSec = Math.floor((dt.getTime() - now.getTime()) / 1000);
        const h = Math.floor(diffSec / 3600);
        const m = Math.floor((diffSec % 3600) / 60);
        const s = diffSec % 60;
        return {
          key: p,
          time: timings[p],
          countdown: `${formatDigits(String(h).padStart(2, '0'))}:${formatDigits(String(m).padStart(2, '0'))}:${formatDigits(String(s).padStart(2, '0'))}`,
        };
      }
    }
    // After Isha -> next is Fajr tomorrow
    const fajrTomorrow = parseTimeToday(timings.Fajr);
    fajrTomorrow.setDate(fajrTomorrow.getDate() + 1);
    const diffSec = Math.max(0, Math.floor((fajrTomorrow.getTime() - now.getTime()) / 1000));
    const h = Math.floor(diffSec / 3600);
    const m = Math.floor((diffSec % 3600) / 60);
    const s = diffSec % 60;
    return {
      key: 'Fajr' as PrayerNameKey,
      time: timings.Fajr,
      countdown: `${formatDigits(String(h).padStart(2, '0'))}:${formatDigits(String(m).padStart(2, '0'))}:${formatDigits(String(s).padStart(2, '0'))}`,
    };
  }, [timings, nowTick]);

  // Compute Sun/Moon Celestial Arc, Last Third of the Night, Midnight & Ramadan Suhoor
  const celestialInfo = useMemo(() => {
    if (!timings) return null;
    const now = new Date(nowTick);
    const todayFajr = parseTimeToday(timings.Fajr);
    const todaySunrise = parseTimeToday(timings.Sunrise);
    const todayMaghrib = parseTimeToday(timings.Maghrib);

    // Determine active night envelope (Maghrib -> Fajr)
    let nightStart = new Date(todayMaghrib);
    let nightEnd = new Date(todayFajr);
    if (now.getTime() < todayFajr.getTime()) {
      nightStart.setDate(nightStart.getDate() - 1);
    } else {
      nightEnd.setDate(nightEnd.getDate() + 1);
    }

    const nightDurationMs = Math.max(60_000, nightEnd.getTime() - nightStart.getTime());
    const midnightDate = new Date(nightStart.getTime() + nightDurationMs / 2);
    const lastThirdStart = new Date(nightStart.getTime() + (nightDurationMs * 2) / 3);
    const imsakDate = new Date(nightEnd.getTime() - 10 * 60_000);
    const suhoorBestStart = new Date(Math.max(lastThirdStart.getTime(), nightEnd.getTime() - 90 * 60_000));

    const isDaytime = now.getTime() >= todaySunrise.getTime() && now.getTime() < todayMaghrib.getTime();
    const isNight = now.getTime() >= nightStart.getTime() && now.getTime() <= nightEnd.getTime();
    const inLastThird = now.getTime() >= lastThirdStart.getTime() && now.getTime() <= nightEnd.getTime();

    let dayProgress = 0.5;
    if (isDaytime) {
      dayProgress = Math.min(
        1,
        Math.max(0, (now.getTime() - todaySunrise.getTime()) / Math.max(1, todayMaghrib.getTime() - todaySunrise.getTime()))
      );
    }

    let nightProgress = 0.72;
    if (isNight) {
      nightProgress = Math.min(1, Math.max(0, (now.getTime() - nightStart.getTime()) / nightDurationMs));
    }

    const hijri = getHijriMonthDay(now);
    const isRamadan = hijri.month === 9;
    const moonPhaseRatio = Math.min(1, Math.max(0.05, hijri.day / 29.5));

    return {
      isDaytime,
      inLastThird,
      dayProgress,
      nightProgress,
      midnightTime: formatHHMM(midnightDate),
      lastThirdTime: formatHHMM(lastThirdStart),
      fajrTime: timings.Fajr,
      sunriseTime: timings.Sunrise,
      maghribTime: timings.Maghrib,
      suhoorWindow: `${formatHHMM(suhoorBestStart)} – ${formatHHMM(imsakDate)}`,
      imsakTime: formatHHMM(imsakDate),
      isRamadan,
      hijriDay: hijri.day,
      moonPhaseRatio,
    };
  }, [timings, nowTick]);

  const signedQiblaTurn = ((qiblaBearing - deviceHeading + 540) % 360) - 180;
  const qiblaDelta = Math.abs(signedQiblaTurn);
  const isQiblaAligned = qiblaDelta <= 4;

  const windBearingDeg = Math.round(weather?.windDirectionDeg ?? ((deviceHeading + 45) % 360));
  const isLevelHorizon = Math.abs(tiltAngles.pitch) <= 3 && Math.abs(tiltAngles.roll) <= 3;

  const activeInstrumentTarget =
    compassKind === 'qibla'
      ? qiblaBearing
      : compassKind === 'true_north' || compassKind === 'precision_360'
        ? 0
        : compassKind === 'solar_sun'
          ? solarPos.azimuthDeg
          : compassKind === 'lunar_night'
            ? lunarPos.azimuthDeg
            : compassKind === 'wind_traveler'
              ? windBearingDeg
              : compassKind === 'hiking_bearing'
                ? (qiblaBearing + 180) % 360
                : compassKind === 'cosmic_az'
                  ? Math.round((solarPos.azimuthDeg + lunarPos.azimuthDeg) / 2) % 360
                  : deviceHeading;

  const signedInstrumentTurn = ((activeInstrumentTarget - deviceHeading + 540) % 360) - 180;
  const instrumentDelta = Math.abs(signedInstrumentTurn);
  const isInstrumentAligned =
    compassKind === 'maritime_tilt'
      ? isLevelHorizon
      : compassKind === 'true_north' || compassKind === 'precision_360'
        ? Math.min(deviceHeading, 360 - deviceHeading) <= 4
        : instrumentDelta <= 4;

  const cardinalEnCode = (deg: number): string => {
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    return dirs[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
  };

  const COMPASS_INSTRUMENTS: { id: CompassInstrumentKind; label: Record<Language, string>; icon: string }[] = [
    { id: 'qibla', label: { ar: 'القبلة', fr: 'Qibla', en: 'Qibla' }, icon: '🕋' },
    { id: 'precision_360', label: { ar: 'الملاحية 360°', fr: '360° NW', en: '360° NW' }, icon: '🎯' },
    { id: 'true_north', label: { ar: 'الشمال الحقيقي', fr: 'Nord Vrai', en: 'True North' }, icon: '🧭' },
    { id: 'solar_sun', label: { ar: 'الشمسية', fr: 'Solaire', en: 'Solar' }, icon: '☀️' },
    { id: 'lunar_night', label: { ar: 'القمرية', fr: 'Lunaire', en: 'Lunar' }, icon: '🌙' },
    { id: 'maritime_tilt', label: { ar: 'الميلان البحرية', fr: 'Clinomètre', en: 'Clinometer' }, icon: '⚓' },
    { id: 'wind_traveler', label: { ar: 'المسافر والرياح', fr: 'Vent & Route', en: 'Traveler' }, icon: '🌬️' },
    { id: 'hiking_bearing', label: { ar: 'الرحلات والتضاريس', fr: 'Randonnée', en: 'Hiking' }, icon: '⛰️' },
    { id: 'cosmic_az', label: { ar: 'السماوية والفلك', fr: 'Céleste', en: 'Celestial' }, icon: '✨' },
  ];

  return (
    <section className="space-y-4">
      <AdhanPhoneSetupModal
        open={adhanSetupOpen}
        language={language}
        livePrayerTimings={timings}
        onClose={() => setAdhanSetupOpen(false)}
        onOpenAdhanStage={onOpenAdhanPanel ? () => onOpenAdhanPanel('stage') : undefined}
        onOpenMuezzins={onOpenAdhanPanel ? () => onOpenAdhanPanel('muezzins') : undefined}
        onOpenWallpapers={onOpenAdhanPanel ? () => onOpenAdhanPanel('wallpapers') : undefined}
      />

      {/* Instant 1-Tap Adhan Shortcuts Bar (Always Visible at the Top) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <button
          type="button"
          onClick={() => onOpenAdhanPanel?.('stage')}
          className="min-h-[46px] px-3 py-2 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 text-white shadow-sm active:scale-[0.98] transition cursor-pointer"
          style={{ backgroundColor: '#0f172a' }}
        >
          <Radio className="w-4 h-4 shrink-0 text-amber-300" />
          <span className="truncate">{language === 'fr' ? 'Écran Adhan' : 'شاشة الأذان'}</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenAdhanPanel?.('muezzins')}
          className="min-h-[46px] px-3 py-2 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 text-white shadow-sm active:scale-[0.98] transition cursor-pointer"
          style={{ backgroundColor: '#0b6a73' }}
        >
          <Mic className="w-4 h-4 shrink-0" />
          <span className="truncate">{language === 'fr' ? 'Muezzins (100)' : 'اختيار المؤذن (100)'}</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenAdhanPanel?.('wallpapers')}
          className="min-h-[46px] px-3 py-2 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 text-white shadow-sm active:scale-[0.98] transition cursor-pointer"
          style={{ backgroundColor: '#b45309' }}
        >
          <ImageIcon className="w-4 h-4 shrink-0" />
          <span className="truncate">{language === 'fr' ? 'Fonds animés' : 'الخلفيات الحية'}</span>
        </button>

        <button
          type="button"
          onClick={() => setAdhanSetupOpen(true)}
          className="min-h-[46px] px-3 py-2 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 text-white shadow-sm active:scale-[0.98] transition cursor-pointer"
          style={{ backgroundColor: '#e57a1c' }}
        >
          <Bell className="w-4 h-4 shrink-0" />
          <span className="truncate">{language === 'fr' ? "Activer l'Adhan" : 'تفعيل الأذان'}</span>
        </button>
      </div>

      {/* Header + Location + Traveler Mode Controls */}
      <div
        className="rounded-3xl p-6 sm:p-8 space-y-6"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
              {t.prayers.heading}
            </h1>
            <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
              {t.prayers.subheading}
            </p>
          </div>

          {/* Tebessa Live Clock + Traveler Mode Toggle Button */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <TebessaClockBadge language={language} variant="inline" />

            <button
              type="button"
              onClick={() => setAdhanSetupOpen(true)}
              className="min-h-[46px] px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 whitespace-nowrap transition-colors shrink-0 cursor-pointer"
              style={{
                backgroundColor: '#0b6a73',
                color: '#FFFFFF',
                border: '1.5px solid #0d9488',
              }}
            >
              <Bell className="w-4 h-4" />
              <span>{language === 'fr' ? "Activer l'Adhan" : 'تفعيل الأذان من الهاتف'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleTravelerMode}
              className="min-h-[46px] px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold flex items-center gap-2.5 whitespace-nowrap transition-colors shrink-0"
              style={{
                backgroundColor: travelerMode ? 'var(--gold-soft)' : 'var(--bg-surface-alt)',
                color: travelerMode ? 'var(--accent-gold)' : 'var(--text-primary)',
                border: `1.5px solid ${travelerMode ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
              }}
            >
              <Plane className="w-4 h-4" />
              <span>{travelerMode ? t.prayers.travelerActive : t.prayers.residentMode}</span>
            </button>
          </div>
        </div>

        {/* Location Selector & GPS Row */}
        <div
          className="pt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
          style={{ borderTop: '1px solid var(--border-subtle)' }}
        >
          <div className="lg:col-span-5 flex items-center gap-2.5">
            <MapPin className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-gold)' }} />
            <div className="min-w-0">
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {t.prayers.locationLabel}
              </div>
              <div className="text-sm font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                {activeCoords.label}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-wrap items-center lg:justify-end gap-2">
            <ImeSafeSearchInput
              value={citySearch}
              onValueChange={setCitySearch}
              placeholder={
                language === 'ar'
                  ? 'ابحث بالبلدية أو الولاية...'
                  : language === 'fr'
                    ? 'Commune ou wilaya...'
                    : 'Search commune/wilaya...'
              }
              ariaLabel={
                language === 'ar'
                  ? 'بحث في البلديات والولايات'
                  : 'Search municipalities and wilayas'
              }
              isRtl={language === 'ar'}
              iconSize="sm"
              className="flex-1 sm:flex-none sm:w-48"
              inputClassName={`min-h-[42px] py-1.5 rounded-xl text-xs font-medium ${
                language === 'ar' ? 'pr-8 pl-8' : 'pl-8 pr-8'
              }`}
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            />

            <select
              aria-label={t.prayers.selectCity}
              value={customCoords ? 'gps' : selectedCityId}
              onChange={(e) => {
                if (e.target.value !== 'gps') {
                  onSelectCityPreset(e.target.value);
                  setGpsError(null);
                }
              }}
              className="min-h-[42px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium outline-none max-w-full"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {customCoords && (
                <option value="gps">{activeCoords.label}</option>
              )}
              {filteredCityPresets.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.wilayaCode ? `${formatDigits(city.wilayaCode)} · ` : ''}
                  {city.name[language]} — {city.country[language]}
                </option>
              ))}
            </select>

            {municipalityOptions.length > 0 && (
              <select
                aria-label={language === 'ar' ? 'اختيار البلدية' : 'Choisir la commune'}
                value=""
                onChange={(e) => {
                  const picked = municipalityOptions.find(
                    (m) => `${m.wilayaId}::${m.nameAr}` === e.target.value
                  );
                  if (!picked) return;
                  onSelectCityPreset(picked.wilayaId);
                  onSetCustomCoords({
                    lat: picked.lat,
                    lng: picked.lng,
                    label:
                      language === 'ar'
                        ? `بلدية ${picked.nameAr}، ${picked.wilayaNameAr}، الجزائر`
                        : `${picked.nameFr}, ${picked.wilayaNameAr}, Algérie`,
                  });
                  setGpsError(null);
                }}
                className="min-h-[42px] px-3 py-1.5 rounded-xl text-xs font-medium outline-none max-w-full"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <option value="">
                  {language === 'ar' ? 'اختيار البلدية الدقيقة...' : 'Choisir la commune...'}
                </option>
                {municipalityOptions.map((m) => (
                  <option key={`${m.wilayaId}::${m.nameAr}`} value={`${m.wilayaId}::${m.nameAr}`}>
                    {language === 'ar'
                      ? `${m.nameAr} (${m.wilayaNameAr})`
                      : `${m.nameFr} (${m.wilayaNameAr})`}
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              onClick={handleDetectGps}
              disabled={locatingGps}
              className="min-h-[42px] px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap transition-colors"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-contrast)',
              }}
            >
              <LocateFixed className="w-4 h-4" />
              <span>{locatingGps ? t.prayers.detectingGps : t.prayers.detectGpsBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => void handleDetectViaInternet()}
              disabled={locatingNet}
              className="min-h-[42px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors"
              style={{
                backgroundColor: 'var(--gold-soft)',
                color: 'var(--accent-gold)',
                border: '1px solid var(--accent-gold)',
              }}
            >
              {locatingNet ? <Loader2 className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
              <span>
                {locatingNet
                  ? language === 'ar'
                    ? 'جارٍ التحديد...'
                    : 'Locating...'
                  : language === 'ar'
                    ? 'تحديد بالإنترنت'
                    : language === 'fr'
                      ? 'Via Internet'
                      : 'Via Internet'}
              </span>
            </button>
          </div>
        </div>

        {gpsError && (
          <p className="text-xs" style={{ color: 'var(--accent-gold)' }}>
            {gpsError}
          </p>
        )}
      </div>

      {/* Live Weather, Sky Themes, Rain Dua & Friday Response Hour (rendered below Qibla if Qibla shortcut opened) */}
      {!prioritizeQibla && (
        <WeatherWidgetCard
          language={language}
          cityLabel={activeCoords.label}
          weather={weather ?? null}
          loading={weatherLoading}
          maghribTime={timings?.Maghrib}
          onRefresh={onRefreshWeather ?? (() => undefined)}
          onTestRainReminder={onTestRainReminder}
          onTestFridayHour={onTestFridayHour}
        />
      )}

      <IslamicEvents2027Card />

      {/* Hero Next Prayer Countdown & Qibla Compass */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Next Prayer Countdown Card */}
        <div
          className={`${prioritizeQibla ? 'order-2 lg:order-1' : ''} lg:col-span-7 rounded-3xl p-6 sm:p-7 flex flex-col justify-between`}
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-center justify-between gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
            <span>{t.prayers.nextPrayerLabel}</span>
            <span>{t.prayers.methodAlgeria}</span>
          </div>

          {nextPrayerInfo ? (
            <div className="my-4 flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="font-arabic-serif text-3xl sm:text-4xl font-bold" style={{ color: 'var(--accent-primary)' }}>
                  {t.prayers.prayerNames[nextPrayerInfo.key]}
                </div>
                <div className="text-base font-semibold tabular-nums mt-1" style={{ color: 'var(--text-secondary)' }}>
                  {formatDigits(nextPrayerInfo.time)}
                </div>
              </div>

              <div className="text-end">
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {t.prayers.remainingTime}
                </div>
                <div
                  dir="ltr"
                  className="text-3xl sm:text-4xl font-bold tabular-nums tracking-wider"
                  style={{ color: 'var(--accent-gold)' }}
                >
                  {nextPrayerInfo.countdown}
                </div>
              </div>
            </div>
          ) : (
            <div className="py-6 text-sm" style={{ color: 'var(--text-muted)' }}>
              {t.prayers.loadingTimes}
            </div>
          )}

          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {travelerMode ? t.prayers.travelerModeSubtitle : t.prayers.travelerModeTitle}
          </p>
        </div>

        {/* Multi-Instrument Astronomical Compass & Qibla Studio Card */}
        <div
          className={`${prioritizeQibla ? 'order-1 lg:order-2' : ''} lg:col-span-5 rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-4`}
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: `1.5px solid ${isInstrumentAligned ? '#10B981' : 'var(--border-subtle)'}`,
            boxShadow: isInstrumentAligned ? '0 0 24px rgba(16, 185, 129, 0.22)' : 'var(--shadow-card)',
          }}
        >
          {/* Multi-Type Compass Mode Selector */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
              <span>
                {language === 'ar'
                  ? 'نوع البوصلة والأداة الملاحية'
                  : language === 'fr'
                    ? 'Type de boussole'
                    : 'Compass Instrument Type'}
              </span>
              <span className="tabular-nums font-mono" style={{ color: 'var(--accent-gold)' }}>
                {COMPASS_INSTRUMENTS.find((c) => c.id === compassKind)?.icon}{' '}
                {COMPASS_INSTRUMENTS.find((c) => c.id === compassKind)?.label[language]}
              </span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-3 gap-1.5">
              {COMPASS_INSTRUMENTS.map((inst) => {
                const active = compassKind === inst.id;
                return (
                  <button
                    key={inst.id}
                    type="button"
                    onClick={() => setCompassKind(inst.id)}
                    className="min-h-[32px] px-2 py-1 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer truncate"
                    style={{
                      backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                      color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                      border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                    }}
                  >
                    <span>{inst.icon}</span>
                    <span className="truncate">{inst.label[language]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--accent-gold)' }}>
                <Compass className="w-4 h-4 shrink-0" />
                <span>
                  {compassKind === 'qibla'
                    ? t.prayers.qiblaLabel
                    : COMPASS_INSTRUMENTS.find((c) => c.id === compassKind)?.label[language]}
                </span>
              </div>
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className="text-3xl sm:text-4xl font-bold tabular-nums" style={{ color: 'var(--text-primary)' }}>
                  {compassKind === 'maritime_tilt'
                    ? `${formatDigits(tiltAngles.pitch)}° / ${formatDigits(tiltAngles.roll)}°`
                    : `${formatDigits(
                        compassKind === 'true_north' || compassKind === 'precision_360'
                          ? deviceHeading
                          : activeInstrumentTarget
                      )}°`}
                </span>
                {(compassKind === 'precision_360' || activeCompassTheme.id === 'precision_360_nw') && (
                  <span
                    dir="ltr"
                    className="px-2.5 py-0.5 rounded-lg bg-zinc-950 text-sm font-black font-mono tracking-wide border border-zinc-700"
                  >
                    <span className="text-red-500">{deviceHeading}°</span>{' '}
                    <span className="text-white">{cardinalEnCode(deviceHeading)}</span>
                  </span>
                )}
                <span
                  className="text-xs font-bold"
                  style={{
                    color: isInstrumentAligned ? '#10B981' : 'var(--accent-gold)',
                  }}
                >
                  {compassKind === 'maritime_tilt'
                    ? isLevelHorizon
                      ? language === 'ar'
                        ? '· أفق متزن ✓'
                        : '· Horizon Level ✓'
                      : language === 'ar'
                        ? '· ميلان حاد'
                        : '· Tilted'
                    : isInstrumentAligned
                      ? language === 'ar'
                        ? '· متطابق تماماً ✓'
                        : language === 'fr'
                          ? '· Alignée ✓'
                          : '· Aligned ✓'
                      : `· ${describeQiblaCompass(
                          compassKind === 'true_north' || compassKind === 'precision_360'
                            ? deviceHeading
                            : activeInstrumentTarget,
                          language
                        )}`}
                </span>
              </div>

              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                {compassKind === 'qibla'
                  ? isQiblaAligned
                    ? language === 'ar'
                      ? 'استقبل هذا الاتجاه مباشرةً نحو الكعبة المشرفة'
                      : 'Face this direction directly toward the Kaaba'
                    : language === 'ar'
                      ? `${signedQiblaTurn > 0 ? 'أدِر يميناً' : 'أدِر يساراً'} بمقدار ${formatDigits(Math.round(qiblaDelta))}°`
                      : `${signedQiblaTurn > 0 ? 'Turn right' : 'Turn left'} ${Math.round(qiblaDelta)}°`
                  : compassKind === 'true_north' || compassKind === 'precision_360'
                    ? language === 'ar'
                      ? `السمت الملاحي الحالي: ${formatDigits(deviceHeading)}° ${cardinalEnCode(deviceHeading)} (${describeQiblaCompass(deviceHeading, language)})`
                      : `Heading: ${formatDigits(deviceHeading)}° ${cardinalEnCode(deviceHeading)}`
                    : compassKind === 'solar_sun'
                      ? language === 'ar'
                        ? `ارتفاع الشمس الفلكي: ${formatDigits(solarPos.elevationDeg)}° · فرق القبلة ${formatDigits(qiblaSunOffset)}°`
                        : `Solar elevation: ${formatDigits(solarPos.elevationDeg)}°`
                      : compassKind === 'lunar_night'
                        ? language === 'ar'
                          ? `${lunarPos.phaseName.ar} · الإضاءة ${formatDigits(lunarPos.illuminationPct)}% (عمر القمر ${formatDigits(lunarPos.ageDays)} يوم)`
                          : `${lunarPos.phaseName[language]} · Illumination ${formatDigits(lunarPos.illuminationPct)}%`
                        : compassKind === 'maritime_tilt'
                          ? language === 'ar'
                            ? `الميلان الطولي (Pitch): ${formatDigits(tiltAngles.pitch)}° · الجانبي (Roll): ${formatDigits(tiltAngles.roll)}°`
                            : `Pitch: ${formatDigits(tiltAngles.pitch)}° · Roll: ${formatDigits(tiltAngles.roll)}°`
                          : compassKind === 'hiking_bearing'
                            ? language === 'ar'
                              ? `خط العودة العكسي: ${formatDigits((qiblaBearing + 180) % 360)}° · زاوية التقدم ${formatDigits(qiblaBearing)}°`
                              : `Back azimuth: ${formatDigits((qiblaBearing + 180) % 360)}°`
                            : compassKind === 'cosmic_az'
                              ? language === 'ar'
                                ? `السمت السماوي المتوسط: ${formatDigits(activeInstrumentTarget)}° (الشمس ${formatDigits(solarPos.azimuthDeg)}° · القمر ${formatDigits(lunarPos.azimuthDeg)}°)`
                                : `Celestial midpoint: ${formatDigits(activeInstrumentTarget)}°`
                              : language === 'ar'
                                ? `اتجاه الرياح ${formatDigits(windBearingDeg)}° · السرعة ${formatDigits(Math.round(weather?.windKmh ?? 12))} كم/س`
                                : `Wind ${formatDigits(windBearingDeg)}° · ${formatDigits(Math.round(weather?.windKmh ?? 12))} km/h`}
              </p>

              <div className="text-[11px] tabular-nums space-y-0.5" style={{ color: 'var(--text-muted)' }}>
                <div>
                  {language === 'ar'
                    ? `القبلة: ${formatDigits(qiblaBearing)}° · المسافة إلى الكعبة: ${formatDigits(distanceToKaabaKm.toLocaleString('en-US'))} كم`
                    : `Qibla: ${formatDigits(qiblaBearing)}° · Kaaba: ${formatDigits(distanceToKaabaKm.toLocaleString('en-US'))} km`}
                </div>
                {solarPos.elevationDeg > -1 && (
                  <div style={{ color: 'var(--accent-gold)' }}>
                    {language === 'ar'
                      ? `الشمس: ${formatDigits(solarPos.azimuthDeg)}° · القمر: ${formatDigits(lunarPos.azimuthDeg)}° (${formatDigits(lunarPos.illuminationPct)}%)`
                      : `Sun: ${formatDigits(solarPos.azimuthDeg)}° · Moon: ${formatDigits(lunarPos.azimuthDeg)}° (${formatDigits(lunarPos.illuminationPct)}%)`}
                  </div>
                )}
              </div>
            </div>

            {/* Precision Glassmorphic Compass Dial */}
            <div className="relative w-36 h-36 shrink-0">
              <button
                type="button"
                onClick={() => setQiblaStudioOpen(true)}
                aria-label={language === 'ar' ? 'تكبير بوصلة القبلة المتطورة' : 'Expand Precision Qibla Studio'}
                className="absolute -top-1 -left-1 z-20 w-7 h-7 rounded-lg flex items-center justify-center shadow-xs"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--accent-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
              <svg viewBox="0 0 160 160" className="w-full h-full drop-shadow-md" aria-hidden="true">
                <defs>
                  <radialGradient id="qiblaDialGrad" cx="45%" cy="38%" r="58%">
                    <stop offset="0%" stopColor={activeCompassTheme.needleColor} stopOpacity="0.28" />
                    <stop offset="68%" stopColor={activeCompassTheme.dialBg} stopOpacity="0.98" />
                    <stop offset="100%" stopColor={activeCompassTheme.ringStroke} stopOpacity="0.48" />
                  </radialGradient>
                  <linearGradient id="qiblaBevelMetal" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
                    <stop offset="35%" stopColor={activeCompassTheme.ringStroke} stopOpacity="0.95" />
                    <stop offset="70%" stopColor={activeCompassTheme.dialBg} stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#090D16" stopOpacity="0.85" />
                  </linearGradient>
                  <radialGradient id="qiblaGlassDome" cx="35%" cy="24%" r="60%">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.36" />
                    <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.06" />
                    <stop offset="100%" stopColor="#000000" stopOpacity="0.16" />
                  </radialGradient>
                  <linearGradient id="qiblaRayGrad" x1="50%" y1="100%" x2="50%" y2="0%">
                    <stop offset="0%" stopColor={activeCompassTheme.rayColor} stopOpacity="0.08" />
                    <stop offset="100%" stopColor={activeCompassTheme.rayColor} stopOpacity="0.62" />
                  </linearGradient>
                  <filter id="qibla3dNeedleShadow" x="-25%" y="-25%" width="150%" height="150%">
                    <feDropShadow dx="0" dy="1.8" stdDeviation="1.4" floodColor="#000000" floodOpacity="0.45" />
                  </filter>
                </defs>

                {/* 3D Outer Machined Metallic Bezel & Recessed Shadow */}
                <circle cx="80" cy="80" r="78" fill="url(#qiblaBevelMetal)" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
                <circle cx="80" cy="80" r="74" fill="url(#qiblaDialGrad)" stroke={activeCompassTheme.ringStroke} strokeWidth="2.2" />
                <circle
                  cx="80"
                  cy="80"
                  r="64"
                  fill="none"
                  stroke={isQiblaAligned ? '#10B981' : activeCompassTheme.ringStroke}
                  strokeOpacity={isQiblaAligned ? '0.98' : '0.52'}
                  strokeWidth={isQiblaAligned ? '2.5' : '1.6'}
                />
                {/* Distinct Authentic Artwork Layer for Every One of the 20 Compass Themes */}
                {activeCompassTheme.id === 'kaaba_gold' && (
                  <>
                    <circle cx="80" cy="80" r="69" fill="none" stroke="#1E293B" strokeWidth="7" strokeDasharray="3 4" />
                    <circle cx="80" cy="80" r="54" fill="#FFFFFF" fillOpacity="0.94" />
                    <path d="M80 28 L86 72 L130 80 L86 88 L80 132 L74 88 L30 80 L74 72 Z" fill="#0F172A" fillOpacity="0.16" />
                  </>
                )}
                {activeCompassTheme.id === 'andalusi_turquoise' && (
                  <>
                    <circle cx="80" cy="80" r="64" fill="#0B0F17" />
                    <line x1="80" y1="54" x2="80" y2="106" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
                    <line x1="54" y1="80" x2="106" y2="80" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
                  </>
                )}
                {activeCompassTheme.id === 'rawdah_emerald' && (
                  <>
                    <circle cx="80" cy="80" r="64" fill="#E2E8F0" />
                    <circle cx="80" cy="80" r="30" fill="#1E293B" />
                    <text x="80" y="84" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#FFFFFF">33</text>
                  </>
                )}
                {activeCompassTheme.id === 'royal_sapphire' && (
                  <>
                    <rect x="30" y="30" width="100" height="100" rx="22" fill="#0B132B" stroke="#38BDF8" strokeWidth="1.5" />
                    <circle cx="80" cy="80" r="46" fill="none" stroke="#818CF8" strokeDasharray="4 4" strokeWidth="1.2" />
                  </>
                )}
                {activeCompassTheme.id === 'antique_brass' && (
                  <>
                    <circle cx="80" cy="80" r="66" fill="#F3E7C8" stroke="#92400E" strokeWidth="5" />
                    <circle cx="80" cy="80" r="50" fill="none" stroke="#B45309" strokeWidth="1" strokeDasharray="2 3" />
                  </>
                )}
                {activeCompassTheme.id === 'madinah_pearl' && (
                  <>
                    <circle cx="80" cy="80" r="66" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="4" />
                    <polygon points="80,44 87,80 80,116 73,80" fill="#0EA5E9" fillOpacity="0.25" />
                  </>
                )}
                {activeCompassTheme.id === 'obsidian_star' && (
                  <>
                    <rect x="20" y="20" width="120" height="120" rx="26" fill="#070A12" stroke="#22D3EE" strokeWidth="1.8" />
                    <text x="80" y="75" textAnchor="middle" fontSize="20" fontWeight="900" fill="#22D3EE">4D</text>
                  </>
                )}
                {activeCompassTheme.id === 'algerian_zellige' && (
                  <>
                    <circle cx="80" cy="80" r="56" fill="#10B981" fillOpacity="0.2" stroke="#34D399" strokeWidth="1.5" />
                    <line x1="80" y1="24" x2="80" y2="136" stroke="#34D399" strokeOpacity="0.55" strokeWidth="1.2" />
                    <line x1="24" y1="80" x2="136" y2="80" stroke="#34D399" strokeOpacity="0.55" strokeWidth="1.2" />
                    <circle cx="80" cy="80" r="24" fill="none" stroke="#A7F3D0" strokeWidth="1" />
                  </>
                )}
                {activeCompassTheme.id === 'rose_damascus' && (
                  <>
                    <rect x="24" y="24" width="112" height="112" rx="24" fill="#DC2626" fillOpacity="0.88" stroke="#FCA5A5" strokeWidth="2" />
                    <polygon points="56,56 106,52 96,102 52,98" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
                    <circle cx="56" cy="56" r="4" fill="#FFFFFF" />
                    <circle cx="106" cy="52" r="4" fill="#FFFFFF" />
                    <circle cx="96" cy="102" r="4" fill="#FFFFFF" />
                  </>
                )}
                {activeCompassTheme.id === 'qibla_jade_crystal' && (
                  <>
                    <circle cx="80" cy="80" r="64" fill="#062E24" stroke="#2DD4BF" strokeWidth="3.5" />
                    <polygon points="80,38 96,92 80,82 64,92" fill="#2DD4BF" fillOpacity="0.4" stroke="#5EEAD4" strokeWidth="1.5" />
                  </>
                )}
                {activeCompassTheme.id === 'maghreb_indigo_gold' && (
                  <>
                    <ellipse cx="80" cy="82" rx="64" ry="44" fill="#0F172A" stroke="#F59E0B" strokeWidth="2.5" />
                    <polygon points="80,46 88,82 80,116 72,82" fill="#F87171" fillOpacity="0.5" />
                  </>
                )}
                {activeCompassTheme.id === 'desert_amber_sun' && (
                  <>
                    <rect x="18" y="18" width="124" height="124" rx="28" fill="#F97316" stroke="#FDBA74" strokeWidth="2" />
                    <circle cx="80" cy="80" r="48" fill="#FFFFFF" />
                  </>
                )}
                {activeCompassTheme.id === 'haram_marble_teal' && (
                  <>
                    <circle cx="80" cy="80" r="62" fill="#0F172A" stroke="#F59E0B" strokeWidth="2" strokeDasharray="5 2" />
                    <text x="80" y="88" textAnchor="middle" fontSize="22" fontWeight="900" fill="#FFFFFF" className="font-mono">225</text>
                  </>
                )}
                {activeCompassTheme.id === 'celestial_silver_dial' && (
                  <>
                    <circle cx="80" cy="80" r="60" fill="#111827" stroke="#22C55E" strokeWidth="2.5" strokeDasharray="18 4 6 4" />
                    <path d="M40 108 A48 48 0 0 1 120 108" fill="none" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
                  </>
                )}
                {activeCompassTheme.id === 'cordoba_crimson_gold' && (
                  <>
                    <circle cx="80" cy="80" r="66" fill="#111827" />
                    <circle cx="80" cy="80" r="42" fill="#020617" stroke="#94A3B8" strokeWidth="1.2" />
                    <text x="80" y="77" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#38BDF8" className="font-mono">11:26</text>
                  </>
                )}
                {activeCompassTheme.id === 'astrolabe_brass' && (
                  <>
                    <circle cx="80" cy="80" r="64" fill="#090D12" stroke="#EF4444" strokeWidth="1.5" />
                    <line x1="28" y1="80" x2="132" y2="80" stroke="#EF4444" strokeWidth="2" />
                    <circle cx="56" cy="64" r="5" fill="#22C55E" />
                  </>
                )}
                {activeCompassTheme.id === 'maritime_compass' && (
                  <>
                    <path d="M16 80 A64 64 0 0 1 144 80 Z" fill="#0284C7" fillOpacity="0.48" />
                    <path d="M16 80 A64 64 0 0 0 144 80 Z" fill="#090D16" fillOpacity="0.82" />
                    <circle cx="80" cy="80" r="50" fill="none" stroke="#38BDF8" strokeWidth="1" strokeDasharray="3 3" />
                  </>
                )}
                {activeCompassTheme.id === 'digital_qibla_radar' && (
                  <>
                    <path d="M22 100 L52 60 L74 82 L102 48 L138 100 Z" fill="#E0F2FE" fillOpacity="0.85" />
                    <circle cx="80" cy="118" r="7" fill="#38BDF8" />
                  </>
                )}
                {activeCompassTheme.id === 'algerian_crescent' && (
                  <>
                    <circle cx="80" cy="80" r="64" fill="#FFFFFF" stroke="#10B981" strokeWidth="4" />
                    <rect x="114" y="20" width="22" height="22" rx="4" transform="rotate(-18 125 31)" fill="#0F172A" stroke="#FACC15" strokeWidth="1.8" />
                    <line x1="115" y1="27" x2="135" y2="27" stroke="#FACC15" strokeWidth="2" />
                  </>
                )}
                {activeCompassTheme.id === 'classic_nautical' && (
                  <>
                    <path d="M80 16 A64 64 0 0 0 80 144 Z" fill="#FACC15" fillOpacity="0.85" />
                    <path d="M80 16 A64 64 0 0 1 80 144 Z" fill="#2563EB" fillOpacity="0.85" />
                    <circle cx="80" cy="80" r="26" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                    <text x="80" y="84" textAnchor="middle" fontSize="13" fontWeight="900" fill="#0F172A">45°</text>
                  </>
                )}
                {activeCompassTheme.id === 'madinah_green_gold' && (
                  <>
                    <circle cx="80" cy="80" r="64" fill="#063B2D" stroke="#FACC15" strokeWidth="3.5" />
                    <circle cx="80" cy="80" r="48" fill="none" stroke="#34D399" strokeWidth="1" strokeDasharray="3 3" />
                    <path d="M58 96 L58 78 Q80 54 102 78 L102 96 Z" fill="#10B981" fillOpacity="0.28" stroke="#FDE047" strokeWidth="1.2" />
                  </>
                )}
                {activeCompassTheme.id === 'quds_dome_gold' && (
                  <>
                    <polygon points="80,18 124,36 142,80 124,124 80,142 36,124 18,80 36,36" fill="#0E2440" stroke="#F59E0B" strokeWidth="2.5" />
                    <circle cx="80" cy="80" r="34" fill="#F59E0B" fillOpacity="0.2" stroke="#FDE047" strokeWidth="1.4" />
                  </>
                )}
                {activeCompassTheme.id === 'andalus_astrolabe_night' && (
                  <>
                    <circle cx="80" cy="80" r="64" fill="#0A0D18" stroke="#D97706" strokeWidth="2.5" />
                    <circle cx="80" cy="68" r="36" fill="none" stroke="#F59E0B" strokeOpacity="0.45" strokeWidth="1.2" />
                    <circle cx="80" cy="80" r="26" fill="none" stroke="#38BDF8" strokeOpacity="0.5" strokeWidth="1" strokeDasharray="2 3" />
                  </>
                )}
                {activeCompassTheme.id === 'royal_pearl_emerald' && (
                  <>
                    <circle cx="80" cy="80" r="65" fill="#F8FAFC" stroke="#059669" strokeWidth="4" />
                    <path d="M80 26 L92 68 L134 80 L92 92 L80 134 L68 92 L26 80 L68 68 Z" fill="#059669" fillOpacity="0.14" stroke="#10B981" strokeWidth="1" />
                  </>
                )}
                {(activeCompassTheme.id === 'precision_360_nw' || compassKind === 'precision_360') && (
                  <>
                    <circle cx="80" cy="80" r="74" fill="#18181B" stroke="#09090B" strokeWidth="2.5" />
                    <circle cx="80" cy="80" r="54" fill="#E5E7EB" stroke="#27272A" strokeWidth="1.5" />
                    {['0', '30', '60', '90', '120', '150', '180', '210', '240', '270', '300', '330'].map((degLabel) => {
                      const d = Number(degLabel);
                      const rad = ((d - 90) * Math.PI) / 180;
                      const tx = 80 + Math.cos(rad) * 64;
                      const ty = 80 + Math.sin(rad) * 64 + 3;
                      return (
                        <text key={degLabel} x={tx} y={ty} textAnchor="middle" fontSize="6.5" fontWeight="bold" fill="#F4F4F5">
                          {degLabel}
                        </text>
                      );
                    })}
                    {/* Lubber sight prongs at top & notch at bottom */}
                    <path d="M74 26 L74 42 M86 26 L86 42" stroke="#18181B" strokeWidth="3.5" strokeLinecap="round" />
                    <polygon points="80,130 75,137 85,137" fill="#18181B" />
                  </>
                )}

                {/* Top Device Reference Lubber Triangle */}
                <polygon points="80,3 84,11 76,11" fill={isQiblaAligned ? '#10B981' : activeCompassTheme.needleColor} />

                {/* Rotating Compass Rose */}
                <g transform={`rotate(${-deviceHeading} 80 80)`}>
                  {Array.from({ length: 36 }, (_, idx) => {
                    const deg = idx * 10;
                    const major = deg % 90 === 0;
                    const medium = deg % 30 === 0;
                    return (
                      <line
                        key={deg}
                        x1="80"
                        y1={major ? 14 : medium ? 16 : 18}
                        x2="80"
                        y2="22"
                        stroke={major ? activeCompassTheme.needleColor : activeCompassTheme.cardinalColor}
                        strokeOpacity={major ? 0.95 : medium ? 0.65 : 0.35}
                        strokeWidth={major ? 2 : 1}
                        transform={`rotate(${deg} 80 80)`}
                      />
                    );
                  })}

                  <text x="80" y="33" textAnchor="middle" fontSize="10" fontWeight="bold" fill={activeCompassTheme.needleColor}>
                    {language === 'ar' && activeCompassTheme.id !== 'precision_360_nw' ? 'ش' : 'N'}
                  </text>
                  <text x="132" y="83" textAnchor="middle" fontSize="9" fontWeight="bold" fill={activeCompassTheme.cardinalColor}>
                    {language === 'ar' && activeCompassTheme.id !== 'precision_360_nw' ? 'ق' : 'E'}
                  </text>
                  <text x="80" y="135" textAnchor="middle" fontSize="9" fontWeight="bold" fill={activeCompassTheme.cardinalColor}>
                    {language === 'ar' && activeCompassTheme.id !== 'precision_360_nw' ? 'ج' : 'S'}
                  </text>
                  <text x="28" y="83" textAnchor="middle" fontSize="9" fontWeight="bold" fill={activeCompassTheme.cardinalColor}>
                    {language === 'ar' && activeCompassTheme.id !== 'precision_360_nw' ? 'غ' : 'W'}
                  </text>

                  {/* Astronomical Live Sun Azimuth Marker */}
                  {(compassKind === 'solar_sun' || compassKind === 'cosmic_az' || (showSolarOverlay && solarPos.elevationDeg > -1)) && (
                    <g transform={`rotate(${solarPos.azimuthDeg} 80 80)`}>
                      <line
                        x1="80"
                        y1="80"
                        x2="80"
                        y2="23"
                        stroke="#FBBF24"
                        strokeWidth={compassKind === 'solar_sun' ? '2.4' : '1.2'}
                        strokeDasharray={compassKind === 'solar_sun' ? undefined : '3 3'}
                        strokeOpacity={compassKind === 'solar_sun' ? '0.98' : '0.8'}
                      />
                      <circle
                        cx="80"
                        cy="21"
                        r={compassKind === 'solar_sun' ? '6.5' : '5'}
                        fill="#FBBF24"
                        stroke="#FEF08A"
                        strokeWidth="1.5"
                      />
                    </g>
                  )}

                  {/* Lunar Azimuth Marker */}
                  {(compassKind === 'lunar_night' || compassKind === 'cosmic_az') && (
                    <g transform={`rotate(${lunarPos.azimuthDeg} 80 80)`}>
                      <line x1="80" y1="80" x2="80" y2="24" stroke="#C4B5FD" strokeWidth="2.4" strokeLinecap="round" />
                      <circle cx="80" cy="22" r="7" fill="#1E1B4B" stroke="#DDD6FE" strokeWidth="1.5" />
                      <path d="M82 17 A5 5 0 1 0 82 27 A4 4 0 1 1 82 17 Z" fill="#EDE9FE" />
                    </g>
                  )}

                  {/* Magnetic True North / Precision 360 Red-Tipped Black Needle */}
                  {(compassKind === 'true_north' || compassKind === 'precision_360' || compassKind === 'maritime_tilt' || compassKind === 'wind_traveler' || compassKind === 'hiking_bearing' || activeCompassTheme.id === 'precision_360_nw') && (
                    <g>
                      <polygon points="80,26 84,80 76,80" fill="#18181B" />
                      <polygon points="80,26 83.2,40 76.8,40" fill="#DC2626" />
                      <polygon points="80,134 84,80 76,80" fill="#3F3F46" stroke="#D4D4D8" strokeWidth="0.6" />
                    </g>
                  )}

                  {/* Wind Direction Vector */}
                  {compassKind === 'wind_traveler' && (
                    <g transform={`rotate(${windBearingDeg} 80 80)`}>
                      <line x1="80" y1="80" x2="80" y2="24" stroke="#38BDF8" strokeWidth="2.5" strokeDasharray="4 2" />
                      <polygon points="80,15 86,28 80,24 74,28" fill="#38BDF8" />
                    </g>
                  )}

                  {/* Hiking Back-Azimuth Vector */}
                  {compassKind === 'hiking_bearing' && (
                    <g transform={`rotate(${(qiblaBearing + 180) % 360} 80 80)`}>
                      <line x1="80" y1="80" x2="80" y2="24" stroke="#10B981" strokeWidth="2.4" />
                      <polygon points="80,15 86,28 80,24 74,28" fill="#10B981" />
                    </g>
                  )}

                  {/* Qibla Bearing Beam & Kaaba Emblem (always shown on Qibla, subtle on secondary modes) */}
                  <g
                    transform={`rotate(${qiblaBearing} 80 80)`}
                    opacity={compassKind === 'qibla' ? 1 : 0.42}
                  >
                    <polygon points="80,80 62,22 98,22" fill="url(#qiblaRayGrad)" />
                    <line x1="80" y1="80" x2="80" y2="26" stroke={activeCompassTheme.needleColor} strokeWidth="2.5" strokeLinecap="round" />
                    <polygon points="80,15 86,28 80,25 74,28" fill={activeCompassTheme.needleColor} />
                    <rect x="73" y="34" width="14" height="14" rx="2.5" fill={activeCompassTheme.kaabaBg} stroke={activeCompassTheme.needleColor} strokeWidth="1.5" />
                    <line x1="74" y1="39" x2="86" y2="39" stroke={activeCompassTheme.needleColor} strokeWidth="1.8" />
                  </g>
                </g>

                {/* Dual Red Vertical Crosshairs for 360° NW Tactical Mode */}
                {(activeCompassTheme.id === 'precision_360_nw' || compassKind === 'precision_360') && (
                  <g pointerEvents="none">
                    <line x1="77.5" y1="24" x2="77.5" y2="136" stroke="#EF4444" strokeWidth="0.9" strokeOpacity="0.88" />
                    <line x1="82.5" y1="24" x2="82.5" y2="136" stroke="#EF4444" strokeWidth="0.9" strokeOpacity="0.88" />
                  </g>
                )}

                {/* Maritime Clinometer Artificial Horizon & Spirit Bubble Overlay */}
                {compassKind === 'maritime_tilt' && (
                  <g>
                    <circle cx="80" cy="80" r="26" fill="rgba(15, 23, 42, 0.45)" stroke="#38BDF8" strokeWidth="1.2" strokeDasharray="3 2" />
                    <line
                      x1="46"
                      y1={80 + Math.max(-24, Math.min(24, tiltAngles.pitch * 0.4))}
                      x2="114"
                      y2={80 + Math.max(-24, Math.min(24, tiltAngles.pitch * 0.4))}
                      stroke="#22D3EE"
                      strokeWidth="1.6"
                      transform={`rotate(${Math.max(-45, Math.min(45, tiltAngles.roll))} 80 80)`}
                    />
                    <circle
                      cx={80 + Math.max(-18, Math.min(18, tiltAngles.roll * 0.35))}
                      cy={80 + Math.max(-18, Math.min(18, tiltAngles.pitch * 0.35))}
                      r="4.5"
                      fill={isLevelHorizon ? '#10B981' : '#F59E0B'}
                      stroke="#FFFFFF"
                      strokeWidth="1"
                    />
                  </g>
                )}

                {/* 3D Sapphire Glass Dome Glare & Center Machined Pivot */}
                <circle cx="80" cy="80" r="72" fill="url(#qiblaGlassDome)" pointerEvents="none" />
                <ellipse cx="64" cy="44" rx="28" ry="12" transform="rotate(-18 64 44)" fill="rgba(255,255,255,0.16)" pointerEvents="none" />
                <circle cx="80" cy="80" r="9" fill="url(#qiblaBevelMetal)" stroke={activeCompassTheme.ringStroke} strokeWidth="1.5" filter="url(#qibla3dNeedleShadow)" />
                <circle cx="80" cy="80" r="3.6" fill={isInstrumentAligned ? '#10B981' : activeCompassTheme.needleColor} />
                <circle cx="78.8" cy="78.8" r="1.2" fill="rgba(255,255,255,0.85)" />
              </svg>
            </div>
          </div>

          {/* Qibla Compass Theme Selector Row */}
          <div className="space-y-1.5 pt-2" style={{ borderTop: '1px solid var(--border-subtle)' }}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                {language === 'ar'
                  ? 'ثيمات بوصلة القبلة'
                  : language === 'fr'
                    ? 'Thèmes boussole Qibla'
                    : 'Qibla Compass Themes'}
              </span>
              <button
                type="button"
                onClick={() => setShowSolarOverlay((v) => !v)}
                className="text-[11px] font-bold flex items-center gap-1 hover:underline"
                style={{ color: showSolarOverlay ? 'var(--accent-gold)' : 'var(--text-muted)' }}
              >
                <Sun className="w-3 h-3" />
                <span>{language === 'ar' ? 'الشمس الفلكية' : 'Solar Sun Guide'}</span>
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {QIBLA_COMPASS_THEMES.map((ct) => {
                const active = ct.id === activeCompassTheme.id;
                return (
                  <button
                    key={ct.id}
                    type="button"
                    onClick={() => setCompassTheme(ct.id)}
                    className="min-h-[32px] px-2.5 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1.5 transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                      color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                      border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                    }}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{
                        backgroundColor: ct.dialBg,
                        border: `2px solid ${ct.needleColor}`,
                      }}
                    />
                    <span>{ct.name[language]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-3 space-y-2.5" style={{ borderTop: '1px solid var(--border-subtle)' }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void handleToggleCompassSensor()}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  style={{
                    backgroundColor: sensorActive ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                    color: sensorActive ? 'var(--accent-contrast)' : 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>
                    {sensorActive
                      ? language === 'ar'
                        ? 'الحساس مفعل'
                        : 'Sensor On'
                      : language === 'ar'
                        ? 'تفعيل البوصلة'
                        : 'Live Sensor'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setQiblaStudioOpen(true)}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--gold-soft)',
                    color: 'var(--accent-gold)',
                  }}
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>{language === 'ar' ? 'مرصد القبلة' : 'Qibla Studio'}</span>
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                <span className="font-mono tabular-nums">{formatDigits(deviceHeading)}°</span>
                <input
                  type="range"
                  min={0}
                  max={359}
                  value={deviceHeading}
                  onChange={(e) => {
                    setSensorActive(false);
                    smoothedHeadingRef.current = Number(e.target.value);
                    setDeviceHeading(Number(e.target.value));
                  }}
                  aria-label="Compass dial rotation"
                  className="w-20 accent-amber-600"
                />
              </div>
            </div>

            {/* Precision Diagnostic + Hardware Gyroscope Calibration Bar */}
            <div
              className="rounded-xl p-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <span
                className="font-semibold"
                style={{
                  color:
                    sensorPrecision === 'absolute'
                      ? '#10B981'
                      : sensorPrecision === 'relative_fallback'
                        ? '#D97706'
                        : 'var(--text-muted)',
                }}
              >
                {sensorPrecision === 'absolute'
                  ? '✓ الحساس يقرأ الشمال المغناطيسي الحقيقي'
                  : sensorPrecision === 'relative_fallback'
                    ? '⚠ حساس نسبي فقط — استخدم المعايرة أو الشمس الذهبية'
                    : 'اضغط «تفعيل البوصلة» أو حرّك القرص يدوياً'}
              </span>

              <div className="flex flex-wrap items-center gap-2">
                <label className="flex items-center gap-1.5 font-bold" style={{ color: 'var(--text-primary)' }}>
                  <span>معايرة: {compassCalibOffset >= 0 ? `+${compassCalibOffset}` : compassCalibOffset}°</span>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    step={5}
                    value={compassCalibOffset}
                    onChange={(e) => setCompassCalibOffset(Number(e.target.value))}
                    className="w-20 accent-sky-600"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setCompassInvertHeading((v) => !v)}
                  className="px-2 py-1 rounded-lg font-bold border cursor-pointer"
                  style={{
                    backgroundColor: compassInvertHeading ? 'var(--accent-primary)' : 'var(--bg-surface)',
                    color: compassInvertHeading ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  {compassInvertHeading ? 'اتجاه معكوس ✓' : 'عكس الجيرسكوب'}
                </button>
                {(compassCalibOffset !== 0 || compassInvertHeading) && (
                  <button
                    type="button"
                    onClick={() => {
                      setCompassCalibOffset(0);
                      setCompassInvertHeading(false);
                    }}
                    className="px-2 py-1 rounded-lg font-bold underline cursor-pointer"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    تصفير
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Expandable Full Precision Astronomical Qibla Studio Modal */}
      {qiblaStudioOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={language === 'ar' ? 'مرصد تحديد القبلة المتطور' : 'Advanced Qibla Finder Studio'}
          className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center p-2 pt-3 sm:p-5 sm:pt-6"
        >
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setQiblaStudioOpen(false)} />
          <div
            className="relative z-10 w-full sm:max-w-xl rounded-3xl p-5 sm:p-7 space-y-5 mb-6"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: `2px solid ${isQiblaAligned ? '#10B981' : 'var(--accent-gold)'}`,
              boxShadow: '0 24px 64px rgba(0,0,0,0.38)',
            }}
          >
            <div className="flex items-start justify-between gap-3 pb-3" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              <div>
                <div className="text-xs font-bold" style={{ color: 'var(--accent-gold)' }}>
                  {activeCoords.label}
                </div>
                <h3 className="text-lg sm:text-xl font-bold mt-0.5" style={{ color: 'var(--text-primary)' }}>
                  {language === 'ar' ? 'مرصد القبلة الفلكي المتطور' : 'Astronomical Qibla Precision Studio'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setQiblaStudioOpen(false)}
                aria-label="Close"
                className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col items-center gap-4">
              <div className="w-60 h-60 sm:w-64 sm:h-64 relative">
                <svg viewBox="0 0 160 160" className="w-full h-full drop-shadow-xl" aria-hidden="true">
                  <circle cx="80" cy="80" r="78" fill="url(#qiblaBevelMetal)" stroke="rgba(255,255,255,0.32)" strokeWidth="1.2" />
                  <circle cx="80" cy="80" r="74" fill="url(#qiblaDialGrad)" stroke={activeCompassTheme.ringStroke} strokeWidth="2.4" />
                  <circle
                    cx="80"
                    cy="80"
                    r="64"
                    fill="none"
                    stroke={isQiblaAligned ? '#10B981' : activeCompassTheme.ringStroke}
                    strokeWidth={isQiblaAligned ? '2.6' : '1.5'}
                  />
                  {activeCompassTheme.id === 'kaaba_gold' && (
                    <>
                      <circle cx="80" cy="80" r="69" fill="none" stroke="#1E293B" strokeWidth="7" strokeDasharray="3 4" />
                      <circle cx="80" cy="80" r="54" fill="#FFFFFF" fillOpacity="0.94" />
                      <path d="M80 28 L86 72 L130 80 L86 88 L80 132 L74 88 L30 80 L74 72 Z" fill="#0F172A" fillOpacity="0.16" />
                    </>
                  )}
                  {activeCompassTheme.id === 'andalusi_turquoise' && (
                    <>
                      <circle cx="80" cy="80" r="64" fill="#0B0F17" />
                      <line x1="80" y1="54" x2="80" y2="106" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
                      <line x1="54" y1="80" x2="106" y2="80" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
                    </>
                  )}
                  {activeCompassTheme.id === 'rawdah_emerald' && (
                    <>
                      <circle cx="80" cy="80" r="64" fill="#E2E8F0" />
                      <circle cx="80" cy="80" r="30" fill="#1E293B" />
                      <text x="80" y="84" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#FFFFFF">33</text>
                    </>
                  )}
                  {activeCompassTheme.id === 'royal_sapphire' && (
                    <>
                      <rect x="30" y="30" width="100" height="100" rx="22" fill="#0B132B" stroke="#38BDF8" strokeWidth="1.5" />
                      <circle cx="80" cy="80" r="46" fill="none" stroke="#818CF8" strokeDasharray="4 4" strokeWidth="1.2" />
                    </>
                  )}
                  {activeCompassTheme.id === 'antique_brass' && (
                    <>
                      <circle cx="80" cy="80" r="66" fill="#F3E7C8" stroke="#92400E" strokeWidth="5" />
                      <circle cx="80" cy="80" r="50" fill="none" stroke="#B45309" strokeWidth="1" strokeDasharray="2 3" />
                    </>
                  )}
                  {activeCompassTheme.id === 'madinah_pearl' && (
                    <>
                      <circle cx="80" cy="80" r="66" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="4" />
                      <polygon points="80,44 87,80 80,116 73,80" fill="#0EA5E9" fillOpacity="0.25" />
                    </>
                  )}
                  {activeCompassTheme.id === 'obsidian_star' && (
                    <>
                      <rect x="20" y="20" width="120" height="120" rx="26" fill="#070A12" stroke="#22D3EE" strokeWidth="1.8" />
                      <text x="80" y="75" textAnchor="middle" fontSize="20" fontWeight="900" fill="#22D3EE">4D</text>
                    </>
                  )}
                  {activeCompassTheme.id === 'algerian_zellige' && (
                    <>
                      <circle cx="80" cy="80" r="56" fill="#10B981" fillOpacity="0.2" stroke="#34D399" strokeWidth="1.5" />
                      <line x1="80" y1="24" x2="80" y2="136" stroke="#34D399" strokeOpacity="0.55" strokeWidth="1.2" />
                      <line x1="24" y1="80" x2="136" y2="80" stroke="#34D399" strokeOpacity="0.55" strokeWidth="1.2" />
                      <circle cx="80" cy="80" r="24" fill="none" stroke="#A7F3D0" strokeWidth="1" />
                    </>
                  )}
                  {activeCompassTheme.id === 'rose_damascus' && (
                    <>
                      <rect x="24" y="24" width="112" height="112" rx="24" fill="#DC2626" fillOpacity="0.88" stroke="#FCA5A5" strokeWidth="2" />
                      <polygon points="56,56 106,52 96,102 52,98" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
                      <circle cx="56" cy="56" r="4" fill="#FFFFFF" />
                      <circle cx="106" cy="52" r="4" fill="#FFFFFF" />
                      <circle cx="96" cy="102" r="4" fill="#FFFFFF" />
                    </>
                  )}
                  {activeCompassTheme.id === 'qibla_jade_crystal' && (
                    <>
                      <circle cx="80" cy="80" r="64" fill="#062E24" stroke="#2DD4BF" strokeWidth="3.5" />
                      <polygon points="80,38 96,92 80,82 64,92" fill="#2DD4BF" fillOpacity="0.4" stroke="#5EEAD4" strokeWidth="1.5" />
                    </>
                  )}
                  {activeCompassTheme.id === 'maghreb_indigo_gold' && (
                    <>
                      <ellipse cx="80" cy="82" rx="64" ry="44" fill="#0F172A" stroke="#F59E0B" strokeWidth="2.5" />
                      <polygon points="80,46 88,82 80,116 72,82" fill="#F87171" fillOpacity="0.5" />
                    </>
                  )}
                  {activeCompassTheme.id === 'desert_amber_sun' && (
                    <>
                      <rect x="18" y="18" width="124" height="124" rx="28" fill="#F97316" stroke="#FDBA74" strokeWidth="2" />
                      <circle cx="80" cy="80" r="48" fill="#FFFFFF" />
                    </>
                  )}
                  {activeCompassTheme.id === 'haram_marble_teal' && (
                    <>
                      <circle cx="80" cy="80" r="62" fill="#0F172A" stroke="#F59E0B" strokeWidth="2" strokeDasharray="5 2" />
                      <text x="80" y="88" textAnchor="middle" fontSize="22" fontWeight="900" fill="#FFFFFF" className="font-mono">225</text>
                    </>
                  )}
                  {activeCompassTheme.id === 'celestial_silver_dial' && (
                    <>
                      <circle cx="80" cy="80" r="60" fill="#111827" stroke="#22C55E" strokeWidth="2.5" strokeDasharray="18 4 6 4" />
                      <path d="M40 108 A48 48 0 0 1 120 108" fill="none" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
                    </>
                  )}
                  {activeCompassTheme.id === 'cordoba_crimson_gold' && (
                    <>
                      <circle cx="80" cy="80" r="66" fill="#111827" />
                      <circle cx="80" cy="80" r="42" fill="#020617" stroke="#94A3B8" strokeWidth="1.2" />
                      <text x="80" y="77" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#38BDF8" className="font-mono">11:26</text>
                    </>
                  )}
                  {activeCompassTheme.id === 'astrolabe_brass' && (
                    <>
                      <circle cx="80" cy="80" r="64" fill="#090D12" stroke="#EF4444" strokeWidth="1.5" />
                      <line x1="28" y1="80" x2="132" y2="80" stroke="#EF4444" strokeWidth="2" />
                      <circle cx="56" cy="64" r="5" fill="#22C55E" />
                    </>
                  )}
                  {activeCompassTheme.id === 'maritime_compass' && (
                    <>
                      <path d="M16 80 A64 64 0 0 1 144 80 Z" fill="#0284C7" fillOpacity="0.48" />
                      <path d="M16 80 A64 64 0 0 0 144 80 Z" fill="#090D16" fillOpacity="0.82" />
                      <circle cx="80" cy="80" r="50" fill="none" stroke="#38BDF8" strokeWidth="1" strokeDasharray="3 3" />
                    </>
                  )}
                  {activeCompassTheme.id === 'digital_qibla_radar' && (
                    <>
                      <path d="M22 100 L52 60 L74 82 L102 48 L138 100 Z" fill="#E0F2FE" fillOpacity="0.85" />
                      <circle cx="80" cy="118" r="7" fill="#38BDF8" />
                    </>
                  )}
                  {activeCompassTheme.id === 'algerian_crescent' && (
                    <>
                      <circle cx="80" cy="80" r="64" fill="#FFFFFF" stroke="#10B981" strokeWidth="4" />
                      <rect x="114" y="20" width="22" height="22" rx="4" transform="rotate(-18 125 31)" fill="#0F172A" stroke="#FACC15" strokeWidth="1.8" />
                      <line x1="115" y1="27" x2="135" y2="27" stroke="#FACC15" strokeWidth="2" />
                    </>
                  )}
                  {activeCompassTheme.id === 'classic_nautical' && (
                    <>
                      <path d="M80 16 A64 64 0 0 0 80 144 Z" fill="#FACC15" fillOpacity="0.85" />
                      <path d="M80 16 A64 64 0 0 1 80 144 Z" fill="#2563EB" fillOpacity="0.85" />
                      <circle cx="80" cy="80" r="26" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                      <text x="80" y="84" textAnchor="middle" fontSize="13" fontWeight="900" fill="#0F172A">45°</text>
                    </>
                  )}
                  {activeCompassTheme.id === 'madinah_green_gold' && (
                    <>
                      <circle cx="80" cy="80" r="64" fill="#063B2D" stroke="#FACC15" strokeWidth="3.5" />
                      <circle cx="80" cy="80" r="48" fill="none" stroke="#34D399" strokeWidth="1" strokeDasharray="3 3" />
                      <path d="M58 96 L58 78 Q80 54 102 78 L102 96 Z" fill="#10B981" fillOpacity="0.28" stroke="#FDE047" strokeWidth="1.2" />
                    </>
                  )}
                  {activeCompassTheme.id === 'quds_dome_gold' && (
                    <>
                      <polygon points="80,18 124,36 142,80 124,124 80,142 36,124 18,80 36,36" fill="#0E2440" stroke="#F59E0B" strokeWidth="2.5" />
                      <circle cx="80" cy="80" r="34" fill="#F59E0B" fillOpacity="0.2" stroke="#FDE047" strokeWidth="1.4" />
                    </>
                  )}
                  {activeCompassTheme.id === 'andalus_astrolabe_night' && (
                    <>
                      <circle cx="80" cy="80" r="64" fill="#0A0D18" stroke="#D97706" strokeWidth="2.5" />
                      <circle cx="80" cy="68" r="36" fill="none" stroke="#F59E0B" strokeOpacity="0.45" strokeWidth="1.2" />
                      <circle cx="80" cy="80" r="26" fill="none" stroke="#38BDF8" strokeOpacity="0.5" strokeWidth="1" strokeDasharray="2 3" />
                    </>
                  )}
                  {activeCompassTheme.id === 'royal_pearl_emerald' && (
                    <>
                      <circle cx="80" cy="80" r="65" fill="#F8FAFC" stroke="#059669" strokeWidth="4" />
                      <path d="M80 26 L92 68 L134 80 L92 92 L80 134 L68 92 L26 80 L68 68 Z" fill="#059669" fillOpacity="0.14" stroke="#10B981" strokeWidth="1" />
                    </>
                  )}
                  {(activeCompassTheme.id === 'precision_360_nw' || compassKind === 'precision_360') && (
                    <>
                      <circle cx="80" cy="80" r="74" fill="#18181B" stroke="#09090B" strokeWidth="2.5" />
                      <circle cx="80" cy="80" r="54" fill="#E5E7EB" stroke="#27272A" strokeWidth="1.5" />
                      {['0', '30', '60', '90', '120', '150', '180', '210', '240', '270', '300', '330'].map((degLabel) => {
                        const d = Number(degLabel);
                        const rad = ((d - 90) * Math.PI) / 180;
                        const tx = 80 + Math.cos(rad) * 64;
                        const ty = 80 + Math.sin(rad) * 64 + 3;
                        return (
                          <text key={degLabel} x={tx} y={ty} textAnchor="middle" fontSize="6.5" fontWeight="bold" fill="#F4F4F5">
                            {degLabel}
                          </text>
                        );
                      })}
                      <path d="M74 26 L74 42 M86 26 L86 42" stroke="#18181B" strokeWidth="3.5" strokeLinecap="round" />
                      <polygon points="80,130 75,137 85,137" fill="#18181B" />
                    </>
                  )}
                  <polygon points="80,2 85,11 75,11" fill={isQiblaAligned ? '#10B981' : activeCompassTheme.needleColor} />

                  <g transform={`rotate(${-deviceHeading} 80 80)`}>
                    {Array.from({ length: 72 }, (_, idx) => {
                      const deg = idx * 5;
                      const major = deg % 90 === 0;
                      const medium = deg % 30 === 0;
                      return (
                        <line
                          key={deg}
                          x1="80"
                          y1={major ? 12 : medium ? 15 : 18}
                          x2="80"
                          y2="22"
                          stroke={major ? activeCompassTheme.needleColor : activeCompassTheme.cardinalColor}
                          strokeOpacity={major ? 0.95 : medium ? 0.65 : 0.3}
                          strokeWidth={major ? 2 : 0.9}
                          transform={`rotate(${deg} 80 80)`}
                        />
                      );
                    })}
                    <text x="80" y="33" textAnchor="middle" fontSize="10" fontWeight="bold" fill={activeCompassTheme.needleColor}>
                      {language === 'ar' && activeCompassTheme.id !== 'precision_360_nw' ? 'ش' : 'N'}
                    </text>
                    <text x="132" y="83" textAnchor="middle" fontSize="9" fontWeight="bold" fill={activeCompassTheme.cardinalColor}>
                      {language === 'ar' && activeCompassTheme.id !== 'precision_360_nw' ? 'ق' : 'E'}
                    </text>
                    <text x="80" y="135" textAnchor="middle" fontSize="9" fontWeight="bold" fill={activeCompassTheme.cardinalColor}>
                      {language === 'ar' && activeCompassTheme.id !== 'precision_360_nw' ? 'ج' : 'S'}
                    </text>
                    <text x="28" y="83" textAnchor="middle" fontSize="9" fontWeight="bold" fill={activeCompassTheme.cardinalColor}>
                      {language === 'ar' && activeCompassTheme.id !== 'precision_360_nw' ? 'غ' : 'W'}
                    </text>
                    {showSolarOverlay && solarPos.elevationDeg > -1 && (
                      <g transform={`rotate(${solarPos.azimuthDeg} 80 80)`}>
                        <line x1="80" y1="80" x2="80" y2="23" stroke="#FBBF24" strokeWidth="1.5" strokeDasharray="3 3" />
                        <circle cx="80" cy="20" r="5.5" fill="#FBBF24" stroke="#FEF08A" strokeWidth="1.5" />
                      </g>
                    )}
                    <g transform={`rotate(${qiblaBearing} 80 80)`}>
                      <polygon points="80,80 62,22 98,22" fill="url(#qiblaRayGrad)" />
                      <line x1="80" y1="80" x2="80" y2="24" stroke={activeCompassTheme.needleColor} strokeWidth="2.8" strokeLinecap="round" />
                      <polygon points="80,13 87,27 80,23 73,27" fill={activeCompassTheme.needleColor} />
                      <rect x="72" y="33" width="16" height="16" rx="3" fill={activeCompassTheme.kaabaBg} stroke={activeCompassTheme.needleColor} strokeWidth="1.5" />
                      <line x1="73" y1="38" x2="87" y2="38" stroke={activeCompassTheme.needleColor} strokeWidth="1.8" />
                    </g>
                  </g>
                  {(activeCompassTheme.id === 'precision_360_nw' || compassKind === 'precision_360') && (
                    <g pointerEvents="none">
                      <line x1="77.5" y1="24" x2="77.5" y2="136" stroke="#EF4444" strokeWidth="0.9" strokeOpacity="0.88" />
                      <line x1="82.5" y1="24" x2="82.5" y2="136" stroke="#EF4444" strokeWidth="0.9" strokeOpacity="0.88" />
                    </g>
                  )}
                  <circle cx="80" cy="80" r="72" fill="url(#qiblaGlassDome)" pointerEvents="none" />
                  <ellipse cx="64" cy="44" rx="28" ry="12" transform="rotate(-18 64 44)" fill="rgba(255,255,255,0.16)" pointerEvents="none" />
                  <circle cx="80" cy="80" r="9" fill="url(#qiblaBevelMetal)" stroke={activeCompassTheme.ringStroke} strokeWidth="1.8" filter="url(#qibla3dNeedleShadow)" />
                  <circle cx="80" cy="80" r="3.8" fill={isQiblaAligned ? '#10B981' : activeCompassTheme.needleColor} />
                  <circle cx="78.8" cy="78.8" r="1.3" fill="rgba(255,255,255,0.85)" />
                </svg>
              </div>

              <div className="text-center space-y-1">
                <div className="text-2xl font-bold tabular-nums" style={{ color: isQiblaAligned ? '#10B981' : 'var(--accent-primary)' }}>
                  {isQiblaAligned
                    ? language === 'ar' ? 'القبلة متطابقة تماماً ✓' : 'Aligned Directly to Qibla ✓'
                    : language === 'ar'
                      ? `${signedQiblaTurn > 0 ? 'أدِر الهاتف يميناً' : 'أدِر الهاتف يساراً'} ${formatDigits(Math.round(qiblaDelta))}°`
                      : `${signedQiblaTurn > 0 ? 'Turn Right' : 'Turn Left'} ${Math.round(qiblaDelta)}°`}
                </div>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {language === 'ar'
                    ? 'للمعايرة الدقيقة: حرّك الهاتف على شكل رقم 8 بعيداً عن المعادن، أو استخدم موقع الشمس الذهبية على القرص.'
                    : 'Calibrate by tracing a figure-8 away from metal, or align the golden Sun marker toward the physical sun.'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
              <div className="p-3 rounded-2xl" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {language === 'ar' ? 'زاوية القبلة' : 'Qibla Azimuth'}
                </div>
                <div className="text-sm font-bold tabular-nums mt-0.5" style={{ color: 'var(--text-primary)' }}>
                  {formatDigits(qiblaBearing)}°
                </div>
              </div>
              <div className="p-3 rounded-2xl" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {language === 'ar' ? 'المسافة للكعبة' : 'Kaaba Distance'}
                </div>
                <div className="text-sm font-bold tabular-nums mt-0.5" style={{ color: 'var(--text-primary)' }}>
                  {formatDigits(distanceToKaabaKm.toLocaleString('en-US'))} km
                </div>
              </div>
              <div className="p-3 rounded-2xl" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {language === 'ar' ? 'سمت الشمس الآن' : 'Solar Azimuth'}
                </div>
                <div className="text-sm font-bold tabular-nums mt-0.5" style={{ color: 'var(--accent-gold)' }}>
                  {formatDigits(solarPos.azimuthDeg)}°
                </div>
              </div>
              <div className="p-3 rounded-2xl" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {language === 'ar' ? 'إحداثيات مكة' : 'Makkah Coords'}
                </div>
                <div className="text-[11px] font-mono font-bold tabular-nums mt-0.5" dir="ltr" style={{ color: 'var(--text-primary)' }}>
                  21.42°, 39.83°
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2" style={{ borderTop: '1px solid var(--border-subtle)' }}>
              <button
                type="button"
                onClick={() => void handleToggleCompassSensor()}
                className="min-h-[42px] px-4 rounded-xl text-xs font-bold flex items-center gap-1.5"
                style={{
                  backgroundColor: sensorActive ? '#10B981' : 'var(--accent-primary)',
                  color: '#FFFFFF',
                }}
              >
                <Navigation className="w-4 h-4" />
                <span>
                  {sensorActive
                    ? language === 'ar' ? 'حساس البوصلة يعمل ✓' : 'Compass Sensor Active ✓'
                    : language === 'ar' ? 'تشغيل حساس البوصلة الحقيقي' : 'Enable Live Compass Sensor'}
                </span>
              </button>
              <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                <span>{language === 'ar' ? 'تدوير يدوي:' : 'Manual:'}</span>
                <input
                  type="range"
                  min={0}
                  max={359}
                  value={deviceHeading}
                  onChange={(e) => {
                    setSensorActive(false);
                    smoothedHeadingRef.current = Number(e.target.value);
                    setDeviceHeading(Number(e.target.value));
                  }}
                  aria-label="Manual compass studio angle"
                  className="w-28 accent-amber-600"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sun & Moon Astronomical Arc + Last Third of the Night & Ramadan Suhoor */}
      {celestialInfo && (
        <div
          className="rounded-3xl p-6 sm:p-7 space-y-5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: celestialInfo.isDaytime ? 'var(--gold-soft)' : 'var(--accent-soft)',
                  color: celestialInfo.isDaytime ? 'var(--accent-gold)' : 'var(--accent-primary)',
                }}
              >
                {celestialInfo.isDaytime ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                  {language === 'ar'
                    ? 'رسم الشمس والقمر · الثلث الأخير والسحور'
                    : language === 'fr'
                      ? 'Cycle Soleil & Lune · Dernier Tiers & Souhour'
                      : 'Sun & Moon Arc · Last Third of Night & Suhoor'}
                </h2>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {language === 'ar'
                    ? `حساب فلكي شرعي لليل والنهار · اليوم الهجري ${formatDigits(celestialInfo.hijriDay)}`
                    : language === 'fr'
                      ? `Calcul astronomique du jour et de la nuit · Jour hégirien ${formatDigits(celestialInfo.hijriDay)}`
                      : `Astronomical day & night phases · Hijri Day ${formatDigits(celestialInfo.hijriDay)}`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {celestialInfo.inLastThird && (
                <span
                  className="px-3 py-1.5 rounded-xl text-xs font-bold"
                  style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
                >
                  {language === 'ar'
                    ? 'نحن الآن في الثلث الأخير المبارك'
                    : language === 'fr'
                      ? 'Dernier tiers de la nuit en cours'
                      : 'Currently in the Blessed Last Third'}
                </span>
              )}
              <button
                type="button"
                onClick={() => setPreviewRamadanSuhoor((v) => !v)}
                className="min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors"
                style={{
                  backgroundColor:
                    celestialInfo.isRamadan || previewRamadanSuhoor ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                  color:
                    celestialInfo.isRamadan || previewRamadanSuhoor ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {language === 'ar'
                  ? celestialInfo.isRamadan
                    ? 'مواقيت رمضان'
                    : previewRamadanSuhoor
                      ? 'إخفاء وضع رمضان'
                      : 'عرض وقت السحور في رمضان'
                  : language === 'fr'
                    ? celestialInfo.isRamadan
                      ? 'Horaires Ramadan'
                      : previewRamadanSuhoor
                        ? 'Masquer Ramadan'
                        : 'Aperçu Souhour Ramadan'
                    : celestialInfo.isRamadan
                      ? 'Ramadan Schedule'
                      : previewRamadanSuhoor
                        ? 'Hide Ramadan'
                        : 'Ramadan Suhoor View'}
              </button>
            </div>
          </div>

          {/* Dual Sun & Moon Horizon Illustration */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div
              className="lg:col-span-7 rounded-2xl p-4 sm:p-5 overflow-hidden"
              style={{
                background: 'linear-gradient(180deg, rgba(15,23,42,0.06) 0%, rgba(196,151,59,0.08) 100%)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <svg viewBox="0 0 420 150" className="w-full h-auto" aria-label="Sun and Moon Horizon Diagram">
                <defs>
                  <linearGradient id="sunArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#f59e0b" />
                    <stop offset="50%" stopColor="#fbbf24" />
                    <stop offset="100%" stopColor="#ea580c" />
                  </linearGradient>
                  <linearGradient id="nightArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.6" />
                    <stop offset="66%" stopColor="#6366f1" stopOpacity="0.7" />
                    <stop offset="100%" stopColor="var(--accent-gold)" />
                  </linearGradient>
                </defs>

                {/* Horizon Line */}
                <line x1="20" y1="92" x2="400" y2="92" stroke="var(--border-subtle)" strokeWidth="1.5" strokeDasharray="4 4" />

                {/* Solar Daylight Upper Semicircle Arc (x: 40 -> 210 -> 380, y: 92 -> 24 -> 92) */}
                <path
                  d="M 40 92 Q 210 -24 380 92"
                  fill="none"
                  stroke="url(#sunArcGrad)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  opacity={celestialInfo.isDaytime ? 0.95 : 0.45}
                />

                {/* Lunar Night Lower Arc (Maghrib -> Midnight -> Last Third -> Fajr) */}
                <path
                  d="M 40 92 Q 210 176 380 92"
                  fill="none"
                  stroke="url(#nightArcGrad)"
                  strokeWidth="3"
                  strokeDasharray="5 3"
                  opacity={!celestialInfo.isDaytime ? 0.95 : 0.65}
                />

                {/* Highlight Last Third of Night Band on lower arc */}
                <path
                  d="M 272 126 Q 332 117 380 92"
                  fill="none"
                  stroke="var(--accent-gold)"
                  strokeWidth="5"
                  strokeLinecap="round"
                />

                {/* Sun Marker along Solar Arc */}
                {(() => {
                  const tVal = celestialInfo.dayProgress;
                  const sx = (1 - tVal) * (1 - tVal) * 40 + 2 * (1 - tVal) * tVal * 210 + tVal * tVal * 380;
                  const sy = (1 - tVal) * (1 - tVal) * 92 + 2 * (1 - tVal) * tVal * -24 + tVal * tVal * 92;
                  return (
                    <g transform={`translate(${sx}, ${sy})`}>
                      <circle r="13" fill="#fbbf24" opacity="0.22" />
                      <circle r="7.5" fill="#f59e0b" stroke="#fffbeb" strokeWidth="1.5" />
                    </g>
                  );
                })()}

                {/* Crescent Moon Marker along Lunar Arc */}
                {(() => {
                  const tVal = celestialInfo.nightProgress;
                  const mx = (1 - tVal) * (1 - tVal) * 40 + 2 * (1 - tVal) * tVal * 210 + tVal * tVal * 380;
                  const my = (1 - tVal) * (1 - tVal) * 92 + 2 * (1 - tVal) * tVal * 176 + tVal * tVal * 92;
                  return (
                    <g transform={`translate(${mx}, ${my})`}>
                      <circle r="12" fill="#818cf8" opacity="0.22" />
                      <circle r="7" fill="#e0e7ff" />
                      <circle cx="3" cy="-2" r="5.8" fill="#1e293b" />
                    </g>
                  );
                })()}

                {/* Key Markers */}
                <circle cx="40" cy="92" r="4" fill="#f59e0b" />
                <text x="40" y="108" textAnchor="middle" fontSize="9" fontWeight="bold" fill="var(--text-secondary)">
                  {language === 'ar' ? 'الشروق' : 'Sunrise'} · {formatDigits(celestialInfo.sunriseTime)}
                </text>

                <circle cx="380" cy="92" r="4" fill="#ea580c" />
                <text x="372" y="108" textAnchor="middle" fontSize="9" fontWeight="bold" fill="var(--text-secondary)">
                  {language === 'ar' ? 'المغرب' : 'Maghrib'} · {formatDigits(celestialInfo.maghribTime)}
                </text>

                <circle cx="272" cy="126" r="4.5" fill="var(--accent-gold)" />
                <text x="272" y="143" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="var(--accent-gold)">
                  {language === 'ar' ? 'الثلث الأخير' : 'Last 1/3'} · {formatDigits(celestialInfo.lastThirdTime)}
                </text>
              </svg>
            </div>

            {/* Key Night & Ramadan Suhoor Metrics */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              <div className="p-3.5 rounded-2xl flex items-center justify-between gap-3" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                <div className="flex items-center gap-2.5">
                  <Moon className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
                  <div>
                    <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                      {language === 'ar' ? 'منتصف الليل الشرعي' : language === 'fr' ? 'Milieu de la nuit' : 'Islamic Midnight'}
                    </div>
                    <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      {language === 'ar' ? 'آخر وقت العشاء المختار' : language === 'fr' ? 'Fin du temps préférentiel d’Isha' : 'Preferred Isha end'}
                    </div>
                  </div>
                </div>
                <span dir="ltr" className="text-base font-bold tabular-nums" style={{ color: 'var(--accent-primary)' }}>
                  {formatDigits(celestialInfo.midnightTime)}
                </span>
              </div>

              <div
                className="p-3.5 rounded-2xl flex items-center justify-between gap-3"
                style={{
                  backgroundColor: celestialInfo.inLastThird ? 'var(--gold-soft)' : 'var(--bg-surface-alt)',
                  border: celestialInfo.inLastThird ? '1px solid var(--accent-gold)' : 'none',
                }}
              >
                <div className="flex items-center gap-2.5">
                  <Sunrise className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-gold)' }} />
                  <div>
                    <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                      {language === 'ar' ? 'وقت الثلث الأخير من الليل' : language === 'fr' ? 'Dernier tiers de la nuit' : 'Last Third of the Night'}
                    </div>
                    <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      {language === 'ar' ? 'ساعة استجابة الدعاء والتهجد' : language === 'fr' ? 'Moment béni du Tahajjud' : 'Best time for Tahajjud & Dua'}
                    </div>
                  </div>
                </div>
                <span dir="ltr" className="text-base font-bold tabular-nums" style={{ color: 'var(--accent-gold)' }}>
                  {formatDigits(celestialInfo.lastThirdTime)}
                </span>
              </div>

              {(celestialInfo.isRamadan || previewRamadanSuhoor) && (
                <div
                  className="p-3.5 rounded-2xl flex items-center justify-between gap-3"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    border: '1px solid var(--accent-primary)',
                  }}
                >
                  <div className="flex items-center gap-2.5">
                    <Sunset className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
                    <div>
                      <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                        {language === 'ar' ? 'وقت السحور في رمضان المبارك' : language === 'fr' ? 'Fenêtre du Souhour (Ramadan)' : 'Ramadan Suhoor Time'}
                      </div>
                      <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                        {language === 'ar'
                          ? `الإمساك الاحتياطي: ${formatDigits(celestialInfo.imsakTime)} · الأذان: ${formatDigits(celestialInfo.fajrTime)}`
                          : `Imsak: ${formatDigits(celestialInfo.imsakTime)} · Fajr: ${formatDigits(celestialInfo.fajrTime)}`}
                      </div>
                    </div>
                  </div>
                  <span dir="ltr" className="text-sm font-bold tabular-nums shrink-0" style={{ color: 'var(--accent-primary)' }}>
                    {formatDigits(celestialInfo.suhoorWindow)}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Loading / Error State */}
      {loading && (
        <div
          className="rounded-3xl p-8 text-center space-y-2"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <RefreshCw className="w-6 h-6 mx-auto animate-spin" style={{ color: 'var(--accent-primary)' }} />
          <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
            {t.prayers.loadingTimes}
          </p>
        </div>
      )}

      {!loading && errorMsg && (
        <div
          className="rounded-2xl p-4 flex items-center justify-between gap-3 text-xs sm:text-sm"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
        >
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => void fetchTimings()}
            className="min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-semibold"
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--accent-contrast)',
            }}
          >
            {t.actions.retry}
          </button>
        </div>
      )}

      {/* Daily Prayer Timings Grid */}
      {timings && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ORDERED_PRAYERS.map((prayer) => {
            const isNext = nextPrayerInfo?.key === prayer;
            const residentRakat = getResidentRakat(prayer);
            const isShortenable = prayer === 'Dhuhr' || prayer === 'Asr' || prayer === 'Isha';
            const canAlert = prayer !== 'Sunrise';
            const alertOn = canAlert
              ? prayerNotifPrefs[prayer as keyof PrayerNotificationPrefs]
              : false;

            const combineNote =
              travelerMode && (prayer === 'Dhuhr' || prayer === 'Asr')
                ? t.prayers.combineHintDhuhrAsr
                : travelerMode && (prayer === 'Maghrib' || prayer === 'Isha')
                  ? t.prayers.combineHintMaghribIsha
                  : null;

            return (
              <article
                key={prayer}
                className="rounded-2xl p-5 flex flex-col justify-between gap-3 transition-colors"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: `1.5px solid ${isNext ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                      {t.prayers.prayerNames[prayer]}
                    </div>
                    {residentRakat > 0 && (
                      <div
                        className="text-xs mt-1 font-medium"
                        style={{
                          color:
                            travelerMode && isShortenable
                              ? 'var(--accent-gold)'
                              : 'var(--text-muted)',
                        }}
                      >
                        {travelerMode && isShortenable
                          ? t.prayers.rakatShortened
                          : t.prayers.rakatResident.replace('{n}', formatDigits(residentRakat))}
                      </div>
                    )}
                  </div>

                  <div
                    dir="ltr"
                    className="text-2xl font-bold tabular-nums"
                    style={{
                      color: isNext ? 'var(--accent-gold)' : 'var(--accent-primary)',
                    }}
                  >
                    {formatDigits(timings[prayer])}
                  </div>
                </div>

                {combineNote && (
                  <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {combineNote}
                  </p>
                )}

                {canAlert && (
                  <div
                    className="pt-3 flex items-center justify-between"
                    style={{ borderTop: '1px solid var(--border-subtle)' }}
                  >
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {alertOn ? t.prayers.alertEnabled : t.prayers.alertMuted}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onTogglePrayerNotif(prayer as keyof PrayerNotificationPrefs)
                      }
                      aria-label={t.prayers.prayerNames[prayer]}
                      className="min-h-[36px] px-3 py-1 rounded-xl text-xs font-semibold flex items-center gap-1.5"
                      style={{
                        backgroundColor: alertOn ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                        color: alertOn ? 'var(--accent-primary)' : 'var(--text-muted)',
                      }}
                    >
                      {alertOn ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
                      <span>{alertOn ? t.reminders.activeState : t.reminders.pausedState}</span>
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Traveler Mode Rulings & Evidence Card */}
      {travelerMode && (
        <article
          className="rounded-3xl p-6 sm:p-7 space-y-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--accent-gold)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-center gap-2.5">
            <Plane className="w-5 h-5" style={{ color: 'var(--accent-gold)' }} />
            <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
              {TRAVELER_MODE_GUIDE.title[language]}
            </h2>
          </div>

          <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {TRAVELER_MODE_GUIDE.summary[language]}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
            <ul
              className="p-4 rounded-2xl space-y-2 list-disc list-inside"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                color: 'var(--text-primary)',
              }}
            >
              {TRAVELER_MODE_GUIDE.qasrRules[language].map((rule, idx) => (
                <li key={idx}>{rule}</li>
              ))}
            </ul>
            <ul
              className="p-4 rounded-2xl space-y-2 list-disc list-inside"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                color: 'var(--text-primary)',
              }}
            >
              {TRAVELER_MODE_GUIDE.jamRules[language].map((rule, idx) => (
                <li key={idx}>{rule}</li>
              ))}
            </ul>
          </div>

          <p
            className="pt-3 text-xs leading-relaxed"
            style={{
              color: 'var(--text-muted)',
              borderTop: '1px solid var(--border-subtle)',
            }}
          >
            {TRAVELER_MODE_GUIDE.evidence[language]}
          </p>
        </article>
      )}
    </section>
  );
};
