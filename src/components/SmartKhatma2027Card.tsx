import React, { useEffect, useState } from 'react';
import { Bell, BellOff, BookOpen, CheckCircle2, Download, RotateCcw, Share2, Sparkles } from 'lucide-react';
import { formatDigits } from '../data/adhkar';

const STORAGE_KEY = 'zad_khatma_planner_2027_v1';

interface Khatma2027State {
  targetDays: number;
  completedPages: number;
  reminderEnabled: boolean;
  reminderTime: string;
  lastCheckInDate: string;
}

const DEFAULT_STATE: Khatma2027State = {
  targetDays: 30,
  completedPages: 0,
  reminderEnabled: false,
  reminderTime: '06:00',
  lastCheckInDate: '',
};

const DURATION_PRESETS = [
  { days: 7, label: '7 أيام' },
  { days: 15, label: '15 يوماً' },
  { days: 30, label: '30 يوماً' },
  { days: 60, label: '60 يوماً' },
  { days: 90, label: '90 يوماً' },
];

export const SmartKhatma2027Card: React.FC<{
  currentPage?: number;
  sampleAyahText?: string;
  sampleAyahRef?: string;
}> = ({
  currentPage = 1,
  sampleAyahText = 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
  sampleAyahRef = 'سورة الرعد · الآية 28',
}) => {
  const [state, setState] = useState<Khatma2027State>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return { ...DEFAULT_STATE, ...(JSON.parse(raw) as Partial<Khatma2027State>) };
    } catch {
      // ignore
    }
    return DEFAULT_STATE;
  });
  const [cardSavedMsg, setCardSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  const TOTAL_PAGES = 604;
  const dailyPages = Math.ceil(TOTAL_PAGES / state.targetDays);
  const dailyPerPrayer = Math.ceil(dailyPages / 5);
  const remainingPages = Math.max(0, TOTAL_PAGES - state.completedPages);
  const pct = Math.min(100, Math.round((state.completedPages / TOTAL_PAGES) * 100));
  const todayStr = new Date().toISOString().slice(0, 10);
  const checkedToday = state.lastCheckInDate === todayStr;

  const finishDate = new Date();
  finishDate.setDate(finishDate.getDate() + Math.ceil(remainingPages / Math.max(1, dailyPages)));
  const finishLabel = finishDate.toLocaleDateString('ar-DZ', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const handleLogDailyWird = () => {
    setState((prev) => ({
      ...prev,
      completedPages: Math.min(TOTAL_PAGES, prev.completedPages + Math.ceil(TOTAL_PAGES / prev.targetDays)),
      lastCheckInDate: todayStr,
    }));
  };

  const handleSyncFromMushaf = () => {
    setState((prev) => ({
      ...prev,
      completedPages: Math.max(prev.completedPages, Math.min(TOTAL_PAGES, currentPage)),
    }));
  };

  const handleGenerateAyahCard = async () => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1080;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Rich emerald-gold gradient background
      const grad = ctx.createLinearGradient(0, 0, 1080, 1080);
      grad.addColorStop(0, '#041C1E');
      grad.addColorStop(0.5, '#0A4E55');
      grad.addColorStop(1, '#06272B');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1080, 1080);

      // Ornate gold double frame
      ctx.strokeStyle = 'rgba(232, 194, 102, 0.72)';
      ctx.lineWidth = 6;
      ctx.strokeRect(48, 48, 984, 984);
      ctx.strokeStyle = 'rgba(232, 194, 102, 0.3)';
      ctx.lineWidth = 2;
      ctx.strokeRect(70, 70, 940, 940);

      // Header emblem
      ctx.fillStyle = '#FDE68A';
      ctx.font = 'bold 34px "Amiri", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('✦ زاد المسلم · 2027 ✦', 540, 160);

      // Ayah text (wrapped nicely)
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 58px "Amiri", Georgia, serif';
      const words = `﴿ ${sampleAyahText} ﴾`.split(' ');
      const lines: string[] = [];
      let line = '';
      for (const w of words) {
        const test = line ? `${line} ${w}` : w;
        if (ctx.measureText(test).width > 820) {
          lines.push(line);
          line = w;
        } else {
          line = test;
        }
      }
      if (line) lines.push(line);
      const startY = 520 - ((lines.length - 1) * 86) / 2;
      lines.forEach((ln, idx) => {
        ctx.fillText(ln, 540, startY + idx * 86);
      });

      // Reference
      ctx.fillStyle = '#FDE68A';
      ctx.font = 'bold 36px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText(sampleAyahRef, 540, 840);

      // Footer
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.font = '26px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText('صدقة جارية · المصحف الشريف', 540, 955);

      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) return;

      const file = new File([blob], 'zad-almuslim-ayah-card.png', { type: 'image/png' });
      if (typeof navigator.share === 'function' && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: sampleAyahRef, text: sampleAyahText });
        setCardSavedMsg('تم فتح قائمة مشاركة البطاقة بنجاح ✓');
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'zad-almuslim-ayah-card.png';
        a.click();
        URL.revokeObjectURL(url);
        setCardSavedMsg('تم تنزيل بطاقة الآية الفخمة بصيغة PNG ✓');
      }
      window.setTimeout(() => setCardSavedMsg(null), 3500);
    } catch {
      setCardSavedMsg('تعذّر إنشاء البطاقة حالياً.');
    }
  };

  return (
    <section className="card-2027-gold rounded-3xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div
            className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
          >
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-black text-[var(--text-primary)]">
              مخطط الختمة الذكي 2027
            </h3>
            <p className="text-[11px] text-[var(--text-secondary)]">
              احسب وردك اليومي تلقائياً وشارك الآيات كبطاقات إسلامية فخمة
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            setState((prev) => ({ ...prev, reminderEnabled: !prev.reminderEnabled }))
          }
          className="min-h-[34px] px-3 rounded-full border text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
          style={{
            backgroundColor: state.reminderEnabled ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
            borderColor: state.reminderEnabled ? 'var(--accent-primary)' : 'var(--border-subtle)',
            color: state.reminderEnabled ? 'var(--accent-contrast)' : 'var(--text-primary)',
          }}
        >
          {state.reminderEnabled ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
          <span>{state.reminderEnabled ? `تذكير ${state.reminderTime}` : 'تفعيل التذكير اليومي'}</span>
        </button>
      </div>

      {/* Duration selector */}
      <div className="flex flex-wrap gap-1.5">
        {DURATION_PRESETS.map((p) => {
          const active = state.targetDays === p.days;
          return (
            <button
              key={p.days}
              type="button"
              onClick={() => setState((prev) => ({ ...prev, targetDays: p.days }))}
              className="min-h-[34px] px-3 rounded-xl border text-xs font-bold cursor-pointer transition"
              style={{
                backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
              }}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      {/* Daily target summary */}
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-2xl p-2.5 bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)]">
          <div className="text-[10px] font-bold text-[var(--text-muted)]">الورد اليومي</div>
          <div className="text-base font-black text-[var(--accent-primary)] tabular-nums">
            {formatDigits(dailyPages)} ص
          </div>
        </div>
        <div className="rounded-2xl p-2.5 bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)]">
          <div className="text-[10px] font-bold text-[var(--text-muted)]">بعد كل صلاة</div>
          <div className="text-base font-black text-[var(--text-primary)] tabular-nums">
            {formatDigits(dailyPerPrayer)} ص
          </div>
        </div>
        <div className="rounded-2xl p-2.5 bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)]">
          <div className="text-[10px] font-bold text-[var(--text-muted)]">المتبقي</div>
          <div className="text-base font-black text-[var(--accent-gold)] tabular-nums">
            {formatDigits(remainingPages)} ص
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px] font-bold">
          <span className="text-[var(--text-secondary)]">
            التقدّم: {formatDigits(state.completedPages)} / {formatDigits(TOTAL_PAGES)} صفحة ({formatDigits(pct)}%)
          </span>
          <span className="text-[var(--accent-primary)]">الختم المتوقع: {finishLabel}</span>
        </div>
        <div className="h-2.5 w-full rounded-full bg-[var(--bg-surface-alt)] overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${pct}%`,
              background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-gold))',
            }}
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleLogDailyWird}
          className="flex-1 min-w-[140px] min-h-[40px] px-3 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>{checkedToday ? 'أضف ورداً إضافياً اليوم' : 'تسجيل إتمام ورد اليوم'}</span>
        </button>
        <button
          type="button"
          onClick={handleSyncFromMushaf}
          className="min-h-[40px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>مزامنة (ص{formatDigits(currentPage)})</span>
        </button>
        <button
          type="button"
          onClick={() => setState((prev) => ({ ...prev, completedPages: 0, lastCheckInDate: '' }))}
          aria-label="إعادة ضبط الختمة"
          className="min-h-[40px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Luxury Ayah Card Export */}
      <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-bold text-[var(--text-secondary)]">
          بطاقة قرآنية فخمة للمشاركة (1080×1080)
        </span>
        <button
          type="button"
          onClick={() => void handleGenerateAyahCard()}
          className="min-h-[36px] px-3 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer text-white"
          style={{ backgroundColor: '#0A4E55' }}
        >
          {typeof navigator.share === 'function' ? <Share2 className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
          <span>تصميم ومشاركة بطاقة الآية</span>
        </button>
      </div>
      {cardSavedMsg && (
        <div className="text-[11px] font-bold text-[var(--accent-primary)]">{cardSavedMsg}</div>
      )}
    </section>
  );
};
