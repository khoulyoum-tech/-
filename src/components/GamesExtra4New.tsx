import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Eye,
  Grid3X3,
  HelpCircle,
  Lightbulb,
  Puzzle,
  RotateCcw,
  Search,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';
import { playTasbeehTap } from '../utils/sound';
import {
  AKINATOR_CHARACTERS_DB,
  AKINATOR_QUESTIONS_FULL,
  AkinatorCharacter,
  AkinatorTraitKey,
} from '../data/akinatorCharacters';
import {
  playCardFlip,
  playGoldBarLock,
  playStudioApplause,
  playWrongGong,
} from '../utils/gameAudioEngine';

// ============================================================================
// 1. BRAIN TEST 2 — Interactive Lateral-Thinking & Tricky Puzzle Stages
// ============================================================================
interface BrainStage {
  id: number;
  titleAr: string;
  titleFr: string;
  promptAr: string;
  promptFr: string;
  hintAr: string;
  hintFr: string;
  kind:
    | 'feed_cat'
    | 'find_biggest_sun'
    | 'tap_hidden_moon'
    | 'unlock_chest'
    | 'count_triangles'
    | 'wake_owl'
    | 'balance_scale'
    | 'extinguish_candles'
    | 'mirror_parking'
    | 'color_trap'
    | 'bridge_weight'
    | 'repair_clock';
}

const BRAIN_STAGES: BrainStage[] = [
  {
    id: 1,
    titleAr: 'المرحلة ١: أيهم الأكبر حقاً؟',
    titleFr: 'Niveau 1 : Qui est vraiment le plus grand ?',
    promptAr: 'انقر على أضخم عنصر موجود في هذه الغرفة!',
    promptFr: 'Touchez l’élément réellement le plus gigantesque de tous !',
    hintAr: 'انظر خارج النافذة نحو الفضاء... الشمس أكبر من الفيل ومن القمر!',
    hintFr: 'Regardez par la fenêtre : le Soleil est bien plus grand que l’éléphant !',
    kind: 'find_biggest_sun',
  },
  {
    id: 2,
    titleAr: 'المرحلة ٢: أيقظ البومة النائمة',
    titleFr: 'Niveau 2 : Réveillez le hibou endormi',
    promptAr: 'البومة لا تستيقظ بالنقر عليها... اجعل الليل يحل أولاً!',
    promptFr: 'Le hibou dort tant qu’il fait jour... Faites tomber la nuit !',
    hintAr: 'اضغط على الشمس لإخفائها أو حركها خارج المشهد فيظهر الهلال وتستيقظ البومة.',
    hintFr: 'Touchez le Soleil pour le cacher : la nuit arrive et le hibou s’éveille !',
    kind: 'wake_owl',
  },
  {
    id: 3,
    titleAr: 'المرحلة ٣: أطعم القطة الجائعة',
    titleFr: 'Niveau 3 : Nourrissez le chat affamé',
    promptAr: 'السمكة بعيدة داخل الوعاء الزجاجي، ساعد القطة لتأكل!',
    promptFr: 'Le poisson est piégé sous cloche... Aidez le chat à manger !',
    hintAr: 'انقر أولاً على الغطاء الزجاجي لرفعه، ثم انقر على السمكة لتصل للقطة.',
    hintFr: 'Touchez d’abord la cloche en verre pour l’ouvrir, puis touchez le poisson.',
    kind: 'feed_cat',
  },
  {
    id: 4,
    titleAr: 'المرحلة ٤: أطفئ كل الشموع في وقت واحد',
    titleFr: 'Niveau 4 : Éteignez toutes les bougies',
    promptAr: 'كلما أطفأت شمعة قد تشتعل أخرى بالهواء، فكر بطريقة أذكى!',
    promptFr: 'Une bougie se rallume si vous soufflez vite... Soyez malin !',
    hintAr: 'استخدم زر "إغلاق النافذة" أولاً لكي لا تعود الرياح لإشعال الشموع، ثم أطفئها.',
    hintFr: 'Fermez d’abord la fenêtre pour bloquer le vent, puis éteignez les bougies.',
    kind: 'extinguish_candles',
  },
  {
    id: 5,
    titleAr: 'المرحلة ٥: كم مثلثاً في الشكل؟',
    titleFr: 'Niveau 5 : Combien de triangles ?',
    promptAr: 'احسب جميع المثلثات الصغيرة والكبيرة المتداخلة بدقة:',
    promptFr: 'Comptez tous les triangles, petits et imbriqués :',
    hintAr: 'يوجد ٣ مثلثات مفردة + مثلثان مزدوجان + المثلث الكبير الكامل = ٦ مثلثات.',
    hintFr: '3 petits + 2 doubles + 1 grand triangle complet = 6 triangles !',
    kind: 'count_triangles',
  },
  {
    id: 6,
    titleAr: 'المرحلة ٦: افتح صندوق الكنز السري',
    titleFr: 'Niveau 6 : Ouvrez le coffre au trésor',
    promptAr: 'القفل يحتاج كلمة السر المكتوبة بالرموز أعلى الصندوق!',
    promptFr: 'Le cadenas demande le code caché sur la carte !',
    hintAr: 'اجمع ٣ + ٤ = ٧ ثم ضع ١ ثم ٩ لتحصل على «٧١٩».',
    hintFr: 'Additionnez 3 + 4 = 7 puis 1 et 9 pour obtenir 719.',
    kind: 'unlock_chest',
  },
  {
    id: 7,
    titleAr: 'المرحلة ٧: أظهر الهلال الحقيقي في السماء',
    titleFr: 'Niveau 7 : Trouvez le vrai croissant caché',
    promptAr: 'السحابة الكثيفة تخبئ هلال الشهر... كيف تراه بوضوح؟',
    promptFr: 'Le nuage cache le croissant... Comment le dévoiler ?',
    hintAr: 'انقر على السحابة المظلمة لإبعادها من أمام الهلال المضيء.',
    hintFr: 'Touchez le nuage sombre pour l’écarter et révéler le croissant.',
    kind: 'tap_hidden_moon',
  },
  {
    id: 8,
    titleAr: 'المرحلة ٨: وازن كفتي الميزان بدقة',
    titleFr: 'Niveau 8 : Équilibrez la balance exacte',
    promptAr: 'الكفة اليمنى تحمل ٤٥ كغ — اختر الثقل الناقص في الكفة اليسرى لتتساوى الكفتان:',
    promptFr: 'Le plateau droit pèse 45 kg. Complétez le plateau gauche (27 + ?) :',
    hintAr: 'في الكفة اليسرى ٢٧ كغ بالفعل، تحتاج إلى ١٨ كغ (٢٧ + ١٨ = ٤٥).',
    hintFr: '27 + 18 = 45 kg ! Touchez le poids de 18 kg.',
    kind: 'balance_scale',
  },
  {
    id: 9,
    titleAr: 'المرحلة ٩: رقم موقف السيارة المخفي',
    titleFr: 'Niveau 9 : Le numéro de parking inversé',
    promptAr: 'المتسلسل الرقمي للمواقف هو: ١٦ — ٠٦ — ٦٨ — ٨٨ — [ ؟ ] — ٩٨',
    promptFr: 'Suite logique : 16 — 06 — 68 — 88 — [ ? ] — 98. Quel nombre manque ?',
    hintAr: 'اقلب الهاتف أو اقرأ الأرقام رأساً على عقب! ستجدها ٨٦، ٨٧، ٨٨، ٨٩، ٩٠، ٩١!',
    hintFr: 'Lisez les chiffres à l’envers ! La place manquante est 87.',
    kind: 'mirror_parking',
  },
  {
    id: 10,
    titleAr: 'المرحلة ١٠: خدعة اللون والكلمة',
    titleFr: 'Niveau 10 : Piège couleur vs mot',
    promptAr: 'لا تقرأ النص المكتوب... انقر فقط على الزر الذي لونه الفعلي «أخضر»!',
    promptFr: 'Ne lisez pas le mot : touchez le bouton réellement VERT !',
    hintAr: 'ركّز على لون خلفية الزر نفسه وليس ما كُتب داخله.',
    hintFr: 'Observez la couleur réelle du bouton vert, ignorez le texte.',
    kind: 'color_trap',
  },
  {
    id: 11,
    titleAr: 'المرحلة ١١: عبور الجسر الخشبي بأمان',
    titleFr: 'Niveau 11 : Traverser le pont fragile',
    promptAr: 'الجسر يتحمل ١٠٠ كغ فقط! المسافر وزنه ٧٥ كغ ومعه حقيبة ٣٥ كغ (المجموع ١١٠ كغ). ماذا يفعل؟',
    promptFr: 'Le pont supporte 100 kg max. Voyageur 75 kg + valise 35 kg. Solution ?',
    hintAr: 'يرسل الحقيبة أو يرمي الحجر الزائد (أو يحمل نصف الحمولة) لتنخفض الكتلة دون ١٠٠ كغ.',
    hintFr: 'Allégez la charge avant de traverser le pont.',
    kind: 'bridge_weight',
  },
  {
    id: 12,
    titleAr: 'المرحلة ١٢: اللغز الختامي — الساعة الصامتة',
    titleFr: 'Niveau 12 : L’horloge arrêtée',
    promptAr: 'كم مرة تتطابق عقارب الساعة (الساعات والدقائق) على بعضها خلال ٢٤ ساعة؟',
    promptFr: 'Combien de fois les aiguilles se superposent-elles en 24 heures ?',
    hintAr: 'في كل ١٢ ساعة تتطابق ١١ مرة فقط (وليس ١٢)، أي في اليوم الكامل ٢٢ مرة!',
    hintFr: '11 fois en 12h, donc exactement 22 fois en 24h !',
    kind: 'repair_clock',
  },
];

