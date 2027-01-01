import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CalendarClock,
  Compass,
  Eye,
  Globe2,
  Grid3X3,
  Menu,
  Moon,
  Orbit,
  RotateCcw,
  Sparkles,
  Sun,
  Telescope,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';
import { GyroSkyFinderPanel } from './GyroSkyFinderPanel';
import { EXTRA_CELESTIAL_OBJECTS } from '../data/skyCatalogData';

interface SkyMapViewProps {
  language: Language;
  lat?: number;
  lng?: number;
  cityLabel?: string;
}

type SkyChartMode = 'hub' | 'sky' | 'ar_gyro' | 'explore3d' | 'moments';

interface CelestialObject {
  id: string;
  kind: 'star' | 'planet' | 'sun' | 'moon' | 'cluster' | 'nebula' | 'galaxy';
  nameAr: string;
  nameFr: string;
  arabicLoreAr: string;
  arabicLoreFr: string;
  raHours: number;
  decDeg: number;
  mag: number;
  color: string;
  constellationId?: string;
}

interface SolarWorld3D {
  id: string;
  nameAr: string;
  nameFr: string;
  subtitleAr: string;
  subtitleFr: string;
  distanceAu: string;
  diameterKm: string;
  dayLengthAr: string;
  dayLengthFr: string;
  yearLengthAr: string;
  yearLengthFr: string;
  moons: number;
  tempC: string;
  sphereGradient: string;
  glowColor: string;
  ringColor?: string;
  sizePx: number;
  orbitRadiusPx: number;
  heritageAr: string;
  heritageFr: string;
}

interface CelestialMoment {
  id: string;
  yearLabel: string;
  titleAr: string;
  titleFr: string;
  subtitleAr: string;
  subtitleFr: string;
  timestampMs: number;
  focusBodyId: string;
  storyAr: string;
  storyFr: string;
  badgeColor: string;
}

const BRIGHT_STARS: CelestialObject[] = [
  { id: 'polaris', kind: 'star', nameAr: 'نجم القطب (الجدي)', nameFr: 'Étoile Polaire (Polaris)', arabicLoreAr: 'دليل البحارة والمسافرين نحو الشمال الحقيقي منذ القدم.', arabicLoreFr: 'Guide éternel du Nord pour les navigateurs et caravanes.', raHours: 2.53, decDeg: 89.26, mag: 1.98, color: '#fef08a', constellationId: 'ursa_minor' },
  { id: 'sirius', kind: 'star', nameAr: 'الشعرى اليمانية', nameFr: 'Sirius (Alpha Canis Majoris)', arabicLoreAr: 'ألمع نجم في سماء الليل، ذُكر في القرآن الكريم: ﴿وَأَنَّهُ هُوَ رَبُّ الشِّعْرَى﴾.', arabicLoreFr: 'L’étoile la plus brillante du ciel nocturne, mentionnée dans le Coran.', raHours: 6.75, decDeg: -16.72, mag: -1.46, color: '#bae6fd', constellationId: 'canis_major' },
  { id: 'canopus', kind: 'star', nameAr: 'سهيل اليماني', nameFr: 'Canopus (Souhaïl)', arabicLoreAr: 'ثاني ألمع نجم في السماء، كان العرب يستدلون بطلوعه على اعتدال الحر واهتداء القوافل.', arabicLoreFr: 'Deuxième étoile la plus brillante, repère saisonnier et maritime arabe.', raHours: 6.40, decDeg: -52.70, mag: -0.74, color: '#fef3c7' },
  { id: 'vega', kind: 'star', nameAr: 'النسر الواقع', nameFr: 'Véga (Alpha Lyrae)', arabicLoreAr: 'من أبرز نجوم الصيف ومن أصل تسميته العربية اشتُق الاسم اللاتيني.', arabicLoreFr: 'Étoile brillante de la Lyre, dont le nom vient de l’arabe An-Nasr al-Wâqi‘.', raHours: 18.62, decDeg: 38.78, mag: 0.03, color: '#e0f2fe', constellationId: 'lyra' },
  { id: 'altair', kind: 'star', nameAr: 'النسر الطائر', nameFr: 'Altaïr (Alpha Aquilae)', arabicLoreAr: 'نجم ساطع في كوكبة العقاب يشكل مثلث الصيف مع النسر الواقع والذنب.', arabicLoreFr: 'Sommet du Triangle d’été, issu de l’arabe An-Nasr at-Tâ’ir.', raHours: 19.85, decDeg: 8.87, mag: 0.77, color: '#f8fafc', constellationId: 'aquila' },
  { id: 'rigel', kind: 'star', nameAr: 'رجل الجبار', nameFr: 'Rigel (Beta Orionis)', arabicLoreAr: 'عملاق أزرق شديد اللمعان في كوكبة الجبار (أوريون).', arabicLoreFr: 'Supergéante bleue au pied de la constellation d’Orion.', raHours: 5.24, decDeg: -8.20, mag: 0.13, color: '#93c5fd', constellationId: 'orion' },
  { id: 'betelgeuse', kind: 'star', nameAr: 'منكب الجوزاء', nameFr: 'Bételgeuse (Alpha Orionis)', arabicLoreAr: 'عملاق أحمر لامع في كتف الجوزاء، اسمه عربي الأصل: يد الجوزاء.', arabicLoreFr: 'Supergéante rouge d’Orion, nom issu de Yad al-Jauzâ.', raHours: 5.92, decDeg: 7.41, mag: 0.42, color: '#fb923c', constellationId: 'orion' },
  { id: 'aldebaran', kind: 'star', nameAr: 'الدبران', nameFr: 'Aldébaran (Alpha Tauri)', arabicLoreAr: 'نجم برتقالي عملاق يتبع الثريا في منازل القمر عند العرب.', arabicLoreFr: 'Géante orange du Taureau signifiant « Celui qui suit les Pléiades ».', raHours: 4.60, decDeg: 16.51, mag: 0.85, color: '#fdba74', constellationId: 'taurus' },
  { id: 'pleiades', kind: 'cluster', nameAr: 'عنقود الثريا', nameFr: 'Les Pléiades (M45)', arabicLoreAr: 'عنقود نجمي شهير استدل به العرب على المواسم والأنواء.', arabicLoreFr: 'Amas ouvert célèbre des Sept Sœurs, repère des saisons.', raHours: 3.78, decDeg: 24.12, mag: 1.6, color: '#7dd3fc', constellationId: 'taurus' },
  { id: 'antares', kind: 'star', nameAr: 'قلب العقرب', nameFr: 'Antarès (Alpha Scorpii)', arabicLoreAr: 'نجم أحمر عملاق في قلب كوكبة العقرب ومن منازل القمر.', arabicLoreFr: 'Cœur rouge du Scorpion, station lunaire traditionnelle.', raHours: 16.49, decDeg: -26.43, mag: 0.96, color: '#f87171', constellationId: 'scorpius' },
  { id: 'arcturus', kind: 'star', nameAr: 'السماك الرامح', nameFr: 'Arcturus (Alpha Boötis)', arabicLoreAr: 'ألمع نجم في النصف الشمالي من السماء، دُعي عند العرب حارس الشمال.', arabicLoreFr: 'Étoile la plus brillante de l’hémisphère nord céleste.', raHours: 14.26, decDeg: 19.18, mag: -0.05, color: '#fcd34d' },
  { id: 'capella', kind: 'star', nameAr: 'العيوق', nameFr: 'Capella (Alpha Aurigae)', arabicLoreAr: 'نجم ذهبي ساطع يرتفع عالياً في ليالي الشتاء بالشمال العربي.', arabicLoreFr: 'Étoile jaune brillante de la constellation du Cocher.', raHours: 5.28, decDeg: 45.99, mag: 0.08, color: '#fde047' },
  { id: 'dubhe', kind: 'star', nameAr: 'الدبّه (الدب الأكبر)', nameFr: 'Dubhe (Grande Ourse)', arabicLoreAr: 'أحد النجمين الدليلين في بنات نعش الكبرى للإشارة نحو نجم القطب.', arabicLoreFr: 'Étoile guide de la Grande Ourse pointant vers Polaris.', raHours: 11.06, decDeg: 61.75, mag: 1.79, color: '#fef9c3', constellationId: 'ursa_major' },
  { id: 'merak', kind: 'star', nameAr: 'المراق (الدب الأكبر)', nameFr: 'Mérak (Grande Ourse)', arabicLoreAr: 'النجم المرافق للدبّه في تشكيل كوكبة بنات نعش الكبرى.', arabicLoreFr: 'Seconde étoile guide de la Grande Ourse.', raHours: 11.03, decDeg: 56.38, mag: 2.37, color: '#e2e8f0', constellationId: 'ursa_major' },
  { id: 'regulus', kind: 'star', nameAr: 'قلب الأسد (الملكي)', nameFr: 'Régulus (Alpha Leonis)', arabicLoreAr: 'ألمع نجم في كوكبة الأسد وأحد النجوم الملكية الأربعة في السماء.', arabicLoreFr: 'Cœur du Lion, étoile royale brillante sur l’écliptique.', raHours: 10.14, decDeg: 11.97, mag: 1.35, color: '#dbeafe', constellationId: 'leo' },
  { id: 'algieba', kind: 'star', nameAr: 'الجبهة (الأسد)', nameFr: 'Algieba (Gamma Leonis)', arabicLoreAr: 'منزلة الجبهة القمرية في رأس كوكبة الأسد، واسمها عربي أصيل.', arabicLoreFr: 'Étoile double dorée de la crinière du Lion.', raHours: 10.33, decDeg: 19.84, mag: 2.08, color: '#fde68a', constellationId: 'leo' },
  { id: 'denebola', kind: 'star', nameAr: 'الصرفة (ذنب الأسد)', nameFr: 'Denebola (Beta Leonis)', arabicLoreAr: 'النجم الخلفي لكوكبة الأسد ومن منازل القمر الدالة على انصراف الحر أو البرد.', arabicLoreFr: 'Queue du Lion, signifiant « la queue du lion » en arabe.', raHours: 11.82, decDeg: 14.57, mag: 2.14, color: '#f8fafc', constellationId: 'leo' },
  { id: 'fomalhaut', kind: 'star', nameAr: 'فم الحوت', nameFr: 'Fomalhaut', arabicLoreAr: 'ألمع نجم في كوكبة الحوت الجنوبي وواحد من النجوم الملكية الأربعة.', arabicLoreFr: 'Étoile royale australe, de l’arabe Fam al-Hût.', raHours: 22.96, decDeg: -29.62, mag: 1.16, color: '#e0f2fe' },
  { id: 'spica', kind: 'star', nameAr: 'السماك الأعزل', nameFr: 'Spica (Alpha Virginis)', arabicLoreAr: 'نجم أزرق ساطع في برج السنبلة ومن منازل القمر.', arabicLoreFr: 'Étoile bleue de la Vierge, repère astronomique majeur.', raHours: 13.42, decDeg: -11.16, mag: 0.97, color: '#bae6fd' },
  { id: 'deneb', kind: 'star', nameAr: 'ذنب الدجاجة', nameFr: 'Deneb (Alpha Cygni)', arabicLoreAr: 'أحد أضخم النجوم العملاقة وأحد رؤوس مثلث الصيف.', arabicLoreFr: 'Supergéante blanche du Cygne, nommée d’après l’arabe Dhanab.', raHours: 20.69, decDeg: 45.28, mag: 1.25, color: '#f8fafc', constellationId: 'cygnus' },
  { id: 'mintaka', kind: 'star', nameAr: 'المنطقة (حزام الجبار)', nameFr: 'Mintaka (Orion)', arabicLoreAr: 'نجم في حزام الجبار الثلاثي.', arabicLoreFr: 'Étoile de la ceinture d’Orion.', raHours: 5.53, decDeg: -0.30, mag: 2.23, color: '#bfdbfe', constellationId: 'orion' },
  { id: 'alnilam', kind: 'star', nameAr: 'النظام (حزام الجبار)', nameFr: 'Alnilam (Orion)', arabicLoreAr: 'الدرة الوسطى في حزام كوكبة الجبار.', arabicLoreFr: 'Étoile centrale de la ceinture d’Orion.', raHours: 5.60, decDeg: -1.20, mag: 1.69, color: '#bfdbfe', constellationId: 'orion' },
  { id: 'alnitak', kind: 'star', nameAr: 'النطاق (حزام الجبار)', nameFr: 'Alnitak (Orion)', arabicLoreAr: 'أحد نجوم حزام الجبار الثلاثة.', arabicLoreFr: 'Troisième étoile de la ceinture d’Orion.', raHours: 5.68, decDeg: -1.94, mag: 1.77, color: '#bfdbfe', constellationId: 'orion' },
];

