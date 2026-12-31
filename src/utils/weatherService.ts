import { Language, WeatherVisualTheme } from '../types';
export type { WeatherVisualTheme };

export type WeatherConditionKind = 'clear' | 'partly_cloudy' | 'cloudy' | 'fog' | 'rain' | 'storm' | 'snow';

export interface HourlyWeatherPoint {
  timeIso: string;
  tempC: number;
  weatherCode: number;
  precipProbPct: number;
  precipMm?: number;
  windKmh?: number;
  uvIndex?: number;
  isDay?: boolean;
}

export interface HourlyAqiPoint {
  timeIso: string;
  aqi: number;
}

export interface DailyWeatherPoint {
  dateIso: string;
  minC: number;
  maxC: number;
  weatherCode: number;
  precipProbPct: number;
}

export interface LiveWeatherData {
  temperatureC: number;
  apparentTempC: number;
  humidityPct: number;
  windKmh: number;
  windDirectionDeg?: number;
  cloudCoverPct?: number;
  dewPointC?: number;
  uvIndexCurrent?: number;
  precipitationMm: number;
  maxTempC?: number;
  minTempC?: number;
  rainProbabilityPct?: number;
  sunriseIso?: string;
  sunsetIso?: string;
  uvIndexMax?: number;
  pressureHpa?: number;
  aqi?: number;
  hourlyAqi?: HourlyAqiPoint[];
  hourlyForecast?: HourlyWeatherPoint[];
  dailyForecast?: DailyWeatherPoint[];
  weatherCode: number;
  isDay: boolean;
  conditionKind: WeatherConditionKind;
  isRaining: boolean;
  description: Record<Language, string>;
  updatedAtIso: string;
  lat?: number;
  lng?: number;
}

export interface FridayResponseWindow {
  startHHMM: string;
  endHHMM: string;
  isFridayToday: boolean;
  isNowActive: boolean;
  minutesUntilStart: number;
  minutesRemaining: number;
}

export const RAIN_SUPPLICATIONS: {
  id: string;
  arabic: string;
  source: Record<Language, string>;
  meaning: Record<Language, string>;
}[] = [
  {
    id: 'rain-1',
    arabic: '«اللَّهُمَّ صَيِّبًا نَافِعًا»',
    source: {
      ar: 'رواه البخاري عن عائشة رضي الله عنها',
      fr: 'Rapporté par Al-Boukhari (d’après Aïcha)',
      en: 'Narrated by Al-Bukhari (from Aisha)',
    },
    meaning: {
      ar: 'كان النبي ﷺ إذا رأى المطر قال هذا الدعاء طلباً للغيث المبارك النافع غير الضار.',
      fr: 'Le Prophète ﷺ invoquait ainsi dès que tombait la pluie pour demander une pluie bénéfique.',
      en: 'The Prophet ﷺ recited this upon seeing rain, asking Allah for beneficial, blessed rain.',
    },
  },
  {
    id: 'rain-2',
    arabic: '«مُطِرْنَا بِفَضْلِ اللَّهِ وَرَحْمَتِهِ»',
    source: {
      ar: 'متفق عليه (البخاري ومسلم)',
      fr: 'Al-Boukhari & Mouslim',
      en: 'Sahih Al-Bukhari & Muslim',
    },
    meaning: {
      ar: 'شكرٌ لله ونسبةُ الفضل والرزق إليه وحده بعد نزول المطر وفضله.',
      fr: 'Gratitude envers Allah en Lui attribuant toute grâce et miséricorde après la pluie.',
      en: 'Expressing gratitude and attributing all rain and provision solely to Allah’s grace.',
    },
  },
  {
    id: 'rain-3',
    arabic: '«اللَّهُمَّ حَوَالَيْنَا وَلَا عَلَيْنَا، اللَّهُمَّ عَلَى الْآكَامِ وَالظِّرَابِ وَبُطُونِ الْأَوْدِيَةِ وَمَنَابِتِ الشَّجَرِ»',
    source: {
      ar: 'رواه البخاري ومسلم عن أنس رضي الله عنه',
      fr: 'Al-Boukhari & Mouslim (d’après Anas)',
      en: 'Sahih Al-Bukhari & Muslim (from Anas)',
    },
    meaning: {
      ar: 'يُقال إذا اشتد المطر وخُشي الضرر، فيُسأل الله أن يوجّهه إلى الأودية ومنابت الشجر.',
      fr: 'Invocation lorsque la pluie devient abondante, afin qu’elle nourrisse vallées et vergers.',
      en: 'Recited during heavy rainfall, asking Allah to direct it gently to valleys and greenery.',
    },
  },
];

