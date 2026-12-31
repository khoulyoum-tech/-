import { PRAYER_CITY_PRESETS } from '../data/prayerCities';
import { Language } from '../types';

export interface InternetLocationResult {
  lat: number;
  lng: number;
  city: string;
  municipality?: string;
  region: string;
  country: string;
  matchedCityId?: string;
  label: string;
  provider: string;
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function findNearestPresetCity(
  lat: number,
  lng: number
): { cityId: string; distanceKm: number } | null {
  let bestId: string | null = null;
  let bestDist = Infinity;
  for (const preset of PRAYER_CITY_PRESETS) {
    const d = haversineKm(lat, lng, preset.lat, preset.lng);
    if (d < bestDist) {
      bestDist = d;
      bestId = preset.id;
    }
  }
  if (!bestId || bestDist > 120) return null;
  return { cityId: bestId, distanceKm: Math.round(bestDist) };
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 5500): Promise<unknown> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    window.clearTimeout(timer);
  }
}

export function isAlgeriaLocation(country?: string, countryCode?: string): boolean {
  const code = (countryCode || '').trim().toLowerCase();
  if (code === 'dz' || code === 'dza') return true;
  return /الجزائر|algeria|algérie|algerie/i.test((country || '').trim());
}

export function formatSmartLocationLabel(params: {
  municipality?: string;
  wilaya?: string;
  city?: string;
  country?: string;
  countryCode?: string;
}): string {
  const isDz = isAlgeriaLocation(params.country, params.countryCode);
  const parts = [
    params.municipality?.trim() || '',
    params.city?.trim() || '',
    params.wilaya?.trim() || '',
    !isDz ? params.country?.trim() || '' : '',
  ].filter(Boolean);
  const deduped: string[] = [];
  for (const p of parts) {
    const norm = p.replace(/^ولاية\s+/i, '').trim().toLowerCase();
    if (!deduped.some((existing) => existing.replace(/^ولاية\s+/i, '').trim().toLowerCase() === norm)) {
      deduped.push(p);
    }
  }
  return deduped.slice(0, isDz ? 2 : 3).join('، ');
}

export function resolveCleanPlaceLabel(lat: number, lng: number, language: Language, fallbackName?: string): string {
  let best = PRAYER_CITY_PRESETS[0];
  let bestDist = Infinity;
  for (const preset of PRAYER_CITY_PRESETS) {
    const d = haversineKm(lat, lng, preset.lat, preset.lng);
    if (d < bestDist) {
      bestDist = d;
      best = preset;
    }
  }
  if (bestDist <= 140) {
    return formatSmartLocationLabel({
      city: best.name[language],
      country: best.country[language],
    });
  }
  if (fallbackName && fallbackName.trim()) {
    return fallbackName.trim();
  }
  return formatSmartLocationLabel({
    city: best.name[language],
    country: best.country[language],
  });
}

export interface ReverseGeocodeDetails {
  label: string;
  municipality?: string;
  wilaya?: string;
  country?: string;
}

