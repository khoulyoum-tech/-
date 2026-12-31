import React, { useRef, useState } from 'react';
import {
  MushafCartoucheColorId,
  MushafDimensionsConfig,
  MushafEdgeStyle,
  MushafFrameConfig,
  MushafSymbolsConfig,
  QuranPaperTheme,
} from '../types';
import { MUSHAF_CARTOUCHE_COLORS, getMushafThemeConfig } from '../data/mushafThemes';

export const IslamicStarMotif: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`islamic-star-motif ${className}`}
    aria-hidden="true"
  >
    <path
      d="M32 6L38.5 19.5L52 14L44.5 27.5L58 32L44.5 36.5L52 50L38.5 44.5L32 58L25.5 44.5L12 50L19.5 36.5L6 32L19.5 27.5L12 14L25.5 19.5L32 6Z"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <circle cx="32" cy="32" r="7" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);

// Classic Open-Mushaf + Mosque Dome Brand Emblem (replaces any sparkle/star-like brand crest)
export const MosqueBrandCrest: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Mosque Arch Dome */}
    <path
      d="M32 8C23 14 18 22 18 30H46C46 22 41 14 32 8Z"
      fill="currentColor"
      fillOpacity="0.16"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <line x1="32" y1="4" x2="32" y2="8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    {/* Open Quran Pages Underneath */}
    <path
      d="M10 36C18 33 26 35 32 40C38 35 46 33 54 36V53C46 50 38 52 32 56C26 52 18 50 10 53V36Z"
      fill="currentColor"
      fillOpacity="0.1"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <line x1="32" y1="40" x2="32" y2="56" stroke="currentColor" strokeWidth="2" />
  </svg>
);

export const IslamicArchDivider: React.FC<{ className?: string }> = ({ className = 'w-full h-6' }) => (
  <svg
    viewBox="0 0 400 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    <line x1="0" y1="12" x2="176" y2="12" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" />
    <circle cx="200" cy="12" r="7" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.2" />
    <path
      d="M202 8C199.5 8.5 198 10.2 198 12C198 13.8 199.5 15.5 202 16C198.8 16.5 196 14.5 196 12C196 9.5 198.8 7.5 202 8Z"
      fill="currentColor"
      fillOpacity="0.7"
    />
    <line x1="224" y1="12" x2="400" y2="12" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" />
  </svg>
);

export const MushafCornerOrnament: React.FC<{
  className?: string;
  flipX?: boolean;
  flipY?: boolean;
}> = ({ className = 'w-12 h-12', flipX = false, flipY = false }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={{
      transform: `scale(${flipX ? -1 : 1}, ${flipY ? -1 : 1})`,
    }}
    aria-hidden="true"
  >
    <path
      d="M4 60V12C4 7.58172 7.58172 4 12 4H60"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <path
      d="M11 54V16C11 13.2386 13.2386 11 16 11H54"
      stroke="currentColor"
      strokeOpacity="0.65"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
    <path
      d="M18 18L24 14L27 20L21 24L18 18Z"
      stroke="currentColor"
      strokeWidth="1.3"
      fill="currentColor"
      fillOpacity="0.18"
    />
    <circle cx="14" cy="14" r="3" fill="currentColor" fillOpacity="0.7" />
    <path
      d="M32 7C36 7 38 11 42 11M7 32C7 36 11 38 11 42"
      stroke="currentColor"
      strokeOpacity="0.55"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
  </svg>
);

// Olive-green scalloped floral rosette Ayah number medallion (matching authentic Madinah/Warsh Mushaf print)
export const AyahNumberRosette: React.FC<{
  numeral: string;
  nightReading?: boolean;
  scale?: 'compact' | 'normal' | 'large';
  scalePct?: number;
  accentColor?: string;
  bgColor?: string;
}> = ({ numeral, nightReading = false, scale = 'normal', scalePct, accentColor, bgColor }) => {
  const baseEm = scale === 'compact' ? 1.38 : scale === 'large' ? 1.95 : 1.65;
  const factor = scalePct && scalePct > 0 ? scalePct / 100 : 1;
  const dim = `${(baseEm * factor).toFixed(2)}em`;
  const petalFill = bgColor || (nightReading ? '#3F4E22' : '#B7C479');
  const petalStroke = accentColor || (nightReading ? '#9CAF60' : '#6A7B30');
  return (
  <span
    className="inline-flex items-center justify-center relative align-middle mx-1 select-none"
    style={{ width: dim, height: dim }}
  >
    <svg
      viewBox="0 0 40 40"
      className="w-full h-full"
      aria-hidden="true"
    >
      {/* 12-petal olive-green floral rosette */}
      <path
        d="M20 2 L23.5 5.2 L28.2 3.8 L29.6 8.5 L34.5 9.2 L33.5 14 L37.8 16.5 L34.8 20 L37.8 23.5 L33.5 26 L34.5 30.8 L29.6 31.5 L28.2 36.2 L23.5 34.8 L20 38 L16.5 34.8 L11.8 36.2 L10.4 31.5 L5.5 30.8 L6.5 26 L2.2 23.5 L5.2 20 L2.2 16.5 L6.5 14 L5.5 9.2 L10.4 8.5 L11.8 3.8 L16.5 5.2 Z"
        fill={petalFill}
        stroke={petalStroke}
        strokeWidth="1.3"
      />
      <circle
        cx="20"
        cy="20"
        r="11.5"
        fill={nightReading ? '#1B2316' : '#FBF7E6'}
        stroke={petalStroke}
        strokeWidth="1.1"
      />
    </svg>
    <span
      className="absolute inset-0 flex items-center justify-center font-arabic-serif font-bold tabular-nums leading-none"
      style={{
        fontSize: numeral.length >= 3 ? '0.42em' : '0.48em',
        color: accentColor || (nightReading ? '#E5E8C5' : '#2C3711'),
      }}
    >
      {numeral}
    </span>
  </span>
  );
};

