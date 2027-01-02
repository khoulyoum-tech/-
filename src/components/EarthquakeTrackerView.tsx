import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Clock,
  Globe,
  MapPin,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { formatDigits } from '../data/adhkar';

interface QuakeEvent {
  id: string;
  mag: number;
  place: string;
  timeMs: number;
  lat: number;
  lng: number;
  depthKm: number;
  source: 'USGS' | 'EMSC';
  url?: string;
}

interface FeltReport {
  id: string;
  region: string;
  intensity: number;
  note: string;
  time: string;
}

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function formatAgoAr(timeMs: number): string {
  const diffMin = Math.max(1, Math.round((Date.now() - timeMs) / 60000));
  if (diffMin < 60) return `من قبل ${formatDigits(diffMin)} دقيقة`;
  const h = Math.floor(diffMin / 60);
  const m = diffMin % 60;
  if (h < 24) return `من قبل ${formatDigits(h)} ساعة ${formatDigits(m)} دقيقة`;
  const d = Math.floor(h / 24);
  return `من قبل ${formatDigits(d)} يوم`;
}

function magBadgeStyle(mag: number): { bg: string; color: string } {
  if (mag >= 6) return { bg: '#DC2626', color: '#FFFFFF' };
  if (mag >= 5) return { bg: '#EA580C', color: '#FFFFFF' };
  if (mag >= 4) return { bg: '#65A30D', color: '#FFFFFF' };
  return { bg: '#84CC16', color: '#0F172A' };
}