export function mapWmoCodeToWeather(
  code: number,
  precipitationMm: number
): {
  kind: WeatherConditionKind;
  isRaining: boolean;
  description: Record<Language, string>;
} {
  if (code === 0) {
    return {
      kind: 'clear',
      isRaining: precipitationMm >= 0.2,
      description: { ar: 'سماء صافية ومشمسة', fr: 'Ciel dégagé', en: 'Clear sky' },
    };
  }
  if (code === 1 || code === 2) {
    return {
      kind: 'partly_cloudy',
      isRaining: precipitationMm >= 0.2,
      description: { ar: 'غائم جزئياً ولطيف', fr: 'Partiellement nuageux', en: 'Partly cloudy' },
    };
  }
  if (code === 3) {
    return {
      kind: 'cloudy',
      isRaining: precipitationMm >= 0.2,
      description: { ar: 'غائم كلياً', fr: 'Couvert', en: 'Overcast' },
    };
  }
  if (code === 45 || code === 48) {
    return {
      kind: 'fog',
      isRaining: false,
      description: { ar: 'ضباب خفيف', fr: 'Brouillard', en: 'Foggy' },
    };
  }
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return {
      kind: 'rain',
      isRaining: true,
      description: {
        ar: code >= 63 || code >= 81 ? 'غيث مبارك وزخات مطر' : 'زخات مطر خفيفة ولطيفة',
        fr: code >= 63 || code >= 81 ? 'Pluie bénie et averses' : 'Pluie légère',
        en: code >= 63 || code >= 81 ? 'Blessed steady rain' : 'Light rain / drizzle',
      },
    };
  }
  if (code >= 71 && code <= 77 || code === 85 || code === 86) {
    return {
      kind: 'snow',
      isRaining: false,
      description: { ar: 'تساقط ثلوج وبرودة', fr: 'Chutes de neige', en: 'Snowfall' },
    };
  }
  if (code >= 95) {
    return {
      kind: 'storm',
      isRaining: true,
      description: { ar: 'عاصفة رعدية ومطر غزير', fr: 'Orage et pluie', en: 'Thunderstorm & rain' },
    };
  }
  return {
    kind: precipitationMm >= 0.2 ? 'rain' : 'partly_cloudy',
    isRaining: precipitationMm >= 0.2,
    description: {
      ar: precipitationMm >= 0.2 ? 'أمطار متفرقة' : 'أجواء معتدلة',
      fr: precipitationMm >= 0.2 ? 'Averses éparses' : 'Temps doux',
      en: precipitationMm >= 0.2 ? 'Scattered rain' : 'Mild weather',
    },
  };
}

