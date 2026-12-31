import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlignLeft,
  AlignRight,
  Bold,
  Download,
  FileSpreadsheet,
  FileText,
  Italic,
  Printer,
  RotateCcw,
  Table2,
  Underline,
} from 'lucide-react';
import { Language } from '../types';
import { downloadWordDoc, printOrSaveAsPdf } from '../utils/bookExporter';

const COLS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;
const ROWS = 12;

type SheetData = Record<string, string>;

const INITIAL_BUDGET_SHEET: SheetData = {
  A1: 'البند',
  B1: 'الكمية',
  C1: 'سعر الوحدة',
  D1: 'المجموع',
  A2: 'مشتريات منزلية',
  B2: '4',
  C2: '1200',
  D2: '=B2*C2',
  A3: 'كتب ومستلزمات',
  B3: '3',
  C3: '850',
  D3: '=B3*C3',
  A4: 'صدقات وكفالات',
  B4: '2',
  C4: '2000',
  D4: '=B4*C4',
  A5: 'الإجمالي الكلي',
  D5: '=SUM(D2:D4)',
  A6: 'المتوسط',
  D6: '=AVG(D2:D4)',
};

function colRowToKey(colIdx: number, rowIdx: number): string {
  return `${COLS[colIdx]}${rowIdx + 1}`;
}

function parseCellRef(ref: string): { colIdx: number; rowIdx: number } | null {
  const m = ref.trim().toUpperCase().match(/^([A-F])(\d{1,2})$/);
  if (!m) return null;
  const colIdx = COLS.indexOf(m[1] as (typeof COLS)[number]);
  const rowIdx = Number(m[2]) - 1;
  if (colIdx < 0 || rowIdx < 0 || rowIdx >= ROWS) return null;
  return { colIdx, rowIdx };
}

function expandRangeKeys(rangeStr: string): string[] {
  const parts = rangeStr.split(':');
  if (parts.length !== 2) return [];
  const start = parseCellRef(parts[0]);
  const end = parseCellRef(parts[1]);
  if (!start || !end) return [];
  const c1 = Math.min(start.colIdx, end.colIdx);
  const c2 = Math.max(start.colIdx, end.colIdx);
  const r1 = Math.min(start.rowIdx, end.rowIdx);
  const r2 = Math.max(start.rowIdx, end.rowIdx);
  const keys: string[] = [];
  for (let r = r1; r <= r2; r++) {
    for (let c = c1; c <= c2; c++) {
      keys.push(colRowToKey(c, r));
    }
  }
  return keys;
}

function evaluateSheetCell(
  key: string,
  sheet: SheetData,
  visited = new Set<string>()
): string | number {
  const raw = (sheet[key] ?? '').trim();
  if (!raw.startsWith('=')) {
    if (raw !== '' && !Number.isNaN(Number(raw))) return Number(raw);
    return raw;
  }
  if (visited.has(key)) return '#REF';
  const nextVisited = new Set(visited);
  nextVisited.add(key);

  const expr = raw.slice(1).trim();

  const fnMatch = expr.match(/^(SUM|AVG|MIN|MAX)\(([^)]+)\)$/i);
  if (fnMatch) {
    const fn = fnMatch[1].toUpperCase();
    const arg = fnMatch[2];
    const keys = arg.includes(':')
      ? expandRangeKeys(arg)
      : arg.split(',').map((s) => s.trim().toUpperCase());
    const nums = keys
      .map((k) => Number(evaluateSheetCell(k, sheet, nextVisited)))
      .filter((n) => Number.isFinite(n));
    if (nums.length === 0) return 0;
    if (fn === 'SUM') return nums.reduce((a, b) => a + b, 0);
    if (fn === 'AVG') return Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 100) / 100;
    if (fn === 'MIN') return Math.min(...nums);
    if (fn === 'MAX') return Math.max(...nums);
  }

  // Replace cell refs (e.g. A1, B2) with their numeric values cleanly
  const resolved = expr.replace(/\b([A-F]\d{1,2})\b/gi, (ref) => {
    const val = evaluateSheetCell(ref.toUpperCase(), sheet, nextVisited);
    const num = Number(val);
    return Number.isFinite(num) ? String(num) : '0';
  });

  // Safe arithmetic parser (+ - * / parentheses and numbers only)
  if (!/^[0-9+\-*/().\s]+$/.test(resolved)) {
    return '#ERR';
  }
  try {
    const tokens = resolved.match(/\d+(?:\.\d+)?|[+\-*/()]/g);
    if (!tokens) return '#ERR';
    let pos = 0;
    const peek = () => tokens[pos];
    const consume = () => tokens[pos++];

    const parseExpr = (): number => {
      let left = parseTerm();
      while (peek() === '+' || peek() === '-') {
        const op = consume();
        const right = parseTerm();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    };

    const parseTerm = (): number => {
      let left = parseFactor();
      while (peek() === '*' || peek() === '/') {
        const op = consume();
        const right = parseFactor();
        left = op === '*' ? left * right : right === 0 ? NaN : left / right;
      }
      return left;
    };

    const parseFactor = (): number => {
      const tok = peek();
      if (tok === '(') {
        consume();
        const val = parseExpr();
        if (peek() === ')') consume();
        return val;
      }
      if (tok === '-') {
        consume();
        return -parseFactor();
      }
      consume();
      return Number(tok ?? NaN);
    };

    const val = parseExpr();
    if (!Number.isFinite(val)) return '#DIV/0';
    return Math.round(val * 1000) / 1000;
  } catch {
    return '#ERR';
  }
}

