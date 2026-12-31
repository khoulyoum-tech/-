import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Coins,
  RefreshCw,
  SlidersHorizontal,
  TrendingUp,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';

interface CurrencyConverterViewProps {
  language: Language;
}

interface CurrencyMeta {
  code: string;
  symbol: string;
  flag: string;
  name: Record<Language, string>;
}

const CURRENCIES: CurrencyMeta[] = [
  { code: 'DZD', symbol: 'دج', flag: '🇩🇿', name: { ar: 'الدينار الجزائري', fr: 'Dinar algérien', en: 'Algerian Dinar' } },
  { code: 'EUR', symbol: '€', flag: '🇪🇺', name: { ar: 'اليورو الأوروبي', fr: 'Euro', en: 'Euro' } },
  { code: 'USD', symbol: '$', flag: '🇺🇸', name: { ar: 'الدولار الأمريكي', fr: 'Dollar américain', en: 'US Dollar' } },
  { code: 'SAR', symbol: 'ر.س', flag: '🇸🇦', name: { ar: 'الريال السعودي', fr: 'Riyal saoudien', en: 'Saudi Riyal' } },
  { code: 'AED', symbol: 'د.إ', flag: '🇦🇪', name: { ar: 'الدرهم الإماراتي', fr: 'Dirham des EAU', en: 'UAE Dirham' } },
  { code: 'GBP', symbol: '£', flag: '🇬🇧', name: { ar: 'الجنيه الإسترليني', fr: 'Livre sterling', en: 'British Pound' } },
  { code: 'MAD', symbol: 'د.م', flag: '🇲🇦', name: { ar: 'الدرهم المغربي', fr: 'Dirham marocain', en: 'Moroccan Dirham' } },
  { code: 'TND', symbol: 'د.ت', flag: '🇹🇳', name: { ar: 'الدينار التونسي', fr: 'Dinar tunisien', en: 'Tunisian Dinar' } },
  { code: 'EGP', symbol: 'ج.م', flag: '🇪🇬', name: { ar: 'الجنيه المصري', fr: 'Livre égyptienne', en: 'Egyptian Pound' } },
  { code: 'QAR', symbol: 'ر.ق', flag: '🇶🇦', name: { ar: 'الريال القطري', fr: 'Riyal qatari', en: 'Qatari Riyal' } },
  { code: 'KWD', symbol: 'د.ك', flag: '🇰🇼', name: { ar: 'الدينار الكويتي', fr: 'Dinar koweïtien', en: 'Kuwaiti Dinar' } },
  { code: 'TRY', symbol: '₺', flag: '🇹🇷', name: { ar: 'الليرة التركية', fr: 'Livre turque', en: 'Turkish Lira' } },
  { code: 'CAD', symbol: 'C$', flag: '🇨🇦', name: { ar: 'الدولار الكندي', fr: 'Dollar canadien', en: 'Canadian Dollar' } },
  { code: 'CHF', symbol: 'CHF', flag: '🇨🇭', name: { ar: 'الفرنك السويسري', fr: 'Franc suisse', en: 'Swiss Franc' } },
  { code: 'JOD', symbol: 'د.أ', flag: '🇯🇴', name: { ar: 'الدينار الأردني', fr: 'Dinar jordanien', en: 'Jordanian Dinar' } },
  { code: 'OMR', symbol: 'ر.ع', flag: '🇴🇲', name: { ar: 'الريال العماني', fr: 'Rial omanais', en: 'Omani Rial' } },
];

const FALLBACK_RATES_USD: Record<string, number> = {
  USD: 1,
  DZD: 134.5,
  EUR: 0.92,
  SAR: 3.75,
  AED: 3.6725,
  GBP: 0.79,
  MAD: 9.95,
  TND: 3.12,
  EGP: 49.4,
  QAR: 3.64,
  KWD: 0.307,
  TRY: 34.4,
  CAD: 1.39,
  CHF: 0.88,
  JOD: 0.709,
  OMR: 0.385,
};

