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
import { ImeSafeSearchInput } from './ImeSafeSearchInput';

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

const CURATED_WORLD_RECITERS: WorldReciterEntry[] = [
  { id: 'cur-yassin-dz', name: 'الشيخ ياسين الجزائري', country: 'الجزائر', moshafName: 'ورش عن نافع - مرتل', riwayahKey: 'warsh', serverUrl: 'https://server11.mp3quran.net/qari_yassen/' },
  { id: 'cur-omar-qazabri', name: 'الشيخ عمر القزابري', country: 'المغرب', moshafName: 'ورش عن نافع - مرتل', riwayahKey: 'warsh', serverUrl: 'https://server9.mp3quran.net/omar_warsh/' },
  { id: 'cur-uyoun-kushi', name: 'الشيخ العيون الكوشي', country: 'المغرب', moshafName: 'ورش عن نافع - مرتل', riwayahKey: 'warsh', serverUrl: 'https://server11.mp3quran.net/koshi/' },
  { id: 'cur-husary-hafs', name: 'الشيخ محمود خليل الحصري', country: 'مصر', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server13.mp3quran.net/husr/' },
  { id: 'cur-husary-warsh', name: 'الشيخ محمود خليل الحصري', country: 'مصر', moshafName: 'ورش عن نافع - مرتل', riwayahKey: 'warsh', serverUrl: 'https://server13.mp3quran.net/husr/Rewayat-Warsh-A-n-Nafi/' },
  { id: 'cur-husary-qalun', name: 'الشيخ محمود خليل الحصري', country: 'مصر', moshafName: 'قالون عن نافع - مرتل', riwayahKey: 'qalun', serverUrl: 'https://server13.mp3quran.net/husr/Rewayat-Qalon-A-n-Nafi/' },
  { id: 'cur-husary-duri', name: 'الشيخ محمود خليل الحصري', country: 'مصر', moshafName: 'الدوري عن أبي عمرو', riwayahKey: 'duri', serverUrl: 'https://server13.mp3quran.net/husr/Rewayat-Aldori-A-n-Abi-Amr/' },
  { id: 'cur-minshawi', name: 'الشيخ محمد صديق المنشاوي', country: 'مصر', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server10.mp3quran.net/minsh/' },
  { id: 'cur-abdulbasit', name: 'الشيخ عبد الباسط عبد الصمد', country: 'مصر', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server7.mp3quran.net/basit/' },
  { id: 'cur-abdulbasit-warsh', name: 'الشيخ عبد الباسط عبد الصمد', country: 'مصر', moshafName: 'ورش عن نافع - مرتل', riwayahKey: 'warsh', serverUrl: 'https://server7.mp3quran.net/basit/Rewayat-Warsh-A-n-Nafi/' },
  { id: 'cur-banna', name: 'الشيخ محمود علي البنا', country: 'مصر', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server8.mp3quran.net/bna/' },
  { id: 'cur-tablawi', name: 'الشيخ محمد محمود الطبلاوي', country: 'مصر', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server12.mp3quran.net/tblawi/' },
  { id: 'cur-mustafa-ismail', name: 'الشيخ مصطفى إسماعيل', country: 'مصر', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server8.mp3quran.net/mustafa/' },
  { id: 'cur-afasy', name: 'الشيخ مشاري راشد العفاسي', country: 'الكويت', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server8.mp3quran.net/afs/' },
  { id: 'cur-sudais', name: 'الشيخ عبد الرحمن السديس', country: 'السعودية', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server11.mp3quran.net/sds/' },
  { id: 'cur-shuraim', name: 'الشيخ سعود الشريم', country: 'السعودية', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server7.mp3quran.net/shur/' },
  { id: 'cur-maher', name: 'الشيخ ماهر المعيقلي', country: 'السعودية', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server12.mp3quran.net/maher/' },
  { id: 'cur-yasser-dosari', name: 'الشيخ ياسر الدوسري', country: 'السعودية', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server11.mp3quran.net/yasser/' },
  { id: 'cur-nasser-qatami', name: 'الشيخ ناصر القطامي', country: 'السعودية', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server6.mp3quran.net/qtm/' },
  { id: 'cur-saad-ghamdi', name: 'الشيخ سعد الغامدي', country: 'السعودية', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server7.mp3quran.net/s_gmd/' },
  { id: 'cur-ajmi', name: 'الشيخ أحمد بن علي العجمي', country: 'السعودية', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server10.mp3quran.net/ajm/' },
  { id: 'cur-shatri', name: 'الشيخ أبو بكر الشاطري', country: 'السعودية', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server11.mp3quran.net/shatri/' },
  { id: 'cur-hudhaifi', name: 'الشيخ علي بن عبد الرحمن الحذيفي', country: 'السعودية', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server9.mp3quran.net/hthfi/' },
  { id: 'cur-ayyoub', name: 'الشيخ محمد أيوب', country: 'السعودية', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server8.mp3quran.net/ayyub/' },
  { id: 'cur-basfar', name: 'الشيخ عبد الله بصفر', country: 'السعودية', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server6.mp3quran.net/bsfr/' },
  { id: 'cur-fares-abbad', name: 'الشيخ فارس عباد', country: 'اليمن', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server8.mp3quran.net/frs_a/' },
  { id: 'cur-idris-abkar', name: 'الشيخ إدريس أبكر', country: 'السعودية', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server6.mp3quran.net/abkr/' },
  { id: 'cur-khaled-jalil', name: 'الشيخ خالد الجليل', country: 'السعودية', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server10.mp3quran.net/jleel/' },
  { id: 'cur-raad-kurdi', name: 'القارئ رعد محمد الكردي', country: 'العراق', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server6.mp3quran.net/kurdi/' },
  { id: 'cur-islam-sobhi', name: 'القارئ إسلام صبحي', country: 'مصر', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server14.mp3quran.net/islam/Rewayat-Hafs-A-n-Assem/' },
  { id: 'cur-hazza-balushi', name: 'القارئ هزاع البلوشي', country: 'عمان', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server11.mp3quran.net/hazza/' },
  { id: 'cur-wadih-yamani', name: 'الشيخ وديع اليمني', country: 'اليمن', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server6.mp3quran.net/wadee/' },
  { id: 'cur-dokali-qalun', name: 'الشيخ الدوكالي محمد العالم', country: 'ليبيا', moshafName: 'قالون عن نافع - مرتل', riwayahKey: 'qalun', serverUrl: 'https://server7.mp3quran.net/dokali/' },
  { id: 'cur-abdullah-kamel', name: 'الشيخ عبد الله كامل', country: 'مصر', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server16.mp3quran.net/kamel/Rewayat-Hafs-A-n-Assem/' },
  { id: 'cur-saber-abdulhakam', name: 'الشيخ صابر عبد الحكم', country: 'مصر', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server12.mp3quran.net/hkm/' },
  { id: 'cur-arkani', name: 'الشيخ عبد الولي الأركاني', country: 'السعودية', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server6.mp3quran.net/arkani/' },
  { id: 'cur-sufi-susi', name: 'الشيخ عبد الرشيد صوفي', country: 'الصومال', moshafName: 'السوسي عن أبي عمرو', riwayahKey: 'susi', serverUrl: 'https://server16.mp3quran.net/soufi/Rewayat-Assosi-A-n-Abi-Amr/' },
  { id: 'cur-dossari-warsh', name: 'الشيخ إبراهيم الدوسري', country: 'السعودية', moshafName: 'ورش عن نافع - مرتل', riwayahKey: 'warsh', serverUrl: 'https://server10.mp3quran.net/ibrahim_dosri/Rewayat-Warsh-A-n-Nafi/' },
  { id: 'cur-alqazabri-hafs', name: 'الشيخ محمد عبد الكريم', country: 'السودان', moshafName: 'ورش عن نافع - مرتل', riwayahKey: 'warsh', serverUrl: 'https://server12.mp3quran.net/m_krm/Rewayat-Warsh-A-n-Nafi/' },
  { id: 'cur-tunis-qalun', name: 'الشيخ علي الحذيفي (قالون)', country: 'السعودية', moshafName: 'قالون عن نافع - مرتل', riwayahKey: 'qalun', serverUrl: 'https://server9.mp3quran.net/hthfi/Rewayat-Qalon-A-n-Nafi/' },
  { id: 'cur-qalun-salah', name: 'الشيخ أحمد خضر الطرابلسي', country: 'لبنان', moshafName: 'قالون عن نافع - مرتل', riwayahKey: 'qalun', serverUrl: 'https://server10.mp3quran.net/trabulsi/Rewayat-Qalon-A-n-Nafi/' },
  { id: 'cur-sufi-duri', name: 'الشيخ عبد الرشيد صوفي (الدوري)', country: 'الصومال', moshafName: 'الدوري عن أبي عمرو', riwayahKey: 'duri', serverUrl: 'https://server16.mp3quran.net/soufi/Rewayat-Aldori-A-n-Abi-Amr/' },
  { id: 'cur-fatih-duri', name: 'الشيخ الفاتح محمد الزبير', country: 'السودان', moshafName: 'الدوري عن أبي عمرو', riwayahKey: 'duri', serverUrl: 'https://server6.mp3quran.net/fateh/' },
  { id: 'cur-sufi-shubah', name: 'الشيخ عبد الرشيد صوفي (شعبة)', country: 'الصومال', moshafName: 'شعبة عن عاصم - مرتل', riwayahKey: 'shubah', serverUrl: 'https://server16.mp3quran.net/soufi/Rewayat-Sho-bah-A-n-Assem/' },
  { id: 'cur-shubah-saeed', name: 'الشيخ مفتاح السلطني', country: 'ليبيا', moshafName: 'شعبة عن عاصم - مرتل', riwayahKey: 'shubah', serverUrl: 'https://server14.mp3quran.net/muftah_sultany/Rewayat-Sho-bah-A-n-Assem/' },
  { id: 'cur-warsh-jabr', name: 'الشيخ عبد الحميد احساين', country: 'المغرب', moshafName: 'ورش عن نافع - مرتل', riwayahKey: 'warsh', serverUrl: 'https://server12.mp3quran.net/hsaen/' },
  { id: 'cur-baleela', name: 'الشيخ بندر بليلة', country: 'السعودية', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server6.mp3quran.net/balilah/' },
  { id: 'cur-juhany', name: 'الشيخ عبد الله عواد الجهني', country: 'السعودية', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server13.mp3quran.net/jhn/' },
  { id: 'cur-luhaidan', name: 'الشيخ محمد اللحيدان', country: 'السعودية', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server8.mp3quran.net/lhdan/' },
];

export const QuranRecitersAppView: React.FC<{ language: Language }> = ({ language }) => {
  const [reciters, setReciters] = useState<WorldReciterEntry[]>(CURATED_WORLD_RECITERS);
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

  const [activeReciter, setActiveReciter] = useState<WorldReciterEntry | null>(CURATED_WORLD_RECITERS[0]);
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
        const apiList = Array.isArray(data?.reciters) ? data.reciters : [];
        const seen = new Set<string>();
        const merged: WorldReciterEntry[] = [];
        for (const item of [...CURATED_WORLD_RECITERS, ...apiList]) {
          if (!item?.serverUrl) continue;
          const key = item.serverUrl.trim().replace(/\/+$/, '').toLowerCase();
          if (seen.has(key)) continue;
          seen.add(key);
          merged.push(item);
        }
        setReciters(merged);
        if (merged.length > 0) setActiveReciter((prev) => prev ?? merged[0]);
      })
      .catch(() => {
        // Keep CURATED_WORLD_RECITERS available offline
      })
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
          <ImeSafeSearchInput
            value={searchQuery}
            onValueChange={setSearchQuery}
            placeholder={language === 'ar' ? 'ابحث باسم القارئ أو الرواية أو البلد...' : 'Search 400+ reciters...'}
            ariaLabel={language === 'ar' ? 'بحث عن قارئ' : 'Search reciters'}
            isRtl={language === 'ar'}
            className="flex-1"
            inputClassName="min-h-[42px] py-2 ps-9 pe-9 rounded-2xl text-xs sm:text-sm"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
            }}
          />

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
