import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Eye,
  EyeOff,
  FileText,
  GraduationCap,
  MessageCircle,
  MessageSquarePlus,
  Printer,
  RefreshCw,
  Search,
  Send,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';
import {
  ALGERIA_FULL_CURRICULUM,
  EduLevelId,
  EduTermId,
  TERM_LABELS,
} from '../data/algeriaCurriculumData';
import {
  AccessRole,
  EduAuthorRole,
  EduStage,
  ParentTeacherPostRecord,
  createParentTeacherPost,
  deleteParentTeacherPost,
  loadLocalRegisteredMember,
  subscribeToParentTeacherPosts,
} from '../firebase';
import { SectionDeveloperExtras } from './SectionDeveloperExtras';
import { CleanWebReaderHub, EDDIRASA_PRESETS } from './CleanWebReaderHub';

interface AlgeriaEducationViewProps {
  language: Language;
  firebaseUser: User | null;
  accessRole: AccessRole;
  onOpenAuth: () => void;
}

type EduMainTab = 'lessons' | 'teacher_program' | 'exams' | 'eddirasa' | 'teachers' | 'parents' | 'edu_chat';
type ExamKindFilter = 'all' | 'fard' | 'ikhtibar' | 'annal';

interface EduChatMsg {
  id: string;
  senderName: string;
  senderRole: 'teacher' | 'parent' | 'student';
  channel: 'teachers' | 'parents' | 'students' | 'general';
  level: 'primary' | 'middle' | 'secondary' | 'all';
  subject?: string;
  text: string;
  createdAt: string;
}

interface EduResultItem {
  id: string;
  studentCode: string;
  studentName: string;
  level: 'primary' | 'middle' | 'secondary';
  yearLabel: string;
  term: EduTermId;
  subject: string;
  score: number;
  outOf: number;
  teacherName: string;
  remark: string;
  publishedAt: string;
}

const LEVEL_TABS: { id: EduLevelId; label: string; sub: string }[] = [
  { id: 'primary', label: 'الطور الابتدائي', sub: '1AP – 5AP' },
  { id: 'middle', label: 'التعليم المتوسط', sub: '1AM – 4AM · BEM' },
  { id: 'high', label: 'التعليم الثانوي', sub: '1AS – 3AS · BAC' },
];

