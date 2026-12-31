import React, { useEffect, useState } from 'react';
import {
  Baby,
  BookOpen,
  CheckCircle2,
  Circle,
  HeartHandshake,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Language, LibrarySubTab } from '../types';

interface UpbringingPillar {
  id: string;
  stageTag: Record<Language, string>;
  title: Record<Language, string>;
  summary: Record<Language, string>;
  evidence: Record<Language, string>;
  practicalSteps: Record<Language, string[]>;
}

const UPBRINGING_PILLARS: UpbringingPillar[] = [
  {
    id: 'up-1',
    stageTag: { ar: 'الركن الأول · العقيدة والتوحيد', fr: 'Pilier 1 · Croyance (Aqidah)', en: 'Pillar 1 · Creed & Tawhid' },
    title: {
      ar: 'غرس محبة الله ومراقبته في قلوب الأبناء',
      fr: 'Enraciner l’amour d’Allah chez l’enfant',
      en: 'Planting Love & Awareness of Allah Early',
    },
    summary: {
      ar: 'تبدأ التربية الإسلامية الصحيحة بتعريف الطفل والناشئ بربِّه من خلال نعمه الظاهرة، وأسمائه الحسنى كالرحمن والسميع والبصير، بعيداً عن التخويف المجرد أو الترهيب غير المنضبط.',
      fr: 'Apprendre à l’enfant à connaître Allah par Ses bienfaits et Ses Noms Parfaits avant toute règle complexe.',
      en: 'True Islamic upbringing begins by introducing Allah through His mercy, blessings, and beautiful Names.',
    },
    evidence: {
      ar: 'وصية النبي ﷺ لابن عباس: «يَا غُلَامُ إِنِّي أُعَلِّمُكَ كَلِمَاتٍ: احْفَظِ اللَّهَ يَحْفَظْكَ، احْفَظِ اللَّهَ تَجِدْهُ تُجَاهَكَ» — رواه الترمذي.',
      fr: 'Hadith d’Ibn Abbas : « Préserve Allah, Il te préservera... » (Tirmidhi).',
      en: '“Be mindful of Allah and He will protect you...” — Tirmidhi.',
    },
    practicalSteps: {
      ar: [
        'ربط كل نعمة يومية (الطعام، الغيث، الصحة) بشكر الله وحمده بصوت مسموع في البيت.',
        'قصة أسبوعية مبسطة حول اسم من أسماء الله الحسنى ومظهره في حياتنا.',
        'تعويد الطفل على الاستعانة بالدعاء عند الحزن والفرح والامتحانات.',
      ],
      fr: [
        'Relier chaque repas et bienfait quotidien à la gratitude envers Allah.',
        'Raconter chaque semaine une histoire sur un des Noms d’Allah.',
        'Habituer l’enfant à invoquer Allah dans la joie comme dans les épreuves.',
      ],
      en: [
        'Connect everyday blessings (meals, rain, health) to thanking Allah aloud.',
        'Share a weekly story illustrating one of Allah’s Beautiful Names.',
        'Encourage children to make dua in both ease and difficulty.',
      ],
    },
  },
  {
    id: 'up-2',
    stageTag: { ar: 'الركن الثاني · القرآن والصلاة', fr: 'Pilier 2 · Coran & Prière', en: 'Pillar 2 · Quran & Prayer' },
    title: {
      ar: 'مصحف البيت وتعليم الصلاة بالتدرج والرفق',
      fr: 'Compagnonnage du Coran et amour de la prière',
      en: 'Nurturing Quran Attachment & Joyful Prayer',
    },
    summary: {
      ar: 'القرآن الكريم هو منبع الفصاحة ونقاء القلب؛ وتعليم الصلاة يكون بالقدوة الحسنة في السابعة، والتأكيد الرفيق في العاشرة دون عنف أو تنفير.',
      fr: 'La récitation quotidienne en famille et l’apprentissage graduel de la prière forment l’équilibre spirituel.',
      en: 'Daily home Quran reading alongside gentle, consistent training in prayer builds lifelong devotion.',
    },
    evidence: {
      ar: '«مُرُوا أَوْلَادَكُمْ بِالصَّلَاةِ وَهُمْ أَبْنَاءُ سَبْعِ سِنِينَ» — رواه أبو داود. وفي الصحيح: «خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ».',
      fr: '« Ordonnez la prière à vos enfants dès l’âge de sept ans... » (Abou Daoud).',
      en: '“The best of you are those who learn the Quran and teach it.” — Al-Bukhari.',
    },
    practicalSteps: {
      ar: [
        'تخصيص ١٥ دقيقة يومياً لورد عائلي يتلو فيه الأب أو الأم بصوت خاشع.',
        'حفظ قصار السور وأذكار الصباح والنوم عبر التكرار والمكافأة المعنوية.',
        'صلاة ركعتين جماعة في المنزل مع الأطفال لتقوية الشعور بالسكينة والقدوة.',
      ],
      fr: [
        'Consacrer 15 minutes par jour à une lecture familiale paisible du Coran.',
        'Mémoriser les courtes sourates et les invocations du soir ensemble.',
        'Prier parfois en congrégation à la maison pour montrer la sérénité du rite.',
      ],
      en: [
        'Dedicate 15 daily minutes to a shared family Quran circle.',
        'Memorize short surahs and bedtime adhkar with warm encouragement.',
        'Pray together at home occasionally to model calm devotion.',
      ],
    },
  },
  {
    id: 'up-3',
    stageTag: { ar: 'الركن الثالث · الأخلاق وبر الوالدين', fr: 'Pilier 3 · Caractère & Respect', en: 'Pillar 3 · Manners & Honoring Parents' },
    title: {
      ar: 'القدوة المنزلية والصدق والرحمة بين الإخوة',
      fr: 'L’exemplarité des parents, la véracité et la bienveillance',
      en: 'Parental Role-Modeling, Truthfulness & Sibling Mercy',
    },
    summary: {
      ar: 'الأبناء يتشربون السلوك بالمشاهدة قبل التلقين؛ فصدق الوالدين في الوعود، وهدوء الحوار داخل الأسرة، واحترام الجدّين يرسّخ أعمق قواعد الأخلاق.',
      fr: 'Les enfants imitent ce qu’ils voient : la sincérité et la douceur des parents instruisent plus que les longs discours.',
      en: 'Children absorb behavior through observation; parental honesty and calm dialogue shape their character.',
    },
    evidence: {
      ar: '«أَكْمَلُ الْمُؤْمِنِينَ إِيمَانًا أَحْسَنُهُمْ خُلُقًا» — رواه الترمذي، و«لَيْسَ مِنَّا مَنْ لَمْ يَرْحَمْ صَغِيرَنَا وَيُوَقِّرْ كَبِيرَنَا».',
      fr: '« Les croyants les plus parfaits dans la foi sont ceux qui ont le meilleur comportement. »',
      en: '“He is not of us who does not show mercy to our young and honor our elders.”',
    },
    practicalSteps: {
      ar: [
        'الوفاء التام بكل وعد يقطعه الوالدان للطفل ولو كان صغيراً.',
        'التدريب على استئذان الغرف، وخفض الصوت، وتقبيل رأس الجدّين.',
        'العدل التام بين الأبناء في الهدايا والعاطفة والإنصات دون تفضيل يولد الغيرة.',
      ],
      fr: [
        'Toujours tenir ses promesses envers les enfants.',
        'Enseigner la politesse de frapper avant d’entrer et le respect des grands-parents.',
        'Maintenir une équité rigoureuse entre frères et sœurs.',
      ],
      en: [
        'Strictly fulfill promises made to children, however small.',
        'Practice knocking before entering rooms and honoring grandparents.',
        'Ensure fairness in affection, praise, and gifts among all children.',
      ],
    },
  },
  {
    id: 'up-4',
    stageTag: { ar: 'الركن الرابع · الحصانة الفكرية والرقمية', fr: 'Pilier 4 · Protection numérique', en: 'Pillar 4 · Digital & Moral Protection' },
    title: {
      ar: 'توجيه التقنية، والصحبة الصالحة، وبناء الهمة',
      fr: 'Encadrer les écrans et cultiver de saines amitiés',
      en: 'Guiding Screen Use, Good Company & Purpose',
    },
    summary: {
      ar: 'في زمن الانفتاح الرقمي، يحتاج الأبناء إلى بدائل إيمانية ومعرفية ممتعة وإلى حوار مفتوح يصونهم من الشبهات والمحتوى الهابط، مع تشجيع الرياضة والمطالعة.',
      fr: 'Plutôt que d’interdire brutalement, offrir des alternatives saines, le sport, la lecture et un dialogue confiant.',
      en: 'Rather than passive screen exposure, provide healthy reading, sports, good friends, and open trust.',
    },
    evidence: {
      ar: '«الْمَرْءُ عَلَى دِينِ خَلِيلِهِ فَلْيَنْظُرْ أَحَدُكُمْ مَنْ يُخَالِلُ» — رواه أبو داود والترمذي.',
      fr: '« L’homme suit la religion de son ami intime ; que chacun veille donc à qui il fréquente. »',
      en: '“A person is upon the way of their close friend, so let each look carefully at whom they befriend.”',
    },
    practicalSteps: {
      ar: [
        'تخصيص وقت محدد للأجهزة الإلكترونية في أماكن الجلوس المشتركة لا في الغرف المغلقة.',
        'التعرف على أصدقاء الأبناء وإشراكهم في أنشطة المسجد أو الرياضة أو حفظ القرآن.',
        'استبدال القصص التافهة بسير الصحابة والعلماء والأبطال الصالحين.',
      ],
      fr: [
        'Limiter l’usage des écrans aux espaces communs du foyer.',
        'Connaître les amis de ses enfants et favoriser les activités sportives ou associatives saines.',
        'Remplacer les divertissements futiles par des récits inspirants.',
      ],
      en: [
        'Keep screens in shared family spaces with agreed daily limits.',
        'Know your children’s peers and support wholesome clubs, sports, and Quran circles.',
        'Replace mindless media with heroic biographies and constructive curiosity.',
      ],
    },
  },
];