export async function fetchLiveWeather(lat: number, lng: number): Promise<LiveWeatherData | null> {
  const cacheKey = `maalem_weather_cache_v3_${lat.toFixed(2)}_${lng.toFixed(2)}`;
  try {
    const forecastUrl =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m,cloud_cover,dew_point_2m,uv_index,surface_pressure` +
      `&hourly=temperature_2m,precipitation_probability,precipitation,weather_code,wind_speed_10m,uv_index,is_day` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,uv_index_max` +
      `&timezone=auto&forecast_days=7`;

    const aqiUrl =
      `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lng}` +
      `&current=european_aqi&hourly=european_aqi&timezone=auto&forecast_days=2`;

    const [res, aqiRes] = await Promise.all([
      fetch(forecastUrl),
      fetch(aqiUrl).catch(() => null),
    ]);
    if (!res.ok) throw new Error('Weather API failed');
    const json = await res.json();
    const cur = json?.current;
    if (!cur) throw new Error('Invalid weather response');

    let aqiJson: { current?: { european_aqi?: number }; hourly?: { time?: string[]; european_aqi?: number[] } } | null = null;
    if (aqiRes && aqiRes.ok) {
      try {
        aqiJson = await aqiRes.json();
      } catch {
        aqiJson = null;
      }
    }

    const code = Number(cur.weather_code ?? 0);
    const precip = Number(cur.precipitation ?? 0);
    const mapped = mapWmoCodeToWeather(code, precip);

    const hourlyForecast: HourlyWeatherPoint[] = [];
    if (Array.isArray(json?.hourly?.time)) {
      const nowMs = Date.now();
      const times: string[] = json.hourly.time;
      const temps: number[] = json.hourly.temperature_2m || [];
      const probs: number[] = json.hourly.precipitation_probability || [];
      const precips: number[] = json.hourly.precipitation || [];
      const codes: number[] = json.hourly.weather_code || [];
      const winds: number[] = json.hourly.wind_speed_10m || [];
      const uvs: number[] = json.hourly.uv_index || [];
      const isDays: number[] = json.hourly.is_day || [];
      for (let i = 0; i < times.length && hourlyForecast.length < 24; i++) {
        const ms = new Date(times[i]).getTime();
        if (Number.isFinite(ms) && ms >= nowMs - 45 * 60 * 1000) {
          hourlyForecast.push({
            timeIso: times[i],
            tempC: Math.round(Number(temps[i] ?? cur.temperature_2m ?? 20)),
            precipProbPct: Math.round(Number(probs[i] ?? 0)),
            precipMm: Number(Number(precips[i] ?? 0).toFixed(1)),
            weatherCode: Number(codes[i] ?? code),
            windKmh: Math.round(Number(winds[i] ?? cur.wind_speed_10m ?? 10)),
            uvIndex: Number(Number(uvs[i] ?? 0).toFixed(1)),
            isDay: Number(isDays[i] ?? 1) === 1,
          });
        }
      }
    }

    const hourlyAqi: HourlyAqiPoint[] = [];
    if (Array.isArray(aqiJson?.hourly?.time) && Array.isArray(aqiJson?.hourly?.european_aqi)) {
      const nowMs = Date.now();
      const times = aqiJson.hourly.time;
      const vals = aqiJson.hourly.european_aqi;
      for (let i = 0; i < times.length && hourlyAqi.length < 24; i++) {
        const ms = new Date(times[i]).getTime();
        if (Number.isFinite(ms) && ms >= nowMs - 60 * 60 * 1000) {
          hourlyAqi.push({
            timeIso: times[i],
            aqi: Math.max(5, Math.round(Number(vals[i] ?? 32))),
          });
        }
      }
    }

    const dailyForecast: DailyWeatherPoint[] = [];
    if (Array.isArray(json?.daily?.time)) {
      const days: string[] = json.daily.time;
      const maxs: number[] = json.daily.temperature_2m_max || [];
      const mins: number[] = json.daily.temperature_2m_min || [];
      const probs: number[] = json.daily.precipitation_probability_max || [];
      const dCodes: number[] = json.daily.weather_code || [];
      for (let i = 0; i < Math.min(7, days.length); i++) {
        dailyForecast.push({
          dateIso: days[i],
          minC: Math.round(Number(mins[i] ?? 15)),
          maxC: Math.round(Number(maxs[i] ?? 24)),
          precipProbPct: Math.round(Number(probs[i] ?? 0)),
          weatherCode: Number(dCodes[i] ?? code),
        });
      }
    }

    const tempVal = Number(cur.temperature_2m ?? 20);
    const humVal = Number(cur.relative_humidity_2m ?? 50);
    const fallbackDew = Math.round(tempVal - (100 - humVal) / 5);

    const weather: LiveWeatherData = {
      temperatureC: Math.round(tempVal),
      apparentTempC: Math.round(Number(cur.apparent_temperature ?? tempVal)),
      humidityPct: Math.round(humVal),
      windKmh: Math.round(Number(cur.wind_speed_10m ?? 10)),
      windDirectionDeg:
        cur.wind_direction_10m !== undefined ? Math.round(Number(cur.wind_direction_10m)) : 45,
      cloudCoverPct:
        cur.cloud_cover !== undefined ? Math.round(Number(cur.cloud_cover)) : 0,
      dewPointC:
        cur.dew_point_2m !== undefined ? Math.round(Number(cur.dew_point_2m)) : fallbackDew,
      uvIndexCurrent:
        cur.uv_index !== undefined ? Math.round(Number(cur.uv_index)) : 0,
      precipitationMm: Number(precip.toFixed(1)),
      pressureHpa:
        cur.surface_pressure !== undefined ? Math.round(Number(cur.surface_pressure)) : 1016,
      maxTempC:
        json?.daily?.temperature_2m_max?.[0] !== undefined
          ? Math.round(Number(json.daily.temperature_2m_max[0]))
          : undefined,
      minTempC:
        json?.daily?.temperature_2m_min?.[0] !== undefined
          ? Math.round(Number(json.daily.temperature_2m_min[0]))
          : undefined,
      rainProbabilityPct:
        json?.daily?.precipitation_probability_max?.[0] !== undefined
          ? Math.round(Number(json.daily.precipitation_probability_max[0]))
          : undefined,
      sunriseIso: json?.daily?.sunrise?.[0] || undefined,
      sunsetIso: json?.daily?.sunset?.[0] || undefined,
      uvIndexMax:
        json?.daily?.uv_index_max?.[0] !== undefined
          ? Number(Number(json.daily.uv_index_max[0]).toFixed(1))
          : undefined,
      aqi:
        aqiJson?.current?.european_aqi !== undefined
          ? Math.round(Number(aqiJson.current.european_aqi))
          : hourlyAqi[0]?.aqi ?? 35,
      hourlyAqi,
      hourlyForecast,
      dailyForecast,
      weatherCode: code,
      isDay: Number(cur.is_day ?? 1) === 1,
      conditionKind: mapped.kind,
      isRaining: mapped.isRaining,
      description: mapped.description,
      updatedAtIso: new Date().toISOString(),
      lat,
      lng,
    };

    try {
      localStorage.setItem(cacheKey, JSON.stringify(weather));
    } catch {
      // ignore storage quota
    }
    return weather;
  } catch {
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) return JSON.parse(cached) as LiveWeatherData;
    } catch {
      // ignore parse errors
    }
    return null;
  }
}