export const BrainTest2Game: React.FC<{ language: Language }> = ({ language }) => {
  const isFr = language === 'fr';
  const [stageIdx, setStageIdx] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  // Stage-specific interactive sub-states
  const [sunHidden, setSunHidden] = useState(false);
  const [lidRemoved, setLidRemoved] = useState(false);
  const [windowClosed, setWindowClosed] = useState(false);
  const [cloudCleared, setCloudCleared] = useState(false);
  const [bagDropped, setBagDropped] = useState(false);
  const [candlesLit, setCandlesLit] = useState<[boolean, boolean, boolean]>([true, true, true]);

  const stage = BRAIN_STAGES[stageIdx];

  const resetStageStates = () => {
    setSolved(false);
    setShowHint(false);
    setFeedback(null);
    setSunHidden(false);
    setLidRemoved(false);
    setWindowClosed(false);
    setCloudCleared(false);
    setBagDropped(false);
    setCandlesLit([true, true, true]);
  };

  const handleSolve = (msgAr: string, msgFr: string) => {
    playTasbeehTap();
    setSolved(true);
    setFeedback(isFr ? msgFr : msgAr);
  };

  const handleNext = () => {
    resetStageStates();
    setStageIdx((i) => (i + 1) % BRAIN_STAGES.length);
  };

  return (
    <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5 shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-rose-500 to-amber-500 text-white flex items-center justify-center shadow">
            <Lightbulb className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-[var(--text-primary)]">
              {isFr ? 'Brain Test 2 — Énigmes Astucieuses' : 'لعبة اختبار العقل ٢ (Brain Test 2)'}
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              {isFr ? stage.titleFr : stage.titleAr}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className="min-h-[38px] px-3 rounded-xl bg-amber-500/15 text-amber-600 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
            <span>{isFr ? 'Indice' : 'تلميح'}</span>
          </button>
          <button
            type="button"
            onClick={resetStageStates}
            className="min-h-[38px] px-3 rounded-xl bg-[var(--bg-surface-alt)] text-[var(--text-primary)] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isFr ? 'Recommencer' : 'إعادة'}</span>
          </button>
        </div>
      </div>

      <div className="rounded-2xl bg-[var(--bg-surface-alt)] p-4 text-center space-y-1.5">
        <p className="text-sm sm:text-base font-extrabold text-[var(--text-primary)]">
          {isFr ? stage.promptFr : stage.promptAr}
        </p>
        {showHint && (
          <p className="text-xs font-semibold text-amber-600 bg-amber-500/10 rounded-xl px-3 py-2">
            💡 {isFr ? stage.hintFr : stage.hintAr}
          </p>
        )}
      </div>

      {/* Interactive Puzzle Canvas */}
      <div className="rounded-3xl border border-[var(--border-subtle)] bg-gradient-to-b from-slate-900 to-slate-950 text-white p-5 sm:p-7 min-h-[260px] flex flex-col items-center justify-center gap-5 relative overflow-hidden">
        {stage.kind === 'find_biggest_sun' && (
          <div className="grid grid-cols-3 gap-4 items-center w-full max-w-md text-center">
            <button
              type="button"
              onClick={() => setFeedback(isFr ? 'L’éléphant est grand, mais regardez plus haut !' : 'الفيل ضخم لكن هناك شيء أكبر في السماء!')}
              className="p-4 rounded-2xl bg-white/10 hover:bg-white/20 flex flex-col items-center gap-2 cursor-pointer"
            >
              <span className="text-5xl">🐘</span>
              <span className="text-xs font-bold">{isFr ? 'Éléphant' : 'فيل ضخم'}</span>
            </button>
            <button
              type="button"
              onClick={() => setFeedback(isFr ? 'La montagne est haute, cherchez plus loin !' : 'الجبل كبير لكن فكر في الكون!')}
              className="p-4 rounded-2xl bg-white/10 hover:bg-white/20 flex flex-col items-center gap-2 cursor-pointer"
            >
              <span className="text-5xl">🏔️</span>
              <span className="text-xs font-bold">{isFr ? 'Montagne' : 'جبل عالٍ'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleSolve('أحسنت! الشمس تفوق الأرض حجماً بمليون مرة.', 'Bravo ! Le Soleil est un million de fois plus grand !')}
              className="p-4 rounded-2xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/50 flex flex-col items-center gap-2 cursor-pointer"
            >
              <span className="text-4xl">☀️</span>
              <span className="text-xs font-bold">{isFr ? 'Soleil' : 'الشمس'}</span>
            </button>
          </div>
        )}

        {stage.kind === 'wake_owl' && (
          <div className="w-full max-w-md flex flex-col items-center gap-5">
            <div className="flex items-center justify-between w-full px-6">
              <button
                type="button"
                onClick={() => {
                  setSunHidden(true);
                  handleSolve('رائع! حلّ الظلام فاستيقظت البومة الليلية.', 'Parfait ! La nuit est tombée et le hibou est réveillé.');
                }}
                className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 transition cursor-pointer"
              >
                <span className="text-5xl">{sunHidden ? '🌙' : '☀️'}</span>
                <div className="text-[11px] mt-1 font-bold">{sunHidden ? (isFr ? 'Nuit' : 'ليل') : (isFr ? 'Cacher Soleil' : 'إخفاء الشمس')}</div>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!sunHidden) setFeedback(isFr ? 'Il fait encore jour, le hibou dort !' : 'ما زال النهار ساطعاً، البومة ترفض الاستيقاظ!');
                }}
                className="p-4 rounded-2xl bg-white/10 flex flex-col items-center gap-1 cursor-pointer"
              >
                <span className="text-6xl">{sunHidden ? '🦉' : '😴'}</span>
                <span className="text-xs font-bold">{sunHidden ? (isFr ? 'Éveillé !' : 'مستيقظة!') : (isFr ? 'Dort...' : 'نائمة...')}</span>
              </button>
            </div>
          </div>
        )}

        {stage.kind === 'feed_cat' && (
          <div className="w-full max-w-md flex items-center justify-around">
            <div className="flex flex-col items-center gap-2">
              <span className="text-6xl">{solved ? '😻' : '😿'}</span>
              <span className="text-xs font-bold">{solved ? (isFr ? 'Rassasié !' : 'شبعانة وسعيدة!') : (isFr ? 'Affamé' : 'جائعة')}</span>
            </div>
            <div className="flex flex-col items-center gap-3">
              {!lidRemoved && (
                <button
                  type="button"
                  onClick={() => {
                    playTasbeehTap();
                    setLidRemoved(true);
                    setFeedback(isFr ? 'Cloche retirée ! Touchez maintenant le poisson.' : 'تم رفع الغطاء! انقر الآن على السمكة.');
                  }}
                  className="px-4 py-2 rounded-xl bg-sky-500/30 border border-sky-300 text-xs font-bold cursor-pointer"
                >
                  🫧 {isFr ? 'Retirer la cloche' : 'ارفع الغطاء الزجاجي'}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (!lidRemoved) {
                    setFeedback(isFr ? 'La cloche en verre bloque le poisson !' : 'الغطاء الزجاجي يمنع القطة من الوصول!');
                    return;
                  }
                  handleSolve('بالصحة والهناء! أكلت القطة السمكة.', 'Miam ! Le chat a bien mangé son poisson.');
                }}
                className="p-4 rounded-2xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/40 text-5xl cursor-pointer"
              >
                🐟
              </button>
            </div>
          </div>
        )}

        {stage.kind === 'extinguish_candles' && (
          <div className="w-full max-w-md space-y-5 text-center">
            <div className="flex items-center justify-center gap-4">
              {candlesLit.map((lit, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    const next: [boolean, boolean, boolean] = [...candlesLit] as [boolean, boolean, boolean];
                    next[idx] = false;
                    if (!windowClosed && idx > 0) {
                      next[idx - 1] = true;
                      setFeedback(isFr ? 'Le vent de la fenêtre les rallume ! Fermez-la.' : 'هواء النافذة أعاد إشعال الشمعة!');
                    }
                    setCandlesLit(next);
                    if (next.every((c) => !c)) {
                      handleSolve('عبقري! أغلقت النافذة ثم أطفأت الشموع كلها.', 'Génial ! Fenêtre fermée, toutes les bougies sont éteintes.');
                    }
                  }}
                  className="p-3 rounded-2xl bg-white/10 text-4xl cursor-pointer"
                >
                  {lit ? '🕯️🔥' : '🕯️'}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setWindowClosed(true);
                setFeedback(isFr ? 'Fenêtre fermée ! Éteignez les bougies.' : 'تم إغلاق النافذة! أطفئ الشموع الآن.');
              }}
              className="px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
              style={{ backgroundColor: windowClosed ? '#10b981' : '#0ea5e9', color: '#04121f' }}
            >
              🪟 {windowClosed ? (isFr ? 'Fenêtre fermée ✓' : 'النافذة مغلقة ✓') : (isFr ? 'Fermer la fenêtre' : 'إغلاق النافذة')}
            </button>
          </div>
        )}

        {stage.kind === 'count_triangles' && (
          <div className="w-full max-w-md flex flex-col items-center gap-4">
            <svg viewBox="0 0 220 140" className="w-56 h-36">
              <polygon points="110,12 20,125 200,125" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" strokeWidth="3" />
              <line x1="110" y1="12" x2="75" y2="125" stroke="#fbbf24" strokeWidth="2.5" />
              <line x1="110" y1="12" x2="145" y2="125" stroke="#fbbf24" strokeWidth="2.5" />
            </svg>
            <div className="flex gap-2.5">
              {[3, 4, 5, 6].map((ans) => (
                <button
                  key={ans}
                  type="button"
                  onClick={() => {
                    if (ans === 6) {
                      handleSolve('إجابة دقيقة! ٣ صغيرة + ٢ مزدوجة + ١ كبير = ٦ مثلثات.', 'Exact ! 3 petits + 2 doubles + 1 grand = 6 triangles.');
                    } else {
                      setFeedback(isFr ? 'Pas tout à fait, comptez aussi les combinaisons !' : 'احسب المثلثات المتداخلة أيضاً!');
                    }
                  }}
                  className="w-12 h-12 rounded-xl bg-white/10 hover:bg-sky-500 font-extrabold text-lg cursor-pointer"
                >
                  {formatDigits(ans)}
                </button>
              ))}
            </div>
          </div>
        )}

        {stage.kind === 'unlock_chest' && (
          <div className="w-full max-w-md flex flex-col items-center gap-4">
            <div className="text-6xl">{solved ? '💎🧰✨' : '🔒🧰'}</div>
            <div className="text-xs px-3 py-1.5 rounded-xl bg-white/10 font-mono tracking-widest">
              [ 3 ] + [ 4 ] → 7 · |1| · (9)
            </div>
            <div className="flex flex-wrap justify-center gap-2.5">
              {['518', '719', '349', '917'].map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    if (code === '719') {
                      handleSolve('انفتح الصندوق! ذكاء حاد.', 'Coffre déverrouillé ! Bravo.');
                    } else {
                      setFeedback(isFr ? 'Mauvais code, observez les indices.' : 'رمز خاطئ، راجع الأرقام!');
                    }
                  }}
                  className="px-4 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500 text-white font-black text-sm cursor-pointer"
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        )}

        {stage.kind === 'tap_hidden_moon' && (
          <div className="w-full max-w-md flex flex-col items-center gap-4">
            <div className="relative w-52 h-32 rounded-2xl bg-slate-950 border border-white/10 flex items-center justify-center overflow-hidden">
              <button
                type="button"
                onClick={() => {
                  if (!cloudCleared) {
                    setFeedback(isFr ? 'Le nuage bloque la vue ! Écartez-le d’abord.' : 'السحابة ما زالت تغطي السماء، أنقر عليها لإزاحتها أولاً!');
                  } else {
                    handleSolve('أبصرت الهلال الوليد بوضوح!', 'Croissant lunaire repéré !');
                  }
                }}
                className="text-5xl cursor-pointer transition-transform hover:scale-110"
              >
                🌙
              </button>
              {!cloudCleared && (
                <button
                  type="button"
                  onClick={() => {
                    playTasbeehTap();
                    setCloudCleared(true);
                    setFeedback(isFr ? 'Nuage écarté ! Touchez maintenant le croissant.' : 'أبعدت السحابة! اضغط الآن على الهلال.');
                  }}
                  className="absolute inset-0 bg-slate-800/90 hover:bg-slate-700/90 flex flex-col items-center justify-center gap-1 cursor-pointer transition"
                >
                  <span className="text-5xl">☁️☁️</span>
                  <span className="text-[11px] font-bold text-slate-200">{isFr ? 'Toucher pour déplacer' : 'اضغط لإبعاد السحابة'}</span>
                </button>
              )}
            </div>
          </div>
        )}

        {stage.kind === 'balance_scale' && (
          <div className="w-full max-w-md flex flex-col items-center gap-4">
            <div className="flex items-center justify-center gap-6 text-center">
              <div className="px-4 py-3 rounded-2xl bg-amber-500/15 border border-amber-400/50">
                <div className="text-[11px] text-amber-200">الكفة اليسرى</div>
                <div className="text-lg font-black">٢٧ + ؟ كغ</div>
              </div>
              <span className="text-2xl">⚖️</span>
              <div className="px-4 py-3 rounded-2xl bg-emerald-500/15 border border-emerald-400/50">
                <div className="text-[11px] text-emerald-200">الكفة اليمنى</div>
                <div className="text-lg font-black">٤٥ كغ</div>
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-2.5">
              {[15, 18, 22, 25].map((wt) => (
                <button
                  key={wt}
                  type="button"
                  onClick={() => {
                    if (wt === 18) {
                      handleSolve('توازنت الكفتان تماماً (٢٧ + ١٨ = ٤٥ كغ)!', 'Équilibre parfait : 27 + 18 = 45 kg !');
                    } else {
                      setFeedback(isFr ? 'Déséquilibre ! Vérifiez la différence.' : 'الميزان لا يزال مائلاً، احسب الفرق بدقة!');
                    }
                  }}
                  className="min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-amber-500 hover:text-slate-950 font-black text-sm cursor-pointer"
                >
                  {formatDigits(wt)} كغ
                </button>
              ))}
            </div>
          </div>
        )}

        {stage.kind === 'mirror_parking' && (
          <div className="w-full max-w-md flex flex-col items-center gap-4">
            <div className="grid grid-cols-6 gap-1.5 w-full font-mono text-sm font-black text-center" dir="ltr">
              {['16', '06', '68', '88', '?', '98'].map((slot, i) => (
                <div
                  key={i}
                  className="py-3 rounded-xl border border-amber-400/40 bg-white/5"
                >
                  {slot === '?' ? (solved ? '87' : '?') : slot}
                </div>
              ))}
            </div>
            <div className="flex flex-wrap justify-center gap-2.5">
              {['89', '87', '92', '78'].map((ans) => (
                <button
                  key={ans}
                  type="button"
                  onClick={() => {
                    if (ans === '87') {
                      handleSolve('ممتاز! الأرقام مقلوبة: ٨٦، ٨٧، ٨٨، ٨٩، ٩٠، ٩١.', 'Génial ! C’est 87 lu à l’envers !');
                    } else {
                      setFeedback(isFr ? 'Indice : retournez l’écran mentalement !' : 'حاول قراءة الأرقام بالمقلوب رأساً على عقب!');
                    }
                  }}
                  className="min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-sky-500 font-black text-sm cursor-pointer"
                >
                  {ans}
                </button>
              ))}
            </div>
          </div>
        )}

        {stage.kind === 'color_trap' && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full max-w-md">
            {[
              { label: 'أخضر', bg: '#DC2626', isGreenBg: false },
              { label: 'أحمر', bg: '#2563EB', isGreenBg: false },
              { label: 'أزرق', bg: '#059669', isGreenBg: true },
              { label: 'أصفر', bg: '#9333EA', isGreenBg: false },
            ].map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  if (item.isGreenBg) {
                    handleSolve('قوة ملاحظة فائقة! لون الزر نفسه هو الأخضر.', 'Œil de lynx ! Ce bouton est bien vert.');
                  } else {
                    setFeedback(isFr ? 'Piège ! Regardez la couleur du bouton, pas le texte.' : 'وقعت في الفخ! انظر للون الزر الحقيقي وليس للكلمة.');
                  }
                }}
                className="min-h-[52px] rounded-2xl font-black text-white text-sm shadow-lg cursor-pointer transition hover:scale-105"
                style={{ backgroundColor: item.bg }}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}

        {stage.kind === 'bridge_weight' && (
          <div className="w-full max-w-md flex flex-col items-center gap-4 text-center">
            <div className="text-xs font-bold px-3 py-1.5 rounded-xl bg-white/10">
              الوزن الحالي على الجسر: {bagDropped ? '٧٥ كغ (آمن للعبور!)' : '٧٥ + ٣٥ = ١١٠ كغ (خطر!)'}
            </div>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => {
                  playTasbeehTap();
                  setBagDropped(true);
                  setFeedback(isFr ? 'Valise posée ! Traversez maintenant en toute sécurité.' : 'وضعت الحقيبة جانباً! يمكنه العبور الآن ثم سحبها.');
                }}
                className="px-4 py-2.5 rounded-xl bg-amber-500/20 border border-amber-400 text-xs font-bold cursor-pointer"
              >
                🧳 {bagDropped ? 'الحقيبة على الضفة ✓' : 'إنزال الحقيبة (٣٥ كغ)'}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!bagDropped) {
                    setFeedback(isFr ? 'Trop lourd ! Le pont risque de céder à 110 kg.' : 'الوزن ١١٠ كغ سيكسر الجسر! خفّف الحمولة أولاً.');
                  } else {
                    handleSolve('عبر بأمان تام ثم سحب الحقيبة بالحبل!', 'Traversée réussie en toute sécurité !');
                  }
                }}
                className="px-5 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs cursor-pointer"
              >
                🚶 عبور الجسر الآن
              </button>
            </div>
          </div>
        )}

        {stage.kind === 'repair_clock' && (
          <div className="w-full max-w-md flex flex-col items-center gap-4">
            <div className="text-5xl">🕛</div>
            <div className="flex flex-wrap justify-center gap-2.5">
              {[24, 22, 12, 20].map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => {
                    if (cnt === 22) {
                      handleSolve('إجابة أسطورية! ١١ مرة في ١٢ ساعة = ٢٢ مرة في ٢٤ ساعة.', 'Exact ! 22 fois par jour de 24h.');
                    } else {
                      setFeedback(isFr ? 'Attention, entre 11h et 13h elles ne se croisent qu’une seule fois à 12h !' : 'انتبه: بين ١١ و١ لا تتطابق العقارب إلا مرة واحدة عند ١٢ تماماً!');
                    }
                  }}
                  className="min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-amber-500 hover:text-slate-950 font-black text-sm cursor-pointer"
                >
                  {formatDigits(cnt)} مرة
                </button>
              ))}
            </div>
          </div>
        )}

        {feedback && (
          <div
            className="px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2"
            style={{
              backgroundColor: solved ? 'rgba(16,185,129,0.22)' : 'rgba(245,158,11,0.2)',
              color: solved ? '#6ee7b7' : '#fde68a',
            }}
          >
            {solved && <CheckCircle2 className="w-4 h-4 shrink-0" />}
            <span>{feedback}</span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {BRAIN_STAGES.map((st, idx) => (
            <button
              key={st.id}
              type="button"
              onClick={() => {
                resetStageStates();
                setStageIdx(idx);
              }}
              className="w-8 h-8 rounded-lg text-xs font-extrabold cursor-pointer"
              style={{
                backgroundColor: stageIdx === idx ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: stageIdx === idx ? 'var(--accent-contrast)' : 'var(--text-secondary)',
              }}
            >
              {formatDigits(idx + 1)}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={handleNext}
          className="min-h-[42px] px-5 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-bold cursor-pointer"
        >
          {isFr ? 'Niveau suivant →' : 'المرحلة التالية ←'}
        </button>
      </div>
    </section>
  );
};

// ============================================================================
// 2. AKINATOR GENIE — Deep Multi-Question Arab & Global Character Mind-Reader
// ============================================================================
const AKINATOR_LEARNED_STORAGE_KEY = 'maalem_akinator_learned_v1';

function loadLearnedCharacters(): AkinatorCharacter[] {
  try {
    const raw = localStorage.getItem(AKINATOR_LEARNED_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AkinatorCharacter[]) : [];
  } catch {
    return [];
  }
}

export const AkinatorGenieGame: React.FC<{ language: Language }> = ({ language }) => {
  const isFr = language === 'fr';
  const [learnedChars, setLearnedChars] = useState<AkinatorCharacter[]>(loadLearnedCharacters);
  const allCharacters = useMemo(
    () => [...learnedChars, ...AKINATOR_CHARACTERS_DB],
    [learnedChars]
  );

  const [scores, setScores] = useState<Record<string, number>>(() =>
    Object.fromEntries([...learnedChars, ...AKINATOR_CHARACTERS_DB].map((e) => [e.id, 10]))
  );
  const [asked, setAsked] = useState<AkinatorTraitKey[]>([]);
  const [answeredTraits, setAnsweredTraits] = useState<Partial<Record<AkinatorTraitKey, boolean>>>({});
  const [rejectedIds, setRejectedIds] = useState<string[]>([]);
  const [guessed, setGuessed] = useState<AkinatorCharacter | null>(null);
  const [outcome, setOutcome] = useState<'none' | 'won' | 'gave_up'>('none');
  const [showPoolDrawer, setShowPoolDrawer] = useState(false);
  const [poolFilter, setPoolFilter] = useState('');
  const [customName, setCustomName] = useState('');
  const [customDesc, setCustomDesc] = useState('');
  const [sessionMode, setSessionMode] = useState<'deep20' | 'marathon30'>('deep20');

  const maxQuestionCap = sessionMode === 'marathon30' ? 30 : 20;

  const sortedCandidates = useMemo(
    () =>
      [...allCharacters]
        .filter((c) => !rejectedIds.includes(c.id))
        .sort((a, b) => (scores[b.id] ?? 10) - (scores[a.id] ?? 10)),
    [allCharacters, rejectedIds, scores]
  );

  // Pick next question with maximum information split among top 18 remaining candidates
  const currentQuestion = useMemo(() => {
    const remaining = AKINATOR_QUESTIONS_FULL.filter((q) => !asked.includes(q.trait));
    if (remaining.length === 0) return null;
    const pool = sortedCandidates.slice(0, Math.max(8, Math.min(22, sortedCandidates.length)));
    let best = remaining[0];
    let bestScore = -1;
    for (const q of remaining) {
      let trues = 0;
      for (const cand of pool) {
        if (cand.traits[q.trait] === true) trues += 1;
      }
      const falses = pool.length - trues;
      const balance = Math.min(trues, falses) * 2 - Math.abs(trues - falses) * 0.15;
      if (balance > bestScore) {
        bestScore = balance;
        best = q;
      }
    }
    return best;
  }, [asked, sortedCandidates]);

  const progressPct = Math.min(100, Math.round((asked.length / Math.min(maxQuestionCap, AKINATOR_QUESTIONS_FULL.length)) * 100));

  const answerQuestion = (weight: 2 | 1 | 0 | -1 | -2) => {
    if (!currentQuestion) return;
    playCardFlip();
    const trait = currentQuestion.trait;
    const nextAsked = [...asked, trait];
    const nextAnswered = { ...answeredTraits };
    if (weight > 0) nextAnswered[trait] = true;
    else if (weight < 0) nextAnswered[trait] = false;

    const nextScores: Record<string, number> = { ...scores };
    for (const ent of allCharacters) {
      const hasTrait = ent.traits[trait] === true;
      const prev = nextScores[ent.id] ?? 10;
      if (weight === 2) nextScores[ent.id] = prev + (hasTrait ? 7 : -7);
      else if (weight === 1) nextScores[ent.id] = prev + (hasTrait ? 4 : -2);
      else if (weight === -1) nextScores[ent.id] = prev + (hasTrait ? -2 : 4);
      else if (weight === -2) nextScores[ent.id] = prev + (hasTrait ? -7 : 7);
      else nextScores[ent.id] = prev;
    }

    setScores(nextScores);
    setAsked(nextAsked);
    setAnsweredTraits(nextAnswered);

    const ranked = [...allCharacters]
      .filter((c) => !rejectedIds.includes(c.id))
      .sort((a, b) => (nextScores[b.id] ?? 10) - (nextScores[a.id] ?? 10));

    if (ranked.length === 0) {
      setOutcome('gave_up');
      return;
    }

    const topLead = ranked.length > 1 ? (nextScores[ranked[0].id] ?? 0) - (nextScores[ranked[1].id] ?? 0) : 24;
    const minAskBeforeGuess = sessionMode === 'marathon30' ? 16 : 11;
    const exhaustedAllQuestions = nextAsked.length >= Math.min(maxQuestionCap, AKINATOR_QUESTIONS_FULL.length);

    if (exhaustedAllQuestions || (nextAsked.length >= minAskBeforeGuess && topLead >= 14)) {
      setGuessed(ranked[0]);
      playGoldBarLock();
    }
  };

  const handleRejectGuess = (action: 'continue' | 'try_next') => {
    if (!guessed) return;
    playWrongGong();
    const nextRejected = [...rejectedIds, guessed.id];
    setRejectedIds(nextRejected);
    const remainingCandidates = sortedCandidates.filter((c) => c.id !== guessed.id);

    if (remainingCandidates.length === 0) {
      setGuessed(null);
      setOutcome('gave_up');
      return;
    }

    const hasMoreQuestions = asked.length < AKINATOR_QUESTIONS_FULL.length;
    if (action === 'continue' && hasMoreQuestions) {
      // Clear guess so Akinator keeps questioning deeply!
      setGuessed(null);
    } else {
      setGuessed(remainingCandidates[0]);
    }
  };

  const handleTeachCharacter = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = customName.trim();
    if (!cleanName) return;
    const newChar: AkinatorCharacter = {
      id: `learned_${Date.now()}`,
      nameAr: cleanName,
      nameFr: cleanName,
      categoryAr: 'شخصية أضفتها أنت',
      descAr: customDesc.trim() || 'شخصية مميزة تم تعليمها للمارد في هذه الجلسة.',
      descFr: customDesc.trim() || 'Personnalité apprise au Génie.',
      emoji: '🌟',
      traits: { ...answeredTraits },
    };
    const nextLearned = [newChar, ...learnedChars].slice(0, 60);
    setLearnedChars(nextLearned);
    try {
      localStorage.setItem(AKINATOR_LEARNED_STORAGE_KEY, JSON.stringify(nextLearned));
    } catch {
      // ignore
    }
    playStudioApplause();
    setCustomName('');
    setCustomDesc('');
    resetGame(nextLearned);
  };

  const resetGame = (customList = learnedChars) => {
    const merged = [...customList, ...AKINATOR_CHARACTERS_DB];
    setScores(Object.fromEntries(merged.map((e) => [e.id, 10])));
    setAsked([]);
    setAnsweredTraits({});
    setRejectedIds([]);
    setGuessed(null);
    setOutcome('none');
  };

  const filteredPool = useMemo(() => {
    const q = poolFilter.trim().toLowerCase();
    if (!q) return allCharacters;
    return allCharacters.filter(
      (c) =>
        c.nameAr.includes(q) ||
        c.nameFr.toLowerCase().includes(q) ||
        c.categoryAr.includes(q)
    );
  }, [allCharacters, poolFilter]);

  return (
    <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5 shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-purple-600 to-amber-500 text-white flex items-center justify-center shadow text-xl">
            🧞
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-[var(--text-primary)]">
              {isFr ? 'Akinator Pro — Génie Arabe & Mondial' : 'أكيناتور الشامل — المارد قارئ الأفكار'}
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              {isFr
                ? `Base enrichie de ${allCharacters.length} figures arabes & mondiales · Questions adaptatives longues`
                : `موسوعة تضم ${formatDigits(allCharacters.length)} شخصية عربية وإسلامية وعالمية مع ٣٠ سؤالاً استنتاجياً عميقاً`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSessionMode((m) => (m === 'deep20' ? 'marathon30' : 'deep20'))}
            className="min-h-[38px] px-3 rounded-xl bg-purple-600/15 text-purple-700 dark:text-purple-300 text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            {sessionMode === 'marathon30'
              ? isFr ? 'Mode Marathon (30 Q)' : 'الوضع الطويل (٣٠ سؤالاً)'
              : isFr ? 'Mode Classique (20 Q)' : 'الوضع العميق (٢٠ سؤالاً)'}
          </button>
          <button
            type="button"
            onClick={() => setShowPoolDrawer((v) => !v)}
            className="min-h-[38px] px-3 rounded-xl bg-[var(--bg-surface-alt)] text-[var(--text-primary)] text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            {showPoolDrawer
              ? isFr ? 'Masquer la liste' : 'إخفاء الشخصيات'
              : isFr ? `Voir (${allCharacters.length})` : `دليل الشخصيات (${formatDigits(allCharacters.length)})`}
          </button>
          <button
            type="button"
            onClick={() => resetGame()}
            className="min-h-[38px] px-3.5 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isFr ? 'Nouvelle partie' : 'جولة جديدة'}</span>
          </button>
        </div>
      </div>

      {/* Genie Stage Card */}
      <div className="rounded-3xl p-5 sm:p-6 bg-gradient-to-br from-[#2e0654] via-[#431582] to-[#131438] text-white space-y-5 shadow-xl relative overflow-hidden">
        <div className="space-y-1.5">
          <div className="flex flex-wrap justify-between gap-2 text-[11px] font-bold text-purple-200">
            <span>
              {isFr
                ? `Question ${asked.length + 1} / ${maxQuestionCap}`
                : `السؤال ${formatDigits(asked.length + 1)} من أصل ${formatDigits(maxQuestionCap)} · المرشحون المتبقون: ${formatDigits(sortedCandidates.length)}`}
            </span>
            <span className="tabular-nums">{formatDigits(progressPct)}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-white/15 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-300" style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        {outcome === 'won' && guessed ? (
          <div className="text-center space-y-4 py-4">
            <div className="text-6xl">{guessed.emoji}</div>
            <h4 className="text-2xl sm:text-3xl font-black text-amber-300">
              🎉 {isFr ? 'Bravo ! Le Génie a encore deviné juste !' : `أصبت! أنت تفكر في ${guessed.nameAr}`}
            </h4>
            <p className="text-sm text-purple-100 max-w-md mx-auto">
              {isFr ? guessed.descFr : guessed.descAr}
            </p>
            <button
              type="button"
              onClick={() => resetGame()}
              className="min-h-[44px] px-6 rounded-xl bg-amber-400 text-slate-950 font-extrabold text-sm cursor-pointer"
            >
              {isFr ? 'Jouer une autre manche' : 'العب تحدياً جديداً الآن'}
            </button>
          </div>
        ) : outcome === 'gave_up' ? (
          <form onSubmit={handleTeachCharacter} className="max-w-lg mx-auto space-y-4 py-2 text-center">
            <div className="text-5xl">🧞📝</div>
            <h4 className="text-xl font-black text-amber-300">
              {isFr ? 'Vous m’avez battu ! Apprenez-moi qui c’était :' : 'لقد تفوّقت على المارد هذه المرة! علّمني من كانت شخصيتك:'}
            </h4>
            <div className="grid grid-cols-1 gap-2.5 text-right">
              <input
                type="text"
                required
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="اسم الشخصية (عربية أو عالمية)..."
                className="w-full min-h-[44px] px-4 rounded-xl bg-white/15 border border-white/25 text-white placeholder-purple-200/70 text-sm outline-none"
              />
              <input
                type="text"
                value={customDesc}
                onChange={(e) => setCustomDesc(e.target.value)}
                placeholder="وصف مختصر (عالم، لاعب، صحابي، شاعر...)..."
                className="w-full min-h-[44px] px-4 rounded-xl bg-white/15 border border-white/25 text-white placeholder-purple-200/70 text-sm outline-none"
              />
            </div>
            <div className="flex flex-wrap justify-center gap-2.5">
              <button
                type="submit"
                className="min-h-[44px] px-5 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs cursor-pointer"
              >
                {isFr ? 'Enregistrer & Rejouer' : 'حفظ الشخصية وتدريب المارد'}
              </button>
              <button
                type="button"
                onClick={() => resetGame()}
                className="min-h-[44px] px-5 rounded-xl bg-white/15 text-white font-bold text-xs cursor-pointer"
              >
                {isFr ? 'Rejouer directement' : 'إعادة اللعب بدون حفظ'}
              </button>
            </div>
          </form>
        ) : guessed ? (
          <div className="text-center space-y-4 py-3">
            <div className="text-6xl">{guessed.emoji}</div>
            <div className="space-y-1">
              <div className="text-xs font-bold text-amber-300">
                {guessed.categoryAr} · {isFr ? 'Je pense à...' : 'بعد تحليل إجاباتك، أعتقد أنك تفكر في:'}
              </div>
              <h4 className="text-2xl sm:text-3xl font-black text-white">
                {isFr ? guessed.nameFr : guessed.nameAr}
              </h4>
              <p className="text-sm text-purple-100 max-w-md mx-auto">
                {isFr ? guessed.descFr : guessed.descAr}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  playStudioApplause();
                  setOutcome('won');
                }}
                className="min-h-[44px] px-5 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs cursor-pointer"
              >
                ✓ {isFr ? 'Oui, exactement !' : 'نعم، أصبت! هي شخصيتي'}
              </button>
              {asked.length < AKINATOR_QUESTIONS_FULL.length && (
                <button
                  type="button"
                  onClick={() => handleRejectGuess('continue')}
                  className="min-h-[44px] px-5 rounded-xl bg-sky-500 text-slate-950 font-extrabold text-xs cursor-pointer"
                >
                  🔍 {isFr ? 'Non, continue tes questions !' : 'لا، أكمل الأسئلة لتتأكد أكثر'}
                </button>
              )}
              <button
                type="button"
                onClick={() => handleRejectGuess('try_next')}
                className="min-h-[44px] px-4 rounded-xl bg-white/15 text-white font-bold text-xs cursor-pointer"
              >
                ✕ {isFr ? 'Proposer un autre nom' : 'اعرض التخمين التالي'}
              </button>
            </div>
          </div>
        ) : currentQuestion ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            <div className="md:col-span-4 flex flex-col items-center text-center space-y-2">
              <div className="w-24 h-24 rounded-full bg-gradient-to-b from-amber-300/30 to-purple-500/30 border-2 border-amber-300/70 flex items-center justify-center text-6xl shadow-lg">
                🧞‍♂️
              </div>
              <span className="text-xs font-bold text-amber-200">
                {asked.length < 4
                  ? '« ضع في ذهنك شخصية عربية أو عالمية شهيرة... »'
                  : asked.length < 9
                    ? '« بدأت الدائرة تضيق حول شخصيتك... »'
                    : '« أوشكت على كشف الاسم بدقة! »'}
              </span>
              {sortedCandidates[0] && asked.length >= 4 && (
                <button
                  type="button"
                  onClick={() => {
                    playGoldBarLock();
                    setGuessed(sortedCandidates[0]);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-amber-400/20 border border-amber-300/40 text-[11px] font-bold text-amber-200 cursor-pointer"
                >
                  {isFr ? 'Deviner maintenant' : 'اخطف التخمين الآن'}
                </button>
              )}
            </div>

            <div className="md:col-span-8 space-y-4">
              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 p-4 text-base sm:text-lg font-extrabold leading-relaxed">
                {isFr ? currentQuestion.qFr : currentQuestion.qAr}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {(
                  [
                    { w: 2 as const, ar: 'نعم بالتأكيد', fr: 'Oui', bg: '#10b981' },
                    { w: -2 as const, ar: 'لا أبداً', fr: 'Non', bg: '#ef4444' },
                    { w: 0 as const, ar: 'لا أعلم', fr: 'Ne sais pas', bg: '#64748b' },
                    { w: 1 as const, ar: 'من المرجح نعم', fr: 'Probablement', bg: '#0ea5e9' },
                    { w: -1 as const, ar: 'على الأرجح لا', fr: 'Prob. pas', bg: '#f97316' },
                  ]
                ).map((btn) => (
                  <button
                    key={btn.fr}
                    type="button"
                    onClick={() => answerQuestion(btn.w)}
                    className="min-h-[46px] px-2.5 py-2 rounded-xl text-xs font-extrabold text-white shadow cursor-pointer hover:brightness-110 transition"
                    style={{ backgroundColor: btn.bg }}
                  >
                    {isFr ? btn.fr : btn.ar}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-4 space-y-3">
            <button
              type="button"
              onClick={() => setGuessed(sortedCandidates[0] || null)}
              className="min-h-[44px] px-6 rounded-xl bg-amber-400 text-slate-950 font-black text-sm cursor-pointer"
            >
              {isFr ? 'Révéler la réponse !' : 'اكشف نتيجة المارد النهائية'}
            </button>
          </div>
        )}
      </div>

      {/* Expandable Full Arab & Global Character Index */}
      {showPoolDrawer ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-[var(--text-primary)]">
              جميع الشخصيات العربية والعالمية والمشهورة في ذاكرة المارد ({formatDigits(filteredPool.length)}):
            </span>
            <input
              type="text"
              value={poolFilter}
              onChange={(e) => setPoolFilter(e.target.value)}
              placeholder="ابحث عن شخصية أو فئة..."
              className="min-h-[36px] px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs outline-none"
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-64 overflow-y-auto">
            {filteredPool.map((c) => (
              <div
                key={c.id}
                className="rounded-xl p-2 bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs space-y-0.5"
              >
                <div className="font-extrabold truncate">{c.emoji} {isFr ? c.nameFr : c.nameAr}</div>
                <div className="text-[10px] text-[var(--text-muted)] truncate">{c.categoryAr}</div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
          <span className="font-bold">{isFr ? 'Exemples populaires :' : 'نماذج من الشخصيات المشمولة:'}</span>
          {allCharacters.slice(0, 12).map((c) => (
            <span key={c.id} className="px-2 py-0.5 rounded-lg bg-[var(--bg-surface-alt)] font-semibold">
              {c.emoji} {isFr ? c.nameFr : c.nameAr}
            </span>
          ))}
        </div>
      )}
    </section>
  );
};

// ============================================================================
// 3. PUZZLES MAGIQUES — Jigsaw / Art Tile Swap Puzzle (Cat, Alhambra, Kaaba)
// ============================================================================
interface MagicPuzzleArt {
  id: string;
  nameAr: string;
  nameFr: string;
  renderSvgDataUrl: (size: number) => string;
}

function buildSvgDataUrl(svgInner: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360">${svgInner}</svg>`
  )}`;
}

const MAGIC_PUZZLE_ARTS: MagicPuzzleArt[] = [
  {
    id: 'white_cat',
    nameAr: 'القط الأبيض الساحر',
    nameFr: 'Chat Blanc Magique',
    renderSvgDataUrl: () =>
      buildSvgDataUrl(`
        <defs>
          <radialGradient id="bgc" cx="50%" cy="40%" r="70%">
            <stop offset="0%" stop-color="#a5f3fc"/>
            <stop offset="55%" stop-color="#38bdf8"/>
            <stop offset="100%" stop-color="#0f172a"/>
          </radialGradient>
        </defs>
        <rect width="360" height="360" fill="url(#bgc)"/>
        <circle cx="70" cy="60" r="18" fill="#ffffff" opacity="0.25"/>
        <circle cx="290" cy="80" r="24" fill="#ffffff" opacity="0.2"/>
        <!-- Ears -->
        <polygon points="85,155 110,48 168,118" fill="#f8fafc" stroke="#cbd5e1" stroke-width="4"/>
        <polygon points="103,140 116,74 150,118" fill="#fbcfe8"/>
        <polygon points="275,155 250,48 192,118" fill="#f8fafc" stroke="#cbd5e1" stroke-width="4"/>
        <polygon points="257,140 244,74 210,118" fill="#fbcfe8"/>
        <!-- Face -->
        <ellipse cx="180" cy="215" rx="108" ry="96" fill="#ffffff" stroke="#e2e8f0" stroke-width="5"/>
        <ellipse cx="180" cy="315" rx="88" ry="55" fill="#f1f5f9"/>
        <!-- Bright Blue Eyes -->
        <ellipse cx="138" cy="196" rx="22" ry="20" fill="#0284c7"/>
        <ellipse cx="138" cy="196" rx="11" ry="15" fill="#0f172a"/>
        <circle cx="132" cy="188" r="5" fill="#ffffff"/>
        <ellipse cx="222" cy="196" rx="22" ry="20" fill="#0284c7"/>
        <ellipse cx="222" cy="196" rx="11" ry="15" fill="#0f172a"/>
        <circle cx="216" cy="188" r="5" fill="#ffffff"/>
        <!-- Nose & Whiskers -->
        <polygon points="170,224 190,224 180,236" fill="#f472b6"/>
        <path d="M 164 244 Q 180 256 180 236 Q 180 256 196 244" fill="none" stroke="#64748b" stroke-width="3" stroke-linecap="round"/>
        <line x1="65" y1="220" x2="122" y2="228" stroke="#94a3b8" stroke-width="2.5"/>
        <line x1="60" y1="242" x2="122" y2="240" stroke="#94a3b8" stroke-width="2.5"/>
        <line x1="295" y1="220" x2="238" y2="228" stroke="#94a3b8" stroke-width="2.5"/>
        <line x1="300" y1="242" x2="238" y2="240" stroke="#94a3b8" stroke-width="2.5"/>
        <!-- Magic Star -->
        <polygon points="310,295 316,312 334,312 320,322 325,338 310,328 295,338 300,322 286,312 304,312" fill="#facc15"/>
      `),
  },
  {
    id: 'alhambra',
    nameAr: 'قصر الحمراء بالأندلس',
    nameFr: 'Cour de l’Alhambra',
    renderSvgDataUrl: () =>
      buildSvgDataUrl(`
        <defs>
          <linearGradient id="skyA" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0284c7"/>
            <stop offset="100%" stop-color="#fde68a"/>
          </linearGradient>
        </defs>
        <rect width="360" height="360" fill="url(#skyA)"/>
        <rect x="0" y="255" width="360" height="105" fill="#0ea5e9"/>
        <rect x="30" y="95" width="300" height="165" fill="#fef3c7" stroke="#b45309" stroke-width="4"/>
        <path d="M 65 260 L 65 160 A 38 38 0 0 1 141 160 L 141 260 Z" fill="#78350f"/>
        <path d="M 148 260 L 148 150 A 32 32 0 0 1 212 150 L 212 260 Z" fill="#451a03"/>
        <path d="M 219 260 L 219 160 A 38 38 0 0 1 295 160 L 295 260 Z" fill="#78350f"/>
        <circle cx="180" cy="118" r="14" fill="#d97706"/>
        <ellipse cx="180" cy="308" rx="115" ry="26" fill="#0284c7" stroke="#bae6fd" stroke-width="3"/>
      `),
  },
  {
    id: 'kaaba_night',
    nameAr: 'المسجد الحرام ليلاً',
    nameFr: 'La Mecque au Crépuscule',
    renderSvgDataUrl: () =>
      buildSvgDataUrl(`
        <defs>
          <linearGradient id="nightK" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0f172a"/>
            <stop offset="100%" stop-color="#1e3a8a"/>
          </linearGradient>
        </defs>
        <rect width="360" height="360" fill="url(#nightK)"/>
        <circle cx="290" cy="65" r="24" fill="#fde047"/>
        <circle cx="299" cy="59" r="21" fill="#0f172a"/>
        <circle cx="70" cy="55" r="3" fill="#fff"/>
        <circle cx="140" cy="40" r="2.5" fill="#fff"/>
        <circle cx="215" cy="70" r="3" fill="#fff"/>
        <rect x="0" y="255" width="360" height="105" fill="#e2e8f0"/>
        <rect x="115" y="135" width="130" height="145" rx="4" fill="#111827" stroke="#f59e0b" stroke-width="3"/>
        <rect x="115" y="162" width="130" height="18" fill="#fbbf24"/>
        <rect x="165" y="198" width="30" height="52" fill="#f59e0b"/>
      `),
  },
];

export const PuzzlesMagiquesGame: React.FC<{ language: Language }> = ({ language }) => {
  const isFr = language === 'fr';
  const [artIdx, setArtIdx] = useState(0);
  const [gridSize, setGridSize] = useState<3 | 4 | 5>(3);
  const [tiles, setTiles] = useState<number[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [peekOriginal, setPeekOriginal] = useState(false);

  const art = MAGIC_PUZZLE_ARTS[artIdx];
  const imgUrl = useMemo(() => art.renderSvgDataUrl(360), [art]);

  const shuffleTiles = (size: 3 | 4 | 5) => {
    const total = size * size;
    const arr = Array.from({ length: total }, (_, i) => i);
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    if (arr.every((v, idx) => v === idx)) {
      [arr[0], arr[1]] = [arr[1], arr[0]];
    }
    setTiles(arr);
    setSelectedSlot(null);
    setMoves(0);
  };

  useEffect(() => {
    shuffleTiles(gridSize);
  }, [gridSize, artIdx]);

  const isComplete = tiles.length > 0 && tiles.every((v, idx) => v === idx);

  const handleTileClick = (slotIdx: number) => {
    if (isComplete || peekOriginal) return;
    playTasbeehTap();
    if (selectedSlot === null) {
      setSelectedSlot(slotIdx);
      return;
    }
    if (selectedSlot === slotIdx) {
      setSelectedSlot(null);
      return;
    }
    const next = [...tiles];
    [next[selectedSlot], next[slotIdx]] = [next[slotIdx], next[selectedSlot]];
    setTiles(next);
    setSelectedSlot(null);
    setMoves((m) => m + 1);
  };

  return (
    <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5 shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-500 to-indigo-600 text-white flex items-center justify-center shadow">
            <Puzzle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-[var(--text-primary)]">
              {isFr ? 'Puzzles Magiques' : 'لعبة الألغاز السحرية (Puzzles Magiques)'}
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              {isFr
                ? 'Touchez deux pièces pour les échanger et reconstituer l’image !'
                : 'انقر على قطعتين لتبديل مكانهما حتى تكتمل اللوحة الفنية!'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {([3, 4, 5] as const).map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => setGridSize(sz)}
              className="min-h-[36px] px-3 rounded-xl text-xs font-bold cursor-pointer"
              style={{
                backgroundColor: gridSize === sz ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: gridSize === sz ? 'var(--accent-contrast)' : 'var(--text-secondary)',
              }}
            >
              {sz}×{sz}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPeekOriginal((p) => !p)}
            className="min-h-[36px] px-3 rounded-xl bg-amber-500/15 text-amber-600 text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{isFr ? 'Modèle' : 'معاينة'}</span>
          </button>
          <button
            type="button"
            onClick={() => shuffleTiles(gridSize)}
            className="min-h-[36px] px-3 rounded-xl bg-[var(--bg-surface-alt)] text-[var(--text-primary)] text-xs font-bold cursor-pointer"
          >
            {isFr ? 'Mélanger' : 'خلط'}
          </button>
        </div>
      </div>

      {/* Art Switcher */}
      <div className="flex flex-wrap gap-2">
        {MAGIC_PUZZLE_ARTS.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setArtIdx(idx)}
            className="px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
            style={{
              backgroundColor: artIdx === idx ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
              color: artIdx === idx ? 'var(--accent-primary)' : 'var(--text-secondary)',
            }}
          >
            {isFr ? item.nameFr : item.nameAr}
          </button>
        ))}
      </div>

      <div className="flex flex-col items-center gap-3">
        <div
          className="relative w-full max-w-[360px] aspect-square rounded-2xl overflow-hidden shadow-xl border-2 border-[var(--border-subtle)] select-none"
          style={{
            display: peekOriginal ? 'block' : 'grid',
            gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
            gridTemplateRows: `repeat(${gridSize}, 1fr)`,
            gap: isComplete ? '0px' : '2px',
            backgroundColor: '#0f172a',
          }}
        >
          {peekOriginal ? (
            <img src={imgUrl} alt={art.nameFr} className="w-full h-full object-cover" />
          ) : (
            tiles.map((pieceIndex, slotIdx) => {
              const row = Math.floor(pieceIndex / gridSize);
              const col = pieceIndex % gridSize;
              const isSelected = selectedSlot === slotIdx;
              const isCorrect = pieceIndex === slotIdx;
              return (
                <button
                  key={slotIdx}
                  type="button"
                  onClick={() => handleTileClick(slotIdx)}
                  className="relative w-full h-full overflow-hidden cursor-pointer transition-transform"
                  style={{
                    backgroundImage: `url("${imgUrl}")`,
                    backgroundSize: `${gridSize * 100}% ${gridSize * 100}%`,
                    backgroundPosition: `${(col / (gridSize - 1)) * 100}% ${(row / (gridSize - 1)) * 100}%`,
                    outline: isSelected ? '3px solid #fbbf24' : isCorrect ? '1px solid rgba(16,185,129,0.4)' : 'none',
                    transform: isSelected ? 'scale(0.95)' : 'scale(1)',
                  }}
                />
              );
            })
          )}
        </div>

        <div className="flex items-center gap-4 text-xs font-bold text-[var(--text-secondary)]">
          <span>
            {isFr ? `Coups : ${formatDigits(moves)}` : `عدد النقلات: ${formatDigits(moves)}`}
          </span>
          {isComplete && (
            <span className="px-3 py-1 rounded-xl bg-emerald-500/20 text-emerald-600 flex items-center gap-1.5">
              <Trophy className="w-4 h-4" />
              {isFr ? 'Puzzle reconstitué avec brio !' : 'أحسنت! اكتمل اللغز بنجاح!'}
            </span>
          )}
        </div>
      </div>
    </section>
  );
};

// ============================================================================
// 4. TROUVEZ LES DIFFÉRENCES — Interactive Dual-Scene Spot the Differences
// ============================================================================
interface DiffSpot {
  id: string;
  xPct: number;
  yPct: number;
  labelAr: string;
  labelFr: string;
}

interface DiffScene {
  id: string;
  titleAr: string;
  titleFr: string;
  spots: DiffSpot[];
}

const DIFF_SCENES: DiffScene[] = [
  {
    id: 'red_armchair',
    titleAr: 'الغرفة الدافئة والكرسي الأحمر',
    titleFr: 'Le Salon au Fauteuil Rouge',
    spots: [
      { id: 'lamp_color', xPct: 72, yPct: 14, labelAr: 'لون المصباح المعلق', labelFr: 'Couleur de la lampe' },
      { id: 'frame_bird', xPct: 33, yPct: 22, labelAr: 'لوحة الحائط', labelFr: 'Tableau mural' },
      { id: 'cushion', xPct: 50, yPct: 56, labelAr: 'وسادة الكرسي البرتقالية', labelFr: 'Coussin sur le fauteuil' },
      { id: 'cat_floor', xPct: 81, yPct: 76, labelAr: 'وجود كرة صوف على الأرض', labelFr: 'Pelote au sol' },
      { id: 'window_moon', xPct: 16, yPct: 34, labelAr: 'هلال في النافذة', labelFr: 'Croissant à la fenêtre' },
    ],
  },
  {
    id: 'garden_mosque',
    titleAr: 'باحة المسجد والحديقة',
    titleFr: 'Jardin & Cour de Mosquée',
    spots: [
      { id: 'crescent_top', xPct: 50, yPct: 12, labelAr: 'لون هلال القبة', labelFr: 'Croissant du dôme' },
      { id: 'bird_sky', xPct: 24, yPct: 20, labelAr: 'طائر محلق', labelFr: 'Oiseau dans le ciel' },
      { id: 'fountain_drop', xPct: 50, yPct: 72, labelAr: 'زهرة عند النافورة', labelFr: 'Fleur près de la fontaine' },
      { id: 'lantern_left', xPct: 18, yPct: 58, labelAr: 'فانوس إضافي', labelFr: 'Lanterne ajoutée' },
      { id: 'palm_dates', xPct: 82, yPct: 45, labelAr: 'عناقيد التمر', labelFr: 'Dattes sur le palmier' },
    ],
  },
];

export const TrouvezDifferencesGame: React.FC<{ language: Language }> = ({ language }) => {
  const isFr = language === 'fr';
  const [sceneIdx, setSceneIdx] = useState(0);
  const [foundIds, setFoundIds] = useState<string[]>([]);
  const [missPulse, setMissPulse] = useState(false);

  const scene = DIFF_SCENES[sceneIdx];

  const handleRightSceneClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;

    const hit = scene.spots.find(
      (sp) => !foundIds.includes(sp.id) && Math.hypot(sp.xPct - xPct, sp.yPct - yPct) <= 13
    );

    if (hit) {
      playTasbeehTap();
      setFoundIds((prev) => [...prev, hit.id]);
    } else {
      setMissPulse(true);
      window.setTimeout(() => setMissPulse(false), 350);
    }
  };

  const revealHint = () => {
    const next = scene.spots.find((sp) => !foundIds.includes(sp.id));
    if (next) {
      playTasbeehTap();
      setFoundIds((prev) => [...prev, next.id]);
    }
  };

  const renderSceneSvg = (variant: 'left' | 'right') => {
    const mod = variant === 'right';
    if (scene.id === 'red_armchair') {
      return (
        <svg viewBox="0 0 240 240" className="w-full h-full">
          <rect width="240" height="240" fill="#f8fafc" />
          <rect x="0" y="175" width="240" height="65" fill="#e2e8f0" />
          {/* Window */}
          <rect x="18" y="48" width="44" height="62" rx="4" fill="#bae6fd" stroke="#94a3b8" strokeWidth="3" />
          {mod && <circle cx="38" cy="76" r="8" fill="#fbbf24" />}
          {/* Framed Picture */}
          <rect x="58" y="34" width="44" height="36" fill="#ffffff" stroke="#b45309" strokeWidth="3" />
          <circle cx="80" cy="52" r="9" fill={mod ? '#ef4444' : '#10b981'} />
          {/* Hanging Lamp */}
          <line x1="173" y1="0" x2="173" y2="28" stroke="#475569" strokeWidth="2.5" />
          <polygon points="155,44 191,44 182,26 164,26" fill={mod ? '#38bdf8' : '#f59e0b'} />
          {/* Red Armchair */}
          <rect x="78" y="100" width="84" height="72" rx="14" fill="#dc2626" />
          <rect x="70" y="130" width="20" height="48" rx="8" fill="#b91c1c" />
          <rect x="150" y="130" width="20" height="48" rx="8" fill="#b91c1c" />
          <rect x="88" y="146" width="64" height="28" rx="6" fill="#ef4444" />
          <rect x="86" y="176" width="8" height="16" fill="#78350f" />
          <rect x="146" y="176" width="8" height="16" fill="#78350f" />
          {/* Cushion Difference */}
          {mod && <rect x="104" y="124" width="32" height="24" rx="6" fill="#fb923c" stroke="#fed7aa" strokeWidth="2" />}
          {/* Floor Yarn Ball */}
          {mod && <circle cx="195" cy="184" r="11" fill="#a855f7" stroke="#f3e8ff" strokeWidth="2" />}
        </svg>
      );
    }

    return (
      <svg viewBox="0 0 240 240" className="w-full h-full">
        <rect width="240" height="240" fill="#dbeafe" />
        <rect x="0" y="170" width="240" height="70" fill="#86efac" />
        {/* Mosque Dome */}
        <path d="M 75 130 A 45 45 0 0 1 165 130 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
        <rect x="70" y="130" width="100" height="45" fill="#ffffff" />
        <rect x="108" y="145" width="24" height="30" rx="12" fill="#0f766e" />
        {/* Crescent */}
        <circle cx="120" cy="30" r="10" fill={mod ? '#38bdf8' : '#f59e0b'} />
        {/* Bird */}
        {mod && <path d="M 48 48 Q 56 40 64 48 Q 72 40 80 48" fill="none" stroke="#1e293b" strokeWidth="2.5" />}
        {/* Lantern */}
        {mod && <rect x="34" y="128" width="16" height="24" rx="4" fill="#f59e0b" stroke="#78350f" strokeWidth="2" />}
        {/* Fountain & Flower */}
        <ellipse cx="120" cy="196" rx="44" ry="12" fill="#38bdf8" stroke="#0284c7" strokeWidth="2" />
        {mod && <circle cx="120" cy="174" r="8" fill="#ec4899" />}
        {/* Palm Tree */}
        <rect x="192" y="96" width="10" height="82" fill="#78350f" />
        <ellipse cx="197" cy="92" rx="28" ry="12" fill="#16a34a" />
        {mod && <circle cx="197" cy="108" r="7" fill="#d97706" />}
      </svg>
    );
  };

  const allFound = foundIds.length === scene.spots.length;

  return (
    <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5 shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow">
            <Search className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-[var(--text-primary)]">
              {isFr ? 'Trouvez les différences' : 'لعبة أوجد الفروق الخمسة'}
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              {isFr ? scene.titleFr : scene.titleAr} —{' '}
              {formatDigits(foundIds.length)} / {formatDigits(scene.spots.length)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={revealHint}
            disabled={allFound}
            className="min-h-[36px] px-3 rounded-xl bg-amber-500/15 text-amber-600 text-xs font-bold disabled:opacity-40 cursor-pointer"
          >
            💡 {isFr ? 'Indice' : 'كشف فرق'}
          </button>
          <button
            type="button"
            onClick={() => {
              setFoundIds([]);
              setSceneIdx((i) => (i + 1) % DIFF_SCENES.length);
            }}
            className="min-h-[36px] px-3 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-bold cursor-pointer"
          >
            {isFr ? 'Autre scène' : 'مشهد آخر'}
          </button>
        </div>
      </div>

      {/* Side-by-side comparison panels */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <div className="text-xs font-bold text-center text-[var(--text-muted)]">
            {isFr ? 'Image Originale' : 'الصورة الأصلية'}
          </div>
          <div className="aspect-square rounded-2xl overflow-hidden border-2 border-[var(--border-subtle)] shadow">
            {renderSceneSvg('left')}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-xs font-bold text-center text-[var(--accent-primary)]">
            {isFr ? 'Touchez les 5 différences ici ↓' : 'انقر على الاختلافات الخمسة هنا ↓'}
          </div>
          <div
            onClick={handleRightSceneClick}
            className={`relative aspect-square rounded-2xl overflow-hidden border-2 cursor-crosshair shadow transition ${
              missPulse ? 'border-rose-500' : 'border-[var(--accent-primary)]'
            }`}
          >
            {renderSceneSvg('right')}
            {scene.spots
              .filter((sp) => foundIds.includes(sp.id))
              .map((sp) => (
                <span
                  key={sp.id}
                  style={{ left: `${sp.xPct}%`, top: `${sp.yPct}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full border-4 border-emerald-500 bg-emerald-400/20 pointer-events-none animate-pulse"
                />
              ))}
          </div>
        </div>
      </div>

      {allFound && (
        <div className="rounded-2xl p-4 bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 font-extrabold text-sm flex items-center justify-center gap-2">
          <Sparkles className="w-5 h-5" />
          <span>
            {isFr
              ? 'Bravo ! Vous avez repéré toutes les différences avec un œil de faucon !'
              : 'ممتاز! اكتشفت جميع الفروقات بدقة وملاحظة ثاقبة!'}
          </span>
        </div>
      )}
    </section>
  );
};

