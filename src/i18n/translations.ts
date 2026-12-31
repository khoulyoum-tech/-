import { Language } from '../types';
import { formatDigits } from '../data/adhkar';

export const UI_TEXT: Record<Language, {
  brand: string;
  nav: {
    home: string;
    adhkar: string;
    quran: string;
    prayers: string;
    library: string;
    tasbeeh: string;
  };
  subNav: {
    home: string;
    adhkarDaily: string;
    duas: string;
    reminders: string;
    agenda: string;
    goodwill: string;
    charity: string;
    zakat: string;
    mirath: string;
    prayerTimes: string;
    adhanScreen: string;
    worshipWird: string;
    tasbeehCounter: string;
    dhikrRace: string;
  };
  actions: {
    themes: string;
    language: string;
    morningAdhkar: string;
    eveningAdhkar: string;
    quickReminder: string;
    remindersSettings: string;
    reset: string;
    copy: string;
    copied: string;
    favoriteAdd: string;
    favoriteRemove: string;
    close: string;
    countBtn: string;
    completedBtn: string;
    showAll: string;
    retry: string;
    viewAll: string;
    switchToMorning: string;
    switchToEvening: string;
  };
  hero: {
    dedicationBadge: string;
    verse: string;
    subtitle: string;
    tebessaLocation: string;
    todayWird: string;
    currentTheme: string;
    completedOf: string;
    morningHint: string;
    eveningHint: string;
    generalHint: string;
    customizeAppearance: string;
  };
  weeklyChart: {
    title: string;
    subtitle: string;
    morningLabel: string;
    eveningLabel: string;
    morningAvg: string;
    eveningAvg: string;
    activeDays: string;
    todayTag: string;
    emptyHint: string;
    completedTooltip: string;
  };
  streak: {
    title: string;
    daySingular: string;
    daysPlural: string;
    bestLabel: string;
    todayProgressLabel: string;
    dailyGoalLabel: string;
    todayBarLabel: string;
    todayShort: string;
    statusCompleted: string;
    statusKeepGoing: string;
    statusStartToday: string;
  };
  dailySpotlight: {
    onThisDay: string;
    figureOfDay: string;
    benefitOfDay: string;
    legacyLabel: string;
    nextDayPreview: string;
    todayLabel: string;
    exploreLibrary: string;
  };
  adhkar: {
    searchPlaceholder: string;
    emptySearchTitle: string;
    emptySearchBody: string;
    emptyFavTitle: string;
    emptyFavBody: string;
    repeatLabel: string;
    remainingOf: string;
    doneLabel: string;
    completedMessage: string;
    playRecitation: string;
    stopRecitation: string;
    loadingRecitation: string;
    recitationError: string;
    journalBtn: string;
    voiceLabel: string;
    voiceAlDurahim: string;
    voiceAlafasy: string;
    voiceHusary: string;
    voiceMinshawi: string;
  };
  journal: {
    modalTitle: string;
    subtitle: string;
    dateLabel: string;
    noteLabel: string;
    notePlaceholder: string;
    saveBtn: string;
    updateBtn: string;
    savedFeedback: string;
    historyTitle: string;
    emptyHistory: string;
    editBtn: string;
    deleteBtn: string;
  };
  duas: {
    heading: string;
    subheading: string;
    filterAll: string;
    filterQuranic: string;
    filterProphetic: string;
    filterFavorites: string;
    searchPlaceholder: string;
    quranicTag: string;
    propheticTag: string;
    emptyTitle: string;
    emptyBody: string;
  };
  quran: {
    heading: string;
    subheading: string;
    surahSearchPlaceholder: string;
    riwayahLabel: string;
    riwayahHafs: string;
    riwayahWarsh: string;
    tafsirLabel: string;
    mushafMode: string;
    studyMode: string;
    meccan: string;
    medinan: string;
    ayahsCount: string;
    bismillah: string;
    loadingSurah: string;
    errorLoading: string;
    offlineNotice: string;
    warshFallbackNotice: string;
    selectedAyahTafsir: string;
    tapAyahHint: string;
    markReadInWird: string;
    markedInWird: string;
    prevSurah: string;
    nextSurah: string;
    prevAyah: string;
    nextAyah: string;
    juzLabel: string;
    pageLabel: string;
    tafsirSectionTitle: string;
    frenchTranslationLabel: string;
    englishTranslationLabel: string;
    translationToggleLabel: string;
    transOff: string;
    transFrEn: string;
  };
  prayers: {
    heading: string;
    subheading: string;
    locationLabel: string;
    detectGpsBtn: string;
    detectingGps: string;
    gpsDetectedLabel: string;
    gpsError: string;
    selectCity: string;
    travelerModeTitle: string;
    travelerModeSubtitle: string;
    travelerActive: string;
    residentMode: string;
    nextPrayerLabel: string;
    remainingTime: string;
    qiblaLabel: string;
    qiblaDegrees: string;
    rakatResident: string;
    rakatShortened: string;
    combineHintDhuhrAsr: string;
    combineHintMaghribIsha: string;
    alertEnabled: string;
    alertMuted: string;
    loadingTimes: string;
    errorTimes: string;
    methodAlgeria: string;
    prayerNames: {
      Fajr: string;
      Sunrise: string;
      Dhuhr: string;
      Asr: string;
      Maghrib: string;
      Isha: string;
    };
  };
  library: {
    heading: string;
    subheading: string;
    tabSiyar: string;
    tabSahabah: string;
    tabHistory: string;
    tabBenefits: string;
    searchPlaceholder: string;
    keyWorksLabel: string;
    legacyLabel: string;
    evidenceLabel: string;
    actionTipLabel: string;
    emptyResults: string;
  };
  worship: {
    quranTitle: string;
    quranSubtitle: string;
    pagesToday: string;
    dailyGoalPages: string;
    juzProgress: string;
    addPage: string;
    addFivePages: string;
    resetPages: string;
    fridayKahf: string;
    nawafilTitle: string;
    nawafilSubtitle: string;
    rawatibSection: string;
    nawafilSection: string;
    rawatibCompleted: string;
    hadithEvidence: string;
    markDone: string;
    doneToday: string;
  };
  tasbeeh: {
    electronicMode: string;
    traditionalMode: string;
    electronicTitle: string;
    traditionalTitle: string;
    electronicThemeLabel: string;
    beadThemeLabel: string;
    totalLifetime: string;
    cyclesCompleted: string;
    targetLabel: string;
    openTarget: string;
    presetsTitle: string;
    customBtn: string;
    customInputLabel: string;
    customInputPlaceholder: string;
    customVirtue: string;
    tapToSlide: string;
    beadLabel: string;
    autoSaveNote: string;
  };
  race: {
    heading: string;
    subheading: string;
    verseBanner: string;
    signInPromptTitle: string;
    signInPromptBody: string;
    signInGoogleBtn: string;
    signOutBtn: string;
    yourProfileTitle: string;
    displayNameLabel: string;
    cityLabel: string;
    phraseLabel: string;
    publicVisibilityLabel: string;
    saveProfileBtn: string;
    savingBtn: string;
    syncTasbeehBtn: string;
    quickAdd33: string;
    quickAdd100: string;
    yourRankLabel: string;
    totalScoreLabel: string;
    todayScoreLabel: string;
    participantsTitle: string;
    participantsCount: string;
    emptyLeaderboard: string;
    dhikrUnit: string;
    youBadge: string;
    syncSuccess: string;
  };
  reminders: {
    periodicTitle: string;
    periodicSubtitle: string;
    enabledBtn: string;
    enableBtn: string;
    frequencyLabel: string;
    everyMinutes: string;
    everyHour: string;
    everyTwoHours: string;
    morningAlert: string;
    eveningAlert: string;
    duhaAlert: string;
    duhaAutoLabel: string;
    duhaManualLabel: string;
    duhaEffectiveLabel: string;
    duhaToastBody: string;
    duhaToastSource: string;
    quranWirdAlert: string;
    quranWirdGoalBadge: string;
    quranWirdGoalCompleted: string;
    quranWirdGoalSelectorLabel: string;
    quranWirdPagesUnit: string;
    quranWirdToastSource: string;
    quranWirdToastBody: string;
    quranWirdToastDoneBody: string;
    quranWirdTestBtn: string;
    sunriseBirdsAlert: string;
    sunriseBirdsSubtitle: string;
    sunriseBirdsTestBtn: string;
    sunriseBirdsToastSource: string;
    sunriseBirdsToastBody: string;
    fridayAlert: string;
    fridaySubtitle: string;
    fridayTestBtn: string;
    fridayToastSource: string;
    fridayToastBody: string;
    fridayHourAlert: string;
    fridayHourSubtitle: string;
    fridayHourTestBtn: string;
    fridayHourToastSource: string;
    fridayHourToastBody: string;
    rainReminderAlert: string;
    rainReminderSubtitle: string;
    rainReminderTestBtn: string;
    rainToastSource: string;
    rainToastBody: string;
    soundProfileLabel: string;
    soundProfileBirds: string;
    soundProfileChime: string;
    soundProfileBell: string;
    timeLabel: string;
    activeState: string;
    pausedState: string;
    chimeLabel: string;
    chimeOn: string;
    chimeOff: string;
    testNow: string;
    browserTitle: string;
    browserSubtitle: string;
    permGranted: string;
    permDefault: string;
    permDenied: string;
    permUnsupported: string;
    allowNotifications: string;
    quoteFooter: string;
    toastHeader: string;
    toastDone: string;
  };
  drawer: {
    title: string;
    subtitle: string;
    languageTitle: string;
    themesTitle: string;
    dayLabel: string;
    nightLabel: string;
    fontSizeTitle: string;
    fontSizes: { sm: string; md: string; lg: string; xl: string };
    soundTitle: string;
    soundSubtitle: string;
    soundOn: string;
    soundOff: string;
    quranNightModeTitle: string;
    quranNightModeSubtitle: string;
    quranNightModeOn: string;
    quranNightModeOff: string;
    openRemindersBtn: string;
  };
  pwa: {
    offlineTitle: string;
    offlineBody: string;
    installBtn: string;
    installDrawerTitle: string;
    installDrawerSubtitle: string;
    installedLabel: string;
    iosGuideTitle: string;
    iosGuideStep1: string;
    iosGuideStep2: string;
  };
  footer: {
    dedicationMain: string;
    dedicationDua: string;
  };
}> = {
  ar: {
    brand: 'أذكار المسلم',
    nav: {
      home: 'الرئيسية',
      adhkar: 'الأذكار و العطاء',
      quran: 'المصحف و التفاسير',
      prayers: 'الصلاة و الأذان',
      library: 'المكتبة الإسلامية',
      tasbeeh: 'المسبحة و التسابق',
    },
    subNav: {
      home: 'الرئيسية',
      adhkarDaily: 'الأذكار',
      duas: 'الأدعية المأثورة',
      reminders: 'المنبه و التنبيهات',
      agenda: 'التقويم و المناسبات',
      goodwill: 'سلة الخير',
      charity: 'كفالة اليتامى و المساكين',
      zakat: 'حاسبة الزكاة',
      mirath: 'الميراث و الفرائض',
      prayerTimes: 'مواقيت الصلاة و القبلة',
      adhanScreen: 'شاشة الأذان و 100 مؤذن',
      worshipWird: 'ورد القرآن و النوافل',
      tasbeehCounter: 'المسبحة الإلكترونية و الخرز',
      dhikrRace: 'استباق و التسابق',
    },
    actions: {
      themes: 'الإعدادات والثيمات',
      language: 'اللغة',
      morningAdhkar: 'أذكار الصباح',
      eveningAdhkar: 'أذكار المساء',
      quickReminder: 'نفحة ذكر سريعة',
      remindersSettings: 'ضبط التنبيهات',
      reset: 'تصفير',
      copy: 'نسخ',
      copied: 'تم النسخ',
      favoriteAdd: 'إضافة إلى المفضلة',
      favoriteRemove: 'إزالة من المفضلة',
      close: 'إغلاق',
      countBtn: 'سبّح',
      completedBtn: 'مكتمل',
      showAll: 'عرض الكل',
      retry: 'إعادة المحاولة',
      viewAll: 'عرض القائمة الكاملة',
      switchToMorning: 'التبديل للصباح',
      switchToEvening: 'التبديل للمساء',
    },
    hero: {
      dedicationBadge: 'تصميم خليل معلم · صدقة جارية على أرواح أبويه عبد الله و عبد الكريم رحمهما الله، و على كل أفراد عائلة معلم بتبسة ذَكَرهم و أنثاهم',
      verse: '﴿فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ﴾',
      subtitle: 'منصتك الروحية المتكاملة: الأذكار والأدعية، المصحف بروايتي ورش وحفص، مواقيت الصلاة والتنقل، السير والفوائد، والتسابق في الخير.',
      tebessaLocation: 'تبسة، الجزائر',
      todayWird: 'ورد اليوم',
      currentTheme: 'الثيم الحالي',
      completedOf: 'أتممت {done} من {total} ذكراً',
      morningHint: 'الوقت مناسب لأذكار الصباح المباركة.',
      eveningHint: 'الوقت مناسب لأذكار المساء والتحصين.',
      generalHint: 'رطّب لسانك بذكر الله في كل حين.',
      customizeAppearance: 'الثيمات واللغة وحجم الخط',
    },
    weeklyChart: {
      title: 'مؤشر المواظبة الأسبوعي (آخر 7 أيام)',
      subtitle: 'متابعة إتمام أذكار الصباح مقابل أذكار المساء للحفاظ على ثبات الورد اليومي',
      morningLabel: 'أذكار الصباح',
      eveningLabel: 'أذكار المساء',
      morningAvg: 'متوسط الصباح',
      eveningAvg: 'متوسط المساء',
      activeDays: 'أيام الالتزام',
      todayTag: 'اليوم',
      emptyHint: 'أنجز أذكارك اليوم لتبدأ سلسلة المواظبة الأسبوعية بالظهور تلقائياً.',
      completedTooltip: '{done} من {total} ({pct}%)',
    },
    streak: {
      title: 'سلسلة المواظبة اليومية',
      daySingular: 'يوم متتالي',
      daysPlural: 'أيام متتالية',
      bestLabel: 'أطول سلسلة',
      todayProgressLabel: 'هدف اليوم',
      dailyGoalLabel: 'هدف الأذكار اليومي',
      todayBarLabel: 'إنجاز هدف اليوم',
      todayShort: 'اليوم',
      statusCompleted: 'مبارك! أتممت هدف الأذكار اليوم وحافظت على استمرار سلسلتك.',
      statusKeepGoing: 'أكمل {rem} أذكار إضافية اليوم للحفاظ على سلسلتك ({streak} أيام).',
      statusStartToday: 'ابدأ سلسلتك اليوم بإتمام {goal} أذكار من وردك اليومي.',
    },
    dailySpotlight: {
      onThisDay: 'ماذا حدث في هذا اليوم',
      figureOfDay: 'شخصية إسلامية اليوم',
      benefitOfDay: 'فائدة كل يوم',
      legacyLabel: 'الأثر والعبرة',
      nextDayPreview: 'اليوم التالي',
      todayLabel: 'اليوم',
      exploreLibrary: 'فتح قائمة السير والفوائد',
    },
    adhkar: {
      searchPlaceholder: 'ابحث في الأذكار...',
      emptySearchTitle: 'لم يتم العثور على أذكار مطابقة',
      emptySearchBody: 'جرّب البحث بكلمة أخرى أو تصفح جميع الأذكار.',
      emptyFavTitle: 'لا توجد أذكار في المفضلة بعد',
      emptyFavBody: 'اضغط على رمز القلب في أي ذكر لإضافته هنا.',
      repeatLabel: 'التكرار',
      remainingOf: 'المتبقي {rem} من {total}',
      doneLabel: 'المنجز',
      completedMessage: 'أتممت الذكر بحمد الله',
      playRecitation: 'استماع للنطق',
      stopRecitation: 'إيقاف',
      loadingRecitation: 'جارٍ التحضير...',
      recitationError: 'تعذّر توليد التلاوة الصوتية حالياً.',
      journalBtn: 'يوميات',
      voiceLabel: 'صوت قارئ حقيقي (بشري)',
      voiceAlDurahim: 'الشيخ حمد الدريهم',
      voiceAlafasy: 'الشيخ مشاري العفاسي',
      voiceHusary: 'الشيخ الحصري',
      voiceMinshawi: 'الشيخ المنشاوي',
    },
    journal: {
      modalTitle: 'يوميات وتأملات الذكر',
      subtitle: 'دوّن خواطرك ونيّتك وأثر هذا الذكر في قلبك مع ربطها بالتاريخ',
      dateLabel: 'التاريخ',
      noteLabel: 'تأملك أو خاطرتك لهذا اليوم',
      notePlaceholder: 'اكتب خاطرة إيمانية، شعوراً بالسكينة، أو دعاءً تودّ توثيقه مع هذا الذكر...',
      saveBtn: 'حفظ في اليوميات',
      updateBtn: 'تحديث التدوينة',
      savedFeedback: 'تم حفظ التدوينة لهذا التاريخ',
      historyTitle: 'تدويناتك السابقة لهذا الذكر',
      emptyHistory: 'لا توجد تدوينات محفوظة لهذا الذكر بعد. اكتب أول تأمل لك اليوم.',
      editBtn: 'تعديل',
      deleteBtn: 'حذف',
    },
    duas: {
      heading: 'الأدعية المأثورة',
      subheading: 'مختارات من الأدعية القرآنية والنبوية الصحيحة للخير والسكينة وقضاء الحوائج',
      filterAll: 'الكل',
      filterQuranic: 'أدعية قرآنية',
      filterProphetic: 'أدعية نبوية',
      filterFavorites: 'المفضلة',
      searchPlaceholder: 'ابحث في الأدعية المأثورة...',
      quranicTag: 'دعاء قرآني',
      propheticTag: 'دعاء نبوي',
      emptyTitle: 'لا توجد أدعية مطابقة للبحث',
      emptyBody: 'جرّب كلمة بحث مختلفة أو أعد ضبط التصفية.',
    },
    quran: {
      heading: 'المصحف الشريف بروايتي ورش وحفص',
      subheading: 'انقر على أي آية لعرض شرحها وتفسيرها مع الترجمة الفرنسية والإنجليزية مباشرة',
      surahSearchPlaceholder: 'ابحث باسم السورة أو رقمها...',
      riwayahLabel: 'الرواية',
      riwayahHafs: 'حفص عن عاصم',
      riwayahWarsh: 'ورش عن نافع',
      tafsirLabel: 'التفسير المعتمد',
      mushafMode: 'عرض المصحف',
      studyMode: 'الآية والتفسير',
      meccan: 'مكية',
      medinan: 'مدنية',
      ayahsCount: '{n} آية',
      bismillah: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
      loadingSurah: 'جارٍ تحميل آيات السورة والتفسير والترجمات...',
      errorLoading: 'تعذّر الاتصال بجلب السورة كاملة حالياً.',
      offlineNotice: 'يعرض التطبيق النص المحفوظ محلياً عند انقطاع الاتصال.',
      warshFallbackNotice: 'تعذّر جلب نص ورش لهذه السورة لحظياً؛ يُعرض الرسم العثماني ريثما تعاد المحاولة.',
      selectedAyahTafsir: 'تفسير وشرح الآية رقم {n}',
      tapAyahHint: 'انقر على أي آية لعرض شرحها وتفسيرها وترجمتها بالفرنسية والإنجليزية',
      markReadInWird: 'إضافة إلى ورد اليوم (+1 صفحة)',
      markedInWird: 'تمت إضافة صفحة لوردك اليوم',
      prevSurah: 'السورة السابقة',
      nextSurah: 'السورة التالية',
      prevAyah: 'الآية السابقة',
      nextAyah: 'الآية التالية',
      juzLabel: 'الجزء',
      pageLabel: 'صفحة',
      tafsirSectionTitle: 'الشرح والتفسير',
      frenchTranslationLabel: 'الترجمة الفرنسية',
      englishTranslationLabel: 'الترجمة الإنجليزية',
      translationToggleLabel: 'الترجمات المرافقة',
      transOff: 'عند النقر فقط',
      transFrEn: 'إظهار FR + EN',
    },
    prayers: {
      heading: 'مواقيت الصلاة والتنقل',
      subheading: 'أوقات الصلاة حسب موقعك الفعلي أو المدينة المختارة مع وضع السفر والقصر والقبلة',
      locationLabel: 'الموقع الحالي',
      detectGpsBtn: 'تحديد موقعي (GPS)',
      detectingGps: 'جارٍ تحديد الموقع...',
      gpsDetectedLabel: 'موقعي عبر GPS',
      gpsError: 'تعذّر تحديد الموقع تلقائياً؛ يمكنك اختيار المدينة يدوياً.',
      selectCity: 'اختيار المدينة',
      travelerModeTitle: 'وضع التنقل والسفر (رخصة القصر والجمع)',
      travelerModeSubtitle: 'تعديل ركعات الصلوات الرباعية تلقائياً إلى ركعتين مع إرشادات الجمع للمسافر',
      travelerActive: 'وضع المسافر مفعّل',
      residentMode: 'وضع المقيم',
      nextPrayerLabel: 'الصلاة القادمة',
      remainingTime: 'المتبقي',
      qiblaLabel: 'اتجاه القبلة',
      qiblaDegrees: 'درجة من الشمال',
      rakatResident: '{n} ركعات',
      rakatShortened: 'ركعتان (قصر) بدلاً من 4',
      combineHintDhuhrAsr: 'يجوز جمع الظهر والعصر تقديماً أو تأخيراً',
      combineHintMaghribIsha: 'يجوز جمع المغرب والعشاء تقديراً للظرف',
      alertEnabled: 'التنبيه مفعّل',
      alertMuted: 'صامت',
      loadingTimes: 'جارٍ حساب مواقيت الصلاة للموقع...',
      errorTimes: 'تعذّر جلب مواقيت الصلاة حالياً.',
      methodAlgeria: 'توقيت وزارة الشؤون الدينية (الجزائر)',
      prayerNames: {
        Fajr: 'الفجر',
        Sunrise: 'الشروق',
        Dhuhr: 'الظهر',
        Asr: 'العصر',
        Maghrib: 'المغرب',
        Isha: 'العشاء',
      },
    },
    library: {
      heading: 'موسوعة السير والتاريخ والفوائد',
      subheading: 'تصفح قوائم سير العلماء والأعلام، رجال حول الرسول ﷺ، وقائع التاريخ، وفوائد كل يوم',
      tabSiyar: 'سير وتراجم',
      tabSahabah: 'رجال حول الرسول ﷺ',
      tabHistory: 'ماذا حدث في هذا اليوم',
      tabBenefits: 'فائدة كل يوم',
      searchPlaceholder: 'ابحث بالاسم أو الحدث أو الفائدة...',
      keyWorksLabel: 'أبرز الأعمال والمآثر',
      legacyLabel: 'الأثر والعبرة',
      evidenceLabel: 'الشاهد والدليل',
      actionTipLabel: 'التطبيق العملي',
      emptyResults: 'لا توجد عناصر مطابقة لبحثك في هذا القسم.',
    },
    worship: {
      quranTitle: 'ورد القرآن اليومي',
      quranSubtitle: 'متابعة تلاوة كتاب الله يومياً بالصفحات والأحزاب',
      pagesToday: 'صفحات اليوم',
      dailyGoalPages: 'الهدف اليومي (صفحة)',
      juzProgress: 'نسبة إتمام ورد اليوم',
      addPage: '+ 1 صفحة',
      addFivePages: '+ 5 صفحات',
      resetPages: 'تصفير',
      fridayKahf: 'تذكير الجمعة: لا تنسَ قراءة سورة الكهف والصلاة على النبي ﷺ',
      nawafilTitle: 'السنن الرواتب والنوافل',
      nawafilSubtitle: 'محاسبة يومية للرواتب والعبادات المستحبة مستدلةً بالأحاديث الصحيحة',
      rawatibSection: 'السنن الرواتب (12 ركعة في اليوم والليلة)',
      nawafilSection: 'نوافل وطاعات مباركة',
      rawatibCompleted: 'المنجز اليوم',
      hadithEvidence: 'الدليل من السنة',
      markDone: 'أدّيتها',
      doneToday: 'تمت اليوم',
    },
    tasbeeh: {
      electronicMode: 'المسبحة الإلكترونية',
      traditionalMode: 'المسبحة التقليدية (خرز)',
      electronicTitle: 'المسبحة الإلكترونية الرقمية',
      traditionalTitle: 'المسبحة اليدوية بالخرز',
      electronicThemeLabel: 'ثيم المسبحة الإلكترونية',
      beadThemeLabel: 'خامة ولون الخرز',
      totalLifetime: 'إجمالي التسبيحات',
      cyclesCompleted: 'الدورات المكتملة',
      targetLabel: 'الهدف المطلوب',
      openTarget: 'مفتوح',
      presetsTitle: 'صيغ التسبيح المأثورة',
      customBtn: 'ذكر مخصص',
      customInputLabel: 'اكتب الذكر الذي تود التسبيح به',
      customInputPlaceholder: 'مثال: يا حي يا قيوم برحمتك أستغيث',
      customVirtue: 'ذكر مخصص — ألا بذكر الله تطمئن القلوب',
      tapToSlide: 'اضغط على السبحة لتحريك الخرزة التالية على الخيط',
      beadLabel: 'خرزة',
      autoSaveNote: 'تُحفظ عدادات المسبحة الإلكترونية والتقليدية تلقائياً على جهازك.',
    },
    race: {
      heading: 'التسابق في الخير — من يذكر أكثر',
      subheading: '﴿وَفِي ذَٰلِكَ فَلْيَتَنَافَسِ الْمُتَنَافِسُونَ﴾ — نافس إخوانك في الذكر والتسبيح بصدق وإخلاص',
      verseBanner: '﴿سَابِقُوا إِلَىٰ مَغْفِرَةٍ مِّن رَّبِّكُمْ وَجَنَّةٍ عَرْضُهَا كَعَرْضِ السَّمَاءِ وَالْأَرْضِ﴾',
      signInPromptTitle: 'شارك في لوحة المتنافسين بالذكر',
      signInPromptBody: 'سجّل دخولك بحساب Google لتظهر مرتبتك بين الذاكرين وتتم مزامنة حصيلة تسبيحك عبر أجهزتك.',
      signInGoogleBtn: 'تسجيل الدخول عبر Google للمشاركة',
      signOutBtn: 'تسجيل الخروج',
      yourProfileTitle: 'بطاقتك في السباق',
      displayNameLabel: 'الاسم الظاهر للمشتركين',
      cityLabel: 'المدينة / الولاية',
      phraseLabel: 'الذكر المفضّل',
      publicVisibilityLabel: 'الظهور في قائمة المتسابقين العامة',
      saveProfileBtn: 'حفظ ومزامنة رصيدي',
      savingBtn: 'جارٍ الحفظ...',
      syncTasbeehBtn: 'مزامنة حصيلة مسبحتي ({n})',
      quickAdd33: '+ 33 تسبيحة',
      quickAdd100: '+ 100 تسبيحة',
      yourRankLabel: 'ترتيبك الحالي',
      totalScoreLabel: 'مجموع الأذكار',
      todayScoreLabel: 'ذكر اليوم',
      participantsTitle: 'قائمة المتسابقين في الخير',
      participantsCount: '{n} مشارك',
      emptyLeaderboard: 'كن أول المشاركين المسجلين في هذا السباق المبارك!',
      dhikrUnit: 'ذِكر',
      youBadge: 'أنت',
      syncSuccess: 'تم تحديث ترتيبك في لوحة الخير بنجاح.',
    },
    reminders: {
      periodicTitle: 'التذكير الدوري بالأذكار',
      periodicSubtitle: 'تذكير لطيف بأذكار قصيرة مباركة أثناء تصفحك أو عملك',
      enabledBtn: 'التذكير مفعّل',
      enableBtn: 'تفعيل التذكير',
      frequencyLabel: 'وتيرة التذكير',
      everyMinutes: 'كل {m} دقيقة',
      everyHour: 'كل ساعة',
      everyTwoHours: 'كل ساعتين',
      morningAlert: 'تنبيه أذكار الصباح',
      eveningAlert: 'تنبيه أذكار المساء',
      duhaAlert: 'تنبيه صلاة الضحى',
      duhaAutoLabel: 'تلقائي (بعد الشروق بـ 20 دقيقة)',
      duhaManualLabel: 'وقت مخصص',
      duhaEffectiveLabel: 'موعد التنبيه اليوم',
      duhaToastBody: 'دخل وقت صلاة الضحى المباركة (صلاة الأوابين) — ركعتان على الأقل صدقة عن كل سلامى.',
      duhaToastSource: 'صلاة الضحى',
      quranWirdAlert: 'تذكير ورد القرآن اليومي',
      quranWirdGoalBadge: 'الحصة اليومية المعتادة: {goal} صفحات · تمت قراءة {done} اليوم',
      quranWirdGoalCompleted: 'ما شاء الله، أتممت وردك اليوم ({done}/{goal} صفحات)',
      quranWirdGoalSelectorLabel: 'الهدف المعتاد (صفحات)',
      quranWirdPagesUnit: '{n} ص',
      quranWirdToastSource: 'ورد القرآن اليومي',
      quranWirdToastBody: 'حان موعد وردك اليومي من القرآن الكريم — هدفك المعتاد {goal} صفحات (المتبقي اليوم: {remaining}).',
      quranWirdToastDoneBody: 'موعد ورد القرآن اليومي — أتممت حصتك المعتادة ({goal} صفحات) بحمد الله، والزيادة في الخير نور.',
      quranWirdTestBtn: 'تجربة التذكير',
      sunriseBirdsAlert: 'منبه الشروق بصوت زقزقة العصافير',
      sunriseBirdsSubtitle: 'إشعار صباحي لطيف وقت شروق الشمس بصوت عصافير الفجر لتذكيرك بأذكار الشروق وصلاة الضحى',
      sunriseBirdsTestBtn: 'تجربة زقزقة العصافير',
      sunriseBirdsToastSource: 'شروق الشمس المبارك',
      sunriseBirdsToastBody: 'أشرقت شمس اليوم الجديد — بارك الله لك في بكورك، رطّب لسانك بالذكر واستعد لصلاة الضحى.',
      fridayAlert: 'تنبيه يوم الجمعة وسورة الكهف',
      fridaySubtitle: 'تذكير أسبوعي كل يوم جمعة لقراءة سورة الكهف، الإكثار من الصلاة على النبي ﷺ، وتحري ساعة الإجابة',
      fridayTestBtn: 'تجربة تنبيه الجمعة',
      fridayToastSource: 'جمعة مباركة',
      fridayToastBody: 'اليوم يوم الجمعة المبارك: لا تنسَ قراءة سورة الكهف، والتبكير للجمعة، والإكثار من الصلاة على نبينا محمد ﷺ.',
      fridayHourAlert: 'تنبيه ساعة الإجابة يوم الجمعة',
      fridayHourSubtitle: 'تذكير تلقائي قبل صلاة المغرب بـ 60 دقيقة كل يوم جمعة لاغتنام ساعة الاستجابة المباركة بالدعاء',
      fridayHourTestBtn: 'تجربة تنبيه ساعة الإجابة',
      fridayHourToastSource: 'ساعة الإجابة يوم الجمعة',
      fridayHourToastBody: 'دخلت الساعة الأخيرة قبل غروب شمس الجمعة — تحرَّ ساعة الإجابة وأقبل على الله بالدعاء واليقين، فهي ساعة لا يوافقها عبد مسلم يسأل الله خيراً إلا أعطاه إياه.',
      rainReminderAlert: 'التذكير بالدعاء أثناء سقوط الغيث',
      rainReminderSubtitle: 'يرصد حالة المطر لمدينتك تلقائياً ويذكّرك بالدعاء المسنون: «اللَّهُمَّ صَيِّبًا نَافِعًا»',
      rainReminderTestBtn: 'تجربة دعاء الغيث',
      rainToastSource: 'دعاء نزول الغيث',
      rainToastBody: 'هطل الغيث برحمة الله — ردد سنة نبيك ﷺ: «اللَّهُمَّ صَيِّبًا نَافِعًا» و«مُطِرْنَا بِفَضْلِ اللَّهِ وَرَحْمَتِهِ» واغتنم وقت نزول المطر بالدعاء.',
      soundProfileLabel: 'نغمة التنبيهات',
      soundProfileBirds: 'زقزقة العصافير',
      soundProfileChime: 'رنّة هادئة',
      soundProfileBell: 'نغمة مسجدية',
      timeLabel: 'الساعة',
      activeState: 'مفعّل',
      pausedState: 'متوقف',
      chimeLabel: 'نغمة التذكير',
      chimeOn: 'مفعّلة',
      chimeOff: 'صامتة',
      testNow: 'ذكّرني الآن',
      browserTitle: 'إشعارات المتصفح',
      browserSubtitle: 'تصلك التنبيهات حتى في التبويبات الأخرى',
      permGranted: 'إشعارات المتصفح مسموح بها ومفعّلة.',
      permDefault: 'يمكنك السماح بالإشعارات لتصلك أذكار الصباح والمساء والتذكير الدوري تلقائياً.',
      permDenied: 'إشعارات المتصفح محظورة حالياً من إعدادات المتصفح.',
      permUnsupported: 'هذا المتصفح لا يدعم إشعارات النظام؛ ستظهر التنبيهات داخل التطبيق.',
      allowNotifications: 'السماح بإشعارات المتصفح',
      quoteFooter: '«أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ» — نسأل الله أن يجعل هذه الأذكار نوراً وبركة في يومك.',
      toastHeader: 'تذكير بالذكر',
      toastDone: 'تم الذكر',
    },
    drawer: {
      title: 'قائمة التحكم والإعدادات والمظهر',
      subtitle: 'تحكم باللغة، نوع الخط وحجمه، الإضاءة، الثيمات، وحجم الشاشة المريح للهاتف',
      languageTitle: 'لغة التطبيق',
      themesTitle: 'باقة الثيمات',
      dayLabel: 'نهاري',
      nightLabel: 'ليلي',
      fontSizeTitle: 'حجم خط الأذكار والقرآن',
      fontSizes: { sm: 'صغير', md: 'متوسط', lg: 'كبير', xl: 'واسع' },
      soundTitle: 'الصوت اللطيف للتسبيح والتنبيه',
      soundSubtitle: 'نقرة هادئة عند التسبيح ورنة روحانية للتذكير',
      soundOn: 'مفعّل',
      soundOff: 'صامت',
      quranNightModeTitle: 'وضع القراءة الليلية للقرآن',
      quranNightModeSubtitle: 'خلفية داكنة مريحة للعين وتقليل سطوع النصوص في صفحات المصحف',
      quranNightModeOn: 'مفعّل',
      quranNightModeOff: 'معطّل',
      openRemindersBtn: 'فتح إعدادات التنبيهات والإشعارات',
    },
    pwa: {
      offlineTitle: 'أنت تتصفح الآن دون اتصال بالإنترنت',
      offlineBody: 'تستمر الأذكار والأدعية والمسبحة والسور والمواقيت المحفوظة في العمل بشكل طبيعي.',
      installBtn: 'تثبيت التطبيق',
      installDrawerTitle: 'التثبيت والعمل دون إنترنت',
      installDrawerSubtitle: 'تُحفظ ملفات التطبيق والأذكار محلياً للعمل في أي وقت دون اتصال.',
      installedLabel: 'التطبيق مثبّت وجاهز للعمل دون إنترنت',
      iosGuideTitle: 'تثبيت التطبيق على iPhone أو iPad',
      iosGuideStep1: 'اضغط على أيقونة المشاركة (Share) في شريط متصفح Safari.',
      iosGuideStep2: 'اختر «إضافة إلى الصفحة الرئيسية» (Add to Home Screen).',
    },
    footer: {
      dedicationMain: 'تصميم خليل معلم · صدقة جارية على أرواح أبويه عبد الله و عبد الكريم، و على كل أفراد عائلة معلم بتبسة ذَكَرهم و أنثاهم',
      dedicationDua: 'اللهم اغفر لعبد الله و عبد الكريم و ارحمهما و أسكنهما فسيح جناتك، و بارك في كل أفراد عائلة معلم بتبسة ذكرهم و أنثاهم و تقبّل هذا العمل',
    },
  },
  fr: {
    brand: 'Adhkar Al-Muslim',
    nav: {
      home: 'Accueil',
      adhkar: 'Adhkar & Dons',
      quran: 'Coran & Tafsir',
      prayers: 'Prières & Adhan',
      library: 'Espaces & Fatawa',
      tasbeeh: 'Chapelet & Défi',
    },
    subNav: {
      home: 'Accueil',
      adhkarDaily: 'Adhkar',
      duas: 'Invocations',
      reminders: 'Réveil & Rappels',
      agenda: 'Agenda & Aïds',
      goodwill: 'Panier du Bien',
      charity: 'Orphelins & Nécessiteux',
      zakat: 'Calcul Zakat',
      mirath: 'Héritage (Mirath)',
      prayerTimes: 'Horaires & Qibla',
      adhanScreen: 'Écran Adhan & 100 Muezzins',
      worshipWird: 'Wird & Nawafil',
      tasbeehCounter: 'Chapelet 3D & Électronique',
      dhikrRace: 'Course au Bien',
    },
    actions: {
      themes: 'Réglages & Thèmes',
      language: 'Langue',
      morningAdhkar: 'Adhkar du Matin',
      eveningAdhkar: 'Adhkar du Soir',
      quickReminder: 'Rappel rapide',
      remindersSettings: 'Régler les rappels',
      reset: 'Réinitialiser',
      copy: 'Copier',
      copied: 'Copié',
      favoriteAdd: 'Ajouter aux favoris',
      favoriteRemove: 'Retirer des favoris',
      close: 'Fermer',
      countBtn: 'Compter',
      completedBtn: 'Terminé',
      showAll: 'Tout afficher',
      retry: 'Réessayer',
      viewAll: 'Voir toute la liste',
      switchToMorning: 'Passer au Matin',
      switchToEvening: 'Passer au Soir',
    },
    hero: {
      dedicationBadge: 'Conçu par Khalil Maalem · Sadaqa Jariya pour les âmes de ses parents Abdallah & Abdelkrim et pour tous les membres de la famille Maalem à Tébessa, hommes et femmes',
      verse: '« Souvenez-vous de Moi donc, Je Me souviendrai de vous » (Coran 2:152)',
      subtitle: 'Votre citadelle spirituelle : Adhkar, Coran (Warch & Hafs) avec Tafsirs, horaires de prières & mode voyage, biographies et course au dhikr.',
      tebessaLocation: 'Tébessa, Algérie',
      todayWird: 'Progrès du jour',
      currentTheme: 'Thème actif',
      completedOf: '{done} sur {total} complétés',
      morningHint: 'Moment propice pour les invocations du matin.',
      eveningHint: 'Moment propice pour les invocations du soir.',
      generalHint: 'Humidifiez votre langue par le rappel d’Allah.',
      customizeAppearance: 'Thèmes, langue et taille du texte',
    },
    weeklyChart: {
      title: 'Régularité des 7 derniers jours',
      subtitle: 'Progression comparative entre les Adhkar du matin et du soir',
      morningLabel: 'Adhkar du Matin',
      eveningLabel: 'Adhkar du Soir',
      morningAvg: 'Moyenne matin',
      eveningAvg: 'Moyenne soir',
      activeDays: 'Jours actifs',
      todayTag: 'Auj.',
      emptyHint: 'Complétez vos invocations aujourd’hui pour suivre votre constance sur 7 jours.',
      completedTooltip: '{done} sur {total} ({pct}%)',
    },
    streak: {
      title: 'Série de régularité quotidienne',
      daySingular: 'jour consécutif',
      daysPlural: 'jours consécutifs',
      bestLabel: 'Meilleure série',
      todayProgressLabel: 'Objectif du jour',
      dailyGoalLabel: 'Objectif quotidien (Adhkar)',
      todayBarLabel: 'Progression du jour',
      todayShort: 'Auj.',
      statusCompleted: 'Bravo ! Vous avez atteint votre objectif quotidien et prolongé votre série.',
      statusKeepGoing: 'Complétez encore {rem} adhkar aujourd’hui pour garder votre série ({streak} j).',
      statusStartToday: 'Lancez votre série en complétant {goal} adhkar aujourd’hui.',
    },
    dailySpotlight: {
      onThisDay: 'En ce jour dans l’Histoire',
      figureOfDay: 'Personnalité du jour',
      benefitOfDay: 'Bienfait du jour',
      legacyLabel: 'Héritage',
      nextDayPreview: 'Jour suivant',
      todayLabel: 'Aujourd’hui',
      exploreLibrary: 'Explorer Siyar & Bienfaits',
    },
    adhkar: {
      searchPlaceholder: 'Rechercher un dhikr...',
      emptySearchTitle: 'Aucun dhikr correspondant',
      emptySearchBody: 'Essayez un autre mot-clé ou réinitialisez le filtre.',
      emptyFavTitle: 'Aucun favori pour le moment',
      emptyFavBody: 'Touchez le cœur sur une invocation pour l’enregistrer ici.',
      repeatLabel: 'Répétitions',
      remainingOf: 'Reste {rem} sur {total}',
      doneLabel: 'Accompli',
      completedMessage: 'Invocation complétée, Alhamdulillah',
      playRecitation: 'Écouter',
      stopRecitation: 'Arrêter',
      loadingRecitation: 'Préparation...',
      recitationError: 'Impossible de générer la récitation audio actuellement.',
      journalBtn: 'Journal',
      voiceLabel: 'Voix humaine authentique',
      voiceAlDurahim: 'Cheikh Al-Durahim',
      voiceAlafasy: 'Cheikh Al-Afasy',
      voiceHusary: 'Cheikh Al-Husary',
      voiceMinshawi: 'Cheikh Al-Minshawi',
    },
    journal: {
      modalTitle: 'Journal & Réflexions',
      subtitle: 'Enregistrez vos méditations et intentions pour ce dhikr, liées par date',
      dateLabel: 'Date',
      noteLabel: 'Votre réflexion pour cette date',
      notePlaceholder: 'Écrivez une réflexion spirituelle, un moment de sérénité ou une intention...',
      saveBtn: 'Enregistrer',
      updateBtn: 'Mettre à jour',
      savedFeedback: 'Note enregistrée pour cette date',
      historyTitle: 'Entrées précédentes pour ce dhikr',
      emptyHistory: 'Aucune note enregistrée pour ce dhikr pour le moment.',
      editBtn: 'Modifier',
      deleteBtn: 'Supprimer',
    },
    duas: {
      heading: 'Invocations Authentiques (Ad’iya)',
      subheading: 'Sélection d’invocations tirées du Saint Coran et de la Sunnah authentique',
      filterAll: 'Toutes',
      filterQuranic: 'Coraniques',
      filterProphetic: 'Prophétiques',
      filterFavorites: 'Favoris',
      searchPlaceholder: 'Rechercher dans les invocations...',
      quranicTag: 'Doua Coranique',
      propheticTag: 'Doua Prophétique',
      emptyTitle: 'Aucune invocation trouvée',
      emptyBody: 'Modifiez votre recherche ou le filtre sélectionné.',
    },
    quran: {
      heading: 'Le Saint Coran (Warch & Hafs) & Tafsirs',
      subheading: 'Cliquez sur n’importe quel verset pour consulter son Tafsir et ses traductions française et anglaise',
      surahSearchPlaceholder: 'Rechercher une sourate ou numéro...',
      riwayahLabel: 'Récitation (Riwayah)',
      riwayahHafs: 'Hafs ‘an Asim',
      riwayahWarsh: 'Warch ‘an Nafi’',
      tafsirLabel: 'Tafsir sélectionné',
      mushafMode: 'Mode Moushaf',
      studyMode: 'Verset & Tafsir',
      meccan: 'Mecquoise',
      medinan: 'Médinoise',
      ayahsCount: '{n} versets',
      bismillah: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
      loadingSurah: 'Chargement de la sourate, du tafsir et des traductions...',
      errorLoading: 'Impossible de charger la sourate complète actuellement.',
      offlineNotice: 'Affichage du texte local hors-ligne.',
      warshFallbackNotice: 'Lecture Warch momentanément indisponible pour cette sourate ; affichage du texte othmanien.',
      selectedAyahTafsir: 'Explication & Tafsir du verset {n}',
      tapAyahHint: 'Touchez un verset pour afficher son Tafsir et ses traductions FR & EN',
      markReadInWird: 'Ajouter au Wird (+1 page)',
      markedInWird: 'Page ajoutée à votre Wird du jour',
      prevSurah: 'Sourate précédente',
      nextSurah: 'Sourate suivante',
      prevAyah: 'Verset précédent',
      nextAyah: 'Verset suivant',
      juzLabel: 'Juz',
      pageLabel: 'Page',
      tafsirSectionTitle: 'Exégèse (Tafsir)',
      frenchTranslationLabel: 'Traduction française',
      englishTranslationLabel: 'Traduction anglaise',
      translationToggleLabel: 'Traductions',
      transOff: 'Au clic uniquement',
      transFrEn: 'Afficher FR + EN',
    },
    prayers: {
      heading: 'Horaires des Prières & Mode Voyage',
      subheading: 'Horaires en direct par GPS ou ville avec boussole Qibla et règles du voyageur (Qasr)',
      locationLabel: 'Position actuelle',
      detectGpsBtn: 'Ma position (GPS)',
      detectingGps: 'Localisation...',
      gpsDetectedLabel: 'Position GPS active',
      gpsError: 'GPS indisponible ; veuillez choisir une ville.',
      selectCity: 'Choisir une ville',
      travelerModeTitle: 'Mode Déplacement / Voyageur (Qasr & Jam’)',
      travelerModeSubtitle: 'Adapte les prières de 4 rak’ahs à 2 rak’ahs avec les règles de regroupement',
      travelerActive: 'Mode Voyageur actif',
      residentMode: 'Résident',
      nextPrayerLabel: 'Prochaine prière',
      remainingTime: 'Dans',
      qiblaLabel: 'Direction Qibla',
      qiblaDegrees: 'degrés depuis le Nord',
      rakatResident: '{n} rak’ahs',
      rakatShortened: '2 rak’ahs (Qasr) au lieu de 4',
      combineHintDhuhrAsr: 'Regroupement possible : Dhouhr + Asr',
      combineHintMaghribIsha: 'Regroupement possible : Maghrib + Isha',
      alertEnabled: 'Rappel actif',
      alertMuted: 'Muet',
      loadingTimes: 'Calcul des horaires de prière...',
      errorTimes: 'Impossible de récupérer les horaires.',
      methodAlgeria: 'Ministère des Affaires Religieuses (Algérie)',
      prayerNames: {
        Fajr: 'Fajr',
        Sunrise: 'Chourouq',
        Dhuhr: 'Dhouhr',
        Asr: 'Asr',
        Maghrib: 'Maghrib',
        Isha: 'Isha',
      },
    },
    library: {
      heading: 'Biographies, Compagnons, Histoire & Bienfaits',
      subheading: 'Explorez les vies des savants, des Compagnons du Prophète ﷺ, les grands jalons et le bienfait du jour',
      tabSiyar: 'Siyar & Biographies',
      tabSahabah: 'Compagnons ﷺ',
      tabHistory: 'En ce jour',
      tabBenefits: 'Bienfaits quotidiens',
      searchPlaceholder: 'Rechercher une biographie, un événement ou un bienfait...',
      keyWorksLabel: 'Œuvres & Faits marquants',
      legacyLabel: 'Héritage',
      evidenceLabel: 'Preuve',
      actionTipLabel: 'Mise en pratique',
      emptyResults: 'Aucun résultat correspondant dans cette rubrique.',
    },
    worship: {
      quranTitle: 'Wird Quotidien du Coran',
      quranSubtitle: 'Suivi quotidien de votre lecture par pages et Hizb',
      pagesToday: 'Pages lues aujourd’hui',
      dailyGoalPages: 'Objectif quotidien (pages)',
      juzProgress: 'Progression de l’objectif',
      addPage: '+ 1 page',
      addFivePages: '+ 5 pages',
      resetPages: 'Réinitialiser',
      fridayKahf: 'Rappel du Vendredi : N’oubliez pas Sourate Al-Kahf et les prières sur le Prophète ﷺ',
      nawafilTitle: 'Sunnah Rawatib & Nawafil',
      nawafilSubtitle: 'Suivi quotidien des prières surérogatoires appuyées par les Hadiths authentiques',
      rawatibSection: 'Les 12 Rak’ahs Rawatib quotidiennes',
      nawafilSection: 'Prières et actes surérogatoires bénis',
      rawatibCompleted: 'Accompli aujourd’hui',
      hadithEvidence: 'Preuve du Hadith',
      markDone: 'Valider',
      doneToday: 'Accompli',
    },
    tasbeeh: {
      electronicMode: 'Chapelet Électronique',
      traditionalMode: 'Chapelet Traditionnel (Perles)',
      electronicTitle: 'Compteur Tasbeeh Électronique',
      traditionalTitle: 'Chapelet Manuel à Perles',
      electronicThemeLabel: 'Thème électronique',
      beadThemeLabel: 'Matière des perles',
      totalLifetime: 'Total cumulé',
      cyclesCompleted: 'Cycles complétés',
      targetLabel: 'Objectif',
      openTarget: 'Libre',
      presetsTitle: 'Formules de Tasbeeh',
      customBtn: 'Personnalisé',
      customInputLabel: 'Saisissez votre formule de dhikr',
      customInputPlaceholder: 'Ex : Ya Hayyu Ya Qayyum...',
      customVirtue: 'Dhikr personnalisé — Les cœurs s’apaisent au rappel d’Allah',
      tapToSlide: 'Touchez le chapelet pour faire glisser la perle suivante',
      beadLabel: 'Perle',
      autoSaveNote: 'Vos compteurs sont enregistrés automatiquement sur votre appareil.',
    },
    race: {
      heading: 'Course dans le Bien — Qui évoque le plus',
      subheading: '« Que ceux qui aspirent aux hauts degrés rivalisent pour cela ! » — Partagez votre constance dans le Dhikr',
      verseBanner: '« Rivalisez d’ardeur pour obtenir le pardon de votre Seigneur » (Coran 57:21)',
      signInPromptTitle: 'Rejoignez la liste des participants',
      signInPromptBody: 'Connectez-vous avec Google pour figurer au classement communautaire et synchroniser vos tasbeehs.',
      signInGoogleBtn: 'Se connecter avec Google',
      signOutBtn: 'Se déconnecter',
      yourProfileTitle: 'Votre profil dans la course',
      displayNameLabel: 'Nom affiché',
      cityLabel: 'Ville / Région',
      phraseLabel: 'Formule de dhikr préférée',
      publicVisibilityLabel: 'Afficher mon nom dans le classement public',
      saveProfileBtn: 'Enregistrer & Synchroniser',
      savingBtn: 'Enregistrement...',
      syncTasbeehBtn: 'Synchroniser mon chapelet ({n})',
      quickAdd33: '+ 33 Dhikrs',
      quickAdd100: '+ 100 Dhikrs',
      yourRankLabel: 'Votre rang',
      totalScoreLabel: 'Total cumulé',
      todayScoreLabel: 'Aujourd’hui',
      participantsTitle: 'Classement des participants',
      participantsCount: '{n} participants',
      emptyLeaderboard: 'Soyez le premier participant à rejoindre ce classement béni !',
      dhikrUnit: 'dhikr',
      youBadge: 'Vous',
      syncSuccess: 'Votre score a été mis à jour avec succès.',
    },
    reminders: {
      periodicTitle: 'Rappels Périodiques de Dhikr',
      periodicSubtitle: 'Recevez un doux rappel d’invocation durant votre journée',
      enabledBtn: 'Rappels activés',
      enableBtn: 'Activer les rappels',
      frequencyLabel: 'Fréquence',
      everyMinutes: 'Toutes les {m} min',
      everyHour: 'Toutes les heures',
      everyTwoHours: 'Toutes les 2 heures',
      morningAlert: 'Rappel du Matin',
      eveningAlert: 'Rappel du Soir',
      duhaAlert: 'Rappel Prière de Douha',
      duhaAutoLabel: 'Auto (20 min après Chourouq)',
      duhaManualLabel: 'Heure personnalisée',
      duhaEffectiveLabel: 'Heure prévue aujourd’hui',
      duhaToastBody: 'C’est le moment béni de la prière de Douha — au moins deux rak’ahs en gratitude.',
      duhaToastSource: 'Prière de Douha',
      quranWirdAlert: 'Rappel du Wird quotidien du Coran',
      quranWirdGoalBadge: 'Objectif quotidien : {goal} pages · {done} lues aujourd’hui',
      quranWirdGoalCompleted: 'Macha’Allah, objectif atteint aujourd’hui ({done}/{goal} pages)',
      quranWirdGoalSelectorLabel: 'Objectif habituel (pages)',
      quranWirdPagesUnit: '{n} p.',
      quranWirdToastSource: 'Wird du Coran',
      quranWirdToastBody: 'C’est l’heure de votre lecture quotidienne du Coran — objectif habituel : {goal} pages (reste aujourd’hui : {remaining}).',
      quranWirdToastDoneBody: 'Heure du Wird quotidien — votre objectif de {goal} pages est déjà accompli aujourd’hui, Alhamdulillah.',
      quranWirdTestBtn: 'Tester l’alerte',
      sunriseBirdsAlert: 'Alarme Chourouq (Chant des oiseaux)',
      sunriseBirdsSubtitle: 'Doux chant d’oiseaux au lever du soleil pour vos invocations du matin',
      sunriseBirdsTestBtn: 'Tester les oiseaux',
      sunriseBirdsToastSource: 'Lever du soleil béni',
      sunriseBirdsToastBody: 'Le soleil se lève sur une nouvelle journée bénie — multipliez les louanges et préparez-vous pour Douha.',
      fridayAlert: 'Rappel du Vendredi & Al-Kahf',
      fridaySubtitle: 'Rappel hebdomadaire chaque vendredi pour Sourate Al-Kahf et les prières sur le Prophète ﷺ',
      fridayTestBtn: 'Tester Vendredi',
      fridayToastSource: 'Vendredi béni (Joumou’ah)',
      fridayToastBody: 'C’est vendredi : lisez Sourate Al-Kahf, arrivez tôt à la mosquée et multipliez les prières sur le Prophète ﷺ.',
      fridayHourAlert: 'Heure d’Exaucement du Vendredi',
      fridayHourSubtitle: 'La dernière heure avant le Maghrib du vendredi — moment privilégié d’exaucement des douas',
      fridayHourTestBtn: 'Doua Vendredi',
      fridayHourToastSource: 'Heure bénie du Vendredi',
      fridayHourToastBody: 'Voici la dernière heure du vendredi avant le Maghrib : multipliez les invocations sincères, c’est l’heure d’exaucement.',
      rainReminderAlert: 'Rappel Doua lors de la Pluie',
      rainReminderSubtitle: 'Alerte automatique en cas de pluie dans votre ville avec l’invocation prophétique',
      rainReminderTestBtn: 'Tester Doua Pluie',
      rainToastSource: 'Invocation de la Pluie',
      rainToastBody: '« Allahumma sayyiban nafi’an » (Ô Allah, accorde-nous une pluie bénéfique) — l’invocation est exaucée sous la pluie.',
      soundProfileLabel: 'Sonnerie des alertes',
      soundProfileBirds: 'Chant d’oiseaux',
      soundProfileChime: 'Carillon doux',
      soundProfileBell: 'Ton mosquée',
      timeLabel: 'Heure',
      activeState: 'Actif',
      pausedState: 'En pause',
      chimeLabel: 'Sonnerie douce',
      chimeOn: 'Activée',
      chimeOff: 'Muet',
      testNow: 'Tester un rappel',
      browserTitle: 'Notifications du Navigateur',
      browserSubtitle: 'Recevez les rappels même en arrière-plan',
      permGranted: 'Les notifications du navigateur sont autorisées et actives.',
      permDefault: 'Autorisez les notifications pour recevoir vos rappels automatiquement.',
      permDenied: 'Les notifications sont bloquées dans les paramètres du navigateur.',
      permUnsupported: 'Navigateur non compatible ; les rappels s’afficheront dans l’application.',
      allowNotifications: 'Autoriser les notifications',
      quoteFooter: '« C’est par l’évocation d’Allah que les cœurs se tranquillisent. »',
      toastHeader: 'Rappel de Dhikr',
      toastDone: 'Lu & Compté',
    },
    drawer: {
      title: 'Panneau de Contrôle & Réglages',
      subtitle: 'Langue, police arabe, luminosité, confort mobile, thèmes et alertes',
      languageTitle: 'Langue de l’application',
      themesTitle: 'Collection de Thèmes',
      dayLabel: 'Jour',
      nightLabel: 'Nuit',
      fontSizeTitle: 'Taille du texte arabe',
      fontSizes: { sm: 'Petit', md: 'Moyen', lg: 'Grand', xl: 'Très grand' },
      soundTitle: 'Retour sonore doux',
      soundSubtitle: 'Clic léger pour le Tasbeeh et carillon pour les rappels',
      soundOn: 'Activé',
      soundOff: 'Muet',
      quranNightModeTitle: 'Mode lecture nocturne (Coran)',
      quranNightModeSubtitle: 'Fond sombre reposant et luminosité réduite pour les pages du Coran',
      quranNightModeOn: 'Activé',
      quranNightModeOff: 'Désactivé',
      openRemindersBtn: 'Ouvrir les paramètres de rappels',
    },
    pwa: {
      offlineTitle: 'Vous êtes actuellement hors ligne',
      offlineBody: 'Les Adhkar, invocations, chapelets, sourates et horaires en cache restent disponibles.',
      installBtn: 'Installer l’application',
      installDrawerTitle: 'Accès hors-ligne & Installation',
      installDrawerSubtitle: 'Les ressources essentielles sont mises en cache pour fonctionner sans connexion.',
      installedLabel: 'Application installée et prête hors-ligne',
      iosGuideTitle: 'Installer sur iPhone ou iPad',
      iosGuideStep1: 'Touchez le bouton Partager dans la barre Safari.',
      iosGuideStep2: 'Sélectionnez « Sur l’écran d’accueil ».',
    },
    footer: {
      dedicationMain: 'Conçu par Khalil Maalem · Sadaqa Jariya pour les âmes de ses parents Abdallah & Abdelkrim et tous les membres de la famille Maalem à Tébessa, hommes et femmes',
      dedicationDua: 'Qu’Allah accorde Sa miséricorde et Son Paradis à Abdallah & Abdelkrim, bénisse chaque membre de la famille Maalem à Tébessa (hommes et femmes) et agrée cette œuvre',
    },
  },
  en: {
    brand: 'Adhkar Al-Muslim',
    nav: {
      home: 'Home',
      adhkar: 'Adhkar & Giving',
      quran: 'Quran & Tafsir',
      prayers: 'Prayers & Adhan',
      library: 'Corners & Fatwas',
      tasbeeh: 'Tasbeeh & Race',
    },
    subNav: {
      home: 'Home',
      adhkarDaily: 'Adhkar',
      duas: 'Supplications',
      reminders: 'Alarms & Reminders',
      agenda: 'Agenda & Eids',
      goodwill: 'Charity Basket',
      charity: 'Orphans & Needy Care',
      zakat: 'Zakat Calculator',
      mirath: 'Inheritance (Mirath)',
      prayerTimes: 'Prayer Times & Qibla',
      adhanScreen: 'Adhan Screen & 100 Muezzins',
      worshipWird: 'Quran Wird & Nawafil',
      tasbeehCounter: 'Electronic & Bead Misbaha',
      dhikrRace: 'Dhikr Competition',
    },
    actions: {
      themes: 'Settings & Themes',
      language: 'Language',
      morningAdhkar: 'Morning Adhkar',
      eveningAdhkar: 'Evening Adhkar',
      quickReminder: 'Quick Dhikr',
      remindersSettings: 'Reminder Settings',
      reset: 'Reset',
      copy: 'Copy',
      copied: 'Copied',
      favoriteAdd: 'Add to favorites',
      favoriteRemove: 'Remove from favorites',
      close: 'Close',
      countBtn: 'Count',
      completedBtn: 'Done',
      showAll: 'Show All',
      retry: 'Retry',
      viewAll: 'View Full Directory',
      switchToMorning: 'Switch to Morning',
      switchToEvening: 'Switch to Evening',
    },
    hero: {
      dedicationBadge: 'Designed by Khalil Maalem · Sadaqah Jariyah for the souls of his parents Abdallah & Abdelkrim and every member of the Maalem family in Tebessa, men and women',
      verse: '"So remember Me; I will remember you" (Quran 2:152)',
      subtitle: 'Your daily spiritual sanctuary: Adhkar, Quran in Warsh & Hafs with Tafsir, Prayer Times & Traveler Mode, Biographies, and Dhikr Race.',
      tebessaLocation: 'Tebessa, Algeria',
      todayWird: 'Daily Progress',
      currentTheme: 'Active Theme',
      completedOf: '{done} of {total} completed',
      morningHint: 'It is a blessed time for Morning Adhkar.',
      eveningHint: 'It is a blessed time for Evening Adhkar.',
      generalHint: 'Keep your tongue moist with the remembrance of Allah.',
      customizeAppearance: 'Themes, language & text size',
    },
    weeklyChart: {
      title: '7-Day Adhkar Consistency',
      subtitle: 'Track your daily completion of Morning vs. Evening Adhkar across the past week',
      morningLabel: 'Morning Adhkar',
      eveningLabel: 'Evening Adhkar',
      morningAvg: 'Morning Avg',
      eveningAvg: 'Evening Avg',
      activeDays: 'Active Days',
      todayTag: 'Today',
      emptyHint: 'Complete Morning or Evening Adhkar today to build your 7-day consistency streak.',
      completedTooltip: '{done} of {total} ({pct}%)',
    },
    streak: {
      title: 'Daily Adhkar Streak',
      daySingular: 'day streak',
      daysPlural: 'days streak',
      bestLabel: 'Best Streak',
      todayProgressLabel: 'Today’s Goal',
      dailyGoalLabel: 'Daily Adhkar Goal',
      todayBarLabel: 'Goal Completion',
      todayShort: 'Today',
      statusCompleted: 'Masha’Allah! You completed today’s Adhkar goal and extended your streak.',
      statusKeepGoing: 'Complete {rem} more adhkar today to keep your {streak}-day streak alive.',
      statusStartToday: 'Complete {goal} adhkar today to start your consistency streak.',
    },
    dailySpotlight: {
      onThisDay: 'On This Day in History',
      figureOfDay: 'Islamic Figure of the Day',
      benefitOfDay: 'Daily Benefit',
      legacyLabel: 'Legacy & Impact',
      nextDayPreview: 'Next Day',
      todayLabel: 'Today',
      exploreLibrary: 'Open Siyar & Wisdom Directory',
    },
    adhkar: {
      searchPlaceholder: 'Search adhkar...',
      emptySearchTitle: 'No matching adhkar found',
      emptySearchBody: 'Try a different search term or reset your filter.',
      emptyFavTitle: 'No favorites saved yet',
      emptyFavBody: 'Tap the heart icon on any dhikr or dua to save it here.',
      repeatLabel: 'Repeat',
      remainingOf: '{rem} left of {total}',
      doneLabel: 'Counted',
      completedMessage: 'Completed, Alhamdulillah',
      playRecitation: 'Listen',
      stopRecitation: 'Stop',
      loadingRecitation: 'Loading...',
      recitationError: 'Could not generate audio recitation right now.',
      journalBtn: 'Journal',
      voiceLabel: 'Authentic Human Reciter',
      voiceAlDurahim: 'Sh. Al-Durahim',
      voiceAlafasy: 'Sh. Al-Afasy',
      voiceHusary: 'Sh. Al-Husary',
      voiceMinshawi: 'Sh. Al-Minshawi',
    },
    journal: {
      modalTitle: 'Dhikr Journal & Reflections',
      subtitle: 'Record personal reflections or notes on this Dhikr, organized by date',
      dateLabel: 'Date',
      noteLabel: 'Your reflection for this date',
      notePlaceholder: 'Write a personal reflection, gratitude note, or intention for this Dhikr...',
      saveBtn: 'Save Entry',
      updateBtn: 'Update Entry',
      savedFeedback: 'Reflection saved for this date',
      historyTitle: 'Saved entries for this Dhikr',
      emptyHistory: 'No journal entries saved for this Dhikr yet.',
      editBtn: 'Edit',
      deleteBtn: 'Delete',
    },
    duas: {
      heading: 'Authentic Supplications (Ad’iyah)',
      subheading: 'Curated Quranic and Prophetic supplications with search and favorites',
      filterAll: 'All',
      filterQuranic: 'Quranic Duas',
      filterProphetic: 'Prophetic Duas',
      filterFavorites: 'Favorites',
      searchPlaceholder: 'Search supplications...',
      quranicTag: 'Quranic Dua',
      propheticTag: 'Prophetic Dua',
      emptyTitle: 'No matching supplications',
      emptyBody: 'Try adjusting your search or filter.',
    },
    quran: {
      heading: 'The Holy Quran (Warsh & Hafs) & Tafsirs',
      subheading: 'Tap any Ayah to view its Arabic Tafsir alongside French and English translations',
      surahSearchPlaceholder: 'Search Surah name or number...',
      riwayahLabel: 'Recitation (Riwayah)',
      riwayahHafs: 'Hafs ‘an Asim',
      riwayahWarsh: 'Warsh ‘an Nafi’',
      tafsirLabel: 'Selected Tafsir',
      mushafMode: 'Mushaf View',
      studyMode: 'Ayah & Tafsir',
      meccan: 'Meccan',
      medinan: 'Medinan',
      ayahsCount: '{n} Ayahs',
      bismillah: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
      loadingSurah: 'Loading Surah, Tafsir, and translations...',
      errorLoading: 'Could not load the full Surah right now.',
      offlineNotice: 'Showing offline cached Surah text.',
      warshFallbackNotice: 'Warsh text is temporarily unavailable for this Surah; displaying Uthmani script.',
      selectedAyahTafsir: 'Tafsir & Meaning of Ayah {n}',
      tapAyahHint: 'Click or tap any Ayah to open its Tafsir with French & English translations',
      markReadInWird: 'Log in Today’s Wird (+1 page)',
      markedInWird: 'Added 1 page to Today’s Wird',
      prevSurah: 'Previous Surah',
      nextSurah: 'Next Surah',
      prevAyah: 'Previous Ayah',
      nextAyah: 'Next Ayah',
      juzLabel: 'Juz',
      pageLabel: 'Page',
      tafsirSectionTitle: 'Arabic Tafsir',
      frenchTranslationLabel: 'French Translation',
      englishTranslationLabel: 'English Translation',
      translationToggleLabel: 'Translations',
      transOff: 'On Ayah Click',
      transFrEn: 'Show FR + EN',
    },
    prayers: {
      heading: 'Prayer Times, Location & Traveler Mode',
      subheading: 'Live daily timings via GPS or city selection with Qibla compass and Qasr travel rulings',
      locationLabel: 'Current Location',
      detectGpsBtn: 'Detect GPS Location',
      detectingGps: 'Locating...',
      gpsDetectedLabel: 'GPS Coordinates',
      gpsError: 'Could not detect GPS location; please pick a city.',
      selectCity: 'Select City',
      travelerModeTitle: 'Traveler Mode (Qasr & Jam’ Guidance)',
      travelerModeSubtitle: 'Automatically displays shortened 2-rak’ah prayers and combining guidance',
      travelerActive: 'Traveler Mode On',
      residentMode: 'Resident',
      nextPrayerLabel: 'Next Prayer',
      remainingTime: 'In',
      qiblaLabel: 'Qibla Bearing',
      qiblaDegrees: 'degrees from North',
      rakatResident: '{n} rak’ahs',
      rakatShortened: '2 rak’ahs (Qasr) instead of 4',
      combineHintDhuhrAsr: 'May be combined: Dhuhr + Asr',
      combineHintMaghribIsha: 'May be combined: Maghrib + Isha',
      alertEnabled: 'Alert On',
      alertMuted: 'Muted',
      loadingTimes: 'Calculating prayer times...',
      errorTimes: 'Could not load prayer timings right now.',
      methodAlgeria: 'Algerian Ministry of Religious Affairs',
      prayerNames: {
        Fajr: 'Fajr',
        Sunrise: 'Sunrise',
        Dhuhr: 'Dhuhr',
        Asr: 'Asr',
        Maghrib: 'Maghrib',
        Isha: 'Isha',
      },
    },
    library: {
      heading: 'Biographies, Companions, History & Daily Benefits',
      subheading: 'Browse scholars’ biographies, Companions around the Prophet ﷺ, historic milestones, and daily benefits',
      tabSiyar: 'Siyar & Biographies',
      tabSahabah: 'Companions ﷺ',
      tabHistory: 'On This Day',
      tabBenefits: 'Daily Benefits',
      searchPlaceholder: 'Search scholars, companions, events, or benefits...',
      keyWorksLabel: 'Key Works & Deeds',
      legacyLabel: 'Legacy & Lesson',
      evidenceLabel: 'Evidence',
      actionTipLabel: 'Practical Step',
      emptyResults: 'No matching entries found in this section.',
    },
    worship: {
      quranTitle: 'Daily Quran Wird',
      quranSubtitle: 'Track your daily Quran reading by pages and Juz',
      pagesToday: 'Pages read today',
      dailyGoalPages: 'Daily goal (pages)',
      juzProgress: 'Daily goal progress',
      addPage: '+ 1 page',
      addFivePages: '+ 5 pages',
      resetPages: 'Reset',
      fridayKahf: 'Friday Reminder: Read Surah Al-Kahf and send blessings upon the Prophet ﷺ',
      nawafilTitle: 'Sunnah Rawatib & Nawafil',
      nawafilSubtitle: 'Daily voluntary prayer tracker backed by authentic Hadiths',
      rawatibSection: 'The 12 Daily Sunnah Rawatib',
      nawafilSection: 'Recommended Voluntary Prayers & Acts',
      rawatibCompleted: 'Completed today',
      hadithEvidence: 'Hadith Evidence',
      markDone: 'Complete',
      doneToday: 'Done Today',
    },
    tasbeeh: {
      electronicMode: 'Electronic Tasbeeh',
      traditionalMode: 'Traditional Bead Misbaha',
      electronicTitle: 'Digital Electronic Tasbeeh',
      traditionalTitle: 'Traditional Tactile Bead Misbaha',
      electronicThemeLabel: 'Electronic Theme',
      beadThemeLabel: 'Bead Material Theme',
      totalLifetime: 'Lifetime total',
      cyclesCompleted: 'Completed cycles',
      targetLabel: 'Target',
      openTarget: 'Open',
      presetsTitle: 'Authentic Tasbeeh Phrases',
      customBtn: 'Custom Dhikr',
      customInputLabel: 'Enter your custom dhikr phrase',
      customInputPlaceholder: 'e.g. Ya Hayyu Ya Qayyum...',
      customVirtue: 'Custom dhikr — Hearts find peace in the remembrance of Allah',
      tapToSlide: 'Tap the Misbaha to slide the next bead along the cord',
      beadLabel: 'Bead',
      autoSaveNote: 'Both electronic and bead Tasbeeh counts are saved locally.',
    },
    race: {
      heading: 'Compete in Good — Dhikr Leaderboard',
      subheading: '"So for this let the competitors compete" — Encourage one another in consistent remembrance of Allah',
      verseBanner: '"Race toward forgiveness from your Lord" (Quran 57:21)',
      signInPromptTitle: 'Join the Dhikr Leaderboard',
      signInPromptBody: 'Sign in with Google to appear among participants and sync your Tasbeeh progress across devices.',
      signInGoogleBtn: 'Sign in with Google to Join',
      signOutBtn: 'Sign Out',
      yourProfileTitle: 'Your Race Card',
      displayNameLabel: 'Public Display Name',
      cityLabel: 'City / Region',
      phraseLabel: 'Favorite Dhikr Phrase',
      publicVisibilityLabel: 'Show my entry on the public leaderboard',
      saveProfileBtn: 'Save & Sync Score',
      savingBtn: 'Saving...',
      syncTasbeehBtn: 'Sync Local Tasbeeh ({n})',
      quickAdd33: '+ 33 Dhikr',
      quickAdd100: '+ 100 Dhikr',
      yourRankLabel: 'Your Rank',
      totalScoreLabel: 'Total Dhikr',
      todayScoreLabel: 'Today',
      participantsTitle: 'Top Contributors in Remembrance',
      participantsCount: '{n} participants',
      emptyLeaderboard: 'Be the first participant to join this blessed race!',
      dhikrUnit: 'dhikr',
      youBadge: 'You',
      syncSuccess: 'Your score has been synced to the leaderboard.',
    },
    reminders: {
      periodicTitle: 'Periodic Dhikr Reminders',
      periodicSubtitle: 'Receive gentle dhikr reminders while browsing or working',
      enabledBtn: 'Reminders On',
      enableBtn: 'Enable Reminders',
      frequencyLabel: 'Reminder Interval',
      everyMinutes: 'Every {m} min',
      everyHour: 'Every 1 hour',
      everyTwoHours: 'Every 2 hours',
      morningAlert: 'Morning Adhkar Alert',
      eveningAlert: 'Evening Adhkar Alert',
      duhaAlert: 'Duha Prayer Alert',
      duhaAutoLabel: 'Auto (20 min after Sunrise)',
      duhaManualLabel: 'Custom time',
      duhaEffectiveLabel: 'Scheduled today',
      duhaToastBody: 'It is the blessed time for Duha prayer — pray at least two rak’ahs as charity for every joint.',
      duhaToastSource: 'Duha Prayer',
      quranWirdAlert: 'Daily Quran Wird Reminder',
      quranWirdGoalBadge: 'Usual daily goal: {goal} pages · {done} read today',
      quranWirdGoalCompleted: 'Masha’Allah, daily goal completed ({done}/{goal} pages)',
      quranWirdGoalSelectorLabel: 'Usual goal (pages)',
      quranWirdPagesUnit: '{n} pp',
      quranWirdToastSource: 'Daily Quran Wird',
      quranWirdToastBody: 'Time for your daily Quran reading — your usual goal is {goal} pages ({remaining} remaining today).',
      quranWirdToastDoneBody: 'Daily Quran Wird time — you have already reached your {goal}-page goal today, Alhamdulillah.',
      quranWirdTestBtn: 'Test Alert',
      sunriseBirdsAlert: 'Sunrise Birds Chirping Alert',
      sunriseBirdsSubtitle: 'Natural morning birdsong at Sunrise to wake your heart for Adhkar & Duha',
      sunriseBirdsTestBtn: 'Test Birds Sound',
      sunriseBirdsToastSource: 'Blessed Sunrise',
      sunriseBirdsToastBody: 'A new morning dawns — remember Allah abundantly and prepare for Duha prayer.',
      fridayAlert: 'Friday & Surah Al-Kahf Reminder',
      fridaySubtitle: 'Weekly alert every Friday for Surah Al-Kahf, abundant Salawat, and the Hour of Acceptance',
      fridayTestBtn: 'Test Friday Alert',
      fridayToastSource: 'Blessed Jumu’ah',
      fridayToastBody: 'Blessed Friday: recite Surah Al-Kahf, head early to Jumu’ah, and send abundant blessings upon Prophet Muhammad ﷺ.',
      fridayHourAlert: 'Friday Hour of Response Alert',
      fridayHourSubtitle: 'Final hour before Friday Maghrib — the golden window when supplications are answered',
      fridayHourTestBtn: 'Friday Hour Dua',
      fridayHourToastSource: 'Friday Hour of Response',
      fridayHourToastBody: 'The blessed final hour before Friday Maghrib has arrived! Raise your hands in sincere Dua — no believer asks Allah for good in this hour except He grants it.',
      rainReminderAlert: 'Rain Supplication Reminder',
      rainReminderSubtitle: 'Automatic reminder when live rain is detected in your city with the Sunnah Rain Dua',
      rainReminderTestBtn: 'Test Rain Dua',
      rainToastSource: 'Rain Supplication',
      rainToastBody: '« Allahumma sayyiban nafi’an » (O Allah, make it a beneficial rain) — Dua during rainfall is answered.',
      soundProfileLabel: 'Alert Sound Style',
      soundProfileBirds: 'Birds Chirping',
      soundProfileChime: 'Soft Chime',
      soundProfileBell: 'Mosque Tone',
      timeLabel: 'Time',
      activeState: 'Active',
      pausedState: 'Paused',
      chimeLabel: 'Reminder Chime',
      chimeOn: 'On',
      chimeOff: 'Muted',
      testNow: 'Remind Me Now',
      browserTitle: 'Browser Notifications',
      browserSubtitle: 'Receive alerts even when using other tabs',
      permGranted: 'Browser notifications are granted and active.',
      permDefault: 'Allow browser notifications to receive automatic morning, evening, and periodic alerts.',
      permDenied: 'Browser notifications are currently blocked in browser settings.',
      permUnsupported: 'System notifications are unsupported here; alerts appear inside the app.',
      allowNotifications: 'Allow Notifications',
      quoteFooter: '"Verily, in the remembrance of Allah do hearts find rest."',
      toastHeader: 'Dhikr Reminder',
      toastDone: 'Completed',
    },
    drawer: {
      title: 'App Controls, Settings & Themes',
      subtitle: 'Configure language, Arabic font, brightness, Android comfort mode & themes',
      languageTitle: 'App Language',
      themesTitle: 'Curated Themes',
      dayLabel: 'Light',
      nightLabel: 'Dark',
      fontSizeTitle: 'Arabic Script Size',
      fontSizes: { sm: 'Small', md: 'Medium', lg: 'Large', xl: 'Extra Large' },
      soundTitle: 'Gentle Acoustic Feedback',
      soundSubtitle: 'Soft click for Tasbeeh and harmonic chime for reminders',
      soundOn: 'Enabled',
      soundOff: 'Muted',
      quranNightModeTitle: 'Quran Night Reading Mode',
      quranNightModeSubtitle: 'Eye-friendly dark background with dimmed text for Quran pages',
      quranNightModeOn: 'On',
      quranNightModeOff: 'Off',
      openRemindersBtn: 'Open Reminder & Notification Settings',
    },
    pwa: {
      offlineTitle: 'You are currently offline',
      offlineBody: 'Adhkar, Duas, Tasbeeh, and your cached Surahs and prayer timings remain fully available.',
      installBtn: 'Install App',
      installDrawerTitle: 'Offline Access & Install',
      installDrawerSubtitle: 'Core assets and saved data are cached locally so you can use the app offline.',
      installedLabel: 'App installed & offline-ready',
      iosGuideTitle: 'Install on iPhone or iPad',
      iosGuideStep1: 'Tap the Share icon in the Safari toolbar.',
      iosGuideStep2: 'Choose "Add to Home Screen".',
    },
    footer: {
      dedicationMain: 'Designed by Khalil Maalem · Sadaqah Jariyah for the souls of his parents Abdallah & Abdelkrim and every member of the Maalem family in Tebessa, men and women',
      dedicationDua: 'May Allah have mercy on Abdallah & Abdelkrim, grant them highest Paradise, bless every member of the Maalem family in Tebessa—men and women—and accept this deed',
    },
  },
};

