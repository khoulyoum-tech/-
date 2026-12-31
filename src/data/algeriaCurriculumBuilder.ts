export type EduLevelId = 'primary' | 'middle' | 'high';
export type EduTermId = 'term1' | 'term2' | 'term3';

export interface EduDefinitionItem {
  term: string;
  definition: string;
}

export interface EduLessonUnit {
  id: string;
  term: EduTermId;
  title: string;
  objectives: string;
  content: string;
  keyRule: string;
  definitions?: EduDefinitionItem[];
}

export interface TeacherLessonPrepSheet {
  competenceTerminale: string;
  composantes: string[];
  situationDepart: string;
  deroulementEtapes: Array<{ phase: string; duration: string; activities: string }>;
  valuesTargeted: string;
  teachingAids: string;
}

export interface TeacherProgramEntry {
  term: EduTermId;
  monthRange: string;
  weeks: string;
  unitNumber: number;
  unitTitle: string;
  lessonId: string;
  hourlyVolume: string;
  objectives: string[];
  pedagogicalNotes: string;
  prepSheet: TeacherLessonPrepSheet;
}

export interface EduExamPaper {
  id: string;
  term: EduTermId;
  kind: 'fard' | 'ikhtibar' | 'annal';
  title: string;
  duration: string;
  prompt: string;
  solution: string;
}

export interface EduQuizItem {
  id: string;
  term: EduTermId;
  question: string;
  options: string[];
  correctIdx: number;
  explanation: string;
}

export interface EduSubjectData {
  id: string;
  name: string;
  coefficient: number;
  lessons: EduLessonUnit[];
  teacherProgram: TeacherProgramEntry[];
  exams: EduExamPaper[];
  quizzes: EduQuizItem[];
  glossary?: EduDefinitionItem[];
}

export interface EduYearData {
  id: string;
  code: string;
  level: EduLevelId;
  titleAr: string;
  streamLabel: string;
  subjects: EduSubjectData[];
}

export const TERM_LABELS: Record<EduTermId, string> = {
  term1: 'الفصل الأول',
  term2: 'الفصل الثاني',
  term3: 'الفصل الثالث',
};

const TERM_MONTH_RANGES: Record<EduTermId, string> = {
  term1: 'سبتمبر – نوفمبر',
  term2: 'ديسمبر – فيفري',
  term3: 'مارس – ماي',
};

export interface LessonSeed {
  term: EduTermId;
  title: string;
  objectives?: string;
  content: string;
  keyRule: string;
  definitions?: EduDefinitionItem[];
}

export interface SubjectFullSeed {
  id: string;
  name: string;
  coefficient: number;
  lessons: LessonSeed[];
  exam1Prompt: string;
  exam1Sol: string;
  exam2Prompt: string;
  exam2Sol: string;
  annalPrompt: string;
  annalSol: string;
  quizQ: string;
  quizOpts: [string, string, string, string];
  quizCorrect: number;
  quizExplain: string;
  quiz2Q?: string;
  quiz2Opts?: [string, string, string, string];
  quiz2Correct?: number;
  quiz2Explain?: string;
}

