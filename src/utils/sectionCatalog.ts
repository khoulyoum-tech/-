export type SectionResourceType =
  | 'link'
  | 'book'
  | 'lesson'
  | 'story'
  | 'media'
  | 'tool_item'
  | 'announcement';

export interface AppSectionMeta {
  id: string;
  labelAr: string;
  labelFr: string;
  labelEn: string;
  group: 'core' | 'library' | 'corners' | 'media' | 'education' | 'tools';
  suggestedTypes: SectionResourceType[];
}

export const RESOURCE_TYPE_LABELS: Record<
  SectionResourceType,
  { ar: string; fr: string; en: string; badgeColor: string }
> = {
  link: { ar: 'رابط مباشر', fr: 'Lien direct', en: 'Direct Link', badgeColor: '#0284c7' },
  book: { ar: 'كتاب كامل', fr: 'Livre complet', en: 'Full Book', badgeColor: '#059669' },
  lesson: { ar: 'درس / ملخص', fr: 'Leçon / Résumé', en: 'Lesson / Summary', badgeColor: '#7c3aed' },
  story: { ar: 'قصة دينية', fr: 'Histoire complète', en: 'Religious Story', badgeColor: '#d97706' },
  media: { ar: 'فيديو / صوتية / بث', fr: 'Vidéo / Audio / Live', en: 'Video / Audio / Stream', badgeColor: '#dc2626' },
  tool_item: { ar: 'خدمة / أداة', fr: 'Outil / Service', en: 'Tool / Service', badgeColor: '#0f766e' },
  announcement: { ar: 'توجيه / إعلان', fr: 'Annonce / Note', en: 'Notice / Guide', badgeColor: '#b45309' },
};