const DAILY_FAMILY_CHECKLIST: { id: string; label: Record<Language, string> }[] = [
  { id: 'chk-1', label: { ar: 'تلاوة ورد قرآني مشترك في البيت (ولو صفحة)', fr: 'Lecture commune du Coran (même 1 page)', en: 'Shared home Quran reading (even 1 page)' } },
  { id: 'chk-2', label: { ar: 'تشجيع الأبناء على صلواتهم الخمس بلطف وقدوة', fr: 'Encourager les 5 prières avec douceur', en: 'Gentle encouragement for the 5 prayers' } },
  { id: 'chk-3', label: { ar: 'قصة هادفة أو فائدة إيمانية قبل النوم', fr: 'Histoire éducative avant le coucher', en: 'Bedtime prophetic or moral story' } },
  { id: 'chk-4', label: { ar: 'مراجعة أذكار الصباح والمساء والنوم مع الصغار', fr: 'Répéter les adhkar avec les plus jeunes', en: 'Reciting morning/bedtime adhkar together' } },
  { id: 'chk-5', label: { ar: 'الدعاء للأبناء بالصلاح والهداية في السجود', fr: 'Invoquer Allah pour la droiture des enfants', en: 'Making sincere dua for children’s guidance' } },
];

interface IslamicUpbringingViewProps {
  language: Language;
  onNavigateSection?: (sub: LibrarySubTab) => void;
  onOpenKidsCorner?: () => void;
}