export function formatTebessaDates(lang: Language): {
  hijri: string;
  gregorian: string;
  hijriMonthDayKey: string;
  isFriday: boolean;
} {
  const now = new Date();
  const timeZone = 'Africa/Algiers';

  let hijri = '';
  let hijriMonthDayKey = '1-1';

  try {
    const localeCode =
      lang === 'ar'
        ? 'ar-DZ-u-ca-islamic-umalqura-nu-latn'
        : lang === 'fr'
          ? 'fr-FR-u-ca-islamic-umalqura-nu-latn'
          : 'en-US-u-ca-islamic-umalqura-nu-latn';

    hijri = new Intl.DateTimeFormat(localeCode, {
      timeZone,
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(now);

    const parts = new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura-nu-latn', {
      timeZone,
      month: 'numeric',
      day: 'numeric',
    }).formatToParts(now);

    const mPart = parts.find((p) => p.type === 'month')?.value || '1';
    const dPart = parts.find((p) => p.type === 'day')?.value || '1';
    hijriMonthDayKey = `${mPart}-${dPart}`;
  } catch {
    hijri = now.toLocaleDateString('fr-FR');
  }

  const gregLocale =
    lang === 'ar'
      ? 'ar-DZ-u-nu-latn'
      : lang === 'fr'
        ? 'fr-FR'
        : 'en-GB';

  const gregorian = new Intl.DateTimeFormat(gregLocale, {
    timeZone,
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(now);

  const weekdayEn = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
  }).format(now);

  return {
    hijri: formatDigits(hijri),
    gregorian: formatDigits(gregorian),
    hijriMonthDayKey,
    isFriday: weekdayEn.toLowerCase().startsWith('fri'),
  };
}
