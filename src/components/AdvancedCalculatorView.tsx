import React, { useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  Check,
  Copy,
  Delete,
  History,
  Percent,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Language } from '../types';

interface CalcHistoryItem {
  id: string;
  expr: string;
  result: string;
  ts: number;
}

const HISTORY_STORAGE_KEY = 'maalem_sci_calc_history_v1';

// Safe recursive-descent math expression evaluator (no eval / no Function)
function evaluateMathExpression(raw: string, degMode: boolean): number {
  const cleaned = raw
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/π/g, `(${Math.PI})`)
    .replace(/(?<![a-zA-Z])e(?![a-zA-Z0-9])/g, `(${Math.E})`)
    .replace(/\s+/g, '');

  if (!cleaned) return 0;

  let i = 0;

  const peek = () => cleaned[i] ?? '';
  const consume = () => cleaned[i++] ?? '';

  const factorial = (n: number): number => {
    if (n < 0 || !Number.isFinite(n)) return NaN;
    if (n > 170) return Infinity;
    const k = Math.floor(n);
    if (Math.abs(n - k) > 1e-9) return NaN;
    let res = 1;
    for (let j = 2; j <= k; j++) res *= j;
    return res;
  };

  const toRad = (v: number) => (degMode ? (v * Math.PI) / 180 : v);
  const fromRad = (v: number) => (degMode ? (v * 180) / Math.PI : v);

  const parseExpression = (): number => {
    let left = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = consume();
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  };

  const parseTerm = (): number => {
    let left = parsePower();
    while (peek() === '*' || peek() === '/') {
      const op = consume();
      const right = parsePower();
      left = op === '*' ? left * right : left / right;
    }
    return left;
  };

  const parsePower = (): number => {
    let base = parseUnary();
    if (peek() === '^') {
      consume();
      const exp = parsePower();
      base = Math.pow(base, exp);
    }
    return base;
  };

  const parseUnary = (): number => {
    if (peek() === '+') {
      consume();
      return parseUnary();
    }
    if (peek() === '-') {
      consume();
      return -parseUnary();
    }
    return parsePostfix();
  };

  const parsePostfix = (): number => {
    let val = parsePrimary();
    while (peek() === '!' || peek() === '%') {
      const ch = consume();
      if (ch === '!') val = factorial(val);
      if (ch === '%') val = val / 100;
    }
    return val;
  };

  const parsePrimary = (): number => {
    if (peek() === '(') {
      consume();
      const val = parseExpression();
      if (peek() === ')') consume();
      return val;
    }

    // Named functions
    const fnMatch = cleaned.slice(i).match(/^(asin|acos|atan|sin|cos|tan|sqrt|cbrt|log|ln|abs|exp)\(/i);
    if (fnMatch) {
      const fn = fnMatch[1].toLowerCase();
      i += fn.length + 1;
      const arg = parseExpression();
      if (peek() === ')') consume();
      switch (fn) {
        case 'sin':
          return Math.sin(toRad(arg));
        case 'cos':
          return Math.cos(toRad(arg));
        case 'tan':
          return Math.tan(toRad(arg));
        case 'asin':
          return fromRad(Math.asin(arg));
        case 'acos':
          return fromRad(Math.acos(arg));
        case 'atan':
          return fromRad(Math.atan(arg));
        case 'sqrt':
          return Math.sqrt(arg);
        case 'cbrt':
          return Math.cbrt(arg);
        case 'log':
          return Math.log10(arg);
        case 'ln':
          return Math.log(arg);
        case 'abs':
          return Math.abs(arg);
        case 'exp':
          return Math.exp(arg);
        default:
          return NaN;
      }
    }

    const numMatch = cleaned.slice(i).match(/^(?:\d+\.?\d*|\.\d+)(?:E[+-]?\d+)?/i);
    if (numMatch) {
      i += numMatch[0].length;
      return Number(numMatch[0]);
    }

    throw new Error('Syntax Error');
  };

  const result = parseExpression();
  if (i < cleaned.length) {
    throw new Error('Syntax Error');
  }
  return result;
}