export const IslamicUpbringingView: React.FC<IslamicUpbringingViewProps> = ({
  language,
  onNavigateSection,
  onOpenKidsCorner,
}) => {
  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('maalem_upbringing_checklist_v1');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('maalem_upbringing_checklist_v1', JSON.stringify(checkedIds));
    } catch {
      // ignore storage errors
    }
  }, [checkedIds]);

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Banner */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7 shadow-[var(--shadow-card)] space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--accent-primary)]">
              <HeartHandshake className="w-4 h-4" />
              <span>
                {language === 'ar'
                  ? 'البيت المسلم · المنهج النبوي في التنشئة'
                  : language === 'fr'
                  ? 'Foyer musulman · Pédagogie prophétique'
                  : 'The Muslim Home · Prophetic Pedagogy'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] font-serif-arabic">
              {language === 'ar'
                ? 'ركن التربية الإسلامية الصحيحة'
                : language === 'fr'
                ? 'Éducation Islamique Authentique'
                : 'Authentic Islamic Upbringing'}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-2xl leading-relaxed">
              {language === 'ar'
                ? 'منهج عملي للآباء والأمهات والمربين في تربية الجيل على التوحيد، ومحبة القرآن الكريم، ومكارم الأخلاق، والحصانة التربوية المتوازنة.'
                : language === 'fr'
                ? 'Guide pratique pour parents et éducateurs : foi saine, amour du Coran, noblesse de caractère et équilibre.'
                : 'A practical roadmap for parents and educators grounded in Tawhid, Quranic attachment, and character.'}
            </p>
          </div>

          {onNavigateSection && (
            <div className="flex flex-wrap gap-2 shrink-0">
              {onOpenKidsCorner && (
                <button
                  type="button"
                  onClick={onOpenKidsCorner}
                  className="min-h-[44px] px-4 py-2 rounded-2xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Baby className="w-4 h-4" />
                  <span>{language === 'ar' ? 'ركن الأطفال' : 'Kids Corner'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigateSection('siyar')}
                className="min-h-[44px] px-4 py-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-[var(--text-primary)] text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Users className="w-4 h-4" />
                <span>{language === 'ar' ? 'السير والتراجم' : 'Biographies'}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateSection('books')}
                className="min-h-[44px] px-4 py-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-[var(--text-primary)] text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <BookOpen className="w-4 h-4" />
                <span>{language === 'ar' ? 'المكتبة' : 'Library'}</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 4 Core Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
        {UPBRINGING_PILLARS.map((pillar) => (
          <article
            key={pillar.id}
            className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-card)] flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="text-xs font-bold text-[var(--accent-gold)]">
                {pillar.stageTag[language]}
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)] font-serif-arabic leading-snug">
                {pillar.title[language]}
              </h3>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                {pillar.summary[language]}
              </p>
              <div className="rounded-2xl bg-[var(--accent-soft)]/70 border border-[var(--accent-primary)]/20 p-3.5 text-xs sm:text-sm text-[var(--text-primary)] font-serif-arabic leading-relaxed">
                {pillar.evidence[language]}
              </div>
            </div>

            <div className="space-y-2 pt-3 border-t border-[var(--border-subtle)]">
              <div className="text-xs font-bold text-[var(--accent-primary)]">
                {language === 'ar' ? 'تطبيقات عملية يومية:' : 'Daily Practical Steps:'}
              </div>
              <ul className="space-y-1.5 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                {pillar.practicalSteps[language].map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-[var(--accent-primary)] shrink-0 mt-0.5" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>

      {/* Interactive Home Checklist */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-card)] space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
              {language === 'ar' ? 'متابع البيت المسلم اليومي للتربية' : 'Daily Muslim Family Tracker'}
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              {language === 'ar'
                ? 'علّم على العادات التربوية المنجزة اليوم داخل الأسرة'
                : 'Track today’s uplifting family habits together'}
            </p>
          </div>
          <span className="text-sm font-bold text-[var(--accent-primary)]">
            {checkedIds.length} / {DAILY_FAMILY_CHECKLIST.length}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {DAILY_FAMILY_CHECKLIST.map((item) => {
            const done = checkedIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleCheck(item.id)}
                className={`min-h-[48px] text-start p-3.5 rounded-2xl border flex items-center gap-3 transition ${
                  done
                    ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--text-primary)]'
                    : 'bg-[var(--bg-surface-alt)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]/40'
                }`}
              >
                {done ? (
                  <CheckCircle2 className="w-5 h-5 text-[var(--accent-primary)] shrink-0" />
                ) : (
                  <Circle className="w-5 h-5 text-[var(--text-muted)] shrink-0" />
                )}
                <span className="text-xs sm:text-sm font-medium">{item.label[language]}</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
