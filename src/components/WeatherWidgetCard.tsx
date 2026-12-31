import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarClock,
  Cloud,
  CloudDrizzle,
  CloudLightning,
  CloudRain,
  CloudSnow,
  Compass,
  Droplets,
  Gauge,
  LocateFixed,
  MapPin,
  Moon,
  RefreshCw,
  Search,
  Sun,
  Sunrise,
  Sunset,
  Thermometer,
  Volume2,
  VolumeX,
  Wind,
  X,
} from 'lucide-react';
import { Language, WeatherVisualTheme } from '../types';
import { formatDigits } from '../data/adhkar';
import {
  LiveWeatherData,
  RAIN_SUPPLICATIONS,
  computeFridayResponseWindow,
  computeSunMoonSummary,
  mapWmoCodeToWeather,
} from '../utils/weatherService';
import { useHistoryBackStep } from '../utils/appHistory';
import { playHeavyRainAudio, playThunderstormAudio } from '../utils/sound';
import { RealisticCloudsLayer } from './RealisticCloudsLayer';
import { RealisticLightningCanvas } from './RealisticLightningCanvas';

type WeatherDisplayMode = 'auto' | 'day' | 'night';
type HourlyChartMetric = 'temp' | 'precip' | 'wind';

interface WeatherWidgetCardProps {
  language: Language;
  cityLabel: string;
  weather: LiveWeatherData | null;
  loading?: boolean;
  maghribTime?: string;
  forcedTheme?: WeatherVisualTheme;
  onChangeTheme?: (theme: WeatherVisualTheme) => void;
  onOpenLocationModal?: () => void;
  onRefresh: () => void;
  onTestRainReminder?: () => void;
  onTestFridayHour?: () => void;
}

const VALID_WEATHER_THEMES: WeatherVisualTheme[] = [
  'auto',
  'sky_azure',
  'rain_mist',
  'thunderstorm',
  'golden_noon',
  'emerald_breeze',
  'night_indigo',
  'glass_crystal',
];

function normalizeWeatherTheme(raw?: string | null): WeatherVisualTheme {
  if (!raw) return 'auto';
  if (raw === 'sunny') return 'sky_azure';
  if (raw === 'rainy') return 'rain_mist';
  if (raw === 'night') return 'night_indigo';
  return VALID_WEATHER_THEMES.includes(raw as WeatherVisualTheme)
    ? (raw as WeatherVisualTheme)
    : 'auto';
}

function compassDirectionLabel(deg: number | undefined, language: Language): string {
  const d = (((deg ?? 0) % 360) + 360) % 360;
  const idx = Math.round(d / 45) % 8;
  const arDirs = ['شمال', 'شمال شرق', 'شرق', 'جنوب شرق', 'جنوب', 'جنوب غرب', 'غرب', 'شمال غرب'];
  const enDirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return language === 'ar' ? arDirs[idx] : enDirs[idx];
}

function aqiQualityInfo(aqi: number, language: Language) {
  if (aqi <= 20) {
    return {
      color: '#10B981',
      label: language === 'ar' ? 'ممتاز' : language === 'fr' ? 'Excellent' : 'Excellent',
    };
  }
  if (aqi <= 50) {
    return {
      color: '#22C55E',
      label: language === 'ar' ? 'جيد' : language === 'fr' ? 'Bon' : 'Good',
    };
  }
  if (aqi <= 80) {
    return {
      color: '#F59E0B',
      label: language === 'ar' ? 'معتدل' : language === 'fr' ? 'Modéré' : 'Moderate',
    };
  }
  if (aqi <= 110) {
    return {
      color: '#F97316',
      label: language === 'ar' ? 'متوسط الحساسية' : language === 'fr' ? 'Moyen' : 'Fair',
    };
  }
  return {
    color: '#EF4444',
    label: language === 'ar' ? 'غير صحي' : language === 'fr' ? 'Dégradé' : 'Poor',
  };
}