const CONSTELLATION_LINES: Array<{
  id: string;
  nameAr: string;
  nameFr: string;
  pairs: [string, string][];
}> = [
  {
    id: 'orion',
    nameAr: 'الجبار (أوريون)',
    nameFr: 'Orion',
    pairs: [
      ['betelgeuse', 'mintaka'],
      ['mintaka', 'alnilam'],
      ['alnilam', 'alnitak'],
      ['alnitak', 'rigel'],
      ['mintaka', 'rigel'],
      ['betelgeuse', 'alnitak'],
    ],
  },
  {
    id: 'leo',
    nameAr: 'الأسد (من منازل القمر)',
    nameFr: 'Le Lion (Leo)',
    pairs: [
      ['regulus', 'algieba'],
      ['algieba', 'denebola'],
      ['regulus', 'denebola'],
    ],
  },
  {
    id: 'ursa_major',
    nameAr: 'بنات نعش الكبرى',
    nameFr: 'Grande Ourse',
    pairs: [
      ['dubhe', 'merak'],
      ['dubhe', 'alioth'],
      ['alioth', 'mizar'],
      ['mizar', 'alkaid'],
    ],
  },
  {
    id: 'cassiopeia',
    nameAr: 'ذات الكرسي (W)',
    nameFr: 'Cassiopée',
    pairs: [['caph', 'schedar']],
  },
  {
    id: 'gemini',
    nameAr: 'التوأمان',
    nameFr: 'Gémeaux',
    pairs: [['castor', 'pollux']],
  },
  {
    id: 'orion_belt_nebula',
    nameAr: 'سيف وسديم الجبار',
    nameFr: 'Épée & Nébuleuse d’Orion',
    pairs: [
      ['betelgeuse', 'bellatrix'],
      ['alnilam', 'm42_orion_nebula'],
    ],
  },
  {
    id: 'summer_triangle',
    nameAr: 'مثلث الصيف',
    nameFr: 'Triangle d’Été',
    pairs: [
      ['vega', 'altair'],
      ['altair', 'deneb'],
      ['deneb', 'vega'],
    ],
  },
  {
    id: 'taurus_chain',
    nameAr: 'الثور والثريا',
    nameFr: 'Taureau & Pléiades',
    pairs: [
      ['aldebaran', 'pleiades'],
      ['pleiades', 'alcyone'],
    ],
  },
];

const SOLAR_WORLDS_3D: SolarWorld3D[] = [
  {
    id: 'sun',
    nameAr: 'الشمس',
    nameFr: 'Le Soleil',
    subtitleAr: 'النجم المركزي للمجموعة الشمسية',
    subtitleFr: 'Étoile naine jaune au centre du système',
    distanceAu: '0.00 AU',
    diameterKm: '1,392,700 كم',
    dayLengthAr: '٢٥ يوم استوائي',
    dayLengthFr: '25 jours (équateur)',
    yearLengthAr: '٢٣٠ مليون سنة حول المجرة',
    yearLengthFr: '230 Ma (voie lactée)',
    moons: 0,
    tempC: '5,500 °C',
    sphereGradient: 'radial-gradient(circle at 32% 30%, #fffbeb 0%, #fde047 38%, #f97316 78%, #9a3412 100%)',
    glowColor: 'rgba(251, 146, 60, 0.72)',
    sizePx: 66,
    orbitRadiusPx: 0,
    heritageAr: 'قال تعالى: ﴿الشَّمْسُ وَالْقَمَرُ بِحُسْبَانٍ﴾ — ومن حركتها الظاهرية تُضبط أوقات الصلوات الخمس.',
    heritageFr: 'Coran 55:5 — Régule le cycle des saisons et des cinq prières quotidiennes.',
  },
  {
    id: 'mercury',
    nameAr: 'عطارد',
    nameFr: 'Mercure',
    subtitleAr: 'أقرب الكواكب وأسرعها دوراناً',
    subtitleFr: 'La planète la plus proche du Soleil',
    distanceAu: '0.39 AU',
    diameterKm: '4,879 كم',
    dayLengthAr: '٥٨.٦ يوماً أرضياً',
    dayLengthFr: '58,6 jours terrestres',
    yearLengthAr: '٨٨ يوماً',
    yearLengthFr: '88 jours',
    moons: 0,
    tempC: '+167 °C',
    sphereGradient: 'radial-gradient(circle at 30% 28%, #e2e8f0 0%, #94a3b8 55%, #334155 100%)',
    glowColor: 'rgba(148, 163, 184, 0.45)',
    sizePx: 20,
    orbitRadiusPx: 54,
    heritageAr: 'سمّاه علماء الفلك المسلمون «الكاتب» لسرعة جريانه وظهوره الخاطف قبل الفجر أو بعد الغروب.',
    heritageFr: 'Nommé Al-Kâtib par les astronomes arabes pour sa course rapide.',
  },
  {
    id: 'venus',
    nameAr: 'الزهرة',
    nameFr: 'Vénus',
    subtitleAr: 'نجمة الصبح والمساء اللامعة',
    subtitleFr: 'L’étoile du Berger étincelante',
    distanceAu: '0.72 AU',
    diameterKm: '12,104 كم',
    dayLengthAr: '٢٤٣ يوماً (تراجعياً)',
    dayLengthFr: '243 jours (rétrograde)',
    yearLengthAr: '٢٢٥ يوماً',
    yearLengthFr: '225 jours',
    moons: 0,
    tempC: '+464 °C',
    sphereGradient: 'radial-gradient(circle at 32% 28%, #fef9c3 0%, #facc15 48%, #b45309 92%)',
    glowColor: 'rgba(250, 204, 21, 0.5)',
    sizePx: 26,
    orbitRadiusPx: 80,
    heritageAr: 'رصد الفلكي ابن يونس المصري وابن الشاطر الدمشقي حركتها بدقة مذهلة في الزيج الحاكيمي.',
    heritageFr: 'Observée avec précision dans les tables astronomiques d’Ibn Yunus.',
  },
  {
    id: 'earth',
    nameAr: 'الأرض والقمر',
    nameFr: 'La Terre & Lune',
    subtitleAr: 'الكوكب الأزرق المضيء في الفضاء',
    subtitleFr: 'La planète bleue vue en 3D',
    distanceAu: '1.00 AU',
    diameterKm: '12,742 كم',
    dayLengthAr: '٢٣ س ٥٦ د',
    dayLengthFr: '23h 56m',
    yearLengthAr: '٣٦٥.٢٥ يوماً',
    yearLengthFr: '365,25 jours',
    moons: 1,
    tempC: '+15 °C',
    sphereGradient: 'radial-gradient(circle at 30% 28%, #7dd3fc 0%, #2563eb 48%, #047857 74%, #020617 100%)',
    glowColor: 'rgba(56, 189, 248, 0.6)',
    sizePx: 30,
    orbitRadiusPx: 112,
    heritageAr: 'قاس العالم أبو الريحان البيروني نصف قطر الأرض بدقة ٩٩٪ من قمة جبل ناندانا في القرن الحادي عشر.',
    heritageFr: 'Al-Bîrûnî calcula son rayon avec 99% de précision dès le XIe siècle.',
  },
  {
    id: 'mars',
    nameAr: 'المريخ',
    nameFr: 'Mars',
    subtitleAr: 'الكوكب الأحمر (البهرام)',
    subtitleFr: 'La planète rouge des anciens astronomes',
    distanceAu: '1.52 AU',
    diameterKm: '6,779 كم',
    dayLengthAr: '٢٤ س ٣٧ د',
    dayLengthFr: '24h 37m',
    yearLengthAr: '٦٨٧ يوماً',
    yearLengthFr: '687 jours',
    moons: 2,
    tempC: '-65 °C',
    sphereGradient: 'radial-gradient(circle at 32% 28%, #fdba74 0%, #ea580c 52%, #7c2d12 96%)',
    glowColor: 'rgba(249, 115, 22, 0.5)',
    sizePx: 24,
    orbitRadiusPx: 146,
    heritageAr: 'أول مسبار عربي وإسلامي استكشف غلافه الجوي هو مسبار الأمل، وموصوف عند العرب بـ«الأحمر البهرام».',
    heritageFr: 'Planète rouge portant deux petites lunes : Phobos et Déimos.',
  },
  {
    id: 'jupiter',
    nameAr: 'المشتري',
    nameFr: 'Jupiter',
    subtitleAr: 'عملاق المجموعة الشمسية',
    subtitleFr: 'La plus grande géante gazeuse',
    distanceAu: '5.20 AU',
    diameterKm: '139,820 كم',
    dayLengthAr: '٩ ساعات و٥٥ د',
    dayLengthFr: '9h 55m',
    yearLengthAr: '١١.٨٦ سنة',
    yearLengthFr: '11,86 ans',
    moons: 95,
    tempC: '-110 °C',
    sphereGradient: 'radial-gradient(circle at 30% 26%, #fef3c7 0%, #fdba74 40%, #c2410c 72%, #431407 100%)',
    glowColor: 'rgba(251, 191, 36, 0.45)',
    sizePx: 42,
    orbitRadiusPx: 184,
    heritageAr: 'عُرف في التراث الفلكي الإسلامي بـ«المشتري السعد الأكبر»، ويزن أكثر من جميع الكواكب مجتمعة بمرتين ونصف.',
    heritageFr: 'Géante gazeuse célèbre pour sa Grande Tache Rouge et ses lunes.',
  },
  {
    id: 'saturn',
    nameAr: 'زحل',
    nameFr: 'Saturne',
    subtitleAr: 'جوهرة الحلقات الجليدية المضيئة',
    subtitleFr: 'Le seigneur des anneaux glacés',
    distanceAu: '9.58 AU',
    diameterKm: '116,460 كم',
    dayLengthAr: '١٠ ساعات و٤٢ د',
    dayLengthFr: '10h 42m',
    yearLengthAr: '٢٩.٤ سنة',
    yearLengthFr: '29,4 ans',
    moons: 146,
    tempC: '-140 °C',
    sphereGradient: 'radial-gradient(circle at 30% 28%, #fef08a 0%, #eab308 55%, #713f12 100%)',
    glowColor: 'rgba(250, 204, 21, 0.45)',
    ringColor: 'rgba(253, 224, 71, 0.65)',
    sizePx: 36,
    orbitRadiusPx: 222,
    heritageAr: 'لُقّب في التراث بـ«المقاتل» لبطء حركته في أبعد مدار رصده الأقدمون بالعين المجردة.',
    heritageFr: 'Ornée d’immenses anneaux de glace et de poussière cosmique.',
  },
];

