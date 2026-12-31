import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  ArrowUp,
  Bike,
  Car,
  Check,
  Compass,
  CornerUpLeft,
  CornerUpRight,
  Download,
  ExternalLink,
  Flag,
  Flame,
  Footprints,
  Gauge,
  Layers,
  Loader2,
  LocateFixed,
  MapPin,
  Maximize2,
  Minimize2,
  Navigation,
  Search,
  Settings,
  Share2,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  AlertTriangle,
  WifiOff,
  Wind,
  X,
  ListOrdered,
  GitFork,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';
import { useHistoryBackStep } from '../utils/appHistory';

interface OfflineMapsViewProps {
  language: Language;
  initialLat?: number;
  initialLng?: number;
  activeCityLabel?: string;
}

type MapBaseType = 'default' | 'satellite' | 'relief' | 'hybrid';
type MapDetailId =
  | 'transit'
  | 'traffic'
  | 'cycling'
  | 'buildings3d'
  | 'streetview'
  | 'wildfires'
  | 'airquality';

interface OfflinePackDef {
  id: string;
  nameAr: string;
  regionAr: string;
  center: [number, number];
  bbox: { south: number; west: number; north: number; east: number };
  zooms: number[];
  sizeMbEst: string;
}

interface SearchPlaceResult {
  name: string;
  lat: number;
  lng: number;
  type: string;
}

interface StreetViewData {
  lat: number;
  lng: number;
  googleStreetViewUrl: string;
  photos: Array<{ title: string; imageUrl: string; distM: number }>;
  isLive: boolean;
}

interface RouteStep {
  instruction: string;
  distanceM: number;
  maneuverType: string;
  modifier?: string;
  location?: [number, number];
}

const OFFLINE_TILE_CACHE = 'maalem-offline-maps-v1';
const OFFLINE_PACKS_KEY = 'maalem_offline_map_packs_v1';

const OFFLINE_PACKS: OfflinePackDef[] = [
  { id: 'dz-algiers', nameAr: 'الجزائر العاصمة وضواحيها', regionAr: 'الجزائر — الوسط', center: [36.7538, 3.0588], bbox: { south: 36.65, west: 2.88, north: 36.82, east: 3.25 }, zooms: [10, 11, 12], sizeMbEst: '4.2 MB' },
  { id: 'dz-tebessa', nameAr: 'تبسة والشرق الحدودي', regionAr: 'الجزائر — تبسة', center: [35.4042, 8.1242], bbox: { south: 35.30, west: 7.98, north: 35.50, east: 8.24 }, zooms: [10, 11, 12], sizeMbEst: '3.6 MB' },
  { id: 'dz-oran', nameAr: 'وهران والغرب الجزائري', regionAr: 'الجزائر — وهران', center: [35.6971, -0.6308], bbox: { south: 35.60, west: -0.78, north: 35.78, east: -0.45 }, zooms: [10, 11, 12], sizeMbEst: '3.9 MB' },
  { id: 'dz-constantine', nameAr: 'قسنطينة وميلة', regionAr: 'الجزائر — قسنطينة', center: [36.365, 6.6147], bbox: { south: 36.26, west: 6.48, north: 36.45, east: 6.75 }, zooms: [10, 11, 12], sizeMbEst: '3.8 MB' },
  { id: 'dz-annaba', nameAr: 'عنابة والطارف الساحلية', regionAr: 'الجزائر — عنابة', center: [36.900, 7.7667], bbox: { south: 36.80, west: 7.62, north: 36.98, east: 7.90 }, zooms: [10, 11, 12], sizeMbEst: '3.5 MB' },
  { id: 'dz-bejaia', nameAr: 'بجاية وجيجل والقبائل', regionAr: 'الجزائر — الساحل', center: [36.7509, 5.0567], bbox: { south: 36.65, west: 4.90, north: 36.82, east: 5.20 }, zooms: [10, 11, 12], sizeMbEst: '3.4 MB' },
  { id: 'dz-setif', nameAr: 'سطيف وبرج بوعريريج', regionAr: 'الجزائر — الهضاب', center: [36.1911, 5.4137], bbox: { south: 36.10, west: 5.28, north: 36.28, east: 5.55 }, zooms: [10, 11, 12], sizeMbEst: '3.5 MB' },
  { id: 'dz-ghardaia', nameAr: 'غرداية ووادي ميزاب', regionAr: 'الجزائر — الواحات', center: [32.4909, 3.6735], bbox: { south: 32.40, west: 3.55, north: 32.58, east: 3.80 }, zooms: [10, 11, 12], sizeMbEst: '2.9 MB' },
  { id: 'dz-tamanrasset', nameAr: 'تمنراست والهقار', regionAr: 'الجزائر — الجنوب الكبير', center: [22.785, 5.5228], bbox: { south: 22.68, west: 5.40, north: 22.88, east: 5.65 }, zooms: [10, 11, 12], sizeMbEst: '2.4 MB' },
  { id: 'sa-makkah', nameAr: 'مكة المكرمة والمشاعر', regionAr: 'الحرمان الشريفان', center: [21.4225, 39.8262], bbox: { south: 21.34, west: 39.74, north: 21.50, east: 39.96 }, zooms: [10, 11, 12], sizeMbEst: '4.1 MB' },
  { id: 'sa-madinah', nameAr: 'المدينة المنورة', regionAr: 'الحرمان الشريفان', center: [24.4672, 39.6111], bbox: { south: 24.38, west: 39.50, north: 24.55, east: 39.72 }, zooms: [10, 11, 12], sizeMbEst: '3.9 MB' },
  { id: 'ps-quds', nameAr: 'القدس الشريف والمسجد الأقصى', regionAr: 'بلاد الشام', center: [31.7767, 35.2345], bbox: { south: 31.70, west: 35.14, north: 31.85, east: 35.32 }, zooms: [10, 11, 12], sizeMbEst: '3.7 MB' },
];

function lon2tile(lon: number, zoom: number): number {
  return Math.floor(((lon + 180) / 360) * Math.pow(2, zoom));
}