function buildOfficialDefinitionsForLesson(
  yearId: string,
  subjectName: string,
  lesson: LessonSeed
): EduDefinitionItem[] {
  if (Array.isArray(lesson.definitions) && lesson.definitions.length > 0) {
    return lesson.definitions;
  }

  const cycleLabel = yearId.endsWith('ap')
    ? 'الطور الابتدائي'
    : yearId.endsWith('am')
      ? 'التعليم المتوسط'
      : 'التعليم الثانوي';

  const defs: EduDefinitionItem[] = [
    {
      term: `المفهوم المحوري — ${lesson.title}`,
      definition: `هو الأساس المعرفي الذي يدور حوله الدرس في مادة ${subjectName} (${cycleLabel} · ${yearId.toUpperCase()})، ويُعبَّر عنه بالضابط المعتمد: «${lesson.keyRule}».`,
    },
  ];

  if (subjectName.includes('رياضيات')) {
    defs.push(
      {
        term: 'المعطيات والمجهول (الوضعيات الرياضية)',
        definition:
          'المعطيات هي القيم والعلاقات الهندسية أو العددية المثبتة في نص التمرين، والمجهول هو المقدار المطلوب حسابه أو إثباته باستعمال الخواص والقوانين المعتمدة في المنهاج.',
      },
      {
        term: 'التحقق والبرهان الرياضي',
        definition:
          'الاستدلال المنطقي المتسلسل بالانتقال من الفرضيات إلى النتيجة مع تعليل كل خطوة بالخاصية أو المبرهنة المناسبة واحترام وحدات القياس.',
      }
    );
  } else if (subjectName.includes('عربية') || subjectName.includes('آداب')) {
    defs.push(
      {
        term: 'البناء الفكري واللغوي للنص',
        definition:
          'البناء الفكري يتناول الفكرة العامة والأفكار الأساسية والقيم المستخلصة، بينما يُعنى البناء اللغوي بالإعراب، الصرف، الصور البيانية، والمحسنات البديعية واتساق النص.',
      },
      {
        term: 'الوضعية الإدماجية والتعبير الكتابي',
        definition:
          'إنتاج نص مترابط يحترم النمط المطلوب (السردي، الوصفي، التفسيري، أو الحجاجي) مع توظيف المكتسبات القبلية وسلامة الرسم الإملائي وعلامات الوقف.',
      }
    );
  } else if (subjectName.includes('فيزي') || subjectName.includes('تكنولوجيا') || subjectName.includes('علوم')) {
    defs.push(
      {
        term: 'الفرضية والمنهج التجريبي',
        definition:
          'تفسير مؤقت قابل للاختبار لظاهرة علمية أو طبيعية، يُتحقق من صحته عبر الملاحظة، التجربة، وتحليل الوثائق والمنحنيات البيانية للوصول إلى نتيجة علمية دقيقة.',
      },
      {
        term: 'المقدار الفيزيائي / المصطلح العلمي',
        definition:
          'كل خاصية قابلة للقياس أو وصف الظواهر الحيوية والطبيعية باستخدام الرموز المعتمدة والوحدات الدولية الدقيقة في التعليم الجزائري.',
      }
    );
  } else if (subjectName.includes('إسلامية')) {
    defs.push(
      {
        term: 'الشاهد الشرعي والاستدلال',
        definition:
          'الاستشهاد الصحيح بالآية القرآنية أو الحديث النبوي الشريف المتصل بموضوع الدرس واستنباط الأحكام والعبر والسلوكات الإيمانية والأخلاقية منه.',
      },
      {
        term: 'المقصد التربوي والأحكام التكليفية',
        definition:
          'تحويل الفهم الشرعي إلى ممارسة عملية في العبادة والمعاملة وحفظ القيم في الأسرة والمجتمع وفق المرجعية الوطنية الوسطية.',
      }
    );
  } else if (subjectName.includes('تاريخ') || subjectName.includes('جغرافيا') || subjectName.includes('مدنية')) {
    defs.push(
      {
        term: 'الإطار الزمني والمكاني للحدث',
        definition:
          'تحديد التاريخ الدقيق والمجال الجغرافي والوثيقة التاريخية أو الخريطة لفهم السياق والربط بين الأسباب والنتائج الموضوعية.',
      },
      {
        term: 'المصطلح والشخصية التاريخية / المواطنة',
        definition:
          'تعريف المصطلحات السياسية والاقتصادية والجغرافية والأعلام الوطنية والعالمية بدقة منهجية وفق دليل البناء الاختباري الرسمي.',
      }
    );
  } else if (subjectName.includes('فلسفة')) {
    defs.push(
      {
        term: 'الإشكالية والموقف الفلسفي',
        definition:
          'صياغة السؤال الفلسفي المفتوح الذي يحتمل أطروحتين متقابلتين، مع عرض الحجج والبراهين الفلسفية والنقد والتركيب الموضوعي.',
      }
    );
  } else {
    defs.push({
      term: 'القاعدة التطبيقية المنهجية',
      definition: `توظيف المفاهيم والتراكيب اللغوية أو المعرفية الخاصة بدرس «${lesson.title}» في سياقات تواصلية سليمة وفق منهاج الجيل الثاني.`,
    });
  }

  return defs;
}

