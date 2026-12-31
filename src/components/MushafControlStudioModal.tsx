import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Frame, Palette, RotateCcw, SlidersHorizontal, Sparkles, Type, X } from 'lucide-react';
import {
  ArabicFontFamily,
  Language,
  MushafCartoucheColorId,
  MushafDimensionsConfig,
  MushafEdgeStyle,
  MushafFrameConfig,
  MushafSymbolsConfig,
  QuranPaperTheme,
} from '../types';
import {
  MUSHAF_CARTOUCHE_COLORS,
  MUSHAF_EDGE_STYLES,
  MUSHAF_PAPER_THEMES,
} from '../data/mushafThemes';
import { ARABIC_FONT_OPTIONS } from '../data/arabicFonts';
import { formatDigits } from '../data/adhkar';

interface MushafControlStudioModalProps {
  open: boolean;
  onClose: () => void;
  language: Language;
  themeId: QuranPaperTheme;
  onChangeThemeId: (id: QuranPaperTheme) => void;
  edgeStyle: MushafEdgeStyle;
  onChangeEdgeStyle: (id: MushafEdgeStyle) => void;
  frameConfig: MushafFrameConfig;
  onChangeFrameConfig: (cfg: MushafFrameConfig) => void;
  symbolsConfig: MushafSymbolsConfig;
  onChangeSymbolsConfig: (cfg: MushafSymbolsConfig) => void;
  dimensionsConfig: MushafDimensionsConfig;
  onChangeDimensionsConfig: (cfg: MushafDimensionsConfig) => void;
  brightness: number;
  onChangeBrightness: (val: number) => void;
  fontFamily: ArabicFontFamily;
  onChangeFontFamily?: (f: ArabicFontFamily) => void;
  onResetAll: () => void;
}

type StudioTab = 'themes' | 'frames' | 'symbols' | 'dimensions';

const BORDER_COLORS: { id: NonNullable<MushafFrameConfig['borderColor']>; ar: string; color: string }[] = [
  { id: 'theme', ar: 'حسب الثيم', color: '#059669' },
  { id: 'gold', ar: 'ذهبي', color: '#D4AF37' },
  { id: 'emerald', ar: 'زمردي', color: '#047857' },
  { id: 'sapphire', ar: 'لازوردي', color: '#1D4ED8' },
  { id: 'bronze', ar: 'برونزي', color: '#8B5A2B' },
  { id: 'obsidian', ar: 'أسود ملكي', color: '#18181B' },
];