const CELESTIAL_MOMENTS: CelestialMoment[] = [
  {
    id: 'alsufi-964',
    yearLabel: '964 م',
    titleAr: 'كتاب «صور الكواكب الثابتة» لعبد الرحمن الصوفي',
    titleFr: 'Livre des étoiles fixes d’Al-Sûfî (964)',
    subtitleAr: 'أول توثيق تاريخي لمجرة المرأة المسلسلة وسحابة ماجلان',
    subtitleFr: 'Première observation documentée d’Andromède',
    timestampMs: Date.UTC(964, 9, 15, 21, 0, 0),
    focusBodyId: 'polaris',
    storyAr: 'في مثل هذه الليالي الخريفية بمدينة شيراز، رصد الفلكي المسلم عبد الرحمن الصوفي ٤٨ كوكبة نجمية ووثّق أسماءها العربية التي لا يزال العالم يستخدمها حتى اليوم.',
    storyFr: 'Al-Sûfî cartographia 48 constellations et transmit leurs noms arabes au monde entier.',
    badgeColor: '#38bdf8',
  },
  {
    id: 'biruni-1025',
    yearLabel: '1025 م',
    titleAr: 'قياس محيط الأرض للبيروني بالرصد الفلكي',
    titleFr: 'Mesure de la Terre par Al-Bîrûnî',
    subtitleAr: 'استخدام الأسطرلاب وانخفاض الأفق لحساب قطر الكوكب',
    subtitleFr: 'Calcul trigonométrique du rayon terrestre',
    timestampMs: Date.UTC(1025, 4, 20, 17, 30, 0),
    focusBodyId: 'sun',
    storyAr: 'صعد أبو الريحان البيروني قلعة ناندانا ورصد زاوية انخفاض الأفق عند غروب الشمس مستنتجاً نصف قطر الأرض بدقة بلغت ٩٩.٢٪ مقارنة بالقياسات الفضائية الحديثة.',
    storyFr: 'À l’aide d’un astrolabe et du soleil couchant, Al-Bîrûnî mesura le rayon terrestre.',
    badgeColor: '#fbbf24',
  },
  {
    id: 'apollo11-1969',
    yearLabel: '20 يوليوز 1969',
    titleAr: 'هبوط المركبة القمرية (Apollo 11 Eagle)',
    titleFr: 'Alunissage Apollo 11 (Moments dans le Temps)',
    subtitleAr: 'بحر السكون على سطح القمر — لحظة تاريخية في الفضاء',
    subtitleFr: 'Mer de la Tranquillité · Module Lunaire',
    timestampMs: Date.UTC(1969, 6, 20, 20, 17, 0),
    focusBodyId: 'moon',
    storyAr: 'في هذه اللحظة التاريخية عند الساعة ٢٠:١٧ بتوقيت غرينتش حطت المركبة القمرية في بحر السكون، ونرى هنا مواقع القمر والنجوم كما ظهرت في تلك الليلة.',
    storyFr: 'Atterrissage historique sur la Lune dans la Mer de la Tranquillité à 20:17 UTC.',
    badgeColor: '#f59e0b',
  },
  {
    id: 'eclipse-2027',
    yearLabel: '2 أوت 2027',
    titleAr: 'الكسوف الكلي التاريخي عبر شمال إفريقيا ومكة المكرمة',
    titleFr: 'Éclipse solaire totale historique (2027)',
    subtitleAr: 'كسوف عظيم يمر بشمال إفريقيا والجزائر وجدة ومكة',
    subtitleFr: 'Traversée du Maghreb à La Mecque',
    timestampMs: Date.UTC(2027, 7, 2, 10, 0, 0),
    focusBodyId: 'sun',
    storyAr: 'حدث فلكي نادر يجتمع فيه الشمس والقمر بدقة تامة في سماء الوطن العربي لأكثر من ٦ دقائق، آية عظيمة من آيات الله: ﴿إِنَّ الشَّمْسَ وَالْقَمَرَ آيَتَانِ مِنْ آيَاتِ اللَّهِ﴾.',
    storyFr: 'Alignement spectaculaire Soleil-Lune visible de l’Afrique du Nord à la péninsule arabique.',
    badgeColor: '#f97316',
  },
];

function computeJulianDate(date: Date): number {
  return date.getTime() / 86400000 + 2440587.5;
}

function computeLSTHours(date: Date, lngDeg: number): number {
  const jd = computeJulianDate(date);
  const d = jd - 2451545.0;
  const gmst = 18.697374558 + 24.06570982441908 * d;
  return (((gmst + lngDeg / 15) % 24) + 24) % 24;
}

function computeSolarSystemBodies(date: Date): CelestialObject[] {
  const d = computeJulianDate(date) - 2451545.0;
  const deg2rad = Math.PI / 180;
  const rad2deg = 180 / Math.PI;
  const obliq = 23.439 * deg2rad;

  const eclipticToEquatorial = (lonDeg: number, latDeg = 0) => {
    const lon = lonDeg * deg2rad;
    const lat = latDeg * deg2rad;
    const x = Math.cos(lon) * Math.cos(lat);
    const y = Math.sin(lon) * Math.cos(lat) * Math.cos(obliq) - Math.sin(lat) * Math.sin(obliq);
    const z = Math.sin(lon) * Math.cos(lat) * Math.sin(obliq) + Math.sin(lat) * Math.cos(obliq);
    const raRad = Math.atan2(y, x);
    const decRad = Math.asin(Math.max(-1, Math.min(1, z)));
    const raHours = (((raRad * rad2deg) / 15) % 24 + 24) % 24;
    const decDeg = decRad * rad2deg;
    return { raHours, decDeg };
  };

  const g = (357.529 + 0.98560028 * d) * deg2rad;
  const q = 280.459 + 0.98564736 * d;
  const sunLon = q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g);
  const sunEq = eclipticToEquatorial(sunLon, 0);

  const moonLon = 218.316 + 13.176396 * d + 6.289 * Math.sin((134.963 + 13.064993 * d) * deg2rad);
  const moonLat = 5.128 * Math.sin((93.272 + 13.22935 * d) * deg2rad);
  const moonEq = eclipticToEquatorial(moonLon, moonLat);

  const venusLon = sunLon + 42 * Math.sin((50 + 0.616 * d) * deg2rad);
  const venusEq = eclipticToEquatorial(venusLon, 1.5);

  const marsLon = 355.43 + 0.52402 * d;
  const marsEq = eclipticToEquatorial(marsLon, 0.8);

  const jupiterLon = 34.4 + 0.08309 * d;
  const jupiterEq = eclipticToEquatorial(jupiterLon, 1.1);

  const saturnLon = 50.0 + 0.03346 * d;
  const saturnEq = eclipticToEquatorial(saturnLon, 1.8);

  return [
    {
      id: 'sun',
      kind: 'sun',
      nameAr: 'الشمس',
      nameFr: 'Le Soleil',
      arabicLoreAr: 'النجم المركزي للمجموعة الشمسية وميقات الصلوات اليومية.',
      arabicLoreFr: 'Notre étoile centrale régulant les horaires des prières.',
      ...sunEq,
      mag: -26.7,
      color: '#fde047',
    },
    {
      id: 'moon',
      kind: 'moon',
      nameAr: 'القمر',
      nameFr: 'La Lune',
      arabicLoreAr: 'قمر الأرض الذي تحدد أطواره الشهور القمرية والهجرية ومنازله الثمانية والعشرين.',
      arabicLoreFr: 'Satellite naturel déterminant le calendrier lunaire hégirien.',
      ...moonEq,
      mag: -11.5,
      color: '#f1f5f9',
    },
    {
      id: 'venus',
      kind: 'planet',
      nameAr: 'الزهرة',
      nameFr: 'Vénus',
      arabicLoreAr: 'ألمع الكواكب في السماء وتُعرف بنجمة الصبح والمساء.',
      arabicLoreFr: 'L’astre le plus brillant après la Lune, étoile du berger.',
      ...venusEq,
      mag: -4.1,
      color: '#fef08a',
    },
    {
      id: 'mars',
      kind: 'planet',
      nameAr: 'المريخ',
      nameFr: 'Mars',
      arabicLoreAr: 'الكوكب الأحمر المعروف عند الفلكيين العرب بالبهرام.',
      arabicLoreFr: 'La planète rouge, facilement reconnaissable à l’œil nu.',
      ...marsEq,
      mag: -0.9,
      color: '#f87171',
    },
    {
      id: 'jupiter',
      kind: 'planet',
      nameAr: 'المشتري',
      nameFr: 'Jupiter',
      arabicLoreAr: 'أكبر كواكب المجموعة الشمسية وأحد ألمع أجرام الليل.',
      arabicLoreFr: 'La plus grande géante gazeuse du système solaire.',
      ...jupiterEq,
      mag: -2.4,
      color: '#fed7aa',
    },
    {
      id: 'saturn',
      kind: 'planet',
      nameAr: 'زحل',
      nameFr: 'Saturne',
      arabicLoreAr: 'كوكب الحلقات الشهير وأبعد الكواكب الخمسة المرئية بالعين المجردة.',
      arabicLoreFr: 'Planète aux anneaux célèbres, visible à l’œil nu.',
      ...saturnEq,
      mag: 0.4,
      color: '#fde68a',
    },
  ];
}