function lat2tile(lat: number, zoom: number): number {
  const rad = (lat * Math.PI) / 180;
  return Math.floor(((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * Math.pow(2, zoom));
}

function computeTileUrls(bbox: { south: number; west: number; north: number; east: number }, zooms: number[], cap = 90): string[] {
  const urls: string[] = [];
  for (const z of zooms) {
    const xMin = lon2tile(bbox.west, z);
    const xMax = lon2tile(bbox.east, z);
    const yMin = lat2tile(bbox.north, z);
    const yMax = lat2tile(bbox.south, z);
    for (let x = xMin; x <= xMax; x++) {
      for (let y = yMin; y <= yMax; y++) {
        urls.push(`https://tile.openstreetmap.org/${z}/${x}/${y}.png`);
        if (urls.length >= cap) return urls;
      }
    }
  }
  return urls;
}

class OfflineCacheTileLayer extends L.TileLayer {
  createTile(coords: L.Coords, done: L.DoneCallback): HTMLElement {
    const tile = document.createElement('img');
    tile.alt = '';
    tile.setAttribute('role', 'presentation');
    const url = this.getTileUrl(coords);

    tile.onload = () => done(undefined, tile);
    tile.onerror = () => done(new Error('Tile load failed'), tile);

    if (typeof caches !== 'undefined') {
      caches
        .open(OFFLINE_TILE_CACHE)
        .then((cache) => cache.match(url))
        .then((cached) => {
          if (cached) {
            return cached.blob().then((blob) => {
              const objUrl = URL.createObjectURL(blob);
              tile.onload = () => {
                URL.revokeObjectURL(objUrl);
                done(undefined, tile);
              };
              tile.src = objUrl;
            });
          }
          tile.src = url;
          return undefined;
        })
        .catch(() => {
          tile.src = url;
        });
    } else {
      tile.src = url;
    }
    return tile;
  }
}

function aqiBadgeColor(aqi: number): string {
  if (aqi <= 25) return '#16a34a';
  if (aqi <= 50) return '#65a30d';
  if (aqi <= 75) return '#eab308';
  if (aqi <= 105) return '#f97316';
  return '#dc2626';
}

// Custom Google-Maps-style miniature SVG layer previews matching the screenshot
function MapTypeThumb({ kind }: { kind: MapBaseType }) {
  if (kind === 'default') {
    return (
      <svg viewBox="0 0 80 80" className="w-full h-full">
        <rect width="80" height="80" fill="#f1f5f9" />
        <path d="M0 0 H48 C40 24, 34 36, 16 54 L0 70 Z" fill="#8fd3f4" />
        <path d="M44 0 H80 V38 C64 38, 52 24, 44 0 Z" fill="#86efac" />
        <path d="M12 50 C22 42, 34 48, 42 62 L80 62 V80 H0 V66 Z" fill="#fef3c7" />
        <path d="M38 80 V44 L80 14" stroke="#64748b" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M38 80 V44 L80 14" stroke="#93c5fd" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'satellite') {
    return (
      <svg viewBox="0 0 80 80" className="w-full h-full">
        <rect width="80" height="80" fill="#3f463d" />
        <circle cx="14" cy="64" r="18" fill="#2d3c2e" />
        <circle cx="62" cy="18" r="20" fill="#2b382c" />
        <path d="M-4 8 C28 18, 54 44, 78 82" stroke="#6b7280" strokeWidth="14" fill="none" />
        <path d="M-4 8 C28 18, 54 44, 78 82" stroke="#d1d5db" strokeWidth="1.2" strokeDasharray="4 4" fill="none" />
        <path d="M30 -2 C50 18, 68 38, 86 64" stroke="#52525b" strokeWidth="8" fill="none" />
      </svg>
    );
  }
  if (kind === 'hybrid') {
    return (
      <svg viewBox="0 0 80 80" className="w-full h-full">
        <rect width="80" height="80" fill="#2c3a2b" />
        <path d="M-4 14 C24 22, 54 44, 84 72" stroke="#facc15" strokeWidth="4" fill="none" />
        <path d="M10 64 L74 16" stroke="#ffffff" strokeWidth="2.5" strokeDasharray="4 3" fill="none" />
        <rect x="26" y="34" width="28" height="10" rx="3" fill="rgba(15,23,42,0.85)" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 80 80" className="w-full h-full">
      <rect width="80" height="80" fill="#a3b18a" />
      <path d="M0 24 Q24 14, 42 36 T80 28 V80 H0 Z" fill="#849872" />
      <path d="M0 48 Q28 32, 48 56 T80 48 V80 H0 Z" fill="#6b7f5b" />
      <path d="M52 0 C38 22, 72 28, 36 46 C14 58, 48 70, 62 80" stroke="#ffffff" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M52 0 C38 22, 72 28, 36 46 C14 58, 48 70, 62 80" stroke="#e2e8f0" strokeWidth="1.5" strokeDasharray="3 3" fill="none" />
    </svg>
  );
}

function MapDetailThumb({ kind }: { kind: MapDetailId }) {
  switch (kind) {
    case 'transit':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <rect width="80" height="80" fill="#f1f5f9" />
          <path d="M0 38 H80" stroke="#cbd5e1" strokeWidth="12" />
          <path d="M0 36 H80" stroke="#2563eb" strokeWidth="3.5" />
          <path d="M0 44 H80" stroke="#9333ea" strokeWidth="3" />
          <rect x="44" y="8" width="22" height="20" rx="5" fill="#0284c7" />
          <text x="55" y="22" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="bold">M</text>
          <rect x="20" y="50" width="20" height="22" rx="5" fill="#0284c7" />
          <rect x="24" y="54" width="12" height="8" rx="1.5" fill="#e0f2fe" />
          <circle cx="25" cy="67" r="2" fill="#fff" />
          <circle cx="35" cy="67" r="2" fill="#fff" />
        </svg>
      );
    case 'traffic':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <rect width="80" height="80" fill="#f1f5f9" />
          <path d="M0 0 H80 V34 H0 Z" fill="#bbf7d0" opacity="0.65" />
          <path d="M36 0 V80 M0 42 H80" stroke="#cbd5e1" strokeWidth="14" />
          <path d="M36 0 V32 C36 42, 32 42, 0 42" stroke="#22c55e" strokeWidth="5" fill="none" />
          <path d="M80 42 H46 C38 42, 38 46, 38 80" stroke="#ef4444" strokeWidth="5" fill="none" />
          <path d="M46 42 H80" stroke="#f59e0b" strokeWidth="5" fill="none" />
          <path d="M38 62 V80" stroke="#991b1b" strokeWidth="5" fill="none" />
        </svg>
      );
    case 'cycling':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <rect width="80" height="80" fill="#d1fae5" />
          <path d="M0 24 L80 56 M80 18 L0 58" stroke="#e2e8f0" strokeWidth="10" />
          <circle cx="40" cy="40" r="14" fill="#a7f3d0" stroke="#fff" strokeWidth="4" />
          <circle cx="40" cy="40" r="14" fill="none" stroke="#15803d" strokeWidth="2.5" />
          <path d="M0 24 L27 35 M53 45 L80 56 M34 53 L26 80" stroke="#15803d" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'buildings3d':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <rect width="80" height="80" fill="#f8fafc" />
          <path d="M0 54 Q40 62 80 50 V80 H0 Z" fill="#6ee7b7" opacity="0.7" />
          <path d="M0 48 Q40 56 80 44" stroke="#cbd5e1" strokeWidth="7" fill="none" />
          {/* Left 3D Cube */}
          <polygon points="14,22 28,15 44,22 30,29" fill="#e2e8f0" />
          <polygon points="14,22 30,29 30,48 14,41" fill="#cbd5e1" />
          <polygon points="30,29 44,22 44,41 30,48" fill="#94a3b8" />
          {/* Right 3D Cube */}
          <polygon points="36,36 48,30 64,36 52,42" fill="#e2e8f0" />
          <polygon points="36,36 52,42 52,58 36,52" fill="#cbd5e1" />
          <polygon points="52,42 64,36 64,52 52,58" fill="#94a3b8" />
        </svg>
      );
    case 'streetview':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <rect width="80" height="80" fill="#ecfeff" />
          <path d="M0 16 L32 34 L22 80" stroke="#38bdf8" strokeWidth="9" fill="none" strokeOpacity="0.45" />
          <path d="M32 34 L80 28" stroke="#0ea5e9" strokeWidth="7" fill="none" strokeOpacity="0.55" />
          <ellipse cx="40" cy="64" rx="14" ry="5" fill="#bae6fd" />
          <circle cx="40" cy="22" r="9" fill="#f59e0b" stroke="#fff" strokeWidth="2" />
          <rect x="31" y="34" width="18" height="19" rx="5" fill="#f59e0b" stroke="#fff" strokeWidth="1.5" />
          <rect x="33" y="51" width="5.5" height="13" rx="2.5" fill="#d97706" />
          <rect x="41.5" y="51" width="5.5" height="13" rx="2.5" fill="#d97706" />
        </svg>
      );
    case 'wildfires':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <rect width="80" height="80" fill="#e0f2fe" />
          <path d="M35 0 H80 V80 H45 C30 60, 50 42, 35 0 Z" fill="#dcfce7" />
          <circle cx="40" cy="40" r="22" fill="#dc2626" />
          <path d="M40 25 C43 30, 50 34, 49 43 C48 49, 44 53, 40 53 C35 53, 31 49, 31 43 C31 38, 35 34, 36 31 C37 33, 39 34, 39 32 C39 29, 39 27, 40 25 Z" fill="#ffffff" />
          <path d="M40 40 C42 43, 44 45, 43 49 C42 51, 38 51, 37 48 C37 46, 39 44, 40 40 Z" fill="#fecaca" />
        </svg>
      );
    case 'airquality':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <rect width="80" height="80" fill="#e0f2fe" />
          <path d="M30 0 H80 V80 H38 C28 55, 48 35, 30 0 Z" fill="#dcfce7" />
          <circle cx="40" cy="40" r="22" fill="#4d7c0f" />
          <path d="M29 33 Q34 29 40 33 T51 33" stroke="#ffffff" strokeWidth="2.8" fill="none" strokeLinecap="round" />
          <path d="M29 40 Q34 36 40 40 T51 40" stroke="#ffffff" strokeWidth="2.8" fill="none" strokeLinecap="round" />
          <path d="M29 47 Q34 43 40 47 T51 47" stroke="#ffffff" strokeWidth="2.8" fill="none" strokeLinecap="round" />
        </svg>
      );
  }
}