function expandLessonBody(
  yearId: string,
  subjectName: string,
  lesson: LessonSeed,
  unitNumber: number,
  defs: EduDefinitionItem[]
): string {
  const raw = lesson.content.trim();
  const defsSection = [
    `٠) المصطلحات والتعريفات الرسمية للوحدة ${unitNumber}:`,
    ...defs.map((d) => `• ${d.term}: ${d.definition}`),
  ].join('\n');

  if (raw.length >= 420 && raw.includes('\n\n')) {
    return `${defsSection}\n\n${raw}`;
  }

  const stageHint = yearId.endsWith('ap')
    ? 'الطور الابتدائي (برنامج الجيل الثاني — وزارة التربية الوطنية الجزائرية)'
    : yearId.endsWith('am')
      ? 'التعليم المتوسط (التدرج السنوي الرسمي لمناهج الجيل الثاني)'
      : 'التعليم الثانوي العام والتكنولوجي (المنهاج الرسمي للشعب)';

  // Extract sub-clauses from raw content so each component of the lesson gets its own explicit teaching bullet
  const rawParts = raw
    .split(/[،؛.\n]+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 6);

  const structuredBody =
    rawParts.length >= 2
      ? rawParts
          .map((part, pIdx) => `   ${['أ', 'ب', 'ج', 'د', 'هـ', 'و'][pIdx] || `${pIdx + 1}`}) ${part}.`)
          .join('\n')
      : `   أ) ${raw}`;

  const workedSection = (() => {
    if (subjectName.includes('رياضيات')) {
      return [
        `٣) أمثلة تطبيقية محلولة خطوة بخطوة:`,
        `• تحديد المعطيات والمطلوب في وضعية «${lesson.title}» وتسمية المجاهيل أو الأشكال بوضوح.`,
        `• كتابة العلاقة أو المبرهنة المرجعية: (${lesson.keyRule}) ثم التعويض العددي الدقيق مع احترام الأولوية في الحساب والوحدات.`,
        `• التحقق العكسي من النتيجة النهائية وصياغة الجواب في جملة رياضية تامة.`,
      ].join('\n');
    }
    if (subjectName.includes('عربية') || subjectName.includes('آداب')) {
      return [
        `٣) التحليل اللغوي والنصي التطبيقي (البناء الفكري واللغوي):`,
        `• البناء الفكري: قراءة السند قراءة واعية لاستخراج الفكرة العامة والأفكار الجزئية والقيم التربوية المتصلة بموضوع «${lesson.title}».`,
        `• البناء اللغوي: تحديد الظاهرة النحوية أو الصرفية أو البلاغية في الشواهد مع الإعراب الكامل للكلمات وفق القاعدة: (${lesson.keyRule}).`,
        `• الإنتاج الكتابي: تحرير فقرة منسجمة توظف مكتسبات الوحدة مع احترام النمط وعلامات الترقيم.`,
      ].join('\n');
    }
    if (subjectName.includes('فيزي') || subjectName.includes('علوم') || subjectName.includes('تكنولوجيا')) {
      return [
        `٣) المسعى التجريبي والتفسير العلمي المنهجي:`,
        `• الملاحظة وطرح المشكل العلمي حول «${lesson.title}» وصياغة الفرضية التفسيرية.`,
        `• تحليل البروتوكول التجريبي أو الوثائق المرفقة وتحديد المقادير الفيزيائية/الحيوية بوحداتها القانونية.`,
        `• الاستنتاج العلمي المؤكد بالتجربة: (${lesson.keyRule}).`,
      ].join('\n');
    }
    if (subjectName.includes('إسلامية')) {
      return [
        `٣) التحليل الشرعي والاستنباط التربوي:`,
        `• تلاوة أو قراءة النص الشرعي (الآية أو الحديث النبوي) وضبط مفرداته اللغوية والشرعية بدقة.`,
        `• استخراج الأحكام والفوائد والسلوكات العملية المرتبطة بـ «${lesson.title}».`,
        `• الربط بالواقع التربوي والوطني وترسيخ المقصد: (${lesson.keyRule}).`,
      ].join('\n');
    }
    if (subjectName.includes('تاريخ') || subjectName.includes('جغرافيا') || subjectName.includes('مدنية')) {
      return [
        `٣) منهجية معالجة الوثائق والخرائط:`,
        `• تقديم الوثيقة أو الخريطة (الطبيعة، المصدر، الإطار الزمني والمكاني) لدرس «${lesson.title}».`,
        `• تحليل الأسباب والعوامل وتصنيف النتائج المباشرة وغير المباشرة في جدول منهجي.`,
        `• الخروج بالاستنتاج العام المثبت للمفاهيم: (${lesson.keyRule}).`,
      ].join('\n');
    }
    return [
      `٣) التطبيق الموجه والتثبيت المنهجي:`,
      `• دراسة المثال النموذجي المتعلق بـ «${lesson.title}» وتفكيك بنيته الأساسية.`,
      `• مقارنة الحالات الاعتيادية بالحالات الاستثنائية الواردة في الكتاب المدرسي.`,
      `• تثبيت القاعدة الذهبية للوحدة: (${lesson.keyRule}).`,
    ].join('\n');
  })();

  const objLine =
    lesson.objectives ||
    `تمكين تلميذ السنة ${yearId.toUpperCase()} من التحكم الكامل في جميع عناصر «${lesson.title}» وتطبيقها في الفروض والاختبارات.`;

  const commonMistakes = subjectName.includes('رياضيات')
    ? 'الخلط بين الوحدات، نسيان إشارة السالب أو أقواس الأولوية، أو كتابة النتيجة دون خطوات التعليل والبرهان.'
    : subjectName.includes('عربية') || subjectName.includes('آداب')
      ? 'الإعراب التقديري غير المعلّل، الخروج عن النمط النصي المطلوب، أو إغفال التوظيف الدقيق للقواعد المدروسة.'
      : subjectName.includes('فيزي') || subjectName.includes('علوم') || subjectName.includes('تكنولوجيا')
        ? 'إهمال الوحدة الدولية بجانب المقدار، القفز إلى النتيجة دون قراءة الوثائق، أو صياغة استنتاج ناقص.'
        : 'الخلط بين المصطلحات المتقاربة، الاقتصار على الحفظ الآلي دون فهم، أو إغفال الشاهد والمثال الدقيق.';

  return [
    defsSection,
    `١) بطاقة الوحدة والتمهيد (الوحدة ${unitNumber} — الدرس ${unitNumber} · ${TERM_LABELS[lesson.term]}):\n• عنوان الدرس المقرر: ${lesson.title}\n• البرنامج والمستوى: مادة ${subjectName} — ${stageHint}\n• الهدف التعلمي: ${objLine}`,
    `٢) الشرح التفصيلي الكامل لمحتوى الدرس (كما في البرنامج المدرسي):\n${raw}\n\n• تفصيل المحاور والعناصر الأساسية المطلوب استيعابها وحفظها في هذا الدرس:\n${structuredBody}`,
    workedSection,
    `٤) الخلاصة الشاملة والقاعدة المركزية:\n• ${lesson.keyRule}`,
    `٥) تمارين تطبيقية محلولة وتقويم مباشر (نموذج الفرض والاختبار):\n• التمرين ١ (فهم واسترجاع): عرّف بأسلوبك المفهوم الأساسي في «${lesson.title}»، واذكر عنصرين رئيسيين من محاور الدرس.\n  ← عناصر الإجابة النموذجية: تحديد المفهوم المعتمد في الوحدة (${defs[0]?.term || lesson.title}) مع ربطه بالقاعدة: ${lesson.keyRule}.\n• التمرين ٢ (تطبيق وإدماج): أنجز مثالاً تطبيقياً متكاملاً على «${lesson.title}» مبرزاً خطوات التحليل والاستدلال حتى النتيجة.\n  ← عناصر الإجابة النموذجية: عرض المعطيات بوضوح، تطبيق القاعدة الرسمية خطوة بخطوة، وصياغة استنتاج سليم ومنظم.`,
    `٦) تنبيهات الأستاذ وأخطاء شائعة يجب تفاديها:\n• ${commonMistakes}\n• نصيحة المراجعة الذكية: أعد كتابة القاعدة المركزية والمصطلحات الجديدة في بطاقة مراجعة، ثم حل تمرينين بدون النظر إلى الحل.`,
  ].join('\n\n');
}

