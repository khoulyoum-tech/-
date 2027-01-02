import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ExternalLink,
  Feather,
  Globe,
  Newspaper,
  PenLine,
  Radio,
  RefreshCw,
  Zap,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';
import { filterCleanHeadlines } from '../utils/contentFilters';
import { ShareActionButton } from './ShareActionButton';
import { BeAPoetStudio } from './BeAPoetStudio';
import { CommunityWritingsView } from './CommunityWritingsView';
import { ImeSafeSearchInput } from './ImeSafeSearchInput';

interface NewsHeadlineDto {
  id: string;
  title: string;
  source: string;
  region: 'algeria' | 'arab' | 'world';
  url: string;
  publishedAt: string;
}

interface NewspaperEntry {
  id: string;
  name: string;
  region: 'algeria' | 'arab' | 'world';
  worldGroup?: 'europe' | 'americas' | 'economy_tech' | 'global_ar';
  country: string;
  tagline: string;
  url: string;
}

const NEWSPAPERS_CATALOG: NewspaperEntry[] = [
  // Algerian Press (Arabic & French)
  { id: 'np-aps', name: 'وكالة الأنباء الجزائرية (APS)', region: 'algeria', country: 'الجزائر', tagline: 'الوكالة الرسمية للأخبار الوطنية والدولية', url: 'https://www.aps.dz/ar/' },
  { id: 'np-echorouk', name: 'جريدة الشروق اليومي', region: 'algeria', country: 'الجزائر', tagline: 'أخبار الجزائر والمجتمع والرياضة والاقتصاد', url: 'https://www.echoroukonline.com/' },
  { id: 'np-elkhabar', name: 'يومية الخبر الجزائرية', region: 'algeria', country: 'الجزائر', tagline: 'صحافة يومية مستقلة وتغطية شاملة', url: 'https://www.elkhabar.com/' },
  { id: 'np-ennahar', name: 'النهار أونلاين', region: 'algeria', country: 'الجزائر', tagline: 'متابعة آنية للأحداث الجزائرية والمحلية', url: 'https://www.ennaharonline.com/' },
  { id: 'np-elbilad', name: 'جريدة البلاد الجزائرية', region: 'algeria', country: 'الجزائر', tagline: 'أخبار الولايات والملفات الوطنية', url: 'https://www.elbilad.net/' },
  { id: 'np-elmassaa', name: 'يومية المساء الجزائرية', region: 'algeria', country: 'الجزائر', tagline: 'أخبار الثقافة والوطن والتقارير', url: 'https://www.el-massa.com/dz/' },
  { id: 'np-echchaab', name: 'جريدة الشعب الوطنية', region: 'algeria', country: 'الجزائر', tagline: 'صحيفة وطنية يومية إخبارية شاملة', url: 'https://www.ech-chaab.com/ar/' },
  { id: 'np-alfadjr', name: 'يومية الفجر الجزائرية', region: 'algeria', country: 'الجزائر', tagline: 'أخبار سياسية واقتصادية واجتماعية', url: 'https://www.al-fadjr.com/' },
  { id: 'np-elwatan', name: 'الوطن (El Watan)', region: 'algeria', country: 'الجزائر — فرنسي', tagline: 'الصحيفة اليومية الوطنية باللغة الفرنسية', url: 'https://elwatan-dz.com/' },
  { id: 'np-liberte', name: 'TSA الجزائر (Tout Sur l’Algérie)', region: 'algeria', country: 'الجزائر — فرنسي', tagline: 'أخبار الاقتصاد والمجتمع والسياسة في الجزائر', url: 'https://www.tsa-algerie.com/' },
  { id: 'np-elheddaf', name: 'يومية الهداف الرياضية', region: 'algeria', country: 'الجزائر — رياضة', tagline: 'أخبار الخضر والبطولة الوطنية والدوريات العالمية', url: 'https://www.elheddaf.com/' },
  // Arab Press
  { id: 'np-aljazeera', name: 'الجزيرة نت', region: 'arab', country: 'قطر / عربي', tagline: 'تغطية لحظية للعالم العربي والإسلامي', url: 'https://www.aljazeera.net/' },
  { id: 'np-alaraby', name: 'العربي الجديد', region: 'arab', country: 'عربية دولية', tagline: 'تحليلات سياسية وثقافية ومنوعات', url: 'https://www.alaraby.co.uk/' },
  { id: 'np-quds', name: 'القدس العربي', region: 'arab', country: 'عربية دولية', tagline: 'صحيفة عربية يومية مستقلة', url: 'https://www.alquds.co.uk/' },
  { id: 'np-aawsat', name: 'الشرق الأوسط', region: 'arab', country: 'لندن / عربي', tagline: 'أخبار العرب والاقتصاد والثقافة', url: 'https://aawsat.com/' },
  { id: 'np-alarabiya', name: 'العربية نت', region: 'arab', country: 'عربي دولي', tagline: 'أخبار الشرق الأوسط والاقتصاد والتكنولوجيا', url: 'https://www.alarabiya.net/' },
  { id: 'np-masrawy', name: 'جريدة الأهرام المصرية', region: 'arab', country: 'مصر', tagline: 'أعرق الصحف اليومية العربية', url: 'https://gate.ahram.org.eg/' },
  { id: 'np-hespress', name: 'هسبريس (Hespress)', region: 'arab', country: 'المغرب', tagline: 'صحيفة مغاربية شاملة للأخبار والمجتمع', url: 'https://www.hespress.com/' },
  { id: 'np-assabah-tn', name: 'جريدة الشروق التونسية', region: 'arab', country: 'تونس', tagline: 'صحافة يومية تونسية ومغاربية', url: 'https://www.alchourouk.com/' },
  { id: 'np-albayan', name: 'صحيفة البيان', region: 'arab', country: 'الإمارات', tagline: 'أخبار الاقتصاد والتقنية والعالم العربي', url: 'https://www.albayan.ae/' },
  { id: 'np-alriyadh', name: 'جريدة الرياض', region: 'arab', country: 'السعودية', tagline: 'تغطية يومية سعودية وخليجية ودولية', url: 'https://www.alriyadh.com/' },
  { id: 'np-anadolu', name: 'وكالة الأناضول عربي (AA)', region: 'arab', country: 'تركيا / عربي', tagline: 'تقارير دولية وإقليمية من قلب إسطنبول', url: 'https://www.aa.com.tr/ar' },
  // Global Arabic Editions
  { id: 'np-france24', name: 'فرانس 24 عربي (France 24)', region: 'world', worldGroup: 'global_ar', country: 'عالمية — فرنسا', tagline: 'أخبار دولية واقتصاد وعلوم باللغة العربية', url: 'https://www.france24.com/ar/' },
  { id: 'np-bbc-ar', name: 'بي بي سي عربي (BBC Arabic)', region: 'world', worldGroup: 'global_ar', country: 'عالمية — بريطانيا', tagline: 'الأخبار العالمية والتقارير المصورة', url: 'https://www.bbc.com/arabic' },
  { id: 'np-dw', name: 'دويتشه فيله (DW عربية)', region: 'world', worldGroup: 'global_ar', country: 'عالمية — ألمانيا', tagline: 'العلوم والبيئة والصحافة الاستقصائية', url: 'https://www.dw.com/ar/' },
  { id: 'np-cnn-ar', name: 'CNN بالعربية', region: 'world', worldGroup: 'global_ar', country: 'عالمية — أمريكا', tagline: 'تقارير عالمية واقتصادية ورياضية بالعربية', url: 'https://arabic.cnn.com/' },
  { id: 'np-rt-ar', name: 'مونت كارلو الدولية (MCD)', region: 'world', worldGroup: 'global_ar', country: 'عالمية — فرنسا', tagline: 'أخبار الثقافة والمجتمع والسياسة الدولية', url: 'https://www.mc-doualiya.com/' },
  { id: 'np-trtar', name: 'TRT عربي', region: 'world', worldGroup: 'global_ar', country: 'عالمية — تركيا', tagline: 'قضايا عالمية ووثائقيات وتحليلات', url: 'https://www.trtarabi.com/' },
  { id: 'np-independent-ar', name: 'إندبندنت عربية', region: 'world', worldGroup: 'global_ar', country: 'عالمية — بريطانيا', tagline: 'تحقيقات ومقالات رأي ودراسات دولية', url: 'https://www.independentarabia.com/' },
  // Europe & France
  { id: 'np-lemonde', name: 'لوموند (Le Monde)', region: 'world', worldGroup: 'europe', country: 'فرنسا — أوروبا', tagline: 'أشهر صحيفة يومية فرنسية للتحليل والسياسة', url: 'https://www.lemonde.fr/' },
  { id: 'np-lefigaro', name: 'لو فيغارو (Le Figaro)', region: 'world', worldGroup: 'europe', country: 'فرنسا — أوروبا', tagline: 'الأخبار الفرنسية والاقتصاد والثقافة الأوروبية', url: 'https://www.lefigaro.fr/' },
  { id: 'np-guardian', name: 'الغارديان (The Guardian)', region: 'world', worldGroup: 'europe', country: 'بريطانيا — أوروبا', tagline: 'صحافة عالمية مستقلة وتحقيقات كبرى', url: 'https://www.theguardian.com/' },
  { id: 'np-bbc-en', name: 'BBC News World', region: 'world', worldGroup: 'europe', country: 'بريطانيا — عالمي', tagline: 'التغطية العالمية المباشرة باللغة الإنجليزية', url: 'https://www.bbc.com/news' },
  { id: 'np-elpais', name: 'إل باييس (El País)', region: 'world', worldGroup: 'europe', country: 'إسبانيا — أوروبا', tagline: 'كبرى الصحف الإسبانية والأمريكية اللاتينية', url: 'https://elpais.com/' },
  { id: 'np-der-spiegel', name: 'دير شبيغل (Der Spiegel)', region: 'world', worldGroup: 'europe', country: 'ألمانيا — أوروبا', tagline: 'أبرز مجلة استقصائية ألمانية وأوروبية', url: 'https://www.spiegel.de/' },
  { id: 'np-corriere', name: 'كورييري ديلا سيرا (Corriere)', region: 'world', worldGroup: 'europe', country: 'إيطاليا — أوروبا', tagline: 'صحيفة إيطاليا الأولى للأخبار والرياضة', url: 'https://www.corriere.it/' },
  // Americas & Asia
  { id: 'np-nyt', name: 'نيويورك تايمز (New York Times)', region: 'world', worldGroup: 'americas', country: 'أمريكا — عالمي', tagline: 'التحليلات العالمية والعلوم والثقافة', url: 'https://www.nytimes.com/' },
  { id: 'np-wapo', name: 'واشنطن بوست (Washington Post)', region: 'world', worldGroup: 'americas', country: 'أمريكا — عالمي', tagline: 'السياسة الأمريكية والشؤون الدولية', url: 'https://www.washingtonpost.com/' },
  { id: 'np-ap', name: 'أسوشيتد برس (AP News)', region: 'world', worldGroup: 'americas', country: 'وكالة دولية', tagline: 'مصدر الأخبار العاجلة الموثوق عالمياً', url: 'https://apnews.com/' },
  { id: 'np-nhk', name: 'NHK World Japan', region: 'world', worldGroup: 'americas', country: 'اليابان — آسيا', tagline: 'أخبار آسيا والتكنولوجيا والثقافة اليابانية', url: 'https://www3.nhk.or.jp/nhkworld/' },
  { id: 'np-scmp', name: 'South China Morning Post', region: 'world', worldGroup: 'americas', country: 'آسيا / دولي', tagline: 'تغطية اقتصادية وجيوسياسية لآسيا', url: 'https://www.scmp.com/' },
  // Economy, Finance & Technology
  { id: 'np-reuters', name: 'رويترز العالمية (Reuters)', region: 'world', worldGroup: 'economy_tech', country: 'اقتصاد عالمي', tagline: 'الأسواق المالية والطاقة والأخبار الدولية', url: 'https://www.reuters.com/' },
  { id: 'np-ft', name: 'فايننشال تايمز (Financial Times)', region: 'world', worldGroup: 'economy_tech', country: 'اقتصاد — بريطانيا', tagline: 'الاقتصاد العالمي وأسواق المال والأعمال', url: 'https://www.ft.com/' },
  { id: 'np-economist', name: 'ذي إيكونوميست (The Economist)', region: 'world', worldGroup: 'economy_tech', country: 'تحليلات عالمية', tagline: 'تقارير الاقتصاد والسياسة والمستقبل', url: 'https://www.economist.com/' },
  { id: 'np-bloomberg', name: 'بلومبرغ (Bloomberg)', region: 'world', worldGroup: 'economy_tech', country: 'أسواق المال', tagline: 'متابعة الأسهم والسلع وأخبار الشركات', url: 'https://www.bloomberg.com/' },
  { id: 'np-techcrunch', name: 'تيك كرانش (TechCrunch)', region: 'world', worldGroup: 'economy_tech', country: 'تقنية عالمية', tagline: 'الذكاء الاصطناعي والابتكار والشركات الناشئة', url: 'https://techcrunch.com/' },
  { id: 'np-nature', name: 'نيتشر العلمية (Nature)', region: 'world', worldGroup: 'economy_tech', country: 'علوم وأبحاث', tagline: 'أحدث الاكتشافات العلمية والطبية والفضائية', url: 'https://www.nature.com/' },
  // Magazines (المجلات الوطنية والعربية والعالمية)
  { id: 'mg-el-djeich', name: 'مجلة الجيش الجزائرية', region: 'algeria', country: 'مجلة وطنية · الجزائر', tagline: 'مجلة عسكرية وثقافية وتاريخية شهرية', url: 'https://www.mdn.dz/' },
  { id: 'mg-echorouk-arabi', name: 'مجلة الشروق العربي', region: 'algeria', country: 'مجلة وطنية · الجزائر', tagline: 'الأسرة، المجتمع، الثقافة، والتقارير المصورة', url: 'https://www.echoroukonline.com/' },
  { id: 'mg-el-mawaheb', name: 'مجلة الوعي والشباب الجزائرية', region: 'algeria', country: 'مجلة ثقافية · الجزائر', tagline: 'قضايا الشباب والتعليم والهوية الوطنية', url: 'https://www.aps.dz/ar/culture' },
  { id: 'mg-natgeo-ar', name: 'مجلة ناشيونال جيوغرافيك العربية', region: 'arab', country: 'مجلة علمية · عربية', tagline: 'الطبيعة، الفضاء، الاستكشاف، والتاريخ المصوّر', url: 'https://natgeomag.com/' },
  { id: 'mg-alarabi', name: 'مجلة العربي الكويتية', region: 'arab', country: 'مجلة ثقافية · الكويت', tagline: 'أعرق مجلة ثقافية وأدبية وفكرية عربية منذ 1958', url: 'https://www.alarabi.info/' },
  { id: 'mg-alfaisal', name: 'مجلة الفيصل الثقافية', region: 'arab', country: 'مجلة فكرية · السعودية', tagline: 'الفكر، الأدب، الفلسفة، والدراسات المعاصرة', url: 'https://www.alfaisalmag.com/' },
  { id: 'mg-qafilah', name: 'مجلة القافلة', region: 'arab', country: 'مجلة ثقافية · السعودية', tagline: 'مقالات أدبية وعلمية وتقارير حضارية متميزة', url: 'https://qafilah.com/' },
  { id: 'mg-almawqif', name: 'مجلة المعرفة العلمية', region: 'arab', country: 'مجلة علمية · عربية', tagline: 'أبحاث ودراسات معرفية وتراثية محكّمة', url: 'https://www.marefa.org/' },
  { id: 'mg-forbes-me', name: 'فوربس الشرق الأوسط (Forbes ME)', region: 'arab', country: 'مجلة اقتصاد · عربية', tagline: 'ريادة الأعمال والشركات والابتكار العربي', url: 'https://www.forbesmiddleeast.com/' },
  { id: 'mg-time', name: 'مجلة تايم العالمية (TIME)', region: 'world', worldGroup: 'americas', country: 'مجلة عالمية · أمريكا', tagline: 'أهم الأحداث والشخصيات والتحليلات الدولية', url: 'https://time.com/' },
  { id: 'mg-natgeo-en', name: 'National Geographic Magazine', region: 'world', worldGroup: 'americas', country: 'مجلة علمية · أمريكا', tagline: 'استكشاف الطبيعة والحضارات والعلوم العالمية', url: 'https://www.nationalgeographic.com/magazine' },
  { id: 'mg-sciam', name: 'Scientific American', region: 'world', worldGroup: 'economy_tech', country: 'مجلة علمية · عالمية', tagline: 'الفيزياء، الطب، الذكاء الاصطناعي، والمستقبل', url: 'https://www.scientificamerican.com/' },
  { id: 'mg-lmd', name: 'Le Monde Diplomatique', region: 'world', worldGroup: 'europe', country: 'مجلة فرنسية · أوروبا', tagline: 'تحليلات جيوسياسية وفكرية شهرية عميقة', url: 'https://www.monde-diplomatique.fr/' },
  { id: 'mg-sciences-avenir', name: 'Sciences et Avenir', region: 'world', worldGroup: 'europe', country: 'مجلة علمية · فرنسا', tagline: 'أخبار العلوم والصحة والتكنولوجيا بالفرنسية', url: 'https://www.sciencesetavenir.fr/' },
  { id: 'mg-wired', name: 'WIRED Technology', region: 'world', worldGroup: 'economy_tech', country: 'مجلة تقنية · عالمية', tagline: 'الثورة الرقمية والذكاء الاصطناعي والابتكار', url: 'https://www.wired.com/' },
  { id: 'mg-hbr-ar', name: 'هارفارد بزنس ريفيو العربية (HBR)', region: 'arab', country: 'مجلة إدارة · عربية', tagline: 'القيادة، الإدارة، والتطوير المهني', url: 'https://hbrarabic.com/' },
];