export const APP_SECTIONS_REGISTRY: AppSectionMeta[] = [
  // Core
  {
    id: 'home',
    labelAr: 'الشاشة الرئيسية والمختارات',
    labelFr: 'Accueil & Sélection',
    labelEn: 'Home & Highlights',
    group: 'core',
    suggestedTypes: ['announcement', 'link', 'story', 'book'],
  },
  {
    id: 'adhkar',
    labelAr: 'الأذكار اليومية والورد',
    labelFr: 'Adhkar quotidiens',
    labelEn: 'Daily Adhkar',
    group: 'core',
    suggestedTypes: ['link', 'book', 'media', 'announcement'],
  },
  {
    id: 'duas',
    labelAr: 'الأدعية الجامعة والرقية',
    labelFr: 'Invocations & Ruqyah',
    labelEn: 'Duas & Ruqyah',
    group: 'core',
    suggestedTypes: ['link', 'book', 'media', 'announcement'],
  },
  {
    id: 'quran',
    labelAr: 'القرآن الكريم والتفسير',
    labelFr: 'Saint Coran & Tafsir',
    labelEn: 'Holy Quran & Tafsir',
    group: 'core',
    suggestedTypes: ['book', 'link', 'media', 'lesson'],
  },
  {
    id: 'quran_reciters',
    labelAr: 'ركن القراء والتلاوات',
    labelFr: 'Récitateurs du Coran',
    labelEn: 'Quran Reciters',
    group: 'core',
    suggestedTypes: ['media', 'link', 'announcement'],
  },
  {
    id: 'prayers',
    labelAr: 'الصلاة والعبادات',
    labelFr: 'Prières & Adoration',
    labelEn: 'Prayers & Worship',
    group: 'core',
    suggestedTypes: ['lesson', 'book', 'link', 'media'],
  },
  {
    id: 'adhan',
    labelAr: 'المؤذن ومواقيت الصلاة',
    labelFr: 'Adhan & Horaires',
    labelEn: 'Adhan & Prayer Times',
    group: 'core',
    suggestedTypes: ['media', 'link', 'announcement'],
  },
  {
    id: 'tasbeeh',
    labelAr: 'المسبحة والأوراد',
    labelFr: 'Tasbeeh & Awrad',
    labelEn: 'Tasbeeh & Awrad',
    group: 'core',
    suggestedTypes: ['announcement', 'link', 'book'],
  },
  // Library
  {
    id: 'library_books',
    labelAr: 'المكتبة الإسلامية (الكتب)',
    labelFr: 'Bibliothèque (Livres)',
    labelEn: 'Islamic Books Library',
    group: 'library',
    suggestedTypes: ['book', 'link', 'announcement'],
  },
  {
    id: 'stories',
    labelAr: 'القصص الدينية الكاملة',
    labelFr: 'Histoires religieuses',
    labelEn: 'Religious Stories',
    group: 'library',
    suggestedTypes: ['story', 'book', 'link', 'media'],
  },
  {
    id: 'siyar',
    labelAr: 'السيرة النبوية والشمائل',
    labelFr: 'Sîra du Prophète ﷺ',
    labelEn: 'Prophetic Biography',
    group: 'library',
    suggestedTypes: ['book', 'story', 'lesson', 'link'],
  },
  {
    id: 'sahabah',
    labelAr: 'سير الصحابة والعلماء',
    labelFr: 'Compagnons & Savants',
    labelEn: 'Sahabah & Scholars',
    group: 'library',
    suggestedTypes: ['story', 'book', 'link'],
  },
  {
    id: 'fatwas',
    labelAr: 'الفتاوى والمسائل الفقهية',
    labelFr: 'Fatwas & Fiqh',
    labelEn: 'Fatwas & Rulings',
    group: 'library',
    suggestedTypes: ['lesson', 'book', 'link', 'announcement'],
  },
  {
    id: 'booklets',
    labelAr: 'الكتيبات والمطويات',
    labelFr: 'Livrets & Brochures',
    labelEn: 'Booklets & Pamphlets',
    group: 'library',
    suggestedTypes: ['book', 'link', 'lesson'],
  },
  {
    id: 'daily_info',
    labelAr: 'معلومة وحكمة يومية',
    labelFr: 'Sagesse du jour',
    labelEn: 'Daily Wisdom & Info',
    group: 'library',
    suggestedTypes: ['announcement', 'story', 'link'],
  },
  // Corners
  {
    id: 'brothers',
    labelAr: 'ركن الإخوة والشباب',
    labelFr: 'Espace Frères',
    labelEn: 'Brothers Corner',
    group: 'corners',
    suggestedTypes: ['lesson', 'book', 'link', 'announcement'],
  },
  {
    id: 'sisters',
    labelAr: 'ركن الأخوات والأسرة',
    labelFr: 'Espace Sœurs & Famille',
    labelEn: 'Sisters & Family Corner',
    group: 'corners',
    suggestedTypes: ['lesson', 'book', 'story', 'link'],
  },
  {
    id: 'kids',
    labelAr: 'ركن الأطفال والناشئة',
    labelFr: 'Espace Enfants',
    labelEn: 'Kids Corner',
    group: 'corners',
    suggestedTypes: ['story', 'media', 'lesson', 'link'],
  },
  {
    id: 'tahara',
    labelAr: 'فقه الطهارة والوضوء',
    labelFr: 'Purification (Tahara)',
    labelEn: 'Purification Guide',
    group: 'corners',
    suggestedTypes: ['lesson', 'book', 'link'],
  },
  // Education
  {
    id: 'algeria_education',
    labelAr: 'بوابة التعليم الجزائري (جميع الأطوار)',
    labelFr: 'Éducation Algérie',
    labelEn: 'Algerian Education Portal',
    group: 'education',
    suggestedTypes: ['lesson', 'book', 'link', 'media', 'announcement'],
  },
  {
    id: 'language_academy',
    labelAr: 'أكاديمية اللغات',
    labelFr: 'Académie des Langues',
    labelEn: 'Language Academy',
    group: 'education',
    suggestedTypes: ['lesson', 'book', 'link', 'media'],
  },
  // Media & Culture
  {
    id: 'religious_series',
    labelAr: 'المسلسلات الدينية والتاريخية والشامية',
    labelFr: 'Séries religieuses & historiques',
    labelEn: 'Religious & Historical Series',
    group: 'media',
    suggestedTypes: ['media', 'link', 'announcement'],
  },
  {
    id: 'documentaries',
    labelAr: 'الأفلام الوثائقية والمنوعات',
    labelFr: 'Documentaires',
    labelEn: 'Documentary Films',
    group: 'media',
    suggestedTypes: ['media', 'link', 'announcement'],
  },
  {
    id: 'podcast_studio',
    labelAr: 'البودكاست والقصص الصوتية',
    labelFr: 'Podcasts & Audio',
    labelEn: 'Podcasts & Audio Stories',
    group: 'media',
    suggestedTypes: ['media', 'link', 'story'],
  },
  {
    id: 'anasheed',
    labelAr: 'الأناشيد الإسلامية',
    labelFr: 'Anasheed islamiques',
    labelEn: 'Islamic Anasheed',
    group: 'media',
    suggestedTypes: ['media', 'link'],
  },
  {
    id: 'tv_live',
    labelAr: 'القنوات التلفزية العالمية والجزائرية',
    labelFr: 'Chaînes TV en direct',
    labelEn: 'Live TV Channels',
    group: 'media',
    suggestedTypes: ['media', 'link', 'announcement'],
  },
  {
    id: 'radio_live',
    labelAr: 'الإذاعات العالمية والقرآنية',
    labelFr: 'Radios en direct',
    labelEn: 'Live Radio Stations',
    group: 'media',
    suggestedTypes: ['media', 'link'],
  },
  {
    id: 'news',
    labelAr: 'الأخبار والجرائد والمستجدات',
    labelFr: 'Actualités & Presse',
    labelEn: 'News & Press',
    group: 'media',
    suggestedTypes: ['link', 'announcement', 'media'],
  },
  {
    id: 'arabic_poetry',
    labelAr: 'الموسوعة الشعرية والأدباء العرب',
    labelFr: 'Poésie & Littérature arabe',
    labelEn: 'Arabic Poetry & Literature',
    group: 'media',
    suggestedTypes: ['book', 'story', 'link'],
  },
  {
    id: 'thinkers',
    labelAr: 'أقوال العلماء والمفكرين',
    labelFr: 'Savants & Penseurs',
    labelEn: 'Scholars & Thinkers',
    group: 'media',
    suggestedTypes: ['book', 'lesson', 'link'],
  },
  // Tools & Community
  {
    id: 'live_room',
    labelAr: 'الغرف الصوتية والمقاعد',
    labelFr: 'Salles audio en direct',
    labelEn: 'Live Audio Rooms',
    group: 'tools',
    suggestedTypes: ['announcement', 'link', 'media'],
  },
  {
    id: 'audio_studio',
    labelAr: 'استوديو التسجيل الصوتي',
    labelFr: 'Studio d’enregistrement',
    labelEn: 'Audio Recording Studio',
    group: 'tools',
    suggestedTypes: ['tool_item', 'link', 'media'],
  },
  {
    id: 'dream_interpretation',
    labelAr: 'تفسير الأحلام والرؤى',
    labelFr: 'Interprétation des rêves',
    labelEn: 'Dream Interpretation',
    group: 'tools',
    suggestedTypes: ['book', 'lesson', 'link'],
  },
  {
    id: 'prophetic_medicine',
    labelAr: 'الطب النبوي والعافية',
    labelFr: 'Médecine prophétique',
    labelEn: 'Prophetic Medicine',
    group: 'tools',
    suggestedTypes: ['book', 'lesson', 'link'],
  },
  {
    id: 'herbal',
    labelAr: 'طب الأعشاب والطب البديل',
    labelFr: 'Phytothérapie',
    labelEn: 'Herbal Remedies',
    group: 'tools',
    suggestedTypes: ['book', 'lesson', 'link'],
  },
  {
    id: 'hajj_umrah',
    labelAr: 'دليل الحج والعمرة',
    labelFr: 'Guide Hajj & Omra',
    labelEn: 'Hajj & Umrah Guide',
    group: 'tools',
    suggestedTypes: ['lesson', 'book', 'link', 'media'],
  },
  {
    id: 'fiqh_encyclopedia',
    labelAr: 'موسوعة الفقه الميسر',
    labelFr: 'Encyclopédie du Fiqh',
    labelEn: 'Fiqh Encyclopedia',
    group: 'tools',
    suggestedTypes: ['book', 'lesson', 'link'],
  },
  {
    id: 'khatma_planner',
    labelAr: 'مخطط الختمة الأسبوعي',
    labelFr: 'Planificateur Khatma',
    labelEn: 'Khatma Planner',
    group: 'tools',
    suggestedTypes: ['lesson', 'announcement', 'link'],
  },
  {
    id: 'first_aid_guide',
    labelAr: 'دليل الإسعافات الأولية والطوارئ',
    labelFr: 'Premiers secours',
    labelEn: 'First Aid Guide',
    group: 'tools',
    suggestedTypes: ['lesson', 'link', 'media'],
  },
  {
    id: 'games',
    labelAr: 'الألعاب الفكرية والتربوية',
    labelFr: 'Jeux éducatifs',
    labelEn: 'Educational Games',
    group: 'tools',
    suggestedTypes: ['tool_item', 'link', 'announcement'],
  },
  {
    id: 'competitions',
    labelAr: 'المسابقات الدينية والثقافية',
    labelFr: 'Concours islamiques',
    labelEn: 'Islamic Competitions',
    group: 'tools',
    suggestedTypes: ['announcement', 'lesson', 'link'],
  },
  {
    id: 'jobs',
    labelAr: 'بوابة التوظيف والفرص',
    labelFr: 'Portail Emploi',
    labelEn: 'Jobs Portal',
    group: 'tools',
    suggestedTypes: ['link', 'announcement', 'tool_item'],
  },
  {
    id: 'public_services',
    labelAr: 'تطبيقات خدمة الناس والمجتمع',
    labelFr: 'Services publics & Société',
    labelEn: 'Public Services Hub',
    group: 'tools',
    suggestedTypes: ['tool_item', 'link', 'announcement'],
  },
  {
    id: 'file_converters',
    labelAr: 'محول الوثائق والصور والصوتيات',
    labelFr: 'Convertisseur universel',
    labelEn: 'Universal File Converters',
    group: 'tools',
    suggestedTypes: ['tool_item', 'link', 'announcement'],
  },
  {
    id: 'office_suite',
    labelAr: 'مكتب وورد وإكسل والمحرر',
    labelFr: 'Suite Bureautique',
    labelEn: 'Word & Excel Office',
    group: 'tools',
    suggestedTypes: ['tool_item', 'link', 'lesson'],
  },
  {
    id: 'weather_radar',
    labelAr: 'رادار الطقس وخريطة السماء',
    labelFr: 'Météo & Carte du Ciel',
    labelEn: 'Weather & Sky Map',
    group: 'tools',
    suggestedTypes: ['link', 'tool_item', 'announcement'],
  },
  {
    id: 'ramadan',
    labelAr: 'ركن الشهر الفضيل رمضان والتهجد والتراويح',
    labelFr: 'Espace Ramadan & Tarawih',
    labelEn: 'Ramadan Corner & Sermons',
    group: 'core',
    suggestedTypes: ['lesson', 'book', 'link', 'announcement'],
  },
  {
    id: 'algeria_salary',
    labelAr: 'حاسبة الأجور الجزائرية لكل الأسلاك',
    labelFr: 'Calculateur Salaire Algérie',
    labelEn: 'Algerian Civil Service Salary',
    group: 'tools',
    suggestedTypes: ['tool_item', 'link', 'announcement'],
  },
];