export function computeSunMoonSummary(
  sunriseIso?: string,
  sunsetIso?: string,
  nowDate: Date = new Date()
) {
  const parseHHMM = (iso: string | undefined, fbH: number, fbM: number) => {
    if (!iso) return fbH * 60 + fbM;
    const m = iso.match(/T(\d{2}):(\d{2})/);
    if (m) return Number(m[1]) * 60 + Number(m[2]);
    const d = new Date(iso);
    if (!Number.isNaN(d.getTime())) return d.getHours() * 60 + d.getMinutes();
    return fbH * 60 + fbM;
  };
  const fmt = (mins: number) => {
    const norm = ((Math.round(mins) % 1440) + 1440) % 1440;
    return `${String(Math.floor(norm / 60)).padStart(2, '0')}:${String(norm % 60).padStart(2, '0')}`;
  };
  const riseM = parseHHMM(sunriseIso, 7, 15);
  const setM = parseHHMM(sunsetIso, 17, 45);
  const daylightM = Math.max(60, setM - riseM);
  const nowM = nowDate.getHours() * 60 + nowDate.getMinutes();
  const sunProgress = Math.max(0, Math.min(1, (nowM - riseM) / daylightM));

  // Synodic lunar cycle calculation (~29.53058867 days from known New Moon 2000-01-06 18:14 UTC)
  const knownNewMoonMs = Date.UTC(2000, 0, 6, 18, 14, 0);
  const synodicDays = 29.53058867;
  const elapsedDays = (nowDate.getTime() - knownNewMoonMs) / (1000 * 60 * 60 * 24);
  const phaseFrac = ((elapsedDays % synodicDays) + synodicDays) % synodicDays / synodicDays; // 0 = new moon, 0.5 = full
  const illuminationPct = Number(((1 - Math.cos(phaseFrac * 2 * Math.PI)) * 50).toFixed(1));
  const daysUntilNewMoon = Math.max(1, Math.round((1 - phaseFrac) * synodicDays));
  const nextNewMoonDate = new Date(nowDate.getTime() + daysUntilNewMoon * 86400000);
  // Rough moonrise offset ~50 mins per lunar day after sunrise
  const moonriseM = riseM + Math.round(phaseFrac * 1440);

  return {
    sunriseLabel: fmt(riseM),
    sunsetLabel: fmt(setM),
    morningGoldenStart: fmt(riseM - 15),
    morningGoldenEnd: fmt(riseM + 42),
    eveningGoldenStart: fmt(setM - 42),
    eveningGoldenEnd: fmt(setM + 18),
    daylightHours: Math.floor(daylightM / 60),
    daylightMins: daylightM % 60,
    sunProgress,
    illuminationPct,
    phaseFrac,
    moonriseLabel: fmt(moonriseM),
    nextNewMoonDate,
  };
}

export function computeFridayResponseWindow(
  maghribHHMM?: string,
  nowDate: Date = new Date()
): FridayResponseWindow {
  const cleanMaghrib = (maghribHHMM || '17:50').split(' ')[0];
  const [mhStr, mmStr] = cleanMaghrib.split(':');
  const endTotalMins = (Number(mhStr) || 17) * 60 + (Number(mmStr) || 50);
  const startTotalMins = ((endTotalMins - 60) % 1440 + 1440) % 1440;

  const startHHMM = `${String(Math.floor(startTotalMins / 60)).padStart(2, '0')}:${String(
    startTotalMins % 60
  ).padStart(2, '0')}`;
  const endHHMM = `${String(Math.floor(endTotalMins / 60) % 24).padStart(2, '0')}:${String(
    endTotalMins % 60
  ).padStart(2, '0')}`;

  const isFridayToday = nowDate.getDay() === 5;
  const curMins = nowDate.getHours() * 60 + nowDate.getMinutes();
  const isNowActive = isFridayToday && curMins >= startTotalMins && curMins < endTotalMins;
  const minutesUntilStart =
    isFridayToday && curMins < startTotalMins ? startTotalMins - curMins : 0;
  const minutesRemaining = isNowActive ? endTotalMins - curMins : 0;

  return {
    startHHMM,
    endHHMM,
    isFridayToday,
    isNowActive,
    minutesUntilStart,
    minutesRemaining,
  };
}