function buildTeacherPrepSheet(
  yearId: string,
  subjectName: string,
  lesson: EduLessonUnit,
  idx: number
): TeacherLessonPrepSheet {
  const levelName = yearId.endsWith('ap')
    ? 'التعليم الابتدائي'
    : yearId.endsWith('am')
      ? 'التعليم المتوسط'
      : 'التعليم الثانوي';

  const competenceTerminale = `في نهاية المقطع ${idx + 1} من مادة ${subjectName} (${levelName} · ${yearId.toUpperCase()})، يكون المتعلم قادراً على حل وضعيات مشكلة إدماجية بتوظيف مفاهيم «${lesson.title}» والقاعدة: ${lesson.keyRule}.`;

  const composantes = [
    `التعرف على المفاهيم والتعريفات الأساسية المرتبطة بـ «${lesson.title}» وتمييزها بدقة.`,
    `استثمار المعارف المكتسبة والمصطلحات المقررة في وضعيات تطبيقية وتمارين منهجية.`,
    `التحقق من صحة الحلول وبناء استنتاجات علمية أو لغوية سليمة وفق سلم التنقيط الرسمي.`,
  ];

  const situationDepart = `يُطرح في بداية الحصة إشكال تعليمي من واقع المتعلم أو سند من الكتاب المدرسي يتطلب توظيف معارف «${lesson.title}» لتحفيز التلاميذ على الفهم والاكتشاف والتفكير النقدي.`;

  const deroulementEtapes: TeacherLessonPrepSheet['deroulementEtapes'] = [
    {
      phase: '١. مرحلة الانطلاق (تثبيت المكتسبات والوضعية المشكلة)',
      duration: '١٠ دقائق',
      activities: `مراجعة سريعة للدرس السابق، طرح الوضعية الانطلاقية لدرس «${lesson.title}»، واستخراج التصورات الأولية للمتعلمين وتدوينها على السبورة.`,
    },
    {
      phase: '٢. مرحلة بناء التعلمات وإرساء الموارد',
      duration: '٣٠ دقيقة',
      activities: `تحليل السندات والوثائق / التجارب، استخلاص التعريفات والمفاهيم الرسمية، ثم صياغة القاعدة المركزية بمشاركة التلاميذ: «${lesson.keyRule}».`,
    },
    {
      phase: '٣. مرحلة الاستثمار والتقويم التكويني',
      duration: '١٥ دقيقة',
      activities: `إنجاز تمرين تطبيقي مباشر فردياً أو ثنائياً، التصحيح الجماعي الفوري على السبورة، وتصويب الأخطاء الشائعة مع إسناد وظيفة منزلية تعزيزية.`,
    },
  ];

  return {
    competenceTerminale,
    composantes,
    situationDepart,
    deroulementEtapes,
    valuesTargeted: `الاعتزاز بالهوية الوطنية، الدقة والأمانة العلمية، العمل التشاركي، والمثابرة الدراسية وفق المنهاج الجزائري.`,
    teachingAids: `الكتاب المدرسي الرسمي لـ ${yearId.toUpperCase()}، السبورة التفاعلية، الدفتر اليومي، سندات وبطاقات عمل موجهة.`,
  };
}