// Illuminated Surah Header Cartouche with customizable color palette & custom box overrides
export const MushafSurahCartouche: React.FC<{
  title: string;
  rightMeta: string;
  leftMeta: string;
  nightReading?: boolean;
  cartoucheColor?: MushafCartoucheColorId;
  customBgColor?: string;
  customBorderColor?: string;
  customTextColor?: string;
  scalePct?: number;
  onClick?: () => void;
}> = ({
  title,
  rightMeta,
  leftMeta,
  nightReading = false,
  cartoucheColor = 'theme',
  customBgColor,
  customBorderColor,
  customTextColor,
  scalePct = 100,
  onClick,
}) => {
  const customCartouche =
    cartoucheColor && cartoucheColor !== 'theme'
      ? MUSHAF_CARTOUCHE_COLORS.find((c) => c.id === cartoucheColor)
      : undefined;

  const outerBorder = customBorderColor || (customCartouche
    ? customCartouche.border
    : nightReading
      ? '#7A5B47'
      : '#5D4432');
  const bandBg = customBgColor || (customCartouche
    ? customCartouche.bg
    : nightReading
      ? '#4A2B36'
      : '#F4C6D5');
  const bandAltBg = customBgColor || (customCartouche
    ? customCartouche.bg
    : nightReading
      ? '#3C222D'
      : '#FBE3EC');
  const bandAccent = customBorderColor || (customCartouche
    ? customCartouche.border
    : nightReading
      ? '#96586C'
      : '#D97B9B');
  const cyanAccent = customBorderColor || (customCartouche
    ? customCartouche.border
    : nightReading
      ? '#3B8A9C'
      : '#68C5D8');
  const medallionBg =
    customBgColor ||
    (customCartouche?.id === 'obsidian'
      ? '#18181B'
      : nightReading
        ? '#1A212B'
        : '#FFFDF7');
  const titleColor =
    customTextColor || customCartouche?.text || (nightReading ? '#F3EAD3' : '#1F1710');
  const metaColor =
    customTextColor ||
    (customCartouche?.id === 'obsidian'
      ? '#FDE68A'
      : nightReading
        ? '#E7DEC9'
        : customCartouche?.text || '#2C2117');
  const fontScaleRatio = Math.max(0.75, Math.min(1.45, scalePct / 100));

  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={`relative rounded-xl p-1 sm:p-1.5 overflow-hidden select-none ${
        onClick ? 'cursor-pointer transition-transform hover:scale-[1.006] active:scale-[0.995]' : ''
      }`}
      style={{
        backgroundColor: outerBorder,
        border: `1.5px solid ${outerBorder}`,
        boxShadow: '0 2px 10px rgba(62, 42, 26, 0.14)',
      }}
    >
      <div
        className="relative rounded-lg px-2.5 sm:px-5 flex items-center justify-between gap-2 overflow-hidden"
        style={{
          paddingTop: `${Math.round(8 * fontScaleRatio)}px`,
          paddingBottom: `${Math.round(8 * fontScaleRatio)}px`,
          background: customBgColor || customCartouche
            ? `linear-gradient(135deg, ${bandBg} 0%, ${bandBg}EE 100%)`
            : `repeating-linear-gradient(60deg, ${bandBg} 0px, ${bandBg} 10px, ${bandAltBg} 10px, ${bandAltBg} 20px)`,
          border: `1.5px solid ${bandAccent}`,
        }}
      >
        {/* Subtle left & right arabesque accents */}
        <div
          aria-hidden="true"
          className="hidden sm:block absolute inset-y-0 right-16 w-12 opacity-45 pointer-events-none"
          style={{
            background: `radial-gradient(circle at center, ${cyanAccent} 18%, transparent 65%)`,
          }}
        />
        <div
          aria-hidden="true"
          className="hidden sm:block absolute inset-y-0 left-16 w-12 opacity-45 pointer-events-none"
          style={{
            background: `radial-gradient(circle at center, ${cyanAccent} 18%, transparent 65%)`,
          }}
        />

        {/* Right Octagonal Medallion: مكية / مدنية */}
        <div
          className="relative z-10 min-w-[54px] sm:min-w-[70px] px-2 py-1 rounded-xl flex items-center justify-center font-bold text-center shadow-xs shrink-0"
          style={{
            fontSize: `${Math.round(11 * fontScaleRatio)}px`,
            backgroundColor: medallionBg,
            color: metaColor,
            border: `2px solid ${cyanAccent}`,
          }}
        >
          {rightMeta}
        </div>

        {/* Center Illuminated Calligraphy Cartouche */}
        <div
          className="relative z-10 flex-1 max-w-md mx-auto px-3 sm:px-6 py-1 rounded-2xl flex items-center justify-center shadow-xs"
          style={{
            backgroundColor: medallionBg,
            border: `2px solid ${bandAccent}`,
          }}
        >
          <span
            dir="rtl"
            className="font-arabic-serif font-bold text-center leading-snug"
            style={{
              color: titleColor,
              fontSize: `${Math.round(21 * fontScaleRatio)}px`,
            }}
          >
            {title}
          </span>
        </div>

        {/* Left Octagonal Medallion: آياتها X */}
        <div
          className="relative z-10 min-w-[54px] sm:min-w-[70px] px-2 py-1 rounded-xl flex items-center justify-center font-bold text-center tabular-nums shadow-xs shrink-0"
          style={{
            fontSize: `${Math.round(11 * fontScaleRatio)}px`,
            backgroundColor: medallionBg,
            color: metaColor,
            border: `2px solid ${cyanAccent}`,
          }}
        >
          {leftMeta}
        </div>
      </div>
    </div>
  );
};