// ============================================================================
// 5. SUDOKU GAME (4x4 Quick & 9x9 Classic with Validation & Hints)
// ============================================================================
const SUDOKU_4_PUZZLE = [
  [1, 0, 0, 4],
  [0, 4, 1, 0],
  [0, 1, 4, 0],
  [4, 0, 0, 1],
];
const SUDOKU_4_SOLUTION = [
  [1, 2, 3, 4],
  [3, 4, 1, 2],
  [2, 1, 4, 3],
  [4, 3, 2, 1],
];

const SUDOKU_9_PUZZLE = [
  [5, 3, 0, 0, 7, 0, 0, 0, 0],
  [6, 0, 0, 1, 9, 5, 0, 0, 0],
  [0, 9, 8, 0, 0, 0, 0, 6, 0],
  [8, 0, 0, 0, 6, 0, 0, 0, 3],
  [4, 0, 0, 8, 0, 3, 0, 0, 1],
  [7, 0, 0, 0, 2, 0, 0, 0, 6],
  [0, 6, 0, 0, 0, 0, 2, 8, 0],
  [0, 0, 0, 4, 1, 9, 0, 0, 5],
  [0, 0, 0, 0, 8, 0, 0, 7, 9],
];
const SUDOKU_9_SOLUTION = [
  [5, 3, 4, 6, 7, 8, 9, 1, 2],
  [6, 7, 2, 1, 9, 5, 3, 4, 8],
  [1, 9, 8, 3, 4, 2, 5, 6, 7],
  [8, 5, 9, 7, 6, 1, 4, 2, 3],
  [4, 2, 6, 8, 5, 3, 7, 9, 1],
  [7, 1, 3, 9, 2, 4, 8, 5, 6],
  [9, 6, 1, 5, 3, 7, 2, 8, 4],
  [2, 8, 7, 4, 1, 9, 6, 3, 5],
  [3, 4, 5, 2, 8, 6, 1, 7, 9],
];

