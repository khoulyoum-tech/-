import React, { useMemo, useState } from 'react';
import { Check, Palette, Shapes, Sparkles, X } from 'lucide-react';
import { AppIconStyle, Language, ThemePalette } from '../types';
import { APP_THEMES } from '../data/themes';
import { APP_ICON_STYLES, getAppIconPresentation } from '../utils/iconStyle';
import { formatDigits } from '../data/adhkar';

interface ThemesAndIconsModalProps {
  open: boolean;
  onClose: () => void;
  language: Language;
  activeThemeId: string;
  onSelectTheme: (themeId: string) => void;
  iconStyle: AppIconStyle;
  onChangeIconStyle: (style: AppIconStyle) => void;
}

type ThemeFilterTab = 'all' | '4k_hd' | 'glass' | 'light' | 'dark';

export const ThemesAndIconsModal: React.FC<ThemesAndIconsModalProps> = ({
  open,
  onClose,
  language,
  activeThemeId,
  onSelectTheme,
  iconStyle,
  onChangeIconStyle,
}) => {
  const [filterTab, setFilterTab] = useState<ThemeFilterTab>('all');
  const [activeSubPanel, setActiveSubPanel] = useState<'themes' | 'icons3d'>('themes');

  const filteredThemes = useMemo(() => {
    switch (filterTab) {
      case '4k_hd':
        return APP_THEMES.filter((t) => t.id.includes('4k-') || t.id.includes('hd-') || t.name.ar.includes('4K') || t.name.ar.includes('HD'));
      case 'glass':
        return APP_THEMES.filter((t) => Boolean(t.isGlass));
      case 'light':
        return APP_THEMES.filter((t) => !t.isDark);
      case 'dark':
        return APP_THEMES.filter((t) => t.isDark);
      default:
        return APP_THEMES;
    }
  }, [filterTab]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={language === 'ar' ? 'معرض الثيمات والأيقونات 4K و 3D' : '4K Themes & 3D Icons Studio'}
      className="fixed inset-0 z-[95] flex items-center justify-center p-2.5 sm:p-5 overflow-y-auto"
    >
      <div className="fixed inset-0 bg-black/65 backdrop-blur-xs" onClick={onClose} />

      <div
        className="relative z-10 w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
        style={{
          backgroundColor: 'var(--bg-surface)',
          color: 'var(--text-primary)',
          border: '1.5px solid var(--border-subtle)',
        }}
      >
        {/* Header */}
        <div
          className="px-4 sm:px-6 py-4 flex items-center justify-between gap-3 shrink-0"
          style={{
            background: 'linear-gradient(135deg, rgba(14,36,71,0.96), rgba(4,120,87,0.92))',
            color: '#FFFFFF',
          }}
        >
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-black flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-300 shrink-0" />
              <span className="truncate">
                {language === 'ar'
                  ? `معرض الثيمات 4K/HD والأيقونات 3D`
                  : '4K/HD Themes & 3D Icons Gallery'}
              </span>
            </h2>
            <p className="text-[11px] text-white/80 mt-0.5 truncate">
              {language === 'ar'
                ? `${formatDigits(APP_THEMES.length)} ثيماً احترافياً + ${formatDigits(APP_ICON_STYLES.length)} تصميماً للأيقونات ثلاثية الأبعاد`
                : `${APP_THEMES.length} curated themes + ${APP_ICON_STYLES.length} 3D icon packs`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={language === 'ar' ? 'إغلاق' : 'Close'}
            className="w-10 h-10 rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-Panel Switcher */}
        <div
          className="px-4 pt-3 pb-2 flex items-center gap-2 shrink-0"
          style={{ borderBottom: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-surface-alt)' }}
        >
          <button
            type="button"
            onClick={() => setActiveSubPanel('themes')}
            className="flex-1 min-h-[40px] rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            style={{
              backgroundColor: activeSubPanel === 'themes' ? 'var(--accent-primary)' : 'var(--bg-surface)',
              color: activeSubPanel === 'themes' ? 'var(--accent-contrast)' : 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <Palette className="w-4 h-4" />
            <span>
              {language === 'ar'
                ? `الثيمات (${formatDigits(APP_THEMES.length)})`
                : `Themes (${APP_THEMES.length})`}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSubPanel('icons3d')}
            className="flex-1 min-h-[40px] rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            style={{
              backgroundColor: activeSubPanel === 'icons3d' ? 'var(--accent-primary)' : 'var(--bg-surface)',
              color: activeSubPanel === 'icons3d' ? 'var(--accent-contrast)' : 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <Shapes className="w-4 h-4" />
            <span>
              {language === 'ar'
                ? `الأيقونات 3D (${formatDigits(APP_ICON_STYLES.length)})`
                : `3D Icons (${APP_ICON_STYLES.length})`}
            </span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-4">
          {activeSubPanel === 'themes' ? (
            <>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'all', ar: 'الكل', en: 'All' },
                    { id: '4k_hd', ar: 'جديد 4K / HD', en: '4K / HD' },
                    { id: 'glass', ar: 'زجاجي شفاف', en: 'Glass' },
                    { id: 'light', ar: 'نهاري مشرق', en: 'Daylight' },
                    { id: 'dark', ar: 'ليلي عميق', en: 'Night OLED' },
                  ] as const
                ).map((ft) => {
                  const active = filterTab === ft.id;
                  return (
                    <button
                      key={ft.id}
                      type="button"
                      onClick={() => setFilterTab(ft.id)}
                      className="min-h-[32px] px-3 py-1 rounded-xl text-[11px] font-bold cursor-pointer transition-colors"
                      style={{
                        backgroundColor: active ? 'var(--accent-gold)' : 'var(--bg-surface-alt)',
                        color: active ? '#0F172A' : 'var(--text-secondary)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      {language === 'ar' ? ft.ar : ft.en}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {filteredThemes.map((theme: ThemePalette) => {
                  const selected = theme.id === activeThemeId;
                  const is4k = theme.id.includes('4k-') || theme.name.ar.includes('4K');
                  const isHd = theme.id.includes('hd-') || theme.name.ar.includes('HD');
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => onSelectTheme(theme.id)}
                      className="w-full text-start p-3 rounded-2xl flex items-center justify-between gap-3 transition-all active:scale-[0.99] cursor-pointer"
                      style={{
                        backgroundColor: selected ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                        border: `1.5px solid ${selected ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                      }}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-12 h-12 rounded-xl shrink-0 overflow-hidden grid grid-cols-2 grid-rows-2 shadow-sm"
                          style={{ border: '1px solid rgba(128,128,128,0.28)' }}
                        >
                          <span className="col-span-2" style={{ backgroundColor: theme.previewColors[0] }} />
                          <span style={{ backgroundColor: theme.previewColors[1] }} />
                          <span style={{ backgroundColor: theme.previewColors[2] }} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-bold text-xs sm:text-sm truncate">{theme.name[language]}</span>
                            {(is4k || isHd || theme.isGlass) && (
                              <span
                                className="px-1.5 py-0.5 rounded text-[9px] font-black"
                                style={{
                                  backgroundColor: is4k ? '#FACC15' : 'var(--accent-primary)',
                                  color: is4k ? '#0F172A' : '#FFFFFF',
                                }}
                              >
                                {is4k ? '4K' : isHd ? 'HD' : 'GLASS'}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>
                            {theme.subtitle[language]}
                          </p>
                        </div>
                      </div>
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: selected ? 'var(--accent-primary)' : 'transparent',
                          color: selected ? 'var(--accent-contrast)' : 'var(--text-muted)',
                          border: selected ? 'none' : '1px solid var(--border-subtle)',
                        }}
                      >
                        {selected && <Check className="w-4 h-4" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {APP_ICON_STYLES.map((styleCfg) => {
                const selected = styleCfg.id === iconStyle;
                const is3D = styleCfg.id.startsWith('3d_');
                const preview = getAppIconPresentation(styleCfg.id, is3D ? '#0369A1' : '#0284C7', '#FFFFFF');
                return (
                  <button
                    key={styleCfg.id}
                    type="button"
                    onClick={() => onChangeIconStyle(styleCfg.id)}
                    className="p-3 rounded-2xl flex items-center gap-2.5 text-start transition-all active:scale-[0.98] cursor-pointer"
                    style={{
                      backgroundColor: selected ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                      border: `1.5px solid ${selected ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                    }}
                  >
                    <span
                      className={`w-10 h-10 flex items-center justify-center shrink-0 ${preview.className}`}
                      style={preview.style}
                    >
                      <Shapes className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <span
                          className="text-xs font-bold truncate"
                          style={{ color: selected ? 'var(--accent-primary)' : 'var(--text-primary)' }}
                        >
                          {styleCfg.name[language]}
                        </span>
                        {is3D && (
                          <span className="px-1 rounded text-[9px] font-black bg-amber-400 text-slate-950 shrink-0">
                            3D
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] truncate" style={{ color: 'var(--text-muted)' }}>
                        {styleCfg.subtitle[language]}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