function buildTeacherProgram(
  yearId: string,
  subjectName: string,
  lessons: EduLessonUnit[]
): TeacherProgramEntry[] {
  const termWeekOffsets: Record<EduTermId, number> = {
    term1: 1,
    term2: 12,
    term3: 23,
  };
  const termCounts: Record<EduTermId, number> = { term1: 0, term2: 0, term3: 0 };

  return lessons.map((lesson, idx) => {
    const orderInTerm = termCounts[lesson.term]++;
    const startW = termWeekOffsets[lesson.term] + orderInTerm * 3;
    const endW = startW + 2;
    const hours =
      subjectName.includes('رياضيات') || subjectName.includes('عربية')
        ? '٦ ساعات أسبوعياً (١٢–١٥ ساعة للوحدة)'
        : '٣ – ٤ ساعات أسبوعياً (٦–٩ ساعات للوحدة)';
    return {
      term: lesson.term,
      monthRange: TERM_MONTH_RANGES[lesson.term],
      weeks: `الأسبوع ${startW} إلى ${endW}`,
      unitNumber: idx + 1,
      unitTitle: lesson.title,
      lessonId: lesson.id,
      hourlyVolume: hours,
      objectives: [
        lesson.objectives,
        `تقويم تكويني وإدماج مرحلي لمكتسبات الوحدة ${idx + 1} في مستوى ${yearId.toUpperCase()}.`,
      ],
      pedagogicalNotes: `التركيز في هذا المقطع على التدرج من الوضعية الانطلاقية إلى الإدماج الكلي، وتثبيت: ${lesson.keyRule}`,
      prepSheet: buildTeacherPrepSheet(yearId, subjectName, lesson, idx),
    };
  });
}