function projectToHorizon(
  raHours: number,
  decDeg: number,
  lstHours: number,
  latDeg: number
): { altDeg: number; azDeg: number } {
  const rad = Math.PI / 180;
  const haDeg = (lstHours - raHours) * 15;
  const ha = haDeg * rad;
  const dec = decDeg * rad;
  const lat = latDeg * rad;

  const sinAlt = Math.sin(dec) * Math.sin(lat) + Math.cos(dec) * Math.cos(lat) * Math.cos(ha);
  const alt = Math.asin(Math.max(-1, Math.min(1, sinAlt)));
  const cosAz = (Math.sin(dec) - Math.sin(alt) * Math.sin(lat)) / (Math.cos(alt) * Math.cos(lat) + 1e-6);
  let azDeg = Math.acos(Math.max(-1, Math.min(1, cosAz))) * (180 / Math.PI);
  if (Math.sin(ha) > 0) azDeg = 360 - azDeg;

  return { altDeg: alt * (180 / Math.PI), azDeg };
}

/** White corner reticle brackets matching Star Chart ("كارت السماء") launcher cards */
const ReticleBrackets: React.FC = () => (
  <>
    <span aria-hidden="true" className="pointer-events-none absolute top-0 left-0 w-6 h-5 border-t-[3px] border-l-[3px] border-white rounded-tl-md" />
    <span aria-hidden="true" className="pointer-events-none absolute top-0 right-0 w-7 h-7 border-t-[3px] border-r-[3px] border-white rounded-tr-md" />
    <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 w-8 h-6 border-b-[3px] border-l-[3px] border-white rounded-bl-md" />
  </>
);