function formatCalcNumber(num: number): string {
  if (!Number.isFinite(num)) return Number.isNaN(num) ? 'خطأ' : '∞';
  if (Math.abs(num) < 1e-12) return '0';
  if (Math.abs(num) >= 1e12 || (Math.abs(num) > 0 && Math.abs(num) < 1e-7)) {
    return num.toExponential(6).replace(/\.?0+e/, 'e');
  }
  return Number(num.toPrecision(12)).toString();
}

export const AdvancedCalculatorView: React.FC<{ language: Language }> = ({ language }) => {
  const isAr = language === 'ar';
  const [mode, setMode] = useState<'scientific' | 'percent_bmi' | 'quadratic' | 'age'>('scientific');
  const [expr, setExpr] = useState<string>('');
  const [displayResult, setDisplayResult] = useState<string>('0');
  const [degMode, setDegMode] = useState<boolean>(true);
  const [memory, setMemory] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);
  const [calcTheme, setCalcTheme] = useState<'emerald' | 'obsidian' | 'bronze' | 'royal'>('emerald');
  const [historyOpen, setHistoryOpen] = useState<boolean>(false);
  const [history, setHistory] = useState<CalcHistoryItem[]>(() => {
    try {
      const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
      const parsed = raw ? (JSON.parse(raw) as CalcHistoryItem[]) : [];
      return Array.isArray(parsed) ? parsed.slice(0, 40) : [];
    } catch {
      return [];
    }
  });

  // Extra calculators state
  const [baseAmount, setBaseAmount] = useState<string>('1000');
  const [pctValue, setPctValue] = useState<string>('15');
  const [weightKg, setWeightKg] = useState<string>('72');
  const [heightCm, setHeightCm] = useState<string>('175');

  const [quadA, setQuadA] = useState<string>('1');
  const [quadB, setQuadB] = useState<string>('-5');
  const [quadC, setQuadC] = useState<string>('6');

  const [birthDate, setBirthDate] = useState<string>('1995-05-15');

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // ignore
    }
  }, [history]);

  // Live preview evaluation while typing
  useEffect(() => {
    if (!expr.trim()) {
      setDisplayResult('0');
      return;
    }
    try {
      const openCount = (expr.match(/\(/g) || []).length;
      const closeCount = (expr.match(/\)/g) || []).length;
      const autoClosed = openCount > closeCount ? expr + ')'.repeat(openCount - closeCount) : expr;
      const val = evaluateMathExpression(autoClosed, degMode);
      if (Number.isFinite(val)) {
        setDisplayResult(formatCalcNumber(val));
      }
    } catch {
      // Keep last valid preview until '='
    }
  }, [expr, degMode]);

  const themePalette = useMemo(() => {
    switch (calcTheme) {
      case 'obsidian':
        return { header: 'linear-gradient(135deg, #0F172A, #1E293B)', accent: '#F59E0B', btnOp: '#334155' };
      case 'bronze':
        return { header: 'linear-gradient(135deg, #4A3525, #7A5434)', accent: '#D97706', btnOp: '#6B4E37' };
      case 'royal':
        return { header: 'linear-gradient(135deg, #1E3A8A, #0F766E)', accent: '#0284C7', btnOp: '#1E40AF' };
      default:
        return { header: 'linear-gradient(135deg, #065F46, #0F766E)', accent: '#0D9488', btnOp: '#0F766E' };
    }
  }, [calcTheme]);

  const appendToken = (token: string) => {
    setExpr((prev) => prev + token);
  };

  const handleEquals = () => {
    if (!expr.trim()) return;
    try {
      const openCount = (expr.match(/\(/g) || []).length;
      const closeCount = (expr.match(/\)/g) || []).length;
      const balanced = openCount > closeCount ? expr + ')'.repeat(openCount - closeCount) : expr;
      const val = evaluateMathExpression(balanced, degMode);
      const formatted = formatCalcNumber(val);
      setDisplayResult(formatted);
      if (formatted !== 'خطأ') {
        setHistory((prev) => [
          { id: `${Date.now()}`, expr: balanced, result: formatted, ts: Date.now() },
          ...prev.slice(0, 39),
        ]);
        setExpr(formatted === '∞' ? '' : formatted);
      }
    } catch {
      setDisplayResult(isAr ? 'خطأ رياضي' : 'Error');
    }
  };

  const handleCopyResult = async () => {
    try {
      await navigator.clipboard.writeText(displayResult);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      // ignore
    }
  };

  const bmiCalc = useMemo(() => {
    const w = parseFloat(weightKg);
    const h = parseFloat(heightCm) / 100;
    if (!Number.isFinite(w) || !Number.isFinite(h) || h <= 0) return null;
    const bmi = w / (h * h);
    let label = isAr ? 'وزن مثالي' : 'Normal';
    let color = '#059669';
    if (bmi < 18.5) {
      label = isAr ? 'نحافة' : 'Underweight';
      color = '#0284C7';
    } else if (bmi >= 25 && bmi < 30) {
      label = isAr ? 'زيادة وزن' : 'Overweight';
      color = '#D97706';
    } else if (bmi >= 30) {
      label = isAr ? 'سمنة' : 'Obese';
      color = '#DC2626';
    }
    return { bmi: bmi.toFixed(1), label, color };
  }, [weightKg, heightCm, isAr]);

  const quadResult = useMemo(() => {
    const a = parseFloat(quadA);
    const b = parseFloat(quadB);
    const c = parseFloat(quadC);
    if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(c) || a === 0) return null;
    const delta = b * b - 4 * a * c;
    if (delta > 0) {
      const x1 = (-b + Math.sqrt(delta)) / (2 * a);
      const x2 = (-b - Math.sqrt(delta)) / (2 * a);
      return { delta: formatCalcNumber(delta), roots: `x₁ = ${formatCalcNumber(x1)}  |  x₂ = ${formatCalcNumber(x2)}` };
    }
    if (delta === 0) {
      return { delta: '0', roots: `x = ${formatCalcNumber(-b / (2 * a))}` };
    }
    const real = formatCalcNumber(-b / (2 * a));
    const imag = formatCalcNumber(Math.sqrt(-delta) / (2 * a));
    return { delta: formatCalcNumber(delta), roots: `x₁ = ${real} + ${imag}i  |  x₂ = ${real} − ${imag}i` };
  }, [quadA, quadB, quadC]);

  const ageDetails = useMemo(() => {
    const bd = new Date(birthDate);
    const now = new Date();
    if (Number.isNaN(bd.getTime()) || bd > now) return null;
    let years = now.getFullYear() - bd.getFullYear();
    let months = now.getMonth() - bd.getMonth();
    let days = now.getDate() - bd.getDate();
    if (days < 0) {
      months -= 1;
      const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
      days += prevMonth.getDate();
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }
    const totalDays = Math.floor((now.getTime() - bd.getTime()) / (1000 * 60 * 60 * 24));
    const nextBday = new Date(now.getFullYear(), bd.getMonth(), bd.getDate());
    if (nextBday < now) nextBday.setFullYear(now.getFullYear() + 1);
    const daysLeft = Math.ceil((nextBday.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return { years, months, days, totalDays, daysLeft };
  }, [birthDate]);

  const amt = parseFloat(baseAmount) || 0;
  const pct = parseFloat(pctValue) || 0;

  return (
    <section className="space-y-5 pb-12">
      {/* Header Banner */}
      <div
        className="rounded-3xl p-5 sm:p-6 text-white shadow-xl flex flex-wrap items-center justify-between gap-4"
        style={{ background: themePalette.header }}
      >
        <div className="flex items-center gap-3">
          <span className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
            <Calculator className="w-6 h-6" />
          </span>
          <div>
            <h2 className="font-arabic-serif text-xl sm:text-2xl font-bold">
              {isAr ? 'الآلة الحاسبة العلمية المتطورة' : 'Advanced Scientific Calculator'}
            </h2>
            <p className="text-xs sm:text-sm text-white/85">
              {isAr
                ? 'حسابات مثلثية ولوغاريتمية، حل معادلات، نسب مئوية، مؤشر كتلة الجسم وحساب العمر'
                : 'Trig, logs, equations, percentages, BMI & exact age'}
            </p>
          </div>
        </div>

        {/* Theme Switcher */}
        <div className="flex items-center gap-1.5">
          {(
            [
              { id: 'emerald', color: '#065F46', label: 'زمردي' },
              { id: 'obsidian', color: '#0F172A', label: 'ليلي' },
              { id: 'bronze', color: '#5A4330', label: 'برونزي' },
              { id: 'royal', color: '#1E3A8A', label: 'ملكي' },
            ] as const
          ).map((th) => (
            <button
              key={th.id}
              type="button"
              onClick={() => setCalcTheme(th.id)}
              title={th.label}
              className={`w-7 h-7 rounded-full border-2 transition-transform ${
                calcTheme === th.id ? 'border-white scale-110' : 'border-white/40'
              }`}
              style={{ backgroundColor: th.color }}
            />
          ))}
        </div>
      </div>

      {/* Mode Switch Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'scientific', ar: 'الحاسبة العلمية', en: 'Scientific', icon: Calculator },
            { id: 'percent_bmi', ar: 'النسب والوزن المثالي', en: 'Percent & BMI', icon: Percent },
            { id: 'quadratic', ar: 'المعادلات (درجة ٢)', en: 'Equations', icon: Sparkles },
            { id: 'age', ar: 'حاسبة العمر الدقيقة', en: 'Age Calc', icon: History },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className="min-h-[44px] px-4 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all whitespace-nowrap"
              style={{
                backgroundColor: active ? themePalette.accent : 'var(--bg-surface)',
                color: active ? '#FFFFFF' : 'var(--text-primary)',
                border: `1px solid ${active ? themePalette.accent : 'var(--border-subtle)'}`,
              }}
            >
              <Icon className="w-4 h-4" />
              <span>{isAr ? tab.ar : tab.en}</span>
            </button>
          );
        })}
      </div>

      {/* Scientific Calculator */}
      {mode === 'scientific' && (
        <div
          className="rounded-3xl p-4 sm:p-5 space-y-4 shadow-lg max-w-xl mx-auto"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1.5px solid var(--border-subtle)',
          }}
        >
          {/* LCD Screen */}
          <div
            className="rounded-2xl p-4 space-y-2 shadow-inner"
            style={{ backgroundColor: '#0F172A', color: '#F8FAFC' }}
          >
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDegMode((v) => !v)}
                  className="px-2 py-0.5 rounded-md bg-white/10 text-amber-300"
                >
                  {degMode ? 'DEG' : 'RAD'}
                </button>
                {memory !== 0 && <span className="text-emerald-400">M = {formatCalcNumber(memory)}</span>}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setHistoryOpen((v) => !v)}
                  className="px-2 py-1 rounded-lg bg-white/10 text-slate-200 flex items-center gap-1"
                >
                  <History className="w-3.5 h-3.5" />
                  <span>{history.length}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopyResult()}
                  className="px-2 py-1 rounded-lg bg-white/10 text-slate-200 flex items-center gap-1"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div dir="ltr" className="min-h-[28px] text-right font-mono text-sm sm:text-base text-slate-300 break-all">
              {expr || '0'}
            </div>
            <div dir="ltr" className="text-right font-mono text-3xl sm:text-4xl font-extrabold text-white tracking-tight break-all">
              {displayResult}
            </div>
          </div>

          {/* Collapsible History Drawer */}
          {historyOpen && (
            <div
              className="rounded-2xl p-3 max-h-48 overflow-y-auto space-y-1.5"
              style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
            >
              <div className="flex items-center justify-between text-xs font-bold mb-1" style={{ color: 'var(--text-secondary)' }}>
                <span>{isAr ? 'سجل العمليات المحفوظ' : 'Saved History'}</span>
                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setHistory([])}
                    className="text-rose-500 flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{isAr ? 'مسح' : 'Clear'}</span>
                  </button>
                )}
              </div>
              {history.length === 0 ? (
                <p className="text-xs opacity-70 text-center py-3">
                  {isAr ? 'لا توجد عمليات بعد' : 'No history yet'}
                </p>
              ) : (
                history.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => setExpr(h.result)}
                    className="w-full px-3 py-2 rounded-xl flex items-center justify-between text-xs font-mono hover:opacity-85"
                    style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                  >
                    <span dir="ltr" className="truncate opacity-75">{h.expr}</span>
                    <span dir="ltr" className="font-bold ms-2" style={{ color: themePalette.accent }}>= {h.result}</span>
                  </button>
                ))
              )}
            </div>
          )}

          {/* Memory Row */}
          <div dir="ltr" className="grid grid-cols-5 gap-1.5 text-xs font-bold">
            {[
              { label: 'MC', act: () => setMemory(0) },
              { label: 'MR', act: () => appendToken(formatCalcNumber(memory)) },
              { label: 'M+', act: () => setMemory((m) => m + (parseFloat(displayResult) || 0)) },
              { label: 'M-', act: () => setMemory((m) => m - (parseFloat(displayResult) || 0)) },
              { label: 'Ans', act: () => history[0] && appendToken(history[0].result) },
            ].map((b) => (
              <button
                key={b.label}
                type="button"
                onClick={b.act}
                className="min-h-[38px] rounded-xl transition-transform active:scale-95"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)' }}
              >
                {b.label}
              </button>
            ))}
          </div>

          {/* Scientific Row */}
          <div dir="ltr" className="grid grid-cols-5 gap-1.5 text-xs sm:text-sm font-bold">
            {[
              { label: 'sin', token: 'sin(' },
              { label: 'cos', token: 'cos(' },
              { label: 'tan', token: 'tan(' },
              { label: 'log', token: 'log(' },
              { label: 'ln', token: 'ln(' },
              { label: '√', token: 'sqrt(' },
              { label: 'xʸ', token: '^' },
              { label: 'π', token: 'π' },
              { label: 'e', token: 'e' },
              { label: 'n!', token: '!' },
              { label: '(', token: '(' },
              { label: ')', token: ')' },
              { label: 'asin', token: 'asin(' },
              { label: 'acos', token: 'acos(' },
              { label: '%', token: '%' },
            ].map((b) => (
              <button
                key={b.label}
                type="button"
                onClick={() => appendToken(b.token)}
                className="min-h-[44px] rounded-xl font-mono transition-transform active:scale-95"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: themePalette.accent, border: '1px solid var(--border-subtle)' }}
              >
                {b.label}
              </button>
            ))}
          </div>

          {/* Main Keypad */}
          <div dir="ltr" className="grid grid-cols-4 gap-2 text-lg font-bold">
            <button
              type="button"
              onClick={() => {
                setExpr('');
                setDisplayResult('0');
              }}
              className="min-h-[54px] rounded-2xl bg-rose-600 text-white flex items-center justify-center gap-1 transition-transform active:scale-95"
            >
              <RotateCcw className="w-4 h-4" />
              <span>C</span>
            </button>
            <button
              type="button"
              onClick={() => setExpr((p) => p.slice(0, -1))}
              className="min-h-[54px] rounded-2xl bg-amber-600 text-white flex items-center justify-center transition-transform active:scale-95"
              aria-label="حذف"
            >
              <Delete className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => appendToken('÷')}
              className="min-h-[54px] rounded-2xl text-white text-xl transition-transform active:scale-95"
              style={{ backgroundColor: themePalette.btnOp }}
            >
              ÷
            </button>
            <button
              type="button"
              onClick={() => appendToken('×')}
              className="min-h-[54px] rounded-2xl text-white text-xl transition-transform active:scale-95"
              style={{ backgroundColor: themePalette.btnOp }}
            >
              ×
            </button>

            {['7', '8', '9'].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => appendToken(d)}
                className="min-h-[56px] rounded-2xl font-mono text-xl transition-transform active:scale-95"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
              >
                {d}
              </button>
            ))}
            <button
              type="button"
              onClick={() => appendToken('−')}
              className="min-h-[56px] rounded-2xl text-white text-xl transition-transform active:scale-95"
              style={{ backgroundColor: themePalette.btnOp }}
            >
              −
            </button>

            {['4', '5', '6'].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => appendToken(d)}
                className="min-h-[56px] rounded-2xl font-mono text-xl transition-transform active:scale-95"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
              >
                {d}
              </button>
            ))}
            <button
              type="button"
              onClick={() => appendToken('+')}
              className="min-h-[56px] rounded-2xl text-white text-xl transition-transform active:scale-95"
              style={{ backgroundColor: themePalette.btnOp }}
            >
              +
            </button>

            {['1', '2', '3'].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => appendToken(d)}
                className="min-h-[56px] rounded-2xl font-mono text-xl transition-transform active:scale-95"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
              >
                {d}
              </button>
            ))}
            <button
              type="button"
              onClick={handleEquals}
              className="min-h-[56px] row-span-2 rounded-2xl text-white text-2xl font-extrabold shadow-lg transition-transform active:scale-95"
              style={{ backgroundColor: themePalette.accent }}
            >
              =
            </button>

            <button
              type="button"
              onClick={() => appendToken('0')}
              className="min-h-[56px] col-span-2 rounded-2xl font-mono text-xl transition-transform active:scale-95"
              style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
            >
              0
            </button>
            <button
              type="button"
              onClick={() => appendToken('.')}
              className="min-h-[56px] rounded-2xl font-mono text-2xl transition-transform active:scale-95"
              style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
            >
              .
            </button>
          </div>
        </div>
      )}

      {/* Percentages & BMI */}
      {mode === 'percent_bmi' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-3xl p-5 space-y-4 shadow-sm" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
            <h3 className="font-arabic-serif text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
              {isAr ? 'حاسبة النسبة المئوية والتخفيضات' : 'Percentage & Discount Calculator'}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1 text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                <span>{isAr ? 'المبلغ الأصلي' : 'Amount'}</span>
                <input
                  type="number"
                  value={baseAmount}
                  onChange={(e) => setBaseAmount(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl font-mono text-base"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
                />
              </label>
              <label className="space-y-1 text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                <span>{isAr ? 'النسبة (%)' : 'Percent (%)'}</span>
                <input
                  type="number"
                  value={pctValue}
                  onChange={(e) => setPctValue(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl font-mono text-base"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
                />
              </label>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-3 rounded-2xl" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                <div className="text-[11px] opacity-75">{isAr ? 'قيمة النسبة' : 'Value'}</div>
                <div className="font-mono font-bold text-sm sm:text-base mt-0.5" style={{ color: themePalette.accent }}>
                  {formatCalcNumber((amt * pct) / 100)}
                </div>
              </div>
              <div className="p-3 rounded-2xl" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                <div className="text-[11px] opacity-75">{isAr ? 'بعد التخفيض' : 'Discounted'}</div>
                <div className="font-mono font-bold text-sm sm:text-base mt-0.5 text-emerald-600">
                  {formatCalcNumber(amt - (amt * pct) / 100)}
                </div>
              </div>
              <div className="p-3 rounded-2xl" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                <div className="text-[11px] opacity-75">{isAr ? 'بعد الزيادة' : 'Increased'}</div>
                <div className="font-mono font-bold text-sm sm:text-base mt-0.5 text-amber-600">
                  {formatCalcNumber(amt + (amt * pct) / 100)}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl p-5 space-y-4 shadow-sm" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
            <h3 className="font-arabic-serif text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
              {isAr ? 'حاسبة مؤشر كتلة الجسم (BMI)' : 'Body Mass Index (BMI)'}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1 text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                <span>{isAr ? 'الوزن (كغ)' : 'Weight (kg)'}</span>
                <input
                  type="number"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl font-mono text-base"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
                />
              </label>
              <label className="space-y-1 text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                <span>{isAr ? 'الطول (سم)' : 'Height (cm)'}</span>
                <input
                  type="number"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl font-mono text-base"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
                />
              </label>
            </div>
            {bmiCalc && (
              <div className="p-4 rounded-2xl text-center space-y-1" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                <div className="font-mono text-3xl font-extrabold" style={{ color: bmiCalc.color }}>
                  {bmiCalc.bmi}
                </div>
                <div className="text-sm font-bold" style={{ color: bmiCalc.color }}>
                  {bmiCalc.label}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Quadratic Solver */}
      {mode === 'quadratic' && (
        <div className="rounded-3xl p-5 space-y-4 shadow-sm max-w-xl mx-auto" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
          <h3 className="font-arabic-serif text-lg font-bold text-center" style={{ color: 'var(--text-primary)' }}>
            {isAr ? 'حل معادلة من الدرجة الثانية: ax² + bx + c = 0' : 'Quadratic Solver: ax² + bx + c = 0'}
          </h3>
          <div dir="ltr" className="grid grid-cols-3 gap-3">
            {[
              { label: 'a', val: quadA, set: setQuadA },
              { label: 'b', val: quadB, set: setQuadB },
              { label: 'c', val: quadC, set: setQuadC },
            ].map((f) => (
              <label key={f.label} className="space-y-1 text-center font-mono text-sm font-bold" style={{ color: 'var(--text-secondary)' }}>
                <span>{f.label}</span>
                <input
                  type="number"
                  value={f.val}
                  onChange={(e) => f.set(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl text-center font-mono text-base"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
                />
              </label>
            ))}
          </div>
          {quadResult && (
            <div className="p-4 rounded-2xl text-center space-y-2" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
              <div className="text-xs font-bold opacity-75">Δ = {quadResult.delta}</div>
              <div dir="ltr" className="font-mono text-base sm:text-lg font-extrabold" style={{ color: themePalette.accent }}>
                {quadResult.roots}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Exact Age Calculator */}
      {mode === 'age' && (
        <div className="rounded-3xl p-5 space-y-4 shadow-sm max-w-xl mx-auto" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
          <h3 className="font-arabic-serif text-lg font-bold text-center" style={{ color: 'var(--text-primary)' }}>
            {isAr ? 'حاسبة العمر الدقيقة بالسنوات والأشهر والأيام' : 'Exact Age Calculator'}
          </h3>
          <input
            type="date"
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            className="w-full min-h-[48px] px-4 rounded-2xl text-center font-mono text-base"
            style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
          />
          {ageDetails && (
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="p-3.5 rounded-2xl" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                <div className="font-mono text-2xl font-extrabold" style={{ color: themePalette.accent }}>{ageDetails.years}</div>
                <div className="text-xs font-bold opacity-75">{isAr ? 'سنة' : 'Years'}</div>
              </div>
              <div className="p-3.5 rounded-2xl" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                <div className="font-mono text-2xl font-extrabold" style={{ color: themePalette.accent }}>{ageDetails.months}</div>
                <div className="text-xs font-bold opacity-75">{isAr ? 'شهر' : 'Months'}</div>
              </div>
              <div className="p-3.5 rounded-2xl" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                <div className="font-mono text-2xl font-extrabold" style={{ color: themePalette.accent }}>{ageDetails.days}</div>
                <div className="text-xs font-bold opacity-75">{isAr ? 'يوم' : 'Days'}</div>
              </div>
              <div className="col-span-3 p-3 rounded-2xl text-xs font-bold flex flex-wrap items-center justify-between gap-2" style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-secondary)' }}>
                <span>{isAr ? `إجمالي الأيام: ${ageDetails.totalDays.toLocaleString()} يوماً` : `Total: ${ageDetails.totalDays} days`}</span>
                <span>{isAr ? `عيد الميلاد القادم بعد ${ageDetails.daysLeft} يوماً` : `Next birthday in ${ageDetails.daysLeft}d`}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
