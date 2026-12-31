import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Mail, MessageCircle, Send, Share2, X } from 'lucide-react';
import { Language } from '../types';

export interface ShareActionButtonProps {
  language: Language;
  title: string;
  text: string;
  url?: string;
  compact?: boolean;
  className?: string;
}

const LABELS: Record<
  Language,
  {
    share: string;
    copied: string;
    copy: string;
    whatsapp: string;
    telegram: string;
    email: string;
    systemShare: string;
    close: string;
  }
> = {
  ar: {
    share: 'مشاركة',
    copied: 'تم النسخ',
    copy: 'نسخ النص',
    whatsapp: 'واتساب',
    telegram: 'تيليجرام',
    email: 'بريد إلكتروني',
    systemShare: 'مشاركة عبر الجهاز',
    close: 'إغلاق',
  },
  fr: {
    share: 'Partager',
    copied: 'Copié',
    copy: 'Copier le texte',
    whatsapp: 'WhatsApp',
    telegram: 'Telegram',
    email: 'E-mail',
    systemShare: 'Partage système',
    close: 'Fermer',
  },
  en: {
    share: 'Share',
    copied: 'Copied',
    copy: 'Copy text',
    whatsapp: 'WhatsApp',
    telegram: 'Telegram',
    email: 'Email',
    systemShare: 'Device Share',
    close: 'Close',
  },
};

export const ShareActionButton: React.FC<ShareActionButtonProps> = ({
  language,
  title,
  text,
  url,
  compact = false,
  className = '',
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const labels = LABELS[language] || LABELS.ar;

  const fullText = [title, text, url].filter(Boolean).join('\n\n');
  const encodedText = encodeURIComponent(fullText);
  const encodedUrl = encodeURIComponent(url || (typeof window !== 'undefined' ? window.location.href : ''));
  const encodedTitle = encodeURIComponent(title);

  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback copy via temporary textarea
      try {
        const ta = document.createElement('textarea');
        ta.value = fullText;
        ta.setAttribute('readonly', 'true');
        ta.className = 'fixed opacity-0 pointer-events-none';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        setCopied(true);
        if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
      } catch {
        // Ignore clipboard failure silently
      }
    }
  };

  const handleNativeShare = async () => {
    if (!canNativeShare) {
      setMenuOpen((prev) => !prev);
      return;
    }
    try {
      await navigator.share({
        title,
        text,
        ...(url ? { url } : {}),
      });
      setMenuOpen(false);
    } catch (err) {
      // If user cancels or browser blocks in iframe, open fallback popover
      if ((err as Error)?.name !== 'AbortError') {
        setMenuOpen(true);
      }
    }
  };

  const handlePrimaryClick = () => {
    setMenuOpen((prev) => !prev);
  };

  return (
    <div ref={containerRef} className={`relative inline-flex ${className}`}>
      <button
        type="button"
        onClick={handlePrimaryClick}
        aria-label={labels.share}
        title={labels.share}
        className={
          compact
            ? 'min-h-[34px] px-2.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer'
            : 'min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer'
        }
        style={{
          backgroundColor: 'var(--bg-surface-alt)',
          color: 'var(--text-primary)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        {copied ? (
          <Check className={compact ? 'w-3.5 h-3.5 text-emerald-600' : 'w-4 h-4 text-emerald-600'} />
        ) : (
          <Share2 className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} style={{ color: 'var(--accent-primary)' }} />
        )}
        <span>{copied ? labels.copied : labels.share}</span>
      </button>

      {menuOpen && (
        <div
          className="absolute z-40 mt-2 top-full min-w-[195px] rounded-2xl p-2 shadow-xl space-y-1"
          style={{
            insetInlineEnd: 0,
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="flex items-center justify-between px-2 py-1 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
            <span className="text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
              {labels.share}
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label={labels.close}
              className="p-1 rounded-lg hover:opacity-75"
              style={{ color: 'var(--text-muted)' }}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {canNativeShare && (
            <button
              type="button"
              onClick={() => void handleNativeShare()}
              className="w-full px-2.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 hover:opacity-90 transition-opacity"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
            >
              <Share2 className="w-3.5 h-3.5 shrink-0" />
              <span>{labels.systemShare}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              void handleCopy();
              setMenuOpen(false);
            }}
            className="w-full px-2.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 hover:opacity-85 transition-opacity"
            style={{ color: 'var(--text-primary)' }}
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> : <Copy className="w-3.5 h-3.5 shrink-0" />}
            <span>{copied ? labels.copied : labels.copy}</span>
          </button>

          <a
            href={`https://wa.me/?text=${encodedText}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMenuOpen(false)}
            className="w-full px-2.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 hover:opacity-85 transition-opacity"
            style={{ color: 'var(--text-primary)' }}
          >
            <MessageCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>{labels.whatsapp}</span>
          </a>

          <a
            href={`https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMenuOpen(false)}
            className="w-full px-2.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 hover:opacity-85 transition-opacity"
            style={{ color: 'var(--text-primary)' }}
          >
            <Send className="w-3.5 h-3.5 text-sky-500 shrink-0" />
            <span>{labels.telegram}</span>
          </a>

          <a
            href={`mailto:?subject=${encodedTitle}&body=${encodedText}`}
            onClick={() => setMenuOpen(false)}
            className="w-full px-2.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 hover:opacity-85 transition-opacity"
            style={{ color: 'var(--text-primary)' }}
          >
            <Mail className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent-gold)' }} />
            <span>{labels.email}</span>
          </a>
        </div>
      )}
    </div>
  );
};
