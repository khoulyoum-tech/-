import React, { useMemo, useState } from 'react';
import {
  Calculator,
  Check,
  Coins,
  Plus,
  RotateCcw,
  Scale,
  ShoppingBasket,
  Wheat,
} from 'lucide-react';
import { CharityBasketItem, Language } from '../types';
import { formatDigits } from '../data/adhkar';

interface ZakatCalculatorViewProps {
  language: Language;
  onAddToBasket: (item: Omit<CharityBasketItem, 'id'>) => void;
}

type CurrencyCode = 'DZD' | 'EUR' | 'USD' | 'SAR';
type NisabStandard = 'gold' | 'silver';

const CURRENCY_LABELS: Record<CurrencyCode, { ar: string; fr: string; en: string; symbol: string }> = {
  DZD: { ar: 'دينار جزائري (د.ج)', fr: 'Dinar Algérien (DZD)', en: 'Algerian Dinar (DZD)', symbol: 'د.ج' },
  EUR: { ar: 'يورو (€)', fr: 'Euro (€)', en: 'Euro (€)', symbol: '€' },
  USD: { ar: 'دولار ($)', fr: 'Dollar US ($)', en: 'US Dollar ($)', symbol: '$' },
  SAR: { ar: 'ريال سعودي (ر.س)', fr: 'Riyal Saoudien (SAR)', en: 'Saudi Riyal (SAR)', symbol: 'ر.س' },
};

const DEFAULT_METAL_PRICES: Record<CurrencyCode, { gold24: number; silver: number; fitrPerPerson: number }> = {
  DZD: { gold24: 17500, silver: 210, fitrPerPerson: 150 },
  EUR: { gold24: 82, silver: 0.98, fitrPerPerson: 9 },
  USD: { gold24: 88, silver: 1.05, fitrPerPerson: 10 },
  SAR: { gold24: 330, silver: 3.9, fitrPerPerson: 25 },
};

const ZAKAT_EIGHT_RECIPIENTS: Record<Language, { title: string; desc: string }[]> = {
  ar: [
    { title: '١. الفقراء', desc: 'من لا يجدون كفايتهم الأساسية من طعام ومسكن وكسوة.' },
    { title: '٢. المساكين', desc: 'من لهم دخل لا يغطي حاجاتهم الضرورية ولا يسألون الناس.' },
    { title: '٣. العاملون عليها', desc: 'القائمون على جمع الزكاة وحفظها وتوزيعها بالعدل.' },
    { title: '٤. المؤلفة قلوبهم', desc: 'لتقوية إيمان حديثي العهد بالإسلام وتأليف القلوب.' },
    { title: '٥. في الرقاب', desc: 'فك الأسرى وإعتاق الرقاب وتخليص المكروبين.' },
    { title: '٦. الغارمون', desc: 'المدينون العاجزون عن سداد ديونهم المشروعة.' },
    { title: '٧. في سبيل الله', desc: 'نشر العلم النافع وحفظ الدين وخدمة مصالح الأمة.' },
    { title: '٨. ابن السبيل', desc: 'المسافر المنقطع الذي نفد زاده بعيداً عن بلده.' },
  ],
  fr: [
    { title: '1. Les Pauvres (Al-Fuqara)', desc: 'Ceux qui ne possèdent pas le minimum vital.' },
    { title: '2. Les Nécessiteux (Al-Masakin)', desc: 'Ceux dont les revenus ne suffisent pas aux besoins essentiels.' },
    { title: '3. Les Collecteurs', desc: 'Personnes mandatées pour collecter et distribuer la Zakat.' },
    { title: '4. Les Cœurs à Rallier', desc: 'Soutien aux nouveaux musulmans pour raffermir leurs cœurs.' },
    { title: '5. Libération des Captifs', desc: 'Affranchissement et libération des opprimés.' },
    { title: '6. Les Endettés', desc: 'Personnes accablées de dettes licites qu’elles ne peuvent payer.' },
    { title: '7. Dans la voie d’Allah', desc: 'Œuvres générales d’intérêt religieux, éducatif et solidaire.' },
    { title: '8. Le Voyageur en détresse', desc: 'Voyageur démuni loin de son foyer.' },
  ],
  en: [
    { title: '1. The Poor (Al-Fuqara)', desc: 'Those lacking basic daily sustenance and shelter.' },
    { title: '2. The Needy (Al-Masakin)', desc: 'Those whose modest income falls short of essentials.' },
    { title: '3. Zakat Administrators', desc: 'Officials appointed to gather and fairly distribute Zakat.' },
    { title: '4. Reconciling Hearts', desc: 'Supporting new Muslims and strengthening community goodwill.' },
    { title: '5. Freeing Captives', desc: 'Ransoming captives and relieving bondage.' },
    { title: '6. The Debt-Burdened', desc: 'Honest debtors unable to repay lawful obligations.' },
    { title: '7. In the Cause of Allah', desc: 'Beneficial knowledge, preservation of faith, and public good.' },
    { title: '8. The Stranded Traveler', desc: 'Travelers cut off from resources away from home.' },
  ],
};