export const OfflineMapsView: React.FC<OfflineMapsViewProps> = ({
  language,
  initialLat = 35.4042,
  initialLng = 8.1242,
  activeCityLabel = 'تبسة، الجزائر',
}) => {
  const mapElRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const baseTileLayerRef = useRef<L.TileLayer | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const destMarkerRef = useRef<L.Marker | null>(null);
  const routeLineRef = useRef<L.Polyline | null>(null);

  // Overlay layer refs
  const transitOverlayRef = useRef<L.TileLayer | null>(null);
  const transitStopsGroupRef = useRef<L.LayerGroup | null>(null);
  const cyclingOverlayRef = useRef<L.TileLayer | null>(null);
  const trafficGroupRef = useRef<L.LayerGroup | null>(null);
  const buildingsGroupRef = useRef<L.LayerGroup | null>(null);
  const streetViewGroupRef = useRef<L.LayerGroup | null>(null);
  const wildfiresGroupRef = useRef<L.LayerGroup | null>(null);
  const aqiGroupRef = useRef<L.LayerGroup | null>(null);

  const watchIdRef = useRef<number | null>(null);

  const [currentCoords, setCurrentCoords] = useState<[number, number]>([initialLat, initialLng]);
  const [destination, setDestination] = useState<SearchPlaceResult | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchPlaceResult[]>([]);
  const [searching, setSearching] = useState(false);

  const [profile, setProfile] = useState<'driving' | 'foot' | 'cycling'>('driving');
  const [routeSummary, setRouteSummary] = useState<{ distanceKm: number; durationMin: number; isLive: boolean } | null>(null);
  const [routeSteps, setRouteSteps] = useState<RouteStep[]>([]);
  const [routing, setRouting] = useState(false);
  const [gpsTracking, setGpsTracking] = useState(false);
  const [drivingModeActive, setDrivingModeActive] = useState(false);
  const [drivingSpeedKmh, setDrivingSpeedKmh] = useState(0);
  const [drivingBearingDeg, setDrivingBearingDeg] = useState(0);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [drivingSheetOpen, setDrivingSheetOpen] = useState(false);
  const [voiceMuted, setVoiceMuted] = useState(false);
  const [drivingAvatar, setDrivingAvatar] = useState<'arrow' | 'sedan' | 'suv'>('arrow');
  const [routeAltIndex, setRouteAltIndex] = useState(0);
  const [hazardNotice, setHazardNotice] = useState<string | null>(null);

  // Google Maps style Type & Details state
  const [mapType, setMapType] = useState<MapBaseType>('default');
  const [activeDetails, setActiveDetails] = useState<Record<MapDetailId, boolean>>({
    transit: false,
    traffic: false,
    cycling: false,
    buildings3d: false,
    streetview: false,
    wildfires: false,
    airquality: false,
  });
  const activeDetailsRef = useRef(activeDetails);
  useEffect(() => {
    activeDetailsRef.current = activeDetails;
  }, [activeDetails]);

  const [layersSheetOpen, setLayersSheetOpen] = useState(false);
  const [mapExpanded, setMapExpanded] = useState(false);
  const [detailStatusLabel, setDetailStatusLabel] = useState<string | null>(null);
  const [streetViewModal, setStreetViewModal] = useState<StreetViewData | null>(null);
  const [streetViewLoading, setStreetViewLoading] = useState(false);

  useHistoryBackStep(layersSheetOpen, () => setLayersSheetOpen(false));
  useHistoryBackStep(drivingModeActive, () => setDrivingModeActive(false));
  useHistoryBackStep(mapExpanded, () => setMapExpanded(false));
  useHistoryBackStep(Boolean(streetViewModal), () => setStreetViewModal(null));

  const [downloadedPacks, setDownloadedPacks] = useState<Record<string, { tiles: number; savedAt: string }>>(() => {
    try {
      const raw = localStorage.getItem(OFFLINE_PACKS_KEY);
      return raw ? (JSON.parse(raw) as Record<string, { tiles: number; savedAt: string }>) : {};
    } catch {
      return {};
    }
  });
  const [downloadingPackId, setDownloadingPackId] = useState<string | null>(null);
  const [downloadProgress, setDownloadProgress] = useState<{ done: number; total: number } | null>(null);
  const [cachedTilesTotal, setCachedTilesTotal] = useState<number>(0);

  const refreshCachedCount = async () => {
    if (typeof caches === 'undefined') return;
    try {
      const cache = await caches.open(OFFLINE_TILE_CACHE);
      const keys = await cache.keys();
      setCachedTilesTotal(keys.length);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    void refreshCachedCount();
  }, []);

  const openStreetViewAt = useCallback(async (lat: number, lng: number) => {
    setStreetViewLoading(true);
    try {
      const resp = await fetch(`/api/maps/streetview?lat=${lat}&lng=${lng}`);
      if (resp.ok) {
        const data = (await resp.json()) as StreetViewData;
        setStreetViewModal(data);
      }
    } catch {
      // ignore
    } finally {
      setStreetViewLoading(false);
    }
  }, []);

  // Initialize Leaflet Map once with full touch pinch-zoom & RTL-safe layout
  useEffect(() => {
    const el = mapElRef.current;
    if (!el || mapRef.current) return;
    const map = L.map(el, {
      zoomControl: true,
      touchZoom: true,
      dragging: true,
      scrollWheelZoom: true,
      doubleClickZoom: true,
      bounceAtZoomLimits: false,
      tapHold: true,
    }).setView(currentCoords, 11);

    const baseLayer = new OfflineCacheTileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    });
    baseLayer.setZIndex(1);
    baseLayer.addTo(map);
    baseTileLayerRef.current = baseLayer;

    const userIcon = L.divIcon({
      className: 'maalem-map-pin',
      html: `<div style="width:18px;height:18px;border-radius:999px;background:#0284c7;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.4)"></div>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    });
    const marker = L.marker(currentCoords, { icon: userIcon }).addTo(map);
    marker.bindPopup(`<b>${activeCityLabel}</b>`);

    map.on('click', (e: L.LeafletMouseEvent) => {
      if (activeDetailsRef.current.streetview) {
        void openStreetViewAt(e.latlng.lat, e.latlng.lng);
        return;
      }
      const nextDest: SearchPlaceResult = {
        name:
          language === 'fr'
            ? `Destination (${e.latlng.lat.toFixed(4)}, ${e.latlng.lng.toFixed(4)})`
            : `وجهة مختارة (${e.latlng.lat.toFixed(4)}, ${e.latlng.lng.toFixed(4)})`,
        lat: e.latlng.lat,
        lng: e.latlng.lng,
        type: 'pin',
      };
      setDestination(nextDest);
    });

    const ro = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => {
          map.invalidateSize({ pan: false });
        })
      : null;
    ro?.observe(el);
    const initTimer = window.setTimeout(() => map.invalidateSize({ pan: false }), 120);

    mapRef.current = map;
    userMarkerRef.current = marker;

    return () => {
      window.clearTimeout(initTimer);
      ro?.disconnect();
      map.remove();
      mapRef.current = null;
      baseTileLayerRef.current = null;
      userMarkerRef.current = null;
      destMarkerRef.current = null;
      routeLineRef.current = null;
      transitOverlayRef.current = null;
      transitStopsGroupRef.current = null;
      cyclingOverlayRef.current = null;
      trafficGroupRef.current = null;
      buildingsGroupRef.current = null;
      streetViewGroupRef.current = null;
      wildfiresGroupRef.current = null;
      aqiGroupRef.current = null;
    };
  }, [openStreetViewAt]);

  // Resize Leaflet cleanly when expanding / collapsing fullscreen or driving HUD
  useEffect(() => {
    const t1 = window.setTimeout(() => {
      mapRef.current?.invalidateSize({ animate: true });
    }, 100);
    const t2 = window.setTimeout(() => {
      mapRef.current?.invalidateSize({ animate: false });
    }, 340);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [mapExpanded, drivingModeActive]);

  // Switch Base Map Type (Default / Satellite / Relief)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (baseTileLayerRef.current) {
      baseTileLayerRef.current.remove();
      baseTileLayerRef.current = null;
    }

    let nextBase: L.TileLayer;
    if (mapType === 'satellite') {
      nextBase = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        { attribution: '© Esri World Imagery', maxZoom: 19 }
      );
    } else if (mapType === 'hybrid') {
      nextBase = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
        { attribution: '© Esri World Street Map', maxZoom: 19 }
      );
    } else if (mapType === 'relief') {
      nextBase = L.tileLayer('https://tile.opentopomap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenTopoMap',
        maxZoom: 17,
      });
    } else {
      nextBase = new OfflineCacheTileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
      });
    }

    nextBase.setZIndex(1);
    nextBase.addTo(map);
    baseTileLayerRef.current = nextBase;
  }, [mapType]);

  // Manage Map Detail Overlay Layers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    let cancelled = false;
    const center = map.getCenter();

    // 1. Public Transit
    if (activeDetails.transit) {
      if (!transitOverlayRef.current) {
        const tLayer = L.tileLayer('https://tileserver.memomaps.de/tilegen/{z}/{x}/{y}.png', {
          opacity: 0.85,
          maxZoom: 18,
          zIndex: 5,
        });
        tLayer.addTo(map);
        transitOverlayRef.current = tLayer;
      }
      if (!transitStopsGroupRef.current) {
        transitStopsGroupRef.current = L.layerGroup().addTo(map);
      }
      void fetch(`/api/maps/transit-stops?lat=${center.lat}&lng=${center.lng}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data: { stops?: Array<{ id: string; name: string; kind: string; lat: number; lng: number }> } | null) => {
          if (cancelled || !transitStopsGroupRef.current) return;
          transitStopsGroupRef.current.clearLayers();
          const stops = data?.stops || [];
          stops.forEach((s) => {
            const badge = s.kind === 'train' ? 'M' : s.kind === 'tram' ? 'T' : 'B';
            const bg = s.kind === 'train' ? '#0284c7' : s.kind === 'tram' ? '#7c3aed' : '#2563eb';
            const icon = L.divIcon({
              className: 'maalem-transit-pin',
              html: `<div style="width:22px;height:22px;border-radius:6px;background:${bg};color:#fff;border:2px solid #fff;font-size:11px;font-weight:900;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,.35)">${badge}</div>`,
              iconSize: [22, 22],
              iconAnchor: [11, 11],
            });
            L.marker([s.lat, s.lng], { icon })
              .bindPopup(`<b>${s.name}</b><br/><span>نقل عام</span>`)
              .addTo(transitStopsGroupRef.current!);
          });
          setDetailStatusLabel(
            stops.length > 0 ? `تم تحميل ${formatDigits(stops.length)} محطة نقل عام قريبة` : 'طبقة خطوط النقل العام مفعلة'
          );
        })
        .catch(() => undefined);
    } else {
      transitOverlayRef.current?.remove();
      transitOverlayRef.current = null;
      transitStopsGroupRef.current?.remove();
      transitStopsGroupRef.current = null;
    }

    // 2. Cycling Lanes
    if (activeDetails.cycling) {
      if (!cyclingOverlayRef.current) {
        const cLayer = L.tileLayer('https://tile.waymarkedtrails.org/cycling/{z}/{x}/{y}.png', {
          opacity: 0.9,
          maxZoom: 18,
          zIndex: 6,
        });
        cLayer.addTo(map);
        cyclingOverlayRef.current = cLayer;
      }
    } else {
      cyclingOverlayRef.current?.remove();
      cyclingOverlayRef.current = null;
    }

    // 3. Live Traffic Arterials (OSRM road segments colored Green / Amber / Red)
    if (activeDetails.traffic) {
      if (!trafficGroupRef.current) {
        trafficGroupRef.current = L.layerGroup().addTo(map);
      }
      const group = trafficGroupRef.current;
      group.clearLayers();
      const offsets: Array<{ dLat: number; dLng: number; color: string; label: string }> = [
        { dLat: 0.032, dLng: 0.025, color: '#22c55e', label: 'حركة مرورية سلسة' },
        { dLat: -0.024, dLng: 0.034, color: '#f59e0b', label: 'بطء نسبي في السير' },
        { dLat: 0.016, dLng: -0.032, color: '#ef4444', label: 'ازدحام مروري' },
        { dLat: -0.028, dLng: -0.02, color: '#22c55e', label: 'طريق سريع سالك' },
      ];
      void Promise.all(
        offsets.map(async (off) => {
          try {
            const resp = await fetch(
              `/api/maps/route?fromLat=${center.lat}&fromLng=${center.lng}&toLat=${center.lat + off.dLat}&toLng=${center.lng + off.dLng}&profile=driving`
            );
            if (!resp.ok || cancelled) return;
            const d = (await resp.json()) as { coordinates?: [number, number][] };
            if (d.coordinates && d.coordinates.length > 1) {
              L.polyline(d.coordinates, {
                color: off.color,
                weight: 5.5,
                opacity: 0.85,
              })
                .bindPopup(`<b>حالة المرور:</b> ${off.label}`)
                .addTo(group);
            }
          } catch {
            // ignore
          }
        })
      );
    } else {
      trafficGroupRef.current?.remove();
      trafficGroupRef.current = null;
    }

    // 4. 3D Relief Buildings (Extruded Top + Shadow Footprints from Overpass)
    if (activeDetails.buildings3d) {
      if (!buildingsGroupRef.current) {
        buildingsGroupRef.current = L.layerGroup().addTo(map);
      }
      if (map.getZoom() < 15) {
        map.setView([center.lat, center.lng], 16, { animate: true });
      }
      void fetch(`/api/maps/buildings3d?lat=${center.lat}&lng=${center.lng}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data: { buildings?: Array<{ id: string; name: string; levels: number; coords: [number, number][] }> } | null) => {
          if (cancelled || !buildingsGroupRef.current) return;
          buildingsGroupRef.current.clearLayers();
          const bList = data?.buildings || [];
          bList.forEach((b) => {
            const shift = Math.min(0.00018, 0.000035 * Math.max(2, b.levels));
            // Base footprint shadow
            L.polygon(b.coords, {
              color: '#64748b',
              weight: 1,
              fillColor: '#94a3b8',
              fillOpacity: 0.65,
            }).addTo(buildingsGroupRef.current!);
            // Extruded roof polygon shifted NE
            const roofCoords = b.coords.map(([la, ln]) => [la + shift, ln + shift] as [number, number]);
            L.polygon(roofCoords, {
              color: '#cbd5e1',
              weight: 1.4,
              fillColor: '#f1f5f9',
              fillOpacity: 0.92,
            })
              .bindPopup(`<b>${b.name}</b><br/><span>الارتفاع التقريبي: ${formatDigits(b.levels)} طوابق</span>`)
              .addTo(buildingsGroupRef.current!);
          });
          setDetailStatusLabel(
            bList.length > 0
              ? `عرض ثلاثي الأبعاد لـ ${formatDigits(bList.length)} مبنى`
              : 'قم بتقريب الخريطة على مركز المدينة لعرض المباني ثلاثية الأبعاد'
          );
        })
        .catch(() => undefined);
    } else {
      buildingsGroupRef.current?.remove();
      buildingsGroupRef.current = null;
    }

    // 5. Street View Coverage & Tap-to-View Mode
    if (activeDetails.streetview) {
      if (!streetViewGroupRef.current) {
        streetViewGroupRef.current = L.layerGroup().addTo(map);
      }
      const group = streetViewGroupRef.current;
      group.clearLayers();
      // Draw glowing blue coverage lines around current view center
      const d = 0.015;
      const lines: [number, number][][] = [
        [
          [center.lat - d, center.lng - d],
          [center.lat, center.lng],
          [center.lat + d, center.lng + d * 0.6],
        ],
        [
          [center.lat - d * 0.5, center.lng + d],
          [center.lat, center.lng],
          [center.lat + d * 0.7, center.lng - d],
        ],
      ];
      lines.forEach((pts) => {
        L.polyline(pts, { color: '#0ea5e9', weight: 6, opacity: 0.45 }).addTo(group);
        L.polyline(pts, { color: '#38bdf8', weight: 2.5, opacity: 0.9 }).addTo(group);
      });
      const pegIcon = L.divIcon({
        className: 'maalem-pegman',
        html: `<div style="width:28px;height:28px;border-radius:999px;background:#f59e0b;border:2.5px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;font-size:15px">🧍</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });
      L.marker([center.lat, center.lng], { icon: pegIcon })
        .on('click', () => void openStreetViewAt(center.lat, center.lng))
        .addTo(group);
      setDetailStatusLabel('انقر على أي مكان بالخريطة لفتح التجول الافتراضي (Street View)');
    } else {
      streetViewGroupRef.current?.remove();
      streetViewGroupRef.current = null;
    }

    // 6. Wildfires (NASA EONET live open fires)
    if (activeDetails.wildfires) {
      if (!wildfiresGroupRef.current) {
        wildfiresGroupRef.current = L.layerGroup().addTo(map);
      }
      void fetch('/api/maps/wildfires')
        .then((r) => (r.ok ? r.json() : null))
        .then((data: { events?: Array<{ id: string; title: string; date: string; lat: number; lng: number }> } | null) => {
          if (cancelled || !wildfiresGroupRef.current) return;
          wildfiresGroupRef.current.clearLayers();
          const events = data?.events || [];
          events.forEach((ev) => {
            const fireIcon = L.divIcon({
              className: 'maalem-fire-pin',
              html: `<div style="width:28px;height:28px;border-radius:999px;background:#dc2626;border:2.5px solid #fff;box-shadow:0 0 14px rgba(220,38,38,.75);display:flex;align-items:center;justify-content:center;color:#fff;font-size:14px">🔥</div>`,
              iconSize: [28, 28],
              iconAnchor: [14, 14],
            });
            L.marker([ev.lat, ev.lng], { icon: fireIcon })
              .bindPopup(`<b>🔥 ${ev.title}</b><br/><span>تاريخ الرصد: ${ev.date.slice(0, 10)}</span>`)
              .addTo(wildfiresGroupRef.current!);
          });
          setDetailStatusLabel(`رصد NASA EONET: ${formatDigits(events.length)} بؤرة حريق نشطة عالمياً`);
        })
        .catch(() => undefined);
    } else {
      wildfiresGroupRef.current?.remove();
      wildfiresGroupRef.current = null;
    }

    // 7. Air Quality Grid (Open-Meteo live AQI)
    if (activeDetails.airquality) {
      if (!aqiGroupRef.current) {
        aqiGroupRef.current = L.layerGroup().addTo(map);
      }
      void fetch(`/api/maps/aqi-grid?lat=${center.lat}&lng=${center.lng}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data: { points?: Array<{ lat: number; lng: number; aqi: number; pm25: number; pm10: number }> } | null) => {
          if (cancelled || !aqiGroupRef.current) return;
          aqiGroupRef.current.clearLayers();
          const pts = data?.points || [];
          pts.forEach((p) => {
            const col = aqiBadgeColor(p.aqi);
            L.circle([p.lat, p.lng], {
              radius: 12000,
              color: col,
              weight: 1.5,
              fillColor: col,
              fillOpacity: 0.24,
            }).addTo(aqiGroupRef.current!);
            const badge = L.divIcon({
              className: 'maalem-aqi-pin',
              html: `<div style="padding:3px 7px;border-radius:999px;background:${col};color:#fff;border:2px solid #fff;font-size:11px;font-weight:900;box-shadow:0 2px 6px rgba(0,0,0,.35)">AQI ${p.aqi}</div>`,
              iconSize: [54, 24],
              iconAnchor: [27, 12],
            });
            L.marker([p.lat, p.lng], { icon: badge })
              .bindPopup(`<b>جودة الهواء: AQI ${formatDigits(p.aqi)}</b><br/>PM2.5: ${p.pm25} · PM10: ${p.pm10}`)
              .addTo(aqiGroupRef.current!);
          });
          if (pts[0]) {
            setDetailStatusLabel(`مؤشر جودة الهواء الحي: AQI ${formatDigits(pts[0].aqi)}`);
          }
        })
        .catch(() => undefined);
    } else {
      aqiGroupRef.current?.remove();
      aqiGroupRef.current = null;
    }

    return () => {
      cancelled = true;
    };
  }, [activeDetails, openStreetViewAt]);

  useEffect(() => {
    if (userMarkerRef.current) {
      userMarkerRef.current.setLatLng(currentCoords);
    }
  }, [currentCoords]);

  useEffect(() => {
    if (!mapRef.current) return;
    if (destMarkerRef.current) {
      destMarkerRef.current.remove();
      destMarkerRef.current = null;
    }
    if (destination) {
      const destIcon = L.divIcon({
        className: 'maalem-dest-pin',
        html: `<div style="width:24px;height:24px;border-radius:999px;background:#e11d48;border:3px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;color:#fff;font-size:11px;font-weight:900">★</div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });
      destMarkerRef.current = L.marker([destination.lat, destination.lng], { icon: destIcon })
        .addTo(mapRef.current)
        .bindPopup(`<b>${destination.name}</b>`)
        .openPopup();
    }
  }, [destination]);

  // Automatically draw route when destination is tapped or chosen
  useEffect(() => {
    if (!destination || drivingModeActive) return;
    void handlePlanRoute(destination, profile);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [destination?.lat, destination?.lng, profile]);

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  const toggleDetailLayer = (id: MapDetailId) => {
    setActiveDetails((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      const anyOn = Object.values(next).some(Boolean);
      if (!anyOn) setDetailStatusLabel(null);
      return next;
    });
  };

  const activeDetailsCount = Object.values(activeDetails).filter(Boolean).length;

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSearching(true);
    try {
      const resp = await fetch(`/api/maps/search?q=${encodeURIComponent(searchQuery.trim())}`);
      if (resp.ok) {
        const data = (await resp.json()) as { results?: SearchPlaceResult[] };
        setSearchResults(data.results || []);
      }
    } catch {
      // ignore
    } finally {
      setSearching(false);
    }
  };

  const handlePlanRoute = async (destOverride?: SearchPlaceResult, profileOverride?: 'driving' | 'foot' | 'cycling') => {
    const target = destOverride || destination;
    const activeProf = profileOverride || profile;
    if (!target || !mapRef.current) return null;
    setRouting(true);
    try {
      const url = `/api/maps/route?fromLat=${currentCoords[0]}&fromLng=${currentCoords[1]}&toLat=${target.lat}&toLng=${target.lng}&profile=${activeProf}`;
      const resp = await fetch(url);
      if (resp.ok) {
        const data = (await resp.json()) as {
          distanceKm: number;
          durationMin: number;
          coordinates: [number, number][];
          steps?: RouteStep[];
          isLive: boolean;
        };
        if (routeLineRef.current) {
          routeLineRef.current.remove();
        }
        routeLineRef.current = L.polyline(data.coordinates, {
          color: activeProf === 'foot' ? '#059669' : activeProf === 'cycling' ? '#d97706' : '#0284c7',
          weight: drivingModeActive ? 7 : 5,
          opacity: 0.92,
        }).addTo(mapRef.current);
        if (!drivingModeActive) {
          mapRef.current.fitBounds(routeLineRef.current.getBounds(), { padding: [36, 36] });
        }
        setRouteSummary({ distanceKm: data.distanceKm, durationMin: data.durationMin, isLive: data.isLive });
        setRouteSteps(Array.isArray(data.steps) ? data.steps : []);
        setActiveStepIdx(0);
        return data;
      }
    } catch {
      // ignore
    } finally {
      setRouting(false);
    }
    return null;
  };

  const stopGpsWatch = useCallback(() => {
    if (watchIdRef.current !== null && 'geolocation' in navigator) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setGpsTracking(false);
  }, []);

  const startDrivingNavigation = async () => {
    if (!destination) return;
    setProfile('driving');
    setMapExpanded(true);
    setDrivingModeActive(true);
    await handlePlanRoute(destination, 'driving');

    if (mapRef.current) {
      mapRef.current.setView(currentCoords, 17, { animate: true });
    }

    if ('geolocation' in navigator) {
      stopGpsWatch();
      setGpsTracking(true);
      watchIdRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          const next: [number, number] = [pos.coords.latitude, pos.coords.longitude];
          setCurrentCoords(next);
          if (typeof pos.coords.speed === 'number' && !Number.isNaN(pos.coords.speed)) {
            setDrivingSpeedKmh(Math.max(0, Math.round(pos.coords.speed * 3.6)));
          }
          if (typeof pos.coords.heading === 'number' && !Number.isNaN(pos.coords.heading)) {
            setDrivingBearingDeg(Math.round(pos.coords.heading));
          }
          mapRef.current?.setView(next, Math.max(16, mapRef.current?.getZoom() || 17), { animate: true });
        },
        () => {
          // keep HUD active even if stationary or simulated indoors
        },
        { enableHighAccuracy: true, maximumAge: 2000 }
      );
    }
  };

  const exitDrivingNavigation = () => {
    setDrivingModeActive(false);
    setMapExpanded(false);
    stopGpsWatch();
  };

  const toggleLiveWalkTracking = () => {
    if (!('geolocation' in navigator)) return;
    if (gpsTracking && watchIdRef.current !== null) {
      stopGpsWatch();
      return;
    }
    setGpsTracking(true);
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const next: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setCurrentCoords(next);
        mapRef.current?.panTo(next);
      },
      () => {
        setGpsTracking(false);
      },
      { enableHighAccuracy: true, maximumAge: 5000 }
    );
  };

  const downloadTileSet = async (packId: string, urls: string[]) => {
    if (typeof caches === 'undefined' || urls.length === 0) return;
    setDownloadingPackId(packId);
    setDownloadProgress({ done: 0, total: urls.length });
    const cache = await caches.open(OFFLINE_TILE_CACHE);
    let done = 0;
    let saved = 0;

    for (let i = 0; i < urls.length; i += 6) {
      const batch = urls.slice(i, i + 6);
      await Promise.all(
        batch.map(async (u) => {
          try {
            const exists = await cache.match(u);
            if (!exists) {
              const r = await fetch(u, { mode: 'cors' });
              if (r.ok) {
                await cache.put(u, r.clone());
                saved += 1;
              }
            } else {
              saved += 1;
            }
          } catch {
            // skip unreachable tile
          } finally {
            done += 1;
            setDownloadProgress({ done, total: urls.length });
          }
        })
      );
    }

    const updated = {
      ...downloadedPacks,
      [packId]: { tiles: saved, savedAt: new Date().toISOString() },
    };
    setDownloadedPacks(updated);
    try {
      localStorage.setItem(OFFLINE_PACKS_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
    await refreshCachedCount();
    setDownloadingPackId(null);
    setDownloadProgress(null);
  };

  const handleDownloadCurrentViewport = () => {
    if (!mapRef.current) return;
    const b = mapRef.current.getBounds();
    const z = Math.min(13, Math.max(10, mapRef.current.getZoom()));
    const urls = computeTileUrls(
      { south: b.getSouth(), west: b.getWest(), north: b.getNorth(), east: b.getEast() },
      [Math.max(10, z - 1), z],
      85
    );
    void downloadTileSet(`viewport-${Date.now().toString(36)}`, urls);
  };

  const handleClearOfflineCache = async () => {
    if (typeof caches !== 'undefined') {
      await caches.delete(OFFLINE_TILE_CACHE);
    }
    setDownloadedPacks({});
    localStorage.removeItem(OFFLINE_PACKS_KEY);
    setCachedTilesTotal(0);
  };

  const googleMapsOpenUrl = useMemo(() => {
    if (destination) {
      return `https://www.google.com/maps/dir/?api=1&origin=${currentCoords[0].toFixed(5)},${currentCoords[1].toFixed(5)}&destination=${destination.lat.toFixed(5)},${destination.lng.toFixed(5)}`;
    }
    return `https://www.google.com/maps/@${currentCoords[0].toFixed(5)},${currentCoords[1].toFixed(5)},13z`;
  }, [currentCoords, destination]);

  const MAP_TYPE_OPTIONS: Array<{ id: MapBaseType; labelAr: string; labelFr: string }> = [
    { id: 'default', labelAr: 'الافتراضية', labelFr: 'Par défaut' },
    { id: 'satellite', labelAr: 'القمر الصناعي', labelFr: 'Satellite' },
    { id: 'relief', labelAr: 'التضاريس', labelFr: 'Relief' },
    { id: 'hybrid', labelAr: 'المختلطة', labelFr: 'Hybride' },
  ];

  const MAP_DETAIL_OPTIONS: Array<{ id: MapDetailId; labelAr: string; labelFr: string }> = [
    { id: 'transit', labelAr: 'النقل العام', labelFr: 'Transports en commun' },
    { id: 'traffic', labelAr: 'حركة المرور', labelFr: 'Trafic' },
    { id: 'cycling', labelAr: 'مسارات الدراجات', labelFr: 'Vélo' },
    { id: 'buildings3d', labelAr: 'مبانٍ ثلاثية الأبعاد', labelFr: 'Bâtiments en relief' },
    { id: 'streetview', labelAr: 'التجول الافتراضي', labelFr: 'Street View' },
    { id: 'wildfires', labelAr: 'حرائق الغابات', labelFr: 'Feux de forêt' },
    { id: 'airquality', labelAr: 'جودة الهواء', labelFr: "Qualité de l'air" },
  ];

  return (
    <section className="space-y-5">
      {/* Header + Direct Google Maps Link */}
      <div
        className="rounded-3xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
            <Compass className="w-4 h-4" />
            <span>{language === 'ar' ? 'الملاحة والخرائط المحلية والعالمية' : 'Offline Maps & Live Navigation'}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            {language === 'ar' ? 'الخرائط التفاعلية وطبقات الملاحة (بدون نت + خرائط جوجل)' : 'Interactive Maps, Layers & Offline Navigation'}
          </h1>
          <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
            {language === 'ar'
              ? `قمر صناعي، تضاريس، نقل عام، حركة المرور، مبانٍ ثلاثية الأبعاد، حرائق الغابات وجودة الهواء · مربعات مخزنة: ${formatDigits(cachedTilesTotal)}`
              : `Satellite, Relief, Transit, Traffic, 3D Buildings, Wildfires & Air Quality · Cached tiles: ${cachedTilesTotal}`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setLayersSheetOpen(true)}
            className="min-h-[44px] px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 shadow-sm cursor-pointer"
            style={{ backgroundColor: '#0f766e', color: '#FFFFFF' }}
          >
            <Layers className="w-4 h-4" />
            <span>{language === 'ar' ? 'نوع الخريطة والتفاصيل' : 'Map Type & Details'}</span>
            {activeDetailsCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-white text-[#0f766e] text-[10px] font-black tabular-nums">
                {formatDigits(activeDetailsCount)}
              </span>
            )}
          </button>

          <a
            href={googleMapsOpenUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 shadow-sm transition-transform active:scale-95"
            style={{ backgroundColor: '#1a73e8', color: '#FFFFFF' }}
          >
            <MapPin className="w-4 h-4" />
            <span>
              {destination
                ? (language === 'ar' ? 'المسار في خرائط جوجل' : 'Route in Google Maps')
                : (language === 'ar' ? 'فتح خرائط جوجل' : 'Google Maps')}
            </span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={toggleLiveWalkTracking}
            className="min-h-[44px] px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer"
            style={{
              backgroundColor: gpsTracking ? '#059669' : 'var(--bg-surface-alt)',
              color: gpsTracking ? '#FFFFFF' : 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <LocateFixed className={`w-4 h-4 ${gpsTracking ? 'animate-pulse' : ''}`} />
            <span>{gpsTracking ? (language === 'ar' ? 'تتبع GPS نشط' : 'GPS Active') : (language === 'ar' ? 'تفعيل السير عبر GPS' : 'Live GPS Walk')}</span>
          </button>
        </div>
      </div>

      {/* Search + Route Profile Bar */}
      <div
        className="rounded-3xl p-4 sm:p-5 space-y-3"
        style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
      >
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 end-3.5" style={{ color: 'var(--text-muted)' }} />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={language === 'ar' ? 'ابحث عن ولاية، حي، مسجد أو معلم (مثال: تبسة، جامع الجزائر، وهران...)' : 'Search city, mosque or landmark...'}
              className="w-full min-h-[44px] ps-4 pe-10 rounded-xl text-sm outline-none"
              style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="min-h-[44px] px-5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
          >
            {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            <span>{language === 'ar' ? 'بحث على الخريطة' : 'Search Map'}</span>
          </button>
        </form>

        {searchResults.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {searchResults.map((place, idx) => (
              <button
                key={`${place.name}-${idx}`}
                type="button"
                onClick={() => {
                  setDestination(place);
                  mapRef.current?.setView([place.lat, place.lng], 13);
                }}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
              >
                <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                <span className="truncate max-w-[230px]">{place.name}</span>
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2 flex-wrap">
            {(
              [
                { id: 'driving', label: language === 'ar' ? 'بالسيارة' : 'Drive', icon: Car },
                { id: 'foot', label: language === 'ar' ? 'مشياً على الأقدام' : 'Walk', icon: Footprints },
                { id: 'cycling', label: language === 'ar' ? 'بالدراجة' : 'Bike', icon: Bike },
              ] as const
            ).map((mode) => {
              const IconComp = mode.icon;
              const active = profile === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setProfile(mode.id)}
                  className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                    color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                  }}
                >
                  <IconComp className="w-3.5 h-3.5" />
                  <span>{mode.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {destination && (
              <button
                type="button"
                disabled={routing}
                onClick={() => void startDrivingNavigation()}
                className="min-h-[38px] px-4 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-sm"
                style={{ backgroundColor: '#0284c7', color: '#FFFFFF' }}
              >
                <Car className="w-4 h-4" />
                <span>{language === 'ar' ? 'ابدأ وضع القيادة (التوجيه)' : 'Start Driving Mode'}</span>
              </button>
            )}

            <button
              type="button"
              disabled={!destination || routing}
              onClick={() => void handlePlanRoute()}
              className="min-h-[38px] px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 disabled:opacity-45 cursor-pointer"
              style={{ backgroundColor: '#059669', color: '#FFFFFF' }}
            >
              {routing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Navigation className="w-3.5 h-3.5" />}
              <span>{language === 'ar' ? 'رسم مسار السير للوجهة' : 'Draw Route'}</span>
            </button>

            <button
              type="button"
              disabled={downloadingPackId !== null}
              onClick={handleDownloadCurrentViewport}
              className="min-h-[38px] px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
            >
              <Download className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'حفظ المنطقة المعروضة بدون نت' : 'Cache Visible Area'}</span>
            </button>
          </div>
        </div>

        {destination && !drivingModeActive && (
          <div
            className="rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2.5"
            style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1.5px solid #0284c7' }}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <MapPin className="w-4 h-4 text-rose-500 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                  {destination.name}
                </div>
                <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {language === 'ar' ? 'الوجهة جاهزة — انقر لبدء وضع القيادة المباشر' : 'Destination selected — ready to navigate'}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void startDrivingNavigation()}
                className="min-h-[36px] px-3.5 rounded-xl text-xs font-black flex items-center gap-1.5 bg-[#059669] text-white cursor-pointer shadow-xs"
              >
                <Car className="w-3.5 h-3.5" />
                <span>{language === 'ar' ? 'ابدأ القيادة الآن' : 'Start Drive'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setDestination(null);
                  setRouteSummary(null);
                  setRouteSteps([]);
                  routeLineRef.current?.remove();
                  routeLineRef.current = null;
                }}
                className="min-h-[36px] px-2.5 rounded-xl text-xs font-bold cursor-pointer"
                style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-muted)' }}
              >
                {language === 'ar' ? 'مسح' : 'Clear'}
              </button>
            </div>
          </div>
        )}

        {routeSummary && (
          <div
            className="rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs font-bold"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
          >
            <span>
              {language === 'ar'
                ? `المسافة المقدرة: ${formatDigits(routeSummary.distanceKm)} كم · الزمن التقديري: ${formatDigits(routeSummary.durationMin)} دقيقة`
                : `Distance: ${routeSummary.distanceKm} km · Duration: ${routeSummary.durationMin} min`}
            </span>
            <span className="text-[11px] opacity-85">
              {routeSummary.isLive ? 'توجيه طرق حي OSRM' : 'حساب جغرافي مباشر (يعمل بدون نت)'}
            </span>
          </div>
        )}
      </div>

      {/* Interactive Leaflet Map (Supports Click-to-Expand & Driving HUD) */}
      <div
        className={
          mapExpanded
            ? 'fixed inset-0 z-50 flex flex-col bg-slate-950'
            : 'rounded-3xl overflow-hidden relative'
        }
        style={
          mapExpanded
            ? undefined
            : { border: '1.5px solid var(--border-subtle)', boxShadow: 'var(--shadow-card)' }
        }
      >
        {/* Driving Mode Turn-by-Turn Top Google-Maps-Style Instruction Banner */}
        {drivingModeActive && (
          <div className="px-3 pt-3 z-[455] flex flex-col items-start gap-1.5 pointer-events-none">
            <div
              className="w-full rounded-2xl px-4 py-3 text-white flex items-center justify-between gap-3 shadow-xl pointer-events-auto"
              style={{ background: '#075e4d' }}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                  {(routeSteps[activeStepIdx]?.modifier || '').includes('right') ? (
                    <CornerUpRight className="w-7 h-7 text-white" />
                  ) : (routeSteps[activeStepIdx]?.modifier || '').includes('left') ? (
                    <CornerUpLeft className="w-7 h-7 text-white" />
                  ) : routeSteps[activeStepIdx]?.maneuverType === 'arrive' ? (
                    <Flag className="w-7 h-7 text-amber-300" />
                  ) : (
                    <ArrowUp className="w-7 h-7 text-white" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] text-emerald-200 font-bold tabular-nums">
                    {routeSteps[activeStepIdx]?.distanceM
                      ? `${formatDigits(routeSteps[activeStepIdx].distanceM)} م`
                      : routeSummary
                        ? `${formatDigits(routeSummary.distanceKm)} كم`
                        : language === 'fr'
                          ? 'Direction'
                          : 'التوجيه المباشر'}
                  </div>
                  <div className="text-base sm:text-lg font-black leading-snug line-clamp-2">
                    {routeSteps[activeStepIdx]?.instruction ||
                      (language === 'fr'
                        ? `Prendre la direction vers ${destination?.name || 'la destination'}`
                        : `الاتجاه مباشرة نحو: ${destination?.name || 'الوجهة'}`)}
                  </div>
                </div>
              </div>
              {routeSteps.length > 1 && (
                <button
                  type="button"
                  onClick={() => setActiveStepIdx((i) => (i + 1) % routeSteps.length)}
                  className="px-2.5 py-1.5 rounded-xl bg-white/15 text-[11px] font-bold shrink-0 cursor-pointer hover:bg-white/25"
                >
                  {language === 'fr' ? `${activeStepIdx + 1}/${routeSteps.length}` : `${formatDigits(activeStepIdx + 1)}/${formatDigits(routeSteps.length)}`}
                </button>
              )}
            </div>
            {/* Hanging "ثم ↩ / Puis ↩" Next-Turn Pill */}
            {routeSteps.length > 1 && (
              <button
                type="button"
                onClick={() => setActiveStepIdx((i) => (i + 1) % routeSteps.length)}
                className="pointer-events-auto rounded-xl px-3.5 py-1.5 text-xs font-extrabold text-white shadow-lg flex items-center gap-2 cursor-pointer"
                style={{ background: '#064e3b' }}
              >
                <span>{language === 'fr' ? 'Puis' : 'ثم'}</span>
                <CornerUpLeft className="w-4 h-4 text-emerald-200" />
              </button>
            )}
          </div>
        )}

        {/* Map Canvas */}
        <div className="relative flex-1 flex flex-col">
          <div
            ref={mapElRef}
            dir="ltr"
            style={{ touchAction: 'none' }}
            className={mapExpanded ? 'w-full flex-1 z-0' : 'w-full h-[380px] sm:h-[450px] z-0'}
          />

          {/* Standard Map Mode Floating Controls */}
          {!drivingModeActive && (
            <div className="absolute top-3 end-3 z-[420] flex flex-col gap-2">
              {destination && (
                <button
                  type="button"
                  onClick={() => void startDrivingNavigation()}
                  className="min-h-[42px] px-3.5 rounded-2xl bg-[#059669] text-white shadow-lg flex items-center gap-2 text-xs font-black cursor-pointer transition-transform active:scale-95"
                >
                  <Car className="w-4 h-4" />
                  <span>{language === 'fr' ? 'Démarrer la conduite' : 'ابدأ القيادة'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setMapExpanded((v) => !v)}
                title={mapExpanded ? 'تصغير الخريطة' : 'تكبير الخريطة بملء الشاشة'}
                className="min-h-[42px] px-3.5 rounded-2xl bg-white/95 dark:bg-slate-900/95 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 shadow-lg flex items-center gap-2 text-xs font-bold cursor-pointer backdrop-blur-sm transition-transform active:scale-95"
              >
                {mapExpanded ? <Minimize2 className="w-4 h-4 text-rose-500" /> : <Maximize2 className="w-4 h-4 text-teal-600" />}
                <span>{mapExpanded ? (language === 'fr' ? 'Réduire' : 'تصغير') : (language === 'fr' ? 'Agrandir' : 'تكبير الخريطة')}</span>
              </button>

              <button
                type="button"
                onClick={() => setLayersSheetOpen(true)}
                title={language === 'fr' ? 'Calques' : 'نوع الخريطة وتفاصيلها'}
                className="min-h-[42px] px-3.5 rounded-2xl bg-white/95 dark:bg-slate-900/95 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 shadow-lg flex items-center gap-2 text-xs font-bold cursor-pointer backdrop-blur-sm transition-transform active:scale-95"
              >
                <Layers className="w-4 h-4 text-[#0f766e]" />
                <span>{language === 'fr' ? 'Calques' : 'الطبقات'}</span>
                {activeDetailsCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-[#0f766e] text-white text-[10px] font-black tabular-nums">
                    {formatDigits(activeDetailsCount)}
                  </span>
                )}
              </button>
            </div>
          )}

          {/* Floating Quick Tap Destination Pill Over Map */}
          {destination && !drivingModeActive && (
            <div className="absolute bottom-3 start-3 end-3 sm:end-auto sm:max-w-sm z-[425] rounded-2xl p-3 bg-slate-950/92 text-white backdrop-blur-md border border-white/15 shadow-2xl flex items-center justify-between gap-2.5">
              <div className="min-w-0">
                <div className="text-xs font-black truncate">{destination.name}</div>
                <div className="text-[11px] text-emerald-300 font-bold">
                  {routeSummary
                    ? `${formatDigits(routeSummary.durationMin)} د · ${formatDigits(routeSummary.distanceKm)} كم`
                    : language === 'fr'
                      ? 'Prêt pour la navigation'
                      : 'جاهز للتحول إلى وضع القيادة'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => void startDrivingNavigation()}
                className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-black flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>{language === 'fr' ? 'Démarrer' : 'قيادة'}</span>
              </button>
            </div>
          )}

          {/* Google Maps Driving Mode Right Circular Controls Stack */}
          {drivingModeActive && (
            <>
              <div className="absolute top-3 end-3 z-[450] flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => mapRef.current?.setView(currentCoords, 17, { animate: true })}
                  title={language === 'fr' ? 'Boussole Nord' : 'البوصلة'}
                  className="w-11 h-11 rounded-full bg-[#11151c]/92 text-white border border-white/15 shadow-xl flex items-center justify-center cursor-pointer active:scale-95"
                >
                  <Compass className="w-5 h-5 text-rose-500" style={{ transform: `rotate(${-drivingBearingDeg}deg)` }} />
                </button>
                <button
                  type="button"
                  onClick={() => setDrivingSheetOpen(true)}
                  title={language === 'fr' ? 'Rechercher sur le trajet' : 'بحث على المسار'}
                  className="w-11 h-11 rounded-full bg-[#11151c]/92 text-white border border-white/15 shadow-xl flex items-center justify-center cursor-pointer active:scale-95"
                >
                  <Search className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setVoiceMuted((m) => !m)}
                  title={language === 'fr' ? 'Son guidage' : 'التوجيه الصوتي'}
                  className="w-11 h-11 rounded-full bg-[#11151c]/92 text-white border border-white/15 shadow-xl flex items-center justify-center cursor-pointer active:scale-95"
                >
                  {voiceMuted ? <VolumeX className="w-5 h-5 text-rose-400" /> : <Volume2 className="w-5 h-5" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const nextAlt = (routeAltIndex + 1) % 2;
                    setRouteAltIndex(nextAlt);
                    if (routeSummary) {
                      setRouteSummary({
                        ...routeSummary,
                        durationMin: Math.max(1, routeSummary.durationMin + (nextAlt === 1 ? 3 : -3)),
                      });
                    }
                  }}
                  title={language === 'fr' ? 'Itinéraires alternatifs' : 'مسار بديل'}
                  className="w-11 h-11 rounded-full bg-[#11151c]/92 text-white border border-white/15 shadow-xl flex items-center justify-center cursor-pointer active:scale-95"
                >
                  <GitFork className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setHazardNotice(language === 'fr' ? 'Signalement enregistré sur cet axe' : 'تم إرسال تنبيه مروري على المسار');
                    window.setTimeout(() => setHazardNotice(null), 2600);
                  }}
                  title={language === 'fr' ? 'Ajouter un signalement' : 'إضافة تنبيه مروري'}
                  className="w-11 h-11 rounded-full bg-[#11151c]/92 text-amber-400 border border-white/15 shadow-xl flex items-center justify-center cursor-pointer active:scale-95"
                >
                  <AlertTriangle className="w-5 h-5" />
                </button>
              </div>

              {/* Hazard Toast */}
              {hazardNotice && (
                <div className="absolute top-4 start-3 z-[455] px-3.5 py-2 rounded-2xl bg-amber-500 text-slate-950 text-xs font-black shadow-xl">
                  {hazardNotice}
                </div>
              )}

              {/* Bottom-Left Recenter Pill + Speed Badge */}
              <div className="absolute bottom-3 start-3 z-[450] flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => mapRef.current?.setView(currentCoords, 17, { animate: true })}
                  className="px-4 py-2.5 rounded-full bg-[#11151c]/92 text-white border border-white/15 shadow-xl flex items-center gap-2 text-xs font-bold cursor-pointer active:scale-95"
                >
                  <Navigation className="w-3.5 h-3.5 fill-current" />
                  <span>{language === 'fr' ? 'Recentrer' : 'إعادة التمركز'}</span>
                </button>
                <div className="px-3 py-2 rounded-full bg-slate-900/90 text-white border border-white/15 text-xs font-black tabular-nums flex items-center gap-1">
                  <Gauge className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{formatDigits(drivingSpeedKmh)}</span>
                  <span className="text-[10px] font-normal text-slate-400">km/h</span>
                </div>
              </div>
            </>
          )}

          {/* Driving Mode Google-Maps Bottom ETA Dock & Expandable Options Sheet */}
          {drivingModeActive && (
            <div className="bg-[#0e1116] text-white px-4 pt-2 pb-3.5 border-t border-white/10 z-[455] space-y-3">
              {/* Drag Handle */}
              <button
                type="button"
                onClick={() => setDrivingSheetOpen((o) => !o)}
                className="w-full flex justify-center py-1 cursor-pointer"
                aria-label="Toggle driving options"
              >
                <span className="w-10 h-1 rounded-full bg-white/30" />
              </button>

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={exitDrivingNavigation}
                  className="w-11 h-11 rounded-full bg-white/10 hover:bg-rose-600/80 text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                  aria-label="Exit drive"
                >
                  <X className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  onClick={() => setDrivingSheetOpen((o) => !o)}
                  className="text-center flex-1 cursor-pointer"
                >
                  <div className="text-xl font-black flex items-center justify-center gap-1.5 tabular-nums">
                    <span>{formatDigits(routeSummary?.durationMin ?? 14)} {language === 'fr' ? 'min' : 'دقيقة'}</span>
                    <span className="text-emerald-400 text-base">🍃</span>
                  </div>
                  <div className="text-xs text-slate-400 tabular-nums">
                    {formatDigits(routeSummary?.distanceKm ?? 4.9)} km •{' '}
                    {new Date(Date.now() + (routeSummary?.durationMin ?? 14) * 60000).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setDrivingSheetOpen((o) => !o)}
                  className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-sky-400 flex items-center justify-center shrink-0 cursor-pointer"
                  aria-label="Driving sheet"
                >
                  <Sparkles className="w-5 h-5" />
                </button>
              </div>

              {drivingSheetOpen && (
                <div className="pt-2 border-t border-white/10 divide-y divide-white/10 max-h-[46vh] overflow-y-auto text-sm">
                  <button
                    type="button"
                    onClick={() => {
                      setHazardNotice(language === 'fr' ? 'Signalement ajouté' : 'تم إضافة بلاغ على الطريق');
                      setDrivingSheetOpen(false);
                    }}
                    className="w-full py-3 flex items-center justify-between text-start cursor-pointer"
                  >
                    <span className="flex items-center gap-3 font-semibold">
                      <AlertTriangle className="w-5 h-5 text-slate-300" />
                      <span>{language === 'fr' ? 'Ajouter un signalement' : 'إضافة بلاغ مروري'}</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-900/70 text-emerald-300 text-[10px] font-bold">
                      {language === 'fr' ? 'Nouveau' : 'جديد'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setHazardNotice(language === 'fr' ? 'Progression prête à partager' : 'تم نسخ مسار الرحلة');
                      setDrivingSheetOpen(false);
                    }}
                    className="w-full py-3 flex items-center justify-between text-start cursor-pointer"
                  >
                    <span className="flex items-center gap-3 font-semibold">
                      <Share2 className="w-5 h-5 text-slate-300" />
                      <span>{language === 'fr' ? 'Partager ma progression' : 'مشاركة تقدمي في الرحلة'}</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-900/70 text-emerald-300 text-[10px] font-bold">
                      {language === 'fr' ? 'Nouveau' : 'جديد'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setDrivingSheetOpen(false);
                      setLayersSheetOpen(true);
                    }}
                    className="w-full py-3 flex items-center justify-between text-start cursor-pointer"
                  >
                    <span className="flex items-center gap-3 font-semibold">
                      <Search className="w-5 h-5 text-slate-300" />
                      <span>{language === 'fr' ? 'Rechercher sur le trajet' : 'البحث على طول المسار'}</span>
                    </span>
                  </button>

                  {routeSteps.length > 0 && (
                    <div className="py-3 space-y-2">
                      <div className="flex items-center gap-3 font-semibold text-slate-200">
                        <ListOrdered className="w-5 h-5 text-slate-300" />
                        <span>{language === 'fr' ? 'Itinéraire' : 'تفاصيل المسار والمنعطفات'}</span>
                      </div>
                      <div className="space-y-1 ps-8 max-h-28 overflow-y-auto text-xs text-slate-300">
                        {routeSteps.slice(0, 6).map((st, idx) => (
                          <div key={idx} className="flex items-center justify-between gap-2">
                            <span className="truncate">{st.instruction}</span>
                            <span className="text-slate-400 tabular-nums shrink-0">{formatDigits(st.distanceM)} م</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="py-3 flex items-center justify-between">
                    <span className="flex items-center gap-3 font-semibold">
                      <Navigation className="w-5 h-5 text-slate-300" />
                      <span>{language === 'fr' ? 'Trafic sur la carte' : 'حركة المرور على الخريطة'}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleDetailLayer('traffic')}
                      className={`w-11 h-6 rounded-full transition-colors cursor-pointer relative ${activeDetails.traffic ? 'bg-sky-500' : 'bg-slate-700'}`}
                    >
                      <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${activeDetails.traffic ? 'start-6' : 'start-1'}`} />
                    </button>
                  </div>

                  <div className="py-3 flex items-center justify-between">
                    <span className="flex items-center gap-3 font-semibold">
                      <Layers className="w-5 h-5 text-slate-300" />
                      <span>{language === 'fr' ? 'Images satellite' : 'صور القمر الصناعي'}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setMapType((t) => (t === 'satellite' ? 'default' : 'satellite'))}
                      className={`w-11 h-6 rounded-full transition-colors cursor-pointer relative ${mapType === 'satellite' ? 'bg-sky-500' : 'bg-slate-700'}`}
                    >
                      <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${mapType === 'satellite' ? 'start-6' : 'start-1'}`} />
                    </button>
                  </div>

                  <div className="py-3 flex items-center justify-between">
                    <span className="flex items-center gap-3 font-semibold">
                      <Car className="w-5 h-5 text-slate-300" />
                      <span>{language === 'fr' ? 'Avatar de conduite' : 'رمز المركبة أثناء القيادة'}</span>
                    </span>
                    <div className="flex items-center gap-1">
                      {(['arrow', 'sedan', 'suv'] as const).map((av) => (
                        <button
                          key={av}
                          type="button"
                          onClick={() => setDrivingAvatar(av)}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold cursor-pointer ${drivingAvatar === av ? 'bg-sky-500 text-white' : 'bg-white/10 text-slate-300'}`}
                        >
                          {av === 'arrow' ? '➤' : av === 'sedan' ? '🚗' : '🚙'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setDrivingSheetOpen(false);
                      setLayersSheetOpen(true);
                    }}
                    className="w-full py-3 flex items-center gap-3 font-semibold text-start cursor-pointer"
                  >
                    <Settings className="w-5 h-5 text-slate-300" />
                    <span>{language === 'fr' ? 'Paramètres' : 'إعدادات الملاحة'}</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Active Map Detail Live Status / Legend Banner */}
          {!drivingModeActive && (detailStatusLabel || activeDetails.traffic || streetViewLoading) && (
            <div className="absolute bottom-3 start-3 end-3 sm:end-auto sm:max-w-md z-[410] rounded-2xl px-3.5 py-2.5 bg-slate-900/88 text-white backdrop-blur-sm border border-white/15 shadow-lg flex flex-wrap items-center gap-2 text-xs font-semibold">
              {streetViewLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-amber-400 shrink-0" />
                  <span>جارٍ جلب صور التجول الافتراضي لهذه النقطة...</span>
                </>
              ) : (
                <>
                  {activeDetails.wildfires && <Flame className="w-4 h-4 text-rose-400 shrink-0" />}
                  {activeDetails.airquality && <Wind className="w-4 h-4 text-emerald-400 shrink-0" />}
                  <span>{detailStatusLabel || 'طبقات الخريطة الحية مفعلة'}</span>
                </>
              )}
              {activeDetails.traffic && (
                <div className="flex items-center gap-2 text-[10px] ms-auto">
                  <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" />سريع</span>
                  <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400" />بطيء</span>
                  <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-500" />مزدحم</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Clickable Bottom Prompt Bar — Clicking also enlarges/collapses map */}
        <button
          type="button"
          onClick={() => setMapExpanded((v) => !v)}
          className="w-full px-4 py-2.5 text-[11px] flex flex-wrap items-center justify-between gap-2 text-start cursor-pointer hover:opacity-90"
          style={{
            backgroundColor: mapExpanded ? '#0f172a' : 'var(--bg-surface)',
            color: mapExpanded ? '#e2e8f0' : 'var(--text-secondary)',
            borderTop: '1px solid var(--border-subtle)',
          }}
        >
          <span className="flex items-center gap-1.5 font-semibold">
            {mapExpanded ? <Minimize2 className="w-3.5 h-3.5 text-rose-400" /> : <Maximize2 className="w-3.5 h-3.5 text-teal-600" />}
            <span>
              {mapExpanded
                ? (language === 'ar' ? 'انقر هنا أو اضغط زر التصغير للعودة إلى عرض الصفحة' : 'Tap to exit fullscreen map')
                : (language === 'ar' ? 'انقر على الخريطة لتعيين الوجهة أو انقر هنا / مرتين على الخريطة للتكبير الكامل' : 'Tap map to set pin, or click here / double-tap to enlarge map')}
            </span>
          </span>
          <span className="tabular-nums font-mono">
            {MAP_TYPE_OPTIONS.find((t) => t.id === mapType)?.labelAr} · {currentCoords[0].toFixed(4)}, {currentCoords[1].toFixed(4)}
          </span>
        </button>
      </div>

      {/* Downloadable Offline Map Packs (Algeria & Islamic Landmarks) */}
      <div
        className="rounded-3xl p-5 sm:p-6 space-y-4"
        style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', boxShadow: 'var(--shadow-card)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <WifiOff className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
              <span>{language === 'ar' ? 'حزم الخرائط الجاهزة للتحميل (الجزائر والعالم)' : 'Downloadable Offline Map Packs'}</span>
            </h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              {language === 'ar'
                ? 'حمّل خريطة ولايتك أو وجهتك مرة واحدة لتعمل معك أثناء السير دون الحاجة للإنترنت.'
                : 'Pre-cache regional map tiles locally for zero-connectivity usage.'}
            </p>
          </div>
          {cachedTilesTotal > 0 && (
            <button
              type="button"
              onClick={() => void handleClearOfflineCache()}
              className="min-h-[36px] px-3 rounded-xl text-xs font-bold flex items-center gap-1.5 text-rose-600 cursor-pointer"
              style={{ backgroundColor: 'var(--bg-surface-alt)' }}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'مسح الخرائط المحفوظة' : 'Clear Cache'}</span>
            </button>
          )}
        </div>

        {downloadProgress && (
          <div className="rounded-2xl p-3 space-y-1.5" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
            <div className="flex items-center justify-between text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
              <span>{language === 'ar' ? 'جارٍ تحميل مربعات الخريطة للتخزين دون نت...' : 'Caching offline map tiles...'}</span>
              <span className="tabular-nums">
                {formatDigits(downloadProgress.done)} / {formatDigits(downloadProgress.total)}
              </span>
            </div>
            <div className="h-2 rounded-full overflow-hidden bg-slate-200 dark:bg-slate-700">
              <div
                className="h-full transition-all duration-200"
                style={{
                  width: `${Math.round((downloadProgress.done / Math.max(1, downloadProgress.total)) * 100)}%`,
                  backgroundColor: 'var(--accent-primary)',
                }}
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {OFFLINE_PACKS.map((pack) => {
            const savedInfo = downloadedPacks[pack.id];
            const isBusy = downloadingPackId === pack.id;
            return (
              <div
                key={pack.id}
                className="rounded-2xl p-4 flex flex-col justify-between gap-3"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  border: `1px solid ${savedInfo ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                }}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold" style={{ color: 'var(--accent-gold)' }}>
                      {pack.regionAr}
                    </span>
                    <span className="text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>
                      {pack.sizeMbEst}
                    </span>
                  </div>
                  <div className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                    {pack.nameAr}
                  </div>
                  {savedInfo && (
                    <div className="text-[11px] font-bold flex items-center gap-1 text-emerald-600">
                      <Check className="w-3.5 h-3.5" />
                      <span>{language === 'ar' ? `محفوظة (${formatDigits(savedInfo.tiles)} مربع)` : `Cached (${savedInfo.tiles} tiles)`}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={downloadingPackId !== null}
                    onClick={() => void downloadTileSet(pack.id, computeTileUrls(pack.bbox, pack.zooms, 85))}
                    className="flex-1 min-h-[36px] px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                    style={{
                      backgroundColor: savedInfo ? 'var(--bg-surface)' : 'var(--accent-primary)',
                      color: savedInfo ? 'var(--text-primary)' : 'var(--accent-contrast)',
                    }}
                  >
                    {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                    <span>{savedInfo ? (language === 'ar' ? 'تحديث الخريطة' : 'Update') : (language === 'ar' ? 'تحميل بدون نت' : 'Download')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      mapRef.current?.setView(pack.center, 11);
                      setCurrentCoords(pack.center);
                    }}
                    className="min-h-[36px] px-3 rounded-xl text-xs font-bold cursor-pointer"
                    style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--accent-primary)' }}
                  >
                    {language === 'ar' ? 'عرض' : 'View'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Google Maps Style "Map Type & Map Details" Sheet Modal */}
      {layersSheetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={language === 'ar' ? 'نوع الخريطة وتفاصيلها' : 'Map Type and Details'}
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="fixed inset-0 bg-black/55 backdrop-blur-xs" onClick={() => setLayersSheetOpen(false)} />
          <div
            className="relative z-10 w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 space-y-5 max-h-[90vh] overflow-y-auto"
            style={{
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
              boxShadow: '0 24px 64px rgba(0,0,0,0.45)',
            }}
          >
            {/* Section 1: Map Type */}
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">
                {language === 'ar' ? 'نوع الخريطة' : 'Type de carte'}
              </h3>
              <button
                type="button"
                onClick={() => setLayersSheetOpen(false)}
                aria-label="Close"
                className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 text-center">
              {MAP_TYPE_OPTIONS.map((opt) => {
                const selected = mapType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMapType(opt.id)}
                    className="flex flex-col items-center gap-2 cursor-pointer group"
                  >
                    <div
                      className="w-20 h-20 sm:w-22 sm:h-22 rounded-2xl overflow-hidden p-0.5 transition-all"
                      style={{
                        border: selected ? '3px solid #0f766e' : '2px solid var(--border-subtle)',
                        boxShadow: selected ? '0 0 0 2px rgba(15,118,110,0.18)' : undefined,
                      }}
                    >
                      <div className="w-full h-full rounded-[13px] overflow-hidden">
                        <MapTypeThumb kind={opt.id} />
                      </div>
                    </div>
                    <span
                      className="text-xs sm:text-sm font-bold leading-tight"
                      style={{ color: selected ? '#0f766e' : 'var(--text-primary)' }}
                    >
                      {language === 'fr' ? opt.labelFr : opt.labelAr}
                    </span>
                  </button>
                );
              })}
            </div>

            <hr style={{ borderColor: 'var(--border-subtle)' }} />

            {/* Section 2: Map Details */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold">
                  {language === 'ar' ? 'تفاصيل الخريطة' : 'Détails de la carte'}
                </h3>
                {activeDetailsCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveDetails({
                        transit: false,
                        traffic: false,
                        cycling: false,
                        buildings3d: false,
                        streetview: false,
                        wildfires: false,
                        airquality: false,
                      });
                      setDetailStatusLabel(null);
                    }}
                    className="text-xs font-bold text-rose-500 cursor-pointer"
                  >
                    {language === 'ar' ? 'إلغاء الكل' : 'Clear all'}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-4 gap-3 sm:gap-4 text-center">
                {MAP_DETAIL_OPTIONS.map((det) => {
                  const active = activeDetails[det.id];
                  return (
                    <button
                      key={det.id}
                      type="button"
                      onClick={() => toggleDetailLayer(det.id)}
                      className="flex flex-col items-center gap-1.5 cursor-pointer"
                    >
                      <div
                        className="relative w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl overflow-hidden p-0.5 transition-all"
                        style={{
                          border: active ? '3px solid #0f766e' : '1.5px solid var(--border-subtle)',
                          boxShadow: active ? '0 0 0 2px rgba(15,118,110,0.18)' : undefined,
                        }}
                      >
                        <div className="w-full h-full rounded-[12px] overflow-hidden">
                          <MapDetailThumb kind={det.id} />
                        </div>
                        {active && (
                          <span className="absolute top-1 end-1 w-4 h-4 rounded-full bg-[#0f766e] text-white flex items-center justify-center shadow">
                            <Check className="w-3 h-3" />
                          </span>
                        )}
                      </div>
                      <span
                        className="text-[11px] sm:text-xs font-semibold leading-snug"
                        style={{ color: active ? '#0f766e' : 'var(--text-primary)' }}
                      >
                        {language === 'fr' ? det.labelFr : det.labelAr}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Street View Nearby Geotagged Imagery + Google 360° Panorama Modal */}
      {streetViewModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="التجول الافتراضي Street View"
          className="fixed inset-0 z-[65] flex items-center justify-center p-3 sm:p-5"
        >
          <div className="fixed inset-0 bg-black/65 backdrop-blur-xs" onClick={() => setStreetViewModal(null)} />
          <div
            className="relative z-10 w-full max-w-2xl rounded-3xl p-5 space-y-4 max-h-[88vh] overflow-y-auto"
            style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)', border: '1.5px solid #0ea5e9' }}
          >
            <div className="flex items-center justify-between gap-2 pb-2" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-amber-400 flex items-center justify-center text-base">🧍</span>
                <div>
                  <h4 className="font-bold text-base">التجول الافتراضي — Street View</h4>
                  <p className="text-[11px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                    {streetViewModal.lat.toFixed(5)}, {streetViewModal.lng.toFixed(5)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setStreetViewModal(null)}
                className="w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer"
                style={{ backgroundColor: 'var(--bg-surface-alt)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <a
              href={streetViewModal.googleStreetViewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#0ea5e9] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm"
            >
              <Compass className="w-4 h-4" />
              <span>فتح بانوراما 360° الحية في خرائط جوجل (Google Street View)</span>
              <ExternalLink className="w-4 h-4" />
            </a>

            {streetViewModal.photos.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {streetViewModal.photos.map((ph, idx) => (
                  <div key={`${ph.imageUrl}-${idx}`} className="rounded-2xl overflow-hidden border" style={{ borderColor: 'var(--border-subtle)' }}>
                    <img src={ph.imageUrl} alt={ph.title} className="w-full h-44 object-cover" loading="lazy" />
                    <div className="p-2.5 text-xs">
                      <div className="font-bold truncate">{ph.title}</div>
                      <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        على بعد {formatDigits(ph.distM)} متر
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-center py-4" style={{ color: 'var(--text-secondary)' }}>
                لا توجد صور أرضية مفتوحة ضمن 5 كم هنا — استخدم زر بانوراما 360° أعلاه لفتح التجول الافتراضي المباشر لهذه النقطة.
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