export const SudokuGame: React.FC<{ language: Language }> = ({ language }) => {
  const isFr = language === 'fr';
  const [sizeMode, setSizeMode] = useState<4 | 9>(9);
  const [board, setBoard] = useState<number[][]>(() => SUDOKU_9_PUZZLE.map((r) => [...r]));
  const [selected, setSelected] = useState<{ r: number; c: number } | null>(null);
  const [mistakes, setMistakes] = useState(0);

  const initialPuzzle = sizeMode === 4 ? SUDOKU_4_PUZZLE : SUDOKU_9_PUZZLE;
  const solution = sizeMode === 4 ? SUDOKU_4_SOLUTION : SUDOKU_9_SOLUTION;

  const switchMode = (nextMode: 4 | 9) => {
    setSizeMode(nextMode);
    const src = nextMode === 4 ? SUDOKU_4_PUZZLE : SUDOKU_9_PUZZLE;
    setBoard(src.map((r) => [...r]));
    setSelected(null);
    setMistakes(0);
  };

  const resetSudoku = () => {
    setBoard(initialPuzzle.map((r) => [...r]));
    setSelected(null);
    setMistakes(0);
  };

  const placeNumber = (num: number) => {
    if (!selected) return;
    const { r, c } = selected;
    if (initialPuzzle[r][c] !== 0) return;
    playTasbeehTap();
    if (num !== 0 && solution[r][c] !== num) {
      setMistakes((m) => m + 1);
    }
    setBoard((prev) => prev.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? num : v)) : row)));
  };

  const useHint = () => {
    for (let r = 0; r < sizeMode; r++) {
      for (let c = 0; c < sizeMode; c++) {
        if (board[r][c] !== solution[r][c]) {
          playTasbeehTap();
          setBoard((prev) =>
            prev.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? solution[r][c] : v)) : row))
          );
          setSelected({ r, c });
          return;
        }
      }
    }
  };

  const isSolved = board.every((row, r) => row.every((val, c) => val === solution[r][c]));

  return (
    <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4 shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500 to-sky-600 text-white flex items-center justify-center shadow">
            <Grid3X3 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-[var(--text-primary)]">
              {isFr ? 'Sudoku Logique (4×4 & 9×9)' : 'لعبة السودوكو الذهنية (Sudoku)'}
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              {isFr ? `Erreurs : ${mistakes}` : `الأخطاء: ${formatDigits(mistakes)}`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => switchMode(4)}
            className="min-h-[36px] px-3 rounded-xl text-xs font-bold cursor-pointer"
            style={{
              backgroundColor: sizeMode === 4 ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
              color: sizeMode === 4 ? 'var(--accent-contrast)' : 'var(--text-secondary)',
            }}
          >
            4×4
          </button>
          <button
            type="button"
            onClick={() => switchMode(9)}
            className="min-h-[36px] px-3 rounded-xl text-xs font-bold cursor-pointer"
            style={{
              backgroundColor: sizeMode === 9 ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
              color: sizeMode === 9 ? 'var(--accent-contrast)' : 'var(--text-secondary)',
            }}
          >
            9×9
          </button>
          <button
            type="button"
            onClick={useHint}
            disabled={isSolved}
            className="min-h-[36px] px-3 rounded-xl bg-amber-500/15 text-amber-600 text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-40"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>{isFr ? 'Indice' : 'تلميح'}</span>
          </button>
          <button
            type="button"
            onClick={resetSudoku}
            className="min-h-[36px] px-3 rounded-xl bg-[var(--bg-surface-alt)] text-[var(--text-primary)] text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isFr ? 'Reset' : 'إعادة'}</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col items-center gap-4">
        <div
          dir="ltr"
          className={`grid w-full max-w-[360px] rounded-2xl overflow-hidden border-2 border-[var(--accent-primary)] bg-slate-900/10 ${
            sizeMode === 4 ? 'grid-cols-4' : 'grid-cols-9'
          }`}
        >
          {board.map((row, r) =>
            row.map((val, c) => {
              const isGiven = initialPuzzle[r][c] !== 0;
              const isSelectedCell = selected?.r === r && selected?.c === c;
              const isWrong = !isGiven && val !== 0 && val !== solution[r][c];
              const boxSplitR = sizeMode === 9 ? (r === 2 || r === 5) : r === 1;
              const boxSplitC = sizeMode === 9 ? (c === 2 || c === 5) : c === 1;
              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  onClick={() => setSelected({ r, c })}
                  className={`aspect-square flex items-center justify-center font-extrabold transition cursor-pointer ${
                    sizeMode === 9 ? 'text-sm sm:text-base' : 'text-lg'
                  } border border-slate-400/35 ${boxSplitR ? 'border-b-2 border-b-[var(--accent-primary)]' : ''} ${
                    boxSplitC ? 'border-r-2 border-r-[var(--accent-primary)]' : ''
                  }`}
                  style={{
                    backgroundColor: isSelectedCell
                      ? 'var(--accent-soft)'
                      : isGiven
                        ? 'var(--bg-surface-alt)'
                        : 'var(--bg-surface)',
                    color: isWrong
                      ? '#ef4444'
                      : isGiven
                        ? 'var(--text-primary)'
                        : 'var(--accent-primary)',
                  }}
                >
                  {val === 0 ? '' : formatDigits(val)}
                </button>
              );
            })
          )}
        </div>

        <div dir="ltr" className="flex flex-wrap justify-center gap-1.5">
          {Array.from({ length: sizeMode }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => placeNumber(n)}
              className="w-9 h-9 rounded-xl font-extrabold text-sm border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] hover:bg-[var(--accent-primary)] hover:text-white transition cursor-pointer"
            >
              {formatDigits(n)}
            </button>
          ))}
          <button
            type="button"
            onClick={() => placeNumber(0)}
            className="px-3 h-9 rounded-xl font-bold text-xs bg-rose-500/15 text-rose-600 cursor-pointer"
          >
            {isFr ? 'Effacer' : 'مسح'}
          </button>
        </div>

        {isSolved && (
          <div className="rounded-2xl px-4 py-3 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-extrabold text-sm flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" />
            <span>{isFr ? 'Bravo ! Grille Sudoku complète !' : 'أحسنت! أتممت لوحة السودوكو بنجاح!'}</span>
          </div>
        )}
      </div>
    </section>
  );
};

