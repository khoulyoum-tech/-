import React, { useEffect, useMemo, useState } from 'react';
import {
  Baby,
  BookOpen,
  ChevronDown,
  Compass,
  Droplets,
  GraduationCap,
  Heart,
  HeartHandshake,
  Layers,
  Shield,
  ShieldCheck,
} from 'lucide-react';
import { CornerSubTab, Language, LibrarySubTab } from '../types';
import { AccessRole } from '../firebase';
import { formatDigits } from '../data/adhkar';
import { BROTHERS_CORNER_ITEMS, SISTERS_CORNER_ITEMS, WUDU_INTERACTIVE_STEPS } from '../data/scholarsAndCorners';
import { ARKAN_SECTIONS, NAMES_OF_ALLAH_GEMS, RUQYAH_SHARIYYAH_LIST } from '../data/arkansAndNames';
import { KIDS_STORIES } from '../data/kidsAgendaCharity';
import { KITAB_AL_TAWHID_CHAPTERS } from '../data/kitabAlTawhid';
import { WHY_WE_WORSHIP_ALLAH_MODULES } from '../data/whyWeWorshipAllah';
import {
  loadSectionLayout,
  SECTION_CUSTOMIZER_SYNC_EVENT,
  SectionLayoutConfig,
} from '../utils/sectionCustomizer';
import { BrothersSistersView } from './BrothersSistersView';
import { TaharaView } from './TaharaView';
import { KidsCornerView } from './KidsCornerView';
import { ArkanAndNamesView } from './ArkanAndNamesView';
import { KitabAlTawhidView } from './KitabAlTawhidView';
import { WhyWorshipView } from './WhyWorshipView';
import { IslamicUpbringingView } from './IslamicUpbringingView';
import { scrollToViewportTop } from '../utils/scrollTop';
import { SectionListManager } from './SectionListManager';
import {
  DEFAULT_SECTION_LIST_PREF,
  SectionListPreference,
  applySectionListPref,
  loadSectionListPref,
} from '../utils/sectionListPrefs';

interface CornersViewProps {
  language: Language;
  accessRole?: AccessRole;
  initialCorner?: CornerSubTab;
  onSelectCorner?: (corner: CornerSubTab) => void;
  onOpenLibrarySection?: (sub: LibrarySubTab) => void;
}

const CORNER_RICH_INSIGHTS: Record<
  CornerSubTab,
  {
    reference: Record<Language, string>;
    summary: Record<Language, string>;
    highlights: Record<Language, string[]>;
  }