export const WeatherWidgetCard: React.FC<WeatherWidgetCardProps> = ({
  language,
  cityLabel,
  weather,
  loading = false,
  maghribTime,
  forcedTheme,
  onChangeTheme,
  onOpenLocationModal,
  onRefresh,
  onTestFridayHour,
}) => {
  const [localTheme, setLocalTheme] = useState<WeatherVisualTheme>(() =>
    normalizeWeatherTheme(localStorage.getItem('maalem_weather_visual_theme'))
  );
  const [displayMode, setDisplayMode] = useState<WeatherDisplayMode>(() => {
    const saved = localStorage.getItem('maalem_weather_display_mode');
    return saved === 'day' || saved === 'night' || saved === 'auto' ? saved : 'auto';
  });
  const [hourlyMetric, setHourlyMetric] = useState<HourlyChartMetric>('temp');
  const [rainModalOpen, setRainModalOpen] = useState(false);
  const [stormSoundActive, setStormSoundActive] = useState(false);

  useHistoryBackStep(rainModalOpen, () => setRainModalOpen(false));

  const visualTheme = forcedTheme ? normalizeWeatherTheme(forcedTheme) : localTheme;
  const setVisualTheme = (next: WeatherVisualTheme) => {
    setLocalTheme(next);
    onChangeTheme?.(next);
  };

  useEffect(() => {
    try {
      localStorage.setItem('maalem_weather_visual_theme', visualTheme);
    } catch {
      // ignore
    }
  }, [visualTheme]);

  useEffect(() => {
    try {
      localStorage.setItem('maalem_weather_display_mode', displayMode);
    } catch {
      // ignore
    }
  }, [displayMode]);

  useEffect(() => {
    if (!stormSoundActive) return;
    playThunderstormAudio();
    const timer = window.setInterval(() => {
      if (Math.random() > 0.4) playThunderstormAudio();
      else playHeavyRainAudio();
    }, 3400);
    return () => window.clearInterval(timer);
  }, [stormSoundActive]);

  const effectiveMode: Exclude<WeatherVisualTheme, 'auto'> =
    visualTheme !== 'auto'
      ? visualTheme
      : weather?.conditionKind === 'storm'
        ? 'thunderstorm'
        : weather?.isRaining
          ? 'rain_mist'
          : weather && !weather.isDay
            ? 'night_indigo'
            : 'sky_azure';

  const isNightSurface = useMemo(() => {
    if (displayMode === 'night') return true;
    if (displayMode === 'day') return false;
    if (effectiveMode === 'night_indigo' || effectiveMode === 'thunderstorm') return true;
    return weather ? !weather.isDay : false;
  }, [displayMode, effectiveMode, weather]);

  const showStormLightning = effectiveMode === 'thunderstorm' || weather?.conditionKind === 'storm';
  const showSnowflakes = weather?.conditionKind === 'snow';
  const showFogMist = weather?.conditionKind === 'fog';
  const showRainDrops = Boolean(!showSnowflakes && (weather?.isRaining || effectiveMode === 'rain_mist' || showStormLightning));
  const showSunFlare = Boolean(
    !isNightSurface &&
      !showRainDrops &&
      !showStormLightning &&
      !showSnowflakes &&
      !showFogMist &&
      weather?.conditionKind !== 'cloudy'
  );
  const showClouds = Boolean(
    showRainDrops ||
      showStormLightning ||
      showSnowflakes ||
      weather?.conditionKind === 'cloudy' ||
      weather?.conditionKind === 'partly_cloudy' ||
      weather?.conditionKind === 'fog' ||
      effectiveMode === 'glass_crystal'
  );

  const surfaceBg = isNightSurface ? '#05070B' : '#F4F7FB';
  const cardBg = isNightSurface ? '#0D1117' : '#FFFFFF';
  const cardSubBg = isNightSurface ? '#151B24' : '#EEF2F8';
  const primaryTxt = isNightSurface ? '#F8FAFC' : '#0F172A';
  const mutedTxt = isNightSurface ? '#94A3B8' : '#475569';
  const hairline = isNightSurface ? 'rgba(255,255,255,0.09)' : 'rgba(15,23,42,0.09)';

  const heroGradient = useMemo(() => {
    if (showStormLightning) {
      return 'linear-gradient(160deg, #0F172A 0%, #1E1B4B 55%, #090D16 100%)';
    }
    if (showRainDrops) {
      return isNightSurface
        ? 'linear-gradient(160deg, #0B253A 0%, #0F172A 68%, #05070B 100%)'
        : 'linear-gradient(160deg, #1E4E79 0%, #2C6799 58%, #3F7DB0 100%)';
    }
    if (isNightSurface) {
      return 'linear-gradient(160deg, #0A1B33 0%, #0D1628 58%, #05070B 100%)';
    }
    return 'linear-gradient(160deg, #0E5CAD 0%, #2B82C9 58%, #58A4DF 100%)';
  }, [isNightSurface, showRainDrops, showStormLightning]);

  const renderConditionIcon = (kind?: string, isDayFlag?: boolean, sizeClass = 'w-6 h-6') => {
    switch (kind) {
      case 'clear':
        return isDayFlag !== false ? (
          <Sun className={`${sizeClass} text-amber-400`} />
        ) : (
          <Moon className={`${sizeClass} text-amber-200`} />
        );
      case 'partly_cloudy':
      case 'cloudy':
      case 'fog':
        return <Cloud className={`${sizeClass} text-sky-300`} />;
      case 'rain':
        return <CloudRain className={`${sizeClass} text-sky-400`} />;
      case 'storm':
        return <CloudLightning className={`${sizeClass} text-amber-300`} />;
      case 'snow':
        return <CloudSnow className={`${sizeClass} text-sky-100`} />;
      default:
        return <CloudDrizzle className={`${sizeClass} text-sky-400`} />;
    }
  };

  // Hourly Chart geometry (Weawow golden SVG area curve)
  const hourlySlice = useMemo(() => (weather?.hourlyForecast ?? []).slice(0, 12), [weather?.hourlyForecast]);
  const hourlyChart = useMemo(() => {
    const pts = hourlySlice.map((h) => {
      const val =
        hourlyMetric === 'temp'
          ? h.tempC
          : hourlyMetric === 'precip'
            ? h.precipMm ?? (h.precipProbPct > 30 ? Number(((h.precipProbPct / 100) * 2).toFixed(1)) : 0)
            : h.windKmh ?? 10;
      return { ...h, val };
    });
    const width = Math.max(420, pts.length * 56);
    const height = 104;
    const vals = pts.map((p) => p.val);
    const minV = vals.length ? Math.min(...vals) : 0;
    const maxV = vals.length ? Math.max(...vals) : 30;
    const span = Math.max(1, maxV - minV);
    const coords = pts.map((p, i) => {
      const x = pts.length <= 1 ? width / 2 : 24 + (i / (pts.length - 1)) * (width - 48);
      const y = 18 + (1 - (p.val - minV) / span) * (height - 38);
      return { ...p, x, y };
    });
    let linePath = '';
    if (coords.length > 0) {
      linePath = `M ${coords[0].x} ${coords[0].y}`;
      for (let i = 1; i < coords.length; i++) {
        const prev = coords[i - 1];
        const curr = coords[i];
        const cx = (prev.x + curr.x) / 2;
        linePath += ` C ${cx} ${prev.y}, ${cx} ${curr.y}, ${curr.x} ${curr.y}`;
      }
    }
    const areaPath =
      coords.length > 0
        ? `${linePath} L ${coords[coords.length - 1].x} ${height} L ${coords[0].x} ${height} Z`
        : '';
    return { width, height, coords, linePath, areaPath };
  }, [hourlySlice, hourlyMetric]);

  // Daily min/max global scale for vertical golden range bars
  const dailySummary = useMemo(() => {
    const list = weather?.dailyForecast ?? [];
    if (!list.length) return { list: [], weekMin: 0, weekMax: 30 };
    const weekMin = Math.min(...list.map((d) => d.minC));
    const weekMax = Math.max(...list.map((d) => d.maxC));
    return { list, weekMin, weekMax: Math.max(weekMin + 1, weekMax) };
  }, [weather?.dailyForecast]);

  const sunMoon = useMemo(
    () => computeSunMoonSummary(weather?.sunriseIso, weather?.sunsetIso),
    [weather?.sunriseIso, weather?.sunsetIso]
  );

  const aqiVal = weather?.aqi ?? 42;
  const aqiInfo = aqiQualityInfo(aqiVal, language);
  const aqiBars = useMemo(() => {
    if (weather?.hourlyAqi && weather.hourlyAqi.length > 0) {
      return weather.hourlyAqi.slice(0, 24);
    }
    return Array.from({ length: 24 }, (_, idx) => ({
      timeIso: `2026-01-01T${String((18 + idx) % 24).padStart(2, '0')}:00`,
      aqi: Math.max(18, Math.min(95, aqiVal + Math.round(Math.sin(idx * 0.55) * 14))),
    }));
  }, [weather?.hourlyAqi, aqiVal]);

  const fridayWindow = computeFridayResponseWindow(maghribTime);

  return (
    <section
      className="relative overflow-hidden rounded-3xl transition-colors"
      style={{
        backgroundColor: surfaceBg,
        color: primaryTxt,
        border: `1px solid ${hairline}`,
        boxShadow: '0 16px 40px rgba(0,0,0,0.22)',
      }}
    >
      {/* Top Weawow Atmospheric Hero Header */}
      <div className="relative overflow-hidden p-4 sm:p-6 text-white" style={{ background: heroGradient }}>
        {/* Realistic Volumetric Running Clouds strictly inside Weather */}
        {showClouds && (
          <RealisticCloudsLayer
            variant={showStormLightning ? 'storm' : isNightSurface ? 'night' : 'sky'}
            density={showStormLightning ? 'rich' : 'normal'}
            speedFactor={showStormLightning ? 0.55 : 0.9}
            className={showStormLightning ? 'opacity-90' : 'opacity-80'}
          />
        )}
        {showStormLightning && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <RealisticLightningCanvas intervalMs={4600} intensity="dramatic" />
          </div>
        )}
        {showSunFlare && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div
              className="animate-weather-sun-pulse absolute -top-12 -right-10 w-52 h-52 rounded-full"
              style={{
                background: 'radial-gradient(circle, rgba(254,240,138,0.55) 0%, rgba(251,191,36,0.22) 42%, transparent 72%)',
              }}
            />
            <div
              className="animate-weather-sun-pulse absolute top-4 right-8 w-16 h-16 rounded-full"
              style={{
                background: 'radial-gradient(circle, rgba(255,255,255,0.45) 0%, rgba(254,240,138,0.18) 55%, transparent 75%)',
                animationDelay: '-2.2s',
              }}
            />
          </div>
        )}
        {showFogMist && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div
              className="animate-weather-fog absolute top-6 inset-x-[-15%] h-14 rounded-full blur-xl"
              style={{ background: 'linear-gradient(90deg, transparent, rgba(226,232,240,0.34), transparent)' }}
            />
            <div
              className="animate-weather-fog absolute bottom-8 inset-x-[-10%] h-16 rounded-full blur-2xl"
              style={{ background: 'linear-gradient(90deg, transparent, rgba(241,245,249,0.28), transparent)', animationDelay: '-4.5s' }}
            />
            <div
              className="animate-weather-fog absolute top-1/2 inset-x-[-20%] h-12 rounded-full blur-xl"
              style={{ background: 'linear-gradient(90deg, transparent, rgba(203,213,225,0.25), transparent)', animationDelay: '-7s' }}
            />
          </div>
        )}
        {showSnowflakes && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {Array.from({ length: 22 }, (_, i) => {
              const size = 4 + (i % 4) * 1.5;
              return (
                <span
                  key={`snow-${i}`}
                  className="animate-weather-snow absolute -top-6 rounded-full bg-white/90"
                  style={{
                    left: `${(i * 13 + 4) % 96}%`,
                    width: `${size}px`,
                    height: `${size}px`,
                    boxShadow: '0 0 6px rgba(255,255,255,0.85)',
                    opacity: 0.72 + (i % 3) * 0.08,
                    animationDuration: `${(3.1 + (i % 5) * 0.45).toFixed(2)}s`,
                    animationDelay: `${((i % 7) * -0.55).toFixed(2)}s`,
                  }}
                />
              );
            })}
          </div>
        )}
        {showRainDrops && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {Array.from({ length: showStormLightning ? 36 : 26 }, (_, i) => {
              const layer = i % 3;
              return (
                <span
                  key={`drop-${i}`}
                  className="animate-weather-rain absolute -top-10 rounded-full"
                  style={{
                    left: `${(i * 11 + layer * 5) % 98}%`,
                    width: `${layer === 0 ? 2 : 1.4}px`,
                    height: `${layer === 0 ? 26 : 16}px`,
                    opacity: layer === 0 ? 0.8 : 0.5,
                    background: 'linear-gradient(180deg, rgba(186,230,253,0) 0%, rgba(224,242,254,0.95) 100%)',
                    animationDuration: `${(0.68 + (i % 4) * 0.12).toFixed(2)}s`,
                    animationDelay: `${((i % 8) * -0.18).toFixed(2)}s`,
                  }}
                />
              );
            })}
          </div>
        )}

        {/* Header Navigation & Display Mode Bar */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-xs flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-bold truncate tracking-wide">{cityLabel}</h3>
              <p className="text-[11px] text-white/80 truncate">
                {weather ? weather.description[language] : language === 'ar' ? 'جاري تحميل الطقس...' : 'Loading weather...'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {/* Day / Night / Auto Mode Switcher */}
            <div className="inline-flex items-center rounded-xl p-0.5 bg-black/30 backdrop-blur-xs border border-white/15">
              {(
                [
                  { id: 'day' as WeatherDisplayMode, label: language === 'ar' ? 'نهاري' : 'Day', icon: <Sun className="w-3 h-3" /> },
                  { id: 'night' as WeatherDisplayMode, label: language === 'ar' ? 'ليلي' : 'Night', icon: <Moon className="w-3 h-3" /> },
                  { id: 'auto' as WeatherDisplayMode, label: language === 'ar' ? 'تلقائي' : 'Auto', icon: <Compass className="w-3 h-3" /> },
                ]
              ).map((m) => {
                const active = displayMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setDisplayMode(m.id)}
                    className="min-h-[30px] px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                    style={{
                      backgroundColor: active ? '#F59E0B' : 'transparent',
                      color: active ? '#0F172A' : '#E2E8F0',
                    }}
                  >
                    {m.icon}
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>

            {onOpenLocationModal && (
              <button
                type="button"
                onClick={onOpenLocationModal}
                aria-label={language === 'ar' ? 'تغيير المدينة' : 'Search location'}
                className="w-9 h-9 rounded-full bg-black/30 hover:bg-black/45 border border-white/15 flex items-center justify-center cursor-pointer"
              >
                <Search className="w-4 h-4 text-white" />
              </button>
            )}

            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              aria-label={language === 'ar' ? 'تحديث الموقع والطقس' : 'Refresh GPS weather'}
              className="w-9 h-9 rounded-full bg-black/30 hover:bg-black/45 border border-white/15 flex items-center justify-center cursor-pointer"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin text-sky-300" /> : <LocateFixed className="w-4 h-4 text-sky-300" />}
            </button>

            <button
              type="button"
              onClick={() => setStormSoundActive((v) => !v)}
              aria-label={language === 'ar' ? 'صوت المطر والرعد' : 'Weather audio'}
              className="w-9 h-9 rounded-full bg-black/30 hover:bg-black/45 border border-white/15 flex items-center justify-center cursor-pointer"
            >
              {stormSoundActive ? <Volume2 className="w-4 h-4 text-amber-300" /> : <VolumeX className="w-4 h-4 text-white/75" />}
            </button>
          </div>
        </div>

        {/* Hero Temp & Min/Max Row */}
        <div className="relative z-10 mt-5 flex flex-wrap items-end justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-2xl bg-white/12 backdrop-blur-xs flex items-center justify-center border border-white/15">
              {renderConditionIcon(weather?.conditionKind, weather?.isDay, 'w-8 h-8')}
            </div>
            <div>
              <div dir="ltr" className="text-5xl sm:text-6xl font-extralight tracking-tight tabular-nums leading-none">
                {weather ? `${formatDigits(weather.temperatureC)}°` : '--°'}
              </div>
              <div className="text-xs sm:text-sm text-white/85 mt-1.5 tabular-nums flex items-center gap-2.5">
                {weather?.maxTempC !== undefined && weather?.minTempC !== undefined && (
                  <span>
                    ▲ {formatDigits(weather.maxTempC)}° / ▼ {formatDigits(weather.minTempC)}°
                  </span>
                )}
                <span>·</span>
                <span>
                  {language === 'ar' ? 'المحسوسة' : 'Feels'} {weather ? `${formatDigits(weather.apparentTempC)}°` : '--'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'auto' as WeatherVisualTheme, label: language === 'ar' ? 'تلقائي' : 'Auto' },
                { id: 'sky_azure' as WeatherVisualTheme, label: language === 'ar' ? 'صحو' : 'Clear' },
                { id: 'rain_mist' as WeatherVisualTheme, label: language === 'ar' ? 'غيث' : 'Rain' },
                { id: 'thunderstorm' as WeatherVisualTheme, label: language === 'ar' ? 'رعد وبرق' : 'Storm' },
                { id: 'night_indigo' as WeatherVisualTheme, label: language === 'ar' ? 'ليلي' : 'Night' },
              ]
            ).map((th) => {
              const active = visualTheme === th.id;
              return (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => setVisualTheme(th.id)}
                  className="px-2.5 py-1 rounded-xl text-[11px] font-bold transition-colors cursor-pointer"
                  style={{
                    backgroundColor: active ? '#F59E0B' : 'rgba(0,0,0,0.28)',
                    color: active ? '#0F172A' : '#E2E8F0',
                    border: '1px solid rgba(255,255,255,0.16)',
                  }}
                >
                  {th.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Rain Duas Quick Access strictly inside Weather when raining */}
        {weather?.isRaining && (
          <div className="relative z-10 mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 bg-sky-950/60 border border-sky-400/35">
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-100">
              <CloudRain className="w-4 h-4 text-sky-300 shrink-0" />
              <span>{language === 'ar' ? 'غيث مبارك: «اللَّهُمَّ صَيِّبًا نَافِعًا»' : 'Rain detected: recite Rain Dua'}</span>
            </div>
            <button
              type="button"
              onClick={() => setRainModalOpen(true)}
              className="px-3 py-1 rounded-xl text-[11px] font-bold bg-sky-400 text-slate-950 cursor-pointer"
            >
              {language === 'ar' ? 'أدعية الغيث' : 'Rain Duas'}
            </button>
          </div>
        )}
      </div>

      {/* Main Weawow Cards Stack */}
      <div className="p-3.5 sm:p-5 space-y-4">
        {/* 1. Hourly (ساعة بساعة) with Golden SVG Gradient Area Curve */}
        {hourlySlice.length > 0 && (
          <div
            className="rounded-2xl p-4 space-y-3"
            style={{ backgroundColor: cardBg, border: `1px solid ${hairline}` }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sun className="w-4 h-4 text-amber-400" />
                <h4 className="text-sm sm:text-base font-bold">
                  {language === 'ar' ? 'ساعة بساعة' : language === 'fr' ? 'Heure par heure' : 'Hourly Forecast'}
                </h4>
              </div>
              <div className="inline-flex items-center gap-1 rounded-xl p-0.5" style={{ backgroundColor: cardSubBg }}>
                {(
                  [
                    { id: 'temp' as HourlyChartMetric, label: language === 'ar' ? 'الحرارة °C' : 'Temp °C' },
                    { id: 'precip' as HourlyChartMetric, label: language === 'ar' ? 'الأمطار mm' : 'Rain mm' },
                    { id: 'wind' as HourlyChartMetric, label: language === 'ar' ? 'الرياح km/h' : 'Wind km/h' },
                  ]
                ).map((tab) => {
                  const active = hourlyMetric === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setHourlyMetric(tab.id)}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer"
                      style={{
                        backgroundColor: active ? '#F59E0B' : 'transparent',
                        color: active ? '#0F172A' : mutedTxt,
                      }}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="overflow-x-auto pb-1">
              <div style={{ minWidth: `${hourlyChart.width}px` }}>
                {/* Aligned numeric values + icons strip */}
                <div className="grid gap-1 text-center" style={{ gridTemplateColumns: `repeat(${hourlyChart.coords.length}, minmax(0, 1fr))` }}>
                  {hourlyChart.coords.map((pt) => {
                    const cond = mapWmoCodeToWeather(pt.weatherCode, pt.precipProbPct > 40 ? 0.5 : 0);
                    return (
                      <div key={pt.timeIso} className="flex flex-col items-center gap-1">
                        <span className="text-xs font-bold tabular-nums">
                          {formatDigits(pt.val)}
                          {hourlyMetric === 'temp' ? '°' : hourlyMetric === 'precip' ? 'mm' : ''}
                        </span>
                        {renderConditionIcon(cond.kind, pt.isDay, 'w-4 h-4')}
                      </div>
                    );
                  })}
                </div>

                {/* Golden SVG Area Graph */}
                <svg
                  viewBox={`0 0 ${hourlyChart.width} ${hourlyChart.height}`}
                  className="w-full h-24 overflow-visible my-1"
                  preserveAspectRatio="none"
                >
                  <defs>
                    <linearGradient id="weawowGoldArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.48" />
                      <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>
                  {hourlyChart.areaPath && <path d={hourlyChart.areaPath} fill="url(#weawowGoldArea)" />}
                  {hourlyChart.linePath && (
                    <path d={hourlyChart.linePath} fill="none" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
                  )}
                  {hourlyChart.coords.map((pt) => (
                    <circle key={`dot-${pt.timeIso}`} cx={pt.x} cy={pt.y} r="3.4" fill="#FDE047" stroke="#78350F" strokeWidth="1" />
                  ))}
                </svg>

                {/* Aligned Hour Labels */}
                <div className="grid gap-1 text-center" style={{ gridTemplateColumns: `repeat(${hourlyChart.coords.length}, minmax(0, 1fr))` }}>
                  {hourlyChart.coords.map((pt) => (
                    <div key={`lbl-${pt.timeIso}`} className="flex flex-col items-center">
                      <span className="text-[11px] font-semibold tabular-nums" style={{ color: mutedTxt }}>
                        {formatDigits(pt.timeIso.split('T')[1]?.slice(0, 5) || '')}
                      </span>
                      {pt.precipProbPct > 10 && (
                        <span className="text-[10px] font-bold text-sky-400 tabular-nums">
                          {formatDigits(pt.precipProbPct)}%
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. Daily Forecast (يومياً) with Vertical Golden Temperature Range Bars */}
        {dailySummary.list.length > 0 && (
          <div
            className="rounded-2xl p-4 space-y-3"
            style={{ backgroundColor: cardBg, border: `1px solid ${hairline}` }}
          >
            <h4 className="text-sm sm:text-base font-bold">
              {language === 'ar' ? 'توقعات الأيام (يومياً)' : language === 'fr' ? 'Quotidien (7 jours)' : 'Daily Forecast'}
            </h4>
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2 items-end">
              {dailySummary.list.map((d, idx) => {
                const dt = new Date(`${d.dateIso}T12:00:00`);
                const dayName =
                  idx === 0
                    ? language === 'ar'
                      ? 'اليوم'
                      : 'Today'
                    : dt.toLocaleDateString(
                        language === 'ar' ? 'ar-DZ' : language === 'fr' ? 'fr-FR' : 'en-US',
                        { weekday: 'short' }
                      );
                const cond = mapWmoCodeToWeather(d.weatherCode, d.precipProbPct > 45 ? 0.5 : 0);
                const span = dailySummary.weekMax - dailySummary.weekMin;
                const bottomPct = ((d.minC - dailySummary.weekMin) / span) * 100;
                const heightPct = Math.max(18, ((d.maxC - d.minC) / span) * 100);
                return (
                  <div
                    key={d.dateIso}
                    className="rounded-xl py-2.5 px-1 flex flex-col items-center gap-1.5"
                    style={{ backgroundColor: idx === 0 ? cardSubBg : 'transparent' }}
                  >
                    <span className="text-[11px] font-bold truncate max-w-full">{dayName}</span>
                    {renderConditionIcon(cond.kind, true, 'w-5 h-5')}
                    <span className="text-[11px] font-bold tabular-nums text-amber-400">{formatDigits(d.maxC)}°</span>
                    <div className="relative w-2.5 h-16 rounded-full overflow-hidden" style={{ backgroundColor: cardSubBg }}>
                      <div
                        className="absolute inset-x-0 rounded-full"
                        style={{
                          bottom: `${Math.min(82, bottomPct)}%`,
                          height: `${Math.min(100 - Math.min(82, bottomPct), heightPct)}%`,
                          background: 'linear-gradient(180deg, #FBBF24 0%, #F59E0B 60%, #38BDF8 100%)',
                        }}
                      />
                    </div>
                    <span className="text-[11px] font-semibold tabular-nums" style={{ color: mutedTxt }}>
                      {formatDigits(d.minC)}°
                    </span>
                    <span className="text-[10px] font-semibold text-sky-400 tabular-nums">
                      {d.precipProbPct > 0 ? `${formatDigits(d.precipProbPct)}%` : '—'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 3. Weawow 3x3 Current Weather Grid (الطقس الحالي) */}
        <div
          className="rounded-2xl p-4 sm:p-5 space-y-4"
          style={{ backgroundColor: cardBg, border: `1px solid ${hairline}` }}
        >
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5" style={{ color: mutedTxt }} />
            <h4 className="text-base sm:text-lg font-bold">
              {language === 'ar' ? 'الطقس الحالي' : language === 'fr' ? 'Météo actuelle' : 'Current Weather'}
            </h4>
          </div>

          <div className="grid grid-cols-3 gap-x-2 gap-y-5 text-center">
            {/* Row 1 */}
            <div className="flex flex-col items-center gap-1">
              <Thermometer className="w-5 h-5" style={{ color: mutedTxt }} />
              <span className="text-[11px]" style={{ color: mutedTxt }}>
                {language === 'ar' ? 'الحرارة' : 'Temp.'}
              </span>
              <div dir="ltr" className="text-xl sm:text-2xl font-light tabular-nums">
                {weather ? formatDigits(weather.temperatureC) : '--'}
                <span className="text-xs ms-0.5" style={{ color: mutedTxt }}>°C</span>
              </div>
            </div>

            <div className="flex flex-col items-center gap-1">
              <Thermometer className="w-5 h-5 text-sky-400" />
              <span className="text-[11px]" style={{ color: mutedTxt }}>
                {language === 'ar' ? 'المحسوسة' : 'Feels Like'}
              </span>
              <div dir="ltr" className="text-xl sm:text-2xl font-light tabular-nums">
                {weather ? formatDigits(weather.apparentTempC) : '--'}
                <span className="text-xs ms-0.5" style={{ color: mutedTxt }}>°C</span>
              </div>
            </div>

            <div className="flex flex-col items-center gap-1">
              <CloudRain className="w-5 h-5 text-sky-400" />
              <span className="text-[11px]" style={{ color: mutedTxt }}>
                {language === 'ar' ? 'التساقط' : 'Precip.'}
              </span>
              <div dir="ltr" className="text-xl sm:text-2xl font-light tabular-nums">
                {weather ? formatDigits(weather.precipitationMm) : '0'}
                <span className="text-xs ms-0.5" style={{ color: mutedTxt }}>mm</span>
              </div>
            </div>

            {/* Row 2 */}
            <div className="flex flex-col items-center gap-1">
              <Cloud className="w-5 h-5" style={{ color: mutedTxt }} />
              <span className="text-[11px]" style={{ color: mutedTxt }}>
                {language === 'ar' ? 'تغطية السحب' : 'Cloud Cover'}
              </span>
              <div dir="ltr" className="text-xl sm:text-2xl font-light tabular-nums">
                {formatDigits(weather?.cloudCoverPct ?? 0)}
                <span className="text-xs ms-0.5" style={{ color: mutedTxt }}>%</span>
              </div>
            </div>

            <div className="flex flex-col items-center gap-1">
              <Wind className="w-5 h-5" style={{ color: mutedTxt }} />
              <span className="text-[11px]" style={{ color: mutedTxt }}>
                {language === 'ar' ? 'سرعة الرياح' : 'Wind Speed'}
              </span>
              <div className="flex items-center justify-center gap-1">
                <div className="flex flex-col items-center leading-none">
                  <span
                    className="text-xs font-bold inline-block"
                    style={{ transform: `rotate(${(weather?.windDirectionDeg ?? 45) + 180}deg)` }}
                  >
                    ↑
                  </span>
                  <span className="text-[9px] font-bold" style={{ color: mutedTxt }}>
                    {compassDirectionLabel(weather?.windDirectionDeg, language)}
                  </span>
                </div>
                <div dir="ltr" className="text-xl sm:text-2xl font-light tabular-nums">
                  {weather ? formatDigits(weather.windKmh) : '--'}
                  <span className="text-[10px] ms-0.5" style={{ color: mutedTxt }}>km/h</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center gap-1">
              <Gauge className="w-5 h-5" style={{ color: mutedTxt }} />
              <span className="text-[11px]" style={{ color: mutedTxt }}>
                {language === 'ar' ? 'الضغط الجوي' : 'Pressure'}
              </span>
              <div dir="ltr" className="text-xl sm:text-2xl font-light tabular-nums">
                {formatDigits(weather?.pressureHpa ?? 1016)}
                <span className="text-[10px] ms-0.5" style={{ color: mutedTxt }}>hPa</span>
              </div>
            </div>

            {/* Row 3 */}
            <div className="flex flex-col items-center gap-1">
              <Droplets className="w-5 h-5 text-sky-400" />
              <span className="text-[11px]" style={{ color: mutedTxt }}>
                {language === 'ar' ? 'الرطوبة' : 'Humidity'}
              </span>
              <div dir="ltr" className="text-xl sm:text-2xl font-light tabular-nums">
                {weather ? formatDigits(weather.humidityPct) : '--'}
                <span className="text-xs ms-0.5" style={{ color: mutedTxt }}>%</span>
              </div>
            </div>

            <div className="flex flex-col items-center gap-1">
              <Droplets className="w-5 h-5" style={{ color: mutedTxt }} />
              <span className="text-[11px]" style={{ color: mutedTxt }}>
                {language === 'ar' ? 'نقطة الندى' : 'Dew Point'}
              </span>
              <div dir="ltr" className="text-xl sm:text-2xl font-light tabular-nums">
                {formatDigits(weather?.dewPointC ?? 8)}
                <span className="text-xs ms-0.5" style={{ color: mutedTxt }}>°C</span>
              </div>
            </div>

            <div className="flex flex-col items-center gap-1">
              <Sun className="w-5 h-5 text-amber-400" />
              <span className="text-[11px]" style={{ color: mutedTxt }}>
                {language === 'ar' ? 'مؤشر UV' : 'UV Index'}
              </span>
              <div dir="ltr" className="text-xl sm:text-2xl font-light tabular-nums">
                {formatDigits(weather?.uvIndexCurrent ?? Math.round(weather?.uvIndexMax ?? 0))}
                <span className="text-xs ms-0.5" style={{ color: mutedTxt }}>/11</span>
              </div>
            </div>
          </div>
        </div>

        {/* 5. Air Quality (جودة الهواء) with AQI Circular Ring & Hourly Gradient Bars */}
        <div
          className="rounded-2xl p-4 sm:p-5 space-y-4"
          style={{ backgroundColor: cardBg, border: `1px solid ${hairline}` }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wind className="w-5 h-5" style={{ color: mutedTxt }} />
              <h4 className="text-base sm:text-lg font-bold">
                {language === 'ar' ? 'جودة الهواء' : language === 'fr' ? "Qualité de l'air" : 'Air Quality'}
              </h4>
            </div>
            <span
              className="px-2.5 py-0.5 rounded-full text-[11px] font-bold"
              style={{ backgroundColor: `${aqiInfo.color}22`, color: aqiInfo.color }}
            >
              {aqiInfo.label}
            </span>
          </div>

          <div className="flex items-center gap-4">
            {/* Circular Progress Gauge */}
            <div className="relative w-20 h-20 shrink-0">
              <svg viewBox="0 0 80 80" className="w-full h-full -rotate-90">
                <circle cx="40" cy="40" r="34" fill="none" stroke={cardSubBg} strokeWidth="6" />
                <circle
                  cx="40"
                  cy="40"
                  r="34"
                  fill="none"
                  stroke={aqiInfo.color}
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={`${Math.min(213, (aqiVal / 150) * 213)} 214`}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center text-2xl font-light tabular-nums">
                {formatDigits(aqiVal)}
              </div>
            </div>

            <div className="space-y-1 min-w-0">
              <div className="text-xs font-bold" style={{ color: mutedTxt }}>AQI</div>
              <div className="text-base font-bold" style={{ color: aqiInfo.color }}>{aqiInfo.label}</div>
              <p className="text-xs leading-relaxed" style={{ color: mutedTxt }}>
                {language === 'ar'
                  ? 'مؤشر جودة الهواء والملوثات على مدار الساعة'
                  : '24-hour regional air quality index progression'}
              </p>
            </div>
          </div>

          {/* Hourly AQI Color Gradient Bars */}
          <div className="space-y-1.5">
            <div className="h-11 flex items-end gap-1">
              {aqiBars.map((b, idx) => {
                const barH = Math.max(28, Math.min(100, (b.aqi / 110) * 100));
                const barCol = aqiQualityInfo(b.aqi, language).color;
                return (
                  <div
                    key={`${b.timeIso}-${idx}`}
                    className="flex-1 rounded-t-sm transition-all"
                    style={{
                      height: `${barH}%`,
                      background: `linear-gradient(180deg, ${barCol} 0%, ${barCol}33 100%)`,
                    }}
                    title={`${b.timeIso.split('T')[1]?.slice(0, 5)} — AQI ${b.aqi}`}
                  />
                );
              })}
            </div>
            <div className="flex items-center justify-between text-[10px] tabular-nums" style={{ color: mutedTxt }}>
              {[0, 3, 6, 9, 12, 15, 18, 21].map((idx) => (
                <span key={idx}>
                  {formatDigits(aqiBars[idx]?.timeIso.split('T')[1]?.slice(0, 2) || `${idx}`)}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* 6. Sun & Moon (الشمس والقمر) with Daylight Arc, Golden Hour & Moon Illumination */}
        <div
          className="rounded-2xl p-4 sm:p-5 space-y-5"
          style={{ backgroundColor: cardBg, border: `1px solid ${hairline}` }}
        >
          <div className="flex items-center gap-2">
            <Sun className="w-5 h-5 text-amber-400" />
            <h4 className="text-base sm:text-lg font-bold">
              {language === 'ar' ? 'الشمس والقمر' : language === 'fr' ? 'Soleil et Lune' : 'Sun & Moon'}
            </h4>
          </div>

          {/* Daylight Arc + Morning/Evening Golden Hour */}
          <div className="grid grid-cols-12 items-center gap-2">
            <div className="col-span-3 text-center space-y-0.5 border-e pe-2" style={{ borderColor: hairline }}>
              <div className="text-xs font-bold tabular-nums">{formatDigits(sunMoon.morningGoldenEnd)}</div>
              <div className="text-[10px] font-semibold text-amber-400">
                {language === 'ar' ? 'الساعة الذهبية' : 'Golden Hour'}
              </div>
              <div className="text-xs font-bold tabular-nums">{formatDigits(sunMoon.morningGoldenStart)}</div>
            </div>

            <div className="col-span-6 flex flex-col items-center">
              <div className="relative w-full max-w-[200px] h-24 overflow-hidden flex items-end justify-center">
                <svg viewBox="0 0 180 95" className="w-full h-full">
                  <defs>
                    <linearGradient id="daylightSkyGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.85" />
                      <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0.18" />
                    </linearGradient>
                  </defs>
                  <path d="M 18 88 A 72 72 0 0 1 162 88 Z" fill="url(#daylightSkyGrad)" stroke="#60A5FA" strokeWidth="1.5" />
                  <line x1="8" y1="88" x2="172" y2="88" stroke={hairline} strokeWidth="1.2" />
                  {/* Sun position marker along semicircle */}
                  {(() => {
                    const angle = Math.PI * (1 - sunMoon.sunProgress);
                    const sx = 90 + 72 * Math.cos(angle);
                    const sy = 88 - 72 * Math.sin(angle);
                    return (
                      <g>
                        <circle cx={sx} cy={sy} r="7" fill="#FACC15" stroke="#FEF08A" strokeWidth="2" />
                      </g>
                    );
                  })()}
                </svg>
                <div className="absolute bottom-3 inset-x-0 text-center pointer-events-none">
                  <div className="text-[11px] font-semibold text-white/90">
                    {language === 'ar' ? 'مدة النهار' : 'Daylight'}
                  </div>
                  <div className="text-xs font-bold tabular-nums text-white">
                    {formatDigits(sunMoon.daylightHours)}{language === 'ar' ? 'س ' : 'h '}
                    {formatDigits(sunMoon.daylightMins)}{language === 'ar' ? 'د' : 'm'}
                  </div>
                </div>
              </div>

              <div className="w-full flex items-center justify-between text-center pt-1.5 px-2">
                <div>
                  <div className="text-xs font-bold tabular-nums flex items-center justify-center gap-1">
                    <Sunrise className="w-3.5 h-3.5 text-amber-400" />
                    <span>{formatDigits(sunMoon.sunriseLabel)}</span>
                  </div>
                  <div className="text-[10px]" style={{ color: mutedTxt }}>
                    {language === 'ar' ? 'شروق الشمس' : 'Sunrise'}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-bold tabular-nums flex items-center justify-center gap-1">
                    <Sunset className="w-3.5 h-3.5 text-orange-400" />
                    <span>{formatDigits(sunMoon.sunsetLabel)}</span>
                  </div>
                  <div className="text-[10px]" style={{ color: mutedTxt }}>
                    {language === 'ar' ? 'غروب الشمس' : 'Sunset'}
                  </div>
                </div>
              </div>
            </div>

            <div className="col-span-3 text-center space-y-0.5 border-s ps-2" style={{ borderColor: hairline }}>
              <div className="text-xs font-bold tabular-nums">{formatDigits(sunMoon.eveningGoldenStart)}</div>
              <div className="text-[10px] font-semibold text-amber-400">
                {language === 'ar' ? 'الساعة الذهبية' : 'Golden Hour'}
              </div>
              <div className="text-xs font-bold tabular-nums">{formatDigits(sunMoon.eveningGoldenEnd)}</div>
            </div>
          </div>

          {/* Moon Phase Illumination & Lunar Schedule */}
          <div
            className="pt-4 grid grid-cols-12 items-center gap-3"
            style={{ borderTop: `1px solid ${hairline}` }}
          >
            <div className="col-span-4 flex items-center justify-center">
              <svg viewBox="0 0 84 84" className="w-16 h-16 sm:w-20 sm:h-20 drop-shadow-md">
                <circle cx="42" cy="42" r="34" fill="#1E293B" stroke="#475569" strokeWidth="1.5" />
                <circle cx="34" cy="34" r="5" fill="#0F172A" opacity="0.45" />
                <circle cx="50" cy="48" r="7" fill="#0F172A" opacity="0.4" />
                <circle cx="44" cy="26" r="3.5" fill="#0F172A" opacity="0.35" />
                {sunMoon.illuminationPct > 2 && (
                  <path
                    d={`M 42 8 A 34 34 0 0 1 42 76 A ${Math.max(4, Math.abs(34 * (1 - sunMoon.illuminationPct / 50)))} 34 0 0 ${
                      sunMoon.illuminationPct >= 50 ? 1 : 0
                    } 42 8 Z`}
                    fill="#E2E8F0"
                    fillOpacity="0.88"
                  />
                )}
              </svg>
            </div>

            <div className="col-span-8 space-y-2.5 text-center">
              <div className="text-xs sm:text-sm font-bold tabular-nums">
                {language === 'ar' ? 'إضاءة القمر' : 'Illumination'} {formatDigits(sunMoon.illuminationPct)}%
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl p-2" style={{ backgroundColor: cardSubBg }}>
                  <div className="text-[10px]" style={{ color: mutedTxt }}>
                    {language === 'ar' ? 'شروق القمر' : 'Moonrise'}
                  </div>
                  <div className="text-xs sm:text-sm font-bold tabular-nums mt-0.5">
                    {formatDigits(sunMoon.moonriseLabel)}
                  </div>
                </div>
                <div className="rounded-xl p-2" style={{ backgroundColor: cardSubBg }}>
                  <div className="text-[10px]" style={{ color: mutedTxt }}>
                    {language === 'ar' ? 'المحاق القادم' : 'New Moon'}
                  </div>
                  <div className="text-xs sm:text-sm font-bold tabular-nums mt-0.5">
                    {sunMoon.nextNewMoonDate.toLocaleDateString(
                      language === 'ar' ? 'ar-DZ' : language === 'fr' ? 'fr-FR' : 'en-US',
                      { month: 'short', day: 'numeric' }
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 7. Subtle Friday Response Hour Strip */}
        <div
          className="rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2.5"
          style={{
            backgroundColor: fridayWindow.isNowActive ? 'rgba(245,158,11,0.16)' : cardBg,
            border: `1px solid ${fridayWindow.isNowActive ? '#F59E0B' : hairline}`,
          }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <CalendarClock className="w-4 h-4 text-amber-400 shrink-0" />
            <div className="text-xs min-w-0">
              <span className="font-bold text-amber-400">
                {language === 'ar' ? 'ساعة الإجابة يوم الجمعة: ' : 'Friday Hour: '}
              </span>
              <span className="tabular-nums" style={{ color: primaryTxt }}>
                {fridayWindow.isNowActive
                  ? `${formatDigits(fridayWindow.minutesRemaining)} ${language === 'ar' ? 'د متبقية حتى المغرب' : 'min left'}`
                  : `${formatDigits(fridayWindow.startHHMM)} – ${formatDigits(fridayWindow.endHHMM)}`}
              </span>
            </div>
          </div>
          {onTestFridayHour && (
            <button
              type="button"
              onClick={onTestFridayHour}
              className="px-3 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer"
              style={{ backgroundColor: 'rgba(245,158,11,0.18)', color: '#F59E0B' }}
            >
              {language === 'ar' ? 'تذكير الجمعة' : 'Alert'}
            </button>
          )}
        </div>
      </div>

      {/* Rain Supplications Modal strictly inside Weather */}
      {rainModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={language === 'ar' ? 'أدعية نزول الغيث' : 'Rain Supplications'}
          className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center p-2 pt-3 sm:p-5 sm:pt-6"
        >
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setRainModalOpen(false)} />
          <div
            className="relative z-10 w-full sm:max-w-xl rounded-3xl p-5 sm:p-6 space-y-4 mb-6"
            style={{
              backgroundColor: cardBg,
              color: primaryTxt,
              border: '1.5px solid #38BDF8',
              boxShadow: '0 24px 64px rgba(0,0,0,0.45)',
            }}
          >
            <div className="flex items-center justify-between gap-3 pb-3" style={{ borderBottom: `1px solid ${hairline}` }}>
              <div className="flex items-center gap-2">
                <CloudRain className="w-5 h-5 text-sky-400" />
                <h4 className="text-lg font-bold">
                  {language === 'ar' ? 'أذكار وأدعية نزول الغيث والمطر' : 'Rain Supplications'}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setRainModalOpen(false)}
                aria-label="Close"
                className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center"
                style={{ backgroundColor: cardSubBg, color: primaryTxt }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              {RAIN_SUPPLICATIONS.map((dua) => (
                <div key={dua.id} className="p-4 rounded-2xl space-y-2" style={{ backgroundColor: cardSubBg }}>
                  <p dir="rtl" className="font-arabic-serif text-lg sm:text-xl font-bold leading-loose text-right text-sky-400">
                    {dua.arabic}
                  </p>
                  <p className="text-xs sm:text-sm leading-relaxed">{dua.meaning[language]}</p>
                  <div className="text-[11px] font-semibold text-amber-400">{dua.source[language]}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