// ============================================================================
// 6. NEON SNAKE GAME (16x16 Static Grid, Touch D-Pad + Keyboard Controls)
// ============================================================================
export const NeonSnakeGame: React.FC<{ language: Language }> = ({ language }) => {
  const isFr = language === 'fr';
  const GRID = 16;
  const initialSnake = [
    { x: 8, y: 8 },
    { x: 7, y: 8 },
    { x: 6, y: 8 },
  ];
  const [snake, setSnake] = useState<Array<{ x: number; y: number }>>(initialSnake);
  const [food, setFood] = useState<{ x: number; y: number }>({ x: 12, y: 5 });
  const snakeRef = useRef(initialSnake);
  const foodRef = useRef({ x: 12, y: 5 });
  const scoreRef = useRef(0);
  const dirRef = useRef<{ dx: number; dy: number }>({ dx: 1, dy: 0 });
  const dirQueueRef = useRef<Array<{ dx: number; dy: number }>>([]);
  const [running, setRunning] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('maalem_snake_best_v1') || 0);
    } catch {
      return 0;
    }
  });
  const bestScoreRef = useRef(bestScore);
  const [pace, setPace] = useState<'calm' | 'normal' | 'fast'>('calm');
  const tickMs = pace === 'calm' ? 255 : pace === 'normal' ? 190 : 138;

  const resetSnake = (startImmediately = true) => {
    const fresh = [
      { x: 8, y: 8 },
      { x: 7, y: 8 },
      { x: 6, y: 8 },
    ];
    snakeRef.current = fresh;
    foodRef.current = { x: 12, y: 5 };
    scoreRef.current = 0;
    dirRef.current = { dx: 1, dy: 0 };
    dirQueueRef.current = [];
    setSnake(fresh);
    setFood({ x: 12, y: 5 });
    setScore(0);
    setGameOver(false);
    setRunning(startImmediately);
  };

  const setDirection = (dx: number, dy: number) => {
    const lastPlanned =
      dirQueueRef.current.length > 0
        ? dirQueueRef.current[dirQueueRef.current.length - 1]
        : dirRef.current;
    if (lastPlanned.dx === -dx && lastPlanned.dy === -dy) return;
    if (lastPlanned.dx === dx && lastPlanned.dy === dy) return;
    if (dirQueueRef.current.length < 2) {
      dirQueueRef.current.push({ dx, dy });
    }
    if (!running && !gameOver) setRunning(true);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w') {
        e.preventDefault();
        setDirection(0, -1);
      } else if (e.key === 'ArrowDown' || e.key === 's') {
        e.preventDefault();
        setDirection(0, 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'a') {
        e.preventDefault();
        setDirection(-1, 0);
      } else if (e.key === 'ArrowRight' || e.key === 'd') {
        e.preventDefault();
        setDirection(1, 0);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, gameOver]);

  useEffect(() => {
    if (!running || gameOver) return;
    const id = window.setInterval(() => {
      if (dirQueueRef.current.length > 0) {
        dirRef.current = dirQueueRef.current.shift()!;
      }
      const prev = snakeRef.current;
      const head = prev[0];
      const next = { x: head.x + dirRef.current.dx, y: head.y + dirRef.current.dy };
      const curFood = foodRef.current;
      const ateFood = next.x === curFood.x && next.y === curFood.y;
      const bodyToCheck = ateFood ? prev : prev.slice(0, -1);

      if (
        next.x < 0 ||
        next.x >= GRID ||
        next.y < 0 ||
        next.y >= GRID ||
        bodyToCheck.some((seg) => seg.x === next.x && seg.y === next.y)
      ) {
        setGameOver(true);
        setRunning(false);
        return;
      }

      const grown = ateFood ? [next, ...prev] : [next, ...prev.slice(0, -1)];
      snakeRef.current = grown;
      setSnake(grown);

      if (ateFood) {
        playTasbeehTap();
        const ns = scoreRef.current + 1;
        scoreRef.current = ns;
        setScore(ns);
        if (ns > bestScoreRef.current) {
          bestScoreRef.current = ns;
          setBestScore(ns);
          try {
            localStorage.setItem('maalem_snake_best_v1', String(ns));
          } catch {
            // ignore
          }
        }
        let nx = Math.floor(Math.random() * GRID);
        let ny = Math.floor(Math.random() * GRID);
        for (let tries = 0; tries < 40; tries++) {
          if (!grown.some((g) => g.x === nx && g.y === ny)) break;
          nx = Math.floor(Math.random() * GRID);
          ny = Math.floor(Math.random() * GRID);
        }
        const nextFood = { x: nx, y: ny };
        foodRef.current = nextFood;
        setFood(nextFood);
      }
    }, tickMs);
    return () => window.clearInterval(id);
  }, [running, gameOver, tickMs]);

  return (
    <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4 shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-lime-500 text-white flex items-center justify-center shadow">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-[var(--text-primary)]">
              {isFr ? 'Serpent Néon (Snake)' : 'لعبة الثعبان الكلاسيكية المطورة'}
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              {isFr
                ? `Score : ${score} · Record : ${bestScore}`
                : `النقاط: ${formatDigits(score)} · أفضل نتيجة: ${formatDigits(bestScore)}`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-0.5 text-[11px] font-bold">
            {(
              [
                { id: 'calm', label: isFr ? 'Calme' : 'هادئ' },
                { id: 'normal', label: isFr ? 'Moyen' : 'متوسط' },
                { id: 'fast', label: isFr ? 'Rapide' : 'متقدم' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPace(opt.id)}
                className={`min-h-[30px] px-2.5 rounded-lg whitespace-nowrap cursor-pointer transition ${
                  pace === opt.id
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => (gameOver ? resetSnake(true) : setRunning((r) => !r))}
            className="min-h-[38px] px-4 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-bold whitespace-nowrap cursor-pointer"
          >
            {gameOver ? (isFr ? 'Rejouer' : 'إعادة اللعب') : running ? (isFr ? 'Pause' : 'إيقاف مؤقت') : (isFr ? 'Jouer' : 'بدء اللعب')}
          </button>
          <button
            type="button"
            onClick={() => resetSnake(false)}
            className="min-h-[38px] px-3 rounded-xl bg-[var(--bg-surface-alt)] text-xs font-bold cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-col items-center gap-4">
        <div
          dir="ltr"
          className="grid grid-cols-[repeat(16,minmax(0,1fr))] w-full max-w-[340px] aspect-square rounded-2xl overflow-hidden border-2 border-emerald-500/40 bg-slate-950 p-1 gap-0.5"
        >
          {Array.from({ length: GRID * GRID }, (_, idx) => {
            const x = idx % GRID;
            const y = Math.floor(idx / GRID);
            const isHead = snake[0]?.x === x && snake[0]?.y === y;
            const isBody = !isHead && snake.some((s) => s.x === x && s.y === y);
            const isFood = food.x === x && food.y === y;
            return (
              <div
                key={idx}
                className={`rounded-[3px] ${
                  isHead
                    ? 'bg-emerald-300 shadow-[0_0_6px_#6ee7b7]'
                    : isBody
                      ? 'bg-emerald-500/85'
                      : isFood
                        ? 'bg-amber-400 rounded-full animate-pulse'
                        : 'bg-slate-900/60'
                }`}
              />
            );
          })}
        </div>

        {/* Touch D-Pad */}
        <div dir="ltr" className="grid grid-cols-3 gap-2 w-40">
          <div />
          <button
            type="button"
            onClick={() => setDirection(0, -1)}
            className="h-11 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] flex items-center justify-center active:scale-95 cursor-pointer"
          >
            <ArrowUp className="w-5 h-5" />
          </button>
          <div />
          <button
            type="button"
            onClick={() => setDirection(-1, 0)}
            className="h-11 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] flex items-center justify-center active:scale-95 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setDirection(0, 1)}
            className="h-11 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] flex items-center justify-center active:scale-95 cursor-pointer"
          >
            <ArrowDown className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setDirection(1, 0)}
            className="h-11 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] flex items-center justify-center active:scale-95 cursor-pointer"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>

        {gameOver && (
          <div className="text-xs font-extrabold text-rose-500">
            {isFr ? `Partie terminée ! Score : ${score}` : `انتهت الجولة! مجموع النقاط: ${formatDigits(score)}`}
          </div>
        )}
      </div>
    </section>
  );
};

// ============================================================================
// 7. BRICK BREAKER ARCADE (HTML5 Canvas Paddle & Bricks)
// ============================================================================
export const BrickBreakerGame: React.FC<{ language: Language }> = ({ language }) => {
  const isFr = language === 'fr';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [status, setStatus] = useState<'ready' | 'playing' | 'won' | 'lost'>('ready');
  const statusRef = useRef<'ready' | 'playing' | 'won' | 'lost'>('ready');
  const [roundKey, setRoundKey] = useState(0);
  const [pace, setPace] = useState<'calm' | 'normal' | 'fast'>('calm');
  const speedScaleRef = useRef(0.68);

  const paddleXRef = useRef(144);

  useEffect(() => {
    speedScaleRef.current = pace === 'calm' ? 0.68 : pace === 'normal' ? 0.92 : 1.18;
  }, [pace]);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') {
        paddleXRef.current = Math.max(0, paddleXRef.current - 24);
      } else if (e.key === 'ArrowRight' || e.key === 'd') {
        paddleXRef.current = Math.min(288, paddleXRef.current + 24);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const paddleW = 72;
    const paddleH = 11;
    let ballX = W / 2;
    let ballY = H - 36;
    let dx = 2.7;
    let dy = -2.8;
    let localLives = 3;
    let localScore = 0;

    const cols = 7;
    const rows = 4;
    const bricks: Array<{ x: number; y: number; w: number; h: number; alive: boolean; color: string }> = [];
    const palette = ['#ef4444', '#f59e0b', '#10b981', '#38bdf8'];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        bricks.push({
          x: 12 + c * 48,
          y: 26 + r * 20,
          w: 42,
          h: 13,
          alive: true,
          color: palette[r % palette.length],
        });
      }
    }

    let rafId = 0;
    let lastTs = performance.now();
    const draw = (now: number) => {
      // Normalize frame step to 60fps baseline and clamp background jumps so 90Hz/120Hz phones stay calm
      const dtFactor = Math.min(2.2, Math.max(0.25, (now - lastTs) / 16.667));
      lastTs = now;
      const spd = speedScaleRef.current * dtFactor;

      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, W, H);

      let remaining = 0;
      for (const b of bricks) {
        if (!b.alive) continue;
        remaining++;
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.roundRect(b.x, b.y, b.w, b.h, 4);
        ctx.fill();
      }

      const px = Math.max(0, Math.min(W - paddleW, paddleXRef.current));
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.roundRect(px, H - paddleH - 8, paddleW, paddleH, 6);
      ctx.fill();

      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(ballX, ballY, 6, 0, Math.PI * 2);
      ctx.fill();

      if (statusRef.current === 'playing') {
        ballX += dx * spd;
        ballY += dy * spd;

        if (ballX <= 6) {
          ballX = 6;
          dx = Math.abs(dx);
        } else if (ballX >= W - 6) {
          ballX = W - 6;
          dx = -Math.abs(dx);
        }
        if (ballY <= 6) {
          ballY = 6;
          dy = Math.abs(dy);
        }

        if (
          dy > 0 &&
          ballY + 6 >= H - paddleH - 8 &&
          ballY - 6 <= H - 8 &&
          ballX >= px &&
          ballX <= px + paddleW
        ) {
          const hitOffset = (ballX - (px + paddleW / 2)) / (paddleW / 2);
          dx = hitOffset * 3.4;
          dy = -Math.abs(dy);
          playTasbeehTap();
        }

        for (const b of bricks) {
          if (!b.alive) continue;
          if (ballX >= b.x - 4 && ballX <= b.x + b.w + 4 && ballY >= b.y - 4 && ballY <= b.y + b.h + 4) {
            b.alive = false;
            dy = -dy;
            localScore += 10;
            setScore(localScore);
            playTasbeehTap();
            break;
          }
        }

        if (remaining === 0) {
          statusRef.current = 'won';
          setStatus('won');
        } else if (ballY > H + 10) {
          localLives -= 1;
          setLives(localLives);
          if (localLives <= 0) {
            statusRef.current = 'lost';
            setStatus('lost');
          } else {
            ballX = W / 2;
            ballY = H - 36;
            dx = 2.4;
            dy = -2.6;
          }
        }
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [roundKey]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * canvas.width;
    paddleXRef.current = x - 36;
  };

  const restartBrickGame = () => {
    setScore(0);
    setLives(3);
    statusRef.current = 'playing';
    setStatus('playing');
    setRoundKey((k) => k + 1);
  };

  return (
    <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4 shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-rose-500 to-amber-500 text-white flex items-center justify-center shadow">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-[var(--text-primary)]">
              {isFr ? 'Casse-Briques Arcade' : 'لعبة تكسير الطوب الكلاسيكية'}
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              {isFr
                ? `Score : ${score} · Vies : ${lives}`
                : `النقاط: ${formatDigits(score)} · المحاولات: ${formatDigits(lives)}`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-0.5 text-[11px] font-bold">
            {(
              [
                { id: 'calm', label: isFr ? 'Calme' : 'هادئ' },
                { id: 'normal', label: isFr ? 'Moyen' : 'متوسط' },
                { id: 'fast', label: isFr ? 'Rapide' : 'متقدم' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPace(opt.id)}
                className={`min-h-[30px] px-2.5 rounded-lg whitespace-nowrap cursor-pointer transition ${
                  pace === opt.id
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={restartBrickGame}
            className="min-h-[38px] px-4 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-bold whitespace-nowrap cursor-pointer"
          >
            {status === 'playing' ? (isFr ? 'Recommencer' : 'إعادة') : (isFr ? 'Lancer' : 'ابدأ اللعب')}
          </button>
        </div>
      </div>

      <div className="flex flex-col items-center gap-3">
        <canvas
          ref={canvasRef}
          width={360}
          height={290}
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerMove}
          className="w-full max-w-[360px] rounded-2xl border-2 border-sky-500/40 touch-none cursor-ew-resize"
        />
        <p className="text-[11px] text-[var(--text-muted)]">
          {isFr ? 'Faites glisser votre doigt ou la souris pour déplacer la raquette.' : 'مرّر إصبعك أو الفأرة يميناً ويساراً لتحريك المضرب.'}
        </p>
        {(status === 'won' || status === 'lost') && (
          <div
            className={`rounded-2xl px-4 py-2.5 font-extrabold text-sm ${
              status === 'won' ? 'bg-emerald-500/20 text-emerald-600' : 'bg-rose-500/20 text-rose-500'
            }`}
          >
            {status === 'won'
              ? isFr ? 'Victoire ! Tous les blocs détruits !' : 'مبروك الفوز! حطّمت جميع المكعبات!'
              : isFr ? 'Partie terminée — réessayez !' : 'انتهت المحاولات — اضغط ابدأ للعب مجدداً!'}
          </div>
        )}
      </div>
    </section>
  );
};
