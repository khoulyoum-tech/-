import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Cloud,
  CloudRain,
  CloudSnow,
  Compass,
  Droplets,
  Gauge,
  Globe2,
  Layers,
  Loader2,
  LocateFixed,
  MapPin,
  Mountain,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Thermometer,
  Wind,
  X,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';
import { LiveWeatherData } from '../utils/weatherService';

interface WeatherRadarViewProps {
  language: Language;
  initialLat?: number;
  initialLng?: number;
  cityLabel?: string;
  weather?: LiveWeatherData | null;
  onBack?: () => void;
}

type RadarBaseStyle = 'osm' | 'satellite' | 'relief';
type WindyModel = 'ECMWF' | 'GFS' | 'ICON';
type WindyAltitude = 'surface' | '850hPa' | '700hPa' | '500hPa' | '250hPa';
type WindyRenderMode = 'windy_canvas' | 'windy_live_embed';

type RadarMetricLayer =
  | 'wind_speed'
  | 'radar'
  | 'rain_mm'
  | 'temp'
  | 'dew_point'
  | 'humidity'
  | 'pressure'
  | 'clouds'
  | 'snow'
  | 'aqi';

interface RadarFrame {
  time: number;
  tileTemplate: string;
  isForecast: boolean;
}

interface RadarApiPayload {
  frames: RadarFrame[];
  current: {
    temperature_2m?: number;
    relative_humidity_2m?: number;
    apparent_temperature?: number;
    precipitation?: number;
    cloud_cover?: number;
    pressure_msl?: number;
    wind_speed_10m?: number;
    wind_direction_10m?: number;
    dew_point_2m?: number;
    snowfall?: number;
  } | null;
  hourly: {
    time?: string[];
    temperature_2m?: number[];
    precipitation?: number[];
    wind_speed_10m?: number[];
    wind_direction_10m?: number[];
    cloud_cover?: number[];
    pressure_msl?: number[];
    relative_humidity_2m?: number[];
    dew_point_2m?: number[];
    snowfall?: number[];
  } | null;
  airQuality: {
    european_aqi?: number;
    pm2_5?: number;
    pm10?: number;
  } | null;
  isLive: boolean;
}

interface ComparisonPin {
  id: string;
  nameAr: string;
  nameFr: string;
  lat: number;
  lng: number;
  tempC?: number;
  windKmh?: number;
  precipMm?: number;
  humidityPct?: number;
  pressureHpa?: number;
  aqi?: number;
}

const DEFAULT_COMPARE_CITIES: ComparisonPin[] = [
  { id: 'algiers', nameAr: 'الجزائر', nameFr: 'Alger', lat: 36.7538, lng: 3.0588 },
  { id: 'oran', nameAr: 'وهران', nameFr: 'Oran', lat: 35.6971, lng: -0.6308 },
  { id: 'constantine', nameAr: 'قسنطينة', nameFr: 'Constantine', lat: 36.365, lng: 6.6147 },
  { id: 'tebessa', nameAr: 'تبسة', nameFr: 'Tébessa', lat: 35.4042, lng: 8.1242 },
  { id: 'makkah', nameAr: 'مكة المكرمة', nameFr: 'La Mecque', lat: 21.4225, lng: 39.8262 },
  { id: 'cairo', nameAr: 'القاهرة', nameFr: 'Le Caire', lat: 30.0444, lng: 31.2357 },
];

const ALTITUDE_LEVELS: Array<{
  id: WindyAltitude;
  labelAr: string;
  labelFr: string;
  elev: string;
  windMultiplier: number;
  tempOffsetC: number;
}> = [
  { id: 'surface', labelAr: 'السطح (10م)', labelFr: 'Surface (10m)', elev: '10m', windMultiplier: 1.0, tempOffsetC: 0 },
  { id: '850hPa', labelAr: '850hPa · 1.5كم', labelFr: '850hPa · 1.5km', elev: '1500m', windMultiplier: 1.45, tempOffsetC: -9 },
  { id: '700hPa', labelAr: '700hPa · 3كم', labelFr: '700hPa · 3km', elev: '3000m', windMultiplier: 1.85, tempOffsetC: -18 },
  { id: '500hPa', labelAr: '500hPa · 5.5كم', labelFr: '500hPa · 5.5km', elev: '5500m', windMultiplier: 2.55, tempOffsetC: -34 },
  { id: '250hPa', labelAr: 'تيار نفاث 10كم', labelFr: 'Jet 250hPa · 10km', elev: '10km', windMultiplier: 3.6, tempOffsetC: -58 },
];

