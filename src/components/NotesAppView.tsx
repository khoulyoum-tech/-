import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckSquare,
  Copy,
  Download,
  Eraser,
  FileText,
  NotebookPen,
  Palette,
  PenTool,
  Pin,
  Plus,
  Search,
  Square,
  Trash2,
  Type,
  X,
} from 'lucide-react';
import { ArabicFontFamily, Language } from '../types';
import { ARABIC_FONT_OPTIONS, getArabicFontCss } from '../data/arabicFonts';
import { formatDigits } from '../data/adhkar';
import { useHistoryBackStep } from '../utils/appHistory';

interface NotesAppViewProps {
  language: Language;
  defaultFontFamily?: ArabicFontFamily;
}

type NoteCategoryId = 'all' | 'fawaid' | 'hifz' | 'khawatir' | 'duas' | 'tasks';
type NotePaperTone = 'default' | 'cream' | 'azure' | 'emerald' | 'amber' | 'rose';
type NotePaperStyle = 'lined' | 'dots' | 'parchment' | 'cornell' | 'grid' | 'slate';

interface NoteChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

interface UserNoteEntry {
  id: string;
  title: string;
  body: string;
  category: Exclude<NoteCategoryId, 'all'>;
  fontFamily: ArabicFontFamily;
  fontSizePx: number;
  paperTone: NotePaperTone;
  paperStyle?: NotePaperStyle;
  penColor?: string;
  sketchDataUrl?: string;
  pinned: boolean;
  checklist: NoteChecklistItem[];
  hijriDate: string;
  updatedAt: string;
}

const STORAGE_KEY = 'maalem_notes_v1';

const CATEGORIES: { id: NoteCategoryId; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: 'fawaid', label: 'فوائد علمية' },
  { id: 'hifz', label: 'حفظ ومراجعة' },
  { id: 'khawatir', label: 'خواطر إيمانية' },
  { id: 'duas', label: 'أدعية مختارة' },
  { id: 'tasks', label: 'مهام يومية' },
];

const PAPER_TONES: Record<NotePaperTone, { label: string; bg: string; text: string; border: string }> = {
  default: {
    label: 'افتراضي',
    bg: 'var(--bg-surface)',
    text: 'var(--text-primary)',
    border: 'var(--border-subtle)',
  },
  cream: {
    label: 'رقعة عاجية',
    bg: '#FDF8EC',
    text: '#2B2112',
    border: 'rgba(180, 132, 36, 0.3)',
  },
  azure: {
    label: 'أزرق سماوي',
    bg: '#EFF7FF',
    text: '#0C2D4D',
    border: 'rgba(14, 116, 194, 0.25)',
  },
  emerald: {
    label: 'زمردي هادئ',
    bg: '#EEFBF4',
    text: '#0D3324',
    border: 'rgba(16, 148, 104, 0.25)',
  },
  amber: {
    label: 'عنبر دافئ',
    bg: '#FFF6E8',
    text: '#38220A',
    border: 'rgba(217, 119, 6, 0.25)',
  },
  rose: {
    label: 'وردي ناعم',
    bg: '#FDF1F4',
    text: '#3D1322',
    border: 'rgba(190, 24, 93, 0.22)',
  },
};