export async function reverseGeocodeDetails(
  lat: number,
  lng: number,
  language: Language
): Promise<ReverseGeocodeDetails> {
  // 1. Primary: Backend proxy (zoom-aware, cached)
  try {
    const res = await fetch(
      `/api/location/reverse?lat=${encodeURIComponent(lat.toFixed(5))}&lng=${encodeURIComponent(lng.toFixed(5))}&lang=${language}`
    );
    if (res.ok) {
      const json = (await res.json()) as {
        label?: string;
        municipality?: string;
        wilaya?: string;
        country?: string;
      };
      if (json?.label && json.label.trim() && !/\d+\.\d{2,}/.test(json.label)) {
        return {
          label: json.label.trim(),
          municipality: json.municipality?.trim() || undefined,
          wilaya: json.wilaya?.trim() || undefined,
          country: json.country?.trim() || undefined,
        };
      }
    }
  } catch {
    // Fall through to direct HTTPS providers below
  }

  // 2. Direct OpenStreetMap Nominatim (zoom=16 for exact commune/neighborhood like عين البنيان)
  try {
    const nom = (await fetchJsonWithTimeout(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat.toFixed(5)}&lon=${lng.toFixed(5)}&zoom=16&addressdetails=1&accept-language=${encodeURIComponent(language)}`,
      5500
    )) as {
      address?: {
        neighbourhood?: string;
        suburb?: string;
        city_district?: string;
        municipality?: string;
        town?: string;
        village?: string;
        city?: string;
        county?: string;
        state?: string;
        country?: string;
        country_code?: string;
      };
    };
    const a = nom?.address;
    if (a) {
      const municipality = (
        a.municipality ||
        a.town ||
        a.village ||
        a.suburb ||
        a.city_district ||
        a.neighbourhood ||
        a.city ||
        ''
      ).trim();
      const rawWilaya = (a.state || a.county || a.city || '').trim();
      const isDz = isAlgeriaLocation(a.country, a.country_code);
      const label = formatSmartLocationLabel({
        municipality,
        wilaya: rawWilaya,
        country: a.country,
        countryCode: a.country_code,
      });
      if (label && !/\d+\.\d{2,}/.test(label)) {
        return {
          label,
          municipality: municipality || undefined,
          wilaya: rawWilaya || undefined,
          country: isDz ? undefined : a.country || undefined,
        };
      }
    }
  } catch {
    // Fall through to BigDataCloud
  }

  // 3. Direct BigDataCloud reverse-geocode (fast, CORS-friendly, no API key)
  try {
    const bdc = (await fetchJsonWithTimeout(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat.toFixed(5)}&longitude=${lng.toFixed(5)}&localityLanguage=${encodeURIComponent(language)}`,
      5500
    )) as {
      locality?: string;
      city?: string;
      principalSubdivision?: string;
      countryName?: string;
      countryCode?: string;
    };
    const municipality = (bdc?.locality || bdc?.city || '').trim();
    const wilaya = (bdc?.principalSubdivision || bdc?.city || '').trim();
    const isDz = isAlgeriaLocation(bdc?.countryName, bdc?.countryCode);
    const label = formatSmartLocationLabel({
      municipality,
      wilaya,
      country: bdc?.countryName,
      countryCode: bdc?.countryCode,
    });
    if (label && !/\d+\.\d{2,}/.test(label)) {
      return {
        label,
        municipality: municipality || undefined,
        wilaya: wilaya || undefined,
        country: isDz ? undefined : bdc?.countryName || undefined,
      };
    }
  } catch {
    // Fall back to nearest named city preset
  }

  return { label: resolveCleanPlaceLabel(lat, lng, language) };
}

export async function reverseGeocodePlaceName(lat: number, lng: number, language: Language): Promise<string> {
  const details = await reverseGeocodeDetails(lat, lng, language);
  return details.label;
}