export function getSectionMeta(sectionId: string): AppSectionMeta | undefined {
  return APP_SECTIONS_REGISTRY.find((s) => s.id === sectionId);
}

/**
 * Resolves the canonical sectionId currently active inside the app shell.
 */
export function resolveActiveAppSectionId(params: {
  activeTab: string;
  adhkarSubTab: string;
  librarySubTab: string;
  cornerSubTab: string;
  prayersSubTab: string;
  tasbeehSubTab: string;
  activeToolId: string;
}): string {
  const { activeTab, adhkarSubTab, librarySubTab, cornerSubTab, prayersSubTab, activeToolId } = params;

  if (activeTab === 'adhkar') {
    if (adhkarSubTab === 'duas' || adhkarSubTab === 'ruqyah') return 'duas';
    if (adhkarSubTab === 'quran' || adhkarSubTab === 'reciters') return 'quran';
    return 'adhkar';
  }
  if (activeTab === 'quran') {
    return 'quran';
  }
  if (activeTab === 'prayers') {
    if (prayersSubTab === 'adhan') return 'adhan';
    return 'prayers';
  }
  if (activeTab === 'tasbeeh') {
    return 'tasbeeh';
  }
  if (activeTab === 'library') {
    if (librarySubTab === 'books') return 'library_books';
    if (librarySubTab === 'stories') return 'stories';
    if (librarySubTab === 'siyar') return 'siyar';
    if (librarySubTab === 'sahabah') return 'sahabah';
    if (librarySubTab === 'fatwas') return 'fatwas';
    if (librarySubTab === 'booklets') return 'booklets';
    if (librarySubTab === 'daily_info') return 'daily_info';
    return 'library_books';
  }
  if (activeTab === 'corner') {
    if (cornerSubTab === 'sisters') return 'sisters';
    if (cornerSubTab === 'kids') return 'kids';
    if (cornerSubTab === 'tahara') return 'tahara';
    return 'brothers';
  }
  if (activeTab === 'tool') {
    if (activeToolId === 'sky_map' || activeToolId === 'weather_radar') return 'weather_radar';
    if (activeToolId === 'developer_space' || activeToolId === 'editor_corner') return activeToolId;
    return activeToolId || 'home';
  }
  return 'home';
}