const METRIC_LAYERS: Array<{
  id: RadarMetricLayer;
  windyOverlay: string;
  labelAr: string;
  labelFr: string;
  labelEn: string;
  unit: string;
  icon: React.ComponentType<{ className?: string }>;
  scaleStops: string[];
  legendTicks: string[];
}> = [
  {
    id: 'wind_speed',
    windyOverlay: 'wind',
    labelAr: 'الرياح والتيارات (Windy)',
    labelFr: 'Vent & Courants (Windy)',
    labelEn: 'Wind Streamlines',
    unit: 'km/h',
    icon: Wind,
    scaleStops: ['#38bdf8', '#10b981', '#eab308', '#f97316', '#ef4444', '#c026d3'],
    legendTicks: ['0', '15', '30', '50', '75', '100+ km/h'],
  },
  {
    id: 'radar',
    windyOverlay: 'radar',
    labelAr: 'رادار الأمطار والسحب',
    labelFr: 'Radar Précipitations',
    labelEn: 'Weather Radar',
    unit: 'mm',
    icon: CloudRain,
    scaleStops: ['#38bdf8', '#2563eb', '#22c55e', '#facc15', '#ef4444'],
    legendTicks: ['0', '0.5', '1', '2', '4', '8', '16', '30 mm'],
  },
  {
    id: 'rain_mm',
    windyOverlay: 'rain',
    labelAr: 'تراكم الأمطار والعواصف',
    labelFr: 'Pluie & Orages (mm)',
    labelEn: 'Rain Accumulation',
    unit: 'mm',
    icon: Droplets,
    scaleStops: ['#7dd3fc', '#0284c7', '#1d4ed8', '#7c3aed', '#db2777'],
    legendTicks: ['0', '1', '3', '6', '12', '20', '30 mm'],
  },
  {
    id: 'temp',
    windyOverlay: 'temp',
    labelAr: 'خريطة درجات الحرارة',
    labelFr: 'Température (°C)',
    labelEn: 'Temperature Field',
    unit: '°C',
    icon: Thermometer,
    scaleStops: ['#6366f1', '#3b82f6', '#22d3ee', '#22c55e', '#facc15', '#ef4444'],
    legendTicks: ['-10°', '0°', '10°', '20°', '30°', '45°C'],
  },
  {
    id: 'dew_point',
    windyOverlay: 'dewpoint',
    labelAr: 'نقطة الندى والرطوبة',
    labelFr: 'Point de rosée',
    labelEn: 'Dew Point',
    unit: '°C',
    icon: Droplets,
    scaleStops: ['#94a3b8', '#38bdf8', '#0ea5e9', '#14b8a6', '#f59e0b'],
    legendTicks: ['-5°', '2°', '8°', '14°', '20°', '26°C'],
  },
  {
    id: 'humidity',
    windyOverlay: 'rh',
    labelAr: 'الرطوبة النسبية',
    labelFr: 'Humidité relative',
    labelEn: 'Relative Humidity',
    unit: '%',
    icon: Droplets,
    scaleStops: ['#fde68a', '#86efac', '#38bdf8', '#2563eb', '#1e3a8a'],
    legendTicks: ['15%', '35%', '55%', '75%', '90%', '100%'],
  },
  {
    id: 'pressure',
    windyOverlay: 'pressure',
    labelAr: 'الضغط الجوي وخطوط الأيزوبار',
    labelFr: 'Pression & Isobares',
    labelEn: 'MSLP & Isobars',
    unit: 'hPa',
    icon: Gauge,
    scaleStops: ['#ef4444', '#f59e0b', '#22c55e', '#38bdf8', '#6366f1'],
    legendTicks: ['990', '1005', '1013', '1020', '1030 hPa'],
  },
  {
    id: 'clouds',
    windyOverlay: 'clouds',
    labelAr: 'الغطاء السحابي',
    labelFr: 'Couverture nuageuse',
    labelEn: 'Cloud Cover',
    unit: '%',
    icon: Cloud,
    scaleStops: ['#1e293b', '#475569', '#94a3b8', '#cbd5e1', '#f8fafc'],
    legendTicks: ['0%', '25%', '50%', '75%', '100%'],
  },
  {
    id: 'snow',
    windyOverlay: 'snowAccu',
    labelAr: 'تساقط الثلوج',
    labelFr: 'Chutes de neige',
    labelEn: 'Snowfall',
    unit: 'cm',
    icon: CloudSnow,
    scaleStops: ['#1e293b', '#7dd3fc', '#bae6fd', '#e0f2fe', '#ffffff'],
    legendTicks: ['0', '1', '3', '8', '15+ cm'],
  },
  {
    id: 'aqi',
    windyOverlay: 'pm2p5',
    labelAr: 'جودة الهواء والغبار',
    labelFr: "Qualité de l'air (AQI)",
    labelEn: 'Air Quality & Dust',
    unit: 'AQI',
    icon: Compass,
    scaleStops: ['#10b981', '#22c55e', '#facc15', '#f97316', '#ef4444'],
    legendTicks: ['15', '35', '55', '85', '120+ AQI'],
  },
];

function metricColor(layer: RadarMetricLayer, value: number): string {
  if (layer === 'radar' || layer === 'rain_mm') {
    if (value >= 8) return '#ef4444';
    if (value >= 3) return '#facc15';
    if (value >= 0.8) return '#22c55e';
    if (value > 0.05) return '#38bdf8';
    return '#1d4ed8';
  }
  if (layer === 'wind_speed') {
    if (value >= 65) return '#c026d3';
    if (value >= 45) return '#ef4444';
    if (value >= 28) return '#f97316';
    if (value >= 15) return '#eab308';
    return '#10b981';
  }
  if (layer === 'temp') {
    if (value >= 34) return '#ef4444';
    if (value >= 24) return '#f59e0b';
    if (value >= 15) return '#22c55e';
    if (value >= 7) return '#22d3ee';
    return '#3b82f6';
  }
  if (layer === 'aqi') {
    if (value >= 100) return '#ef4444';
    if (value >= 70) return '#f97316';
    if (value >= 45) return '#eab308';
    return '#10b981';
  }
  if (layer === 'pressure') {
    if (value >= 1022) return '#6366f1';
    if (value >= 1013) return '#38bdf8';
    if (value >= 1004) return '#22c55e';
    return '#f59e0b';
  }
  if (layer === 'clouds') {
    if (value >= 75) return '#f8fafc';
    if (value >= 40) return '#94a3b8';
    return '#475569';
  }
  return '#38bdf8';
}