export function buildFullSubject(yearId: string, s: SubjectFullSeed): EduSubjectData {
  const quizzes: EduQuizItem[] = [
    {
      id: `${yearId}-${s.id}-q1`,
      term: 'term1',
      question: s.quizQ,
      options: s.quizOpts,
      correctIdx: s.quizCorrect,
      explanation: s.quizExplain,
    },
  ];
  if (s.quiz2Q && s.quiz2Opts && typeof s.quiz2Correct === 'number' && s.quiz2Explain) {
    quizzes.push({
      id: `${yearId}-${s.id}-q2`,
      term: 'term2',
      question: s.quiz2Q,
      options: s.quiz2Opts,
      correctIdx: s.quiz2Correct,
      explanation: s.quiz2Explain,
    });
  }

  const glossaryMap = new Map<string, EduDefinitionItem>();
  const builtLessons: EduLessonUnit[] = s.lessons.map((l, idx) => {
    const defs = buildOfficialDefinitionsForLesson(yearId, s.name, l);
    defs.forEach((d) => {
      if (!glossaryMap.has(d.term)) glossaryMap.set(d.term, d);
    });
    return {
      id: `${yearId}-${s.id}-l${idx + 1}`,
      term: l.term,
      title: l.title,
      objectives:
        l.objectives ||
        `فهم شامل لمفاهيم «${l.title}» وتطبيقها بدقة في التمارين والفروض الفصلية وفق المنهاج الجزائري.`,
      content: expandLessonBody(yearId, s.name, l, idx + 1, defs),
      keyRule: l.keyRule,
      definitions: defs,
    };
  });

  const term1Lessons = builtLessons.filter((l) => l.term === 'term1');
  const term2Lessons = builtLessons.filter((l) => l.term === 'term2');
  const term3Lessons = builtLessons.filter((l) => l.term === 'term3');
  const t1Lead = term1Lessons[0] ?? builtLessons[0];
  const t2Lead = term2Lessons[0] ?? builtLessons[Math.min(1, builtLessons.length - 1)];
  const t3Lead = term3Lessons[0] ?? builtLessons[builtLessons.length - 1];

  // Auto-add extra term-based interactive questions so students have rich periodic practice
  if (quizzes.length < 3 && t2Lead && t3Lead) {
    quizzes.push({
      id: `${yearId}-${s.id}-q-auto-t2`,
      term: 'term2',
      question: `في محور «${t2Lead.title}» ضمن مادة ${s.name}، ما القاعدة الذهبية المعتمدة؟`,
      options: [
        t2Lead.keyRule,
        'تجاهل المعطيات المذكورة في السند والاكتفاء بالحفظ الآلي',
        'الانتقال للنتيجة النهائية مباشرة دون تعليل أو منهجية',
        'استعمال قوانين مادة أخرى دون ربطها بالدرس',
      ],
      correctIdx: 0,
      explanation: `الضابط الرسمي في درس «${t2Lead.title}» هو: ${t2Lead.keyRule}`,
    });
  }
  if (quizzes.length < 4 && t3Lead) {
    quizzes.push({
      id: `${yearId}-${s.id}-q-auto-t3`,
      term: 'term3',
      question: `لتحقيق العلامة الكاملة في الوضعية الإدماجية لدرس «${t3Lead.title}»، أي منهجية أصح؟`,
      options: [
        'تحليل السند، توظيف القاعدة المعتمدة، والتحقق من انسجام الإجابة ووحداتها',
        'كتابة الإجابة دون مراجعة أو ربط بالمطلوب',
        'الاكتفاء بعنوان الدرس فقط',
        'إهمال خطوات البرهان والتعليل',
      ],
      correctIdx: 0,
      explanation: `تقييم الكفاءة في مادة ${s.name} يعتمد على شبكة المعايير: الوجاهة، الاستعمال السليم لأدوات المادة، الانسجام، والإتقان.`,
    });
  }

  const exams: EduExamPaper[] = [
    {
      id: `${yearId}-${s.id}-ex1`,
      term: 'term1',
      kind: 'fard',
      title: `الفرض المحروس الأول (الفصل الأول) — ${s.name}`,
      duration: '١ ساعة',
      prompt: s.exam1Prompt,
      solution: s.exam1Sol,
    },
    ...(t1Lead
      ? [
          {
            id: `${yearId}-${s.id}-ik1`,
            term: 'term1' as EduTermId,
            kind: 'ikhtibar' as const,
            title: `الاختبار الفصلي الأول (شامل مع سلم التنقيط) — ${s.name}`,
            duration: '١ ساعة و٣٠ د',
            prompt: `الموضوع الشامل للفصل الأول:\n• التمرين الأول (٦ ن): عرّف بدقة المفهوم الأساسي في درس «${t1Lead.title}» مع مثال تطبيقي.\n• التمرين الثاني (٦ ن): وظّف القاعدة «${t1Lead.keyRule}» في حل وضعية تعليمية من المحور الأول.\n• الوضعية الإدماجية (٨ ن): اربط معارف الفصل الأول (${term1Lessons.map((x) => x.title).slice(0, 3).join('، ')}) لتقديم تحليل متماسك ومنظم.`,
            solution: `عناصر الإجابة وسلم التنقيط:\n١) ضبط التعريف الصحيح لمحور «${t1Lead.title}» مع مثال سليم (٦ ن).\n٢) تطبيق القاعدة المعتمدة «${t1Lead.keyRule}» مع احترام خطوات الحل (٦ ن).\n٣) الوضعية الإدماجية: احترام المنهجية، سلامة اللغة، الربط بالمعارف القبلية، ووضوح الاستنتاج (٨ ن).`,
          },
        ]
      : []),
    ...(t2Lead
      ? [
          {
            id: `${yearId}-${s.id}-fd2`,
            term: 'term2' as EduTermId,
            kind: 'fard' as const,
            title: `فرض المراقبة الدورية (الفصل الثاني) — ${s.name}`,
            duration: '١ ساعة',
            prompt: `التمرين الأول (١٠ ن): انطلاقاً من درس «${t2Lead.title}»، اشرح الخطوات المنهجية لتطبيق القاعدة في مسألة واقعية.\nالتمرين الثاني (١٠ ن): قدّم مثالين مختلفين يؤكدان صحة الضابط «${t2Lead.keyRule}» ثم صحّح خطأً شائعاً يقع فيه التلاميذ.`,
            solution: `الحل النموذجي:\n• التمرين الأول: تحديد المعطيات، اختيار القانون/القاعدة المناسبة لدرس «${t2Lead.title}»، ثم التعليل الدقيق (١٠ ن).\n• التمرين الثاني: مثالان صحيحان ومتكاملان مع بيان سبب الخطأ الشائع وطريقة تجنّبه (١٠ ن).`,
          },
        ]
      : []),
    {
      id: `${yearId}-${s.id}-ex2`,
      term: 'term2',
      kind: 'ikhtibar',
      title: `الاختبار النموذجي للفصل الثاني — ${s.name}`,
      duration: '١ ساعة و٣٠ د',
      prompt: s.exam2Prompt,
      solution: s.exam2Sol,
    },
    ...(t3Lead
      ? [
          {
            id: `${yearId}-${s.id}-fd3`,
            term: 'term3' as EduTermId,
            kind: 'fard' as const,
            title: `الفرض الدوري للفصل الثالث — ${s.name}`,
            duration: '١ ساعة',
            prompt: `تمرين تقويمي (٢٠ ن): بالاعتماد على دروس الفصل الثالث (${term3Lessons.map((x) => x.title).slice(0, 3).join('، ') || t3Lead.title}):\n١) استخلص القاعدة الجوهرية من درس «${t3Lead.title}».\n٢) طبّق هذه القاعدة في وضعية إدماجية مركّبة مع التحقق من النتيجة النهائية.`,
            solution: `سلم التصحيح:\n١) القاعدة الجوهرية: «${t3Lead.keyRule}» (٨ ن).\n٢) التطبيق السليم وترابط الأفكار والوصول إلى نتيجة صحيحة ومعلّلة (١٢ ن).`,
          },
        ]
      : []),
    {
      id: `${yearId}-${s.id}-an1`,
      term: 'term3',
      kind: 'annal',
      title: `حوليات وتمارين شاملة محلولة — ${s.name}`,
      duration: '٢ ساعة',
      prompt: s.annalPrompt,
      solution: s.annalSol,
    },
  ];

  return {
    id: `${yearId}-${s.id}`,
    name: s.name,
    coefficient: s.coefficient,
    lessons: builtLessons,
    teacherProgram: buildTeacherProgram(yearId, s.name, builtLessons),
    glossary: Array.from(glossaryMap.values()),
    exams,
    quizzes,
  };
}