> = {
  brothers: {
    reference: {
      ar: '﴿وَاعْتَصِمُوا بِحَبْلِ اللَّهِ جَمِيعًا وَلَا تَفَرَّقُوا﴾ — آل عمران ١٠٣',
      fr: '« Et cramponnez-vous tous ensemble au câble d’Allah et ne soyez pas divisés » (Coran 3:103)',
      en: '“And hold firmly to the rope of Allah all together and do not become divided.” (Quran 3:103)',
    },
    summary: {
      ar: 'منهج متكامل لصناعة الشخصية الرجولية المسلمة في العبادة واللياقة البدنية والأمانة العلمية وبر الوالدين والإنفاق.',
      fr: 'Parcours complet pour bâtir l’équilibre spirituel, la vigueur physique, la droiture professionnelle et le bon comportement familial.',
      en: 'Integrated guide for spiritual steadfastness, physical vitality, integrity, and family responsibility.',
    },
    highlights: {
      ar: ['المحافظة على الصلوات الخمس جماعة وقيام الوتر', 'توازن الغذاء والرياضة بنية القوة في طاعة الله', 'ورد حفظ أسبوعي ومراجعة سيرة السلف الصالح'],
      fr: ['Assiduité aux 5 prières en groupe et au Witr', 'Équilibre nutritionnel & sport avec intention pieuse', 'Programme hebdomadaire de mémorisation & Sîrah'],
      en: ['Guarding the 5 congregational prayers & Witr', 'Balanced nutrition & fitness with pure intention', 'Weekly Quran Hifz and Seerah reflection plan'],
    },
  },
  sisters: {
    reference: {
      ar: '﴿فَالصَّالِحَاتُ قَانِتَاتٌ حَافِظَاتٌ لِّلْغَيْبِ بِمَا حَفِظَ اللَّهُ﴾ — النساء ٣٤',
      fr: '« Les femmes vertueuses sont obéissantes (à Allah) et préservent ce qui doit être préservé » (Coran 4:34)',
      en: '“Righteous women are devoutly obedient, guarding in the unseen what Allah would have them guard.” (Quran 4:34)',
    },
    summary: {
      ar: 'دليل إيماني وعملي للمرأة المسلمة يجمع بين الفقه الميسر والسكينة النفسية والتربية القرآنية للبيت والعناية الصحية.',
      fr: 'Guide pratique et spirituel alliant jurisprudence simplifiée, sérénité du cœur, éducation familiale et bien-être sain.',
      en: 'Practical spiritual companion combining accessible jurisprudence, inner peace, home nurturing, and healthy living.',
    },
    highlights: {
      ar: ['آداب الطهارة والعبادة وفقه الأسرة الموثق', 'العناية بالصحة النفسية والجسدية وتنظيم الوقت', 'توريث الأذكار والسنن اليومية للأبناء والأسرة'],
      fr: ['Règles authentiques de purification et jurisprudence familiale', 'Soins du bien-être physique, sérénité et gestion du temps', 'Transmission quotidienne des invocations et Sunnahs au foyer'],
      en: ['Authentic purification & family fiqh guidance', 'Holistic wellness, tranquility & daily scheduling', 'Passing daily Adhkar and Sunnah habits to children'],
    },
  },
  kids: {
    reference: {
      ar: '«مُرُوا أَوْلَادَكُمْ بِالصَّلَاةِ وَهُمْ أَبْنَاءُ سَبْعِ سِنِينَ» — رواه أبو داود',
      fr: '« Ordonnez à vos enfants d’accomplir la prière à l’âge de sept ans » (Hadith authentique)',
      en: '“Command your children to pray when they are seven years old.” (Sunan Abi Dawud)',
    },
    summary: {
      ar: 'بستان تفاعلي للناشئة يغرس محبة الله والرسول ﷺ عبر القصص التربوية وأسئلة الاختبار والوصايا الذهبية.',
      fr: 'Jardin éducatif interactif cultivant l’amour d’Allah et du Prophète ﷺ via récits illustrés, quiz et conseils d’or.',
      en: 'Interactive youth garden nurturing love of Allah and the Prophet ﷺ through stories, quizzes, and golden habits.',
    },
    highlights: {
      ar: ['قصص الأنبياء والصحابة بأسلوب قصصي شيق', 'اختبارات معرفية تفاعلية لترسيخ أركان الإسلام', 'غرس الصدق والأمانة وبر الوالدين عملياً'],
      fr: ['Histoires captivantes des Prophètes et des Compagnons', 'Quiz ludiques pour ancrer les piliers de l’Islam', 'Apprentissage concret de la véracité et du respect parental'],
      en: ['Engaging stories of the Prophets and Companions', 'Interactive quizzes reinforcing Islamic pillars', 'Practical lessons in honesty and kindness to parents'],
    },
  },
  tahara: {
    reference: {
      ar: '«الطُّهُورُ شَطْرُ الْإِيمَانِ» — رواه مسلم',
      fr: '« La purification est la moitié de la foi » (Sahih Muslim)',
      en: '“Purification is half of faith.” (Sahih Muslim)',
    },
    summary: {
      ar: 'شرح مصور ومرتب لخطوات الوضوء الصحيح، الغسل، التيمم، المسح على الخفين، ونواقض الوضوء بالدليل الصحيح.',
      fr: 'Explication étape par étape des ablutions (Wudu), du Ghusl, du Tayammum, des essuyages et des annulatifs avec preuves.',
      en: 'Step-by-step guide to Wudu, Ghusl, Tayammum, wiping over socks, and nullifiers backed by authentic Hadith.',
    },
    highlights: {
      ar: ['التفريق الدقيق بين فرائض الوضوء وسننه المستحبة', 'أحكام التيمم للمريض والمسافر عند فقد الماء', 'أذكار الدخول والخروج والذكر عقب الوضوء'],
      fr: ['Distinction claire entre piliers obligatoires et Sunnahs du Wudu', 'Règles du Tayammum en voyage ou en cas d’empêchement', 'Invocations authentiques avant et après les ablutions'],
      en: ['Clear distinction between obligatory and Sunnah acts', 'Tayammum rulings for travelers or medical need', 'Authentic supplications after completing Wudu'],
    },
  },
  arkan: {
    reference: {
      ar: '«بُنِيَ الْإِسْلَامُ عَلَى خَمْسٍ» — متفق عليه',
      fr: '« L’Islam est bâti sur cinq piliers » (Al-Bukhari & Muslim)',
      en: '“Islam is built upon five pillars.” (Al-Bukhari & Muslim)',
    },
    summary: {
      ar: 'موسوعة شاملة لأركان الإسلام الخمسة، أركان الإيمان الستة، شروط وأركان وواجبات ومبطلات الصلاة، أركان الوضوء، أركان الحج والعمرة، والتوبة والأعمال القلبية.',
      fr: 'Guide complet : 5 piliers de l’Islam, 6 piliers de l’Iman, conditions/piliers/obligations de la Prière, Wudu, Hajj et Repentir.',
      en: 'Complete compendium: 5 Pillars of Islam, 6 Pillars of Iman, Prayer conditions/pillars/obligations, Wudu, Hajj & Heart Deeds.',
    },
    highlights: {
      ar: ['تحقيق الشهادتين علماً ويقيناً وعملاً', 'الخشوع في الصلاة وأحكام الزكاة والصوم والحج', 'ربط الإيمان بالقدر بالطمأنينة وحسن التوكل'],
      fr: ['Compréhension approfondie des deux attestations (Chahada)', 'Recueillement en prière, Zakat, Jeûne et Pèlerinage', 'Sérénité par la foi au destin (Qadar) et confiance en Allah'],
      en: ['Realizing the Shahadah with knowledge and sincerity', 'Khushu in prayer, Zakat, Fasting, and Hajj essentials', 'Connecting belief in Qadar to serenity and reliance on Allah'],
    },
  },
  names_ruqyah: {
    reference: {
      ar: '﴿وَلِلَّهِ الْأَسْمَاءُ الْحُسْنَىٰ فَادْعُوهُ بِهَا﴾ — الأعراف ١٨٠',
      fr: '« C’est à Allah qu’appartiennent les noms les plus beaux. Invoquez-Le par ces noms » (Coran 7:180)',
      en: '“And to Allah belong the best names, so invoke Him by them.” (Quran 7:180)',
    },
    summary: {
      ar: 'تدبر معاني أسماء الله الحسنى للتعبد والدعاء بها، مع التحصينات القرآنية والنبوية الثابتة في الرقية الشرعية.',
      fr: 'Méditation des Noms Sublimes d’Allah pour enrichir vos invocations, accompagnée des textes authentiques de la Roqya.',
      en: 'Contemplation of Allah’s Beautiful Names paired with verified Quranic and Prophetic Ruqyah protections.',
    },
    highlights: {
      ar: ['استحضار أثر كل اسم في القلب والرجاء والخوف', 'الرقية بالفاتحة وآية الكرسي والمعوذات بنية الشفاء', 'الابتعاد عن البدع والتمسك بالهدي النبوي الخالص'],
      fr: ['Vivre l’impact spirituel de chaque Nom dans la prière', 'Roqya par Al-Fatiha, Ayat al-Kursi et les sourates protectrices', 'Attachement strict à la voie prophétique loin des innovations'],
      en: ['Reflecting on the spiritual fruit of each Divine Name', 'Ruqyah with Al-Fatiha, Ayat al-Kursi & Al-Mu’awwidhat', 'Strict adherence to authentic Sunnah guidance'],
    },
  },
  tawhid: {
    reference: {
      ar: '﴿وَمَا خَلَقْتُ الْجِنَّ وَالْإِنسَ إِلَّا لِيَعْبُدُونِ﴾ — الذاريات ٥٦',
      fr: '« Je n’ai créé les djinns et les hommes que pour qu’ils M’adorent » (Coran 51:56)',
      en: '“And I did not create the jinn and mankind except to worship Me.” (Quran 51:56)',
    },
    summary: {
      ar: 'دروس ومباحث أصل الدين في توحيد الربوبية والألوهية والأسماء والصفات وتصفية القلب من الشرك والرياء.',
      fr: 'Chapitres fondamentaux sur l’Unicité d’Allah (Tawhid Ar-Rububiyyah, Al-Uluhiyyah, Asma wa Sifat) et la pureté du cœur.',
      en: 'Foundational lessons on Allah’s Oneness (Lordship, Worship, Names & Attributes) and sincerity of worship.',
    },
    highlights: {
      ar: ['تحقيق إخلاص العبادة لله وحده دون شريك', 'التحذير من الرياء والتعلق بغير الله', 'التوكل الصادق وحسن الظن بالله في الشدة والرخاء'],
      fr: ['Sincérité exclusive dans chaque acte d’adoration', 'Préservation contre l’ostentation (Riya) et l’attachement aux créatures', 'Confiance ferme (Tawakkul) dans l’aisance et l’épreuve'],
      en: ['Pure sincerity in worship dedicated solely to Allah', 'Guarding against showing off and false reliance', 'Steadfast Tawakkul in both ease and hardship'],
    },
  },
  why_worship: {
    reference: {
      ar: '﴿يَا أَيُّهَا النَّاسُ اعْبُدُوا رَبَّكُمُ الَّذِي خَلَقَكُمْ﴾ — البقرة ٢١',
      fr: '« Ô hommes ! Adorez votre Seigneur, qui vous a créés vous et ceux qui vous ont précédés » (Coran 2:21)',
      en: '“O mankind, worship your Lord, who created you and those before you.” (Quran 2:21)',
    },
    summary: {
      ar: 'إجابات عقلية وقلبية عميقة حول الحكمة من الخلق ولذة الأنس بالله وكيف تحول العبادة حياتنا إلى سكينة ورسالة.',
      fr: 'Réponses profondes sur le sens de l’existence, la douceur de la proximité divine et l’épanouissement spirituel.',
      en: 'Deep intellectual and spiritual reflections on life’s purpose, closeness to Allah, and inner fulfillment.',
    },
    highlights: {
      ar: ['معرفة الله بنعمه وآياته في الأنفس والآفاق', 'العبادة شكر للنعمة وتحرير للنفس من كل رق', 'تحويل العادات اليومية إلى عبادات بالنية الصالحة'],
      fr: ['Reconnaître les bienfaits d’Allah en nous et dans l’univers', 'L’adoration comme gratitude et libération intérieure', 'Transformer chaque acte quotidien en adoration par l’intention'],
      en: ['Recognizing Allah’s signs within ourselves and creation', 'Worship as gratitude and liberation of the soul', 'Turning daily routines into worship via pure intention'],
    },
  },
  upbringing: {
    reference: {
      ar: '﴿رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ﴾ — الفرقان ٧٤',
      fr: '« Seigneur, donne-nous, en nos épouses et nos descendants, la joie des yeux » (Coran 25:74)',
      en: '“Our Lord, grant us from among our wives and offspring comfort to our eyes.” (Quran 25:74)',
    },
    summary: {
      ar: 'خطط تربوية متدرجة لبناء الجيل الصالح في الإيمان والقرآن والأدب والتعامل الهادئ مع تحديات العصر الرقمي.',
      fr: 'Plans éducatifs progressifs pour éveiller la foi, l’amour du Coran, les belles manières et l’équilibre face au numérique.',
      en: 'Stepwise Islamic parenting guides fostering faith, Quranic literacy, noble character, and digital balance.',
    },
    highlights: {
      ar: ['القدوة الحسنة في البيت واللين في التوجيه', 'ربط الأبناء بحفظ القرآن وأذكار الصباح والمساء', 'الموازنة بين التعليم المعاصر والهوية الإسلامية'],
      fr: ['L’exemplarité des parents et la douceur dans l’éducation', 'Associer les enfants au Coran et aux Adhkar quotidiens', 'Équilibre entre instruction moderne et identité spirituelle'],
      en: ['Parental role-modeling with patience and mercy', 'Connecting youth with Quran and daily remembrance', 'Balancing modern learning with Islamic identity'],
    },
  },
};

