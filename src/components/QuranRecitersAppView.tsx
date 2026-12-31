import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Headphones,
  Heart,
  Loader2,
  Pause,
  Play,
  Radio,
  Search,
  SkipBack,
  SkipForward,
  Volume2,
  X,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits, stripTashkeel } from '../data/adhkar';
import { SURAH_LIST } from '../data/quran';
import { getEffectiveVolume, subscribeAudioVolume } from '../utils/audioVolume';

interface WorldReciterEntry {
  id: number | string;
  name: string;
  country?: string;
  moshafName: string;
  riwayahKey?: string;
  serverUrl: string;
}

const ARABIC_ALPHABET = [
  'الكل', 'أ', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ذ', 'ر', 'ز',
  'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ع', 'غ', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'ه', 'و', 'ي',
];

function stripReciterHonorific(name: string): string {
  return name
    .replace(/[\u200B-\u200F\u202A-\u202E\uFEFF]/g, '')
    .replace(/^(?:(?:الشيخ|القارئ|الإمام|الدكتور|فضيلة)\s+)+/u, '')
    .trim();
}

function getReciterArabicInitial(name: string): string {
  const clean = stripTashkeel(stripReciterHonorific(name));
  return clean.charAt(0).replace(/[أإآا]/g, 'أ').replace(/ة/g, 'ه');
}

const RIWAYAT_FILTERS = [
  { id: 'all', ar: 'جميع الروايات (10)' },
  { id: 'hafs', ar: 'حفص عن عاصم' },
  { id: 'warsh', ar: 'ورش عن نافع' },
  { id: 'qalun', ar: 'قالون عن نافع' },
  { id: 'duri', ar: 'الدوري عن أبي عمرو' },
  { id: 'susi', ar: 'السوسي عن أبي عمرو' },
  { id: 'shubah', ar: 'شعبة عن عاصم' },
  { id: 'khalaf', ar: 'خلف عن حمزة' },
  { id: 'khallad', ar: 'خلاد عن حمزة' },
  { id: 'hisham', ar: 'هشام عن ابن عامر' },
  { id: 'bazzi', ar: 'البزي عن ابن كثير' },
];

