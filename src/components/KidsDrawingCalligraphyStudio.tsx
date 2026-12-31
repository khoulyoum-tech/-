import React, { useEffect, useRef, useState } from 'react';
import { Download, Eraser, Palette, PenTool, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import { Language } from '../types';

type StudioMode = 'draw' | 'color' | 'calligraphy';

interface TemplateItem {
  id: string;
  label: string;
  drawOutline: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
}

const CALLIGRAPHY_LETTERS = [
  'أ', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص',
  'ض', 'ط', 'ظ', 'ع', 'غ', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'هـ', 'و', 'ي',
  'ﷲ', 'محمد', 'بسم الله',
];

const COLOR_SWATCHES = [
  '#0F172A', '#059669', '#0284C7', '#2563EB', '#7C3AED',
  '#DB2777', '#DC2626', '#EA580C', '#D97706', '#EAB308',
  '#16A34A', '#14B8A6', '#8B5CF6', '#FFFFFF',
];

const COLORING_TEMPLATES: TemplateItem[] = [
  {
    id: 'mosque',
    label: 'مسجد وقبة',
    drawOutline: (ctx, w, h) => {
      ctx.save();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, w, h);
      // Base building
      ctx.strokeRect(w * 0.2, h * 0.56, w * 0.6, h * 0.34);
      // Main dome
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.56, w * 0.22, Math.PI, 0);
      ctx.closePath();
      ctx.stroke();
      // Door arch
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.74, w * 0.08, Math.PI, 0);
      ctx.lineTo(w * 0.58, h * 0.9);
      ctx.lineTo(w * 0.42, h * 0.9);
      ctx.closePath();
      ctx.stroke();
      // Left & right minarets
      ctx.strokeRect(w * 0.12, h * 0.28, w * 0.08, h * 0.62);
      ctx.strokeRect(w * 0.8, h * 0.28, w * 0.08, h * 0.62);
      // Crescent on dome
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.26, 16, 0.3 * Math.PI, 1.7 * Math.PI);
      ctx.stroke();
      ctx.restore();
    },
  },
  {
    id: 'crescent_star',
    label: 'هلال ونجمة',
    drawOutline: (ctx, w, h) => {
      ctx.save();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 5;
      // Crescent
      ctx.beginPath();
      ctx.arc(w * 0.46, h * 0.5, 92, 0.25 * Math.PI, 1.75 * Math.PI);
      ctx.arc(w * 0.56, h * 0.48, 72, 1.72 * Math.PI, 0.28 * Math.PI, true);
      ctx.closePath();
      ctx.stroke();
      // 5-point star
      const cx = w * 0.66;
      const cy = h * 0.42;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 34 : 15;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        if (i === 0) ctx.moveTo(cx + r * Math.cos(a), cy + r * Math.sin(a));
        else ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a));
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    },
  },
  {
    id: 'flower',
    label: 'زهرة إسلامية',
    drawOutline: (ctx, w, h) => {
      ctx.save();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4;
      const cx = w / 2;
      const cy = h / 2;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.ellipse(
          cx + Math.cos(a) * 62,
          cy + Math.sin(a) * 62,
          44,
          24,
          a,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(cx, cy, 32, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    },
  },
  {
    id: 'lantern',
    label: 'فانوس رمضان',
    drawOutline: (ctx, w, h) => {
      ctx.save();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.17, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(w * 0.36, h * 0.34);
      ctx.lineTo(w * 0.5, h * 0.21);
      ctx.lineTo(w * 0.64, h * 0.34);
      ctx.closePath();
      ctx.stroke();
      ctx.strokeRect(w * 0.34, h * 0.34, w * 0.32, h * 0.42);
      ctx.beginPath();
      ctx.moveTo(w * 0.34, h * 0.76);
      ctx.lineTo(w * 0.26, h * 0.88);
      ctx.lineTo(w * 0.74, h * 0.88);
      ctx.lineTo(w * 0.66, h * 0.76);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    },
  },
];

export const KidsDrawingCalligraphyStudio: React.FC<{ language: Language }> = ({ language }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const historyRef = useRef<ImageData[]>([]);

  const [mode, setMode] = useState<StudioMode>('draw');
  const [color, setColor] = useState('#059669');
  const [brushSize, setBrushSize] = useState(10);
  const [eraser, setEraser] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(COLORING_TEMPLATES[0].id);
  const [selectedLetter, setSelectedLetter] = useState('أ');

  const resetCanvas = (targetMode = mode, tplId = selectedTemplate, letter = selectedLetter) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    historyRef.current = [];
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (targetMode === 'color') {
      const tpl = COLORING_TEMPLATES.find((t) => t.id === tplId) || COLORING_TEMPLATES[0];
      tpl.drawOutline(ctx, canvas.width, canvas.height);
    } else if (targetMode === 'calligraphy') {
      // Dotted Arabic calligraphy guidelines
      ctx.save();
      ctx.strokeStyle = '#E2E8F0';
      ctx.setLineDash([8, 8]);
      ctx.lineWidth = 2;
      [0.32, 0.56, 0.78].forEach((ratio) => {
        ctx.beginPath();
        ctx.moveTo(24, canvas.height * ratio);
        ctx.lineTo(canvas.width - 24, canvas.height * ratio);
        ctx.stroke();
      });
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
      ctx.font = 'bold 170px Amiri, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(letter, canvas.width / 2, canvas.height * 0.52);
      ctx.restore();
    }
  };

  useEffect(() => {
    resetCanvas(mode, selectedTemplate, selectedLetter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, selectedTemplate, selectedLetter]);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const startDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    historyRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    if (historyRef.current.length > 20) historyRef.current.shift();
    drawingRef.current = true;
    lastPtRef.current = getCoords(e);
    canvas.setPointerCapture(e.pointerId);
  };

  const moveDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pt = getCoords(e);
    const prev = lastPtRef.current || pt;
    ctx.save();
    ctx.strokeStyle = eraser ? '#FFFFFF' : color;
    ctx.lineWidth = eraser ? brushSize * 2.1 : brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    ctx.restore();
    lastPtRef.current = pt;
  };

  const endDraw = () => {
    drawingRef.current = false;
    lastPtRef.current = null;
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const prev = historyRef.current.pop();
    if (ctx && prev) ctx.putImageData(prev, 0, 0);
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `zad-kids-${mode}.png`;
    a.click();
  };

  return (
    <div
      className="rounded-3xl p-4 sm:p-6 space-y-4"
      style={{
        backgroundColor: 'var(--bg-surface)',
        border: '1px solid var(--border-subtle)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-arabic-serif text-lg sm:text-xl font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Palette className="w-5 h-5" style={{ color: 'var(--accent-gold)' }} />
            <span>{language === 'ar' ? 'استوديو الرسم والتلوين وتعليم الخط العربي' : 'Kids Art & Arabic Calligraphy Studio'}</span>
          </h3>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {language === 'ar'
              ? 'ارسم بحرية، لوّن رسومات إسلامية جميلة، وتدرّب على تتبع الحروف العربية'
              : 'Draw freely, color Islamic templates, and trace Arabic calligraphy'}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleUndo}
            className="min-h-[36px] px-3 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
            style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>تراجع</span>
          </button>
          <button
            type="button"
            onClick={() => resetCanvas()}
            className="min-h-[36px] px-3 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
            style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>مسح</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="min-h-[36px] px-3 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
            style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
          >
            <Download className="w-3.5 h-3.5" />
            <span>حفظ الرسم</span>
          </button>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'draw' as StudioMode, label: 'الرسم الحر', icon: <Sparkles className="w-3.5 h-3.5" /> },
          { id: 'color' as StudioMode, label: 'كتاب التلوين', icon: <Palette className="w-3.5 h-3.5" /> },
          { id: 'calligraphy' as StudioMode, label: 'تعليم الخط العربي', icon: <PenTool className="w-3.5 h-3.5" /> },
        ].map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => {
              setEraser(false);
              setMode(m.id);
            }}
            className="min-h-[38px] px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: mode === m.id ? 'var(--accent-gold)' : 'var(--bg-surface-alt)',
              color: mode === m.id ? '#0F172A' : 'var(--text-secondary)',
            }}
          >
            {m.icon}
            <span>{m.label}</span>
          </button>
        ))}
      </div>

      {mode === 'color' && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {COLORING_TEMPLATES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedTemplate(t.id)}
              className="px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer"
              style={{
                backgroundColor: selectedTemplate === t.id ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: selectedTemplate === t.id ? 'var(--accent-contrast)' : 'var(--text-primary)',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {mode === 'calligraphy' && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {CALLIGRAPHY_LETTERS.map((ltr) => (
            <button
              key={ltr}
              type="button"
              onClick={() => setSelectedLetter(ltr)}
              className="min-w-[40px] px-2.5 py-1.5 rounded-xl text-sm font-bold whitespace-nowrap font-arabic-serif cursor-pointer"
              style={{
                backgroundColor: selectedLetter === ltr ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: selectedLetter === ltr ? 'var(--accent-contrast)' : 'var(--text-primary)',
              }}
            >
              {ltr}
            </button>
          ))}
        </div>
      )}

      {/* Interactive Canvas */}
      <div className="rounded-2xl overflow-hidden border-2 border-slate-300 bg-white touch-none">
        <canvas
          ref={canvasRef}
          width={680}
          height={380}
          onPointerDown={startDraw}
          onPointerMove={moveDraw}
          onPointerUp={endDraw}
          onPointerCancel={endDraw}
          className="w-full h-auto block cursor-crosshair touch-none"
        />
      </div>

      {/* Palette + Brush Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {COLOR_SWATCHES.map((sw) => (
            <button
              key={sw}
              type="button"
              onClick={() => {
                setEraser(false);
                setColor(sw);
              }}
              aria-label={`Color ${sw}`}
              className="w-7 h-7 rounded-full border-2 cursor-pointer transition-transform active:scale-90"
              style={{
                backgroundColor: sw,
                borderColor: !eraser && color === sw ? '#0F172A' : 'rgba(100,116,139,0.4)',
                transform: !eraser && color === sw ? 'scale(1.15)' : undefined,
              }}
            />
          ))}
          <button
            type="button"
            onClick={() => setEraser((v) => !v)}
            className="min-h-[30px] px-2.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
            style={{
              backgroundColor: eraser ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
              color: eraser ? 'var(--accent-contrast)' : 'var(--text-primary)',
            }}
          >
            <Eraser className="w-3.5 h-3.5" />
            <span>ممحاة</span>
          </button>
        </div>

        <label className="flex items-center gap-2 text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
          <span>سمك القلم: {brushSize}</span>
          <input
            type="range"
            min={3}
            max={28}
            value={brushSize}
            onChange={(e) => setBrushSize(Number(e.target.value))}
            className="w-28 accent-emerald-600"
          />
        </label>
      </div>
    </div>
  );
};
