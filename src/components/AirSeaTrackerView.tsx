import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Anchor,
  Compass,
  ExternalLink,
  Loader2,
  MapPin,
  Plane,
  RefreshCw,
  Ship,
  Waves,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';

interface AirSeaTrackerViewProps {
  language: Language;
  initialLat?: number;
  initialLng?: number;
}

interface FlightDto {
  id: string;
  callsign: string;
  originCountry: string;
  lat: number;
  lng: number;
  altitudeM: number;
  velocityKmh: number;
  heading: number;
  onGround: boolean;
  routeLabel?: string;
}

interface VesselDto {
  id: string;
  name: string;
  type: string;
  flag: string;
  lat: number;
  lng: number;
  speedKnots: number;
  heading: number;
  route: string;
}

interface PortDto {
  id: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
  role: string;
}

const MAJOR_AIRPORTS = [
  { code: 'ALG', name: 'مطار هواري بومدين — الجزائر', lat: 36.691, lng: 3.215 },
  { code: 'ORN', name: 'مطار أحمد بن بلة — وهران', lat: 35.6239, lng: -0.6212 },
  { code: 'CZL', name: 'مطار محمد بوضياف — قسنطينة', lat: 36.276, lng: 6.6203 },
  { code: 'AAE', name: 'مطار رابح بيطاط — عنابة', lat: 36.8222, lng: 7.8092 },
  { code: 'TEE', name: 'مطار الشيخ العربي التبسي — تبسة', lat: 35.4316, lng: 8.1207 },
  { code: 'JED', name: 'مطار الملك عبدالعزيز — جدة', lat: 21.6796, lng: 39.1565 },
  { code: 'MED', name: 'مطار الأمير محمد — المدينة المنورة', lat: 24.5534, lng: 39.7051 },
  { code: 'DXB', name: 'مطار دبي الدولي', lat: 25.2532, lng: 55.3657 },
];