const QUICK_AMOUNTS = [1, 50, 100, 500, 1000, 5000, 10000];

export const CurrencyConverterView: React.FC<CurrencyConverterViewProps> = ({ language }) => {
  const [rates, setRates] = useState<Record<string, number>>(FALLBACK_RATES_USD);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [isLiveSource, setIsLiveSource] = useState(false);
  const [loading, setLoading] = useState(false);

  const [amountStr, setAmountStr] = useState<string>('100');
  const [fromCode, setFromCode] = useState<string>('EUR');
  const [toCode, setToCode] = useState<string>('DZD');
  const [customRateEnabled, setCustomRateEnabled] = useState<boolean>(false);
  const [customRateInput, setCustomRateInput] = useState<string>('245');

  const fetchRates = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/currency/rates');
      if (!res.ok) throw new Error('HTTP error');
      const data = (await res.json()) as {
        rates?: Record<string, number>;
        updatedAt?: string;
        source?: string;
      };
      if (data.rates && typeof data.rates === 'object') {
        setRates((prev) => ({ ...prev, ...data.rates }));
        setUpdatedAt(data.updatedAt || new Date().toISOString());
        setIsLiveSource(data.source !== 'curated_fallback');
      }
    } catch {
      setIsLiveSource(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchRates();
  }, [fetchRates]);

  const numericAmount = useMemo(() => {
    const clean = amountStr.replace(',', '.').trim();
    const parsed = Number(clean);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  }, [amountStr]);

  const officialCrossRate = useMemo(() => {
    const rFrom = rates[fromCode] || 1;
    const rTo = rates[toCode] || 1;
    return rTo / rFrom;
  }, [rates, fromCode, toCode]);

  const activeRate = useMemo(() => {
    if (!customRateEnabled) return officialCrossRate;
    const parsed = Number(customRateInput.replace(',', '.'));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : officialCrossRate;
  }, [customRateEnabled, customRateInput, officialCrossRate]);

  const convertedValue = useMemo(() => numericAmount * activeRate, [numericAmount, activeRate]);

  const fromMeta = useMemo(
    () => CURRENCIES.find((c) => c.code === fromCode) || CURRENCIES[0],
    [fromCode]
  );
  const toMeta = useMemo(
    () => CURRENCIES.find((c) => c.code === toCode) || CURRENCIES[1],
    [toCode]
  );

  const handleSwap = () => {
    setFromCode(toCode);
    setToCode(fromCode);
  };

  const formattedResult = useMemo(() => {
    const rounded =
      convertedValue >= 100
        ? convertedValue.toFixed(2)
        : convertedValue >= 1
          ? convertedValue.toFixed(3)
          : convertedValue.toFixed(4);
    return formatDigits(rounded);
  }, [convertedValue]);

  const unitRateLabel = useMemo(() => {
    const r = activeRate >= 10 ? activeRate.toFixed(2) : activeRate.toFixed(4);
    return formatDigits(r);
  }, [activeRate]);

  const lastUpdateTime = useMemo(() => {
    if (!updatedAt) return formatDigits('2026');
    try {
      const dt = new Date(updatedAt);
      return formatDigits(dt.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }));
    } catch {
      return '';
    }
  }, [updatedAt]);

  return (
    <section className="space-y-6">
      {/* Hero Banner */}
      <div
        className="rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #0B3B3C 0%, #0F615E 55%, #B68329 100%)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-13 h-13 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0 text-amber-200">
              <Coins className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <div className="text-xs font-bold text-amber-200">
                {language === 'ar'
                  ? 'أسعار الصرف المباشرة · 16 عملة عربية وعالمية'
                  : language === 'fr'
                    ? 'Taux de change en direct · 16 devises'
                    : 'Live Exchange Rates · 16 Currencies'}
              </div>
              <h2 className="font-arabic-serif text-2xl sm:text-3xl font-bold">
                {language === 'ar'
                  ? 'محوّل العملات الشامل'
                  : language === 'fr'
                    ? 'Convertisseur de Devises'
                    : 'Global Currency Converter'}
              </h2>
              <p className="text-xs sm:text-sm text-white/85">
                {language === 'ar'
                  ? 'تحويل فوري بين الدينار الجزائري والعملات العالمية والعربية مع خيار السعر الموازي اليدوي'
                  : language === 'fr'
                    ? 'Conversion instantanée DZD, EUR, USD, SAR et devises internationales avec option de taux personnalisé'
                    : 'Instant conversion across DZD, EUR, USD, SAR and major currencies with custom rate override'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void fetchRates()}
            disabled={loading}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-bold flex items-center gap-2 shrink-0 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>
              {language === 'ar'
                ? 'تحديث الأسعار'
                : language === 'fr'
                  ? 'Actualiser'
                  : 'Refresh Rates'}
            </span>
          </button>
        </div>
      </div>

      {/* Main Converter Card */}
      <div
        className="rounded-3xl p-5 sm:p-7 space-y-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1.5px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-4 items-end">
          {/* From Box */}
          <div className="space-y-2">
            <label className="block text-xs font-bold" style={{ color: 'var(--text-muted)' }}>
              {language === 'ar' ? 'المبلغ والعملة المصدر' : language === 'fr' ? 'Montant & Devise source' : 'From Currency'}
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="number"
                min="0"
                step="any"
                dir="ltr"
                value={amountStr}
                onChange={(e) => setAmountStr(e.target.value)}
                className="flex-1 min-h-[48px] px-4 rounded-2xl text-lg font-bold outline-none tabular-nums"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: 'var(--text-primary)',
                  border: '1.5px solid var(--border-subtle)',
                }}
              />
              <select
                value={fromCode}
                onChange={(e) => setFromCode(e.target.value)}
                className="min-h-[48px] px-3.5 rounded-2xl text-sm font-bold outline-none cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: 'var(--text-primary)',
                  border: '1.5px solid var(--border-subtle)',
                }}
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.flag} {c.code} — {c.name[language]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Swap Button */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={handleSwap}
              aria-label="Swap currencies"
              className="w-12 h-12 rounded-2xl flex items-center justify-center transition-transform active:scale-95"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-contrast)',
              }}
            >
              <ArrowLeftRight className="w-5 h-5" />
            </button>
          </div>

          {/* To Box */}
          <div className="space-y-2">
            <label className="block text-xs font-bold" style={{ color: 'var(--text-muted)' }}>
              {language === 'ar' ? 'العملة الهدف والنتيجة' : language === 'fr' ? 'Devise cible & Résultat' : 'Target Currency'}
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <div
                dir="ltr"
                className="flex-1 min-h-[48px] px-4 rounded-2xl flex items-center justify-between gap-2 text-lg font-extrabold tabular-nums"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent-primary)',
                  border: '1.5px solid var(--accent-primary)',
                }}
              >
                <span>{formattedResult}</span>
                <span className="text-xs font-bold opacity-80">{toMeta.symbol}</span>
              </div>
              <select
                value={toCode}
                onChange={(e) => setToCode(e.target.value)}
                className="min-h-[48px] px-3.5 rounded-2xl text-sm font-bold outline-none cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: 'var(--text-primary)',
                  border: '1.5px solid var(--border-subtle)',
                }}
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.flag} {c.code} — {c.name[language]}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Quick Amount Presets */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold" style={{ color: 'var(--text-muted)' }}>
            {language === 'ar' ? 'مبالغ سريعة:' : 'Presets:'}
          </span>
          {QUICK_AMOUNTS.map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => setAmountStr(String(amt))}
              className="min-h-[34px] px-3 py-1 rounded-xl text-xs font-bold tabular-nums transition-colors"
              style={{
                backgroundColor:
                  numericAmount === amt ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color:
                  numericAmount === amt ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {formatDigits(amt)}
            </button>
          ))}
        </div>

        {/* Unit Rate & Custom Parallel Rate Row */}
        <div
          className="rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
          style={{
            backgroundColor: 'var(--bg-surface-alt)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
              <TrendingUp className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
              <span dir="ltr" className="tabular-nums">
                {formatDigits(1)} {fromMeta.code} = {unitRateLabel} {toMeta.code}
              </span>
            </div>
            <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              {isLiveSource
                ? language === 'ar'
                  ? `أسعار الصرف الرسمية الحية · آخر تحديث ${lastUpdateTime}`
                  : `Live official market rates · Updated ${lastUpdateTime}`
                : language === 'ar'
                  ? 'جدول الأسعار المرجعية المدمج (يعمل دون اتصال)'
                  : 'Built-in reference rates (offline ready)'}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setCustomRateEnabled((v) => !v)}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
              style={{
                backgroundColor: customRateEnabled ? 'var(--gold-soft)' : 'var(--bg-surface)',
                color: customRateEnabled ? 'var(--accent-gold)' : 'var(--text-secondary)',
                border: `1px solid ${customRateEnabled ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
              }}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>
                {language === 'ar'
                  ? 'تحديد سعر صرف خاص (سوق موازٍ)'
                  : language === 'fr'
                    ? 'Taux personnalisé (parallèle)'
                    : 'Custom Market Rate'}
              </span>
            </button>

            {customRateEnabled && (
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold" style={{ color: 'var(--text-muted)' }}>
                  {formatDigits(1)} {fromCode} =
                </span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  dir="ltr"
                  value={customRateInput}
                  onChange={(e) => setCustomRateInput(e.target.value)}
                  className="w-24 min-h-[38px] px-2.5 rounded-xl text-xs font-bold outline-none tabular-nums"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    border: '1.5px solid var(--accent-gold)',
                  }}
                />
                <span className="text-xs font-bold" style={{ color: 'var(--text-muted)' }}>
                  {toCode}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Live Conversion Matrix Against Selected Source Currency */}
      <div className="space-y-3">
        <h3 className="font-arabic-serif text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
          {language === 'ar'
            ? `جدول التحويل المباشر مقابل ${formatDigits(numericAmount)} ${fromMeta.name.ar}`
            : language === 'fr'
              ? `Tableau comparatif pour ${formatDigits(numericAmount)} ${fromMeta.code}`
              : `Comparison Table for ${formatDigits(numericAmount)} ${fromMeta.code}`}
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {CURRENCIES.filter((c) => c.code !== fromCode).map((target) => {
            const unit = (rates[target.code] || 1) / (rates[fromCode] || 1);
            const total = numericAmount * unit;
            const totalStr = formatDigits(
              total >= 100 ? total.toFixed(2) : total >= 1 ? total.toFixed(3) : total.toFixed(4)
            );
            const unitStr = formatDigits(unit >= 10 ? unit.toFixed(2) : unit.toFixed(4));
            const selected = target.code === toCode;

            return (
              <button
                key={target.code}
                type="button"
                onClick={() => setToCode(target.code)}
                className="text-start rounded-2xl p-4 transition-all hover:shadow-md"
                style={{
                  backgroundColor: selected ? 'var(--accent-soft)' : 'var(--bg-surface)',
                  border: `1.5px solid ${selected ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                    {target.flag} {target.code}
                  </span>
                  <span className="text-[11px] font-bold" style={{ color: 'var(--accent-primary)' }}>
                    {target.symbol}
                  </span>
                </div>
                <div className="text-[11px] truncate mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  {target.name[language]}
                </div>
                <div
                  dir="ltr"
                  className="mt-2.5 text-base sm:text-lg font-extrabold tabular-nums text-end"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {totalStr}
                </div>
                <div dir="ltr" className="text-[10px] tabular-nums text-end" style={{ color: 'var(--text-muted)' }}>
                  {formatDigits(1)} {fromCode} = {unitStr} {target.code}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