export const SkyMapView: React.FC<SkyMapViewProps> = ({
  language,
  lat = 36.7538,
  lng = 3.0588,
  cityLabel = 'الجزائر',
}) => {
  const isFr = language === 'fr';
  const [mode, setMode] = useState<SkyChartMode>('hub');
  const [hudMenuOpen, setHudMenuOpen] = useState(false);

  // Live Sky Dome States
  const [hourOffset, setHourOffset] = useState(0);
  const [customTimestampMs, setCustomTimestampMs] = useState<number | null>(null);
  const [customMomentTitle, setCustomMomentTitle] = useState<string | null>(null);
  const [nightVisionRed, setNightVisionRed] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [showConstellations, setShowConstellations] = useState(true);
  const [showMilkyWay, setShowMilkyWay] = useState(true);
  const [showStarLabels, setShowStarLabels] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const skyCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });
  const [selectedId, setSelectedId] = useState<string>('sirius');
  const [selectedWorldId, setSelectedWorldId] = useState<string>('earth');

  const viewDate = useMemo(() => {
    const base = customTimestampMs ?? Date.now();
    return new Date(base + hourOffset * 3600000);
  }, [customTimestampMs, hourOffset]);

  const lstHours = useMemo(() => computeLSTHours(viewDate, lng), [viewDate, lng]);

  // Auto-enter fullscreen mode when opening the Sky Map experience
  useEffect(() => {
    const win = window as unknown as {
      ZadDisplayBridge?: { setFullscreen?: (fs: boolean) => void };
    };
    win.ZadDisplayBridge?.setFullscreen?.(true);
    return () => {
      win.ZadDisplayBridge?.setFullscreen?.(false);
    };
  }, []);

  const allBodies = useMemo(() => {
    const solar = computeSolarSystemBodies(viewDate);
    return [...solar, ...BRIGHT_STARS, ...EXTRA_CELESTIAL_OBJECTS].map((obj) => {
      const horiz = projectToHorizon(obj.raHours, obj.decDeg, lstHours, lat);
      const r = ((90 - horiz.altDeg) / 90) * 205;
      const azRad = (horiz.azDeg * Math.PI) / 180;
      const x = 250 - r * Math.sin(azRad);
      const y = 250 - r * Math.cos(azRad);
      return { ...obj, ...horiz, x, y, visible: horiz.altDeg > -4 };
    });
  }, [viewDate, lstHours, lat]);

  const byId = useMemo(() => Object.fromEntries(allBodies.map((b) => [b.id, b])), [allBodies]);
  const selectedObj = byId[selectedId] || allBodies[0];
  const selectedWorld = SOLAR_WORLDS_3D.find((w) => w.id === selectedWorldId) || SOLAR_WORLDS_3D[3];

  const backdropStars = useMemo(
    () =>
      Array.from({ length: 165 }, (_, i) => {
        const ang = (i * 137.5 * Math.PI) / 180;
        const rad = Math.sqrt((i + 1) / 165) * 202;
        return {
          x: 250 + rad * Math.cos(ang + lstHours * 0.26),
          y: 250 + rad * Math.sin(ang + lstHours * 0.26),
          r: i % 5 === 0 ? 1.4 : i % 2 === 0 ? 0.85 : 0.55,
          op: 0.25 + ((i * 7) % 10) * 0.065,
        };
      }),
    [Math.round(lstHours * 4)]
  );

  const hubStars = useMemo(
    () =>
      Array.from({ length: 90 }, (_, i) => ({
        x: ((i * 73 + 17) % 100),
        y: ((i * 41 + 9) % 58),
        size: i % 6 === 0 ? 2.4 : i % 3 === 0 ? 1.6 : 1,
        op: 0.35 + ((i * 11) % 7) * 0.09,
      })),
    []
  );

  const cardinalLabels = useMemo(
    () => [
      { key: 'N', x: 250, y: 24, label: isFr ? 'N' : 'شمال' },
      { key: 'S', x: 250, y: 484, label: isFr ? 'S' : 'جنوب' },
      { key: 'E', x: 480, y: 254, label: isFr ? 'E' : 'شرق' },
      { key: 'W', x: 20, y: 254, label: isFr ? 'W' : 'غرب' },
    ],
    [isFr]
  );

  const visiblePlanets = useMemo(
    () => allBodies.filter((b) => (b.kind === 'planet' || b.kind === 'moon' || b.kind === 'sun') && b.altDeg > 0),
    [allBodies]
  );

  const openMomentInSky = (m: CelestialMoment) => {
    setCustomTimestampMs(m.timestampMs);
    setCustomMomentTitle(isFr ? m.titleFr : m.titleAr);
    setHourOffset(0);
    setSelectedId(m.focusBodyId);
    setMode('sky');
  };

  // High-DPI animated canvas starfield, Milky Way dust band & atmospheric twilight rim
  useEffect(() => {
    if (mode !== 'sky') return;
    const canvas = skyCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 500;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const fieldStars = Array.from({ length: 340 }, (_, i) => {
      const ang = (i * 137.508 * Math.PI) / 180;
      const rad = Math.sqrt((i + 1) / 340) * 212;
      const tint = i % 9 === 0 ? '#bae6fd' : i % 11 === 0 ? '#fde68a' : i % 13 === 0 ? '#fbcfe8' : '#f8fafc';
      return {
        ang,
        rad,
        r: i % 17 === 0 ? 1.8 : i % 7 === 0 ? 1.25 : 0.72,
        phase: (i * 0.71) % (Math.PI * 2),
        speed: 0.9 + (i % 5) * 0.35,
        tint,
      };
    });

    let rafId = 0;
    let start = performance.now();

    const draw = (now: number) => {
      const t = (now - start) * 0.001;
      ctx.clearRect(0, 0, size, size);

      // Deep zenith-to-horizon atmosphere dome
      const bgGrad = ctx.createRadialGradient(250, 240, 20, 250, 250, 250);
      if (nightVisionRed) {
        bgGrad.addColorStop(0, '#1f0505');
        bgGrad.addColorStop(0.65, '#120202');
        bgGrad.addColorStop(1, '#090101');
      } else {
        bgGrad.addColorStop(0, '#07142b');
        bgGrad.addColorStop(0.55, '#0c1f3d');
        bgGrad.addColorStop(0.84, '#13315c');
        bgGrad.addColorStop(1, '#081224');
      }
      ctx.fillStyle = bgGrad;
      ctx.beginPath();
      ctx.arc(250, 250, 248, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.arc(250, 250, 206, 0, Math.PI * 2);
      ctx.clip();

      // Milky Way nebula dust ribbon
      if (showMilkyWay && !nightVisionRed) {
        ctx.save();
        ctx.translate(250, 250);
        ctx.rotate(lstHours * 0.26 - 0.6);
        const mwGrad = ctx.createLinearGradient(0, -58, 0, 58);
        mwGrad.addColorStop(0, 'rgba(56,189,248,0)');
        mwGrad.addColorStop(0.32, 'rgba(99,102,241,0.12)');
        mwGrad.addColorStop(0.5, 'rgba(186,230,253,0.22)');
        mwGrad.addColorStop(0.68, 'rgba(129,140,248,0.11)');
        mwGrad.addColorStop(1, 'rgba(56,189,248,0)');
        ctx.fillStyle = mwGrad;
        ctx.fillRect(-260, -58, 520, 116);

        // Soft glowing nebula knots along the galactic plane
        for (const knot of [
          { x: -110, y: -6, r: 52, c: 'rgba(125,211,252,0.10)' },
          { x: 15, y: 4, r: 64, c: 'rgba(167,139,250,0.11)' },
          { x: 120, y: -8, r: 46, c: 'rgba(56,189,248,0.09)' },
        ]) {
          const g = ctx.createRadialGradient(knot.x, knot.y, 4, knot.x, knot.y, knot.r);
          g.addColorStop(0, knot.c);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(knot.x, knot.y, knot.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Twinkling background field stars
      for (const s of fieldStars) {
        const x = 250 + s.rad * Math.cos(s.ang + lstHours * 0.26);
        const y = 250 + s.rad * Math.sin(s.ang + lstHours * 0.26);
        const twinkle = 0.48 + 0.52 * Math.sin(t * s.speed + s.phase);
        ctx.globalAlpha = 0.25 + twinkle * 0.65;
        ctx.fillStyle = nightVisionRed ? '#fca5a5' : s.tint;
        ctx.beginPath();
        ctx.arc(x, y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // Compass degree ticks around outer bezel
      ctx.strokeStyle = nightVisionRed ? 'rgba(248,113,113,0.4)' : 'rgba(125,211,252,0.4)';
      for (let deg = 0; deg < 360; deg += 10) {
        const rad = (deg * Math.PI) / 180;
        const inner = deg % 30 === 0 ? 206 : 210;
        const outer = deg % 90 === 0 ? 221 : deg % 30 === 0 ? 216 : 214;
        ctx.lineWidth = deg % 90 === 0 ? 2 : 1;
        ctx.beginPath();
        ctx.moveTo(250 + Math.cos(rad) * inner, 250 + Math.sin(rad) * inner);
        ctx.lineTo(250 + Math.cos(rad) * outer, 250 + Math.sin(rad) * outer);
        ctx.stroke();
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [mode, lstHours, nightVisionRed, showMilkyWay]);

  return (
    <section
      className="relative rounded-3xl overflow-hidden shadow-2xl border select-none"
      style={{
        backgroundColor: nightVisionRed ? '#120303' : '#091224',
        borderColor: nightVisionRed ? '#7f1d1d' : 'rgba(56,189,248,0.28)',
        color: nightVisionRed ? '#fca5a5' : '#f8fafc',
      }}
    >
      {/* ==================== 1. STAR CHART CAMPGROUND HUB ("كارت السماء") ==================== */}
      {mode === 'hub' && (
        <div
          className="relative min-h-[600px] sm:min-h-[640px] flex flex-col justify-between p-4 sm:p-7 overflow-hidden"
          style={{
            background: nightVisionRed
              ? 'linear-gradient(180deg, #160404 0%, #240808 55%, #190906 100%)'
              : 'linear-gradient(180deg, #091326 0%, #152540 46%, #202b3c 62%, #1d1510 82%, #130e0a 100%)',
          }}
        >
          {/* Ambient Stars & Milky Way diagonal band */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div
              className="absolute -top-12 left-1/4 w-96 h-[420px] rotate-[28deg] opacity-25 blur-2xl"
              style={{
                background: 'radial-gradient(ellipse, rgba(147,197,253,0.4) 0%, transparent 72%)',
              }}
            />
            {hubStars.map((st, idx) => (
              <span
                key={idx}
                className="absolute rounded-full bg-white"
                style={{
                  left: `${st.x}%`,
                  top: `${st.y}%`,
                  width: st.size,
                  height: st.size,
                  opacity: st.op,
                }}
              />
            ))}

            {/* Illuminated 3D Moon top-right */}
            <div
              className="absolute top-24 right-8 sm:top-28 sm:right-16 w-10 h-10 rounded-full"
              style={{
                background: 'radial-gradient(circle at 34% 32%, #ffffff 0%, #cbd5e1 52%, #334155 88%, #0f172a 100%)',
                boxShadow: '0 0 28px rgba(226,232,240,0.45)',
              }}
            />

            {/* Distant pine silhouettes & woodland hills */}
            <svg viewBox="0 0 800 320" preserveAspectRatio="none" className="absolute bottom-0 inset-x-0 w-full h-[54%]">
              <defs>
                <radialGradient id="campfireGlow" cx="22%" cy="68%" r="34%">
                  <stop offset="0%" stopColor="#fb923c" stopOpacity="0.48" />
                  <stop offset="55%" stopColor="#ea580c" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#130e0a" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="earthFloor" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1b2232" />
                  <stop offset="32%" stopColor="#261c14" />
                  <stop offset="100%" stopColor="#120c08" />
                </linearGradient>
              </defs>
              {/* Mountains silhouette */}
              <path d="M0 115 L140 82 L285 104 L430 85 L590 100 L720 82 L800 98 L800 320 L0 320 Z" fill="#131e30" />
              {/* Forest Pine Trees Left */}
              <g fill="#0b1420">
                <polygon points="48,14 30,68 42,66 24,108 72,108 54,66 66,68" />
                <polygon points="82,42 68,84 96,84" />
                <polygon points="18,48 5,92 31,92" />
              </g>
              {/* Forest Pine Trees Right */}
              <g fill="#0b1420">
                <polygon points="742,26 724,78 735,76 718,112 766,112 749,76 760,78" />
                <polygon points="705,54 692,98 718,98" />
              </g>
              {/* Ground Earth */}
              <path d="M0 102 Q 260 92, 480 106 T 800 98 L800 320 L0 320 Z" fill="url(#earthFloor)" />
              <rect x="0" y="90" width="800" height="230" fill="url(#campfireGlow)" />

              {/* Smooth stone mound bottom-left */}
              <ellipse cx="14" cy="154" rx="46" ry="30" fill="#64748b" opacity="0.45" />

              {/* Campfire Logs & Animated Flames */}
              <g transform="translate(150, 185)">
                <ellipse cx="16" cy="24" rx="44" ry="12" fill="#090705" opacity="0.7" />
                <rect x="-26" y="14" width="46" height="9" rx="2" fill="#1c1917" transform="rotate(-14)" />
                <rect x="-4" y="18" width="48" height="9" rx="2" fill="#292524" transform="rotate(16)" />
                <rect x="-12" y="21" width="44" height="8" rx="2" fill="#1c1917" transform="rotate(-3)" />
                <path d="M6 18 C -4 0, 8 -20, 16 -26 C 24 -12, 34 2, 22 18 Z" fill="#f97316" className="animate-pulse" />
                <path d="M9 17 C 4 4, 13 -10, 16 -15 C 21 -6, 25 6, 19 17 Z" fill="#fde047" />
                <circle cx="10" cy="-34" r="1.5" fill="#fbbf24" opacity="0.85" />
                <circle cx="24" cy="-42" r="1.2" fill="#fb923c" opacity="0.75" />
                <circle cx="17" cy="-52" r="1.3" fill="#fde047" opacity="0.65" />
              </g>

              {/* Fallen Log, Mushrooms & White Daisies bottom-right */}
              <g transform="translate(540, 168)">
                <rect x="0" y="0" width="275" height="58" rx="18" fill="#2a221d" />
                <ellipse cx="4" cy="29" rx="14" ry="28" fill="#42362d" />
                <circle cx="122" cy="70" r="10" fill="#d6d3d1" />
                <circle cx="122" cy="70" r="4" fill="#eab308" />
                <circle cx="92" cy="86" r="12" fill="#f5f5f4" />
                <circle cx="92" cy="86" r="4.5" fill="#ca8a04" />
                <circle cx="64" cy="112" r="11" fill="#e7e5e4" />
                <circle cx="64" cy="112" r="4" fill="#ca8a04" />
              </g>
            </svg>
          </div>

          {/* Top Bar */}
          <div className="relative z-10 flex items-center justify-between gap-2 text-xs text-sky-200/85">
            <span className="inline-flex items-center gap-1.5 font-bold">
              <Compass className="w-4 h-4 text-sky-300" />
              <span>{cityLabel} · {lat.toFixed(2)}°, {lng.toFixed(2)}°</span>
            </span>
            <span className="font-bold tabular-nums text-amber-200">
              LST {formatDigits(Math.floor(lstHours))}:{formatDigits(String(Math.floor((lstHours % 1) * 60)).padStart(2, '0'))}
            </span>
          </div>

          {/* 3D Extruded STAR CHART Headline */}
          <div className="relative z-10 text-center my-4 sm:my-6">
            <h1
              className="text-4xl sm:text-6xl font-black tracking-[0.14em] uppercase"
              style={{
                background: 'linear-gradient(180deg, #f5d0fe 0%, #bfdbfe 46%, #7dd3fc 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                filter: 'drop-shadow(0 6px 0 #1e293b) drop-shadow(0 12px 24px rgba(0,0,0,0.65))',
              }}
            >
              STAR CHART
            </h1>
            <p className="mt-1.5 text-sm sm:text-base font-extrabold text-sky-200 tracking-wide">
              {isFr ? 'Planétarium 3D & Carte du Ciel en direct' : 'كارت السماء · خريطة النجوم والكواكب التفاعلية 3D'}
            </p>
          </div>

          {/* 3 Corner-Reticle-Bracketed Mode Cards matching screenshot */}
          <div className="relative z-10 max-w-xl mx-auto w-full space-y-5 my-2">
            <div className="grid grid-cols-2 gap-4 sm:gap-7">
              {/* Card 1: Vue du ciel / عرض السماء الحي */}
              <button
                type="button"
                onClick={() => {
                  setCustomTimestampMs(null);
                  setCustomMomentTitle(null);
                  setMode('sky');
                }}
                className="group relative p-2 text-center cursor-pointer transition-transform duration-200 hover:-translate-y-1 active:scale-95"
              >
                <div className="relative aspect-[16/10] w-full p-1.5">
                  <ReticleBrackets />
                  <div className="w-full h-full rounded-md overflow-hidden relative bg-gradient-to-br from-[#071529] via-[#102b4d] to-[#1e3a8a] border border-sky-300/30 shadow-xl">
                    {/* Leo Constellation Luminous Artwork */}
                    <svg viewBox="0 0 180 110" className="w-full h-full">
                      <circle cx="38" cy="36" r="18" fill="#38bdf8" opacity="0.18" />
                      <circle cx="115" cy="58" r="24" fill="#60a5fa" opacity="0.16" />
                      <polyline
                        points="48,46 66,30 84,32 95,52 135,44 148,74 110,78 72,72 48,46"
                        fill="none"
                        stroke="#bae6fd"
                        strokeWidth="1.4"
                        strokeOpacity="0.85"
                      />
                      {[
                        [48, 46],
                        [66, 30],
                        [84, 32],
                        [95, 52],
                        [135, 44],
                        [148, 74],
                        [110, 78],
                        [72, 72],
                      ].map(([cx, cy], i) => (
                        <circle key={i} cx={cx} cy={cy} r={i === 3 ? 3.2 : 2.1} fill="#ffffff" />
                      ))}
                      <text x="90" y="98" textAnchor="middle" fill="#e0f2fe" fontSize="9" fontWeight="bold" opacity="0.85">
                        الأسد · الجبار · الثريا
                      </text>
                    </svg>
                  </div>
                </div>
                <span className="mt-1.5 block text-xs sm:text-sm font-extrabold text-white drop-shadow">
                  {isFr ? 'Vue du ciel' : 'عرض السماء الحي (Vue du ciel)'}
                </span>
              </button>

              {/* Card 2: Mode exploration / وضع الاستكشاف 3D */}
              <button
                type="button"
                onClick={() => setMode('explore3d')}
                className="group relative p-2 text-center cursor-pointer transition-transform duration-200 hover:-translate-y-1 active:scale-95"
              >
                <div className="relative aspect-[16/10] w-full p-1.5">
                  <ReticleBrackets />
                  <div className="w-full h-full rounded-md overflow-hidden relative bg-gradient-to-br from-[#0f172a] via-[#1d2842] to-[#020617] border border-amber-300/30 shadow-xl flex items-center justify-center">
                    {/* Luminous Earth Horizon Sunrise Artwork */}
                    <div
                      className="w-24 h-24 rounded-full relative translate-x-4 translate-y-2"
                      style={{
                        background:
                          'radial-gradient(circle at 22% 38%, #fde68a 0%, #3b82f6 28%, #1e3a8a 65%, #020617 100%)',
                        boxShadow: '-12px -4px 28px rgba(251, 146, 60, 0.72), 0 0 18px rgba(56,189,248,0.45)',
                      }}
                    >
                      <span className="absolute -left-2 top-8 w-5 h-5 rounded-full bg-white blur-[2px] opacity-90" />
                    </div>
                  </div>
                </div>
                <span className="mt-1.5 block text-xs sm:text-sm font-extrabold text-white drop-shadow">
                  {isFr ? 'Mode exploration' : 'وضع الاستكشاف 3D'}
                </span>
              </button>
            </div>

            {/* Card 3 centered: Moments dans le Temps / لحظات في الزمن */}
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setMode('moments')}
                className="group relative w-[64%] sm:w-[48%] p-2 text-center cursor-pointer transition-transform duration-200 hover:-translate-y-1 active:scale-95"
              >
                <div className="relative aspect-[16/10] w-full p-1.5">
                  <ReticleBrackets />
                  <div className="w-full h-full rounded-md overflow-hidden relative bg-gradient-to-b from-[#091124] via-[#152238] to-[#334155] border border-white/25 shadow-xl">
                    {/* Lunar Module on Moon surface SVG */}
                    <svg viewBox="0 0 180 110" className="w-full h-full">
                      <ellipse cx="90" cy="106" rx="100" ry="22" fill="#475569" />
                      <polygon points="74,40 106,40 116,66 64,66" fill="#e2e8f0" />
                      <rect x="78" y="66" width="24" height="14" fill="#d97706" />
                      <line x1="78" y1="74" x2="54" y2="95" stroke="#cbd5e1" strokeWidth="2.4" />
                      <line x1="102" y1="74" x2="126" y2="95" stroke="#cbd5e1" strokeWidth="2.4" />
                      <line x1="90" y1="74" x2="90" y2="98" stroke="#cbd5e1" strokeWidth="2.4" />
                      <circle cx="30" cy="24" r="1.4" fill="#fff" />
                      <circle cx="145" cy="20" r="1.8" fill="#fde047" />
                      <circle cx="155" cy="48" r="1.2" fill="#fff" />
                    </svg>
                  </div>
                </div>
                <span className="mt-1.5 block text-xs sm:text-sm font-extrabold text-white drop-shadow">
                  {isFr ? 'Moments dans le Temps' : 'لحظات في الزمن (Moments dans le Temps)'}
                </span>
              </button>
            </div>
          </div>

          {/* Bottom Bar + Gyro AR Shortcut + Signature Circular Hamburger Menu Button */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pt-2">
            <button
              type="button"
              onClick={() => setMode('ar_gyro')}
              className="min-h-[42px] px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold flex items-center gap-2 shadow-lg cursor-pointer transition"
            >
              <Compass className="w-4 h-4" />
              <span>{isFr ? 'Pointer le ciel (Gyroscope AR)' : 'وجّه هاتفك للسماء الآن (جيرسكوب)'}</span>
            </button>
            <button
              type="button"
              onClick={() => setHudMenuOpen((v) => !v)}
              aria-label="إعدادات كارت السماء"
              className="w-12 h-12 rounded-full border-2 border-white bg-black/45 hover:bg-white/15 flex items-center justify-center text-white shadow-lg cursor-pointer transition"
            >
              {hudMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          {/* HUD Quick Settings Popover */}
          {hudMenuOpen && (
            <div className="relative z-20 mt-3 rounded-2xl bg-slate-950/92 border border-sky-400/40 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <button
                type="button"
                onClick={() => setNightVisionRed((v) => !v)}
                className="min-h-[44px] px-3 py-2 rounded-xl border border-white/15 bg-white/5 font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Eye className="w-4 h-4 text-rose-400" />
                <span>{nightVisionRed ? 'إيقاف الرؤية الليلية الحمراء' : 'تفعيل الرؤية الليلية الحمراء'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowConstellations((v) => !v)}
                className="min-h-[44px] px-3 py-2 rounded-xl border border-white/15 bg-white/5 font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-sky-400" />
                <span>الأبراج: {showConstellations ? 'ظاهرة' : 'مخفية'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowGrid((v) => !v)}
                className="min-h-[44px] px-3 py-2 rounded-xl border border-white/15 bg-white/5 font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Grid3X3 className="w-4 h-4 text-amber-400" />
                <span>الشبكة السماوية: {showGrid ? 'مفعلة' : 'معطلة'}</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* ==================== 1.5 LIVE GYROSCOPE AR SKY FINDER ==================== */}
      {mode === 'ar_gyro' && (
        <GyroSkyFinderPanel
          language={language}
          lat={lat}
          lng={lng}
          cityLabel={cityLabel}
          bodies={allBodies}
          constellationPairs={CONSTELLATION_LINES}
          nightVisionRed={nightVisionRed}
          onBack={() => setMode('sky')}
        />
      )}

      {/* ==================== 2. LIVE SKY CHART MODE ("عرض السماء الحي") ==================== */}
      {mode === 'sky' && (
        <div className="p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMode('hub')}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{isFr ? 'Accueil Star Chart' : 'كارت السماء'}</span>
              </button>
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-sky-400">
                  <Telescope className="w-4 h-4" />
                  <span>{customMomentTitle || (isFr ? 'Vue du ciel en direct' : 'عرض السماء الحي · Vue du ciel')}</span>
                </div>
                <h2 className="text-lg sm:text-xl font-extrabold flex items-center gap-2">
                  <span>{cityLabel}</span>
                  <span className="text-xs font-semibold opacity-75 tabular-nums">
                    LST {formatDigits(Math.floor(lstHours))}:
                    {formatDigits(String(Math.floor((lstHours % 1) * 60)).padStart(2, '0'))}
                  </span>
                </h2>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setMode('ar_gyro')}
                className="min-h-[40px] px-3.5 rounded-xl text-xs font-extrabold cursor-pointer flex items-center gap-1.5 bg-emerald-500 text-slate-950 shadow"
              >
                <Compass className="w-4 h-4" />
                <span>{isFr ? 'Boussole Gyro AR' : 'توجيه الجيرسكوب للسماء'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowConstellations((v) => !v)}
                className="min-h-[40px] px-3 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5"
                style={{
                  backgroundColor: showConstellations ? '#0ea5e9' : 'rgba(255,255,255,0.1)',
                  color: showConstellations ? '#04121f' : '#e2e8f0',
                }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isFr ? 'Constellations' : 'الأبراج'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowGrid((v) => !v)}
                className="min-h-[40px] px-3 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5"
                style={{
                  backgroundColor: showGrid ? '#0ea5e9' : 'rgba(255,255,255,0.1)',
                  color: showGrid ? '#04121f' : '#e2e8f0',
                }}
              >
                <Grid3X3 className="w-3.5 h-3.5" />
                <span>{isFr ? 'Grille' : 'الشبكة'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowMilkyWay((v) => !v)}
                className="min-h-[40px] px-3 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5"
                style={{
                  backgroundColor: showMilkyWay ? '#6366f1' : 'rgba(255,255,255,0.1)',
                  color: '#fff',
                }}
              >
                <Globe2 className="w-3.5 h-3.5" />
                <span>{isFr ? 'Voie lactée' : 'درب التبانة'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowStarLabels((v) => !v)}
                className="min-h-[40px] px-3 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5"
                style={{
                  backgroundColor: showStarLabels ? '#14b8a6' : 'rgba(255,255,255,0.1)',
                  color: showStarLabels ? '#042f2e' : '#e2e8f0',
                }}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>{isFr ? 'Noms' : 'الأسماء'}</span>
              </button>
              <button
                type="button"
                onClick={() => setNightVisionRed((v) => !v)}
                className="min-h-[40px] px-3 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5"
                style={{
                  backgroundColor: nightVisionRed ? '#dc2626' : 'rgba(255,255,255,0.1)',
                  color: '#fff',
                }}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{isFr ? 'Vision Nuit' : 'ليلي أحمر'}</span>
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2.4, Number((z + 0.25).toFixed(2))))}
                className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center cursor-pointer"
                aria-label="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoom((z) => Math.max(0.85, Number((z - 0.25).toFixed(2))));
                  if (zoom <= 1.1) setPanOffset({ x: 0, y: 0 });
                }}
                className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center cursor-pointer"
                aria-label="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Drag-Pannable Celestial Dome SVG Canvas */}
            <div className="lg:col-span-7 flex flex-col items-center gap-3">
              <div
                onPointerDown={(e) => {
                  dragRef.current = {
                    active: true,
                    startX: e.clientX,
                    startY: e.clientY,
                    origX: panOffset.x,
                    origY: panOffset.y,
                  };
                }}
                onPointerMove={(e) => {
                  if (!dragRef.current.active) return;
                  const dx = e.clientX - dragRef.current.startX;
                  const dy = e.clientY - dragRef.current.startY;
                  setPanOffset({
                    x: Math.max(-140, Math.min(140, dragRef.current.origX + dx)),
                    y: Math.max(-140, Math.min(140, dragRef.current.origY + dy)),
                  });
                }}
                onPointerUp={() => {
                  dragRef.current.active = false;
                }}
                onPointerLeave={() => {
                  dragRef.current.active = false;
                }}
                className="w-full max-w-[500px] aspect-square rounded-full overflow-hidden border-2 relative touch-none cursor-grab active:cursor-grabbing"
                style={{
                  borderColor: nightVisionRed ? '#991b1b' : '#38bdf8',
                  background: nightVisionRed
                    ? 'radial-gradient(circle, #2a0707 0%, #0d0202 80%)'
                    : 'radial-gradient(circle, #0f172a 0%, #020617 78%)',
                  boxShadow: '0 0 48px rgba(56,189,248,0.22)',
                }}
              >
                <div
                  className="absolute inset-0 transition-transform duration-150"
                  style={{
                    transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoom})`,
                  }}
                >
                  <canvas
                    ref={skyCanvasRef}
                    className="absolute inset-0 w-full h-full pointer-events-none"
                  />
                  <svg viewBox="0 0 500 500" className="relative z-10 w-full h-full">
                    <defs>
                      <filter id="starGlow" x="-60%" y="-60%" width="220%" height="220%">
                        <feGaussianBlur stdDeviation="2.6" result="blur" />
                        <feMerge>
                          <feMergeNode in="blur" />
                          <feMergeNode in="SourceGraphic" />
                        </feMerge>
                      </filter>
                    </defs>
                    {/* Crisp Horizon Rim */}
                    <circle
                      cx="250"
                      cy="250"
                      r="205"
                      fill="none"
                      stroke={nightVisionRed ? '#991b1b' : '#38bdf8'}
                      strokeOpacity="0.65"
                      strokeWidth="1.8"
                    />
                    {showGrid && (
                      <>
                        <circle cx="250" cy="250" r="136.6" fill="none" stroke={nightVisionRed ? '#450a0a' : '#334155'} strokeDasharray="3 5" strokeWidth="1" />
                        <circle cx="250" cy="250" r="68.3" fill="none" stroke={nightVisionRed ? '#450a0a' : '#334155'} strokeDasharray="3 5" strokeWidth="1" />
                        <line x1="45" y1="250" x2="455" y2="250" stroke={nightVisionRed ? '#450a0a' : '#334155'} strokeWidth="1" />
                        <line x1="250" y1="45" x2="250" y2="455" stroke={nightVisionRed ? '#450a0a' : '#334155'} strokeWidth="1" />
                        {/* Subtle dashed ecliptic path arc */}
                        <ellipse
                          cx="250"
                          cy="250"
                          rx="192"
                          ry="96"
                          transform={`rotate(${(-23.4 + (lstHours - 12) * 3).toFixed(1)} 250 250)`}
                          fill="none"
                          stroke={nightVisionRed ? '#7f1d1d' : '#fbbf24'}
                          strokeOpacity="0.28"
                          strokeDasharray="6 6"
                          strokeWidth="1.2"
                        />
                      </>
                    )}

                    {/* Luminous Constellation Lines & Labels */}
                    {showConstellations &&
                      CONSTELLATION_LINES.map((con) => {
                        const visibleCoords: Array<{ x: number; y: number }> = [];
                        const lines = con.pairs.map(([aId, bId], i) => {
                          const a = byId[aId];
                          const b = byId[bId];
                          if (!a || !b || !a.visible || !b.visible) return null;
                          visibleCoords.push({ x: a.x, y: a.y }, { x: b.x, y: b.y });
                          return (
                            <line
                              key={`${con.id}-${i}`}
                              x1={a.x}
                              y1={a.y}
                              x2={b.x}
                              y2={b.y}
                              stroke={nightVisionRed ? '#b91c1c' : '#7dd3fc'}
                              strokeOpacity="0.72"
                              strokeWidth="1.45"
                              filter="url(#starGlow)"
                            />
                          );
                        });
                        const labelPos = visibleCoords.length
                          ? {
                              x: visibleCoords.reduce((acc, p) => acc + p.x, 0) / visibleCoords.length,
                              y: visibleCoords.reduce((acc, p) => acc + p.y, 0) / visibleCoords.length - 12,
                            }
                          : null;
                        return (
                          <g key={con.id}>
                            {lines}
                            {labelPos && showStarLabels && (
                              <text
                                x={labelPos.x}
                                y={labelPos.y}
                                textAnchor="middle"
                                fontSize="9.5"
                                fontWeight="800"
                                fill={nightVisionRed ? '#fca5a5' : '#38bdf8'}
                                fillOpacity="0.78"
                              >
                                {isFr ? con.nameFr : con.nameAr.split(' (')[0]}
                              </text>
                            )}
                          </g>
                        );
                      })}

                    {allBodies
                      .filter((b) => b.visible)
                      .map((b) => {
                        const isSel = b.id === selectedId;
                        const rad = b.kind === 'sun' ? 9.5 : b.kind === 'moon' ? 8.5 : b.kind === 'planet' ? 6 : Math.max(2.6, 5.2 - b.mag * 0.85);
                        const fillCol = nightVisionRed ? '#ef4444' : b.color;
                        return (
                          <g key={b.id} onClick={() => setSelectedId(b.id)} className="cursor-pointer">
                            {/* Soft halo */}
                            <circle
                              cx={b.x}
                              cy={b.y}
                              r={rad + 4.5}
                              fill={fillCol}
                              opacity={b.kind === 'sun' ? 0.35 : 0.22}
                              filter="url(#starGlow)"
                            />
                            {isSel && (
                              <circle
                                cx={b.x}
                                cy={b.y}
                                r={rad + 8}
                                fill="none"
                                stroke="#fbbf24"
                                strokeWidth="1.8"
                                strokeDasharray="3 2"
                              />
                            )}
                            <circle cx={b.x} cy={b.y} r={rad} fill={fillCol} />
                            {showStarLabels && (
                              <text
                                x={b.x + rad + 5}
                                y={b.y + 3.5}
                                fontSize="10"
                                fontWeight="800"
                                fill={nightVisionRed ? '#fca5a5' : '#f8fafc'}
                                style={{ textShadow: '0 1px 4px rgba(0,0,0,0.9)' }}
                              >
                                {isFr ? b.nameFr.split(' ')[0] : b.nameAr.split(' (')[0]}
                              </text>
                            )}
                          </g>
                        );
                      })}

                    {cardinalLabels.map((c) => (
                      <text
                        key={c.key}
                        x={c.x}
                        y={c.y}
                        textAnchor="middle"
                        fontSize="12"
                        fontWeight="900"
                        fill={nightVisionRed ? '#f87171' : '#7dd3fc'}
                      >
                        {c.label}
                      </text>
                    ))}
                  </svg>
                </div>
              </div>

              <div className="w-full max-w-[500px] rounded-2xl bg-white/5 border border-white/10 p-3 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                  <span>
                    {isFr ? 'Heure simulée :' : 'توقيت الرصد:'}{' '}
                    {viewDate.toLocaleDateString(isFr ? 'fr-FR' : 'ar-DZ', { year: 'numeric', month: 'short', day: 'numeric' })} ·{' '}
                    {viewDate.toLocaleTimeString(isFr ? 'fr-FR' : 'ar-DZ', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomTimestampMs(null);
                      setCustomMomentTitle(null);
                      setHourOffset(0);
                      setPanOffset({ x: 0, y: 0 });
                    }}
                    className="px-2.5 py-1 rounded-lg bg-sky-500/20 text-sky-300 text-[11px] flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>{isFr ? 'Temps réel' : 'الوقت الحقيقي'}</span>
                  </button>
                </div>
                <input
                  type="range"
                  min={-12}
                  max={12}
                  step={0.5}
                  value={hourOffset}
                  onChange={(e) => setHourOffset(Number(e.target.value))}
                  className="w-full accent-sky-400 cursor-pointer"
                />
              </div>
            </div>

            {/* Right Inspector Panel */}
            <div className="lg:col-span-5 space-y-4">
              {selectedObj && (
                <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-8 h-8 rounded-full flex items-center justify-center border border-white/25"
                        style={{ backgroundColor: selectedObj.color, color: '#0f172a' }}
                      >
                        {selectedObj.kind === 'sun' ? <Sun className="w-4 h-4" /> : selectedObj.kind === 'moon' ? <Moon className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                      </span>
                      <div>
                        <h3 className="text-base font-extrabold">{isFr ? selectedObj.nameFr : selectedObj.nameAr}</h3>
                        <span className="text-[11px] opacity-75">
                          {isFr ? `Magnitude : ${selectedObj.mag}` : `القدر الظاهري: ${formatDigits(selectedObj.mag)}`}
                        </span>
                      </div>
                    </div>
                    <span
                      className="px-2.5 py-1 rounded-lg text-[11px] font-bold"
                      style={{
                        backgroundColor: selectedObj.visible ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)',
                        color: selectedObj.visible ? '#6ee7b7' : '#fca5a5',
                      }}
                    >
                      {selectedObj.visible ? (isFr ? 'Visible' : 'مرئي فوق الأفق') : isFr ? 'Sous l’horizon' : 'تحت الأفق'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs tabular-nums">
                    <div className="rounded-xl bg-white/5 p-2.5">
                      <div className="opacity-65 text-[10px]">{isFr ? 'Altitude' : 'الارتفاع عن الأفق'}</div>
                      <div className="font-extrabold text-sky-300">{formatDigits(selectedObj.altDeg.toFixed(1))}°</div>
                    </div>
                    <div className="rounded-xl bg-white/5 p-2.5">
                      <div className="opacity-65 text-[10px]">{isFr ? 'Azimut' : 'السمت'}</div>
                      <div className="font-extrabold text-amber-300">{formatDigits(selectedObj.azDeg.toFixed(1))}°</div>
                    </div>
                    <div className="rounded-xl bg-white/5 p-2.5">
                      <div className="opacity-65 text-[10px]">{isFr ? 'Ascension droite' : 'المطلع المستقيم'}</div>
                      <div className="font-bold">{formatDigits(selectedObj.raHours.toFixed(2))}h</div>
                    </div>
                    <div className="rounded-xl bg-white/5 p-2.5">
                      <div className="opacity-65 text-[10px]">{isFr ? 'Déclinaison' : 'الميل الاستوائي'}</div>
                      <div className="font-bold">{formatDigits(selectedObj.decDeg.toFixed(1))}°</div>
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed opacity-90">
                    {isFr ? selectedObj.arabicLoreFr : selectedObj.arabicLoreAr}
                  </p>
                </div>
              )}

              <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-2.5">
                <h4 className="text-xs font-extrabold text-sky-300 flex items-center gap-1.5">
                  <Compass className="w-4 h-4" />
                  <span>
                    {isFr
                      ? `Astres visibles (${visiblePlanets.length} corps solaires + étoiles)`
                      : `الأجرام السماوية المرصودة (${formatDigits(allBodies.filter((b) => b.visible).length)})`}
                  </span>
                </h4>
                <div className="grid grid-cols-2 gap-1.5 max-h-56 overflow-y-auto">
                  {allBodies
                    .filter((b) => b.visible)
                    .map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setSelectedId(b.id)}
                        className="px-2.5 py-2 rounded-xl text-start text-xs font-bold flex items-center justify-between gap-1 cursor-pointer transition"
                        style={{
                          backgroundColor: selectedId === b.id ? '#0ea5e9' : 'rgba(255,255,255,0.06)',
                          color: selectedId === b.id ? '#04121f' : '#e2e8f0',
                        }}
                      >
                        <span className="truncate">{isFr ? b.nameFr : b.nameAr}</span>
                        <span className="text-[10px] opacity-80 tabular-nums shrink-0">{formatDigits(Math.round(b.altDeg))}°</span>
                      </button>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 3. 3D SOLAR SYSTEM EXPLORER ("وضع الاستكشاف 3D") ==================== */}
      {mode === 'explore3d' && (
        <div className="p-4 sm:p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMode('hub')}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{isFr ? 'Accueil Star Chart' : 'كارت السماء'}</span>
              </button>
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                  <Orbit className="w-4 h-4" />
                  <span>{isFr ? 'Mode Exploration 3D' : 'وضع الاستكشاف 3D · المجموعة الشمسية'}</span>
                </div>
                <h2 className="text-lg sm:text-xl font-extrabold">
                  {isFr ? 'Système Solaire & Planètes 3D' : 'استكشاف الشمس والكواكب بالأبعاد الثلاثية'}
                </h2>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            {/* Orbital Diagram */}
            <div className="lg:col-span-7 relative h-[380px] sm:h-[440px] rounded-3xl border border-sky-400/25 overflow-hidden bg-[radial-gradient(circle_at_center,#10203b_0%,#030712_78%)] flex items-center justify-center">
              {SOLAR_WORLDS_3D.map((world, idx) => {
                const isSelected = world.id === selectedWorldId;
                const angleRad = (idx * 1.15) - 0.6;
                const leftOffset = world.orbitRadiusPx * Math.cos(angleRad);
                const topOffset = world.orbitRadiusPx * 0.62 * Math.sin(angleRad);
                return (
                  <React.Fragment key={world.id}>
                    {world.orbitRadiusPx > 0 && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute rounded-full border border-sky-300/20"
                        style={{
                          width: world.orbitRadiusPx * 2,
                          height: world.orbitRadiusPx * 1.24,
                        }}
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedWorldId(world.id)}
                      title={isFr ? world.nameFr : world.nameAr}
                      className="absolute rounded-full cursor-pointer transition-transform duration-300 hover:scale-115 flex items-center justify-center"
                      style={{
                        width: world.sizePx,
                        height: world.sizePx,
                        transform: `translate(${leftOffset}px, ${topOffset}px)`,
                        background: world.sphereGradient,
                        boxShadow: isSelected
                          ? `0 0 0 3px #fbbf24, 0 0 26px ${world.glowColor}`
                          : `0 0 18px ${world.glowColor}`,
                      }}
                    >
                      {world.ringColor && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute w-[165%] h-[36%] rounded-full border-2 -rotate-12"
                          style={{ borderColor: world.ringColor }}
                        />
                      )}
                      <span className="absolute -bottom-5 text-[10px] font-extrabold text-white whitespace-nowrap drop-shadow">
                        {isFr ? world.nameFr.replace('Le ', '').replace('La ', '') : world.nameAr}
                      </span>
                    </button>
                  </React.Fragment>
                );
              })}
            </div>

            {/* Selected 3D Planet Deep Card */}
            <div className="lg:col-span-5 rounded-3xl bg-white/5 border border-white/15 p-5 space-y-4">
              <div className="flex items-center gap-4">
                <div
                  className="w-20 h-20 rounded-full shrink-0 relative flex items-center justify-center"
                  style={{
                    background: selectedWorld.sphereGradient,
                    boxShadow: `0 0 32px ${selectedWorld.glowColor}, inset -10px -8px 18px rgba(0,0,0,0.45)`,
                  }}
                >
                  {selectedWorld.ringColor && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute w-[155%] h-[34%] rounded-full border-2 -rotate-12"
                      style={{ borderColor: selectedWorld.ringColor }}
                    />
                  )}
                </div>
                <div>
                  <h3 className="text-xl font-black text-white">
                    {isFr ? selectedWorld.nameFr : selectedWorld.nameAr}
                  </h3>
                  <p className="text-xs font-bold text-sky-300">
                    {isFr ? selectedWorld.subtitleFr : selectedWorld.subtitleAr}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl bg-black/30 p-3">
                  <div className="text-[10px] text-slate-400">{isFr ? 'Distance du Soleil' : 'البعد عن الشمس'}</div>
                  <div className="font-extrabold text-sky-300 tabular-nums">{selectedWorld.distanceAu}</div>
                </div>
                <div className="rounded-xl bg-black/30 p-3">
                  <div className="text-[10px] text-slate-400">{isFr ? 'Diamètre' : 'القطر'}</div>
                  <div className="font-extrabold text-amber-300 tabular-nums">{selectedWorld.diameterKm}</div>
                </div>
                <div className="rounded-xl bg-black/30 p-3">
                  <div className="text-[10px] text-slate-400">{isFr ? 'Durée du jour' : 'طول اليوم'}</div>
                  <div className="font-bold">{isFr ? selectedWorld.dayLengthFr : selectedWorld.dayLengthAr}</div>
                </div>
                <div className="rounded-xl bg-black/30 p-3">
                  <div className="text-[10px] text-slate-400">{isFr ? 'Révolution' : 'مدة الدورة السنوية'}</div>
                  <div className="font-bold">{isFr ? selectedWorld.yearLengthFr : selectedWorld.yearLengthAr}</div>
                </div>
                <div className="rounded-xl bg-black/30 p-3">
                  <div className="text-[10px] text-slate-400">{isFr ? 'Température moy.' : 'متوسط الحرارة'}</div>
                  <div className="font-bold tabular-nums">{selectedWorld.tempC}</div>
                </div>
                <div className="rounded-xl bg-black/30 p-3">
                  <div className="text-[10px] text-slate-400">{isFr ? 'Lunes connues' : 'الأقمار التابعة'}</div>
                  <div className="font-bold tabular-nums">{formatDigits(selectedWorld.moons)}</div>
                </div>
              </div>

              <div className="rounded-xl bg-sky-500/10 border border-sky-400/30 p-3 text-xs leading-relaxed text-sky-100">
                <Globe2 className="w-4 h-4 inline-block me-1.5 text-sky-300" />
                {isFr ? selectedWorld.heritageFr : selectedWorld.heritageAr}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {SOLAR_WORLDS_3D.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => setSelectedWorldId(w.id)}
                    className="min-h-[36px] px-3 py-1 rounded-xl text-xs font-extrabold cursor-pointer transition"
                    style={{
                      backgroundColor: w.id === selectedWorldId ? '#fbbf24' : 'rgba(255,255,255,0.08)',
                      color: w.id === selectedWorldId ? '#0f172a' : '#e2e8f0',
                    }}
                  >
                    {isFr ? w.nameFr.replace('Le ', '').replace('La ', '') : w.nameAr}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 4. MOMENTS IN TIME ("لحظات في الزمن") ==================== */}
      {mode === 'moments' && (
        <div className="p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMode('hub')}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{isFr ? 'Accueil Star Chart' : 'كارت السماء'}</span>
              </button>
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                  <CalendarClock className="w-4 h-4" />
                  <span>{isFr ? 'Moments dans le Temps' : 'لحظات في الزمن · أحداث فلكية خالدة'}</span>
                </div>
                <h2 className="text-lg sm:text-xl font-extrabold">
                  {isFr ? 'Voyagez dans les cieux historiques et futurs' : 'سافر إلى سماء الأحداث التاريخية والكونية الكبرى'}
                </h2>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {CELESTIAL_MOMENTS.map((m) => (
              <div
                key={m.id}
                className="rounded-2xl bg-white/5 border border-white/15 p-5 flex flex-col justify-between gap-4 hover:border-sky-400/50 transition"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="px-2.5 py-1 rounded-lg text-[11px] font-black text-slate-950"
                      style={{ backgroundColor: m.badgeColor }}
                    >
                      {m.yearLabel}
                    </span>
                    <span className="text-[11px] font-bold text-slate-300">
                      {isFr ? m.subtitleFr : m.subtitleAr}
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold text-white">
                    {isFr ? m.titleFr : m.titleAr}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {isFr ? m.storyFr : m.storyAr}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => openMomentInSky(m)}
                  className="min-h-[44px] w-full px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-2 cursor-pointer transition"
                >
                  <Telescope className="w-4 h-4" />
                  <span>{isFr ? 'Voir le ciel à ce moment exact' : 'عرض سماء هذا الحدث التاريخي الآن'}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