const PAPER_STYLES: Record<NotePaperStyle, { label: string; style: React.CSSProperties }> = {
  lined: {
    label: 'مسطّر',
    style: {
      backgroundImage: 'repeating-linear-gradient(transparent, transparent 31px, rgba(59, 130, 246, 0.16) 31px, rgba(59, 130, 246, 0.16) 32px)',
      backgroundPositionY: '8px',
    },
  },
  dots: {
    label: 'نقاط (Bullets)',
    style: {
      backgroundImage: 'radial-gradient(rgba(100, 116, 139, 0.28) 1.2px, transparent 1.2px)',
      backgroundSize: '18px 18px',
    },
  },
  grid: {
    label: 'مربعات (Grid)',
    style: {
      backgroundImage:
        'linear-gradient(rgba(100, 116, 139, 0.13) 1px, transparent 1px), linear-gradient(90deg, rgba(100, 116, 139, 0.13) 1px, transparent 1px)',
      backgroundSize: '20px 20px',
    },
  },
  parchment: {
    label: 'ورق مخطوطات',
    style: {
      backgroundImage: 'radial-gradient(circle at 20% 20%, rgba(217, 119, 6, 0.08), transparent 65%), radial-gradient(circle at 80% 80%, rgba(180, 83, 9, 0.07), transparent 60%)',
    },
  },
  cornell: {
    label: 'كورنيل (هامش)',
    style: {
      backgroundImage:
        'linear-gradient(90deg, transparent 84%, rgba(239, 68, 68, 0.28) 84%, rgba(239, 68, 68, 0.28) 84.5%, transparent 84.5%), repeating-linear-gradient(transparent, transparent 31px, rgba(59, 130, 246, 0.12) 31px, rgba(59, 130, 246, 0.12) 32px)',
    },
  },
  slate: {
    label: 'لوح داكن',
    style: {
      backgroundColor: '#0f172a',
      backgroundImage: 'radial-gradient(rgba(148, 163, 184, 0.14) 1px, transparent 1px)',
      backgroundSize: '20px 20px',
    },
  },
};

const PEN_COLOR_SWATCHES = [
  '#0f172a',
  '#065f46',
  '#1d4ed8',
  '#991b1b',
  '#92400e',
  '#6b21a8',
  '#e2e8f0',
];

function getTodayHijriLabel(): string {
  try {
    return new Intl.DateTimeFormat('ar-SA-u-ca-islamic', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date());
  } catch {
    return new Date().toLocaleDateString('ar');
  }
}

const DEFAULT_SEED_NOTES: UserNoteEntry[] = [
  {
    id: 'seed_note_1',
    title: 'فائدة في بركة البكور وطلب العلم',
    body: 'كان السلف يستفتحون يومهم بأذكار الصباح وتلاوة الورد القرآني قبل انشغال القلب بأعمال الدنيا. قليلٌ دائمٌ خيرٌ من كثيرٍ منقطع.',
    category: 'fawaid',
    fontFamily: 'amiri',
    fontSizePx: 18,
    paperTone: 'cream',
    pinned: true,
    checklist: [
      { id: 'c1', text: 'قراءة أذكار الصباح بخشوع', done: true },
      { id: 'c2', text: 'مراجعة الورد اليومي من القرآن الكريم', done: false },
    ],
    hijriDate: getTodayHijriLabel(),
    updatedAt: new Date().toISOString(),
  },
];