// Ornate Illuminated Manuscript Page Frame (matching Warsh/Madinah printed Mushaf screenshots + Edge Gestures)
export const MushafManuscriptPageFrame: React.FC<{
  surahLabel: string;
  juzHizbLabel: string;
  pageNumberText: string;
  marginBadgeText?: string;
  rightEdgeBadge?: string;
  leftEdgeBadge?: string;
  onClickRightEdge?: () => void;
  isBookmarked?: boolean;
  onToggleBookmark?: () => void;
  onClickSurah?: () => void;
  onClickJuz?: () => void;
  onClickPageNumber?: () => void;
  onPrevPage?: () => void;
  onNextPage?: () => void;
  canPrev?: boolean;
  canNext?: boolean;
  isRtl?: boolean;
  paperFinish?: QuranPaperTheme;
  edgeStyle?: MushafEdgeStyle;
  nightReading?: boolean;
  compact?: boolean;
  mushafBrightness?: number;
  onBrightnessChange?: (val: number) => void;
  isFullscreen?: boolean;
  onToggleFullscreenEdge?: () => void;
  frameConfig?: MushafFrameConfig;
  symbolsConfig?: MushafSymbolsConfig;
  dimensionsConfig?: MushafDimensionsConfig;
  isHorizontalSpread?: boolean;
  spreadSide?: 'right' | 'left';
  children: React.ReactNode;
}> = ({
  surahLabel,
  juzHizbLabel,
  pageNumberText,
  marginBadgeText,
  rightEdgeBadge,
  leftEdgeBadge,
  onClickRightEdge,
  isBookmarked = false,
  onToggleBookmark,
  onClickSurah,
  onClickJuz,
  onClickPageNumber,
  onPrevPage,
  onNextPage,
  canPrev = true,
  canNext = true,
  isRtl = true,
  paperFinish = 'parchment',
  edgeStyle = 'andalusi_mosaic',
  nightReading = false,
  compact = false,
  mushafBrightness = 100,
  onBrightnessChange,
  isFullscreen = false,
  onToggleFullscreenEdge,
  frameConfig,
  symbolsConfig,
  dimensionsConfig,
  isHorizontalSpread = false,
  spreadSide,
  children,
}) => {
  const showOuterFrame = frameConfig?.showOuterFrame ?? true;
  const frameThickness = frameConfig?.thickness ?? 'medium';
  const showInnerBorder = frameConfig?.showInnerBorder ?? true;
  const showCornerOrnaments = frameConfig?.showCornerOrnaments ?? true;
  const borderColorChoice = frameConfig?.borderColor ?? 'theme';
  const innerStyleChoice = frameConfig?.innerStyle ?? 'solid';

  const showMarginBadge = symbolsConfig?.showMarginBadge ?? true;
  const showHizbHeader = symbolsConfig?.showHizbHeader ?? true;
  const showPageFooter = symbolsConfig?.showPageFooter ?? true;

  const outerPadClass = !showOuterFrame
    ? 'px-1 py-1 sm:px-1.5 sm:py-1.5'
    : frameThickness === 'thin'
      ? 'px-2.5 py-1.5 sm:px-3 sm:py-2'
      : frameThickness === 'ornate'
        ? 'px-5 py-3 sm:px-6 sm:py-3.5'
        : compact
          ? 'px-3 py-1.5 sm:px-3.5 sm:py-2'
          : 'px-3.5 py-2 sm:px-4.5 sm:py-2.5';
  const themeCfg = getMushafThemeConfig(paperFinish);
  const isNight = nightReading || themeCfg.isDark;
  const effectiveTheme = isNight && !themeCfg.isDark ? getMushafThemeConfig('night') : themeCfg;

  const baseTheme = effectiveTheme;
  const colorPaletteOverride = (() => {
    switch (borderColorChoice) {
      case 'gold':
        return {
          frameOuterBg: isNight ? '#1E1608' : '#F4E5C2',
          framePatternDark: '#8A5E14',
          frameGold: '#C69028',
          frameTurquoise: '#0E7490',
        };
      case 'emerald':
        return {
          frameOuterBg: isNight ? '#0A1E16' : '#DCEFE5',
          framePatternDark: '#065F46',
          frameGold: '#B88728',
          frameTurquoise: '#10B981',
        };
      case 'sapphire':
        return {
          frameOuterBg: isNight ? '#09182D' : '#DCEAF9',
          framePatternDark: '#1E40AF',
          frameGold: '#C9962B',
          frameTurquoise: '#0284C7',
        };
      case 'bronze':
        return {
          frameOuterBg: isNight ? '#21140E' : '#EFE0D5',
          framePatternDark: '#7C2D12',
          frameGold: '#B45309',
          frameTurquoise: '#0F766E',
        };
      case 'obsidian':
        return {
          frameOuterBg: '#12151C',
          framePatternDark: '#334155',
          frameGold: '#D4A84E',
          frameTurquoise: '#38BDF8',
        };
      case 'theme':
      default:
        return null;
    }
  })();

  const frameOuterBg = colorPaletteOverride?.frameOuterBg ?? baseTheme.frameOuterBg;
  const framePatternDark = colorPaletteOverride?.framePatternDark ?? baseTheme.framePatternDark;
  const frameGold = colorPaletteOverride?.frameGold ?? baseTheme.frameGold;
  const frameTurquoise = colorPaletteOverride?.frameTurquoise ?? baseTheme.frameTurquoise;
  const { paperBg, pillBg, pillBorder, pillText } = baseTheme;

  // Flush positioning and proportional sizing aligned directly onto the inner sheet border edge
  const badgeRightOffset =
    !showOuterFrame
      ? '-6px'
      : frameThickness === 'thin'
        ? '-9px'
        : frameThickness === 'ornate'
          ? '-13px'
          : '-10px';
  const badgeDimensionsClass =
    frameThickness === 'thin'
      ? 'w-4 h-6 text-[7.5px]'
      : frameThickness === 'ornate'
        ? 'w-6 h-9 text-[9.5px]'
        : 'w-5 h-7 sm:w-5.5 sm:h-8 text-[8.5px]';

  const innerBorderWidth =
    frameThickness === 'ornate'
      ? innerStyleChoice === 'double'
        ? '4px'
        : '2.5px'
      : frameThickness === 'thin'
        ? '1px'
        : innerStyleChoice === 'double'
          ? '3px'
          : '1.5px';
  const innerBorderCssStyle =
    innerStyleChoice === 'double'
      ? 'double'
      : innerStyleChoice === 'dashed'
        ? 'dashed'
        : innerStyleChoice === 'ornate_dots'
          ? 'dotted'
          : 'solid';

  const [draggingBrightness, setDraggingBrightness] = useState<boolean>(false);
  const dragStartYRef = useRef<number>(0);
  const dragStartValRef = useRef<number>(mushafBrightness);

  const handleLeftEdgePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!onBrightnessChange) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartYRef.current = e.clientY;
    dragStartValRef.current = mushafBrightness;
    setDraggingBrightness(true);
  };

  const handleLeftEdgePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingBrightness || !onBrightnessChange) return;
    // Dragging UP increases brightness, dragging DOWN decreases brightness
    const deltaY = dragStartYRef.current - e.clientY;
    const nextVal = Math.min(130, Math.max(45, Math.round(dragStartValRef.current + deltaY * 0.35)));
    onBrightnessChange(nextVal);
  };

  const handleLeftEdgePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingBrightness) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDraggingBrightness(false);
  };

  const edgePatternStyle: { backgroundImage: string; backgroundSize: string } = (() => {
    const svgUri = (svgBody: string) =>
      `url("data:image/svg+xml,${encodeURIComponent(
        svgBody.replace(/\s+/g, ' ').trim()
      )}")`;

    switch (edgeStyle) {
      case 'royal_gold_filigree':
        return {
          backgroundImage: svgUri(
            `<svg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 28 28'>
              <path d='M14 2 L17.5 10.5 L26 14 L17.5 17.5 L14 26 L10.5 17.5 L2 14 L10.5 10.5 Z' fill='none' stroke='${frameGold}' stroke-width='1.1' stroke-opacity='0.68'/>
              <circle cx='14' cy='14' r='3' fill='${frameGold}' fill-opacity='0.78'/>
              <circle cx='0' cy='0' r='2' fill='${frameTurquoise}' fill-opacity='0.55'/>
              <circle cx='28' cy='0' r='2' fill='${frameTurquoise}' fill-opacity='0.55'/>
              <circle cx='0' cy='28' r='2' fill='${frameTurquoise}' fill-opacity='0.55'/>
              <circle cx='28' cy='28' r='2' fill='${frameTurquoise}' fill-opacity='0.55'/>
            </svg>`
          ),
          backgroundSize: '28px 28px',
        };
      case 'maghrebi_knots':
        return {
          backgroundImage: svgUri(
            `<svg xmlns='http://www.w3.org/2000/svg' width='26' height='26' viewBox='0 0 26 26'>
              <rect x='5' y='5' width='16' height='16' fill='none' stroke='${framePatternDark}' stroke-width='1.2' stroke-opacity='0.65'/>
              <rect x='5' y='5' width='16' height='16' transform='rotate(45 13 13)' fill='none' stroke='${frameGold}' stroke-width='1.2' stroke-opacity='0.72'/>
              <circle cx='13' cy='13' r='2.5' fill='${frameTurquoise}' fill-opacity='0.75'/>
            </svg>`
          ),
          backgroundSize: '26px 26px',
        };
      case 'madinah_classic':
        return {
          backgroundImage: svgUri(
            `<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'>
              <path d='M0 12 Q6 4 12 12 T24 12' fill='none' stroke='${frameGold}' stroke-width='1.15' stroke-opacity='0.62'/>
              <path d='M12 0 Q4 6 12 12 T12 24' fill='none' stroke='${framePatternDark}' stroke-width='1' stroke-opacity='0.48'/>
              <circle cx='12' cy='12' r='2.2' fill='${frameGold}' fill-opacity='0.72'/>
            </svg>`
          ),
          backgroundSize: '24px 24px',
        };
      case 'minimal_hairline':
        return {
          backgroundImage: `linear-gradient(135deg, ${framePatternDark}22 0%, transparent 100%)`,
          backgroundSize: '100% 100%',
        };
      case 'andalusi_star_border':
        return {
          backgroundImage: svgUri(
            `<svg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 28 28'>
              <rect x='6' y='6' width='16' height='16' fill='${frameTurquoise}' fill-opacity='0.14' stroke='${frameTurquoise}' stroke-width='1.1' stroke-opacity='0.65'/>
              <rect x='6' y='6' width='16' height='16' transform='rotate(45 14 14)' fill='${frameGold}' fill-opacity='0.15' stroke='${frameGold}' stroke-width='1.15' stroke-opacity='0.78'/>
              <circle cx='14' cy='14' r='2.3' fill='${frameGold}' fill-opacity='0.88'/>
            </svg>`
          ),
          backgroundSize: '28px 28px',
        };
      case 'ottoman_illumination':
        return {
          backgroundImage: svgUri(
            `<svg xmlns='http://www.w3.org/2000/svg' width='30' height='30' viewBox='0 0 30 30'>
              <circle cx='15' cy='15' r='10' fill='none' stroke='${frameGold}' stroke-width='1' stroke-opacity='0.6'/>
              <path d='M15 3 C18 9 21 12 27 15 C21 18 18 21 15 27 C12 21 9 18 3 15 C9 12 12 9 15 3 Z' fill='${frameTurquoise}' fill-opacity='0.22' stroke='${frameGold}' stroke-width='1.1' stroke-opacity='0.75'/>
              <circle cx='15' cy='15' r='2.4' fill='${frameGold}' fill-opacity='0.88'/>
            </svg>`
          ),
          backgroundSize: '30px 30px',
        };
      case 'maghrebi_double_gold':
        return {
          backgroundImage: svgUri(
            `<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'>
              <path d='M12 1 L23 12 L12 23 L1 12 Z' fill='none' stroke='${frameGold}' stroke-width='1.3' stroke-opacity='0.78'/>
              <path d='M12 5 L19 12 L12 19 L5 12 Z' fill='none' stroke='${frameTurquoise}' stroke-width='1' stroke-opacity='0.65'/>
              <circle cx='12' cy='12' r='1.8' fill='${frameGold}' fill-opacity='0.9'/>
            </svg>`
          ),
          backgroundSize: '24px 24px',
        };
      case 'fine_arabesque_frame':
        return {
          backgroundImage: svgUri(
            `<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'>
              <circle cx='16' cy='16' r='11' fill='none' stroke='${frameGold}' stroke-width='1' stroke-opacity='0.72'/>
              <path d='M16 2 L20 12 L30 16 L20 20 L16 30 L12 20 L2 16 L12 12 Z' fill='${frameTurquoise}' fill-opacity='0.18' stroke='${frameTurquoise}' stroke-width='0.9' stroke-opacity='0.72'/>
              <circle cx='16' cy='16' r='2.5' fill='${frameGold}' fill-opacity='0.88'/>
            </svg>`
          ),
          backgroundSize: '32px 32px',
        };
      case 'teal_islamic_band':
        return {
          backgroundImage: svgUri(
            `<svg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 28 28'>
              <rect x='0' y='0' width='28' height='28' fill='#0F766E' fill-opacity='0.24'/>
              <path d='M14 2 C19 8 20 10 26 14 C20 18 19 20 14 26 C9 20 8 18 2 14 C8 10 9 8 14 2 Z' fill='none' stroke='${frameGold}' stroke-width='1.2' stroke-opacity='0.84'/>
              <circle cx='14' cy='14' r='2.8' fill='#2DD4BF' fill-opacity='0.82'/>
            </svg>`
          ),
          backgroundSize: '28px 28px',
        };
      case 'moslay_classic':
        return {
          backgroundImage: svgUri(
            `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'>
              <rect x='0' y='0' width='40' height='40' fill='#D6B87C' fill-opacity='0.28'/>
              <rect x='2' y='2' width='36' height='36' fill='none' stroke='#8C6239' stroke-width='0.9' stroke-opacity='0.55'/>
              <circle cx='20' cy='20' r='14' fill='#FFFDF7' fill-opacity='0.68' stroke='#8C6239' stroke-width='1.1'/>
              <path d='M20 4 C24 11 29 16 36 20 C29 24 24 29 20 36 C16 29 11 24 4 20 C11 16 16 11 20 4 Z' fill='#C6923A' fill-opacity='0.42' stroke='#6E4720' stroke-width='1.1'/>
              <circle cx='20' cy='20' r='4' fill='#3B7A75' fill-opacity='0.88'/>
              <circle cx='20' cy='20' r='1.8' fill='#FFFDF7'/>
              <circle cx='0' cy='0' r='4.5' fill='#8C6239' fill-opacity='0.25' stroke='#8C6239' stroke-width='1'/>
              <circle cx='40' cy='0' r='4.5' fill='#8C6239' fill-opacity='0.25' stroke='#8C6239' stroke-width='1'/>
              <circle cx='0' cy='40' r='4.5' fill='#8C6239' fill-opacity='0.25' stroke='#8C6239' stroke-width='1'/>
              <circle cx='40' cy='40' r='4.5' fill='#8C6239' fill-opacity='0.25' stroke='#8C6239' stroke-width='1'/>
            </svg>`
          ),
          backgroundSize: '40px 40px',
        };
      case 'andalusi_gold_arch':
        return {
          backgroundImage: svgUri(
            `<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'>
              <path d='M4 28 V14 C4 6 28 6 28 14 V28 Z' fill='${frameGold}' fill-opacity='0.18' stroke='${frameGold}' stroke-width='1.2'/>
              <path d='M8 28 V15 C8 10 24 10 24 15 V28 Z' fill='none' stroke='${framePatternDark}' stroke-width='0.9' stroke-opacity='0.65'/>
              <circle cx='16' cy='14' r='2.5' fill='${frameTurquoise}' fill-opacity='0.85'/>
            </svg>`
          ),
          backgroundSize: '32px 32px',
        };
      case 'madinah_emerald_lace':
        return {
          backgroundImage: svgUri(
            `<svg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 28 28'>
              <rect x='0' y='0' width='28' height='28' fill='#047857' fill-opacity='0.18'/>
              <circle cx='14' cy='14' r='10' fill='none' stroke='#D4AF37' stroke-width='1.1'/>
              <path d='M14 4 L17 11 L24 14 L17 17 L14 24 L11 17 L4 14 L11 11 Z' fill='#34D399' fill-opacity='0.32' stroke='#065F46' stroke-width='1'/>
              <circle cx='14' cy='14' r='2.5' fill='#D4AF37'/>
            </svg>`
          ),
          backgroundSize: '28px 28px',
        };
      case 'wursha_turquoise_bronze':
        return {
          backgroundImage: svgUri(
            `<svg xmlns='http://www.w3.org/2000/svg' width='44' height='44' viewBox='0 0 44 44'>
              <rect x='0' y='0' width='44' height='44' fill='#2B1C12'/>
              <rect x='1.5' y='1.5' width='41' height='41' fill='none' stroke='#D9AE68' stroke-width='0.9' stroke-opacity='0.78'/>
              <path d='M22 2 C27 10 34 17 42 22 C34 27 27 34 22 42 C17 34 10 27 2 22 C10 17 17 10 22 2 Z' fill='#1B8D9E' fill-opacity='0.88' stroke='#EED096' stroke-width='1.1'/>
              <path d='M22 8 C26 14 30 18 36 22 C30 26 26 30 22 36 C18 30 14 26 8 22 C14 18 18 14 22 8 Z' fill='#8C5832' stroke='#F5DEB3' stroke-width='0.9'/>
              <circle cx='22' cy='22' r='4.2' fill='#7AE0EC' stroke='#4A2E19' stroke-width='0.9'/>
              <circle cx='22' cy='22' r='1.7' fill='#FFF9EE'/>
              <circle cx='0' cy='0' r='7.5' fill='#38B2C2' stroke='#EED096' stroke-width='1'/>
              <circle cx='44' cy='0' r='7.5' fill='#38B2C2' stroke='#EED096' stroke-width='1'/>
              <circle cx='0' cy='44' r='7.5' fill='#38B2C2' stroke='#EED096' stroke-width='1'/>
              <circle cx='44' cy='44' r='7.5' fill='#38B2C2' stroke='#EED096' stroke-width='1'/>
              <circle cx='0' cy='0' r='2.8' fill='#F5E1BA'/>
              <circle cx='44' cy='0' r='2.8' fill='#F5E1BA'/>
              <circle cx='0' cy='44' r='2.8' fill='#F5E1BA'/>
              <circle cx='44' cy='44' r='2.8' fill='#F5E1BA'/>
            </svg>`
          ),
          backgroundSize: '44px 44px',
        };
      case 'cordoba_cobalt_gold':
        return {
          backgroundImage: svgUri(
            `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'>
              <rect x='0' y='0' width='40' height='40' fill='#10214E'/>
              <rect x='2' y='2' width='36' height='36' fill='none' stroke='#E2B857' stroke-width='1'/>
              <rect x='8' y='8' width='24' height='24' fill='#1E40AF' fill-opacity='0.65' stroke='#F3CF7A' stroke-width='1.1'/>
              <rect x='8' y='8' width='24' height='24' transform='rotate(45 20 20)' fill='#1D4ED8' fill-opacity='0.52' stroke='#F3CF7A' stroke-width='1.1'/>
              <circle cx='20' cy='20' r='4.5' fill='#EAB308' stroke='#0B1633' stroke-width='0.9'/>
              <circle cx='20' cy='20' r='1.8' fill='#FFFDF5'/>
            </svg>`
          ),
          backgroundSize: '40px 40px',
        };
      case 'damask_emerald_ivory':
        return {
          backgroundImage: svgUri(
            `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'>
              <rect x='0' y='0' width='40' height='40' fill='#063B2C'/>
              <rect x='1.5' y='1.5' width='37' height='37' fill='none' stroke='#E4C278' stroke-width='1'/>
              <path d='M20 3 C25 11 29 15 37 20 C29 25 25 29 20 37 C15 29 11 25 3 20 C11 15 15 11 20 3 Z' fill='#0D6B50' stroke='#F5E7C1' stroke-width='1.1'/>
              <circle cx='20' cy='20' r='5' fill='#FBF5E6' stroke='#C99A3B' stroke-width='1'/>
              <circle cx='20' cy='20' r='2' fill='#0F766E'/>
              <circle cx='0' cy='0' r='5' fill='#D4AF37' fill-opacity='0.6'/>
              <circle cx='40' cy='0' r='5' fill='#D4AF37' fill-opacity='0.6'/>
              <circle cx='0' cy='40' r='5' fill='#D4AF37' fill-opacity='0.6'/>
              <circle cx='40' cy='40' r='5' fill='#D4AF37' fill-opacity='0.6'/>
            </svg>`
          ),
          backgroundSize: '40px 40px',
        };
      case 'navy_geometric_gold':
        return {
          backgroundImage: svgUri(
            `<svg xmlns='http://www.w3.org/2000/svg' width='34' height='34' viewBox='0 0 34 34'>
              <rect x='0' y='0' width='34' height='34' fill='#153264'/>
              <path d='M17 1 L33 17 L17 33 L1 17 Z' fill='none' stroke='#C99738' stroke-width='1.5' stroke-opacity='0.92'/>
              <path d='M17 6 L28 17 L17 28 L6 17 Z' fill='#194D8B' fill-opacity='0.65' stroke='#0EA5E9' stroke-width='0.95' stroke-opacity='0.88'/>
              <path d='M17 11 L23 17 L17 23 L11 17 Z' fill='#38BDF8' fill-opacity='0.72' stroke='#E7BF63' stroke-width='0.8'/>
              <circle cx='17' cy='17' r='1.7' fill='#FFFDF5'/>
              <circle cx='0' cy='0' r='2.8' fill='#C99738' fill-opacity='0.75'/>
              <circle cx='34' cy='0' r='2.8' fill='#C99738' fill-opacity='0.75'/>
              <circle cx='0' cy='34' r='2.8' fill='#C99738' fill-opacity='0.75'/>
              <circle cx='34' cy='34' r='2.8' fill='#C99738' fill-opacity='0.75'/>
            </svg>`
          ),
          backgroundSize: '34px 34px',
        };
      case 'madinah_sky_lace':
        return {
          backgroundImage: svgUri(
            `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'>
              <rect x='0' y='0' width='40' height='40' fill='#CFE9FA'/>
              <rect x='1.5' y='1.5' width='37' height='37' fill='none' stroke='#2B7BB9' stroke-width='1'/>
              <path d='M20 3 C24 10 30 16 37 20 C30 24 24 30 20 37 C16 30 10 24 3 20 C10 16 16 10 20 3 Z' fill='#5DB2F0' fill-opacity='0.78' stroke='#1D588A' stroke-width='1.05'/>
              <circle cx='20' cy='20' r='6' fill='#FFFFFF' stroke='#D9647A' stroke-width='1'/>
              <path d='M20 15 L21.7 18.4 L25 20 L21.7 21.6 L20 25 L18.3 21.6 L15 20 L18.3 18.4 Z' fill='#E47A8E'/>
              <circle cx='0' cy='0' r='5' fill='#3E93D6' stroke='#FFFFFF' stroke-width='0.8'/>
              <circle cx='40' cy='0' r='5' fill='#3E93D6' stroke='#FFFFFF' stroke-width='0.8'/>
              <circle cx='0' cy='40' r='5' fill='#3E93D6' stroke='#FFFFFF' stroke-width='0.8'/>
              <circle cx='40' cy='40' r='5' fill='#3E93D6' stroke='#FFFFFF' stroke-width='0.8'/>
            </svg>`
          ),
          backgroundSize: '40px 40px',
        };
      case 'classic_brown_aqua':
        return {
          backgroundImage: svgUri(
            `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'>
              <rect x='0' y='0' width='40' height='40' fill='#4E2A14'/>
              <rect x='1.5' y='1.5' width='37' height='37' fill='none' stroke='#D8B084' stroke-width='0.95'/>
              <path d='M20 3 C25 11 29 15 37 20 C29 25 25 29 20 37 C15 29 11 25 3 20 C11 15 15 11 20 3 Z' fill='#9E6B47' stroke='#F3DFC1' stroke-width='1'/>
              <circle cx='20' cy='20' r='6.5' fill='#64CBD9' stroke='#3F210E' stroke-width='1'/>
              <circle cx='20' cy='20' r='2.6' fill='#FFF9EE'/>
              <circle cx='0' cy='0' r='5' fill='#64CBD9' stroke='#F3DFC1' stroke-width='0.9'/>
              <circle cx='40' cy='0' r='5' fill='#64CBD9' stroke='#F3DFC1' stroke-width='0.9'/>
              <circle cx='0' cy='40' r='5' fill='#64CBD9' stroke='#F3DFC1' stroke-width='0.9'/>
              <circle cx='40' cy='40' r='5' fill='#64CBD9' stroke='#F3DFC1' stroke-width='0.9'/>
            </svg>`
          ),
          backgroundSize: '40px 40px',
        };
      case 'botanical_floral':
        return {
          backgroundImage: svgUri(
            `<svg xmlns='http://www.w3.org/2000/svg' width='38' height='38' viewBox='0 0 38 38'>
              <rect x='0' y='0' width='38' height='38' fill='#F8FAF7'/>
              <rect x='1' y='1' width='36' height='36' fill='none' stroke='#1C6B46' stroke-width='0.8' stroke-opacity='0.4'/>
              <path d='M3 30 Q19 6 35 10' fill='none' stroke='#1E7A4E' stroke-width='2.4' stroke-linecap='round'/>
              <ellipse cx='12' cy='21' rx='5.5' ry='2.5' transform='rotate(-38 12 21)' fill='#1F7E4E'/>
              <ellipse cx='26' cy='15' rx='5.5' ry='2.5' transform='rotate(-22 26 15)' fill='#1F7E4E'/>
              <circle cx='19' cy='19' r='5.8' fill='#2E6FB8' stroke='#FFFFFF' stroke-width='0.9'/>
              <circle cx='19' cy='19' r='2.5' fill='#D9483B'/>
              <circle cx='8' cy='10' r='3.1' fill='#D9483B'/>
              <circle cx='8' cy='10' r='1.1' fill='#F9E27D'/>
              <circle cx='30' cy='28' r='3.1' fill='#D9483B'/>
              <circle cx='30' cy='28' r='1.1' fill='#F9E27D'/>
            </svg>`
          ),
          backgroundSize: '38px 38px',
        };
      case 'ivory_turquoise_taj':
        return {
          backgroundImage: svgUri(
            `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'>
              <rect x='0' y='0' width='40' height='40' fill='#FDF9F0'/>
              <rect x='1.5' y='1.5' width='37' height='37' fill='none' stroke='#1CA9C9' stroke-width='1.1'/>
              <path d='M20 2 L24 10 L32 8 L30 16 L38 20 L30 24 L32 32 L24 30 L20 38 L16 30 L8 32 L10 24 L2 20 L10 16 L8 8 L16 10 Z' fill='#21A8C5' fill-opacity='0.22' stroke='#147F99' stroke-width='0.9'/>
              <circle cx='20' cy='20' r='5.5' fill='#1589A6' stroke='#D9B468' stroke-width='1.1'/>
              <circle cx='20' cy='20' r='2.2' fill='#FFFDF7'/>
              <circle cx='0' cy='0' r='4.5' fill='#D9B468' fill-opacity='0.65'/>
              <circle cx='40' cy='0' r='4.5' fill='#D9B468' fill-opacity='0.65'/>
              <circle cx='0' cy='40' r='4.5' fill='#D9B468' fill-opacity='0.65'/>
              <circle cx='40' cy='40' r='4.5' fill='#D9B468' fill-opacity='0.65'/>
            </svg>`
          ),
          backgroundSize: '40px 40px',
        };
      case 'warsh_azure_gold':
        return {
          backgroundImage: svgUri(
            `<svg xmlns='http://www.w3.org/2000/svg' width='30' height='30' viewBox='0 0 30 30'>
              <rect x='0' y='0' width='30' height='30' fill='#1E3A8A' fill-opacity='0.22'/>
              <rect x='4' y='4' width='22' height='22' rx='4' fill='none' stroke='#FACC15' stroke-width='1.15'/>
              <rect x='4' y='4' width='22' height='22' rx='4' transform='rotate(45 15 15)' fill='none' stroke='#60A5FA' stroke-width='0.95'/>
              <circle cx='15' cy='15' r='3' fill='#FACC15'/>
            </svg>`
          ),
          backgroundSize: '30px 30px',
        };
      case 'beveled_3d_gold':
        return {
          backgroundImage: svgUri(
            `<svg xmlns='http://www.w3.org/2000/svg' width='36' height='36' viewBox='0 0 36 36'>
              <defs><linearGradient id='g3d' x1='0' y1='0' x2='1' y2='1'><stop offset='0%' stop-color='#FFF3C4' stop-opacity='0.75'/><stop offset='50%' stop-color='${frameGold}' stop-opacity='0.9'/><stop offset='100%' stop-color='#6A450A' stop-opacity='0.75'/></linearGradient></defs>
              <rect x='2' y='2' width='32' height='32' rx='4' fill='none' stroke='url(#g3d)' stroke-width='1.5'/>
              <path d='M18 4 L22 14 L32 18 L22 22 L18 32 L14 22 L4 18 L14 14 Z' fill='url(#g3d)' fill-opacity='0.34' stroke='#FFF6D6' stroke-width='0.8'/>
              <circle cx='18' cy='18' r='3.5' fill='${frameTurquoise}' stroke='#FFF6D6' stroke-width='0.9'/>
            </svg>`
          ),
          backgroundSize: '36px 36px',
        };
      case 'carved_marble_arch':
        return {
          backgroundImage: svgUri(
            `<svg xmlns='http://www.w3.org/2000/svg' width='34' height='34' viewBox='0 0 34 34'>
              <path d='M3 31 V15 C3 6 31 6 31 15 V31 Z' fill='rgba(255,255,255,0.16)' stroke='${frameGold}' stroke-width='1.4'/>
              <path d='M8 31 V16 C8 10 26 10 26 16 V31 Z' fill='${frameTurquoise}' fill-opacity='0.14' stroke='rgba(255,255,255,0.5)' stroke-width='0.9'/>
              <circle cx='17' cy='15' r='2.8' fill='${frameGold}'/>
            </svg>`
          ),
          backgroundSize: '34px 34px',
        };
      case 'andalusi_mosaic':
      default:
        return {
          backgroundImage: svgUri(
            `<svg xmlns='http://www.w3.org/2000/svg' width='26' height='26' viewBox='0 0 26 26'>
              <path d='M13 1 L16 10 L25 13 L16 16 L13 25 L10 16 L1 13 L10 10 Z' fill='${frameTurquoise}' fill-opacity='0.24' stroke='${framePatternDark}' stroke-width='1' stroke-opacity='0.65'/>
              <circle cx='13' cy='13' r='2.4' fill='${frameGold}' fill-opacity='0.85'/>
              <circle cx='0' cy='0' r='1.8' fill='${frameGold}' fill-opacity='0.65'/>
              <circle cx='26' cy='0' r='1.8' fill='${frameGold}' fill-opacity='0.65'/>
              <circle cx='0' cy='26' r='1.8' fill='${frameGold}' fill-opacity='0.65'/>
              <circle cx='26' cy='26' r='1.8' fill='${frameGold}' fill-opacity='0.65'/>
            </svg>`
          ),
          backgroundSize: '26px 26px',
        };
    }
  })();

  const surahPillBg = frameConfig?.surahBoxBgColor || pillBg;
  const surahPillBorder = frameConfig?.surahBoxBorderColor || pillBorder;
  const surahPillText = frameConfig?.surahBoxTextColor || pillText;
  const surahPillScale = Math.max(0.8, Math.min(1.35, (frameConfig?.surahBoxScalePct ?? 100) / 100));

  const pagePillBg = frameConfig?.pageBoxBgColor || pillBg;
  const pagePillText = frameConfig?.pageBoxTextColor || pillText;
  const pagePillScale = Math.max(0.8, Math.min(1.4, (frameConfig?.pageBoxScalePct ?? 100) / 100));

  const symbolAccent = frameConfig?.symbolAccentColor || frameTurquoise;
  const symbolBg = frameConfig?.symbolBgColor || pillBg;

  return (
    <div
      className={`relative w-full h-auto min-h-full flex-1 flex flex-col min-w-0 rounded-2xl sm:rounded-3xl ${outerPadClass}`}
      style={{
        backgroundColor: showOuterFrame ? (edgeStyle === 'moslay_classic' ? '#D6B87C' : frameOuterBg) : paperBg,
        backgroundImage: showOuterFrame ? edgePatternStyle.backgroundImage : 'none',
        backgroundSize: showOuterFrame ? edgePatternStyle.backgroundSize : undefined,
        border: showOuterFrame
          ? `${frameThickness === 'ornate' ? '2.5px' : '2px'} solid ${edgeStyle === 'moslay_classic' ? '#8C6239' : framePatternDark}`
          : `1px solid ${pillBorder}`,
        boxShadow: isHorizontalSpread
          ? spreadSide === 'right'
            ? `inset 0 1px 0 rgba(255,255,255,0.28), inset -24px 0 36px -14px rgba(32,18,6,0.56), inset -4px 0 8px rgba(38,22,8,0.28), 3px 0 0 ${paperBg}, 5px 1px 0 ${frameGold}cc, 8px 2px 0 ${paperBg}, 10px 3px 0 #c9a96e99, 13px 4px 0 ${paperBg}, 0 20px 44px rgba(24,14,4,0.42)`
            : `inset 0 1px 0 rgba(255,255,255,0.28), inset 24px 0 36px -14px rgba(32,18,6,0.56), inset 4px 0 8px rgba(38,22,8,0.28), -3px 0 0 ${paperBg}, -5px 1px 0 ${frameGold}cc, -8px 2px 0 ${paperBg}, -10px 3px 0 #c9a96e99, -13px 4px 0 ${paperBg}, 0 20px 44px rgba(24,14,4,0.42)`
          : showOuterFrame
            ? `inset 0 1.5px 0 rgba(255,255,255,0.32), inset 14px 0 24px -14px rgba(42,26,10,0.32), inset -14px 0 24px -14px rgba(42,26,10,0.32), 0 2px 0 ${paperBg}, 0 4px 0 ${frameGold}cc, 0 6px 0 ${paperBg}, 0 8px 0 #c9a96e99, 0 10px 0 ${paperBg}, 0 22px 48px rgba(28, 18, 8, 0.4)`
            : `inset 0 1px 0 rgba(255,255,255,0.4), 0 2px 0 ${paperBg}, 0 4px 0 #d4c4a2aa, 0 12px 28px rgba(0, 0, 0, 0.16)`,
      }}
    >
      {/* 3D Book Spine / Bound Page Edge Highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 z-10 w-6"
        style={{
          left: isHorizontalSpread && spreadSide === 'left' ? 0 : undefined,
          right: isHorizontalSpread && spreadSide === 'right' ? 0 : !isHorizontalSpread ? 0 : undefined,
          background: isHorizontalSpread
            ? spreadSide === 'right'
              ? 'linear-gradient(to left, rgba(28,16,6,0.34) 0%, rgba(255,248,230,0.14) 55%, transparent 100%)'
              : 'linear-gradient(to right, rgba(28,16,6,0.34) 0%, rgba(255,248,230,0.14) 55%, transparent 100%)'
            : 'linear-gradient(to left, rgba(28,16,6,0.18) 0%, transparent 100%)',
        }}
      />
      {/* Interactive Left Edge Strip: Press & Drag Vertically Up/Down to Adjust Brightness */}
      {onBrightnessChange && (
        <div
          role="slider"
          aria-label={isRtl ? 'اسحب للأعلى أو الأسفل لضبط الإضاءة' : 'Drag vertically to adjust brightness'}
          aria-valuemin={45}
          aria-valuemax={130}
          aria-valuenow={mushafBrightness}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp') {
              e.preventDefault();
              onBrightnessChange(Math.min(130, mushafBrightness + 5));
            } else if (e.key === 'ArrowDown') {
              e.preventDefault();
              onBrightnessChange(Math.max(45, mushafBrightness - 5));
            }
          }}
          onPointerDown={handleLeftEdgePointerDown}
          onPointerMove={handleLeftEdgePointerMove}
          onPointerUp={handleLeftEdgePointerUp}
          onPointerCancel={handleLeftEdgePointerUp}
          title={isRtl ? 'اسحب الحافة اليسرى للأعلى/الأسفل لتعديل الإضاءة' : 'Drag left edge up/down for brightness'}
          className="absolute inset-y-0 left-0 w-4 sm:w-5 z-30 touch-none cursor-ns-resize flex items-end justify-center pb-3 select-none"
        >
          <span
            className="w-0.5 h-8 rounded-full opacity-35"
            style={{ backgroundColor: frameGold }}
            aria-hidden="true"
          />
        </div>
      )}

      {/* Interactive Right Edge Strip: Tap / Click to Toggle Fullscreen Page */}
      {onToggleFullscreenEdge && (
        <button
          type="button"
          onClick={onToggleFullscreenEdge}
          aria-pressed={isFullscreen}
          aria-label={isRtl ? 'النقر على الحافة اليمنى لملء الشاشة' : 'Tap right edge for fullscreen'}
          title={isRtl ? 'انقر الحافة اليمنى لملء الشاشة أو الخروج' : 'Tap right edge to toggle fullscreen'}
          className="absolute inset-y-0 right-0 w-4 sm:w-5 z-30 cursor-pointer flex items-end justify-center pb-3 bg-transparent border-0 select-none"
        >
          <span
            className="w-0.5 h-8 rounded-full opacity-35"
            style={{ backgroundColor: frameTurquoise }}
            aria-hidden="true"
          />
        </button>
      )}

      {/* Live Brightness HUD Pill while Dragging Left Edge */}
      {draggingBrightness && (
        <div
          className="fixed top-1/2 left-10 -translate-y-1/2 z-50 px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-bold tabular-nums shadow-lg pointer-events-none flex items-center gap-2"
          style={{
            backgroundColor: pillBg,
            color: pillText,
            border: `2px solid ${frameGold}`,
          }}
        >
          <span aria-hidden="true">☀</span>
          <span>{mushafBrightness}%</span>
        </div>
      )}

      {/* Top Illuminated Slim Header Strip (Aligned Flush With Inner Manuscript Sheet Borders) */}
      {showHizbHeader && (
      <div className="relative z-20 flex items-center justify-between gap-1 px-0.5 mb-1">
        <button
          type="button"
          onClick={onClickSurah}
          disabled={!onClickSurah}
          className={`px-2 py-0.5 rounded-md font-bold whitespace-nowrap flex items-center gap-1 ${
            onClickSurah ? 'cursor-pointer hover:brightness-95 active:scale-95 transition-transform' : ''
          }`}
          style={{
            backgroundColor: frameConfig?.surahBoxBgColor || (isNight ? '#1E242D' : '#FFFFFF'),
            color: frameConfig?.surahBoxTextColor || (isNight ? '#FDE68A' : '#1E293B'),
            border: `1.5px solid ${frameConfig?.surahBoxBorderColor || `${frameGold}CC`}`,
            fontSize: `${Math.round(11 * surahPillScale)}px`,
            lineHeight: 1.35,
            boxShadow: isNight ? undefined : '0 1px 4px rgba(15, 23, 42, 0.08)',
          }}
          title={onClickSurah ? 'اختر السورة' : undefined}
        >
          <span>{surahLabel}</span>
          {onClickSurah && (
            <span aria-hidden="true" className="text-[9px] opacity-60">▾</span>
          )}
        </button>

        {/* Center Slim Bookmark Ribbon */}
        <button
          type="button"
          onClick={onToggleBookmark}
          aria-pressed={isBookmarked}
          aria-label="Bookmark Mushaf Page"
          className="w-6 h-6 flex items-center justify-center transition-transform active:scale-95 shrink-0"
          title="Bookmark"
        >
          <svg viewBox="0 0 24 30" className="w-5 h-6">
            <path
              d="M3 1H21V28L12 21L3 28V1Z"
              fill={isBookmarked ? '#B91C1C' : isNight ? '#2B241E' : '#FBF7EE'}
              stroke={isBookmarked ? '#FCD34D' : frameGold}
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <button
          type="button"
          onClick={onClickJuz}
          disabled={!onClickJuz}
          className={`px-2.5 py-0.5 rounded-md text-[11px] sm:text-[11.5px] font-bold tabular-nums whitespace-nowrap flex items-center gap-1 ${
            onClickJuz ? 'cursor-pointer hover:brightness-95 active:scale-95 transition-transform' : ''
          }`}
          style={{
            backgroundColor: frameConfig?.surahBoxBgColor || (isNight ? '#1E242D' : '#FBF7EE'),
            color: frameConfig?.surahBoxTextColor || (isNight ? '#FDE68A' : '#3E2C1E'),
            border: `1px solid ${frameConfig?.surahBoxBorderColor || `${frameGold}AA`}`,
            lineHeight: 1.35,
          }}
        >
          <span>{juzHizbLabel}</span>
          {onClickJuz && (
            <span aria-hidden="true" className="text-[9px] opacity-60">▾</span>
          )}
        </button>
      </div>
      )}

      {/* Inner Crisp Bounded Parchment Sheet */}
      <div
        className={`relative flex-1 w-full min-w-0 rounded-xl sm:rounded-2xl ${
          dimensionsConfig
            ? ''
            : compact
              ? 'px-3 py-3 sm:px-4 sm:py-4'
              : 'px-3.5 py-3.5 sm:px-5 sm:py-5'
        } shadow-inner`}
        style={{
          backgroundColor: paperBg,
          backgroundImage: isNight
            ? 'radial-gradient(circle at 50% 18%, rgba(255,255,255,0.03), transparent 70%)'
            : 'radial-gradient(circle at 30% 15%, rgba(255,255,255,0.65), transparent 65%), linear-gradient(90deg, rgba(120,85,40,0.04) 0%, transparent 6%, transparent 94%, rgba(120,85,40,0.05) 100%)',
          padding: dimensionsConfig ? `${dimensionsConfig.paddingPx}px` : undefined,
          border: showInnerBorder ? `${innerBorderWidth} ${innerBorderCssStyle} ${frameGold}` : 'none',
          boxShadow: showInnerBorder
            ? `inset 0 2px 10px rgba(40,24,8,0.12), inset 0 0 0 1px ${framePatternDark}44, 0 0 0 1px ${frameGold}55, 0 4px 14px rgba(0,0,0,0.12)`
            : 'none',
        }}
      >
        {/* Integrated Right Frame Edge Medallion: الجزء */}
        {showMarginBadge && (rightEdgeBadge || marginBadgeText) && (
          <button
            type="button"
            onClick={onClickRightEdge || onClickJuz}
            aria-label={rightEdgeBadge || marginBadgeText}
            title={rightEdgeBadge || marginBadgeText}
            className="flex absolute top-[38%] -translate-y-1/2 z-30 px-1 py-2.5 rounded-lg items-center justify-center font-extrabold shadow-md select-none leading-none cursor-pointer hover:brightness-95 active:scale-95 transition-transform"
            style={{
              right: !showOuterFrame ? '-10px' : '-14px',
              writingMode: 'vertical-rl',
              textOrientation: 'mixed',
              fontSize: '10px',
              letterSpacing: '0.01em',
              backgroundColor: edgeStyle === 'wursha_turquoise_bronze' ? '#DFF5F7' : symbolBg,
              color: edgeStyle === 'wursha_turquoise_bronze' ? '#0D444E' : (frameConfig?.symbolAccentColor || pillText),
              border: `1.5px solid ${edgeStyle === 'wursha_turquoise_bronze' ? '#1B8D9E' : symbolAccent}`,
              boxShadow: `0 0 0 1px ${edgeStyle === 'wursha_turquoise_bronze' ? '#D9AE68' : frameGold}, 0 3px 8px rgba(0,0,0,0.18)`,
            }}
          >
            {rightEdgeBadge || marginBadgeText}
          </button>
        )}

        {/* Integrated Left Frame Edge Medallion: الربع / النصف / ثلاثة أرباع / الثمن */}
        {showMarginBadge && leftEdgeBadge && (
          <button
            type="button"
            onClick={onClickJuz}
            aria-label={leftEdgeBadge}
            title={leftEdgeBadge}
            className="flex absolute top-[38%] -translate-y-1/2 z-30 px-1 py-2.5 rounded-lg items-center justify-center font-extrabold shadow-md select-none leading-none cursor-pointer hover:brightness-95 active:scale-95 transition-transform"
            style={{
              left: !showOuterFrame ? '-10px' : '-14px',
              writingMode: 'vertical-rl',
              textOrientation: 'mixed',
              fontSize: '10px',
              letterSpacing: '0.01em',
              backgroundColor: edgeStyle === 'wursha_turquoise_bronze' ? '#FCF3E0' : symbolBg,
              color: edgeStyle === 'wursha_turquoise_bronze' ? '#6B4214' : (frameConfig?.symbolAccentColor || pillText),
              border: `1.5px solid ${edgeStyle === 'wursha_turquoise_bronze' ? '#C9963B' : frameGold}`,
              boxShadow: `0 0 0 1px ${edgeStyle === 'wursha_turquoise_bronze' ? '#1B8D9E88' : symbolAccent}, 0 3px 8px rgba(0,0,0,0.18)`,
            }}
          >
            {leftEdgeBadge}
          </button>
        )}

        {/* 4 Fine Manuscript Corner Accents */}
        {showCornerOrnaments && (
          <>
            <MushafCornerOrnament
              className="w-5 h-5 sm:w-6 sm:h-6 absolute top-1 left-1 pointer-events-none opacity-65"
            />
            <MushafCornerOrnament
              flipX
              className="w-5 h-5 sm:w-6 sm:h-6 absolute top-1 right-1 pointer-events-none opacity-65"
            />
            <MushafCornerOrnament
              flipY
              className="w-5 h-5 sm:w-6 sm:h-6 absolute bottom-1 left-1 pointer-events-none opacity-65"
            />
            <MushafCornerOrnament
              flipX
              flipY
              className="w-5 h-5 sm:w-6 sm:h-6 absolute bottom-1 right-1 pointer-events-none opacity-65"
            />
          </>
        )}

        {children}
      </div>

      {/* Sleek Minimal Bottom Page Number Strip (Matching Reference Pill Bar) */}
      {showPageFooter && (
      <div
        className="relative z-20 flex items-center justify-between gap-2 mt-1.5 px-2 py-1 rounded-2xl"
        style={{
          backgroundColor:
            edgeStyle === 'navy_geometric_gold'
              ? '#F4F1EA'
              : isNight
                ? 'rgba(22,28,36,0.92)'
                : 'rgba(251,247,238,0.92)',
          border:
            edgeStyle === 'navy_geometric_gold'
              ? '1.5px solid #C99738'
              : `1px solid ${frameGold}88`,
        }}
      >
        {onPrevPage ? (
          <button
            type="button"
            onClick={onPrevPage}
            disabled={!canPrev}
            aria-label={isRtl ? 'الصفحة السابقة' : 'Previous Page'}
            className="min-h-[30px] px-3 rounded-full text-[11.5px] font-bold disabled:opacity-30 cursor-pointer hover:brightness-95 active:scale-95 transition-all whitespace-nowrap"
            style={{
              backgroundColor: isNight && edgeStyle !== 'navy_geometric_gold' ? '#1E242D' : '#FFFFFF',
              color: edgeStyle === 'navy_geometric_gold' ? '#153264' : isNight ? '#FDE68A' : '#3E2C1E',
              border: `1.5px solid ${edgeStyle === 'navy_geometric_gold' ? '#1B4985' : frameGold}`,
            }}
          >
            {isRtl ? '‹ السابق' : '‹ Prev'}
          </button>
        ) : <span className="w-12" />}

        <button
          type="button"
          onClick={onClickPageNumber}
          disabled={!onClickPageNumber}
          dir="ltr"
          className={`min-h-[30px] px-4 rounded-full font-bold tabular-nums leading-none flex items-center gap-1.5 ${
            onClickPageNumber ? 'cursor-pointer hover:brightness-95 active:scale-95 transition-transform' : ''
          }`}
          style={{
            backgroundColor:
              frameConfig?.pageBoxBgColor ||
              (isNight && edgeStyle !== 'navy_geometric_gold' ? '#1E242D' : '#FFFFFF'),
            color:
              frameConfig?.pageBoxTextColor ||
              (edgeStyle === 'navy_geometric_gold' ? '#0D5E6B' : isNight ? '#FDE68A' : '#3E2C1E'),
            border: `1.5px solid ${frameConfig?.surahBoxBorderColor || (edgeStyle === 'navy_geometric_gold' ? '#C99738' : frameGold)}`,
            fontSize: `${Math.round(12 * pagePillScale)}px`,
          }}
        >
          <span>{pageNumberText}</span>
        </button>

        {onNextPage ? (
          <button
            type="button"
            onClick={onNextPage}
            disabled={!canNext}
            aria-label={isRtl ? 'الصفحة التالية' : 'Next Page'}
            className="min-h-[30px] px-3 rounded-full text-[11.5px] font-bold disabled:opacity-30 cursor-pointer hover:brightness-95 active:scale-95 transition-all whitespace-nowrap"
            style={{
              backgroundColor: isNight && edgeStyle !== 'navy_geometric_gold' ? '#1E242D' : '#FFFFFF',
              color: edgeStyle === 'navy_geometric_gold' ? '#153264' : isNight ? '#FDE68A' : '#3E2C1E',
              border: `1.5px solid ${edgeStyle === 'navy_geometric_gold' ? '#1B4985' : frameGold}`,
            }}
          >
            {isRtl ? 'التالي ›' : 'Next ›'}
          </button>
        ) : <span className="w-12" />}
      </div>
      )}
    </div>
  );
};

export const CircularProgressRing: React.FC<{
  progress: number; // 0 to 1
  size?: number;
  strokeWidth?: number;
  children?: React.ReactNode;
}> = ({ progress, size = 56, strokeWidth = 3.5, children }) => {
  const clamped = Math.min(1, Math.max(0, progress));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - clamped);

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={clamped >= 1 ? 'var(--accent-gold)' : 'var(--accent-primary)'}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{
            transition: 'stroke-dashoffset 200ms cubic-bezier(0.16, 1, 0.3, 1), stroke 200ms ease',
          }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  );
};