export const ZakatCalculatorView: React.FC<ZakatCalculatorViewProps> = ({
  language,
  onAddToBasket,
}) => {
  const [currency, setCurrency] = useState<CurrencyCode>('DZD');
  const [nisabStandard, setNisabStandard] = useState<NisabStandard>('gold');

  // Metal unit price & cash inputs
  const [goldPricePerGram, setGoldPricePerGram] = useState<number>(DEFAULT_METAL_PRICES.DZD.gold24);
  const [silverPricePerGram, setSilverPricePerGram] = useState<number>(DEFAULT_METAL_PRICES.DZD.silver);
  const [cashSavings, setCashSavings] = useState<number>(0);
  const [gold24Grams, setGold24Grams] = useState<number>(0);
  const [gold21Grams, setGold21Grams] = useState<number>(0);
  const [gold18Grams, setGold18Grams] = useState<number>(0);
  const [silverGrams, setSilverGrams] = useState<number>(0);
  const [tradeInventory, setTradeInventory] = useState<number>(0);
  const [stocksValue, setStocksValue] = useState<number>(0);
  const [debtsDue, setDebtsDue] = useState<number>(0);

  // Crops & Zakat al-Fitr
  const [cropValue, setCropValue] = useState<number>(0);
  const [cropIrrigation, setCropIrrigation] = useState<'rain' | 'irrigated'>('rain');
  const [householdCount, setHouseholdCount] = useState<number>(1);
  const [fitrPerPerson, setFitrPerPerson] = useState<number>(DEFAULT_METAL_PRICES.DZD.fitrPerPerson);

  const [addedToBasket, setAddedToBasket] = useState(false);

  const handleCurrencyChange = (next: CurrencyCode) => {
    setCurrency(next);
    setGoldPricePerGram(DEFAULT_METAL_PRICES[next].gold24);
    setSilverPricePerGram(DEFAULT_METAL_PRICES[next].silver);
    setFitrPerPerson(DEFAULT_METAL_PRICES[next].fitrPerPerson);
  };

  const result = useMemo(() => {
    const pureGoldGrams = gold24Grams + gold21Grams * (21 / 24) + gold18Grams * (18 / 24);
    const goldValue = pureGoldGrams * goldPricePerGram;
    const silverValue = silverGrams * silverPricePerGram;

    const grossWealth = Math.max(0, cashSavings + goldValue + silverValue + tradeInventory + stocksValue);
    const netZakatableWealth = Math.max(0, grossWealth - Math.max(0, debtsDue));

    const nisabGoldValue = 85 * goldPricePerGram;
    const nisabSilverValue = 595 * silverPricePerGram;
    const activeNisab = nisabStandard === 'gold' ? nisabGoldValue : nisabSilverValue;
    const reachesNisab = netZakatableWealth >= activeNisab && netZakatableWealth > 0;

    const wealthZakat = reachesNisab ? netZakatableWealth * 0.025 : 0;
    const cropRate = cropIrrigation === 'rain' ? 0.1 : 0.05;
    const cropZakat = Math.max(0, cropValue) * cropRate;
    const fitrZakat = Math.max(0, householdCount) * Math.max(0, fitrPerPerson);
    const grandTotalZakat = wealthZakat + cropZakat + fitrZakat;

    return {
      pureGoldGrams,
      goldValue,
      silverValue,
      grossWealth,
      netZakatableWealth,
      nisabGoldValue,
      nisabSilverValue,
      activeNisab,
      reachesNisab,
      wealthZakat,
      cropZakat,
      fitrZakat,
      grandTotalZakat,
    };
  }, [
    cashSavings,
    gold24Grams,
    gold21Grams,
    gold18Grams,
    silverGrams,
    tradeInventory,
    stocksValue,
    debtsDue,
    goldPricePerGram,
    silverPricePerGram,
    nisabStandard,
    cropValue,
    cropIrrigation,
    householdCount,
    fitrPerPerson,
  ]);

  const sym = CURRENCY_LABELS[currency].symbol;
  const fmtMoney = (n: number) =>
    `${formatDigits(Math.round(n).toLocaleString('en-US'))} ${sym}`;

  const handleReset = () => {
    setCashSavings(0);
    setGold24Grams(0);
    setGold21Grams(0);
    setGold18Grams(0);
    setSilverGrams(0);
    setTradeInventory(0);
    setStocksValue(0);
    setDebtsDue(0);
    setCropValue(0);
    setHouseholdCount(1);
  };

  const handlePushZakatToBasket = () => {
    const amount = Math.round(result.grandTotalZakat);
    if (amount <= 0) return;
    onAddToBasket({
      causeId: `zakat-${Date.now()}`,
      title: {
        ar: `إخراج الزكاة المستحقة (${sym})`,
        fr: `Versement de ma Zakat calculée (${sym})`,
        en: `Calculated Zakat Contribution (${sym})`,
      },
      amount,
      currencyLabel: sym,
      quantity: 1,
      category: 'zakat',
    });
    setAddedToBasket(true);
    window.setTimeout(() => setAddedToBasket(false), 2200);
  };

  const labels = {
    ar: {
      heading: 'قسم الزكاة وحسابها الشرعي',
      subheading: 'حاسبة دقيقة لزكاة المال والذهب والفضة وعروض التجارة والزروع وزكاة الفطر وفق النصاب الشرعي.',
      verse: '﴿خُذْ مِنْ أَمْوَالِهِمْ صَدَقَةً تُطَهِّرُهُمْ وَتُزَكِّيهِم بِهَا﴾ — سورة التوبة ١٠٣',
      currencyLabel: 'العملة',
      nisabTitle: 'معيار النصاب المعتمد',
      nisabGold: 'نصاب الذهب (٨٥ غرام عيار ٢٤)',
      nisabSilver: 'نصاب الفضة (٥٩٥ غرام — أحوط للفقراء)',
      goldGramPrice: 'سعر غرام الذهب ٢٤ الحالي',
      silverGramPrice: 'سعر غرام الفضة الحالي',
      cashLabel: 'النقود والأرصدة البنكية والادخار (حال عليها الحول)',
      gold24Label: 'الذهب عيار ٢٤ (بالغرام)',
      gold21Label: 'الذهب عيار ٢١ (بالغرام)',
      gold18Label: 'الذهب عيار ١٨ (بالغرام)',
      silverLabel: 'الفضة (بالغرام)',
      tradeLabel: 'بضاعة وعروض التجارة المعدة للبيع',
      stocksLabel: 'الأسهم الاستثمارية والأرباح التجارية',
      debtsLabel: 'الديون المستحقة عليك حالاً (تُخصم)',
      cropsTitle: 'زكاة الزروع والثمار وزكاة الفطر',
      cropValue: 'قيمة المحصول الزراعي (عند الحصاد)',
      rainFed: 'سقي بالسماء / المطر (١٠٪)',
      irrigated: 'سقي بآلة وكلفة (٥٪)',
      householdCount: 'عدد أفراد الأسرة لزكاة الفطر',
      fitrUnit: 'مقدار زكاة الفطر للفرد الواحد',
      summaryTitle: 'نتيجة الحساب الشرعي للزكاة',
      netWealth: 'صافي الوعاء الزكوي',
      nisabThreshold: 'مقدار النصاب المرجعي',
      nisabReached: 'بلغت أموالك النصاب — تجب فيها الزكاة (٢.٥٪)',
      nisabNotReached: 'لم يبلغ صافي المال النصاب المحدد بعد',
      wealthZakatLabel: 'زكاة المال والذهب والتجارة (٢.٥٪)',
      cropZakatLabel: 'زكاة الزروع والثمار',
      fitrZakatLabel: 'زكاة الفطر للأسرة',
      grandTotalLabel: 'إجمالي الزكاة الواجب إخراجها',
      addToBasket: 'أضف مبلغ الزكاة إلى سلة الخير',
      addedToBasket: 'أُضيف إلى سلة الخير!',
      reset: 'تصفير الحقول',
      recipientsTitle: 'مصارف الزكاة الثمانية في القرآن الكريم (التوبة: ٦٠)',
    },
    fr: {
      heading: 'Calculateur Officiel de la Zakat',
      subheading: 'Calculez précisément la Zakat sur l’épargne, l’or, l’argent, le commerce, les récoltes et Zakat al-Fitr.',
      verse: '« Prélève de leurs biens une aumône par laquelle tu les purifies et les bénis. » (Coran 9:103)',
      currencyLabel: 'Devise',
      nisabTitle: 'Référentiel du Nissab',
      nisabGold: 'Nissab Or (85 g d’or 24k)',
      nisabSilver: 'Nissab Argent (595 g — plus favorable aux pauvres)',
      goldGramPrice: 'Prix du gramme d’or 24k',
      silverGramPrice: 'Prix du gramme d’argent',
      cashLabel: 'Épargne liquide & comptes bancaires (détenus 1 an)',
      gold24Label: 'Or 24 carats (grammes)',
      gold21Label: 'Or 21 carats (grammes)',
      gold18Label: 'Or 18 carats (grammes)',
      silverLabel: 'Argent (grammes)',
      tradeLabel: 'Marchandises & stock commercial',
      stocksLabel: 'Actions & placements liquides',
      debtsLabel: 'Dettes exigibles à court terme (à déduire)',
      cropsTitle: 'Zakat Agricole & Zakat al-Fitr',
      cropValue: 'Valeur de la récolte',
      rainFed: 'Irrigué par la pluie (10%)',
      irrigated: 'Irrigation artificielle (5%)',
      householdCount: 'Nombre de personnes (Fitr)',
      fitrUnit: 'Montant Fitr par personne',
      summaryTitle: 'Bilan de votre Zakat',
      netWealth: 'Assiette nette taxable',
      nisabThreshold: 'Seuil du Nissab',
      nisabReached: 'Le Nissab est atteint — Zakat obligatoire (2,5%)',
      nisabNotReached: 'En dessous du seuil du Nissab choisi',
      wealthZakatLabel: 'Zakat Mal, Or & Commerce (2,5%)',
      cropZakatLabel: 'Zakat Agricole',
      fitrZakatLabel: 'Zakat al-Fitr familiale',
      grandTotalLabel: 'Total Zakat à verser',
      addToBasket: 'Ajouter au Panier du Bien',
      addedToBasket: 'Ajouté au Panier !',
      reset: 'Réinitialiser',
      recipientsTitle: 'Les 8 catégories bénéficiaires (Sourate At-Tawbah : 60)',
    },
    en: {
      heading: 'Zakat Section & Shariah Calculator',
      subheading: 'Accurate Zakat calculation for savings, gold, silver, business inventory, crops, and Zakat al-Fitr.',
      verse: '“Take from their wealth a charity by which you purify them and cause them increase.” (Quran 9:103)',
      currencyLabel: 'Currency',
      nisabTitle: 'Nisab Benchmark',
      nisabGold: 'Gold Nisab (85g of 24k Gold)',
      nisabSilver: 'Silver Nisab (595g — maximizes benefit for needy)',
      goldGramPrice: 'Current 24k Gold price / gram',
      silverGramPrice: 'Current Silver price / gram',
      cashLabel: 'Cash on hand & Bank Savings (held for 1 lunar year)',
      gold24Label: '24k Gold (grams)',
      gold21Label: '21k Gold (grams)',
      gold18Label: '18k Gold (grams)',
      silverLabel: 'Silver (grams)',
      tradeLabel: 'Business Trade Inventory',
      stocksLabel: 'Liquid Shares & Investments',
      debtsLabel: 'Short-term Debts Due (deductible)',
      cropsTitle: 'Agricultural Zakat & Zakat al-Fitr',
      cropValue: 'Total Harvest Value',
      rainFed: 'Rain-fed (10%)',
      irrigated: 'Artificially irrigated (5%)',
      householdCount: 'Household members (Fitr)',
      fitrUnit: 'Zakat al-Fitr per person',
      summaryTitle: 'Zakat Calculation Summary',
      netWealth: 'Net Zakatable Wealth',
      nisabThreshold: 'Active Nisab Threshold',
      nisabReached: 'Nisab reached — Zakat is due (2.5%)',
      nisabNotReached: 'Net wealth is below the active Nisab threshold',
      wealthZakatLabel: 'Wealth, Gold & Trade Zakat (2.5%)',
      cropZakatLabel: 'Agricultural Zakat',
      fitrZakatLabel: 'Household Zakat al-Fitr',
      grandTotalLabel: 'Total Zakat Due',
      addToBasket: 'Add Zakat Amount to Charity Basket',
      addedToBasket: 'Added to Charity Basket!',
      reset: 'Reset Fields',
      recipientsTitle: 'The 8 Quranic Zakat Recipients (At-Tawbah 9:60)',
    },
  }[language];

  return (
    <section className="space-y-6">
      {/* Header Banner */}
      <div
        className="rounded-3xl p-6 sm:p-8 space-y-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <Calculator className="w-5 h-5" style={{ color: 'var(--accent-gold)' }} />
              <h1 className="text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {labels.heading}
              </h1>
            </div>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
              {labels.subheading}
            </p>
            <p className="font-arabic-serif text-base sm:text-lg pt-1" style={{ color: 'var(--accent-gold)' }}>
              {labels.verse}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <select
              aria-label={labels.currencyLabel}
              value={currency}
              onChange={(e) => handleCurrencyChange(e.target.value as CurrencyCode)}
              className="min-h-[42px] px-3.5 rounded-xl text-xs sm:text-sm font-semibold outline-none"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {(Object.keys(CURRENCY_LABELS) as CurrencyCode[]).map((code) => (
                <option key={code} value={code}>
                  {CURRENCY_LABELS[code][language]}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleReset}
              className="min-h-[42px] px-3.5 rounded-xl text-xs font-semibold flex items-center gap-1.5"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                color: 'var(--text-secondary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{labels.reset}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Calculator Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Inputs Column */}
        <div className="lg:col-span-7 space-y-5">
          {/* Nisab & Metal Prices */}
          <div
            className="rounded-3xl p-6 space-y-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--accent-primary)' }}>
              <Scale className="w-4 h-4" />
              <span>{labels.nisabTitle}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(
                [
                  { id: 'gold', label: labels.nisabGold, val: result.nisabGoldValue },
                  { id: 'silver', label: labels.nisabSilver, val: result.nisabSilverValue },
                ] as const
              ).map((opt) => {
                const active = nisabStandard === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setNisabStandard(opt.id)}
                    className="p-3.5 rounded-2xl text-start transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--gold-soft)' : 'var(--bg-surface-alt)',
                      border: `1.5px solid ${active ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
                    }}
                  >
                    <div className="text-xs font-bold" style={{ color: active ? 'var(--accent-gold)' : 'var(--text-primary)' }}>
                      {opt.label}
                    </div>
                    <div className="text-xs font-mono tabular-nums mt-1" style={{ color: 'var(--text-secondary)' }}>
                      {fmtMoney(opt.val)}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <NumberInputField
                label={`${labels.goldGramPrice} (${sym})`}
                value={goldPricePerGram}
                onChange={setGoldPricePerGram}
              />
              <NumberInputField
                label={`${labels.silverGramPrice} (${sym})`}
                value={silverPricePerGram}
                onChange={setSilverPricePerGram}
              />
            </div>
          </div>

          {/* Cash, Gold, Silver, Business Inventory */}
          <div
            className="rounded-3xl p-6 space-y-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--accent-gold)' }}>
              <Coins className="w-4 h-4" />
              <span>{labels.wealthZakatLabel}</span>
            </div>

            <NumberInputField
              label={`${labels.cashLabel} (${sym})`}
              value={cashSavings}
              onChange={setCashSavings}
            />

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <NumberInputField label={labels.gold24Label} value={gold24Grams} onChange={setGold24Grams} />
              <NumberInputField label={labels.gold21Label} value={gold21Grams} onChange={setGold21Grams} />
              <NumberInputField label={labels.gold18Label} value={gold18Grams} onChange={setGold18Grams} />
              <NumberInputField label={labels.silverLabel} value={silverGrams} onChange={setSilverGrams} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <NumberInputField label={`${labels.tradeLabel} (${sym})`} value={tradeInventory} onChange={setTradeInventory} />
              <NumberInputField label={`${labels.stocksLabel} (${sym})`} value={stocksValue} onChange={setStocksValue} />
              <NumberInputField label={`${labels.debtsLabel} (${sym})`} value={debtsDue} onChange={setDebtsDue} />
            </div>
          </div>

          {/* Crops & Zakat al-Fitr */}
          <div
            className="rounded-3xl p-6 space-y-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--accent-primary)' }}>
              <Wheat className="w-4 h-4" />
              <span>{labels.cropsTitle}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
              <NumberInputField label={`${labels.cropValue} (${sym})`} value={cropValue} onChange={setCropValue} />
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'rain', label: labels.rainFed },
                    { id: 'irrigated', label: labels.irrigated },
                  ] as const
                ).map((ir) => {
                  const active = cropIrrigation === ir.id;
                  return (
                    <button
                      key={ir.id}
                      type="button"
                      onClick={() => setCropIrrigation(ir.id)}
                      className="min-h-[42px] px-2.5 py-1.5 rounded-xl text-[11px] font-semibold"
                      style={{
                        backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                        color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                      }}
                    >
                      {ir.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <NumberInputField label={labels.householdCount} value={householdCount} onChange={setHouseholdCount} />
              <NumberInputField label={`${labels.fitrUnit} (${sym})`} value={fitrPerPerson} onChange={setFitrPerPerson} />
            </div>
          </div>
        </div>

        {/* Right Live Result Summary */}
        <div
          className="lg:col-span-5 rounded-3xl p-6 sm:p-7 space-y-5 lg:sticky lg:top-24"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1.5px solid var(--accent-gold)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
            {labels.summaryTitle}
          </h2>

          <div
            className="p-4 rounded-2xl space-y-2"
            style={{
              backgroundColor: result.reachesNisab ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
              border: `1px solid ${result.reachesNisab ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
            }}
          >
            <div className="flex items-center justify-between text-xs">
              <span style={{ color: 'var(--text-secondary)' }}>{labels.netWealth}</span>
              <span className="font-bold font-mono tabular-nums" style={{ color: 'var(--text-primary)' }}>
                {fmtMoney(result.netZakatableWealth)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span style={{ color: 'var(--text-secondary)' }}>{labels.nisabThreshold}</span>
              <span className="font-semibold font-mono tabular-nums" style={{ color: 'var(--text-muted)' }}>
                {fmtMoney(result.activeNisab)}
              </span>
            </div>
            <p
              className="text-xs font-bold pt-1"
              style={{ color: result.reachesNisab ? 'var(--accent-primary)' : 'var(--accent-gold)' }}
            >
              {result.reachesNisab ? labels.nisabReached : labels.nisabNotReached}
            </p>
          </div>

          <div className="space-y-2.5 text-sm">
            <div className="flex items-center justify-between">
              <span style={{ color: 'var(--text-secondary)' }}>{labels.wealthZakatLabel}</span>
              <span className="font-bold tabular-nums">{fmtMoney(result.wealthZakat)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span style={{ color: 'var(--text-secondary)' }}>{labels.cropZakatLabel}</span>
              <span className="font-bold tabular-nums">{fmtMoney(result.cropZakat)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span style={{ color: 'var(--text-secondary)' }}>{labels.fitrZakatLabel}</span>
              <span className="font-bold tabular-nums">{fmtMoney(result.fitrZakat)}</span>
            </div>
          </div>

          <div
            className="p-5 rounded-2xl text-center space-y-1.5"
            style={{ backgroundColor: 'var(--gold-soft)' }}
          >
            <div className="text-xs font-semibold" style={{ color: 'var(--accent-gold)' }}>
              {labels.grandTotalLabel}
            </div>
            <div className="text-3xl font-bold font-mono tabular-nums" style={{ color: 'var(--text-primary)' }}>
              {fmtMoney(result.grandTotalZakat)}
            </div>
          </div>

          <button
            type="button"
            disabled={result.grandTotalZakat <= 0}
            onClick={handlePushZakatToBasket}
            className="w-full min-h-[48px] px-4 py-3 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-40"
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--accent-contrast)',
            }}
          >
            {addedToBasket ? <Check className="w-4 h-4" /> : <ShoppingBasket className="w-4 h-4" />}
            <span>{addedToBasket ? labels.addedToBasket : labels.addToBasket}</span>
            {!addedToBasket && <Plus className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Eight Recipients Card */}
      <div
        className="rounded-3xl p-6 sm:p-7 space-y-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <h2 className="text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
          {labels.recipientsTitle}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {ZAKAT_EIGHT_RECIPIENTS[language].map((rec) => (
            <div
              key={rec.title}
              className="p-4 rounded-2xl space-y-1"
              style={{ backgroundColor: 'var(--bg-surface-alt)' }}
            >
              <div className="text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
                {rec.title}
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {rec.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

interface NumberInputFieldProps {
  label: string;
  value: number;
  onChange: (n: number) => void;
}

const NumberInputField: React.FC<NumberInputFieldProps> = ({ label, value, onChange }) => (
  <div>
    <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
      {label}
    </label>
    <input
      type="number"
      min={0}
      step="any"
      value={value || ''}
      placeholder="0"
      onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
      className="w-full min-h-[42px] px-3.5 rounded-xl text-sm font-mono tabular-nums outline-none"
      style={{
        backgroundColor: 'var(--bg-surface-alt)',
        color: 'var(--text-primary)',
        border: '1px solid var(--border-subtle)',
      }}
    />
  </div>
);