export const QuranRecitersAppView: React.FC<{ language: Language }> = ({ language }) => {
  const [reciters, setReciters] = useState<WorldReciterEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLetter, setSelectedLetter] = useState('الكل');
  const [selectedRiwayah, setSelectedRiwayah] = useState('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('maalem_favorite_reciters_400');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [activeReciter, setActiveReciter] = useState<WorldReciterEntry | null>(null);
  const [selectedSurah, setSelectedSurah] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playError, setPlayError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    fetch('/api/quran/reciters')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { reciters?: WorldReciterEntry[] } | null) => {
        if (!mounted) return;
        const list = Array.isArray(data?.reciters) ? data.reciters : [];
        setReciters(list);
        if (list.length > 0) setActiveReciter((prev) => prev ?? list[0]);
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    return subscribeAudioVolume(() => {
      if (audioRef.current) {
        const vol = getEffectiveVolume('quranAdhkar');
        audioRef.current.volume = vol;
        audioRef.current.muted = vol <= 0.001;
      }
    });
  }, []);

  const toggleFavorite = (id: string) => {
    setFavoriteIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem('maalem_favorite_reciters_400', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const normalizedFiltered = useMemo(() => {
    const q = stripTashkeel(searchQuery.trim()).toLowerCase();
    return reciters.filter((r) => {
      if (favoritesOnly && !favoriteIds.includes(String(r.id))) return false;
      if (selectedRiwayah !== 'all' && (r.riwayahKey || 'hafs') !== selectedRiwayah) return false;
      if (selectedLetter !== 'الكل') {
        if (getReciterArabicInitial(r.name) !== selectedLetter) return false;
      }
      if (!q) return true;
      return stripTashkeel(`${r.name} ${r.moshafName} ${r.country || ''}`).toLowerCase().includes(q);
    });
  }, [reciters, searchQuery, selectedLetter, selectedRiwayah, favoritesOnly, favoriteIds]);

  const playSurah = (rec: WorldReciterEntry | null, surahNum: number) => {
    if (!rec) return;
    setActiveReciter(rec);
    setSelectedSurah(surahNum);
    setPlayError(null);
    const padded = String(surahNum).padStart(3, '0');
    const base = rec.serverUrl.endsWith('/') ? rec.serverUrl : `${rec.serverUrl}/`;
    const url = `${base}${padded}.mp3`;
    if (audioRef.current) {
      audioRef.current.src = url;
      const vol = getEffectiveVolume('quranAdhkar');
      audioRef.current.volume = vol;
      audioRef.current.muted = vol <= 0.001;
      void audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          setIsPlaying(false);
          setPlayError(language === 'ar' ? 'تعذر تشغيل السورة لهذا القارئ حالياً.' : 'Unable to stream Surah.');
        });
    }
  };

  const activeSurahMeta = SURAH_LIST.find((s) => s.number === selectedSurah) ?? SURAH_LIST[0];

  return (
    <section className="space-y-5">
      {/* Header Banner */}
      <div
        className="rounded-3xl p-5 sm:p-6 text-white space-y-2"
        style={{
          background: 'linear-gradient(135deg, #0D2F2A 0%, #104E46 58%, #8F6B28 100%)',
          boxShadow: '0 14px 36px rgba(10, 35, 30, 0.25)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-xs flex items-center justify-center">
              <Headphones className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <h2 className="font-arabic-serif text-xl sm:text-2xl font-bold">
                {language === 'ar' ? 'مقرئو القرآن الكريم (٤٠٠ قارئ)' : '400 Quran Reciters Studio'}
              </h2>
              <p className="text-xs text-white/80">
                {language === 'ar'
                  ? `تصفح مرتب أبجدياً (${formatDigits(reciters.length)} قارئ) مع الروايات العشر وتشغيل السور كاملة`
                  : `${reciters.length} reciters indexed alphabetically across 10 Riwayat`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setFavoritesOnly((v) => !v)}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: favoritesOnly ? '#F59E0B' : 'rgba(255,255,255,0.16)',
              color: favoritesOnly ? '#0F172A' : '#FFFFFF',
            }}
          >
            <Heart className={`w-4 h-4 ${favoritesOnly ? 'fill-current' : ''}`} />
            <span>{language === 'ar' ? `المفضلة (${formatDigits(favoriteIds.length)})` : `Favorites (${favoriteIds.length})`}</span>
          </button>
        </div>
      </div>

      {/* Persistent Active Reciter Player Card */}
      {activeReciter && (
        <div
          className="rounded-3xl p-4 sm:p-5 space-y-3"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1.5px solid var(--accent-gold)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span
                className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
              >
                <Radio className={`w-5 h-5 ${isPlaying ? 'animate-pulse' : ''}`} />
              </span>
              <div className="min-w-0">
                <div className="text-sm sm:text-base font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                  {activeReciter.name}
                </div>
                <div className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                  {activeReciter.moshafName} · سورة {activeSurahMeta.nameAr}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => playSurah(activeReciter, selectedSurah > 1 ? selectedSurah - 1 : 114)}
                aria-label="Previous Surah"
                className="w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
              >
                <SkipForward className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (isPlaying) {
                    audioRef.current?.pause();
                    setIsPlaying(false);
                  } else {
                    playSurah(activeReciter, selectedSurah);
                  }
                }}
                className="min-h-[40px] px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{isPlaying ? (language === 'ar' ? 'إيقاف مؤقت' : 'Pause') : language === 'ar' ? 'تشغيل السورة' : 'Play Surah'}</span>
              </button>
              <button
                type="button"
                onClick={() => playSurah(activeReciter, selectedSurah < 114 ? selectedSurah + 1 : 1)}
                aria-label="Next Surah"
                className="w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
              >
                <SkipBack className="w-4 h-4" />
              </button>
            </div>
          </div>

          <audio
            ref={audioRef}
            controls
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={() => playSurah(activeReciter, selectedSurah < 114 ? selectedSurah + 1 : 1)}
            className="w-full h-10 rounded-xl"
          />

          {/* Horizontal Quick 114-Surah Selector Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {SURAH_LIST.map((s) => {
              const active = s.number === selectedSurah;
              return (
                <button
                  key={`rs-${s.number}`}
                  type="button"
                  onClick={() => playSurah(activeReciter, s.number)}
                  className="shrink-0 px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--accent-gold)' : 'var(--bg-surface-alt)',
                    color: active ? '#0F172A' : 'var(--text-primary)',
                    border: `1px solid ${active ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
                  }}
                >
                  <BookOpen className="w-3 h-3" />
                  <span>{formatDigits(s.number)}. {s.nameAr}</span>
                </button>
              );
            })}
          </div>

          {playError && <p className="text-xs text-rose-500 font-semibold">{playError}</p>}
        </div>
      )}

      {/* Search + Riwayat + Arabic Alphabet A-Z Filter Bar */}
      <div
        className="rounded-3xl p-4 sm:p-5 space-y-3"
        style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
      >
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={language === 'ar' ? 'ابحث باسم القارئ أو الرواية من بين ٤٠٠ قارئ...' : 'Search 400 reciters...'}
              className="w-full min-h-[42px] ps-9 pe-9 rounded-2xl text-xs sm:text-sm outline-none"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute top-1/2 -translate-y-1/2 end-3"
                style={{ color: 'var(--text-muted)' }}
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <select
            aria-label={language === 'ar' ? 'تصفية حسب الرواية' : 'Filter by Riwayah'}
            value={selectedRiwayah}
            onChange={(e) => setSelectedRiwayah(e.target.value)}
            className="min-h-[42px] px-3 rounded-2xl text-xs font-bold outline-none"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {RIWAYAT_FILTERS.map((rw) => (
              <option key={rw.id} value={rw.id}>
                {rw.ar}
              </option>
            ))}
          </select>
        </div>

        {/* Full Arabic Alphabetical Order Index */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-bold" style={{ color: 'var(--accent-gold)' }}>
            {language === 'ar' ? 'الفهرس الأبجدي العربي للقراء (أ - ي):' : 'Arabic Alphabetical Index:'}
          </div>
          <div className="flex flex-wrap gap-1">
            {ARABIC_ALPHABET.map((letter) => {
              const active = selectedLetter === letter;
              return (
                <button
                  key={`ab-${letter}`}
                  type="button"
                  onClick={() => setSelectedLetter(letter)}
                  className="min-w-[30px] h-8 px-2 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                    color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                    border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                  }}
                >
                  {letter}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Reciters Grid */}
      {loading ? (
        <div className="py-16 text-center space-y-2">
          <Loader2 className="w-7 h-7 animate-spin mx-auto" style={{ color: 'var(--accent-primary)' }} />
          <p className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            {language === 'ar' ? 'جاري تحميل قائمة ٤٠٠ قارئ مرتبة أبجدياً...' : 'Loading 400 reciters...'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {normalizedFiltered.map((rec) => {
            const isSel = activeReciter?.id === rec.id;
            const isFav = favoriteIds.includes(String(rec.id));
            const initial = stripReciterHonorific(rec.name).slice(0, 1) || 'ق';
            return (
              <div
                key={`${rec.id}-${rec.moshafName}`}
                className="rounded-2xl p-4 flex flex-col justify-between gap-3 transition-all"
                style={{
                  backgroundColor: isSel ? 'var(--gold-soft)' : 'var(--bg-surface)',
                  border: `1.5px solid ${isSel ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span
                      className="w-10 h-10 rounded-xl flex items-center justify-center font-arabic-serif text-base font-bold shrink-0"
                      style={{
                        backgroundColor: isSel ? 'var(--accent-gold)' : 'var(--bg-surface-alt)',
                        color: isSel ? '#0F172A' : 'var(--accent-primary)',
                      }}
                    >
                      {initial}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-arabic-serif text-sm sm:text-base font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                        {rec.name}
                      </h3>
                      <p className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                        {rec.moshafName}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(String(rec.id))}
                    aria-label="Favorite reciter"
                    className="p-1.5 rounded-lg cursor-pointer"
                    style={{ color: isFav ? '#EF4444' : 'var(--text-muted)' }}
                  >
                    <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => playSurah(rec, selectedSurah)}
                  className="w-full min-h-[38px] px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  style={{
                    backgroundColor: isSel ? 'var(--accent-gold)' : 'var(--accent-primary)',
                    color: isSel ? '#0F172A' : 'var(--accent-contrast)',
                  }}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{language === 'ar' ? `استماع (سورة ${activeSurahMeta.nameAr})` : 'Play Surah'}</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