export const OfficeSuiteView: React.FC<{ language: Language }> = ({ language }) => {
  const isAr = language === 'ar';
  const [activeApp, setActiveApp] = useState<'word' | 'excel'>('word');

  // --- WORD WRITER STATE ---
  const [docTitle, setDocTitle] = useState<string>(() => {
    try {
      return localStorage.getItem('maalem_word_title_v1') || 'مستند جديد بدون عنوان';
    } catch {
      return 'مستند جديد بدون عنوان';
    }
  });
  const [docDir, setDocDir] = useState<'rtl' | 'ltr'>('rtl');
  const [docHtml, setDocHtml] = useState<string>(() => {
    try {
      return (
        localStorage.getItem('maalem_word_html_v1') ||
        '<h2>بسم الله الرحمن الرحيم</h2><p>ابدأ كتابة مستندك، مقالك، أو تقريرك الإداري هنا مع دعم كامل للتنسيق العربي والطباعة والحفظ بصيغة Word.</p>'
      );
    } catch {
      return '';
    }
  });
  const editorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== docHtml) {
      editorRef.current.innerHTML = docHtml;
    }
  }, [activeApp]);

  useEffect(() => {
    try {
      localStorage.setItem('maalem_word_title_v1', docTitle);
      localStorage.setItem('maalem_word_html_v1', docHtml);
    } catch {
      // ignore
    }
  }, [docTitle, docHtml]);

  const applyFormat = (cmd: string, val?: string) => {
    try {
      document.execCommand(cmd, false, val);
      if (editorRef.current) setDocHtml(editorRef.current.innerHTML);
    } catch {
      // ignore
    }
  };

  const wordStats = useMemo(() => {
    const text = docHtml.replace(/<[^>]+>/g, ' ').trim();
    const words = text ? text.split(/\s+/).length : 0;
    return { words, chars: text.length };
  }, [docHtml]);

  const loadTemplate = (kind: 'letter' | 'report') => {
    const html =
      kind === 'letter'
        ? '<h3>الموضوع: طلب رسمي</h3><p>تحية طيبة وبعد،</p><p>يشرفني أن أتقدم إلى سيادتكم بهذا الطلب راجياً منكم التكرم بالنظر فيه...</p><p><strong>مع فائق التقدير والاحترام.</strong></p>'
        : '<h2>تقرير العمل والبحث الميداني</h2><p><strong>١. المقدمة والأهداف:</strong> عرض موجز لمحاور الدراسة.</p><p><strong>٢. النتائج الرئيسية:</strong> تحليل المعطيات والتوصيات العملية.</p>';
    setDocHtml(html);
    if (editorRef.current) editorRef.current.innerHTML = html;
  };

  // --- EXCEL SHEET STATE ---
  const [sheet, setSheet] = useState<SheetData>(() => {
    try {
      const raw = localStorage.getItem('maalem_excel_sheet_v1');
      return raw ? (JSON.parse(raw) as SheetData) : INITIAL_BUDGET_SHEET;
    } catch {
      return INITIAL_BUDGET_SHEET;
    }
  });
  const [selectedCell, setSelectedCell] = useState<string>('D5');

  useEffect(() => {
    try {
      localStorage.setItem('maalem_excel_sheet_v1', JSON.stringify(sheet));
    } catch {
      // ignore
    }
  }, [sheet]);

  const handleExportCsv = () => {
    const lines: string[] = [];
    for (let r = 0; r < ROWS; r++) {
      const rowVals = COLS.map((_, c) => {
        const val = String(evaluateSheetCell(colRowToKey(c, r), sheet));
        return `"${val.replace(/"/g, '""')}"`;
      });
      lines.push(rowVals.join(','));
    }
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'spreadsheet.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <section
        className="rounded-3xl p-5 sm:p-6 space-y-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
            >
              {activeApp === 'word' ? <FileText className="w-6 h-6" /> : <FileSpreadsheet className="w-6 h-6" />}
            </span>
            <div>
              <h1 className="text-lg sm:text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
                {isAr ? 'مكتب المستندات والجداول (Word & Excel)' : 'Suite Bureautique (Word & Excel)'}
              </h1>
              <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                {isAr
                  ? 'كتابة وتنسيق المستندات العربية واللاتينية وجداول الحسابات بالمعادلات التلقائية دون إنترنت'
                  : 'Éditeur de texte RTL/LTR et tableur à formules hors-ligne'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveApp('word')}
              className="min-h-[44px] px-4 py-2 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center gap-2"
              style={{
                backgroundColor: activeApp === 'word' ? '#1D4ED8' : 'var(--bg-surface-alt)',
                color: activeApp === 'word' ? '#FFFFFF' : 'var(--text-primary)',
              }}
            >
              <FileText className="w-4 h-4" />
              <span>محرر النصوص Word</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveApp('excel')}
              className="min-h-[44px] px-4 py-2 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center gap-2"
              style={{
                backgroundColor: activeApp === 'excel' ? '#047857' : 'var(--bg-surface-alt)',
                color: activeApp === 'excel' ? '#FFFFFF' : 'var(--text-primary)',
              }}
            >
              <Table2 className="w-4 h-4" />
              <span>الجداول الحسابية Excel</span>
            </button>
          </div>
        </div>
      </section>

      {activeApp === 'word' ? (
        <section
          className="rounded-3xl p-5 sm:p-6 space-y-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex flex-wrap items-center gap-2 justify-between">
            <input
              type="text"
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              className="flex-1 min-w-[220px] min-h-[42px] px-3.5 rounded-xl text-sm font-extrabold border"
              style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            />
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  downloadWordDoc(
                    'office-document',
                    docTitle,
                    'مكتب المستندات',
                    [{ title: docTitle, body: docHtml.replace(/<[^>]+>/g, '\n') }],
                    language
                  )
                }
                className="min-h-[40px] px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 bg-blue-600 text-white"
              >
                <Download className="w-3.5 h-3.5" />
                <span>تصدير Word (.doc)</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  printOrSaveAsPdf(
                    docTitle,
                    'مكتب المستندات',
                    [{ title: docTitle, body: docHtml.replace(/<[^>]+>/g, '\n') }],
                    language
                  )
                }
                className="min-h-[40px] px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
                style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)', border: '1px solid var(--accent-gold)' }}
              >
                <Printer className="w-3.5 h-3.5" />
                <span>طباعة / PDF</span>
              </button>
            </div>
          </div>

          {/* Formatting Toolbar */}
          <div
            className="flex flex-wrap items-center gap-1.5 p-2 rounded-2xl border"
            style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
          >
            <button type="button" onClick={() => applyFormat('bold')} className="p-2 rounded-lg hover:bg-black/5" title="عريض"><Bold className="w-4 h-4" /></button>
            <button type="button" onClick={() => applyFormat('italic')} className="p-2 rounded-lg hover:bg-black/5" title="مائل"><Italic className="w-4 h-4" /></button>
            <button type="button" onClick={() => applyFormat('underline')} className="p-2 rounded-lg hover:bg-black/5" title="تسطير"><Underline className="w-4 h-4" /></button>
            <button type="button" onClick={() => applyFormat('formatBlock', 'H2')} className="px-2.5 py-1.5 rounded-lg text-xs font-black hover:bg-black/5">H2</button>
            <button type="button" onClick={() => applyFormat('justifyRight')} className="p-2 rounded-lg hover:bg-black/5" title="محاذاة لليمين"><AlignRight className="w-4 h-4" /></button>
            <button type="button" onClick={() => applyFormat('justifyLeft')} className="p-2 rounded-lg hover:bg-black/5" title="محاذاة لليسار"><AlignLeft className="w-4 h-4" /></button>
            <button
              type="button"
              onClick={() => setDocDir((d) => (d === 'rtl' ? 'ltr' : 'rtl'))}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white/60 text-slate-900"
            >
              {docDir === 'rtl' ? 'اتجاه عربي RTL' : 'اتجاه أجنبي LTR'}
            </button>
            <button type="button" onClick={() => loadTemplate('letter')} className="px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-black/5">قالب رسالة إدارية</button>
            <button type="button" onClick={() => loadTemplate('report')} className="px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-black/5">قالب تقرير</button>
          </div>

          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            dir={docDir}
            onInput={(e) => setDocHtml((e.currentTarget as HTMLDivElement).innerHTML)}
            className="min-h-[340px] p-5 rounded-2xl border outline-none prose prose-sm max-w-none leading-relaxed"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />

          <div className="flex items-center justify-between text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            <span>الحفظ التلقائي مفعّل على جهازك</span>
            <span>{wordStats.words} كلمة · {wordStats.chars} حرف</span>
          </div>
        </section>
      ) : (
        <section
          className="rounded-3xl p-5 sm:p-6 space-y-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          {/* Formula Bar + Export */}
          <div className="flex flex-wrap items-center gap-2 justify-between">
            <div className="flex items-center gap-2 flex-1 min-w-[240px]" dir="ltr">
              <span className="px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-mono font-bold">
                {selectedCell}
              </span>
              <input
                type="text"
                value={sheet[selectedCell] ?? ''}
                onChange={(e) =>
                  setSheet((prev) => ({ ...prev, [selectedCell]: e.target.value }))
                }
                placeholder="أدخل قيمة أو معادلة مثل: =SUM(D2:D4) أو =B2*C2"
                className="flex-1 min-h-[40px] px-3 rounded-xl font-mono text-xs border"
                style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExportCsv}
                className="min-h-[40px] px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 bg-emerald-600 text-white"
              >
                <Download className="w-3.5 h-3.5" />
                <span>تصدير CSV</span>
              </button>
              <button
                type="button"
                onClick={() => setSheet(INITIAL_BUDGET_SHEET)}
                className="min-h-[40px] px-3 rounded-xl text-xs font-bold flex items-center gap-1"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>نموذج جاهز</span>
              </button>
            </div>
          </div>

          <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
            يدعم الصيغ الحسابية: <code dir="ltr">=SUM(D2:D4)</code> · <code dir="ltr">=AVG(...)</code> · <code dir="ltr">=MIN(...)</code> · <code dir="ltr">=MAX(...)</code> · <code dir="ltr">=B2*C2</code>
          </p>

          <div className="overflow-x-auto rounded-2xl border" style={{ borderColor: 'var(--border-subtle)' }} dir="ltr">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                  <th className="w-10 p-2 border border-[var(--border-subtle)] text-center font-mono">#</th>
                  {COLS.map((c) => (
                    <th key={c} className="min-w-[110px] p-2 border border-[var(--border-subtle)] text-center font-mono font-extrabold">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: ROWS }, (_, r) => (
                  <tr key={r}>
                    <td
                      className="p-2 border border-[var(--border-subtle)] text-center font-mono font-bold"
                      style={{ backgroundColor: 'var(--bg-surface-alt)' }}
                    >
                      {r + 1}
                    </td>
                    {COLS.map((_, c) => {
                      const key = colRowToKey(c, r);
                      const isSel = selectedCell === key;
                      const raw = sheet[key] ?? '';
                      const displayVal =
                        raw.startsWith('=') ? String(evaluateSheetCell(key, sheet)) : raw;
                      return (
                        <td
                          key={key}
                          onClick={() => setSelectedCell(key)}
                          className="p-0 border border-[var(--border-subtle)]"
                          style={{
                            outline: isSel ? '2px solid #059669' : undefined,
                            backgroundColor: isSel ? 'rgba(16,185,129,0.08)' : undefined,
                          }}
                        >
                          <input
                            type="text"
                            value={isSel ? raw : displayVal}
                            onFocus={() => setSelectedCell(key)}
                            onChange={(e) =>
                              setSheet((prev) => ({ ...prev, [key]: e.target.value }))
                            }
                            className="w-full h-9 px-2 bg-transparent outline-none text-xs"
                            style={{ color: 'var(--text-primary)' }}
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