export const NewsAndPapersView: React.FC<{ language: Language; defaultAuthor?: string }> = ({
  language,
  defaultAuthor,
}) => {
  const [viewMode, setViewMode] = useState<'breaking' | 'papers' | 'poet' | 'writings'>('papers');
  const [regionFilter, setRegionFilter] = useState<'all' | 'algeria' | 'arab' | 'magazines' | 'world' | 'europe' | 'americas' | 'economy_tech'>('all');
  const [query, setQuery] = useState('');
  const [headlines, setHeadlines] = useState<NewsHeadlineDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);

  const fetchHeadlines = useCallback(async (force = false) => {
    setLoading(true);
    try {
      const res = await fetch(force ? '/api/news/headlines?refresh=1&v=4' : '/api/news/headlines?v=4');
      if (!res.ok) return;
      const data = (await res.json()) as { headlines?: NewsHeadlineDto[]; updatedAt?: string };
      if (Array.isArray(data.headlines)) setHeadlines(filterCleanHeadlines(data.headlines));
      if (data.updatedAt) setUpdatedAt(data.updatedAt);
    } catch {
      // keep existing items
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchHeadlines(false);
  }, [fetchHeadlines]);

  const filteredHeadlines = useMemo(() => {
    const q = query.trim().toLowerCase();
    return headlines.filter((h) => {
      if (regionFilter === 'algeria' && h.region !== 'algeria') return false;
      if (regionFilter === 'arab' && h.region !== 'arab') return false;
      if (
        (regionFilter === 'world' ||
          regionFilter === 'europe' ||
          regionFilter === 'americas' ||
          regionFilter === 'economy_tech') &&
        h.region !== 'world'
      ) {
        return false;
      }
      if (!q) return true;
      return h.title.toLowerCase().includes(q) || h.source.toLowerCase().includes(q);
    });
  }, [headlines, regionFilter, query]);

  const filteredPapers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return NEWSPAPERS_CATALOG.filter((p) => {
      if (regionFilter === 'magazines' && !p.id.startsWith('mg-')) return false;
      if (regionFilter === 'algeria' && p.region !== 'algeria') return false;
      if (regionFilter === 'arab' && p.region !== 'arab') return false;
      if (regionFilter === 'world' && p.region !== 'world') return false;
      if (regionFilter === 'europe' && p.worldGroup !== 'europe') return false;
      if (regionFilter === 'americas' && p.worldGroup !== 'americas') return false;
      if (regionFilter === 'economy_tech' && p.worldGroup !== 'economy_tech') return false;
      if (!q) return true;
      return p.name.toLowerCase().includes(q) || p.country.toLowerCase().includes(q) || p.tagline.toLowerCase().includes(q);
    });
  }, [regionFilter, query]);

  return (
    <div className="space-y-6 pb-8">
      {/* Live Standalone Breaking News Ticker */}
      <section
        className="rounded-3xl overflow-hidden border"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--accent-primary)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div
          className="px-4 py-2.5 flex items-center gap-3 text-white overflow-hidden"
          style={{ background: 'linear-gradient(90deg, #991B1B 0%, #B91C1C 60%, #7F1D1D 100%)' }}
        >
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-white text-red-700 text-[11px] font-extrabold shrink-0 shadow-sm animate-pulse">
            <Zap className="w-3.5 h-3.5 animate-bounce" />
            <span>عاجل</span>
          </span>
          <div dir="ltr" className="flex-1 overflow-hidden whitespace-nowrap">
            <div
              className="inline-flex w-max items-center gap-8 text-xs sm:text-sm font-bold animate-ticker-rtl"
              style={{ animationDuration: '48s' }}
            >
              {[...headlines.slice(0, 8), ...headlines.slice(0, 8)].map((hl, idx) => (
                <span key={`${hl.id}-${idx}`} dir="rtl" className="inline-flex items-center gap-2 shrink-0">
                  <span className="text-amber-300">[{hl.source}]</span>
                  <span>{hl.title}</span>
                  <span className="text-red-200/70">•</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-bold font-arabic-serif text-[var(--text-primary)] flex items-center gap-2">
                <Newspaper className="w-5 h-5 text-[var(--accent-primary)]" />
                <span>{language === 'ar' ? 'الجرائد الجزائرية والعربية والعالمية وشريط الأخبار العاجلة' : 'Press & Live Breaking News'}</span>
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {updatedAt
                  ? `آخر تحديث للأخبار: ${formatDigits(new Date(updatedAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }))}`
                  : 'موجز إخباري فوري وبوابة الصحافة اليومية'}
              </p>
            </div>
            <button
              type="button"
              disabled={loading}
              onClick={() => void fetchHeadlines(true)}
              className="min-h-[40px] px-4 rounded-2xl text-xs font-bold inline-flex items-center gap-2 border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-[var(--text-primary)]"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>تحديث الأخبار الآن</span>
            </button>
          </div>

          {/* Dedicated Breaking News, Newspapers/Magazines, Be a Poet & Writings Switch */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => setViewMode('breaking')}
              className="min-h-[44px] px-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5"
              style={{
                backgroundColor: viewMode === 'breaking' ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: viewMode === 'breaking' ? 'var(--accent-contrast)' : 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <Radio className="w-4 h-4 shrink-0" />
              <span>الأخبار العاجلة ({formatDigits(headlines.length)})</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('papers')}
              className="min-h-[44px] px-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5"
              style={{
                backgroundColor: viewMode === 'papers' ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: viewMode === 'papers' ? 'var(--accent-contrast)' : 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <Globe className="w-4 h-4 shrink-0" />
              <span>الجرائد والمجلات ({formatDigits(NEWSPAPERS_CATALOG.length)})</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('poet')}
              className="min-h-[44px] px-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5"
              style={{
                backgroundColor: viewMode === 'poet' ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: viewMode === 'poet' ? 'var(--accent-contrast)' : 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <Feather className="w-4 h-4 shrink-0" />
              <span>{language === 'ar' ? 'كن شاعراً' : 'Be a Poet'}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('writings')}
              className="min-h-[44px] px-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5"
              style={{
                backgroundColor: viewMode === 'writings' ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: viewMode === 'writings' ? 'var(--accent-contrast)' : 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <PenLine className="w-4 h-4 shrink-0" />
              <span>{language === 'ar' ? 'مشاركة الكتابات' : 'Writings'}</span>
            </button>
          </div>

          {/* Filters */}
          {(viewMode === 'breaking' || viewMode === 'papers') && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div className="md:col-span-5">
              <ImeSafeSearchInput
                value={query}
                onValueChange={setQuery}
                isRtl={language === 'ar'}
                placeholder="ابحث في العناوين أو الصحف والمجلات..."
                inputClassName="min-h-[40px] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs sm:text-sm text-[var(--text-primary)]"
              />
            </div>
            <div className="md:col-span-7 flex flex-wrap gap-2">
              {[
                { id: 'all', label: 'الكل' },
                { id: 'algeria', label: 'الجزائر' },
                { id: 'arab', label: 'العالم العربي' },
                { id: 'magazines', label: 'المجلات العربية والعالمية' },
                { id: 'world', label: 'الجرائد العالمية' },
                { id: 'europe', label: 'أوروبا وفرنسا' },
                { id: 'americas', label: 'أمريكا وآسيا' },
                { id: 'economy_tech', label: 'اقتصاد وعلوم' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRegionFilter(tab.id as typeof regionFilter)}
                  className="min-h-[36px] px-3.5 rounded-xl text-xs font-bold border"
                  style={{
                    backgroundColor: regionFilter === tab.id ? 'var(--accent-gold)' : 'var(--bg-surface-alt)',
                    color: regionFilter === tab.id ? '#FFFFFF' : 'var(--text-secondary)',
                    borderColor: regionFilter === tab.id ? 'var(--accent-gold)' : 'var(--border-subtle)',
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
          )}
        </div>
      </section>

      {viewMode === 'breaking' && (
        <div className="space-y-3">
          {filteredHeadlines.map((hl) => (
            <div
              key={hl.id}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent-primary)] transition space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[var(--accent-primary)]">
                <span>{hl.source}</span>
                <div className="flex items-center gap-2">
                  <span className="text-[var(--text-muted)]">
                    {formatDigits(new Date(hl.publishedAt).toLocaleDateString('fr-FR'))}
                  </span>
                  <ShareActionButton
                    compact
                    language={language}
                    title={hl.source}
                    text={hl.title}
                    url={hl.url}
                  />
                </div>
              </div>
              <a
                href={hl.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start justify-between gap-2 group"
              >
                <h3 className="font-bold text-sm sm:text-base text-[var(--text-primary)] leading-relaxed group-hover:text-[var(--accent-primary)] transition">
                  {hl.title}
                </h3>
                <ExternalLink className="w-4 h-4 shrink-0 mt-1 text-[var(--text-muted)] group-hover:text-[var(--accent-primary)]" />
              </a>
            </div>
          ))}
        </div>
      )}

      {viewMode === 'papers' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredPapers.map((p) => (
            <div
              key={p.id}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col justify-between gap-3 hover:border-[var(--accent-primary)] transition"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-[var(--accent-primary)]">
                  <span>{p.country}</span>
                  <ShareActionButton
                    compact
                    language={language}
                    title={p.name}
                    text={`${p.name} — ${p.tagline}`}
                    url={p.url}
                  />
                </div>
                <h3 className="font-bold text-base text-[var(--text-primary)] font-arabic-serif">{p.name}</h3>
                <p className="text-xs text-[var(--text-muted)]">{p.tagline}</p>
              </div>
              <a
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-[var(--accent-primary)] inline-flex items-center gap-1.5 hover:underline"
              >
                <span>تصفح الجريدة الرسمية</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>
      )}

      {viewMode === 'poet' && <BeAPoetStudio language={language} />}
      {viewMode === 'writings' && (
        <CommunityWritingsView language={language} defaultAuthor={defaultAuthor} />
      )}
    </div>
  );
};
