import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Camera,
  CheckCircle2,
  Droplets,
  Leaf,
  Loader2,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';

interface PlantScannerViewProps {
  language: Language;
}

interface PlantAnalysisResult {
  isPlantDetected: boolean;
  commonNameAr: string;
  commonNameFr: string;
  scientificName: string;
  family?: string;
  healthStatus: string;
  healthScore: number;
  diagnosisAr: string;
  diagnosisFr: string;
  symptomsAr: string[];
  symptomsFr: string[];
  treatmentAr: string[];
  treatmentFr: string[];
  wateringAr: string;
  wateringFr: string;
  sunlightAr: string;
  sunlightFr: string;
}

interface BotanicalAtlasItem {
  id: string;
  emoji: string;
  nameAr: string;
  nameFr: string;
  scientific: string;
  category: 'tree_blessed' | 'herb' | 'disease_guide';
  summaryAr: string;
  summaryFr: string;
  careAr: string;
  careFr: string;
  healthSignAr: string;
  healthSignFr: string;
}

const BOTANICAL_ATLAS: BotanicalAtlasItem[] = [
  {
    id: 'olive',
    emoji: '🫒',
    nameAr: 'شجرة الزيتون المباركة',
    nameFr: 'Olivier (Olea europaea)',
    scientific: 'Olea europaea',
    category: 'tree_blessed',
    summaryAr: 'شجرة مباركة معمرة مذكورة في القرآن الكريم، تتحمل الجفاف وتنمو في حوض المتوسط.',
    summaryFr: 'Arbre millénaire béni cité dans le Coran, résistant à la sécheresse méditerranéenne.',
    careAr: 'ري معتدل كل ٧–١٠ أيام صيفاً، وتقليم شتوي لتحسين التهوية وأشعة الشمس.',
    careFr: 'Arrosage espacé tous les 7 à 10 jours en été, taille hivernale aérée.',
    healthSignAr: 'بقع عين الطاووس الدائرية تدل على فطر؛ يُعالج بمركب النحاس المخفف وتهوية الأغصان.',
    healthSignFr: 'Des taches en œil de paon signalent un champignon : traiter au cuivre et éclaircir.',
  },
  {
    id: 'date_palm',
    emoji: '🌴',
    nameAr: 'نخلة التمر',
    nameFr: 'Palmier Dattier',
    scientific: 'Phoenix dactylifera',
    category: 'tree_blessed',
    summaryAr: 'أيقونة الواحات الصحراوية والعربية، تتطلب حرارة عالية وجفافاً جوياً مع رطوبة أرضية.',
    summaryFr: 'Symbole des oasis, exigeant un fort ensoleillement et des racines bien irriguées.',
    careAr: 'شمس مباشرة كاملة طوال اليوم وتسميد عضوي غني بالبوتاسيوم والمغنيسيوم.',
    careFr: 'Plein soleil continu et apport organique riche en potassium et magnésium.',
    healthSignAr: 'اصفرار السعف القديم مع خطوط بنية قد يشير لنقص البوتاسيوم أو سوسة النخيل.',
    healthSignFr: 'Le jaunissement des palmes âgées indique souvent une carence en potassium.',
  },
  {
    id: 'fig',
    emoji: '🌳',
    nameAr: 'شجرة التين',
    nameFr: 'Figuier commun',
    scientific: 'Ficus carica',
    category: 'tree_blessed',
    summaryAr: 'شجرة متوسطية كريمة الثمار وسريعة النمو في التربة الجيدة التصريف.',
    summaryFr: 'Arbre fruitier généreux appréciant les sols drainants et ensoleillés.',
    careAr: 'تجنب الإفراط في الري عند النضج كي لا تتشقق الثمار.',
    careFr: 'Réduire l’arrosage à maturité pour éviter l’éclatement des figues.',
    healthSignAr: 'تساقط الأوراق المبكر مع نقاط صدئية يعالج بإزالة الأوراق المصابة وتحسين التصريف.',
    healthSignFr: 'La rouille du figuier se maîtrise en retirant les feuilles touchées.',
  },
  {
    id: 'mint',
    emoji: '🌿',
    nameAr: 'النعناع المغاربي',
    nameFr: 'Menthe verte',
    scientific: 'Mentha spicata',
    category: 'herb',
    summaryAr: 'نبات عطري منعش سريع الانتشار يُستعمل في الشاي والطبخ والتهدئة الهضمية.',
    summaryFr: 'Plante aromatique vivace incontournable pour le thé et les infusions.',
    careAr: 'تربة رطبة باستمرار دون غرق مع إضاءة نصف ظلية في الصيف الحار.',
    careFr: 'Sol frais en permanence et mi-ombre durant les pics de chaleur.',
    healthSignAr: 'مسحوق أبيض على الأوراق يعني البياض الدقيقي؛ قلّم الأفرع المصابة ورش منقوع الثوم أو بيكربونات مخففة.',
    healthSignFr: 'Un duvet blanc révèle l’oïdium : taillez et pulvérisez une solution de bicarbonate doux.',
  },
  {
    id: 'rosemary',
    emoji: '🌱',
    nameAr: 'إكليل الجبل (اليازير)',
    nameFr: 'Romarin officinal',
    scientific: 'Salvia rosmarinus',
    category: 'herb',
    summaryAr: 'شجيرة عطرية دائمة الخضرة مقاومة للحرارة والملوحة ومفيدة للذاكرة والمناعة.',
    summaryFr: 'Arbuste aromatique persistant tolérant la sécheresse et les sols pauvres.',
    careAr: 'ري خفيف فقط عند جفاف التربة بالكامل وتصريف ممتاز.',
    careFr: 'Arrosage modéré après séchage complet du substrat et excellent drainage.',
    healthSignAr: 'اسوداد القاعدة وذبول الأطراف دليل تعفن جذور بسبب كثرة الماء.',
    healthSignFr: 'Le noircissement à la base signale un excès d’eau (pourriture racinaire).',
  },
  {
    id: 'aloe',
    emoji: '🌵',
    nameAr: 'الألوفيرا (الصبار العلاجي)',
    nameFr: 'Aloe Vera',
    scientific: 'Aloe barbadensis miller',
    category: 'herb',
    summaryAr: 'نبات عصاري غني بالجل المهدئ للحروق والجلد وسهل التربية في الأصص.',
    summaryFr: 'Plante succulente médicinale idéale en pot lumineux.',
    careAr: 'إضاءة ساطعة غير حارقة وري مرة كل أسبوعين شتاءً وكل أسبوع صيفاً.',
    careFr: 'Lumière vive indirecte et arrosage tous les 7 à 14 jours.',
    healthSignAr: 'طراوة الأوراق وشفافيتها تعني ريّاً زائداً؛ أما انكماشها للداخل فيعني عطشاً.',
    healthSignFr: 'Feuilles molles = excès d’eau ; feuilles creuses et sèches = manque d’eau.',
  },
  {
    id: 'nitrogen_def',
    emoji: '🍃',
    nameAr: 'تشخيص اصفرار الأوراق السفلية (نقص النيتروجين)',
    nameFr: 'Carence en Azote (Jaunissement basal)',
    scientific: 'Deficiency: Nitrogen (N)',
    category: 'disease_guide',
    summaryAr: 'يتحول لون الأوراق القديمة السفلية إلى أصفر باهت موحد مع بطء النمو.',
    summaryFr: 'Les vieilles feuilles du bas pâlissent uniformément et la croissance ralentit.',
    careAr: 'أضف سماداً عضوياً متحللاً أو مستخلص أوراق القراص المخمر.',
    careFr: 'Apporter du compost mûr ou du purin d’ortie dilué.',
    healthSignAr: 'الفرق عن الحديد: نقص النيتروجين يبدأ في الأوراق القديمة السفلية.',
    healthSignFr: 'Contrairement au fer, l’azote touche d’abord les feuilles anciennes du bas.',
  },
  {
    id: 'iron_chlorosis',
    emoji: '🍋',
    nameAr: 'الكلوروز الحديدي (الأوراق الحديثة صفراء بعروق خضراء)',
    nameFr: 'Chlorose ferrique (Nervures vertes)',
    scientific: 'Deficiency: Iron (Fe)',
    category: 'disease_guide',
    summaryAr: 'شائع في الحمضيات والورود المزروعة في تربة كلسية عالية القلوية.',
    summaryFr: 'Fréquent sur agrumes et rosiers en sol calcaire alcalin.',
    careAr: 'استخدام مخلبات الحديد (Chelated Iron) مع إضافة الكبريت الزراعي أو السماد الحمضي.',
    careFr: 'Appliquer du chélate de fer (Fe-EDDHA) et acidifier légèrement le sol.',
    healthSignAr: 'الأوراق الفتية في القمة تصفرّ بينما تبقى عروقها خضراء واضحة.',
    healthSignFr: 'Les jeunes pousses jaunissent entre des nervures restant bien vertes.',
  },
];

