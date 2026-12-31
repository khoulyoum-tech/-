import React, { useEffect, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';

interface ImeSafeSearchInputProps {
  value: string;
  onValueChange: (next: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  isRtl?: boolean;
  className?: string;
  inputClassName?: string;
  style?: React.CSSProperties;
  iconSize?: 'sm' | 'md';
  clearAriaLabel?: string;
  debounceMs?: number;
}

/**
 * Uncontrolled, composition-aware search input engineered for Android WebView & Gboard Arabic IME.
 * Because React never writes `input.value` during active focus or IME composition, parent re-renders
 * (clocks, live timers, background events) cannot wipe connected Arabic characters mid-word.
 */
export const ImeSafeSearchInput: React.FC<ImeSafeSearchInputProps> = ({
  value,
  onValueChange,
  placeholder,
  ariaLabel,
  isRtl = true,
  className = '',
  inputClassName = '',
  style,
  iconSize = 'md',
  clearAriaLabel = 'مسح البحث',
  debounceMs = 60,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const isComposingRef = useRef(false);
  const isFocusedRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const onValueChangeRef = useRef(onValueChange);
  const [hasText, setHasText] = useState(Boolean(value));

  useEffect(() => {
    onValueChangeRef.current = onValueChange;
  }, [onValueChange]);

  // Only sync DOM value from parent when NOT actively composing or focused
  // (e.g., parent reset externally after closing a dialog or clicking a chip).
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    if (isComposingRef.current || isFocusedRef.current) return;
    if (el.value !== value) {
      el.value = value;
      setHasText(Boolean(value));
    }
  }, [value]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const emitChange = (next: string, immediate = false) => {
    setHasText(next.length > 0);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (immediate || debounceMs <= 0) {
      onValueChangeRef.current(next);
      return;
    }
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      onValueChangeRef.current(next);
    }, debounceMs);
  };

  const handleClear = () => {
    const el = inputRef.current;
    isComposingRef.current = false;
    if (el) {
      el.value = '';
      el.focus();
    }
    emitChange('', true);
  };

  const iconCls = iconSize === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';
  const iconOffset = iconSize === 'sm' ? '10px' : '12px';

  return (
    <div className={`relative ${className}`}>
      <Search
        className={`${iconCls} absolute top-1/2 -translate-y-1/2 pointer-events-none z-10`}
        style={{
          color: 'var(--text-muted)',
          right: isRtl ? iconOffset : undefined,
          left: !isRtl ? iconOffset : undefined,
        }}
      />
      <input
        ref={inputRef}
        type="text"
        dir={isRtl ? 'rtl' : 'ltr'}
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        defaultValue={value}
        aria-label={ariaLabel || placeholder}
        placeholder={placeholder}
        onFocus={() => {
          isFocusedRef.current = true;
        }}
        onBlur={(e) => {
          isFocusedRef.current = false;
          isComposingRef.current = false;
          emitChange(e.currentTarget.value, true);
        }}
        onCompositionStart={() => {
          isComposingRef.current = true;
        }}
        onCompositionEnd={(e) => {
          isComposingRef.current = false;
          emitChange(e.currentTarget.value, true);
        }}
        onInput={(e) => {
          const next = e.currentTarget.value;
          setHasText(next.length > 0);
          // Avoid pushing React state mid-composition if Android fires input before compositionend
          if (isComposingRef.current) return;
          emitChange(next, false);
        }}
        className={`w-full outline-none ${
          inputClassName ||
          `min-h-[42px] py-2 rounded-xl text-sm ${
            iconSize === 'sm'
              ? isRtl
                ? 'pr-8 pl-8'
                : 'pl-8 pr-8'
              : isRtl
                ? 'pr-10 pl-9'
                : 'pl-10 pr-9'
          }`
        }`}
        style={style}
      />
      {hasText && (
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={handleClear}
          aria-label={clearAriaLabel}
          className="absolute top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center cursor-pointer transition-opacity hover:opacity-100 opacity-80"
          style={{
            color: 'var(--text-muted)',
            backgroundColor: 'var(--bg-surface)',
            left: isRtl ? '8px' : undefined,
            right: !isRtl ? '8px' : undefined,
          }}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};