export const MushafControlStudioModal: React.FC<MushafControlStudioModalProps> = ({
  open,
  onClose,
  language,
  themeId,
  onChangeThemeId,
  edgeStyle,
  onChangeEdgeStyle,
  frameConfig,
  onChangeFrameConfig,
  symbolsConfig,
  onChangeSymbolsConfig,
  dimensionsConfig,
  onChangeDimensionsConfig,
  brightness,
  onChangeBrightness,
  fontFamily,
  onChangeFontFamily,
  onResetAll,
}) => {
  const [tab, setTab] = useState<StudioTab>('themes');

  if (!open || typeof document === 'undefined') return null;

  const setFrame = (patch: Partial<MushafFrameConfig>) => onChangeFrameConfig({ ...frameConfig, ...patch });
  const setSymbols = (patch: Partial<MushafSymbolsConfig>) => onChangeSymbolsConfig({ ...symbolsConfig, ...patch });
  const setDims = (patch: Partial<MushafDimensionsConfig>) => onChangeDimensionsConfig({ ...dimensionsConfig, ...patch });

  return createPortal(
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-[10000] flex items-center justify-center p-2 sm:p-4">
      <div className="fixed inset-0 bg-black/65 backdrop-blur-xs" onClick={onClose} />
      <div
        dir="rtl"
        className="relative z-10 w-full max-w-3xl max-h-[90dvh] rounded-3xl flex flex-col overflow-hidden shadow-2xl border"
        style={{
          backgroundColor: 'var(--bg-surface)',
          color: 'var(--text-primary)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        {/* Header */}
        <div
          className="px-4 py-3.5 border-b flex items-center justify-between gap-2"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center gap-2">
            <span className="w-9 h-9 rounded-xl bg-emerald-700/15 text-emerald-700 flex items-center justify-center">
              <SlidersHorizontal className="w-4 h-4" />
            </span>
            <div>
              <h3 className="font-extrabold text-sm sm:text-base">استوديو التحكم الكامل في المصحف</h3>
              <p className="text-[11px] opacity-70">الثيمات والحواف والإطارات والرموز والتجويد والأبعاد والخطوط</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onResetAll}
              className="min-h-[34px] px-2.5 rounded-xl border text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer hover:bg-rose-500/10"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة الضبط</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="min-h-[34px] min-w-[34px] rounded-xl flex items-center justify-center hover:bg-black/10 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Studio Section Tabs */}
        <div
          className="px-3 py-2 border-b flex flex-wrap gap-1.5"
          style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
        >
          {(
            [
              { id: 'themes', label: `الثيمات (${formatDigits(MUSHAF_PAPER_THEMES.length)})`, icon: Palette },
              { id: 'frames', label: `الحواف والإطارات (${formatDigits(MUSHAF_EDGE_STYLES.length)})`, icon: Frame },
              { id: 'symbols', label: 'الرموز والتجويد والسور', icon: Sparkles },
              { id: 'dimensions', label: 'الأبعاد والخط والسطوع', icon: Type },
            ] as { id: StudioTab; label: string; icon: React.ComponentType<{ className?: string }> }[]
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className="min-h-[36px] px-3 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition"
                style={{
                  backgroundColor: active ? 'var(--accent-primary)' : 'transparent',
                  color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                }}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content Body */}
        <div className="p-4 overflow-y-auto space-y-5 flex-1">
          {tab === 'themes' && (
            <div className="space-y-3">
              <div className="text-xs font-extrabold opacity-75">
                اختر ثيم الورق والإطار الكامل (نهاري وليلي و4K):
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {MUSHAF_PAPER_THEMES.map((th) => {
                  const active = themeId === th.id;
                  return (
                    <button
                      key={th.id}
                      type="button"
                      onClick={() => onChangeThemeId(th.id)}
                      className="rounded-xl p-2.5 text-start text-[11px] font-bold border-2 cursor-pointer transition space-y-1.5"
                      style={{
                        backgroundColor: th.paperBg,
                        color: th.textColor,
                        borderColor: active ? '#059669' : th.frameGold,
                        boxShadow: active ? '0 0 0 2px rgba(5,150,105,0.28)' : undefined,
                      }}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <div className="flex items-center gap-1">
                          {th.previewSwatches.map((sw, idx) => (
                            <span
                              key={idx}
                              className="w-3.5 h-3.5 rounded-full border border-black/15"
                              style={{ backgroundColor: sw }}
                            />
                          ))}
                        </div>
                        {th.isDark && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-black/40 text-amber-200">ليلي</span>
                        )}
                      </div>
                      <div className="truncate">{th.name.ar}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'frames' && (
            <div className="space-y-5">
              {/* Toggle Switches */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {[
                  { label: 'إظهار الإطار الخارجي', value: frameConfig.showOuterFrame, toggle: () => setFrame({ showOuterFrame: !frameConfig.showOuterFrame }) },
                  { label: 'إظهار الإطار الداخلي', value: frameConfig.showInnerBorder, toggle: () => setFrame({ showInnerBorder: !frameConfig.showInnerBorder }) },
                  { label: 'زخارف الزوايا الأربع', value: frameConfig.showCornerOrnaments, toggle: () => setFrame({ showCornerOrnaments: !frameConfig.showCornerOrnaments }) },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={opt.toggle}
                    className="min-h-[40px] px-3 rounded-xl border text-xs font-bold flex items-center justify-between cursor-pointer"
                    style={{
                      backgroundColor: opt.value ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                      borderColor: opt.value ? 'var(--accent-primary)' : 'var(--border-subtle)',
                      color: opt.value ? 'var(--accent-primary)' : 'var(--text-secondary)',
                    }}
                  >
                    <span>{opt.label}</span>
                    <span>{opt.value ? 'مفعّل' : 'مخفي'}</span>
                  </button>
                ))}
              </div>

              {/* Thickness & Inner Border Style */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <div className="text-xs font-extrabold opacity-80">سمك الحافة الخارجية</div>
                  <div className="flex gap-1.5">
                    {(
                      [
                        { id: 'thin', ar: 'رفيع' },
                        { id: 'medium', ar: 'متوسط' },
                        { id: 'ornate', ar: 'عريض مزخرف' },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setFrame({ thickness: t.id })}
                        className="flex-1 min-h-[36px] rounded-xl border text-xs font-bold cursor-pointer"
                        style={{
                          backgroundColor: frameConfig.thickness === t.id ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                          color: frameConfig.thickness === t.id ? 'var(--accent-contrast)' : 'var(--text-primary)',
                          borderColor: frameConfig.thickness === t.id ? 'var(--accent-primary)' : 'var(--border-subtle)',
                        }}
                      >
                        {t.ar}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-extrabold opacity-80">نمط الحد الداخلي</div>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'solid', ar: 'متصل' },
                        { id: 'double', ar: 'مزدوج' },
                        { id: 'ornate_dots', ar: 'منقط' },
                        { id: 'dashed', ar: 'متقطع' },
                      ] as const
                    ).map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setFrame({ innerStyle: st.id })}
                        className="flex-1 min-h-[36px] px-2 rounded-xl border text-[11px] font-bold cursor-pointer"
                        style={{
                          backgroundColor: (frameConfig.innerStyle || 'solid') === st.id ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                          color: (frameConfig.innerStyle || 'solid') === st.id ? 'var(--accent-contrast)' : 'var(--text-primary)',
                          borderColor: (frameConfig.innerStyle || 'solid') === st.id ? 'var(--accent-primary)' : 'var(--border-subtle)',
                        }}
                      >
                        {st.ar}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Border Color Override */}
              <div className="space-y-1.5">
                <div className="text-xs font-extrabold opacity-80">لون الإطار</div>
                <div className="flex flex-wrap gap-1.5">
                  {BORDER_COLORS.map((bc) => {
                    const active = (frameConfig.borderColor || 'theme') === bc.id;
                    return (
                      <button
                        key={bc.id}
                        type="button"
                        onClick={() => setFrame({ borderColor: bc.id })}
                        className="min-h-[34px] px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                        style={{
                          backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                          borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                        }}
                      >
                        <span className="w-3 h-3 rounded-full border border-black/15" style={{ backgroundColor: bc.color }} />
                        <span>{bc.ar}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* All 24 Ornate Edge Styles */}
              <div className="space-y-2">
                <div className="text-xs font-extrabold opacity-80">
                  زخارف الحواف والإطارات ({formatDigits(MUSHAF_EDGE_STYLES.length)})
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {MUSHAF_EDGE_STYLES.map((es) => {
                    const active = edgeStyle === es.id;
                    return (
                      <button
                        key={es.id}
                        type="button"
                        onClick={() => onChangeEdgeStyle(es.id)}
                        className="rounded-xl px-2.5 py-2.5 text-start text-[11px] font-bold border-2 cursor-pointer flex items-center gap-2"
                        style={{
                          backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                          borderColor: active ? '#059669' : 'var(--border-subtle)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <span
                          className="w-4 h-4 rounded-sm shrink-0 border border-black/20"
                          style={{ backgroundColor: es.previewColor }}
                        />
                        <span className="truncate">{es.name.ar}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'symbols' && (
            <div className="space-y-5">
              {/* Visibility Toggles */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  { label: 'تلوين أحكام التجويد', val: symbolsConfig.showTajweedColors, fn: () => setSymbols({ showTajweedColors: !symbolsConfig.showTajweedColors }) },
                  { label: 'علامات الوقف والابتداء', val: symbolsConfig.showWaqfMarks, fn: () => setSymbols({ showWaqfMarks: !symbolsConfig.showWaqfMarks }) },
                  { label: 'شريط عنوان السورة', val: symbolsConfig.showSurahCartouche, fn: () => setSymbols({ showSurahCartouche: !symbolsConfig.showSurahCartouche }) },
                  { label: 'شريط الجزء والحزب العلوي', val: symbolsConfig.showHizbHeader, fn: () => setSymbols({ showHizbHeader: !symbolsConfig.showHizbHeader }) },
                  { label: 'علامة الهامش الجانبية', val: symbolsConfig.showMarginBadge, fn: () => setSymbols({ showMarginBadge: !symbolsConfig.showMarginBadge }) },
                  { label: 'شريط رقم الصفحة السفلي', val: symbolsConfig.showPageFooter, fn: () => setSymbols({ showPageFooter: !symbolsConfig.showPageFooter }) },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={item.fn}
                    className="min-h-[40px] px-3 rounded-xl border text-[11px] font-bold flex items-center justify-between cursor-pointer"
                    style={{
                      backgroundColor: item.val ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                      borderColor: item.val ? 'var(--accent-primary)' : 'var(--border-subtle)',
                      color: item.val ? 'var(--accent-primary)' : 'var(--text-secondary)',
                    }}
                  >
                    <span className="truncate">{item.label}</span>
                    <span className="shrink-0 mr-1">{item.val ? 'نعم' : 'لا'}</span>
                  </button>
                ))}
              </div>

              {/* Rosette Size */}
              <div className="space-y-1.5">
                <div className="text-xs font-extrabold opacity-80">حجم روزيتا رقم الآية</div>
                <div className="flex gap-1.5">
                  {(
                    [
                      { id: 'compact', ar: 'مدمج' },
                      { id: 'normal', ar: 'قياسي' },
                      { id: 'large', ar: 'كبير' },
                    ] as const
                  ).map((rs) => (
                    <button
                      key={rs.id}
                      type="button"
                      onClick={() => setSymbols({ rosetteScale: rs.id })}
                      className="flex-1 min-h-[36px] rounded-xl border text-xs font-bold cursor-pointer"
                      style={{
                        backgroundColor: symbolsConfig.rosetteScale === rs.id ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                        color: symbolsConfig.rosetteScale === rs.id ? 'var(--accent-contrast)' : 'var(--text-primary)',
                        borderColor: symbolsConfig.rosetteScale === rs.id ? 'var(--accent-primary)' : 'var(--border-subtle)',
                      }}
                    >
                      {rs.ar}
                    </button>
                  ))}
                </div>
              </div>

              {/* 8 Cartouche Palettes */}
              <div className="space-y-1.5">
                <div className="text-xs font-extrabold opacity-80">ألوان شريط عنوان السورة</div>
                <div className="flex flex-wrap gap-1.5">
                  {MUSHAF_CARTOUCHE_COLORS.map((cc) => {
                    const active = (frameConfig.cartoucheColor || 'theme') === cc.id;
                    return (
                      <button
                        key={cc.id}
                        type="button"
                        onClick={() => setFrame({ cartoucheColor: cc.id as MushafCartoucheColorId })}
                        className="px-3 py-1.5 rounded-xl text-[11px] font-bold border-2 cursor-pointer"
                        style={{
                          backgroundColor: cc.bg || 'var(--bg-surface-alt)',
                          borderColor: active ? '#059669' : cc.border || 'var(--border-subtle)',
                          color: cc.text || 'var(--text-primary)',
                        }}
                      >
                        {cc.name.ar}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Fine Colors & Scales */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-2xl p-3 border space-y-2" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface-alt)' }}>
                  <div className="text-xs font-extrabold">صندوق السورة</div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span>الخلفية</span>
                    <input
                      type="color"
                      value={frameConfig.surahBoxBgColor || '#F4C6D5'}
                      onChange={(e) => setFrame({ surahBoxBgColor: e.target.value })}
                      className="w-8 h-6 rounded cursor-pointer"
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span>الإطار</span>
                    <input
                      type="color"
                      value={frameConfig.surahBoxBorderColor || '#5D4432'}
                      onChange={(e) => setFrame({ surahBoxBorderColor: e.target.value })}
                      className="w-8 h-6 rounded cursor-pointer"
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span>الحجم</span>
                    <span className="tabular-nums font-bold">{formatDigits(frameConfig.surahBoxScalePct ?? 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={80}
                    max={135}
                    step={5}
                    value={frameConfig.surahBoxScalePct ?? 100}
                    onChange={(e) => setFrame({ surahBoxScalePct: Number(e.target.value) })}
                    className="w-full accent-emerald-700"
                  />
                </div>

                <div className="rounded-2xl p-3 border space-y-2" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface-alt)' }}>
                  <div className="text-xs font-extrabold">رموز الآيات والأحزاب</div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span>لون الرمز</span>
                    <input
                      type="color"
                      value={frameConfig.symbolAccentColor || '#6A7B30'}
                      onChange={(e) => setFrame({ symbolAccentColor: e.target.value })}
                      className="w-8 h-6 rounded cursor-pointer"
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span>خلفية الرمز</span>
                    <input
                      type="color"
                      value={frameConfig.symbolBgColor || '#B7C479'}
                      onChange={(e) => setFrame({ symbolBgColor: e.target.value })}
                      className="w-8 h-6 rounded cursor-pointer"
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span>الحجم</span>
                    <span className="tabular-nums font-bold">{formatDigits(frameConfig.symbolScalePct ?? 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={75}
                    max={140}
                    step={5}
                    value={frameConfig.symbolScalePct ?? 100}
                    onChange={(e) => setFrame({ symbolScalePct: Number(e.target.value) })}
                    className="w-full accent-emerald-700"
                  />
                </div>

                <div className="rounded-2xl p-3 border space-y-2" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface-alt)' }}>
                  <div className="text-xs font-extrabold">مربع رقم الصفحة</div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span>الخلفية</span>
                    <input
                      type="color"
                      value={frameConfig.pageBoxBgColor || '#FFFFFF'}
                      onChange={(e) => setFrame({ pageBoxBgColor: e.target.value })}
                      className="w-8 h-6 rounded cursor-pointer"
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span>لون النص</span>
                    <input
                      type="color"
                      value={frameConfig.pageBoxTextColor || '#3E2C1E'}
                      onChange={(e) => setFrame({ pageBoxTextColor: e.target.value })}
                      className="w-8 h-6 rounded cursor-pointer"
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span>الحجم</span>
                    <span className="tabular-nums font-bold">{formatDigits(frameConfig.pageBoxScalePct ?? 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={80}
                    max={140}
                    step={5}
                    value={frameConfig.pageBoxScalePct ?? 100}
                    onChange={(e) => setFrame({ pageBoxScalePct: Number(e.target.value) })}
                    className="w-full accent-emerald-700"
                  />
                </div>
              </div>
            </div>
          )}

          {tab === 'dimensions' && (
            <div className="space-y-4">
              {/* Width Mode */}
              <div className="space-y-1.5">
                <div className="text-xs font-extrabold opacity-80">عرض صفحة المصحف</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {(
                    [
                      { id: 'compact', ar: 'مدمج (540px)' },
                      { id: 'standard', ar: 'قياسي (720px)' },
                      { id: 'wide', ar: 'عريض (900px)' },
                      { id: 'full', ar: 'ملء العرض' },
                    ] as const
                  ).map((wm) => (
                    <button
                      key={wm.id}
                      type="button"
                      onClick={() => setDims({ widthMode: wm.id })}
                      className="min-h-[38px] px-2 rounded-xl border text-xs font-bold cursor-pointer"
                      style={{
                        backgroundColor: dimensionsConfig.widthMode === wm.id ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                        color: dimensionsConfig.widthMode === wm.id ? 'var(--accent-contrast)' : 'var(--text-primary)',
                        borderColor: dimensionsConfig.widthMode === wm.id ? 'var(--accent-primary)' : 'var(--border-subtle)',
                      }}
                    >
                      {wm.ar}
                    </button>
                  ))}
                </div>
              </div>

              {/* Font Family */}
              {onChangeFontFamily && (
                <div className="space-y-1.5">
                  <div className="text-xs font-extrabold opacity-80">خط المصحف الشريف</div>
                  <select
                    value={fontFamily}
                    onChange={(e) => onChangeFontFamily(e.target.value as ArabicFontFamily)}
                    className="w-full min-h-[42px] px-3 rounded-xl border text-xs sm:text-sm font-bold"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
                  >
                    {ARABIC_FONT_OPTIONS.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.label[language] || f.label.ar} — {f.sample}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Sliders */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <span>حجم الخط</span>
                    <span className="tabular-nums">{formatDigits(dimensionsConfig.fontSizePx)} px</span>
                  </div>
                  <input
                    type="range"
                    min={16}
                    max={44}
                    step={1}
                    value={dimensionsConfig.fontSizePx}
                    onChange={(e) => setDims({ fontSizePx: Number(e.target.value) })}
                    className="w-full accent-emerald-700"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <span>تباعد الأسطر</span>
                    <span className="tabular-nums">{dimensionsConfig.lineHeightScale.toFixed(1)}×</span>
                  </div>
                  <input
                    type="range"
                    min={1.7}
                    max={3.2}
                    step={0.1}
                    value={dimensionsConfig.lineHeightScale}
                    onChange={(e) => setDims({ lineHeightScale: Number(e.target.value) })}
                    className="w-full accent-emerald-700"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <span>الهامش الداخلي للصفحة</span>
                    <span className="tabular-nums">{formatDigits(dimensionsConfig.paddingPx)} px</span>
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={36}
                    step={2}
                    value={dimensionsConfig.paddingPx}
                    onChange={(e) => setDims({ paddingPx: Number(e.target.value) })}
                    className="w-full accent-emerald-700"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <span>سطوع صفحة المصحف</span>
                    <span className="tabular-nums">{formatDigits(brightness)}%</span>
                  </div>
                  <input
                    type="range"
                    min={45}
                    max={130}
                    step={5}
                    value={brightness}
                    onChange={(e) => onChangeBrightness(Number(e.target.value))}
                    className="w-full accent-emerald-700"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