export const EarthquakeTrackerView: React.FC<{ onBack?: () => void }> = () => {
  const [tab, setTab] = useState<'local' | 'list' | 'safety'>('local');
  const [regionFilter, setRegionFilter] = useState<'all' | 'mediterranean' | 'strong'>('all');
  const [events, setEvents] = useState<QuakeEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [selected, setSelected] = useState<QuakeEvent | null>(null);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number }>({
    lat: 35.4042, // Tebessa / Algeria default
    lng: 8.1242,
  });
  const [feltModalOpen, setFeltModalOpen] = useState(false);
  const [feltIntensity, setFeltIntensity] = useState(3);
  const [feltNote, setFeltNote] = useState('');
  const [feltReports, setFeltReports] = useState<FeltReport[]>(() => {
    try {
      const raw = localStorage.getItem('zad_felt_quake_reports_v1');
      return raw ? (JSON.parse(raw) as FeltReport[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => undefined,
        { timeout: 5000 }
      );
    }
  }, []);

  const fetchLiveQuakes = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    const merged: QuakeEvent[] = [];
    try {
      const [usgsRes, emscRes] = await Promise.allSettled([
        fetch('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson'),
        fetch('https://www.seismicportal.eu/fdsnws/event/1/query?format=json&limit=40&minmag=2.5'),
      ]);
      if (usgsRes.status === 'fulfilled' && usgsRes.value.ok) {
        const json = (await usgsRes.value.json()) as {
          features?: Array<{
            id: string;
            properties: { mag: number; place: string; time: number; url?: string };
            geometry: { coordinates: [number, number, number] };
          }>;
        };
        for (const f of json.features || []) {
          if (!f.geometry?.coordinates || typeof f.properties?.mag !== 'number') continue;
          merged.push({
            id: `usgs-${f.id}`,
            mag: Number(f.properties.mag.toFixed(1)),
            place: f.properties.place || 'منطقة غير محددة',
            timeMs: f.properties.time || Date.now(),
            lng: f.geometry.coordinates[0],
            lat: f.geometry.coordinates[1],
            depthKm: Math.round(Math.abs(f.geometry.coordinates[2] || 10)),
            source: 'USGS',
            url: f.properties.url,
          });
        }
      }
      if (emscRes.status === 'fulfilled' && emscRes.value.ok) {
        const json = (await emscRes.value.json()) as {
          features?: Array<{
            id?: string;
            properties: { mag: number; flynn_region?: string; time: string; depth?: number };
            geometry: { coordinates: [number, number, number?] };
          }>;
        };
        for (const f of json.features || []) {
          if (!f.geometry?.coordinates || typeof f.properties?.mag !== 'number') continue;
          merged.push({
            id: `emsc-${f.id || Math.random()}`,
            mag: Number(f.properties.mag.toFixed(1)),
            place: f.properties.flynn_region || 'حوض البحر المتوسط',
            timeMs: Date.parse(f.properties.time) || Date.now(),
            lng: f.geometry.coordinates[0],
            lat: f.geometry.coordinates[1],
            depthKm: Math.round(Math.abs(f.properties.depth || f.geometry.coordinates[2] || 10)),
            source: 'EMSC',
          });
        }
      }
      merged.sort((a, b) => b.timeMs - a.timeMs);
      if (merged.length === 0) {
        setErrorMsg('تعذر جلب بيانات الزلازل المباشرة حالياً — تحقق من اتصال الإنترنت.');
      } else {
        setEvents(merged.slice(0, 80));
      }
    } catch {
      setErrorMsg('حدث خطأ في الاتصال برصد الزلازل العالمي.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchLiveQuakes();
  }, [fetchLiveQuakes]);

  const filtered = useMemo(() => {
    return events.filter((q) => {
      if (regionFilter === 'strong') return q.mag >= 4.5;
      if (regionFilter === 'mediterranean') {
        return q.lat >= 28 && q.lat <= 46 && q.lng >= -12 && q.lng <= 38;
      }
      return true;
    });
  }, [events, regionFilter]);

  const submitFeltReport = () => {
    const next: FeltReport = {
      id: String(Date.now()),
      region: `${userCoords.lat.toFixed(2)}°N, ${userCoords.lng.toFixed(2)}°E`,
      intensity: feltIntensity,
      note: feltNote.trim() || 'شعور بهزة أرضية في موقعي',
      time: new Date().toLocaleString('en-GB'),
    };
    const updated = [next, ...feltReports].slice(0, 20);
    setFeltReports(updated);
    try {
      localStorage.setItem('zad_felt_quake_reports_v1', JSON.stringify(updated));
    } catch {
      // ignore
    }
    setFeltNote('');
    setFeltModalOpen(false);
  };

  return (
    <div className="space-y-4 pb-20" dir="rtl">
      {/* Header matching LastQuake EMSC-CSEM style */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-red-200 dark:border-red-900/50 p-4 shadow-sm flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-full bg-red-600 text-white flex flex-col items-center justify-center font-black text-[9px] leading-tight shrink-0 shadow">
            <span>CSEM</span>
            <span>EMSC</span>
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white truncate">
              راصد الزلازل المباشر
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              بيانات حية من USGS و EMSC-CSEM ({formatDigits(events.length)} هزة)
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void fetchLiveQuakes()}
          className="h-10 px-3 rounded-xl bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-300 border border-red-200 dark:border-red-800 flex items-center gap-1.5 text-xs font-extrabold cursor-pointer shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>تحديث</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-3 gap-2">
        {(
          [
            { id: 'local', label: 'محلي وخريطة', icon: MapPin },
            { id: 'list', label: 'قوائم الزلازل', icon: Globe },
            { id: 'safety', label: 'إرشادات السلامة', icon: ShieldCheck },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`min-h-[44px] px-2 rounded-2xl border text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition ${
                active
                  ? 'bg-red-600 text-white border-red-600 shadow'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {errorMsg && (
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 p-3 text-xs font-bold text-amber-800 dark:text-amber-200">
          {errorMsg}
        </div>
      )}

      {tab === 'local' && (
        <>
          {/* Significant Earthquakes Horizontal Cards */}
          <div className="space-y-2">
            <h3 className="text-sm font-extrabold text-red-600 dark:text-red-400">زلازل مؤثرة</h3>
            <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
              {filtered.slice(0, 12).map((q) => {
                const st = magBadgeStyle(q.mag);
                const dist = haversineKm(userCoords.lat, userCoords.lng, q.lat, q.lng);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setSelected(q)}
                    className="w-[215px] shrink-0 text-right rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden cursor-pointer hover:shadow-md transition"
                  >
                    <div
                      className="px-3 py-2 flex items-center justify-between font-black text-2xl tabular-nums"
                      style={{ backgroundColor: st.bg, color: st.color }}
                    >
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/20 text-white">
                        {q.source}
                      </span>
                      <span>{formatDigits(q.mag.toFixed(1))}</span>
                    </div>
                    <div className="p-3 space-y-1.5">
                      <div className="text-xs font-extrabold text-slate-900 dark:text-white line-clamp-2 min-h-[32px]">
                        {q.place}
                      </div>
                      <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                        <Clock className="w-3.5 h-3.5 text-red-500 shrink-0" />
                        <span className="truncate">{formatAgoAr(q.timeMs)}</span>
                      </div>
                      <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                        <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
                        <span className="tabular-nums">{formatDigits(dist.toLocaleString('en-US'))} كم</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Comprehensive World Seismic Map (Offline-capable equirectangular SVG map with live quake pins) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-red-600 dark:text-red-400">خريطة شاملة</h3>
              <div className="flex gap-1 text-[10.5px]">
                {(
                  [
                    { id: 'all', label: 'العالم' },
                    { id: 'mediterranean', label: 'الجزائر والمتوسط' },
                    { id: 'strong', label: '+4.5' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setRegionFilter(f.id)}
                    className={`px-2 py-1 rounded-lg font-bold cursor-pointer border ${
                      regionFilter === f.id
                        ? 'bg-red-600 text-white border-red-600'
                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative rounded-3xl overflow-hidden border border-slate-300 dark:border-slate-700 shadow-md bg-[#0a2a47]">
              <svg viewBox="0 0 360 180" className="w-full h-auto block">
                <defs>
                  <linearGradient id="oceanGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0e3a5f" />
                    <stop offset="100%" stopColor="#071f36" />
                  </linearGradient>
                </defs>
                <rect width="360" height="180" fill="url(#oceanGrad)" />
                {/* Subtle graticule */}
                {[-60, -30, 0, 30, 60].map((lat) => (
                  <line key={`lat${lat}`} x1="0" y1={90 - lat} x2="360" y2={90 - lat} stroke="rgba(255,255,255,0.08)" strokeWidth="0.4" />
                ))}
                {[-120, -60, 0, 60, 120].map((lng) => (
                  <line key={`lng${lng}`} x1={180 + lng} y1="0" x2={180 + lng} y2="180" stroke="rgba(255,255,255,0.08)" strokeWidth="0.4" />
                ))}
                {/* Stylized continents */}
                <g fill="#2b5a41" stroke="#4ade80" strokeOpacity="0.25" strokeWidth="0.5">
                  {/* North America */}
                  <path d="M25,20 L95,22 L115,48 L95,72 L78,84 L62,72 L42,56 Z" />
                  {/* South America */}
                  <path d="M98,95 L125,102 L132,128 L112,162 L98,145 L92,115 Z" />
                  {/* Europe */}
                  <path d="M168,26 L218,24 L225,48 L195,52 L172,48 Z" />
                  {/* Africa */}
                  <path d="M168,56 L212,56 L228,82 L214,132 L192,135 L178,100 L164,78 Z" />
                  {/* Asia */}
                  <path d="M220,24 L315,28 L325,68 L285,84 L250,82 L222,56 Z" />
                  {/* Australia */}
                  <path d="M285,116 L326,118 L330,142 L292,146 Z" />
                </g>
                {/* User Location Pin */}
                <circle
                  cx={180 + userCoords.lng}
                  cy={90 - userCoords.lat}
                  r="3.2"
                  fill="#38bdf8"
                  stroke="#fff"
                  strokeWidth="1"
                />
                {/* Live Quake Markers */}
                {filtered.map((q) => {
                  const cx = 180 + q.lng;
                  const cy = 90 - q.lat;
                  const r = Math.max(2.2, (q.mag - 1.5) * 2.1);
                  const fill = q.mag >= 6 ? '#ef4444' : q.mag >= 5 ? '#f97316' : q.mag >= 4 ? '#eab308' : '#a3e635';
                  return (
                    <circle
                      key={q.id}
                      cx={cx}
                      cy={cy}
                      r={r}
                      fill={fill}
                      fillOpacity="0.72"
                      stroke="#fff"
                      strokeWidth="0.4"
                      className="cursor-pointer"
                      onClick={() => setSelected(q)}
                    />
                  );
                })}
              </svg>
              <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/60 text-[9.5px] text-white font-bold">
                موقعك (نقطة زرقاء) · انقر أي دائرة لعرض التفاصيل
              </div>
            </div>
          </div>

          {/* User Felt Reports & Big Red Pill Button */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-sm font-extrabold text-red-600 dark:text-red-400">زلازلي وبلاغاتي</div>
              <div className="text-xs text-slate-600 dark:text-slate-300">
                {feltReports.length === 0
                  ? 'ليس لديكم بلاغات زلازل محفوظة'
                  : `لديك ${formatDigits(feltReports.length)} بلاغ محفوظ (آخرها شدة ${formatDigits(feltReports[0].intensity)}/10)`}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setFeltModalOpen(true)}
              className="min-h-[48px] px-6 rounded-full bg-red-600 hover:bg-red-700 text-white font-extrabold text-sm shadow-lg inline-flex items-center gap-2 cursor-pointer"
            >
              <Activity className="w-5 h-5" />
              <span>شعرت بزلزال</span>
            </button>
          </div>
        </>
      )}

      {tab === 'list' && (
        <div className="space-y-2">
          {filtered.map((q) => {
            const st = magBadgeStyle(q.mag);
            const dist = haversineKm(userCoords.lat, userCoords.lng, q.lat, q.lng);
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setSelected(q)}
                className="w-full text-right rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 flex items-center gap-3 cursor-pointer"
              >
                <div
                  className="w-12 h-12 rounded-2xl font-black text-base tabular-nums flex items-center justify-center shrink-0"
                  style={{ backgroundColor: st.bg, color: st.color }}
                >
                  {formatDigits(q.mag.toFixed(1))}
                </div>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white truncate">
                    {q.place}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {formatAgoAr(q.timeMs)} · عمق {formatDigits(q.depthKm)} كم · {formatDigits(dist.toLocaleString('en-US'))} كم منك
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {tab === 'safety' && (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3 text-sm leading-relaxed">
          <h3 className="font-extrabold text-red-600 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            <span>ماذا تفعل أثناء وبعد الزلزال؟</span>
          </h3>
          <ul className="space-y-2 list-disc list-inside text-slate-700 dark:text-slate-200">
            <li><strong>انبطح، احتمِ، تمسّك:</strong> احتمِ أسفل طاولة متينة بعيداً عن النوافذ والزجاج والمكتبات المعلقة.</li>
            <li>تجنب المصاعد تماماً أثناء الهزة أو بعدها مباشرة.</li>
            <li>إذا كنت بالخارج: ابقَ في مكان مفتوح بعيداً عن المباني والأسلاك الكهربائية والأعمدة.</li>
            <li>بعد الهزة: تحقق من تسرب الغاز والكهرباء وكن مستعداً للهزات الارتدادية.</li>
            <li>أرقام الطوارئ في الجزائر: الحماية المدنية <strong>14</strong> أو <strong>1021</strong>.</li>
          </ul>
        </div>
      )}

      {/* Selected Quake Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-[9995] bg-black/70 flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 p-5 space-y-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <span
                  className="inline-block px-3 py-1 rounded-xl font-black text-lg tabular-nums"
                  style={magBadgeStyle(selected.mag)}
                >
                  {formatDigits(selected.mag.toFixed(1))} ريختر
                </span>
                <h4 className="font-extrabold text-base text-slate-900 dark:text-white">
                  {selected.place}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800">
                <div className="opacity-70">الوقت</div>
                <div className="font-bold">{formatAgoAr(selected.timeMs)}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800">
                <div className="opacity-70">العمق</div>
                <div className="font-bold">{formatDigits(selected.depthKm)} كم</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800">
                <div className="opacity-70">المسافة عنك</div>
                <div className="font-bold">
                  {formatDigits(haversineKm(userCoords.lat, userCoords.lng, selected.lat, selected.lng).toLocaleString('en-US'))} كم
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800">
                <div className="opacity-70">المصدر</div>
                <div className="font-bold">{selected.source}</div>
              </div>
            </div>
            {selected.url && (
              <a
                href={selected.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full text-center py-2.5 rounded-xl bg-red-600 text-white text-xs font-extrabold"
              >
                عرض التقرير الرسمي الكامل
              </a>
            )}
          </div>
        </div>
      )}

      {/* Felt Report Modal */}
      {feltModalOpen && (
        <div
          className="fixed inset-0 z-[9995] bg-black/70 flex items-center justify-center p-4"
          onClick={() => setFeltModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 p-5 space-y-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h4 className="font-extrabold text-red-600 text-base">الإبلاغ: شعرت بزلزال</h4>
              <button type="button" onClick={() => setFeltModalOpen(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold">شدة الشعور بالهزة: {formatDigits(feltIntensity)} / 10</label>
              <input
                type="range"
                min={1}
                max={10}
                value={feltIntensity}
                onChange={(e) => setFeltIntensity(Number(e.target.value))}
                className="w-full accent-red-600"
              />
            </div>
            <textarea
              rows={3}
              value={feltNote}
              onChange={(e) => setFeltNote(e.target.value)}
              placeholder="اكتب الولاية أو الحي ووصفاً قصيراً لما شعرت به..."
              className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm outline-none"
            />
            <button
              type="button"
              onClick={submitFeltReport}
              className="w-full py-3 rounded-xl bg-red-600 text-white font-extrabold text-sm cursor-pointer"
            >
              حفظ وإرسال البلاغ
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