export const AlgeriaEducationView: React.FC<AlgeriaEducationViewProps> = ({
  language,
  firebaseUser,
  accessRole,
  onOpenAuth,
}) => {
  const isAr = language === 'ar';
  const [mainTab, setMainTab] = useState<EduMainTab>('lessons');
  const [selectedLevel, setSelectedLevel] = useState<EduLevelId>('middle');
  const [selectedYearId, setSelectedYearId] = useState<string>('4am');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  const [selectedTerm, setSelectedTerm] = useState<'all' | EduTermId>('all');
  const [expandedLessonId, setExpandedLessonId] = useState<string | null>(null);
  const [lessonSearch, setLessonSearch] = useState('');

  // Exams & Quizzes state
  const [examKindFilter, setExamKindFilter] = useState<ExamKindFilter>('all');
  const [visibleSolutions, setVisibleSolutions] = useState<Record<string, boolean>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [openPrepUnitId, setOpenPrepUnitId] = useState<string | null>(null);
  const [copiedPrepId, setCopiedPrepId] = useState<string | null>(null);

  // Teachers & Parents Firestore board (parent_teacher_posts)
  const [posts, setPosts] = useState<ParentTeacherPostRecord[]>([]);
  const [postStageFilter, setPostStageFilter] = useState<'all' | EduStage>('all');
  const [teacherPostStage, setTeacherPostStage] = useState<EduStage>('middle');
  const [teacherPostGrade, setTeacherPostGrade] = useState('4AM / BEM');
  const [teacherPostTitle, setTeacherPostTitle] = useState('');
  const [teacherPostBody, setTeacherPostBody] = useState('');
  const [teacherSubmitting, setTeacherSubmitting] = useState(false);
  const [teacherStatus, setTeacherStatus] = useState<string | null>(null);

  const [parentPostStage, setParentPostStage] = useState<EduStage>('middle');
  const [parentPostGrade, setParentPostGrade] = useState('4AM / BEM');
  const [parentPostTitle, setParentPostTitle] = useState('');
  const [parentPostBody, setParentPostBody] = useState('');
  const [parentSubmitting, setParentSubmitting] = useState(false);
  const [parentStatus, setParentStatus] = useState<string | null>(null);

  // Student Results (/api/edu/results)
  const [resultsList, setResultsList] = useState<EduResultItem[]>([]);
  const [resultsSearch, setResultsSearch] = useState('');
  const [loadingResults, setLoadingResults] = useState(false);
  const [resStudentCode, setResStudentCode] = useState('DZ-2026-01');
  const [resStudentName, setResStudentName] = useState('');
  const [resLevel, setResLevel] = useState<'primary' | 'middle' | 'secondary'>('middle');
  const [resYearLabel, setResYearLabel] = useState('4AM · BEM');
  const [resTerm, setResTerm] = useState<EduTermId>('term1');
  const [resSubject, setResSubject] = useState('الرياضيات');
  const [resScore, setResScore] = useState('16.5');
  const [resTeacherName, setResTeacherName] = useState('');
  const [resRemark, setResRemark] = useState('نتائج ممتازة ومشاركة فاعلة في القسم، واصل التفوق.');
  const [savingResult, setSavingResult] = useState(false);
  const [resultFeedback, setResultFeedback] = useState<string | null>(null);

  // Strictly Isolated Education Chat (/api/edu/chat — 100% separate from LiveSeatRoomView)
  const [eduChatMsgs, setEduChatMsgs] = useState<EduChatMsg[]>([]);
  const [eduChatChannel, setEduChatChannel] = useState<'all' | 'teachers' | 'parents' | 'students'>('all');
  const [eduChatSendChannel, setEduChatSendChannel] = useState<'teachers' | 'parents' | 'students' | 'general'>('general');
  const [eduChatRole, setEduChatRole] = useState<'teacher' | 'parent' | 'student'>('parent');
  const [eduChatLevel, setEduChatLevel] = useState<'primary' | 'middle' | 'secondary' | 'all'>('middle');
  const [eduChatSubject, setEduChatSubject] = useState('');
  const [eduChatSenderName, setEduChatSenderName] = useState('');
  const [eduChatText, setEduChatText] = useState('');
  const [sendingChat, setSendingChat] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const isPrivilegedMod =
    accessRole === 'developer' ||
    accessRole === 'tier1_developer' ||
    accessRole === 'tier2_developer' ||
    accessRole === 'super_admin' ||
    accessRole === 'moderator';

  useEffect(() => {
    const localMember = loadLocalRegisteredMember();
    const defaultName =
      firebaseUser?.displayName ||
      localMember?.displayName ||
      firebaseUser?.email?.split('@')[0] ||
      '';
    if (defaultName && !eduChatSenderName) {
      setEduChatSenderName(defaultName);
    }
    if (defaultName && !resTeacherName) {
      setResTeacherName(defaultName);
    }
  }, [firebaseUser, eduChatSenderName, resTeacherName]);

  useEffect(() => {
    const unsub = subscribeToParentTeacherPosts((items) => setPosts(items));
    return () => unsub();
  }, []);

  const loadEduResults = useCallback(async (q = '') => {
    setLoadingResults(true);
    try {
      const res = await fetch(`/api/edu/results?q=${encodeURIComponent(q.trim())}`);
      if (res.ok) {
        const data = (await res.json()) as { results?: EduResultItem[] };
        setResultsList(Array.isArray(data.results) ? data.results : []);
      }
    } catch {
      // ignore offline transient error
    } finally {
      setLoadingResults(false);
    }
  }, []);

  const loadEduChat = useCallback(async (channel = eduChatChannel) => {
    try {
      const res = await fetch(`/api/edu/chat?channel=${encodeURIComponent(channel)}`);
      if (res.ok) {
        const data = (await res.json()) as { messages?: EduChatMsg[] };
        setEduChatMsgs(Array.isArray(data.messages) ? data.messages : []);
      }
    } catch {
      // ignore offline error
    }
  }, [eduChatChannel]);

  useEffect(() => {
    void loadEduResults(resultsSearch);
  }, [loadEduResults, resultsSearch]);

  useEffect(() => {
    void loadEduChat(eduChatChannel);
    const timer = window.setInterval(() => {
      void loadEduChat(eduChatChannel);
    }, 12000);
    return () => window.clearInterval(timer);
  }, [eduChatChannel, loadEduChat]);

  const yearsForLevel = useMemo(
    () => ALGERIA_FULL_CURRICULUM.filter((y) => y.level === selectedLevel),
    [selectedLevel]
  );

  const activeYear = useMemo(
    () => yearsForLevel.find((y) => y.id === selectedYearId) || yearsForLevel[0],
    [yearsForLevel, selectedYearId]
  );

  const activeSubject = useMemo(
    () =>
      activeYear?.subjects.find((s) => s.id === selectedSubjectId) || activeYear?.subjects[0],
    [activeYear, selectedSubjectId]
  );

  const handleSelectLevel = (lvl: EduLevelId) => {
    setSelectedLevel(lvl);
    const firstYear = ALGERIA_FULL_CURRICULUM.find((y) => y.level === lvl);
    if (firstYear) {
      setSelectedYearId(firstYear.id);
      setSelectedSubjectId(firstYear.subjects[0]?.id || '');
      setExpandedLessonId(firstYear.subjects[0]?.lessons[0]?.id || null);
    }
  };

  const handleSelectYear = (yearId: string) => {
    setSelectedYearId(yearId);
    const yr = ALGERIA_FULL_CURRICULUM.find((y) => y.id === yearId);
    if (yr) {
      setSelectedSubjectId(yr.subjects[0]?.id || '');
      setExpandedLessonId(yr.subjects[0]?.lessons[0]?.id || null);
    }
  };

  const visibleLessons = useMemo(() => {
    const q = lessonSearch.trim().toLowerCase();
    if (q && activeYear) {
      return activeYear.subjects.flatMap((subj) =>
        subj.lessons
          .filter((l) => {
            const termOk = selectedTerm === 'all' || l.term === selectedTerm;
            const textOk =
              l.title.toLowerCase().includes(q) ||
              l.objectives.toLowerCase().includes(q) ||
              l.content.toLowerCase().includes(q) ||
              l.keyRule.toLowerCase().includes(q) ||
              subj.name.toLowerCase().includes(q);
            return termOk && textOk;
          })
          .map((l) => ({ ...l, _subjectName: subj.name }))
      );
    }
    if (!activeSubject) return [];
    const base =
      selectedTerm === 'all'
        ? activeSubject.lessons
        : activeSubject.lessons.filter((l) => l.term === selectedTerm);
    return base.map((l) => ({ ...l, _subjectName: activeSubject.name }));
  }, [activeSubject, activeYear, lessonSearch, selectedTerm]);

  const yearTotalLessonsCount = useMemo(
    () => (activeYear ? activeYear.subjects.reduce((sum, s) => sum + s.lessons.length, 0) : 0),
    [activeYear]
  );

  const visibleExams = useMemo(() => {
    if (!activeSubject) return [];
    return activeSubject.exams.filter((ex) => {
      const termOk = selectedTerm === 'all' || ex.term === selectedTerm;
      const kindOk = examKindFilter === 'all' || ex.kind === examKindFilter;
      return termOk && kindOk;
    });
  }, [activeSubject, selectedTerm, examKindFilter]);

  const visibleQuizzes = useMemo(() => {
    if (!activeYear) return [];
    return activeYear.subjects.flatMap((subj) =>
      subj.quizzes
        .filter((q) => selectedTerm === 'all' || q.term === selectedTerm)
        .map((q) => ({ ...q, subjectName: subj.name }))
    );
  }, [activeYear, selectedTerm]);

  const quizStats = useMemo(() => {
    const total = visibleQuizzes.length;
    let answered = 0;
    let correct = 0;
    for (const q of visibleQuizzes) {
      const picked = quizAnswers[q.id];
      if (typeof picked === 'number') {
        answered += 1;
        if (picked === q.correctIdx) correct += 1;
      }
    }
    const scoreOutOf20 = total > 0 ? Math.round((correct / total) * 20 * 10) / 10 : 0;
    return { total, answered, correct, scoreOutOf20 };
  }, [visibleQuizzes, quizAnswers]);

  const filteredPosts = useMemo(
    () => (postStageFilter === 'all' ? posts : posts.filter((p) => p.stage === postStageFilter)),
    [posts, postStageFilter]
  );

  const handlePublishTeacherPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) {
      onOpenAuth();
      return;
    }
    if (!teacherPostTitle.trim() || !teacherPostBody.trim()) return;
    setTeacherSubmitting(true);
    setTeacherStatus(null);
    try {
      await createParentTeacherPost(firebaseUser, {
        stage: teacherPostStage,
        gradeLabel: teacherPostGrade.trim() || 'عام',
        authorRole: 'teacher' as EduAuthorRole,
        title: teacherPostTitle.trim(),
        body: teacherPostBody.trim(),
      });
      setTeacherPostTitle('');
      setTeacherPostBody('');
      setTeacherStatus('تم نشر التوجيه التربوي في ركن الأساتذة بنجاح ✓');
    } catch {
      setTeacherStatus('تعذّر النشر حالياً، يرجى التحقق من الاتصال والحساب.');
    } finally {
      setTeacherSubmitting(false);
    }
  };

  const handlePublishParentPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) {
      onOpenAuth();
      return;
    }
    if (!parentPostTitle.trim() || !parentPostBody.trim()) return;
    setParentSubmitting(true);
    setParentStatus(null);
    try {
      await createParentTeacherPost(firebaseUser, {
        stage: parentPostStage,
        gradeLabel: parentPostGrade.trim() || 'عام',
        authorRole: 'parent' as EduAuthorRole,
        title: parentPostTitle.trim(),
        body: parentPostBody.trim(),
      });
      setParentPostTitle('');
      setParentPostBody('');
      setParentStatus('تم إرسال استفسار الولي للأساتذة بنجاح ✓');
    } catch {
      setParentStatus('تعذّر إرسال الاستفسار، يرجى التحقق من الحساب.');
    } finally {
      setParentSubmitting(false);
    }
  };

  const handleSaveStudentResult = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resStudentName.trim() || !resSubject.trim()) return;
    setSavingResult(true);
    setResultFeedback(null);
    try {
      const res = await fetch('/api/edu/results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentCode: resStudentCode.trim() || `DZ-${Date.now().toString().slice(-4)}`,
          studentName: resStudentName.trim(),
          level: resLevel,
          yearLabel: resYearLabel.trim(),
          term: resTerm,
          subject: resSubject.trim(),
          score: Number(resScore) || 0,
          outOf: 20,
          teacherName: resTeacherName.trim() || 'أستاذ المادة',
          remark: resRemark.trim(),
        }),
      });
      if (res.ok) {
        setResStudentName('');
        setResultFeedback('تم رصد العلامة وملاحظة الأستاذ وإتاحتها لركن الأولياء ✓');
        await loadEduResults(resultsSearch);
      } else {
        setResultFeedback('تعذّر حفظ النتيجة، تأكد من إدخال الاسم والمادة.');
      }
    } catch {
      setResultFeedback('تعذّر الاتصال بخدمة النتائج.');
    } finally {
      setSavingResult(false);
    }
  };

  const handleSendEduChat = async (e: React.FormEvent) => {
    e.preventDefault();
    const senderName = eduChatSenderName.trim();
    const text = eduChatText.trim();
    if (!senderName || !text) {
      setChatError('يرجى كتابة الاسم ونص الرسالة التربوية.');
      return;
    }
    setSendingChat(true);
    setChatError(null);
    try {
      const res = await fetch('/api/edu/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderName,
          senderRole: eduChatRole,
          channel: eduChatSendChannel,
          level: eduChatLevel,
          subject: eduChatSubject.trim() || undefined,
          text,
        }),
      });
      if (res.ok) {
        setEduChatText('');
        await loadEduChat(eduChatChannel);
      } else {
        setChatError('تعذّر إرسال الرسالة، حاول مجدداً.');
      }
    } catch {
      setChatError('حدث خطأ في الاتصال بخادم الدردشة التعليمية.');
    } finally {
      setSendingChat(false);
    }
  };

  const handleDeleteEduChat = async (id: string) => {
    try {
      await fetch(`/api/edu/chat/${encodeURIComponent(id)}`, { method: 'DELETE' });
      setEduChatMsgs((prev) => prev.filter((m) => m.id !== id));
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-4 w-full min-w-0 overflow-x-clip">
      {/* Header Banner + Main Navigation Tabs */}
      <section
        className="rounded-3xl p-4 sm:p-6 space-y-4 w-full min-w-0"
        style={{
          background: 'linear-gradient(135deg, rgba(16,185,129,0.14) 0%, var(--bg-surface) 100%)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-black shrink-0"
              style={{ backgroundColor: 'rgba(16,185,129,0.16)', color: '#059669' }}
            >
              🇩🇿
            </span>
            <div className="min-w-0">
              <h1 className="text-base sm:text-2xl font-extrabold truncate" style={{ color: 'var(--text-primary)' }}>
                {isAr ? 'بوابة التعليم الجزائري الشاملة (ابتدائي · متوسط · ثانوي)' : 'Portail Éducatif Algérien Complet'}
              </h1>
              <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                جميع الدروس لكل سنة ولكل فصل، الفروض والاختبارات والحوليات المصححة، ركن الأساتذة، ركن الأولياء والنتائج، ودردشة تعليمية مستقلة تماماً
              </p>
            </div>
          </div>
        </div>

        {/* Explicit Split: 1. Student Section (قسم التلميذ) | 2. Teacher Corner (ركن الأستاذ) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setMainTab('lessons')}
            className="rounded-2xl p-3.5 text-start border transition cursor-pointer flex items-center justify-between gap-3"
            style={{
              backgroundColor:
                mainTab === 'lessons' || mainTab === 'exams'
                  ? 'rgba(16, 185, 129, 0.14)'
                  : 'var(--bg-surface)',
              borderColor:
                mainTab === 'lessons' || mainTab === 'exams'
                  ? '#10B981'
                  : 'var(--border-subtle)',
            }}
          >
            <div className="space-y-0.5 min-w-0">
              <div className="text-xs sm:text-sm font-extrabold text-[var(--text-primary)]">
                1. قسم التلميذ (دروس، ملخصات وامتحانات نموذجية)
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">
                السند والنص · البناء الفكري · البناء اللغوي · الوضعية الإدماجية
              </div>
            </div>
            <GraduationCap className="w-6 h-6 text-emerald-600 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => setMainTab('teacher_program')}
            className="rounded-2xl p-3.5 text-start border transition cursor-pointer flex items-center justify-between gap-3"
            style={{
              backgroundColor:
                mainTab === 'teacher_program' || mainTab === 'teachers'
                  ? 'rgba(217, 119, 6, 0.14)'
                  : 'var(--bg-surface)',
              borderColor:
                mainTab === 'teacher_program' || mainTab === 'teachers'
                  ? '#D97706'
                  : 'var(--border-subtle)',
            }}
          >
            <div className="space-y-0.5 min-w-0">
              <div className="text-xs sm:text-sm font-extrabold text-[var(--text-primary)]">
                2. ركن الأستاذ (مذكرات بيداغوجية وتدرجات سنوية)
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">
                المذكرات · التدرجات السنوية · التوزيع الفصلي · وثائق المعلم
              </div>
            </div>
            <FileText className="w-6 h-6 text-amber-600 shrink-0" />
          </button>
        </div>

        {/* 7 Main Section Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {(
            [
              { id: 'lessons', label: 'دروس التلميذ', sub: '1AP → 3AS', icon: BookOpen },
              { id: 'eddirasa', label: 'موقع الدراسة الجزائري', sub: 'بدون إعلانات وأوفلاين', icon: Award },
              { id: 'teacher_program', label: 'مذكرات وتدرجات الأستاذ', sub: 'التدرج السنوي والوثائق', icon: FileText },
              { id: 'exams', label: 'امتحانات نموذجية', sub: 'نص · فكري · لغوي · وضعية', icon: ClipboardCheck },
              { id: 'teachers', label: 'ركن الأساتذة', sub: 'توجيهات ورصد نقاط', icon: UserCheck },
              { id: 'parents', label: 'ركن الأولياء', sub: 'كشوف واستفسارات', icon: Users },
              { id: 'edu_chat', label: 'الدردشة التعليمية', sub: `${formatDigits(eduChatMsgs.length)} رسالة مستقلة`, icon: MessageCircle },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = mainTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMainTab(tab.id)}
                className="rounded-2xl p-2.5 sm:p-3 text-start transition border flex items-center gap-2 min-w-0 cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                  color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                  borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                }}
              >
                <Icon className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-extrabold truncate">{tab.label}</div>
                  <div className="text-[10px] opacity-80 truncate">{tab.sub}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Embedded Ad-Free Offline Eddirasa Reader */}
      {mainTab === 'eddirasa' && (
        <CleanWebReaderHub
          siteId="eddirasa"
          title="موقع الدراسة الجزائري (eddirasa.com) — مدمج بدون إعلانات"
          subtitle="جميع دروس وفروض واختبارات وحوليات الأطوار الثلاثة (ابتدائي، متوسط BEM، ثانوي BAC) تُحفظ تلقائياً في جهازك للتصفح بدون إنترنت وبلا أي إعلانات."
          accentColor="#059669"
          presets={EDDIRASA_PRESETS}
          autoLoadFirst
        />
      )}

      {/* Shared Level / Year / Subject / Term Selector for Lessons, Teacher Index & Exams */}
      {(mainTab === 'lessons' || mainTab === 'teacher_program' || mainTab === 'exams') && (
        <section
          className="rounded-3xl p-4 sm:p-5 space-y-3 w-full min-w-0"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          {/* Stage Picker */}
          <div className="grid grid-cols-3 gap-2">
            {LEVEL_TABS.map((lvl) => {
              const active = selectedLevel === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => handleSelectLevel(lvl.id)}
                  className="rounded-2xl p-2.5 text-center border transition min-w-0"
                  style={{
                    backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                    borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                    color: active ? 'var(--accent-primary)' : 'var(--text-primary)',
                  }}
                >
                  <div className="text-xs sm:text-sm font-extrabold truncate">{lvl.label}</div>
                  <div className="text-[10px] opacity-80 truncate">{lvl.sub}</div>
                </button>
              );
            })}
          </div>

          {/* Year Picker */}
          <div className="flex flex-wrap gap-1.5">
            {yearsForLevel.map((yr) => {
              const active = activeYear?.id === yr.id;
              return (
                <button
                  key={yr.id}
                  type="button"
                  onClick={() => handleSelectYear(yr.id)}
                  className="px-3 py-1.5 rounded-xl text-xs font-extrabold border transition"
                  style={{
                    backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                    color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                    borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  }}
                >
                  {yr.code} · {yr.titleAr}
                </button>
              );
            })}
          </div>

          {/* Subject Picker & Term Filter */}
          {activeYear && (
            <div className="space-y-2.5 pt-1 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-[11px] font-bold" style={{ color: 'var(--accent-primary)' }}>
                  {activeYear.titleAr} · {formatDigits(activeYear.subjects.length)} مادة رسمية ·{' '}
                  {formatDigits(yearTotalLessonsCount)} درساً عبر الفصول الثلاثة
                </div>
                <div className="relative w-full sm:w-72">
                  <Search className="w-3.5 h-3.5 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
                  <input
                    type="search"
                    value={lessonSearch}
                    onChange={(e) => setLessonSearch(e.target.value)}
                    placeholder="ابحث في كل مواد هذه السنة (مثال: الجبر، السيرة)..."
                    className="w-full min-h-[36px] ps-8 pe-3 rounded-xl text-xs border"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {activeYear.subjects.map((subj) => {
                    const active = activeSubject?.id === subj.id && !lessonSearch.trim();
                    return (
                      <button
                        key={subj.id}
                        type="button"
                        onClick={() => {
                          setLessonSearch('');
                          setSelectedSubjectId(subj.id);
                          setExpandedLessonId(subj.lessons[0]?.id || null);
                        }}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold border transition"
                        style={{
                          backgroundColor: active ? 'var(--gold-soft)' : 'var(--bg-surface)',
                          color: active ? 'var(--accent-gold)' : 'var(--text-secondary)',
                          borderColor: active ? 'var(--accent-gold)' : 'var(--border-subtle)',
                        }}
                      >
                        {subj.name} (معامل {formatDigits(subj.coefficient)})
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap gap-1">
                  {(
                    [
                      { id: 'all', label: 'كل الفصول' },
                      { id: 'term1', label: TERM_LABELS.term1 },
                      { id: 'term2', label: TERM_LABELS.term2 },
                      { id: 'term3', label: TERM_LABELS.term3 },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedTerm(t.id)}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-bold border"
                      style={{
                        backgroundColor: selectedTerm === t.id ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                        color: selectedTerm === t.id ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                        borderColor: 'var(--border-subtle)',
                      }}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* TAB 1: FULL LESSONS */}
      {mainTab === 'lessons' && activeYear && activeSubject && (
        <section className="space-y-3 w-full min-w-0">
          <div
            className="rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2"
            style={{ backgroundColor: 'var(--accent-soft)', border: '1px solid var(--border-subtle)' }}
          >
            <div className="min-w-0">
              <div className="text-xs font-extrabold" style={{ color: 'var(--accent-primary)' }}>
                {activeYear.titleAr} · {activeYear.streamLabel}
              </div>
              <div className="text-sm font-black" style={{ color: 'var(--text-primary)' }}>
                {lessonSearch.trim()
                  ? `نتائج البحث في كل مواد ${activeYear.code}: «${lessonSearch.trim()}»`
                  : `مادة: ${activeSubject.name} — دروس الفصول الثلاثة كاملة`}
              </div>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-xl bg-white/70 dark:bg-black/20" style={{ color: 'var(--text-primary)' }}>
              {formatDigits(visibleLessons.length)} مقاطع تعليمية
            </span>
          </div>

          {visibleLessons.map((lesson, idx) => {
            const isOpen = expandedLessonId === lesson.id || visibleLessons.length === 1;
            return (
              <article
                key={lesson.id}
                className="rounded-3xl p-4 sm:p-5 space-y-3 transition"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <button
                  type="button"
                  onClick={() => setExpandedLessonId(isOpen ? null : lesson.id)}
                  className="w-full text-start flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className="px-2.5 py-0.5 rounded-lg text-[11px] font-black"
                        style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
                      >
                        {TERM_LABELS[lesson.term]}
                      </span>
                      <span className="text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                        {lesson._subjectName} · الوحدة {formatDigits(idx + 1)}
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-extrabold" style={{ color: 'var(--text-primary)' }}>
                      {lesson.title}
                    </h3>
                  </div>
                  <span
                    className="px-3 py-1 rounded-xl text-xs font-bold shrink-0"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--accent-primary)' }}
                  >
                    {isOpen ? 'إخفاء الشرح ▲' : 'قراءة الدرس كاملاً ▼'}
                  </span>
                </button>

                {isOpen && (
                  <div className="space-y-3 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                    <div className="rounded-2xl p-3 text-xs font-bold" style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-secondary)' }}>
                      <strong style={{ color: 'var(--accent-primary)' }}>أهداف الدرس: </strong>
                      {lesson.objectives}
                    </div>
                    {Array.isArray(lesson.definitions) && lesson.definitions.length > 0 && (
                      <div
                        className="rounded-2xl p-3.5 space-y-2 border"
                        style={{
                          backgroundColor: 'var(--gold-soft)',
                          borderColor: 'color-mix(in srgb, var(--accent-gold) 40%, transparent)',
                        }}
                      >
                        <div className="text-xs font-black" style={{ color: 'var(--accent-gold)' }}>
                          📘 التعريفات والمصطلحات المقررة في هذا الدرس:
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {lesson.definitions.map((def, dIdx) => (
                            <div
                              key={dIdx}
                              className="rounded-xl p-2.5 text-xs space-y-1 border"
                              style={{
                                backgroundColor: 'var(--bg-surface)',
                                borderColor: 'var(--border-subtle)',
                              }}
                            >
                              <div className="font-extrabold" style={{ color: 'var(--accent-primary)' }}>
                                {def.term}
                              </div>
                              <div className="leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                                {def.definition}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="space-y-2.5">
                      {lesson.content.split(/\n\n+/).map((block, bIdx) => {
                        const trimmed = block.trim();
                        if (!trimmed) return null;
                        const lines = trimmed.split('\n');
                        const firstLine = lines[0] || '';
                        const restLines = lines.slice(1).join('\n');
                        const isSectionHeading = /^[٠-٩0-9]+\)/.test(firstLine);
                        const cardBg =
                          firstLine.startsWith('٣)')
                            ? 'rgba(2,132,199,0.08)'
                            : firstLine.startsWith('٥)') || firstLine.startsWith('٤)')
                              ? 'rgba(217,119,6,0.08)'
                              : 'var(--bg-surface-alt)';
                        const cardBorder =
                          firstLine.startsWith('٣)')
                            ? 'rgba(2,132,199,0.24)'
                            : firstLine.startsWith('٥)') || firstLine.startsWith('٤)')
                              ? 'rgba(217,119,6,0.25)'
                              : 'var(--border-subtle)';
                        return (
                          <div
                            key={bIdx}
                            className="rounded-2xl p-3.5 border space-y-1.5"
                            style={{ backgroundColor: cardBg, borderColor: cardBorder }}
                          >
                            {isSectionHeading ? (
                              <>
                                <div className="text-xs sm:text-sm font-black" style={{ color: 'var(--accent-primary)' }}>
                                  {firstLine}
                                </div>
                                {restLines && (
                                  <p className="text-xs sm:text-sm leading-loose whitespace-pre-line" style={{ color: 'var(--text-primary)' }}>
                                    {restLines}
                                  </p>
                                )}
                              </>
                            ) : (
                              <p className="text-xs sm:text-sm leading-loose whitespace-pre-line" style={{ color: 'var(--text-primary)' }}>
                                {trimmed}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                    <div
                      className="rounded-2xl p-3.5 text-xs sm:text-sm font-bold"
                      style={{ backgroundColor: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.28)', color: 'var(--text-primary)' }}
                    >
                      <span className="font-black text-emerald-700 dark:text-emerald-300">📌 القاعدة الذهبية للامتحان: </span>
                      {lesson.keyRule}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}

      {/* TAB 1B: TEACHER'S ANNUAL PROGRAM INDEX (فهرس الأستاذ والتدرج السنوي للبرنامج) */}
      {mainTab === 'teacher_program' && activeYear && activeSubject && (
        <section className="space-y-4 w-full min-w-0">
          <div
            className="rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3"
            style={{
              background: 'linear-gradient(135deg, rgba(217,119,6,0.12) 0%, var(--bg-surface) 100%)',
              border: '1px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="space-y-1">
              <div className="text-xs font-extrabold" style={{ color: 'var(--accent-gold)' }}>
                فهرس الأستاذ والتدرج السنوي الرسمي للبرنامج · {activeYear.titleAr}
              </div>
              <h2 className="text-base sm:text-xl font-black" style={{ color: 'var(--text-primary)' }}>
                مادة: {activeSubject.name} (معامل {formatDigits(activeSubject.coefficient)})
              </h2>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                البرنامج الكامل مقسم حسب الفصول والأسابيع الدراسية والحجم الساعي والأهداف التعلمية لكل وحدة، مع الانتقال المباشر للدرس الكامل.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMainTab('lessons')}
              className="min-h-[40px] px-4 rounded-xl text-xs font-extrabold cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
            >
              العودة إلى قائمة الدروس الكاملة
            </button>
          </div>

          <div className="space-y-3">
            {activeSubject.teacherProgram
              .filter((row) => selectedTerm === 'all' || row.term === selectedTerm)
              .map((row) => (
                <article
                  key={`${row.lessonId}-prog`}
                  className="rounded-3xl p-4 sm:p-5 border space-y-3"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    boxShadow: 'var(--shadow-card)',
                  }}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                        <span className="text-[var(--accent-gold)]">{TERM_LABELS[row.term]}</span>
                        <span aria-hidden="true">·</span>
                        <span style={{ color: 'var(--text-secondary)' }}>{row.monthRange}</span>
                        <span aria-hidden="true">·</span>
                        <span style={{ color: 'var(--accent-primary)' }}>{row.weeks}</span>
                        <span aria-hidden="true">·</span>
                        <span style={{ color: 'var(--text-muted)' }}>{row.hourlyVolume}</span>
                      </div>
                      <h3 className="text-sm sm:text-base font-extrabold" style={{ color: 'var(--text-primary)' }}>
                        الوحدة {formatDigits(row.unitNumber)}: {row.unitTitle}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenPrepUnitId((prev) => (prev === row.lessonId ? null : row.lessonId))
                        }
                        className="min-h-[38px] px-3.5 rounded-xl text-xs font-extrabold cursor-pointer"
                        style={{
                          backgroundColor:
                            openPrepUnitId === row.lessonId ? 'var(--accent-gold)' : 'var(--gold-soft)',
                          color: openPrepUnitId === row.lessonId ? '#FFFFFF' : 'var(--accent-gold)',
                        }}
                      >
                        {openPrepUnitId === row.lessonId
                          ? 'إخفاء مذكرة التحضير ▲'
                          : 'مذكرة تحضير الدرس (للمعلم) ▼'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMainTab('lessons');
                          setExpandedLessonId(row.lessonId);
                        }}
                        className="min-h-[38px] px-3.5 rounded-xl text-xs font-extrabold cursor-pointer"
                        style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
                      >
                        فتح الدرس كاملاً
                      </button>
                    </div>
                  </div>

                  <ul className="space-y-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {row.objectives.map((obj, oIdx) => (
                      <li key={oIdx} className="flex items-start gap-2">
                        <span className="font-bold text-emerald-600">✓</span>
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>

                  <div
                    className="rounded-2xl p-3 text-xs font-medium"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                  >
                    <strong style={{ color: 'var(--accent-primary)' }}>التوجيه البيداغوجي للأستاذ: </strong>
                    {row.pedagogicalNotes}
                  </div>

                  {openPrepUnitId === row.lessonId && row.prepSheet && (
                    <div
                      className="rounded-2xl p-4 border space-y-3"
                      style={{
                        backgroundColor: 'var(--bg-surface-alt)',
                        borderColor: 'color-mix(in srgb, var(--accent-gold) 45%, transparent)',
                      }}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                        <div>
                          <div className="text-xs font-black" style={{ color: 'var(--accent-gold)' }}>
                            المذكرة البيداغوجية لتحضير الدرس (وفق التدرج السنوي الجزائري)
                          </div>
                          <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                            {activeYear.titleAr} · {activeSubject.name} · {row.unitTitle}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              const text = [
                                `المذكرة البيداغوجية لتحضير الدرس — ${activeYear.titleAr}`,
                                `المادة: ${activeSubject.name} | الوحدة: ${row.unitTitle}`,
                                `الفصل: ${TERM_LABELS[row.term]} (${row.weeks} · ${row.hourlyVolume})`,
                                `الكفاءة الختامية: ${row.prepSheet.competenceTerminale}`,
                                `مركبات الكفاءة:\n- ${row.prepSheet.composantes.join('\n- ')}`,
                                `الوضعية الانطلاقية: ${row.prepSheet.situationDepart}`,
                                `مراحل سير الدرس:\n${row.prepSheet.deroulementEtapes.map((e) => `${e.phase} (${e.duration}): ${e.activities}`).join('\n')}`,
                                `القيم المستهدفة: ${row.prepSheet.valuesTargeted}`,
                                `الوسائل التعليمية: ${row.prepSheet.teachingAids}`,
                              ].join('\n\n');
                              void navigator.clipboard?.writeText(text).then(() => {
                                setCopiedPrepId(row.lessonId);
                                window.setTimeout(() => setCopiedPrepId(null), 2200);
                              });
                            }}
                            className="min-h-[34px] px-3 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                            style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>{copiedPrepId === row.lessonId ? 'تم النسخ ✓' : 'نسخ المذكرة'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => window.print()}
                            className="min-h-[34px] px-3 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 border cursor-pointer"
                            style={{
                              backgroundColor: 'var(--bg-surface)',
                              borderColor: 'var(--border-subtle)',
                              color: 'var(--text-primary)',
                            }}
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>طباعة</span>
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                        <div className="rounded-xl p-3 border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
                          <div className="font-extrabold mb-1" style={{ color: 'var(--accent-primary)' }}>الكفاءة الختامية:</div>
                          <p className="leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{row.prepSheet.competenceTerminale}</p>
                        </div>
                        <div className="rounded-xl p-3 border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
                          <div className="font-extrabold mb-1" style={{ color: 'var(--accent-gold)' }}>الوضعية المشكلة الانطلاقية:</div>
                          <p className="leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{row.prepSheet.situationDepart}</p>
                        </div>
                      </div>

                      <div className="rounded-xl p-3 border text-xs space-y-1.5" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
                        <div className="font-extrabold" style={{ color: 'var(--accent-primary)' }}>مركبات الكفاءة:</div>
                        {row.prepSheet.composantes.map((c, cIdx) => (
                          <div key={cIdx} style={{ color: 'var(--text-secondary)' }}>• {c}</div>
                        ))}
                      </div>

                      <div className="space-y-2">
                        <div className="text-xs font-extrabold" style={{ color: 'var(--text-primary)' }}>مراحل سير الدرس (الطريقة التعليمية المنهجية):</div>
                        {row.prepSheet.deroulementEtapes.map((step, sIdx) => (
                          <div
                            key={sIdx}
                            className="rounded-xl p-3 border text-xs space-y-1"
                            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                          >
                            <div className="flex items-center justify-between gap-2 font-extrabold" style={{ color: 'var(--accent-primary)' }}>
                              <span>{step.phase}</span>
                              <span className="text-[11px] px-2 py-0.5 rounded-md" style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}>
                                {step.duration}
                              </span>
                            </div>
                            <p className="leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{step.activities}</p>
                          </div>
                        ))}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                        <div className="rounded-xl p-2.5 border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
                          <strong style={{ color: 'var(--accent-primary)' }}>القيم المستهدفة: </strong>
                          {row.prepSheet.valuesTargeted}
                        </div>
                        <div className="rounded-xl p-2.5 border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
                          <strong style={{ color: 'var(--accent-primary)' }}>الوسائل والدعائم: </strong>
                          {row.prepSheet.teachingAids}
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              ))}
          </div>
        </section>
      )}

      {/* TAB 2: EXAMS, ANNALS & INTERACTIVE QUIZ */}
      {mainTab === 'exams' && activeYear && activeSubject && (
        <section className="space-y-4 w-full min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: 'الكل (فروض + اختبارات + حوليات)' },
                  { id: 'fard', label: 'الفروض المحروسة' },
                  { id: 'ikhtibar', label: 'الاختبارات الفصلية' },
                  { id: 'annal', label: 'الحوليات والتمارين' },
                ] as const
              ).map((k) => (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => setExamKindFilter(k.id)}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold border"
                  style={{
                    backgroundColor: examKindFilter === k.id ? 'var(--accent-primary)' : 'var(--bg-surface)',
                    color: examKindFilter === k.id ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  {k.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {visibleExams.map((ex) => {
              const showSol = Boolean(visibleSolutions[ex.id]);
              const kindBadge =
                ex.kind === 'fard' ? 'فرض محروس' : ex.kind === 'ikhtibar' ? 'اختبار فصلي' : 'حوليات نموذجية';
              return (
                <article
                  key={ex.id}
                  className="rounded-3xl p-4 sm:p-5 space-y-3"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    boxShadow: 'var(--shadow-card)',
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-black" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}>
                        {kindBadge}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-bold" style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}>
                        {TERM_LABELS[ex.term]}
                      </span>
                      <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        المدة: {ex.duration}
                      </span>
                    </div>
                  </div>
                  <h3 className="text-sm sm:text-base font-extrabold" style={{ color: 'var(--text-primary)' }}>
                    {ex.title}
                  </h3>
                  <div className="rounded-2xl p-3.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line" style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}>
                    <div className="font-extrabold mb-1" style={{ color: 'var(--accent-primary)' }}>
                      <FileText className="w-4 h-4 inline me-1" />
                      نص التمرين / الموضوع:
                    </div>
                    {ex.prompt}
                  </div>
                  <button
                    type="button"
                    onClick={() => setVisibleSolutions((prev) => ({ ...prev, [ex.id]: !showSol }))}
                    className="px-4 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-2 border"
                    style={{
                      backgroundColor: showSol ? '#059669' : 'var(--bg-surface-alt)',
                      color: showSol ? '#FFFFFF' : 'var(--accent-primary)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    {showSol ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    <span>{showSol ? 'إخفاء التصحيح النموذجي' : 'عرض التصحيح النموذجي بالخطوات'}</span>
                  </button>
                  {showSol && (
                    <div
                      className="rounded-2xl p-3.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line"
                      style={{ backgroundColor: 'rgba(5,150,105,0.1)', border: '1px solid rgba(5,150,105,0.3)', color: 'var(--text-primary)' }}
                    >
                      <div className="font-black text-emerald-700 dark:text-emerald-300 mb-1">✓ التصحيح النموذجي وسلم التنقيط:</div>
                      {ex.solution}
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          {/* Interactive Evaluation Quiz for this Year */}
          <div
            className="rounded-3xl p-4 sm:p-5 space-y-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm sm:text-lg font-extrabold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                  <Award className="w-5 h-5" style={{ color: 'var(--accent-gold)' }} />
                  <span>الاختبار التفاعلي السريع — {activeYear.code}</span>
                </h3>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  قيّم مستواك مباشرة واحصل على المعدل الفوري من ٢٠ مع الشرح
                </p>
              </div>
              <div className="px-3.5 py-2 rounded-2xl text-xs font-black" style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}>
                العلامة التقديرية: {formatDigits(quizStats.scoreOutOf20)} / ٢٠ ({formatDigits(quizStats.correct)} من {formatDigits(quizStats.total)})
              </div>
            </div>

            <div className="space-y-3">
              {visibleQuizzes.map((q) => {
                const chosen = quizAnswers[q.id];
                const answered = typeof chosen === 'number';
                return (
                  <div key={q.id} className="rounded-2xl p-4 space-y-2.5" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                    <div className="text-[11px] font-extrabold" style={{ color: 'var(--accent-primary)' }}>
                      {q.subjectName} · {TERM_LABELS[q.term]}
                    </div>
                    <div className="text-xs sm:text-sm font-extrabold" style={{ color: 'var(--text-primary)' }}>
                      {q.question}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, idx) => {
                        const isRight = idx === q.correctIdx;
                        const isPicked = chosen === idx;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setQuizAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                            className="min-h-[40px] px-3 py-2 rounded-xl text-xs font-bold text-start flex items-center justify-between gap-2 border"
                            style={{
                              backgroundColor:
                                answered && isRight
                                  ? '#059669'
                                  : answered && isPicked
                                    ? '#DC2626'
                                    : 'var(--bg-surface)',
                              color: answered && (isRight || isPicked) ? '#FFFFFF' : 'var(--text-primary)',
                              borderColor: 'var(--border-subtle)',
                            }}
                          >
                            <span>{opt}</span>
                            {answered && isRight && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                    {answered && (
                      <div className="text-xs leading-relaxed pt-1" style={{ color: 'var(--text-secondary)' }}>
                        <strong>التوضيح: </strong>
                        {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: TEACHERS CORNER */}
      {mainTab === 'teachers' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start w-full min-w-0">
          {/* Teacher Grade Publisher (/api/edu/results) */}
          <form
            onSubmit={handleSaveStudentResult}
            className="lg:col-span-6 rounded-3xl p-4 sm:p-5 space-y-3"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <h2 className="text-base font-extrabold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <GraduationCap className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
              <span>رصد نقطة تلميذ وملاحظة الأستاذ (تظهر في ركن الأولياء)</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={resStudentCode}
                onChange={(e) => setResStudentCode(e.target.value)}
                placeholder="رمز التلميذ (مثال: DZ-2026-01)"
                className="w-full min-h-[40px] px-3 rounded-xl text-xs font-mono border"
                style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
              <input
                type="text"
                value={resStudentName}
                onChange={(e) => setResStudentName(e.target.value)}
                placeholder="الاسم الكامل للتلميذ..."
                required
                className="w-full min-h-[40px] px-3 rounded-xl text-xs font-bold border"
                style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <select
                value={resLevel}
                onChange={(e) => setResLevel(e.target.value as 'primary' | 'middle' | 'secondary')}
                className="min-h-[40px] px-2 rounded-xl text-xs font-bold border"
                style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              >
                <option value="primary">ابتدائي</option>
                <option value="middle">متوسط</option>
                <option value="secondary">ثانوي</option>
              </select>
              <input
                type="text"
                value={resYearLabel}
                onChange={(e) => setResYearLabel(e.target.value)}
                placeholder="السنة (مثال: 4AM)"
                className="min-h-[40px] px-2.5 rounded-xl text-xs border"
                style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
              <select
                value={resTerm}
                onChange={(e) => setResTerm(e.target.value as EduTermId)}
                className="min-h-[40px] px-2 rounded-xl text-xs font-bold border"
                style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              >
                <option value="term1">الفصل الأول</option>
                <option value="term2">الفصل الثاني</option>
                <option value="term3">الفصل الثالث</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                value={resSubject}
                onChange={(e) => setResSubject(e.target.value)}
                placeholder="المادة"
                required
                className="min-h-[40px] px-3 rounded-xl text-xs font-bold border"
                style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
              <input
                type="number"
                step="0.25"
                min="0"
                max="20"
                value={resScore}
                onChange={(e) => setResScore(e.target.value)}
                placeholder="العلامة / 20"
                className="min-h-[40px] px-3 rounded-xl text-xs font-bold border"
                style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
              <input
                type="text"
                value={resTeacherName}
                onChange={(e) => setResTeacherName(e.target.value)}
                placeholder="اسم الأستاذ"
                className="min-h-[40px] px-3 rounded-xl text-xs border"
                style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
            </div>

            <textarea
              rows={2}
              value={resRemark}
              onChange={(e) => setResRemark(e.target.value)}
              placeholder="ملاحظة الأستاذ للولي والتلميذ..."
              className="w-full p-3 rounded-xl text-xs border"
              style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            />

            {resultFeedback && <div className="text-xs font-bold text-emerald-600">{resultFeedback}</div>}

            <button
              type="submit"
              disabled={savingResult}
              className="w-full min-h-[42px] rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 disabled:opacity-50"
              style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{savingResult ? 'جارٍ الحفظ...' : 'اعتماد النتيجة والملاحظة'}</span>
            </button>
          </form>

          {/* Teacher Pedagogical Announcements (Firestore parent_teacher_posts) */}
          <form
            onSubmit={handlePublishTeacherPost}
            className="lg:col-span-6 rounded-3xl p-4 sm:p-5 space-y-3"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <h2 className="text-base font-extrabold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <MessageSquarePlus className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
              <span>نشر درس مكمّل أو واجب منزلي للأولياء والتلاميذ</span>
            </h2>

            {!firebaseUser && (
              <div className="rounded-2xl p-3 text-xs flex flex-wrap items-center justify-between gap-2" style={{ backgroundColor: 'var(--gold-soft)' }}>
                <span style={{ color: 'var(--text-primary)' }}>سجّل الدخول لنشر بطاقات الأستاذ الموثقة.</span>
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-extrabold"
                  style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                >
                  تسجيل الدخول
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <select
                value={teacherPostStage}
                onChange={(e) => setTeacherPostStage(e.target.value as EduStage)}
                className="min-h-[40px] px-3 rounded-xl text-xs font-bold border"
                style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              >
                <option value="primary">ابتدائي</option>
                <option value="middle">متوسط (BEM)</option>
                <option value="high">ثانوي (BAC)</option>
                <option value="general">توجيه تربوي</option>
              </select>
              <input
                type="text"
                value={teacherPostGrade}
                onChange={(e) => setTeacherPostGrade(e.target.value)}
                placeholder="القسم (مثال: 4AM · BEM)"
                className="min-h-[40px] px-3 rounded-xl text-xs border"
                style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
            </div>

            <input
              type="text"
              value={teacherPostTitle}
              onChange={(e) => setTeacherPostTitle(e.target.value)}
              placeholder="عنوان الواجب أو الملخص..."
              required
              className="w-full min-h-[40px] px-3 rounded-xl text-xs font-bold border"
              style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            />
            <textarea
              rows={4}
              value={teacherPostBody}
              onChange={(e) => setTeacherPostBody(e.target.value)}
              placeholder="اكتب الشرح أو توجيهات المراجعة..."
              required
              className="w-full p-3 rounded-xl text-xs border"
              style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            />

            {teacherStatus && <div className="text-xs font-bold text-emerald-600">{teacherStatus}</div>}

            <button
              type="submit"
              disabled={teacherSubmitting}
              className="w-full min-h-[42px] rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 disabled:opacity-50"
              style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
            >
              <Send className="w-4 h-4" />
              <span>{teacherSubmitting ? 'جارٍ النشر...' : 'نشر بطاقة الأستاذ'}</span>
            </button>
          </form>

          {/* Teacher & Parent Feed Preview */}
          <div className="lg:col-span-12 space-y-2.5">
            <h3 className="text-sm font-extrabold" style={{ color: 'var(--text-primary)' }}>
              منشورات الأساتذة وتوجيهات المراجعة ({formatDigits(posts.filter((p) => p.authorRole === 'teacher').length)})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {posts
                .filter((p) => p.authorRole === 'teacher')
                .map((post) => {
                  const canDelete = isPrivilegedMod || (firebaseUser && post.authorUid === firebaseUser.uid);
                  return (
                    <article
                      key={post.id}
                      className="rounded-2xl p-4 space-y-2"
                      style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="px-2 py-0.5 rounded-lg text-[10px] font-black" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}>
                            {post.gradeLabel}
                          </span>
                          <span className="text-[11px] ms-2" style={{ color: 'var(--text-muted)' }}>
                            أ. {post.authorName}
                          </span>
                          <h4 className="text-sm font-extrabold mt-1" style={{ color: 'var(--text-primary)' }}>
                            {post.title}
                          </h4>
                        </div>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => void deleteParentTeacherPost(post.id)}
                            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      <p className="text-xs leading-relaxed whitespace-pre-line" style={{ color: 'var(--text-secondary)' }}>
                        {post.body}
                      </p>
                    </article>
                  );
                })}
            </div>
          </div>
        </section>
      )}

      {/* TAB 4: PARENTS CORNER & STUDENT RESULTS */}
      {mainTab === 'parents' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start w-full min-w-0">
          {/* Student Results Search & View */}
          <div
            className="lg:col-span-7 rounded-3xl p-4 sm:p-5 space-y-3"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold" style={{ color: 'var(--text-primary)' }}>
                  كشف النتائج والتقويمات المستمرة للأولياء
                </h2>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  ابحث باسم التلميذ أو رمزه للاطلاع على النقاط وملاحظات الأساتذة
                </p>
              </div>
              <button
                type="button"
                onClick={() => void loadEduResults(resultsSearch)}
                className="p-2 rounded-xl border"
                style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
                title="تحديث النتائج"
              >
                <RefreshCw className={`w-4 h-4 ${loadingResults ? 'animate-spin' : ''}`} style={{ color: 'var(--accent-primary)' }} />
              </button>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3" style={{ color: 'var(--text-muted)' }} />
              <input
                type="text"
                value={resultsSearch}
                onChange={(e) => setResultsSearch(e.target.value)}
                placeholder="ابحث باسم التلميذ أو الرمز (مثال: DZ-2026-01)..."
                className="w-full min-h-[42px] ps-9 pe-3 rounded-xl text-xs sm:text-sm border"
                style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
            </div>

            {resultsList.length === 0 ? (
              <div className="rounded-2xl p-6 text-center text-xs" style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-muted)' }}>
                لا توجد نقاط مرصودة بعد مطابقة لبحثك — يمكن للأستاذ رصد العلامات من «ركن الأساتذة» وستظهر هنا فوراً.
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[460px] overflow-y-auto pe-1">
                {resultsList.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-2xl p-3.5 space-y-1.5 border"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-sm font-extrabold" style={{ color: 'var(--text-primary)' }}>
                          {r.studentName}
                        </span>
                        <span className="text-[11px] font-mono ms-2 px-2 py-0.5 rounded-lg" style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-muted)' }}>
                          {r.studentCode}
                        </span>
                      </div>
                      <span
                        className="px-3 py-1 rounded-xl text-xs font-black"
                        style={{
                          backgroundColor: r.score >= 10 ? 'rgba(5,150,105,0.16)' : 'rgba(220,38,38,0.14)',
                          color: r.score >= 10 ? '#059669' : '#DC2626',
                        }}
                      >
                        {formatDigits(r.score)} / {formatDigits(r.outOf)}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold" style={{ color: 'var(--accent-primary)' }}>
                      <span>{r.subject}</span>
                      <span>· {r.yearLabel || r.level}</span>
                      <span>· {TERM_LABELS[r.term]}</span>
                      <span style={{ color: 'var(--text-muted)' }}>· أ. {r.teacherName}</span>
                    </div>
                    {r.remark && (
                      <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                        ملاحظة الأستاذ: {r.remark}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Parent Inquiry Composer & Community Board */}
          <div className="lg:col-span-5 space-y-4">
            <form
              onSubmit={handlePublishParentPost}
              className="rounded-3xl p-4 sm:p-5 space-y-3"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <h2 className="text-base font-extrabold" style={{ color: 'var(--text-primary)' }}>
                استفسار ولي الأمر ومتابعة التلاميذ
              </h2>

              {!firebaseUser && (
                <div className="rounded-2xl p-3 text-xs flex flex-wrap items-center justify-between gap-2" style={{ backgroundColor: 'var(--gold-soft)' }}>
                  <span style={{ color: 'var(--text-primary)' }}>سجّل الدخول لنشر استفسارك للأساتذة.</span>
                  <button
                    type="button"
                    onClick={onOpenAuth}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-extrabold"
                    style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                  >
                    دخول
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <select
                  value={parentPostStage}
                  onChange={(e) => setParentPostStage(e.target.value as EduStage)}
                  className="min-h-[40px] px-2.5 rounded-xl text-xs font-bold border"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                >
                  <option value="primary">ابتدائي</option>
                  <option value="middle">متوسط (BEM)</option>
                  <option value="high">ثانوي (BAC)</option>
                  <option value="general">عام</option>
                </select>
                <input
                  type="text"
                  value={parentPostGrade}
                  onChange={(e) => setParentPostGrade(e.target.value)}
                  placeholder="السنة الدراسية"
                  className="min-h-[40px] px-2.5 rounded-xl text-xs border"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                />
              </div>

              <input
                type="text"
                value={parentPostTitle}
                onChange={(e) => setParentPostTitle(e.target.value)}
                placeholder="موضوع الاستفسار..."
                required
                className="w-full min-h-[40px] px-3 rounded-xl text-xs font-bold border"
                style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
              <textarea
                rows={3}
                value={parentPostBody}
                onChange={(e) => setParentPostBody(e.target.value)}
                placeholder="اكتب سؤالك حول التحصيل الدراسي أو التحضير للامتحانات..."
                required
                className="w-full p-3 rounded-xl text-xs border"
                style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />

              {parentStatus && <div className="text-xs font-bold text-emerald-600">{parentStatus}</div>}

              <button
                type="submit"
                disabled={parentSubmitting}
                className="w-full min-h-[42px] rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 disabled:opacity-50"
                style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
              >
                <Send className="w-4 h-4" />
                <span>{parentSubmitting ? 'جارٍ الإرسال...' : 'إرسال استفسار الولي'}</span>
              </button>
            </form>

            {/* All Inquiries & Notices */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all', label: 'الكل' },
                    { id: 'primary', label: 'ابتدائي' },
                    { id: 'middle', label: 'متوسط' },
                    { id: 'high', label: 'ثانوي' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setPostStageFilter(f.id)}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-bold border"
                    style={{
                      backgroundColor: postStageFilter === f.id ? 'var(--accent-primary)' : 'var(--bg-surface)',
                      color: postStageFilter === f.id ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {filteredPosts.slice(0, 8).map((post) => {
                const canDelete = isPrivilegedMod || (firebaseUser && post.authorUid === firebaseUser.uid);
                const roleLabel = post.authorRole === 'teacher' ? 'أستاذ' : post.authorRole === 'parent' ? 'ولي أمر' : 'تلميذ';
                return (
                  <article
                    key={post.id}
                    className="rounded-2xl p-3.5 space-y-1"
                    style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                        <span className="px-2 py-0.5 rounded-md" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}>
                          {roleLabel}
                        </span>
                        <span style={{ color: 'var(--text-muted)' }}>
                          {post.authorName} · {post.gradeLabel}
                        </span>
                      </div>
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => void deleteParentTeacherPost(post.id)}
                          className="p-1 rounded-lg text-rose-500"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <h4 className="text-xs font-extrabold" style={{ color: 'var(--text-primary)' }}>
                      {post.title}
                    </h4>
                    <p className="text-xs leading-relaxed whitespace-pre-line" style={{ color: 'var(--text-secondary)' }}>
                      {post.body}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* TAB 5: STRICTLY ISOLATED EDUCATIONAL CHAT (/api/edu/chat) */}
      {mainTab === 'edu_chat' && (
        <section
          className="rounded-3xl p-4 sm:p-5 space-y-4 w-full min-w-0"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-extrabold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                <MessageCircle className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
                <span>فضاء الدردشة التعليمية المباشرة (معزول كلياً عن المقاعد الصوتية)</span>
              </h2>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                غرف حوار تربوي للأساتذة والأولياء والتلاميذ لمناقشة التمارين والنتائج والدروس فقط
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: 'كل القاعات' },
                  { id: 'teachers', label: 'الأساتذة' },
                  { id: 'parents', label: 'الأولياء' },
                  { id: 'students', label: 'التلاميذ' },
                ] as const
              ).map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setEduChatChannel(ch.id)}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold border"
                  style={{
                    backgroundColor: eduChatChannel === ch.id ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                    color: eduChatChannel === ch.id ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  {ch.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Composer */}
            <form onSubmit={handleSendEduChat} className="lg:col-span-5 rounded-2xl p-4 space-y-2.5" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
              <input
                type="text"
                value={eduChatSenderName}
                onChange={(e) => setEduChatSenderName(e.target.value)}
                placeholder="اسمك (أستاذ / ولي أمر / تلميذ)..."
                required
                className="w-full min-h-[40px] px-3 rounded-xl text-xs font-bold border"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
              <div className="grid grid-cols-3 gap-2">
                <select
                  value={eduChatRole}
                  onChange={(e) => setEduChatRole(e.target.value as 'teacher' | 'parent' | 'student')}
                  className="min-h-[38px] px-2 rounded-xl text-xs font-bold border"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                >
                  <option value="parent">ولي أمر</option>
                  <option value="teacher">أستاذ</option>
                  <option value="student">تلميذ</option>
                </select>
                <select
                  value={eduChatSendChannel}
                  onChange={(e) => setEduChatSendChannel(e.target.value as 'teachers' | 'parents' | 'students' | 'general')}
                  className="min-h-[38px] px-2 rounded-xl text-xs font-bold border"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                >
                  <option value="general">القاعة العامة</option>
                  <option value="parents">قاعة الأولياء</option>
                  <option value="teachers">قاعة الأساتذة</option>
                  <option value="students">قاعة التلاميذ</option>
                </select>
                <select
                  value={eduChatLevel}
                  onChange={(e) => setEduChatLevel(e.target.value as 'primary' | 'middle' | 'secondary' | 'all')}
                  className="min-h-[38px] px-2 rounded-xl text-xs font-bold border"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                >
                  <option value="all">كل الأطوار</option>
                  <option value="primary">ابتدائي</option>
                  <option value="middle">متوسط</option>
                  <option value="secondary">ثانوي</option>
                </select>
              </div>
              <input
                type="text"
                value={eduChatSubject}
                onChange={(e) => setEduChatSubject(e.target.value)}
                placeholder="المادة أو الدرس (اختياري)..."
                className="w-full min-h-[38px] px-3 rounded-xl text-xs border"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
              <textarea
                rows={3}
                value={eduChatText}
                onChange={(e) => setEduChatText(e.target.value)}
                placeholder="اكتب استفسارك التربوي أو حل التمرين..."
                required
                className="w-full p-3 rounded-xl text-xs border"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
              {chatError && <div className="text-xs font-bold text-rose-500">{chatError}</div>}
              <button
                type="submit"
                disabled={sendingChat}
                className="w-full min-h-[42px] rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 disabled:opacity-50"
                style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
              >
                <Send className="w-4 h-4" />
                <span>{sendingChat ? 'جارٍ الإرسال...' : 'إرسال في الدردشة التعليمية'}</span>
              </button>
            </form>

            {/* Messages Feed */}
            <div className="lg:col-span-7 space-y-2 max-h-[440px] overflow-y-auto pe-1">
              {eduChatMsgs.length === 0 ? (
                <div className="rounded-2xl p-8 text-center text-xs" style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-muted)' }}>
                  لا توجد رسائل بعد في هذه القاعة التربوية — ابدأ النقاش التربوي الآن.
                </div>
              ) : (
                eduChatMsgs.map((m) => {
                  const roleTag = m.senderRole === 'teacher' ? 'أستاذ' : m.senderRole === 'parent' ? 'ولي أمر' : 'تلميذ';
                  const lvlTag =
                    m.level === 'primary'
                      ? 'ابتدائي'
                      : m.level === 'middle'
                        ? 'متوسط'
                        : m.level === 'secondary'
                          ? 'ثانوي'
                          : 'كل الأطوار';
                  return (
                    <div
                      key={m.id}
                      className="rounded-2xl p-3.5 space-y-1 border"
                      style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                          <span className="px-2 py-0.5 rounded-lg" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}>
                            {roleTag}
                          </span>
                          <span style={{ color: 'var(--text-primary)' }}>{m.senderName}</span>
                          <span className="px-1.5 py-0.5 rounded-md text-[10px]" style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}>
                            {lvlTag}
                          </span>
                          {m.subject && (
                            <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                              · {m.subject}
                            </span>
                          )}
                        </div>
                        {isPrivilegedMod && (
                          <button
                            type="button"
                            onClick={() => void handleDeleteEduChat(m.id)}
                            className="p-1 rounded-lg text-rose-500 hover:bg-rose-500/10"
                            title="حذف الرسالة"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-line" style={{ color: 'var(--text-primary)' }}>
                        {m.text}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </section>
      )}
      {/* Developer-Added Lessons, Books & Links for Algerian Education */}
      <SectionDeveloperExtras
        sectionId="algeria_education"
        language={language}
        firebaseUser={firebaseUser}
        accessRole={accessRole}
      />
    </div>
  );
};