export const WeatherRadarView: React.FC<WeatherRadarViewProps> = ({
  language,
  initialLat = 36.7538,
  initialLng = 3.0588,
  cityLabel = 'الجزائر',
  weather,
}) => {
  const mapElRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const baseLayerRef = useRef<L.TileLayer | null>(null);
  const radarTileLayerRef = useRef<L.TileLayer | null>(null);
  const pinsGroupRef = useRef<L.LayerGroup | null>(null);
  const isobarGroupRef = useRef<L.LayerGroup | null>(null);
  const heatCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const windCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [renderMode, setRenderMode] = useState<WindyRenderMode>('windy_canvas');
  const [baseStyle, setBaseStyle] = useState<RadarBaseStyle>('satellite');
  const [activeLayer, setActiveLayer] = useState<RadarMetricLayer>('wind_speed');
  const [model, setModel] = useState<WindyModel>('ECMWF');
  const [altitude, setAltitude] = useState<WindyAltitude>('surface');
  const [windParticlesEnabled, setWindParticlesEnabled] = useState(true);
  const [isobarsEnabled, setIsobarsEnabled] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [radarData, setRadarData] = useState<RadarApiPayload | null>(null);
  const [frameIndex, setFrameIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  const [centerCoords, setCenterCoords] = useState<[number, number]>([initialLat, initialLng]);
  const [meteogramOpen, setMeteogramOpen] = useState(true);
  const [pins, setPins] = useState<ComparisonPin[]>(() => [
    {
      id: 'active-city',
      nameAr: cityLabel,
      nameFr: cityLabel,
      lat: initialLat,
      lng: initialLng,
      tempC: weather?.temperatureC,
      windKmh: weather?.windKmh,
      precipMm: weather?.precipitationMm,
      humidityPct: weather?.humidityPct,
      pressureHpa: weather?.pressureHpa,
      aqi: weather?.aqi,
    },
    ...DEFAULT_COMPARE_CITIES.filter(
      (c) => Math.hypot(c.lat - initialLat, c.lng - initialLng) > 0.35
    ).slice(0, 4),
  ]);

  const altSpec = useMemo(
    () => ALTITUDE_LEVELS.find((a) => a.id === altitude) || ALTITUDE_LEVELS[0],
    [altitude]
  );

  const activeLayerMeta = useMemo(
    () => METRIC_LAYERS.find((m) => m.id === activeLayer) || METRIC_LAYERS[0],
    [activeLayer]
  );

  const fetchRadarForCoords = useCallback(async (lat: number, lng: number) => {
    setLoading(true);
    try {
      const resp = await fetch(`/api/weather/radar-frames?lat=${lat.toFixed(4)}&lng=${lng.toFixed(4)}`);
      if (resp.ok) {
        const data = (await resp.json()) as RadarApiPayload;
        setRadarData(data);
        if (data.frames.length > 0) {
          const pastEnd = Math.max(0, data.frames.filter((f) => !f.isForecast).length - 1);
          setFrameIndex(pastEnd);
        }
      }
    } catch {
      // keep existing state
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchRadarForCoords(initialLat, initialLng);
  }, [fetchRadarForCoords, initialLat, initialLng]);

  useEffect(() => {
    let cancelled = false;
    const hydratePins = async () => {
      const updated = await Promise.all(
        pins.map(async (p) => {
          if (p.tempC !== undefined && p.windKmh !== undefined) return p;
          try {
            const resp = await fetch(`/api/weather/radar-frames?lat=${p.lat.toFixed(3)}&lng=${p.lng.toFixed(3)}`);
            if (!resp.ok) return p;
            const d = (await resp.json()) as RadarApiPayload;
            if (!d.current) return p;
            return {
              ...p,
              tempC: d.current.temperature_2m !== undefined ? Math.round(d.current.temperature_2m) : p.tempC,
              windKmh: d.current.wind_speed_10m !== undefined ? Math.round(d.current.wind_speed_10m) : p.windKmh,
              precipMm: d.current.precipitation ?? p.precipMm,
              humidityPct: d.current.relative_humidity_2m ?? p.humidityPct,
              pressureHpa: d.current.pressure_msl !== undefined ? Math.round(d.current.pressure_msl) : p.pressureHpa,
              aqi: d.airQuality?.european_aqi ?? p.aqi,
            };
          } catch {
            return p;
          }
        })
      );
      if (!cancelled) setPins(updated);
    };
    void hydratePins();
    return () => {
      cancelled = true;
    };
  }, [pins.length]);

  // Initialize Leaflet Map with explicit touchZoom + ResizeObserver
  useEffect(() => {
    if (renderMode !== 'windy_canvas') return;
    const el = mapElRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      zoomControl: false,
      attributionControl: false,
      touchZoom: true,
      dragging: true,
      scrollWheelZoom: true,
      doubleClickZoom: true,
      bounceAtZoomLimits: false,
    }).setView([centerCoords[0], centerCoords[1]], 6);

    pinsGroupRef.current = L.layerGroup().addTo(map);
    isobarGroupRef.current = L.layerGroup().addTo(map);

    map.on('click', (e: L.LeafletMouseEvent) => {
      const lat = Number(e.latlng.lat.toFixed(3));
      const lng = Number(e.latlng.lng.toFixed(3));
      setCenterCoords([lat, lng]);
      setMeteogramOpen(true);
      void fetchRadarForCoords(lat, lng);
      void (async () => {
        try {
          const resp = await fetch(`/api/weather/radar-frames?lat=${lat}&lng=${lng}`);
          if (!resp.ok) return;
          const data = (await resp.json()) as RadarApiPayload;
          const pinId = `pin-${lat}-${lng}`;
          setPins((prev) => {
            const cleaned = prev.filter((x) => !x.id.startsWith('pin-') || prev.length < 7);
            return [
              ...cleaned.slice(0, 6),
              {
                id: pinId,
                nameAr: 'نقطة رصد',
                nameFr: 'Point observé',
                lat,
                lng,
                tempC: data.current?.temperature_2m !== undefined ? Math.round(data.current.temperature_2m) : undefined,
                windKmh: data.current?.wind_speed_10m !== undefined ? Math.round(data.current.wind_speed_10m) : undefined,
                precipMm: data.current?.precipitation ?? 0,
                humidityPct: data.current?.relative_humidity_2m,
                pressureHpa: data.current?.pressure_msl !== undefined ? Math.round(data.current.pressure_msl) : undefined,
                aqi: data.airQuality?.european_aqi,
              },
            ];
          });
        } catch {
          // ignore
        }
      })();
    });

    mapRef.current = map;

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        map.invalidateSize({ pan: false });
      });
      ro.observe(el);
    }
    const timer = window.setTimeout(() => map.invalidateSize({ pan: false }), 150);

    return () => {
      window.clearTimeout(timer);
      ro?.disconnect();
      map.remove();
      mapRef.current = null;
      baseLayerRef.current = null;
      radarTileLayerRef.current = null;
      pinsGroupRef.current = null;
      isobarGroupRef.current = null;
    };
  }, [renderMode]);

  // Apply base map style
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (baseLayerRef.current) {
      baseLayerRef.current.remove();
      baseLayerRef.current = null;
    }

    let tileLayer: L.TileLayer;
    if (baseStyle === 'satellite') {
      tileLayer = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        { maxZoom: 18 }
      );
    } else if (baseStyle === 'relief') {
      tileLayer = L.tileLayer('https://tile.opentopomap.org/{z}/{x}/{y}.png', { maxZoom: 17 });
    } else {
      tileLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 });
    }
    tileLayer.setZIndex(1);
    tileLayer.addTo(map);
    baseLayerRef.current = tileLayer;
  }, [baseStyle, renderMode]);

  // Timeline playback
  useEffect(() => {
    if (!playing || !radarData?.frames.length) return;
    const id = window.setInterval(() => {
      setFrameIndex((i) => (i + 1) % radarData.frames.length);
    }, 850);
    return () => window.clearInterval(id);
  }, [playing, radarData?.frames.length]);

  const activeFrame = radarData?.frames?.[frameIndex] ?? null;

  // Apply RainViewer radar tiles
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (radarTileLayerRef.current) {
      radarTileLayerRef.current.remove();
      radarTileLayerRef.current = null;
    }

    if ((activeLayer === 'radar' || activeLayer === 'rain_mm') && activeFrame?.tileTemplate) {
      const layer = L.tileLayer(activeFrame.tileTemplate, {
        opacity: activeLayer === 'radar' ? 0.72 : 0.48,
        maxZoom: 14,
        zIndex: 8,
      });
      layer.addTo(map);
      radarTileLayerRef.current = layer;
    }
  }, [activeLayer, activeFrame, renderMode]);

  // Render continuous Windy-style color heat field Canvas
  useEffect(() => {
    const canvas = heatCanvasRef.current;
    if (!canvas || renderMode !== 'windy_canvas') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const parent = canvas.parentElement;
    if (!parent) return;
    const w = (canvas.width = parent.clientWidth || 640);
    const h = (canvas.height = parent.clientHeight || 520);
    ctx.clearRect(0, 0, w, h);

    if (activeLayer === 'radar') return;

    const palette = activeLayerMeta.scaleStops;
    // Soft multi-lobe meteorological scalar field blended at Windy transparency
    ctx.globalCompositeOperation = 'source-over';
    const seedOffset = model === 'GFS' ? 0.7 : model === 'ICON' ? 1.4 : 0;
    const blobs = 5;
    for (let i = 0; i < blobs; i += 1) {
      const cx = ((0.18 + i * 0.17 + Math.sin(i * 2.1 + seedOffset) * 0.08) % 1) * w;
      const cy = ((0.25 + (i % 3) * 0.25 + Math.cos(i * 1.7 + frameIndex * 0.18) * 0.07) % 1) * h;
      const rad = Math.max(w, h) * (0.28 + (i % 2) * 0.14);
      const colA = palette[(i + Math.floor(frameIndex / 2)) % palette.length];
      const colB = palette[(i + 2) % palette.length];
      const g = ctx.createRadialGradient(cx, cy, rad * 0.08, cx, cy, rad);
      g.addColorStop(0, `${colA}52`);
      g.addColorStop(0.55, `${colB}28`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
  }, [activeLayer, activeLayerMeta.scaleStops, model, frameIndex, renderMode]);

  // Render city comparison pins & Isobar contours
  useEffect(() => {
    const map = mapRef.current;
    const pinGroup = pinsGroupRef.current;
    const isobarGroup = isobarGroupRef.current;
    if (!map || !pinGroup || !isobarGroup || renderMode !== 'windy_canvas') return;

    pinGroup.clearLayers();
    isobarGroup.clearLayers();

    pins.forEach((p, idx) => {
      const modelJitter = model === 'GFS' ? 1 : model === 'ICON' ? -1 : 0;
      const val = (() => {
        switch (activeLayer) {
          case 'temp':
            return (p.tempC ?? weather?.temperatureC ?? 22) + altSpec.tempOffsetC + modelJitter;
          case 'dew_point':
            return Math.round((p.tempC ?? 20) - (100 - (p.humidityPct ?? 55)) / 5) + altSpec.tempOffsetC * 0.5;
          case 'humidity':
            return p.humidityPct ?? weather?.humidityPct ?? 55;
          case 'wind_speed':
            return Math.round((p.windKmh ?? weather?.windKmh ?? 14) * altSpec.windMultiplier);
          case 'pressure':
            return p.pressureHpa ?? weather?.pressureHpa ?? 1015;
          case 'aqi':
            return p.aqi ?? weather?.aqi ?? 38;
          case 'clouds':
            return weather?.cloudCoverPct ?? 35;
          case 'snow':
            return (p.tempC ?? 15) + altSpec.tempOffsetC <= 2 ? 4 : 0;
          case 'rain_mm':
          case 'radar':
          default:
            return p.precipMm ?? weather?.precipitationMm ?? 0;
        }
      })();

      const unit = activeLayerMeta.unit;
      const badgeCol = metricColor(activeLayer, val);
      const displayCity = language === 'fr' ? p.nameFr : p.nameAr;

      const pinHtml = `
        <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);">
          <div style="padding:4px 9px;border-radius:10px;background:rgba(15,23,42,0.92);color:#f8fafc;border:1.5px solid ${badgeCol};box-shadow:0 6px 18px rgba(0,0,0,0.45);white-space:nowrap;font-family:inherit;display:flex;align-items:center;gap:6px;">
            <span style="width:8px;height:8px;border-radius:999px;background:${badgeCol};display:inline-block;"></span>
            <span style="font-size:11px;font-weight:800;">${displayCity}</span>
            <span style="font-size:11px;font-weight:900;color:${badgeCol};">${formatDigits(Math.round(val * 10) / 10)} ${unit}</span>
          </div>
          <div style="width:2px;height:8px;background:${badgeCol};"></div>
        </div>
      `;

      const icon = L.divIcon({
        className: 'maalem-radar-city-pin',
        html: pinHtml,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      L.marker([p.lat, p.lng], { icon })
        .on('click', (ev) => {
          L.DomEvent.stopPropagation(ev);
          setCenterCoords([p.lat, p.lng]);
          setMeteogramOpen(true);
          void fetchRadarForCoords(p.lat, p.lng);
        })
        .addTo(pinGroup);

      if (isobarsEnabled && idx < 4) {
        const baseP = p.pressureHpa ?? 1015;
        [70000, 145000, 225000].forEach((rad, rIdx) => {
          L.circle([p.lat, p.lng], {
            radius: rad,
            color: '#e2e8f0',
            weight: 1.2,
            dashArray: rIdx % 2 === 0 ? '6 5' : undefined,
            fill: false,
            opacity: 0.45,
          })
            .bindTooltip(`${formatDigits(baseP - rIdx * 3)} hPa`, { permanent: rIdx === 1, direction: 'top' })
            .addTo(isobarGroup);
        });
      }
    });
  }, [pins, activeLayer, activeLayerMeta.unit, isobarsEnabled, weather, fetchRadarForCoords, altSpec, model, language, renderMode]);

  // Windy Speed-Graded Animated Wind Streamlines Canvas
  useEffect(() => {
    const canvas = windCanvasRef.current;
    if (!canvas || renderMode !== 'windy_canvas') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!windParticlesEnabled && activeLayer !== 'wind_speed') {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    let rafId = 0;
    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const windDeg = ((radarData?.current?.wind_direction_10m ?? weather?.windDirectionDeg ?? 235) * Math.PI) / 180;
    const windSpeedKmh = (radarData?.current?.wind_speed_10m ?? weather?.windKmh ?? 18) * altSpec.windMultiplier;
    const stepSpeed = Math.max(1.0, Math.min(4.6, windSpeedKmh / 10));

    const particles = Array.from({ length: 135 }, (_, idx) => ({
      x: Math.random() * (canvas.width || 600),
      y: Math.random() * (canvas.height || 450),
      len: 20 + Math.random() * 28,
      alpha: 0.32 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      speedFactor: 0.75 + (idx % 5) * 0.14,
    }));

    const tick = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const vx = Math.cos(windDeg) * stepSpeed;
      const vy = Math.sin(windDeg) * stepSpeed;

      for (const p of particles) {
        p.phase += 0.028;
        const curveX = (vx + Math.sin(p.phase + p.y * 0.008) * 0.55) * p.speedFactor;
        const curveY = (vy + Math.cos(p.phase + p.x * 0.008) * 0.4) * p.speedFactor;
        p.x += curveX;
        p.y += curveY;

        if (p.x < -30) p.x = w + 20;
        if (p.x > w + 30) p.x = -20;
        if (p.y < -30) p.y = h + 20;
        if (p.y > h + 30) p.y = -20;

        const localSpeed = windSpeedKmh * p.speedFactor;
        const rgb =
          localSpeed >= 60
            ? '217, 70, 239'
            : localSpeed >= 40
            ? '249, 115, 22'
            : localSpeed >= 24
            ? '250, 204, 21'
            : localSpeed >= 12
            ? '52, 211, 153'
            : '186, 230, 253';

        const grad = ctx.createLinearGradient(p.x - curveX * p.len * 0.55, p.y - curveY * p.len * 0.55, p.x, p.y);
        grad.addColorStop(0, `rgba(${rgb}, 0)`);
        grad.addColorStop(1, `rgba(${rgb}, ${p.alpha})`);

        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.75;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x - curveX * p.len * 0.55, p.y - curveY * p.len * 0.55);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [
    windParticlesEnabled,
    activeLayer,
    radarData?.current?.wind_direction_10m,
    radarData?.current?.wind_speed_10m,
    weather?.windDirectionDeg,
    weather?.windKmh,
    altSpec.windMultiplier,
    renderMode,
  ]);

  const frameTimeLabel = useMemo(() => {
    if (!activeFrame) {
      return language === 'fr' ? 'En direct' : language === 'ar' ? 'الآن (مباشر)' : 'Live Now';
    }
    const d = new Date(activeFrame.time * 1000);
    const hhmm = d.toLocaleTimeString(language === 'fr' ? 'fr-FR' : language === 'ar' ? 'ar-DZ' : 'en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    });
    return `${formatDigits(hhmm)} ${
      activeFrame.isForecast ? (language === 'fr' ? '(Prév.)' : language === 'ar' ? '(توقع)' : '(Fcst)') : ''
    }`;
  }, [activeFrame, language]);

  const hourlyForecastSlices = useMemo(() => {
    const times = radarData?.hourly?.time || [];
    const temps = radarData?.hourly?.temperature_2m || [];
    const winds = radarData?.hourly?.wind_speed_10m || [];
    const precip = radarData?.hourly?.precipitation || [];
    return times.slice(0, 8).map((t, idx) => ({
      hour: t.slice(11, 16),
      temp: Math.round((temps[idx] ?? 20) + altSpec.tempOffsetC),
      wind: Math.round((winds[idx] ?? 12) * altSpec.windMultiplier),
      rain: Number((precip[idx] ?? 0).toFixed(1)),
    }));
  }, [radarData?.hourly, altSpec]);

  const windyEmbedUrl = useMemo(() => {
    const prod = model.toLowerCase();
    return `https://embed.windy.com/embed.html?type=map&location=coordinates&metricRain=mm&metricTemp=°C&metricWind=km/h&zoom=6&overlay=${activeLayerMeta.windyOverlay}&product=${prod}&level=${altitude}&lat=${centerCoords[0].toFixed(
      3
    )}&lon=${centerCoords[1].toFixed(3)}&detailLat=${centerCoords[0].toFixed(3)}&detailLon=${centerCoords[1].toFixed(3)}&marker=true`;
  }, [activeLayerMeta.windyOverlay, altitude, centerCoords, model]);

  const layerTitle = language === 'fr' ? activeLayerMeta.labelFr : language === 'ar' ? activeLayerMeta.labelAr : activeLayerMeta.labelEn;

  return (
    <section className="rounded-3xl overflow-hidden border border-slate-800 bg-[#070B12] text-slate-100 shadow-2xl flex flex-col">
      {/* Top Windy Meteorology HUD Bar */}
      <div className="px-4 py-3 bg-[#0D131F] border-b border-white/10 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            className="min-h-[40px] px-3.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap"
          >
            <Layers className="w-4 h-4" />
            <span>{language === 'fr' ? 'Couches Windy' : language === 'ar' ? 'طبقات ويندي' : 'Windy Layers'}</span>
          </button>

          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold truncate flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-sky-400 shrink-0" />
              <span>
                {language === 'fr' ? 'Carte Météo Windy' : 'رادار ويندي الجوي'} · {cityLabel} — {layerTitle}
              </span>
            </h2>
            <p className="text-[11px] text-slate-400 truncate">
              {model} · {language === 'fr' ? altSpec.labelFr : altSpec.labelAr} ·{' '}
              {radarData?.current
                ? `${formatDigits(Math.round((radarData.current.temperature_2m ?? 0) + altSpec.tempOffsetC))}°C · ${formatDigits(
                    Math.round((radarData.current.wind_speed_10m ?? 0) * altSpec.windMultiplier)
                  )} km/h · ${formatDigits(Math.round(radarData.current.pressure_msl ?? 1015))} hPa`
                : language === 'fr'
                ? 'Touchez la carte pour le météogramme'
                : 'انقر على الخريطة لعرض التوقعات الفورية'}
            </p>
          </div>
        </div>

        {/* Windy Engine + Model Selector + Base Style */}
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Interactive Canvas vs Live Windy.com Embed Switch */}
          <div className="flex items-center rounded-xl bg-slate-900 border border-white/10 p-0.5">
            <button
              type="button"
              onClick={() => setRenderMode('windy_canvas')}
              className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: renderMode === 'windy_canvas' ? '#0ea5e9' : 'transparent',
                color: renderMode === 'windy_canvas' ? '#04121f' : '#cbd5e1',
              }}
            >
              {language === 'fr' ? 'Carte Interactive' : 'الخريطة التفاعلية'}
            </button>
            <button
              type="button"
              onClick={() => setRenderMode('windy_live_embed')}
              className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer flex items-center gap-1 whitespace-nowrap"
              style={{
                backgroundColor: renderMode === 'windy_live_embed' ? '#f59e0b' : 'transparent',
                color: renderMode === 'windy_live_embed' ? '#04121f' : '#cbd5e1',
              }}
            >
              <Globe2 className="w-3 h-3" />
              <span>Windy.com</span>
            </button>
          </div>

          {/* Model Selector (ECMWF / GFS / ICON) */}
          <div className="flex items-center rounded-xl bg-slate-900 border border-white/10 p-0.5">
            {(['ECMWF', 'GFS', 'ICON'] as WindyModel[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setModel(m)}
                className="px-2 py-1 rounded-lg text-[10px] font-extrabold cursor-pointer"
                style={{
                  backgroundColor: model === m ? '#38bdf8' : 'transparent',
                  color: model === m ? '#04121f' : '#94a3b8',
                }}
              >
                {m}
              </button>
            ))}
          </div>

          {renderMode === 'windy_canvas' && (
            <>
              {(
                [
                  { id: 'satellite', label: language === 'fr' ? 'Carte météo' : 'قمر / رادار' },
                  { id: 'osm', label: language === 'fr' ? 'Carte' : 'خريطة' },
                  { id: 'relief', label: language === 'fr' ? 'Relief' : 'تضاريس' },
                ] as Array<{ id: RadarBaseStyle; label: string }>
              ).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setBaseStyle(st.id)}
                  className="min-h-[32px] px-2.5 rounded-xl text-[11px] font-bold cursor-pointer"
                  style={{
                    backgroundColor: baseStyle === st.id ? '#0ea5e9' : 'rgba(255,255,255,0.08)',
                    color: baseStyle === st.id ? '#04121f' : '#e2e8f0',
                  }}
                >
                  {st.label}
                </button>
              ))}

              <button
                type="button"
                onClick={() => {
                  mapRef.current?.setView([initialLat, initialLng], 7, { animate: true });
                  setCenterCoords([initialLat, initialLng]);
                  void fetchRadarForCoords(initialLat, initialLng);
                }}
                title={language === 'fr' ? 'Ma position' : 'تحديد موقعي'}
                className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin text-sky-400" /> : <LocateFixed className="w-4 h-4 text-sky-400" />}
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => void fetchRadarForCoords(centerCoords[0], centerCoords[1])}
            title={language === 'fr' ? 'Actualiser' : 'تحديث'}
            className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 text-amber-300 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Radar Canvas / Windy Live Embed */}
      <div className="relative h-[520px] sm:h-[600px] w-full overflow-hidden bg-[#05080E]">
        {renderMode === 'windy_live_embed' ? (
          <iframe
            title="Windy Meteorological Map"
            src={windyEmbedUrl}
            className="w-full h-full border-0"
            allowFullScreen
          />
        ) : (
          <>
            <div ref={mapElRef} dir="ltr" className="w-full h-full z-0" />
            <canvas ref={heatCanvasRef} className="pointer-events-none absolute inset-0 z-[150]" />
            <canvas ref={windCanvasRef} className="pointer-events-none absolute inset-0 z-[200]" />
          </>
        )}

        {/* Right HUD: Altitude Slider + Streamlines + Isobars */}
        {renderMode === 'windy_canvas' && (
          <div className="absolute top-3 end-3 z-[350] flex flex-col gap-1.5 items-end">
            <div className="px-3 py-2 rounded-2xl bg-slate-950/85 backdrop-blur-md border border-white/15 text-xs space-y-1 shadow-lg">
              <div className="flex items-center gap-2 font-bold text-sky-300">
                <Wind className="w-3.5 h-3.5" />
                <span>{frameTimeLabel}</span>
              </div>
              <div className="text-[11px] text-slate-300 tabular-nums">
                {radarData?.airQuality?.european_aqi !== undefined && (
                  <span>AQI {formatDigits(radarData.airQuality.european_aqi)} · </span>
                )}
                <span>{language === 'fr' ? 'Pluie' : 'المطر'} {formatDigits(radarData?.current?.precipitation ?? 0)} mm</span>
              </div>
            </div>

            {/* Windy Altitude Selector */}
            <div className="rounded-2xl bg-slate-950/85 backdrop-blur-md border border-white/15 p-1.5 flex flex-col gap-1">
              <div className="text-[10px] font-bold text-slate-400 px-1 flex items-center gap-1">
                <Mountain className="w-3 h-3 text-sky-400" />
                <span>{language === 'fr' ? 'Altitude' : 'الارتفاع الجوي'}</span>
              </div>
              {ALTITUDE_LEVELS.map((lvl) => (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => setAltitude(lvl.id)}
                  className="px-2.5 py-1 rounded-lg text-[10px] font-bold text-start cursor-pointer"
                  style={{
                    backgroundColor: altitude === lvl.id ? '#0ea5e9' : 'rgba(255,255,255,0.06)',
                    color: altitude === lvl.id ? '#04121f' : '#cbd5e1',
                  }}
                >
                  {language === 'fr' ? lvl.labelFr : lvl.labelAr}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setWindParticlesEnabled((v) => !v)}
              className="px-3 py-1.5 rounded-xl text-[11px] font-bold border cursor-pointer backdrop-blur-md"
              style={{
                backgroundColor: windParticlesEnabled ? 'rgba(14,165,233,0.88)' : 'rgba(15,23,42,0.85)',
                color: '#ffffff',
                borderColor: 'rgba(255,255,255,0.18)',
              }}
            >
              {windParticlesEnabled
                ? language === 'fr'
                  ? '✓ Flux de vent actifs'
                  : '✓ خطوط الرياح نشطة'
                : language === 'fr'
                ? 'Flux de vent'
                : 'خطوط الرياح'}
            </button>

            <button
              type="button"
              onClick={() => setIsobarsEnabled((v) => !v)}
              className="px-3 py-1.5 rounded-xl text-[11px] font-bold border cursor-pointer backdrop-blur-md"
              style={{
                backgroundColor: isobarsEnabled ? 'rgba(99,102,241,0.88)' : 'rgba(15,23,42,0.85)',
                color: '#ffffff',
                borderColor: 'rgba(255,255,255,0.18)',
              }}
            >
              {isobarsEnabled
                ? language === 'fr'
                  ? '✓ Isobares hPa'
                  : '✓ خطوط الضغط Isobars'
                : language === 'fr'
                ? 'Isobares'
                : 'خطوط تساوي الضغط'}
            </button>
          </div>
        )}

        {/* Quick City Strip */}
        <div className="hidden sm:flex absolute bottom-3 end-3 z-[350] items-center gap-1.5 bg-slate-950/80 backdrop-blur-md p-1.5 rounded-2xl border border-white/10">
          {DEFAULT_COMPARE_CITIES.map((city) => {
            const label = language === 'fr' ? city.nameFr : city.nameAr;
            const exists = pins.some((p) => p.id === city.id || p.nameAr === city.nameAr);
            return (
              <button
                key={city.id}
                type="button"
                onClick={() => {
                  if (!exists) setPins((prev) => [...prev, city]);
                  setCenterCoords([city.lat, city.lng]);
                  mapRef.current?.setView([city.lat, city.lng], 7, { animate: true });
                }}
                className="px-2.5 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1 cursor-pointer transition"
                style={{
                  backgroundColor: exists ? 'rgba(56,189,248,0.22)' : 'rgba(255,255,255,0.08)',
                  color: exists ? '#7dd3fc' : '#cbd5e1',
                }}
              >
                {!exists && <Plus className="w-3 h-3" />}
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Slide-Out Layers Drawer */}
        {drawerOpen && (
          <div className="absolute top-0 bottom-0 start-0 z-[450] w-72 max-w-[85%] bg-[#0D131F]/95 backdrop-blur-xl border-e border-white/15 p-4 flex flex-col gap-3 overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <div className="flex items-center gap-2 font-bold text-sm text-sky-300">
                <Layers className="w-4 h-4" />
                <span>{language === 'fr' ? 'Couches Météorologiques' : 'طبقات ويندي والرادار'}</span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              {METRIC_LAYERS.map((lyr) => {
                const Icon = lyr.icon;
                const active = activeLayer === lyr.id;
                return (
                  <button
                    key={lyr.id}
                    type="button"
                    onClick={() => {
                      setActiveLayer(lyr.id);
                      setDrawerOpen(false);
                    }}
                    className="w-full min-h-[42px] px-3 rounded-xl flex items-center justify-between gap-2 text-xs font-bold cursor-pointer transition"
                    style={{
                      backgroundColor: active ? '#0ea5e9' : 'rgba(255,255,255,0.05)',
                      color: active ? '#04121f' : '#e2e8f0',
                    }}
                  >
                    <span className="flex items-center gap-2">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{language === 'fr' ? lyr.labelFr : language === 'ar' ? lyr.labelAr : lyr.labelEn}</span>
                    </span>
                    <span className="text-[10px] opacity-80">{lyr.unit}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Windy Meteogram Point Strip + Color Scale + Timeline Scrubber */}
      <div className="px-4 py-3 bg-[#0D131F] border-t border-white/10 space-y-3">
        {meteogramOpen && hourlyForecastSlices.length > 0 && (
          <div className="rounded-2xl bg-slate-900/90 border border-white/10 p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-sky-300">
                {language === 'fr'
                  ? `Météogramme (${model}) — ${centerCoords[0].toFixed(2)}°, ${centerCoords[1].toFixed(2)}°`
                  : `مخطط التوقعات (${model}) — ${centerCoords[0].toFixed(2)}°, ${centerCoords[1].toFixed(2)}°`}
              </span>
              <button
                type="button"
                onClick={() => setMeteogramOpen(false)}
                className="text-[11px] text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 text-center">
              {hourlyForecastSlices.map((sl) => (
                <div key={sl.hour} className="rounded-xl bg-white/5 p-1.5 space-y-0.5 tabular-nums">
                  <div className="text-[10px] text-slate-400">{formatDigits(sl.hour)}</div>
                  <div className="text-xs font-extrabold text-amber-300">{formatDigits(sl.temp)}°</div>
                  <div className="text-[10px] text-sky-300">{formatDigits(sl.wind)} km/h</div>
                  <div className="text-[10px] text-cyan-300">{formatDigits(sl.rain)} mm</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Color Scale Bar */}
        <div className="space-y-1">
          <div
            className="h-2.5 w-full rounded-full"
            style={{ background: `linear-gradient(90deg, ${activeLayerMeta.scaleStops.join(', ')})` }}
          />
          <div className="flex items-center justify-between text-[10px] font-bold text-slate-300 tabular-nums">
            {activeLayerMeta.legendTicks.map((tk) => (
              <span key={tk}>{tk}</span>
            ))}
          </div>
        </div>

        {/* Timeline Scrubber */}
        {radarData && radarData.frames.length > 0 && renderMode === 'windy_canvas' && (
          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="w-9 h-9 rounded-xl bg-sky-500 text-slate-950 flex items-center justify-center shrink-0 cursor-pointer"
              aria-label={playing ? 'Pause' : 'Play'}
            >
              {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <input
              type="range"
              min={0}
              max={Math.max(0, radarData.frames.length - 1)}
              value={frameIndex}
              onChange={(e) => {
                setPlaying(false);
                setFrameIndex(Number(e.target.value));
              }}
              className="flex-1 accent-sky-400 cursor-pointer"
            />
            <span className="text-xs font-bold text-sky-300 tabular-nums shrink-0 min-w-[78px] text-end">
              {frameTimeLabel}
            </span>
          </div>
        )}
      </div>
    </section>
  );
};