export const PlantScannerView: React.FC<PlantScannerViewProps> = ({ language }) => {
  const isFr = language === 'fr';
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [tab, setTab] = useState<'scanner' | 'atlas'>('scanner');
  const [atlasFilter, setAtlasFilter] = useState<'all' | 'tree_blessed' | 'herb' | 'disease_guide'>('all');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [result, setResult] = useState<PlantAnalysisResult | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    setCameraError(null);
    setAnalysisError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        isFr
          ? 'La caméra en direct n’est pas disponible ici. Utilisez le bouton Importer une photo.'
          : 'البث المباشر للكاميرا غير مدعوم هنا؛ يمكنك رفع أو التقاط صورة مباشرة.'
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      }, 60);
    } catch {
      setCameraError(
        isFr
          ? 'Accès caméra refusé ou indisponible. Importez une photo depuis votre appareil.'
          : 'تعذر فتح الكاميرا (تحقق من الإذن)، يمكنك اختيار صورة نبات من جهازك.'
      );
    }
  };

  const analyzeDataUrl = async (dataUrl: string) => {
    setAnalyzing(true);
    setAnalysisError(null);
    setResult(null);
    try {
      const resp = await fetch('/api/plants/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: dataUrl, mimeType: 'image/jpeg', language }),
      });
      const payload = (await resp.json()) as PlantAnalysisResult & { error?: string };
      if (!resp.ok) {
        setAnalysisError(payload.error || (isFr ? 'Erreur lors de l’analyse.' : 'تعذر تحليل الصورة.'));
      } else {
        setResult(payload);
      }
    } catch {
      setAnalysisError(
        isFr
          ? 'Impossible de joindre le serveur d’analyse botanique.'
          : 'تعذر الاتصال بخدمة تحليل النباتات.'
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const captureFromCamera = () => {
    const video = videoRef.current;
    if (!video) return;
    const vw = video.videoWidth || 720;
    const vh = video.videoHeight || 540;
    const maxDim = 900;
    const scale = Math.min(1, maxDim / Math.max(vw, vh));
    const cw = Math.round(vw * scale);
    const ch = Math.round(vh * scale);
    const canvas = document.createElement('canvas');
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, cw, ch);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
    setPreviewDataUrl(dataUrl);
    stopCamera();
    void analyzeDataUrl(dataUrl);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 900;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const cw = Math.round(img.width * scale);
        const ch = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = cw;
        canvas.height = ch;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, cw, ch);
        const compressed = canvas.toDataURL('image/jpeg', 0.86);
        setPreviewDataUrl(compressed);
        stopCamera();
        void analyzeDataUrl(compressed);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const filteredAtlas = BOTANICAL_ATLAS.filter(
    (item) => atlasFilter === 'all' || item.category === atlasFilter
  );

  const healthColor = (score: number) => {
    if (score >= 78) return '#10b981';
    if (score >= 48) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <section className="space-y-5">
      {/* Header & Mode Switch */}
      <div
        className="rounded-3xl p-5 sm:p-6 space-y-4"
        style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', boxShadow: 'var(--shadow-card)' }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-600">
              <Leaf className="w-4 h-4" />
              <span>
                {isFr ? 'Diagnostic Botanique & Santé Foliaire par Caméra' : 'التعرف على النباتات وتشخيص صحتها بالكاميرا'}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
              {isFr ? 'Scanner Végétal & Santé des Plantes' : 'ماسح النباتات الذكي وطبيب الحديقة'}
            </h1>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
              {isFr
                ? 'Identifiez les espèces végétales, détectez carences ou maladies et obtenez un plan de soin organique.'
                : 'وجّه الكاميرا نحو أي ورقة أو نبتة لمعرفة نوعها الدقيق، نسبة صحتها، أمراضها، وعلاجها الطبيعي.'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab('scanner')}
              className="min-h-[40px] px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: tab === 'scanner' ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: tab === 'scanner' ? 'var(--accent-contrast)' : 'var(--text-secondary)',
              }}
            >
              <Camera className="w-4 h-4" />
              <span>{isFr ? 'Scanner Caméra' : 'الفحص بالكاميرا'}</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('atlas')}
              className="min-h-[40px] px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: tab === 'atlas' ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: tab === 'atlas' ? 'var(--accent-contrast)' : 'var(--text-secondary)',
              }}
            >
              <BookOpen className="w-4 h-4" />
              <span>{isFr ? 'Atlas Botanique' : 'موسوعة النباتات والأمراض'}</span>
            </button>
          </div>
        </div>
      </div>

      {tab === 'scanner' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Camera / Image Viewport */}
          <div
            className="lg:col-span-5 rounded-3xl p-4 sm:p-5 space-y-4"
            style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', boxShadow: 'var(--shadow-card)' }}
          >
            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate-950 border-2 border-emerald-500/40 flex items-center justify-center">
              {cameraActive ? (
                <>
                  <video ref={videoRef} playsInline muted className="w-full h-full object-cover" />
                  {/* Botanical Scanning Viewfinder */}
                  <div className="pointer-events-none absolute inset-6 border-2 border-dashed border-emerald-400/80 rounded-2xl" />
                </>
              ) : previewDataUrl ? (
                <img src={previewDataUrl} alt="Plant" className="w-full h-full object-cover" />
              ) : (
                <div className="text-center p-6 space-y-2 text-slate-300">
                  <Leaf className="w-12 h-12 mx-auto text-emerald-400" />
                  <div className="text-sm font-bold">
                    {isFr ? 'Caméra prête pour scanner une plante' : 'وجّه الكاميرا أو ارفع صورة نبتة'}
                  </div>
                </div>
              )}

              {analyzing && (
                <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-xs flex flex-col items-center justify-center gap-2 text-white">
                  <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
                  <span className="text-xs font-bold">
                    {isFr ? 'Analyse botanique en cours...' : 'جارٍ فحص نوع النبات وصحة الأوراق...'}
                  </span>
                </div>
              )}
            </div>

            {cameraError && (
              <div className="rounded-xl p-3 bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs font-bold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{cameraError}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              {!cameraActive ? (
                <button
                  type="button"
                  onClick={() => void startCamera()}
                  className="min-h-[44px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  <span>{isFr ? 'Ouvrir Caméra' : 'تشغيل الكاميرا'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={captureFromCamera}
                  className="min-h-[44px] px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{isFr ? 'Capturer & Analyser' : 'التقاط وفحص الآن'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[44px] px-3 rounded-xl bg-[var(--bg-surface-alt)] text-[var(--text-primary)] border border-[var(--border-subtle)] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-4 h-4 text-emerald-600" />
                <span>{isFr ? 'Importer Photo' : 'اختيار صورة'}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>

            {cameraActive && (
              <button
                type="button"
                onClick={stopCamera}
                className="w-full min-h-[38px] rounded-xl bg-rose-500/15 text-rose-600 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <X className="w-4 h-4" />
                <span>{isFr ? 'Arrêter la caméra' : 'إيقاف الكاميرا'}</span>
              </button>
            )}
          </div>

          {/* Diagnostic Result Panel */}
          <div
            className="lg:col-span-7 rounded-3xl p-5 sm:p-6 space-y-4"
            style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', boxShadow: 'var(--shadow-card)' }}
          >
            {analysisError && (
              <div className="rounded-2xl p-4 bg-rose-500/10 border border-rose-500/35 text-rose-600 text-xs sm:text-sm font-bold flex items-start gap-2.5">
                <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div>{analysisError}</div>
                  <p className="text-[11px] opacity-80">
                    {isFr
                      ? 'Vous pouvez également consulter l’Atlas Botanique ci-dessus sans connexion IA.'
                      : 'يمكنك أيضاً تصفح «موسوعة النباتات والأمراض» أعلاه للتشخيص السريع بدون اتصال.'}
                  </p>
                </div>
              </div>
            )}

            {!result && !analyzing && !analysisError && (
              <div className="py-12 text-center space-y-3" style={{ color: 'var(--text-secondary)' }}>
                <div className="w-16 h-16 rounded-3xl mx-auto bg-emerald-500/15 text-emerald-600 flex items-center justify-center">
                  <Leaf className="w-8 h-8" />
                </div>
                <h3 className="text-base font-extrabold" style={{ color: 'var(--text-primary)' }}>
                  {isFr ? 'Résultats du diagnostic végétal' : 'نتيجة الفحص النباتي الفوري'}
                </h3>
                <p className="text-xs max-w-md mx-auto leading-relaxed">
                  {isFr
                    ? 'Prenez une photo nette d’une feuille ou d’une plante entière pour identifier son espèce et évaluer sa santé.'
                    : 'التقط صورة واضحة للأوراق أو النبتة الكاملة لتظهر هنا البطاقة العلمية، نسبة الصحة، وخطة العلاج.'}
                </p>
              </div>
            )}

            {result && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
                  <div>
                    <div className="text-xs font-bold text-emerald-600">
                      {result.scientificName} {result.family ? `· ${result.family}` : ''}
                    </div>
                    <h2 className="text-xl font-black" style={{ color: 'var(--text-primary)' }}>
                      {isFr ? result.commonNameFr : result.commonNameAr}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className="px-3 py-1.5 rounded-xl text-xs font-extrabold text-white tabular-nums"
                      style={{ backgroundColor: healthColor(result.healthScore) }}
                    >
                      {isFr ? 'Santé :' : 'الصحة:'} {formatDigits(result.healthScore)}%
                    </span>
                    {previewDataUrl && (
                      <button
                        type="button"
                        onClick={() => void analyzeDataUrl(previewDataUrl)}
                        className="w-9 h-9 rounded-xl bg-[var(--bg-surface-alt)] flex items-center justify-center cursor-pointer"
                        title={isFr ? 'Réanalyser' : 'إعادة التحليل'}
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Health Progress Bar */}
                <div className="h-2.5 rounded-full bg-[var(--bg-surface-alt)] overflow-hidden">
                  <div
                    className="h-full transition-all duration-500"
                    style={{ width: `${Math.min(100, Math.max(0, result.healthScore))}%`, backgroundColor: healthColor(result.healthScore) }}
                  />
                </div>

                <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                  {isFr ? result.diagnosisFr : result.diagnosisAr}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-2xl p-3.5 bg-sky-500/10 space-y-1">
                    <div className="text-xs font-bold text-sky-600 flex items-center gap-1.5">
                      <Droplets className="w-4 h-4" />
                      <span>{isFr ? 'Arrosage' : 'الري والماء'}</span>
                    </div>
                    <p className="text-xs leading-relaxed">{isFr ? result.wateringFr : result.wateringAr}</p>
                  </div>
                  <div className="rounded-2xl p-3.5 bg-amber-500/10 space-y-1">
                    <div className="text-xs font-bold text-amber-600 flex items-center gap-1.5">
                      <Sun className="w-4 h-4" />
                      <span>{isFr ? 'Lumière & Soleil' : 'الشمس والإضاءة'}</span>
                    </div>
                    <p className="text-xs leading-relaxed">{isFr ? result.sunlightFr : result.sunlightAr}</p>
                  </div>
                </div>

                {(isFr ? result.symptomsFr : result.symptomsAr)?.length > 0 && (
                  <div className="rounded-2xl p-3.5 bg-[var(--bg-surface-alt)] space-y-1.5">
                    <div className="text-xs font-extrabold text-amber-600">
                      {isFr ? 'Signes & Symptômes observés' : 'الأعراض والملاحظات المرصودة'}
                    </div>
                    <ul className="list-disc list-inside text-xs space-y-1">
                      {(isFr ? result.symptomsFr : result.symptomsAr).map((s, idx) => (
                        <li key={idx}>{s}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {(isFr ? result.treatmentFr : result.treatmentAr)?.length > 0 && (
                  <div className="rounded-2xl p-3.5 bg-emerald-500/10 border border-emerald-500/25 space-y-1.5">
                    <div className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{isFr ? 'Traitement & Soins recommandés' : 'خطة العلاج والعناية العضوية'}</span>
                    </div>
                    <ul className="list-disc list-inside text-xs space-y-1">
                      {(isFr ? result.treatmentFr : result.treatmentAr).map((t, idx) => (
                        <li key={idx}>{t}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Offline Botanical & Foliar Diagnostics Encyclopedia */
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', ar: 'الكل', fr: 'Tout' },
                { id: 'tree_blessed', ar: 'أشجار مباركة', fr: 'Arbres bénis' },
                { id: 'herb', ar: 'أعشاب ونباتات منزلية', fr: 'Herbes & Plantes' },
                { id: 'disease_guide', ar: 'تشخيص أمراض الأوراق', fr: 'Maladies foliaires' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setAtlasFilter(f.id)}
                className="min-h-[38px] px-4 rounded-xl text-xs font-bold cursor-pointer"
                style={{
                  backgroundColor: atlasFilter === f.id ? 'var(--accent-primary)' : 'var(--bg-surface)',
                  color: atlasFilter === f.id ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {isFr ? f.fr : f.ar}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredAtlas.map((item) => (
              <article
                key={item.id}
                className="rounded-3xl p-5 space-y-3"
                style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', boxShadow: 'var(--shadow-card)' }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 flex items-center justify-center text-3xl shrink-0">
                    {item.emoji}
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold" style={{ color: 'var(--text-primary)' }}>
                      {isFr ? item.nameFr : item.nameAr}
                    </h3>
                    <div className="text-[11px] font-semibold text-emerald-600 italic">{item.scientific}</div>
                  </div>
                </div>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {isFr ? item.summaryFr : item.summaryAr}
                </p>
                <div className="rounded-xl p-2.5 bg-[var(--bg-surface-alt)] text-xs space-y-1">
                  <div className="font-bold text-sky-600">{isFr ? '💧 Entretien :' : '💧 العناية:'}</div>
                  <div>{isFr ? item.careFr : item.careAr}</div>
                </div>
                <div className="rounded-xl p-2.5 bg-amber-500/10 text-xs space-y-1">
                  <div className="font-bold text-amber-600">{isFr ? '🩺 Diagnostic foliaire :' : '🩺 علامات الصحة والمرض:'}</div>
                  <div>{isFr ? item.healthSignFr : item.healthSignAr}</div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