export async function detectLocationViaInternet(
  language: Language
): Promise<InternetLocationResult> {
  // Provider 1: ipwho.is (HTTPS, CORS-friendly, no key)
  try {
    const data = (await fetchJsonWithTimeout('https://ipwho.is/')) as {
      success?: boolean;
      latitude?: number;
      longitude?: number;
      city?: string;
      region?: string;
      country?: string;
      country_code?: string;
    };
    if (
      data &&
      data.success !== false &&
      typeof data.latitude === 'number' &&
      typeof data.longitude === 'number'
    ) {
      const lat = Number(data.latitude.toFixed(4));
      const lng = Number(data.longitude.toFixed(4));
      const nearest = findNearestPresetCity(lat, lng);
      const matchedPreset = nearest
        ? PRAYER_CITY_PRESETS.find((c) => c.id === nearest.cityId)
        : undefined;
      const rev = await reverseGeocodeDetails(lat, lng, language).catch(() => null);
      const cityLabel =
        rev?.municipality && rev.label
          ? rev.label
          : matchedPreset
            ? formatSmartLocationLabel({
                municipality: data.city,
                city: matchedPreset.name[language],
                country: matchedPreset.country[language],
                countryCode: data.country_code,
              })
            : formatSmartLocationLabel({
                city: data.city,
                wilaya: data.region,
                country: data.country,
                countryCode: data.country_code,
              }) || resolveCleanPlaceLabel(lat, lng, language);
      return {
        lat,
        lng,
        city: data.city || '',
        municipality: rev?.municipality,
        region: data.region || '',
        country: isAlgeriaLocation(data.country, data.country_code) ? '' : data.country || '',
        matchedCityId: matchedPreset?.id,
        label: cityLabel,
        provider: 'ipwho.is',
      };
    }
  } catch {
    // Try Provider 2
  }

  // Provider 2: ipapi.co
  try {
    const data = (await fetchJsonWithTimeout('https://ipapi.co/json/')) as {
      latitude?: number;
      longitude?: number;
      city?: string;
      region?: string;
      country_name?: string;
      country_code?: string;
    };
    if (
      data &&
      typeof data.latitude === 'number' &&
      typeof data.longitude === 'number'
    ) {
      const lat = Number(data.latitude.toFixed(4));
      const lng = Number(data.longitude.toFixed(4));
      const nearest = findNearestPresetCity(lat, lng);
      const matchedPreset = nearest
        ? PRAYER_CITY_PRESETS.find((c) => c.id === nearest.cityId)
        : undefined;
      const rev = await reverseGeocodeDetails(lat, lng, language).catch(() => null);
      const cityLabel =
        rev?.municipality && rev.label
          ? rev.label
          : matchedPreset
            ? formatSmartLocationLabel({
                municipality: data.city,
                city: matchedPreset.name[language],
                country: matchedPreset.country[language],
                countryCode: data.country_code,
              })
            : formatSmartLocationLabel({
                city: data.city,
                wilaya: data.region,
                country: data.country_name,
                countryCode: data.country_code,
              }) || resolveCleanPlaceLabel(lat, lng, language);
      return {
        lat,
        lng,
        city: data.city || '',
        municipality: rev?.municipality,
        region: data.region || '',
        country: isAlgeriaLocation(data.country_name, data.country_code) ? '' : data.country_name || '',
        matchedCityId: matchedPreset?.id,
        label: cityLabel,
        provider: 'ipapi.co',
      };
    }
  } catch {
    // Try Provider 3
  }

  // Provider 3: get.geojs.io
  const geojs = (await fetchJsonWithTimeout('https://get.geojs.io/v1/ip/geo.json')) as {
    latitude?: string | number;
    longitude?: string | number;
    city?: string;
    region?: string;
    country?: string;
    country_code?: string;
  };
  const latNum = Number(geojs?.latitude);
  const lngNum = Number(geojs?.longitude);
  if (!Number.isFinite(latNum) || !Number.isFinite(lngNum)) {
    throw new Error('Unable to detect IP location');
  }
  const lat = Number(latNum.toFixed(4));
  const lng = Number(lngNum.toFixed(4));
  const nearest = findNearestPresetCity(lat, lng);
  const matchedPreset = nearest
    ? PRAYER_CITY_PRESETS.find((c) => c.id === nearest.cityId)
    : undefined;
  const rev = await reverseGeocodeDetails(lat, lng, language).catch(() => null);
  const cityLabel =
    rev?.municipality && rev.label
      ? rev.label
      : matchedPreset
        ? formatSmartLocationLabel({
            municipality: geojs.city,
            city: matchedPreset.name[language],
            country: matchedPreset.country[language],
            countryCode: geojs.country_code,
          })
        : formatSmartLocationLabel({
            city: geojs.city,
            wilaya: geojs.region,
            country: geojs.country,
            countryCode: geojs.country_code,
          }) || resolveCleanPlaceLabel(lat, lng, language);

  return {
    lat,
    lng,
    city: geojs.city || '',
    municipality: rev?.municipality,
    region: geojs.region || '',
    country: isAlgeriaLocation(geojs.country, geojs.country_code) ? '' : geojs.country || '',
    matchedCityId: matchedPreset?.id,
    label: cityLabel,
    provider: 'geojs.io',
  };
}