export const AirSeaTrackerView: React.FC<AirSeaTrackerViewProps> = ({
  language,
  initialLat = 36.7538,
  initialLng = 3.0588,
}) => {
  const mapElRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const [mode, setMode] = useState<'all' | 'air' | 'sea'>('all');
  const [center, setCenter] = useState<[number, number]>([initialLat, initialLng]);
  const [flights, setFlights] = useState<FlightDto[]>([]);
  const [flightsLive, setFlightsLive] = useState(false);
  const [vessels, setVessels] = useState<VesselDto[]>([]);
  const [ports, setPorts] = useState<PortDto[]>([]);
  const [seaState, setSeaState] = useState<{ waveHeightM: number; wavePeriodS: number; waveDirectionDeg: number }>({
    waveHeightM: 1.1,
    wavePeriodS: 6.2,
    waveDirectionDeg: 315,
  });
  const [marineLive, setMarineLive] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchRadarData = async (lat: number, lng: number) => {
    setLoading(true);
    try {
      const [fResp, mResp] = await Promise.all([
        fetch(`/api/tracker/flights?lat=${lat}&lng=${lng}`),
        fetch(`/api/tracker/marine?lat=${lat}&lng=${lng}`),
      ]);
      if (fResp.ok) {
        const fd = (await fResp.json()) as { flights: FlightDto[]; isLive: boolean };
        setFlights(fd.flights || []);
        setFlightsLive(Boolean(fd.isLive));
      }
      if (mResp.ok) {
        const md = (await mResp.json()) as {
          vessels: VesselDto[];
          ports: PortDto[];
          seaState: { waveHeightM: number; wavePeriodS: number; waveDirectionDeg: number };
          isLive: boolean;
        };
        setVessels(md.vessels || []);
        setPorts(md.ports || []);
        if (md.seaState) setSeaState(md.seaState);
        setMarineLive(Boolean(md.isLive));
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchRadarData(center[0], center[1]);
  }, [center[0], center[1]]);

  useEffect(() => {
    const el = mapElRef.current;
    if (!el || mapRef.current) return;
    const map = L.map(el, {
      touchZoom: true,
      dragging: true,
      scrollWheelZoom: true,
      doubleClickZoom: true,
      bounceAtZoomLimits: false,
      zoomControl: true,
    }).setView(center, 5);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap',
      maxZoom: 18,
    }).addTo(map);
    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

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
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const group = layerGroupRef.current;
    if (!group) return;
    group.clearLayers();

    // Maritime Corridor Polyline (Gibraltar -> Algiers -> Suez -> Jeddah)
    if (mode !== 'air') {
      L.polyline(
        [
          [35.95, -5.5],
          [36.9, 1.5],
          [37.2, 6.0],
          [36.5, 12.2],
          [31.3, 32.3],
          [27.5, 34.2],
          [21.5, 39.1],
        ],
        { color: '#0284c7', weight: 2.5, dashArray: '6 6', opacity: 0.65 }
      ).addTo(group);

      ports.forEach((p) => {
        const icon = L.divIcon({
          className: 'port-pin',
          html: `<div style="width:14px;height:14px;border-radius:999px;background:#0f766e;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.4)"></div>`,
          iconSize: [14, 14],
          iconAnchor: [7, 7],
        });
        L.marker([p.lat, p.lng], { icon })
          .addTo(group)
          .bindPopup(`<b>⚓ ${p.name}</b><br/>${p.country} — ${p.role}`);
      });

      vessels.forEach((v) => {
        const icon = L.divIcon({
          className: 'ship-pin',
          html: `<div style="transform:rotate(${v.heading}deg);width:26px;height:26px;border-radius:999px;background:#0369a1;color:#fff;border:2px solid #fde68a;display:flex;align-items:center;justify-content:center;font-size:13px;box-shadow:0 2px 8px rgba(0,0,0,.45)">🚢</div>`,
          iconSize: [26, 26],
          iconAnchor: [13, 13],
        });
        L.marker([v.lat, v.lng], { icon })
          .addTo(group)
          .bindPopup(`<b>${v.name}</b><br/>${v.route}<br/>السرعة: ${v.speedKnots} عقدة`);
      });
    }

    if (mode !== 'sea') {
      flights.forEach((f) => {
        const icon = L.divIcon({
          className: 'flight-pin',
          html: `<div style="transform:rotate(${f.heading}deg);width:26px;height:26px;border-radius:999px;background:#f59e0b;color:#0f172a;border:2px solid #fff;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:900;box-shadow:0 2px 8px rgba(0,0,0,.45)">✈</div>`,
          iconSize: [26, 26],
          iconAnchor: [13, 13],
        });
        L.marker([f.lat, f.lng], { icon })
          .addTo(group)
          .bindPopup(`<b>✈ ${f.callsign}</b><br/>${f.routeLabel || f.originCountry}<br/>الارتفاع: ${f.altitudeM} م · ${f.velocityKmh} كم/س`);
      });
    }
  }, [mode, flights, vessels, ports]);

  const airRatioLabel = useMemo(
    () =>
      flightsLive
        ? language === 'fr'
          ? 'Radar OpenSky en direct'
          : 'رادار OpenSky مباشر'
        : language === 'fr'
        ? 'Trajectoires aériennes de référence'
        : 'بيانات مسارات جوية مرجعية',
    [flightsLive, language]
  );

  return (
    <section className="space-y-5">
      {/* Header & Mode Switcher */}
      <div
        className="rounded-3xl p-5 sm:p-6 space-y-4"
        style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', boxShadow: 'var(--shadow-card)' }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold" style={{ color: '#1d4ed8' }}>
              <Compass className="w-4 h-4" />
              <span>
                {language === 'fr'
                  ? 'Navigation Aérienne & Maritime en Direct'
                  : language === 'ar'
                  ? 'الملاحة الجوية والبحرية المباشرة'
                  : 'Live Air & Sea Navigation Radar'}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
              {language === 'fr'
                ? 'Radar des Vols Aériens & Trafic Maritime'
                : language === 'ar'
                ? 'رادار الرحلات الجوية والبحرية وحركة الملاحة'
                : 'Flight & Maritime Navigation Tracker'}
            </h1>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
              {airRatioLabel} ·{' '}
              {marineLive
                ? language === 'fr'
                  ? 'État de la mer en direct'
                  : 'حالة البحر حية'
                : language === 'fr'
                ? 'Corridors Méditerranée & Mer Rouge'
                : 'ممرات المتوسط والبحر الأحمر'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => void fetchRadarData(center[0], center[1])}
              className="min-h-[40px] px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
              <span>{language === 'fr' ? 'Actualiser Radar' : language === 'ar' ? 'تحديث الرادار' : 'Refresh Radar'}</span>
            </button>
            <a
              href={`https://www.flightradar24.com/${center[0].toFixed(2)},${center[1].toFixed(2)}/6`}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
              style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
            >
              <Plane className="w-3.5 h-3.5" />
              <span>Flightradar24</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href={`https://www.marinetraffic.com/en/ais/home/centerx:${center[1].toFixed(2)}/centery:${center[0].toFixed(2)}/zoom:6`}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
              style={{ backgroundColor: 'var(--accent-soft)', color: '#0369a1' }}
            >
              <Ship className="w-3.5 h-3.5" />
              <span>MarineTraffic</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            {(
              [
                { id: 'all', label: language === 'fr' ? 'Air & Mer Ensemble' : 'الملاحة الجوية والبحرية معاً' },
                { id: 'air', label: `${language === 'fr' ? 'Vols Aériens' : 'الرحلات الجوية'} (${formatDigits(flights.length)})` },
                { id: 'sea', label: `${language === 'fr' ? 'Navires & Ports' : 'السفن والموانئ'} (${formatDigits(vessels.length)})` },
              ] as const
            ).map((tab) => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMode(tab.id)}
                  className="min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap"
                  style={{
                    backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                    color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div
            className="rounded-xl px-3.5 py-2 flex items-center gap-3 text-xs font-bold"
            style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
          >
            <Waves className="w-4 h-4 text-sky-500" />
            <span>{language === 'fr' ? 'Vagues:' : 'ارتفاع الموج:'} {formatDigits(seaState.waveHeightM)} {language === 'fr' ? 'm' : 'م'}</span>
            <span className="opacity-65">|</span>
            <span>{language === 'fr' ? 'Période:' : 'فترة الموج:'} {formatDigits(seaState.wavePeriodS)} {language === 'fr' ? 's' : 'ث'}</span>
          </div>
        </div>
      </div>

      {/* Live Radar Map */}
      <div className="rounded-3xl overflow-hidden" style={{ border: '1.5px solid var(--border-subtle)', boxShadow: 'var(--shadow-card)' }}>
        <div ref={mapElRef} dir="ltr" className="w-full h-[360px] sm:h-[420px] z-0" />
      </div>

      {/* Flights & Vessels Split Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {mode !== 'sea' && (
          <div
            className="rounded-3xl p-5 space-y-3"
            style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
          >
            <h2 className="text-base font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <Plane className="w-4 h-4 text-amber-500" />
              <span>حركة الطائرات والرحلات الجوية ({formatDigits(flights.length)})</span>
            </h2>
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {flights.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => mapRef.current?.setView([f.lat, f.lng], 8)}
                  className="w-full rounded-2xl p-3 flex items-center justify-between gap-2 text-start cursor-pointer"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
                >
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-black" style={{ color: 'var(--text-primary)' }}>
                      ✈ {f.callsign} · <span className="font-semibold text-xs">{f.routeLabel || f.originCountry}</span>
                    </div>
                    <div className="text-[11px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                      الارتفاع: {formatDigits(f.altitudeM)} م · السرعة: {formatDigits(f.velocityKmh)} كم/س · الاتجاه: {formatDigits(f.heading)}°
                    </div>
                  </div>
                  <MapPin className="w-4 h-4 text-amber-500 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}

        {mode !== 'air' && (
          <div
            className="rounded-3xl p-5 space-y-3"
            style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
          >
            <h2 className="text-base font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <Ship className="w-4 h-4 text-sky-600" />
              <span>الرحلات البحرية والبواخر ({formatDigits(vessels.length)})</span>
            </h2>
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {vessels.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => mapRef.current?.setView([v.lat, v.lng], 8)}
                  className="w-full rounded-2xl p-3 flex items-center justify-between gap-2 text-start cursor-pointer"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
                >
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                      🚢 {v.name}
                    </div>
                    <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                      {v.route} · السرعة: {formatDigits(v.speedKnots)} عقدة ({v.type})
                    </div>
                  </div>
                  <Anchor className="w-4 h-4 text-sky-600 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Airports & Ports Quick Focus Directory */}
      <div
        className="rounded-3xl p-5 space-y-3"
        style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
      >
        <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
          المطارات والموانئ الرئيسية (انقر للانتقال في الرادار)
        </h3>
        <div className="flex flex-wrap gap-2">
          {MAJOR_AIRPORTS.map((ap) => (
            <button
              key={ap.code}
              type="button"
              onClick={() => {
                setCenter([ap.lat, ap.lng]);
                mapRef.current?.setView([ap.lat, ap.lng], 7);
              }}
              className="px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
            >
              <Plane className="w-3.5 h-3.5 text-amber-500" />
              <span>{ap.name}</span>
            </button>
          ))}
          {ports.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setCenter([p.lat, p.lng]);
                mapRef.current?.setView([p.lat, p.lng], 7);
              }}
              className="px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
            >
              <Anchor className="w-3.5 h-3.5 text-sky-600" />
              <span>{p.name}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