export const CornersView: React.FC<CornersViewProps> = ({
  language,
  accessRole = 'subscriber',
  initialCorner = 'brothers',
  onSelectCorner,
  onOpenLibrarySection,
}) => {
  const canManageVisibility = accessRole === 'developer' || accessRole === 'super_admin';
  const [corner, setCorner] = useState<CornerSubTab>(initialCorner);
  const [menuOpen, setMenuOpen] = useState(false);
  const [layoutCfg, setLayoutCfg] = useState<SectionLayoutConfig>(loadSectionLayout);
  const [dirListPref, setDirListPref] = useState<SectionListPreference>(() =>
    loadSectionListPref('corners_directory')
  );

  useEffect(() => {
    setCorner(initialCorner);
    setMenuOpen(false);
    scrollToViewportTop();
  }, [initialCorner]);

  useEffect(() => {
    const sync = () => setLayoutCfg(loadSectionLayout());
    window.addEventListener(SECTION_CUSTOMIZER_SYNC_EVENT, sync);
    return () => window.removeEventListener(SECTION_CUSTOMIZER_SYNC_EVENT, sync);
  }, []);

  const baseCornersList = useMemo(() => {
    const list: { id: CornerSubTab; label: Record<Language, string>; count: number; icon: React.ReactNode }[] = [
      {
        id: 'brothers',
        label: { ar: 'ركن الإخوة و الصحة', fr: 'Espace Frères & Santé', en: 'Brothers & Health' },
        count: BROTHERS_CORNER_ITEMS.length,
        icon: <ShieldCheck className="w-4 h-4" />,
      },
      {
        id: 'sisters',
        label: { ar: 'ركن الأخوات و العناية', fr: 'Espace Sœurs & Soin', en: 'Sisters & Care' },
        count: SISTERS_CORNER_ITEMS.length,
        icon: <HeartHandshake className="w-4 h-4" />,
      },
      {
        id: 'kids',
        label: { ar: 'ركن الأطفال', fr: 'Coin Enfants', en: 'Kids Corner' },
        count: KIDS_STORIES.length,
        icon: <Baby className="w-4 h-4" />,
      },
      {
        id: 'tahara',
        label: { ar: 'ركن الطهارة و الوضوء', fr: 'Purification (Tahara)', en: 'Tahara Corner' },
        count: WUDU_INTERACTIVE_STEPS.length,
        icon: <Droplets className="w-4 h-4" />,
      },
      {
        id: 'arkan',
        label: {
          ar: 'ركن أركان الإسلام والإيمان والعبادات وشروط الصلاة',
          fr: 'Piliers Islam, Foi & Prière',
          en: 'Pillars of Islam, Iman & Prayer',
        },
        count: ARKAN_SECTIONS.length,
        icon: <Layers className="w-4 h-4" />,
      },
      {
        id: 'names_ruqyah',
        label: { ar: 'الأسماء الحسنى و الرقية', fr: 'Noms & Roqya', en: 'Names & Ruqyah' },
        count: NAMES_OF_ALLAH_GEMS.length + RUQYAH_SHARIYYAH_LIST.length,
        icon: <Shield className="w-4 h-4" />,
      },
      {
        id: 'tawhid',
        label: { ar: 'ركن التوحيد', fr: 'Livre du Tawhid', en: 'Tawhid Corner' },
        count: KITAB_AL_TAWHID_CHAPTERS.length,
        icon: <Compass className="w-4 h-4" />,
      },
      {
        id: 'why_worship',
        label: { ar: 'لماذا نعبد الله', fr: 'Pourquoi Adorer Allah', en: 'Why We Worship' },
        count: WHY_WE_WORSHIP_ALLAH_MODULES.length,
        icon: <Heart className="w-4 h-4" />,
      },
      {
        id: 'upbringing',
        label: { ar: 'ركن التربية الإسلامية', fr: 'Éducation Islamique', en: 'Islamic Upbringing' },
        count: 4,
        icon: <GraduationCap className="w-4 h-4" />,
      },
    ];

    const hidden = new Set(layoutCfg.hiddenIds);
    const visible = list.filter((c) => !hidden.has(c.id) && !hidden.has(`l-${c.id}`));
    if (layoutCfg.cornerOrder.length > 0) {
      const rank = new Map(layoutCfg.cornerOrder.map((id, i) => [id, i]));
      return [...visible].sort((a, b) => (rank.get(a.id) ?? 999) - (rank.get(b.id) ?? 999));
    }
    return visible;
  }, [layoutCfg]);

  const allCorners = useMemo(
    () => applySectionListPref(baseCornersList, dirListPref),
    [baseCornersList, dirListPref]
  );

  const activeMeta =
    allCorners.find((c) => c.id === corner) ??
    baseCornersList.find((c) => c.id === corner) ??
    allCorners[0] ??
    baseCornersList[0];
  const activeInsight = CORNER_RICH_INSIGHTS[corner];

  const handleChooseCorner = (nextId: CornerSubTab) => {
    setCorner(nextId);
    setMenuOpen(false);
    onSelectCorner?.(nextId);
    scrollToViewportTop();
  };

  return (
    <section className="space-y-5">
      {/* Compact Dedicated Corners Header — Independent from Library */}
      <div
        className="rounded-2xl p-3 sm:p-4 space-y-3"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1.5px solid var(--accent-primary)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
            >
              {activeMeta?.icon ?? <BookOpen className="w-4 h-4" />}
            </span>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                {activeMeta?.label[language]}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
            style={{
              backgroundColor: menuOpen ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
              color: menuOpen ? 'var(--accent-contrast)' : 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <span>
              {language === 'ar'
                ? `الأركان المستقلة (${formatDigits(allCorners.length)})`
                : language === 'fr'
                  ? `Espaces & Coins (${allCorners.length})`
                  : `Corners (${allCorners.length})`}
            </span>
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {menuOpen && (
          <div
            className="flex flex-wrap items-center gap-1.5 pt-2.5"
            style={{ borderTop: '1px solid var(--border-subtle)' }}
          >
            {allCorners.map((item) => {
              const active = corner === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleChooseCorner(item.id)}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                    color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                    border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                  }}
                >
                  {item.icon}
                  <span>{item.label[language]}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Enriched Bilingual Knowledge Capsule for Each Corner */}
        {activeInsight && (
          <div
            className="rounded-xl p-3 space-y-2"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div className="text-[11px] sm:text-xs font-bold" style={{ color: 'var(--accent-gold)' }}>
              {activeInsight.reference[language]}
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {activeInsight.summary[language]}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 pt-1">
              {activeInsight.highlights[language].map((pt, idx) => (
                <div
                  key={idx}
                  className="rounded-lg px-2.5 py-1.5 text-[11px] font-medium flex items-start gap-1.5"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <span style={{ color: 'var(--accent-primary)' }}>✦</span>
                  <span>{pt}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <SectionListManager
          scopeKey="corners_directory"
          language={language}
          title={{ ar: 'قائمة الأركان', fr: 'des Coins', en: 'Corners List' }}
          items={baseCornersList.map((c) => ({ id: c.id, label: c.label[language] }))}
          onPrefChange={setDirListPref}
          allowAddCustom={false}
          canManageVisibility={canManageVisibility}
        />
      </div>

      {/* Render Selected Independent Corner */}
      {corner === 'brothers' && <BrothersSistersView language={language} corner="brothers" canManageVisibility={canManageVisibility} />}
      {corner === 'sisters' && <BrothersSistersView language={language} corner="sisters" canManageVisibility={canManageVisibility} />}
      {corner === 'tahara' && <TaharaView language={language} canManageVisibility={canManageVisibility} />}
      {corner === 'kids' && <KidsCornerView language={language} />}
      {corner === 'arkan' && <ArkanAndNamesView language={language} mode="arkan" canManageVisibility={canManageVisibility} />}
      {corner === 'names_ruqyah' && <ArkanAndNamesView language={language} mode="names_ruqyah" canManageVisibility={canManageVisibility} />}
      {corner === 'tawhid' && <KitabAlTawhidView language={language} canManageVisibility={canManageVisibility} />}
      {corner === 'why_worship' && <WhyWorshipView language={language} canManageVisibility={canManageVisibility} />}
      {corner === 'upbringing' && (
        <IslamicUpbringingView
          language={language}
          onNavigateSection={(sub) => onOpenLibrarySection?.(sub)}
          onOpenKidsCorner={() => handleChooseCorner('kids')}
        />
      )}
    </section>
  );
};