export const NotesAppView: React.FC<NotesAppViewProps> = ({
  language,
  defaultFontFamily = 'amiri',
}) => {
  const [notes, setNotes] = useState<UserNoteEntry[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_SEED_NOTES;
      const parsed = JSON.parse(raw) as UserNoteEntry[];
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_SEED_NOTES;
    } catch {
      return DEFAULT_SEED_NOTES;
    }
  });

  const [selectedCategory, setSelectedCategory] = useState<NoteCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [newTaskText, setNewTaskText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sketchPadOpen, setSketchPadOpen] = useState(false);
  const [brushSize, setBrushSize] = useState(4);
  const [eraserActive, setEraserActive] = useState(false);
  const sketchCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);

  useHistoryBackStep(Boolean(activeNoteId), () => setActiveNoteId(null));

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    } catch {
      // Ignore quota issues cleanly
    }
  }, [notes]);

  const activeNote = useMemo(
    () => notes.find((n) => n.id === activeNoteId) || null,
    [notes, activeNoteId]
  );

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...notes]
      .filter((n) => (selectedCategory === 'all' ? true : n.category === selectedCategory))
      .filter((n) => {
        if (!q) return true;
        return (
          n.title.toLowerCase().includes(q) ||
          n.body.toLowerCase().includes(q) ||
          n.checklist.some((c) => c.text.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      });
  }, [notes, selectedCategory, searchQuery]);

  const handleCreateNote = () => {
    const newId = `note_${Date.now()}`;
    const entry: UserNoteEntry = {
      id: newId,
      title: 'ملاحظة جديدة',
      body: '',
      category: selectedCategory === 'all' ? 'fawaid' : selectedCategory,
      fontFamily: defaultFontFamily,
      fontSizePx: 18,
      paperTone: 'default',
      paperStyle: 'lined',
      penColor: '#0f172a',
      pinned: false,
      checklist: [],
      hijriDate: getTodayHijriLabel(),
      updatedAt: new Date().toISOString(),
    };
    setNotes((prev) => [entry, ...prev]);
    setActiveNoteId(newId);
    setSketchPadOpen(false);
  };

  const updateNote = (id: string, patch: Partial<UserNoteEntry>) => {
    setNotes((prev) =>
      prev.map((n) =>
        n.id === id
          ? { ...n, ...patch, updatedAt: new Date().toISOString() }
          : n
      )
    );
  };

  useEffect(() => {
    if (!sketchPadOpen || !activeNote) return;
    const canvas = sketchCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (activeNote.sketchDataUrl) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = activeNote.sketchDataUrl;
    }
  }, [sketchPadOpen, activeNoteId]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = sketchCanvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * canvas.width,
      y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * canvas.height,
    };
  };

  const handleSketchPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = sketchCanvasRef.current;
    if (!canvas || !activeNote) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    const { x, y } = getCanvasPoint(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = eraserActive ? brushSize * 3 : brushSize;
    ctx.globalCompositeOperation = eraserActive ? 'destination-out' : 'source-over';
    ctx.strokeStyle = activeNote.penColor || '#0f172a';
  };

  const handleSketchPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = sketchCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCanvasPoint(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handleSketchPointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const canvas = sketchCanvasRef.current;
    if (canvas && activeNote) {
      try {
        updateNote(activeNote.id, { sketchDataUrl: canvas.toDataURL('image/png') });
      } catch {
        // ignore serialization issues
      }
    }
  };

  const handleClearSketch = () => {
    const canvas = sketchCanvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
    if (activeNote) updateNote(activeNote.id, { sketchDataUrl: undefined });
  };

  const handleDeleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    if (activeNoteId === id) setActiveNoteId(null);
  };

  const handleAddChecklistItem = () => {
    if (!activeNote || !newTaskText.trim()) return;
    const item: NoteChecklistItem = {
      id: `chk_${Date.now()}`,
      text: newTaskText.trim(),
      done: false,
    };
    updateNote(activeNote.id, { checklist: [...activeNote.checklist, item] });
    setNewTaskText('');
  };

  const handleCopyNote = async (note: UserNoteEntry) => {
    const checklistLines = note.checklist
      .map((c) => `${c.done ? '☑' : '☐'} ${c.text}`)
      .join('\n');
    const txt = `${note.title}\n${note.hijriDate}\n\n${note.body}${checklistLines ? `\n\n${checklistLines}` : ''}`;
    try {
      await navigator.clipboard.writeText(txt);
      setCopiedId(note.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleDownloadNoteTxt = (note: UserNoteEntry) => {
    const checklistLines = note.checklist
      .map((c) => `${c.done ? '[✓]' : '[ ]'} ${c.text}`)
      .join('\n');
    const txt = `${note.title}\nالتاريخ الهجري: ${note.hijriDate}\nالتصنيف: ${CATEGORIES.find((c) => c.id === note.category)?.label || ''}\n\n${note.body}${checklistLines ? `\n\nقائمة المهام:\n${checklistLines}` : ''}`;
    const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${note.title.slice(0, 30) || 'note'}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleExportAllJson = () => {
    const blob = new Blob([JSON.stringify(notes, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `maalem-notes-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div dir="rtl" className="space-y-4">
      {/* Studio Header */}
      <div
        className="rounded-3xl p-4 sm:p-5 border"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-primary)',
              }}
            >
              <NotebookPen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-arabic-display text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                تطبيق تدوين الملاحظات
              </h2>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                دفتر تدوين متكامل مع جميع الخطوط العربية الـ {formatDigits(ARABIC_FONT_OPTIONS.length)}، قوائم المهام، وألوان الورق
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportAllJson}
              className="px-3 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
              title="تصدير كل الملاحظات"
            >
              <Download className="w-3.5 h-3.5" />
              <span>تصدير الكل</span>
            </button>
            <button
              type="button"
              onClick={handleCreateNote}
              className="px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-contrast)',
              }}
            >
              <Plus className="w-4 h-4" />
              <span>ملاحظة جديدة</span>
            </button>
          </div>
        </div>

        {/* Search & Categories */}
        <div className="mt-3.5 flex flex-col sm:flex-row gap-2.5">
          <div
            className="flex items-center gap-2 rounded-2xl px-3 py-2 border flex-1"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث في العناوين أو الفوائد أو المهام..."
              className="w-full bg-transparent text-xs sm:text-sm outline-none"
              style={{ color: 'var(--text-primary)' }}
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className="px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer border transition-colors"
                style={{
                  backgroundColor:
                    selectedCategory === cat.id ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                  color:
                    selectedCategory === cat.id ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                  borderColor:
                    selectedCategory === cat.id ? 'var(--accent-primary)' : 'var(--border-subtle)',
                }}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Notes Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredNotes.length === 0 ? (
          <div
            className="col-span-full rounded-3xl p-8 text-center border"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <FileText className="w-9 h-9 mx-auto mb-2 opacity-40" style={{ color: 'var(--text-muted)' }} />
            <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
              لا توجد ملاحظات مطابقة
            </p>
            <button
              type="button"
              onClick={handleCreateNote}
              className="mt-3 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-contrast)',
              }}
            >
              إنشاء أول ملاحظة
            </button>
          </div>
        ) : (
          filteredNotes.map((note) => {
            const tone = PAPER_TONES[note.paperTone] || PAPER_TONES.default;
            const fontLabel = ARABIC_FONT_OPTIONS.find((f) => f.id === note.fontFamily)?.shortLabel.ar || 'أميري';
            const catLabel = CATEGORIES.find((c) => c.id === note.category)?.label || '';
            const doneCount = note.checklist.filter((c) => c.done).length;

            return (
              <div
                key={note.id}
                onClick={() => setActiveNoteId(note.id)}
                className="rounded-3xl p-4 border cursor-pointer transition-transform hover:-translate-y-0.5 flex flex-col justify-between gap-3"
                style={{
                  backgroundColor: tone.bg,
                  borderColor: tone.border,
                  color: tone.text,
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span
                      className="px-2 py-0.5 rounded-lg text-[10px] font-bold"
                      style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
                    >
                      {catLabel} • {fontLabel}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          updateNote(note.id, { pinned: !note.pinned });
                        }}
                        className="p-1 rounded-lg hover:bg-black/10 cursor-pointer"
                        title={note.pinned ? 'إلغاء التثبيت' : 'تثبيت بالأعلى'}
                      >
                        <Pin
                          className="w-3.5 h-3.5"
                          style={{ color: note.pinned ? '#D97706' : 'var(--text-muted)' }}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteNote(note.id);
                        }}
                        className="p-1 rounded-lg hover:bg-red-500/15 cursor-pointer"
                        title="حذف"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-red-500" />
                      </button>
                    </div>
                  </div>

                  <h3
                    className="font-bold text-base mb-1.5 line-clamp-1"
                    style={{ fontFamily: getArabicFontCss(note.fontFamily) }}
                  >
                    {note.title || 'بدون عنوان'}
                  </h3>

                  <p
                    className="text-xs sm:text-sm leading-relaxed line-clamp-4 opacity-90 whitespace-pre-line"
                    style={{
                      fontFamily: getArabicFontCss(note.fontFamily),
                      color: note.penColor || undefined,
                    }}
                  >
                    {note.body || 'انقر لفتح المحرر والكتابة بخطك المفضل...'}
                  </p>
                  {note.sketchDataUrl && (
                    <div className="mt-2 rounded-xl overflow-hidden border bg-white/80 p-1" style={{ borderColor: tone.border }}>
                      <img src={note.sketchDataUrl} alt={note.title} className="w-full h-16 object-contain" />
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t flex items-center justify-between text-[10px] opacity-75" style={{ borderColor: tone.border }}>
                  <span>{note.hijriDate}</span>
                  {note.checklist.length > 0 && (
                    <span>
                      مهام: {formatDigits(doneCount)}/{formatDigits(note.checklist.length)}
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Full Pop-Up Note Calligraphy Editor Modal */}
      {activeNote && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center p-2 pt-3 sm:p-5 sm:pt-6"
          style={{ backgroundColor: 'rgba(6, 15, 28, 0.72)', backdropFilter: 'blur(6px)' }}
          onClick={() => setActiveNoteId(null)}
        >
          <div
            className="w-full max-w-2xl rounded-3xl p-4 sm:p-6 border space-y-4 shadow-2xl mb-6"
            style={{
              backgroundColor: PAPER_TONES[activeNote.paperTone]?.bg || 'var(--bg-surface)',
              borderColor: PAPER_TONES[activeNote.paperTone]?.border || 'var(--border-subtle)',
              color: PAPER_TONES[activeNote.paperTone]?.text || 'var(--text-primary)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Editor Top Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex flex-wrap items-center gap-1.5">
                <select
                  value={activeNote.category}
                  onChange={(e) =>
                    updateNote(activeNote.id, {
                      category: e.target.value as Exclude<NoteCategoryId, 'all'>,
                    })
                  }
                  className="rounded-xl px-2.5 py-1.5 text-xs font-bold border outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => updateNote(activeNote.id, { pinned: !activeNote.pinned })}
                  className="px-2.5 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1 cursor-pointer"
                  style={{
                    backgroundColor: activeNote.pinned ? 'var(--gold-soft)' : 'var(--bg-surface-alt)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <Pin className="w-3.5 h-3.5" />
                  <span>{activeNote.pinned ? 'مثبتة' : 'تثبيت'}</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void handleCopyNote(activeNote)}
                  className="p-2 rounded-xl border cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                  title="نسخ النص"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadNoteTxt(activeNote)}
                  className="p-2 rounded-xl border cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                  title="حفظ كملف TXT"
                >
                  <Download className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveNoteId(null)}
                  className="p-2 rounded-xl border cursor-pointer"
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    borderColor: 'var(--accent-primary)',
                    color: 'var(--accent-contrast)',
                  }}
                  title="إغلاق وحفظ"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {copiedId === activeNote.id && (
              <p className="text-xs font-bold text-emerald-600">تم نسخ الملاحظة إلى الحافظة.</p>
            )}

            {/* All 14 Arabic Calligraphy Font Selector + Size + Paper Tone */}
            <div
              className="rounded-2xl p-3 border space-y-2.5"
              style={{
                backgroundColor: 'rgba(0, 0, 0, 0.03)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold flex items-center gap-1">
                  <Type className="w-3.5 h-3.5" />
                  <span>اختر الخط العربي ({formatDigits(ARABIC_FONT_OPTIONS.length)} خطاً):</span>
                </span>
                <div className="flex items-center gap-2 text-[11px]">
                  <span>الحجم: {formatDigits(activeNote.fontSizePx)}</span>
                  <input
                    type="range"
                    min={14}
                    max={28}
                    value={activeNote.fontSizePx}
                    onChange={(e) =>
                      updateNote(activeNote.id, { fontSizePx: Number(e.target.value) })
                    }
                    className="w-20 accent-sky-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 max-h-32 overflow-y-auto pr-0.5">
                {ARABIC_FONT_OPTIONS.map((f) => {
                  const active = activeNote.fontFamily === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => updateNote(activeNote.id, { fontFamily: f.id })}
                      className="px-2 py-1.5 rounded-xl border text-right cursor-pointer transition-all"
                      style={{
                        fontFamily: f.cssFamily,
                        backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                        color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                        borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                      }}
                    >
                      <span className="block text-[11px] font-bold truncate">{f.label.ar}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[11px] font-bold ml-1">لون الورقة:</span>
                {(Object.keys(PAPER_TONES) as NotePaperTone[]).map((toneKey) => (
                  <button
                    key={toneKey}
                    type="button"
                    onClick={() => updateNote(activeNote.id, { paperTone: toneKey })}
                    className="px-2.5 py-1 rounded-lg text-[10px] font-bold border cursor-pointer"
                    style={{
                      backgroundColor: PAPER_TONES[toneKey].bg,
                      color: PAPER_TONES[toneKey].text,
                      borderColor:
                        activeNote.paperTone === toneKey
                          ? 'var(--accent-primary)'
                          : PAPER_TONES[toneKey].border,
                      outline: activeNote.paperTone === toneKey ? '2px solid var(--accent-primary)' : 'none',
                    }}
                  >
                    {PAPER_TONES[toneKey].label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[11px] font-bold ml-1">تسطير الورقة:</span>
                {(Object.keys(PAPER_STYLES) as NotePaperStyle[]).map((styleKey) => {
                  const active = (activeNote.paperStyle || 'lined') === styleKey;
                  return (
                    <button
                      key={styleKey}
                      type="button"
                      onClick={() => updateNote(activeNote.id, { paperStyle: styleKey })}
                      className="px-2.5 py-1 rounded-lg text-[10px] font-bold border cursor-pointer"
                      style={{
                        backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                        color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                        borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                      }}
                    >
                      {PAPER_STYLES[styleKey].label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold flex items-center gap-1 ml-1">
                    <Palette className="w-3.5 h-3.5" />
                    <span>لون القلم:</span>
                  </span>
                  {PEN_COLOR_SWATCHES.map((col) => {
                    const active = (activeNote.penColor || '#0f172a') === col;
                    return (
                      <button
                        key={col}
                        type="button"
                        onClick={() => updateNote(activeNote.id, { penColor: col })}
                        className="w-6 h-6 rounded-full border-2 cursor-pointer transition-transform hover:scale-110"
                        style={{
                          backgroundColor: col,
                          borderColor: active ? 'var(--accent-gold)' : 'rgba(148,163,184,0.6)',
                          outline: active ? '2px solid var(--accent-primary)' : 'none',
                        }}
                        aria-label={`Pen color ${col}`}
                      />
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setSketchPadOpen((v) => !v)}
                  className="px-3 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1.5 border cursor-pointer"
                  style={{
                    backgroundColor: sketchPadOpen ? 'var(--accent-primary)' : 'var(--bg-surface)',
                    color: sketchPadOpen ? 'var(--accent-contrast)' : 'var(--text-primary)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <PenTool className="w-3.5 h-3.5" />
                  <span>{sketchPadOpen ? 'إخفاء لوحة الرسم الحر' : 'رسم حر وتخطيط (Sketch)'}</span>
                </button>
              </div>
            </div>

            {/* Title & Rich Body Textarea with Paper Rule Style */}
            <div
              className="space-y-2.5 rounded-2xl p-3 sm:p-4 border transition-colors"
              style={{
                borderColor: 'var(--border-subtle)',
                ...(PAPER_STYLES[activeNote.paperStyle || 'lined']?.style || {}),
                color:
                  activeNote.paperStyle === 'slate'
                    ? activeNote.penColor === '#0f172a' || !activeNote.penColor
                      ? '#f8fafc'
                      : activeNote.penColor
                    : activeNote.penColor || undefined,
              }}
            >
              <input
                type="text"
                value={activeNote.title}
                onChange={(e) => updateNote(activeNote.id, { title: e.target.value })}
                placeholder="عنوان الملاحظة..."
                className="w-full bg-transparent text-lg sm:text-xl font-bold outline-none border-b pb-2"
                style={{
                  fontFamily: getArabicFontCss(activeNote.fontFamily),
                  borderColor: 'var(--border-subtle)',
                }}
              />

              <textarea
                rows={7}
                value={activeNote.body}
                onChange={(e) => updateNote(activeNote.id, { body: e.target.value })}
                placeholder="اكتب فوائدك، خواطرك، أو حفظك هنا بالخط العربي الذي اخترته..."
                className="w-full bg-transparent outline-none resize-y leading-[32px]"
                style={{
                  fontFamily: getArabicFontCss(activeNote.fontFamily),
                  fontSize: `${activeNote.fontSizePx}px`,
                }}
              />
            </div>

            {/* Freehand Sketch Pad */}
            {sketchPadOpen && (
              <div
                className="rounded-2xl p-3 border space-y-2.5"
                style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold">حجم الفرشاة:</span>
                    {[2, 4, 8, 14].map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => {
                          setEraserActive(false);
                          setBrushSize(sz);
                        }}
                        className="px-2 py-1 rounded-lg text-[10px] font-bold border cursor-pointer"
                        style={{
                          backgroundColor: !eraserActive && brushSize === sz ? 'var(--accent-primary)' : 'var(--bg-surface)',
                          color: !eraserActive && brushSize === sz ? 'var(--accent-contrast)' : 'var(--text-primary)',
                          borderColor: 'var(--border-subtle)',
                        }}
                      >
                        {formatDigits(sz)}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEraserActive((v) => !v)}
                      className="px-2.5 py-1 rounded-lg text-[10px] font-bold border inline-flex items-center gap-1 cursor-pointer"
                      style={{
                        backgroundColor: eraserActive ? 'var(--gold-soft)' : 'var(--bg-surface)',
                        color: eraserActive ? 'var(--accent-gold)' : 'var(--text-primary)',
                        borderColor: 'var(--border-subtle)',
                      }}
                    >
                      <Eraser className="w-3 h-3" />
                      <span>ممحاة</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleClearSketch}
                      className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-rose-500/15 text-rose-600 cursor-pointer"
                    >
                      مسح اللوحة
                    </button>
                  </div>
                </div>
                <canvas
                  ref={sketchCanvasRef}
                  width={600}
                  height={240}
                  onPointerDown={handleSketchPointerDown}
                  onPointerMove={handleSketchPointerMove}
                  onPointerUp={handleSketchPointerUp}
                  onPointerCancel={handleSketchPointerUp}
                  className="w-full h-48 rounded-xl border border-dashed cursor-crosshair touch-none"
                  style={{
                    backgroundColor: activeNote.paperStyle === 'slate' ? '#0f172a' : '#ffffff',
                    borderColor: 'var(--border-subtle)',
                  }}
                />
              </div>
            )}

            {!sketchPadOpen && activeNote.sketchDataUrl && (
              <div className="rounded-2xl p-2 border bg-white/90" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 mb-1">
                  <span>الرسم المرفق</span>
                  <button
                    type="button"
                    onClick={() => setSketchPadOpen(true)}
                    className="text-emerald-700 underline cursor-pointer"
                  >
                    تعديل الرسم
                  </button>
                </div>
                <img src={activeNote.sketchDataUrl} alt="Note sketch" className="w-full max-h-40 object-contain" />
              </div>
            )}

            {/* Checklist Section */}
            <div className="rounded-2xl p-3 border space-y-2" style={{ borderColor: 'var(--border-subtle)' }}>
              <p className="text-xs font-bold">قائمة المهام أو المتابعة داخل الملاحظة:</p>
              <div className="space-y-1.5">
                {activeNote.checklist.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                    <button
                      type="button"
                      onClick={() =>
                        updateNote(activeNote.id, {
                          checklist: activeNote.checklist.map((c) =>
                            c.id === item.id ? { ...c, done: !c.done } : c
                          ),
                        })
                      }
                      className="flex items-center gap-2 flex-1 text-right cursor-pointer"
                    >
                      {item.done ? (
                        <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 shrink-0 opacity-60" />
                      )}
                      <span
                        className={item.done ? 'line-through opacity-60' : ''}
                        style={{ fontFamily: getArabicFontCss(activeNote.fontFamily) }}
                      >
                        {item.text}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateNote(activeNote.id, {
                          checklist: activeNote.checklist.filter((c) => c.id !== item.id),
                        })
                      }
                      className="p-1 rounded-lg hover:bg-red-500/15 text-red-500 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  value={newTaskText}
                  onChange={(e) => setNewTaskText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddChecklistItem();
                    }
                  }}
                  placeholder="أضف مهمة أو عنصر مراجعة..."
                  className="flex-1 rounded-xl px-3 py-1.5 text-xs border outline-none bg-transparent"
                  style={{ borderColor: 'var(--border-subtle)' }}
                />
                <button
                  type="button"
                  onClick={handleAddChecklistItem}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-contrast)',
                  }}
                >
                  إضافة
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
