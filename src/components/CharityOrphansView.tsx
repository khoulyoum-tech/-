import React, { useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  Check,
  Coins,
  Copy,
  HeartHandshake,
  Mail,
  Minus,
  Plus,
  Send,
  ShoppingBasket,
  Trash2,
} from 'lucide-react';
import {
  CharityBasketItem,
  CharityCause,
  CharityLogEntry,
  Language,
} from '../types';
import { CHARITY_CAUSES, CHARITY_HADITHS } from '../data/kidsAgendaCharity';
import { formatDigits } from '../data/adhkar';

const CHARITY_EMAIL = 'khoulyoum@gmail.com';

interface CharityOrphansViewProps {
  language: Language;
  todayKey: string;
  basket?: CharityBasketItem[];
  onAddToBasket?: (item: Omit<CharityBasketItem, 'id'>) => void;
  onUpdateBasketQty?: (id: string, delta: number) => void;
  onRemoveFromBasket?: (id: string) => void;
  onClearBasket?: () => void;
}

export const CharityOrphansView: React.FC<CharityOrphansViewProps> = ({
  language,
  todayKey,
  basket: externalBasket,
  onAddToBasket,
  onUpdateBasketQty,
  onRemoveFromBasket,
  onClearBasket,
}) => {
  const [savingsInput, setSavingsInput] = useState<string>('500000');
  const [selectedCause, setSelectedCause] = useState<CharityCause>(CHARITY_CAUSES[0]);
  const [amountInput, setAmountInput] = useState<string>(
    String(CHARITY_CAUSES[0].suggestedAmountDzd)
  );
  const [recipientNote, setRecipientNote] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  // Donor contact details for coordinating donations via khoulyoum@gmail.com
  const [donorName, setDonorName] = useState('');
  const [donorContact, setDonorContact] = useState('');
  const [donorCity, setDonorCity] = useState('تبسة، الجزائر');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  // Local fallback basket if external props aren't passed
  const [localBasket, setLocalBasket] = useState<CharityBasketItem[]>(() => {
    try {
      const raw = localStorage.getItem('maalem_charity_basket');
      return raw ? (JSON.parse(raw) as CharityBasketItem[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (externalBasket) return;
    try {
      localStorage.setItem('maalem_charity_basket', JSON.stringify(localBasket));
    } catch {
      // ignore
    }
  }, [localBasket, externalBasket]);

  const basket = externalBasket ?? localBasket;

  const addBasketItem = (item: Omit<CharityBasketItem, 'id'>) => {
    if (onAddToBasket) {
      onAddToBasket(item);
      return;
    }
    setLocalBasket((prev) => {
      const idx = prev.findIndex(
        (b) => b.causeId === item.causeId && b.amount === item.amount && b.currencyLabel === item.currencyLabel
      );
      if (idx >= 0) {
        return prev.map((b, i) =>
          i === idx ? { ...b, quantity: b.quantity + item.quantity } : b
        );
      }
      return [{ ...item, id: `basket_${Date.now()}_${Math.random().toString(36).slice(2, 6)}` }, ...prev];
    });
  };

  const updateBasketQty = (id: string, delta: number) => {
    if (onUpdateBasketQty) {
      onUpdateBasketQty(id, delta);
      return;
    }
    setLocalBasket((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeBasketItem = (id: string) => {
    if (onRemoveFromBasket) {
      onRemoveFromBasket(id);
      return;
    }
    setLocalBasket((prev) => prev.filter((item) => item.id !== id));
  };

  const clearBasket = () => {
    if (onClearBasket) {
      onClearBasket();
      return;
    }
    setLocalBasket([]);
  };

  const [charityLog, setCharityLog] = useState<CharityLogEntry[]>(() => {
    try {
      const raw = localStorage.getItem('maalem_charity_log');
      return raw ? (JSON.parse(raw) as CharityLogEntry[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('maalem_charity_log', JSON.stringify(charityLog));
    } catch {
      // ignore
    }
  }, [charityLog]);

  const parsedSavings = Math.max(0, Number(savingsInput) || 0);
  const zakatDueDzd = Math.round(parsedSavings * 0.025);

  const totalPledgedDzd = useMemo(
    () => charityLog.reduce((sum, item) => sum + item.amountDzd, 0),
    [charityLog]
  );

  const basketTotalsByCurrency = useMemo(() => {
    const totals: Record<string, number> = {};
    for (const item of basket) {
      const cur = item.currencyLabel || 'دج';
      totals[cur] = (totals[cur] || 0) + item.amount * item.quantity;
    }
    return totals;
  }, [basket]);

  const basketTotalCount = useMemo(
    () => basket.reduce((sum, item) => sum + item.quantity, 0),
    [basket]
  );

  const handleSelectCause = (cause: CharityCause) => {
    setSelectedCause(cause);
    setAmountInput(String(cause.suggestedAmountDzd));
  };

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Math.max(100, Number(amountInput) || selectedCause.suggestedAmountDzd);
    const entry: CharityLogEntry = {
      id: `ch_${Date.now()}`,
      causeId: selectedCause.id,
      causeTitle: selectedCause.title[language],
      amountDzd: amt,
      recipientNote: recipientNote.trim(),
      dateKey: todayKey,
    };
    setCharityLog((prev) => [entry, ...prev]);
    setRecipientNote('');
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleDeleteEntry = (id: string) => {
    setCharityLog((prev) => prev.filter((item) => item.id !== id));
  };

  const emailSubject = useMemo(() => {
    if (language === 'fr') return 'Coordination de Don & Parrainage — Orphelins & Nécessiteux';
    if (language === 'en') return 'Orphans & Needy Donation Basket Coordination';
    return 'طلب مساهمة في كفالة الأيتام والمساكين';
  }, [language]);

  const emailBody = useMemo(() => {
    const itemsLines =
      basket.length > 0
        ? basket.map(
            (item, idx) =>
              `${idx + 1}. ${item.title[language]} × ${item.quantity} = ${(item.amount * item.quantity).toLocaleString('en-US')} ${item.currencyLabel}`
          )
        : [
            `• ${selectedCause.title[language]}: ${(Number(amountInput) || selectedCause.suggestedAmountDzd).toLocaleString('en-US')} دج`,
          ];

    const totalsSummary =
      Object.keys(basketTotalsByCurrency).length > 0
        ? Object.entries(basketTotalsByCurrency)
            .map(([cur, val]) => `${val.toLocaleString('en-US')} ${cur}`)
            .join(' + ')
        : `${(Number(amountInput) || selectedCause.suggestedAmountDzd).toLocaleString('en-US')} دج`;

    return [
      language === 'ar'
        ? 'السلام عليكم ورحمة الله وبركاته،'
        : language === 'fr'
          ? 'As-Salamou Alaykoum wa Rahmatoullahi wa Barakatouh,'
          : 'As-Salamu Alaykum wa Rahmatullahi wa Barakatuh,',
      '',
      language === 'ar'
        ? 'أرغب في المساهمة في كفالة الأيتام ورعاية الأسر المعوزة:'
        : language === 'fr'
          ? 'Je souhaite contribuer au parrainage des orphelins et au soutien des familles démunies :'
          : 'I would like to contribute to orphan sponsorship and needy family relief:',
      ...itemsLines,
      '',
      `${language === 'ar' ? 'الإجمالي' : language === 'fr' ? 'Total' : 'Total'}: ${totalsSummary}`,
      `${language === 'ar' ? 'الاسم' : language === 'fr' ? 'Nom' : 'Name'}: ${donorName.trim() || '-'}`,
      `${language === 'ar' ? 'وسيلة التواصل' : language === 'fr' ? 'Contact' : 'Contact'}: ${donorContact.trim() || '-'}`,
      `${language === 'ar' ? 'المدينة' : language === 'fr' ? 'Ville' : 'City'}: ${donorCity.trim() || '-'}`,
      recipientNote.trim() ? `${language === 'ar' ? 'ملاحظة' : 'Note'}: ${recipientNote.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }, [basket, basketTotalsByCurrency, selectedCause, amountInput, donorName, donorContact, donorCity, recipientNote, language]);

  const mailtoHref = `mailto:${CHARITY_EMAIL}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
  const gmailComposeHref = `https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(CHARITY_EMAIL)}&su=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CHARITY_EMAIL);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleCopyFullMessage = async () => {
    try {
      await navigator.clipboard.writeText(`To: ${CHARITY_EMAIL}\nSubject: ${emailSubject}\n\n${emailBody}`);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleCommitBasketToLog = () => {
    if (basket.length === 0) return;
    const newEntries: CharityLogEntry[] = basket.map((item) => ({
      id: `ch_b_${Date.now()}_${item.id}`,
      causeId: item.causeId,
      causeTitle: `${item.title[language]} (×${item.quantity})`,
      amountDzd: item.amount * item.quantity,
      recipientNote: `${donorCity || 'تبسة'} · ${CHARITY_EMAIL}`,
      dateKey: todayKey,
    }));
    setCharityLog((prev) => [...newEntries, ...prev]);
    clearBasket();
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  const tLocal = {
    ar: {
      heading: 'كفالة اليتامى والمساكين والتبرعات المباشرة',
      subheading: 'ركن مخصص لرعاية أيتام المسلمين والأرامل والأسر المعوزة وتنسيق التبرعات العينية والمالية عبر البريد الرسمي.',
      basketTitle: 'سلة كفالة الأيتام والصدقات',
      basketEmpty: 'سلة التبرعات فارغة حالياً — أضف كفالة يتيم أو قفة غذاء أو مبلغ زكاة من الأسفل.',
      clearBasket: 'إفراغ السلة',
      addToBasketBtn: 'أضف لسلة التبرع',
      emailHeading: 'جمع وتنسيق تبرعات الأيتام عبر البريد المباشر',
      emailDesc: `لتوجيه تبرعك أو كفالتك للأيتام والمعوزين، تواصل مباشرة عبر البريد الرسمي:`,
      donorName: 'الاسم الكامل (اختياري)',
      donorContact: 'رقم الهاتف أو البريد للتواصل',
      donorCity: 'المدينة / الولاية',
      sendMailApp: 'إرسال عبر تطبيق البريد (Mail)',
      sendGmail: 'إرسال عبر Gmail مباشرة',
      copySummary: 'نسخ تفاصيل السلة',
      commitBasketLog: 'توثيق السلة في سجل الصدقات',
      copyEmailBtn: 'نسخ البريد',
      copied: 'تم النسخ',
      zakatTitle: 'حاسبة سريعة لزكاة المال (2.5٪)',
      zakatHint: 'أدخل إجمالي المدخرات التي حال عليها الحول',
      zakatDueLabel: 'مقدار الزكاة الواجبة',
      dzd: 'دج',
      causesTitle: 'أوجه البر العاجلة للأيتام والمعوزين',
      selectCauseBtn: 'اختيار للتبرع',
      selectedCauseBtn: 'مختار',
      pledgeTitle: 'تسجيل صدقة أو كفالة في سجل الخير',
      amountLabel: 'المبلغ المخصص (دج)',
      noteLabel: 'ملاحظة (الجمعية المحلية / المسجد / صدقة عن الوالدين)',
      notePlaceholder: 'مثال: قفة يتيم في تبسة / صدقة جارية عن الوالدين...',
      saveBtn: 'تسجيل في سجل الصدقات',
      savedMsg: 'تقبل الله منكم وبارك في مالكم!',
      historyTitle: 'سجل صدقاتك وإحسانك',
      totalLogged: 'إجمالي ما تم توثيقه: {n} دج',
      emptyLog: 'سجّل أول صدقة أو كفالة يتيم لتتابع إحسانك الشهري.',
    },
    fr: {
      heading: 'Parrainage des Orphelins & Dons aux Nécessiteux',
      subheading: 'Préparez votre don pour les orphelins, veuves et familles démunies et coordonnez l’envoi par e-mail officiel.',
      basketTitle: 'Panier de Dons — Orphelins & Nécessiteux',
      basketEmpty: 'Votre panier est vide — ajoutez un parrainage, un colis alimentaire ou une Zakat ci-dessous.',
      clearBasket: 'Vider le panier',
      addToBasketBtn: 'Ajouter au panier',
      emailHeading: 'Collecte et coordination des dons par e-mail direct',
      emailDesc: `Pour coordonner vos dons aux orphelins et familles démunies, écrivez directement à :`,
      donorName: 'Nom complet (optionnel)',
      donorContact: 'Téléphone ou e-mail',
      donorCity: 'Ville / Région',
      sendMailApp: 'Envoyer par messagerie (Mail)',
      sendGmail: 'Ouvrir dans Gmail',
      copySummary: 'Copier le récapitulatif',
      commitBasketLog: 'Enregistrer dans le journal',
      copyEmailBtn: 'Copier e-mail',
      copied: 'Copié',
      zakatTitle: 'Calcul rapide Zakat al-Mal (2,5 %)',
      zakatHint: 'Entrez votre épargne annuelle',
      zakatDueLabel: 'Zakat due',
      dzd: 'DZD',
      causesTitle: 'Causes prioritaires pour les orphelins et démunis',
      selectCauseBtn: 'Choisir',
      selectedCauseBtn: 'Sélectionnée',
      pledgeTitle: 'Enregistrer un don effectué',
      amountLabel: 'Montant alloué (DZD)',
      noteLabel: 'Note ou destination',
      notePlaceholder: 'Ex : Parrainage orphelin · Sadaqa Jariya...',
      saveBtn: 'Enregistrer le don',
      savedMsg: 'Qu’Allah accepte votre aumône !',
      historyTitle: 'Journal de vos aumônes',
      totalLogged: 'Total enregistré : {n} DZD',
      emptyLog: 'Enregistrez votre premier don ci-dessus.',
    },
    en: {
      heading: 'Orphans Sponsorship & Needy Relief',
      subheading: 'Build your donation basket for orphans, widows, and needy families and coordinate directly via our official email.',
      basketTitle: 'Orphans & Needy Donation Basket',
      basketEmpty: 'Your donation basket is empty — add an orphan sponsorship, food box, or Zakat below.',
      clearBasket: 'Clear Basket',
      addToBasketBtn: 'Add to Basket',
      emailHeading: 'Direct Email Donation Collection',
      emailDesc: `Coordinate your orphan or needy donation directly by emailing:`,
      donorName: 'Full Name (optional)',
      donorContact: 'Phone or Email',
      donorCity: 'City / Region',
      sendMailApp: 'Send via Mail App',
      sendGmail: 'Compose in Gmail',
      copySummary: 'Copy Basket Summary',
      commitBasketLog: 'Log Basket as Completed',
      copyEmailBtn: 'Copy Email',
      copied: 'Copied',
      zakatTitle: 'Quick Zakat al-Mal (2.5%)',
      zakatHint: 'Enter eligible savings held for 1 lunar year',
      zakatDueLabel: 'Zakat Due',
      dzd: 'DZD',
      causesTitle: 'Urgent Avenues for Orphans & Needy Families',
      selectCauseBtn: 'Select Cause',
      selectedCauseBtn: 'Selected',
      pledgeTitle: 'Log a Completed Sadaqah',
      amountLabel: 'Amount (DZD)',
      noteLabel: 'Note (Mosque box / local family / parents Sadaqah)',
      notePlaceholder: 'e.g., Orphan care in Tebessa / Sadaqah Jariyah...',
      saveBtn: 'Save to Charity Log',
      savedMsg: 'May Allah accept your charity!',
      historyTitle: 'Your Sadaqah Log',
      totalLogged: 'Total logged: {n} DZD',
      emptyLog: 'Log your first charity gift above.',
    },
  }[language];

  return (
    <section className="space-y-6">
      {/* Header & Authentic Hadiths */}
      <div
        className="rounded-3xl p-6 sm:p-8 space-y-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex items-start gap-3">
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
          >
            <HeartHandshake className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
              {tLocal.heading}
            </h2>
            <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
              {tLocal.subheading}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {CHARITY_HADITHS.map((h, i) => (
            <div
              key={i}
              className="p-4 rounded-2xl flex flex-col justify-between gap-2"
              style={{ backgroundColor: 'var(--bg-surface-alt)' }}
            >
              <p className="font-arabic-serif text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                {h.text[language]}
              </p>
              <span className="text-[11px] font-semibold" style={{ color: 'var(--accent-gold)' }}>
                {h.source[language]}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Charity Basket + Direct Email Donation Collection Card (khoulyoum@gmail.com) */}
      <div
        className="rounded-3xl p-6 sm:p-7 space-y-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1.5px solid var(--accent-gold)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: سلة الخير (Interactive Charity Basket) */}
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
                >
                  <ShoppingBasket className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                    {tLocal.basketTitle} ({formatDigits(basketTotalCount)})
                  </h3>
                </div>
              </div>

              {basket.length > 0 && (
                <button
                  type="button"
                  onClick={clearBasket}
                  className="text-xs font-semibold px-3 py-1.5 rounded-xl"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-muted)' }}
                >
                  {tLocal.clearBasket}
                </button>
              )}
            </div>

            {basket.length === 0 ? (
              <div
                className="p-5 rounded-2xl text-xs sm:text-sm text-center"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-muted)' }}
              >
                {tLocal.basketEmpty}
              </div>
            ) : (
              <div className="space-y-2.5 max-h-72 overflow-y-auto">
                {basket.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl flex items-center justify-between gap-3"
                    style={{ backgroundColor: 'var(--bg-surface-alt)' }}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                        {item.title[language]}
                      </div>
                      <div className="text-xs font-mono tabular-nums mt-0.5" style={{ color: 'var(--accent-gold)' }}>
                        {formatDigits((item.amount * item.quantity).toLocaleString('en-US'))} {item.currencyLabel}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateBasketQty(item.id, -1)}
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-7 text-center text-xs font-bold font-mono tabular-nums">
                        {formatDigits(item.quantity)}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateBasketQty(item.id, 1)}
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeBasketItem(item.id)}
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ color: 'var(--text-muted)' }}
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {Object.keys(basketTotalsByCurrency).length > 0 && (
              <div
                className="p-3.5 rounded-2xl flex flex-wrap items-center justify-between gap-2"
                style={{ backgroundColor: 'var(--gold-soft)' }}
              >
                <span className="text-xs font-bold" style={{ color: 'var(--accent-gold)' }}>
                  {language === 'ar' ? 'إجمالي سلة الخير:' : language === 'fr' ? 'Total du Panier :' : 'Basket Total:'}
                </span>
                <div className="flex flex-wrap gap-2 text-sm font-bold font-mono tabular-nums" style={{ color: 'var(--text-primary)' }}>
                  {Object.entries(basketTotalsByCurrency).map(([cur, val]) => (
                    <span key={cur}>
                      {formatDigits(val.toLocaleString('en-US'))} {cur}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Direct Email Coordination to khoulyoum@gmail.com */}
          <div
            className="lg:col-span-6 p-5 rounded-2xl space-y-4"
            style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--accent-primary)' }}>
                <Mail className="w-4 h-4" />
                <span>{tLocal.emailHeading}</span>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {tLocal.emailDesc}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <a
                  href={`mailto:${CHARITY_EMAIL}`}
                  dir="ltr"
                  className="text-sm font-mono font-bold underline"
                  style={{ color: 'var(--accent-gold)' }}
                >
                  {CHARITY_EMAIL}
                </a>
                <button
                  type="button"
                  onClick={() => void handleCopyEmail()}
                  className="min-h-[34px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5"
                  style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                >
                  {copiedEmail ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedEmail ? tLocal.copied : tLocal.copyEmailBtn}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                placeholder={tLocal.donorName}
                className="min-h-[40px] px-3 rounded-xl text-xs sm:text-sm outline-none"
                style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
              />
              <input
                type="text"
                value={donorContact}
                onChange={(e) => setDonorContact(e.target.value)}
                placeholder={tLocal.donorContact}
                className="min-h-[40px] px-3 rounded-xl text-xs sm:text-sm outline-none"
                style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
              />
            </div>

            <input
              type="text"
              value={donorCity}
              onChange={(e) => setDonorCity(e.target.value)}
              placeholder={tLocal.donorCity}
              className="w-full min-h-[40px] px-3 rounded-xl text-xs sm:text-sm outline-none"
              style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <a
                href={mailtoHref}
                className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 text-center transition-colors"
                style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
              >
                <Send className="w-3.5 h-3.5" />
                <span>{tLocal.sendMailApp}</span>
              </a>

              <a
                href={gmailComposeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 text-center transition-colors"
                style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)', border: '1px solid var(--accent-gold)' }}
              >
                <Mail className="w-3.5 h-3.5" />
                <span>{tLocal.sendGmail}</span>
              </a>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void handleCopyFullMessage()}
                className="flex-1 min-h-[38px] px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
                style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
              >
                {copiedSummary ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedSummary ? tLocal.copied : tLocal.copySummary}</span>
              </button>
              {basket.length > 0 && (
                <button
                  type="button"
                  onClick={handleCommitBasketToLog}
                  className="flex-1 min-h-[38px] px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{tLocal.commitBasketLog}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Zakat Quick Card + Causes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5 space-y-5">
          <div
            className="rounded-3xl p-6 space-y-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="flex items-center gap-2 text-base font-bold" style={{ color: 'var(--text-primary)' }}>
              <Calculator className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
              <span>{tLocal.zakatTitle}</span>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              {tLocal.zakatHint}
            </p>
            <input
              type="number"
              min={0}
              value={savingsInput}
              onChange={(e) => setSavingsInput(e.target.value)}
              dir="ltr"
              className="w-full min-h-[44px] px-4 py-2 rounded-xl text-base font-mono font-bold tabular-nums outline-none"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            />
            <div
              className="p-4 rounded-2xl flex items-center justify-between"
              style={{ backgroundColor: 'var(--accent-soft)' }}
            >
              <span className="text-xs sm:text-sm font-semibold" style={{ color: 'var(--accent-primary)' }}>
                {tLocal.zakatDueLabel}
              </span>
              <span
                dir="ltr"
                className="text-xl font-bold tabular-nums"
                style={{ color: 'var(--accent-primary)' }}
              >
                {formatDigits(zakatDueDzd.toLocaleString('en-US'))} {tLocal.dzd}
              </span>
            </div>
            {zakatDueDzd > 0 && (
              <button
                type="button"
                onClick={() =>
                  addBasketItem({
                    causeId: 'quick-zakat',
                    title: { ar: 'زكاة المال للأيتام والمعوزين', fr: 'Zakat al-Mal (Orphelins)', en: 'Zakat al-Mal for Orphans' },
                    amount: zakatDueDzd,
                    currencyLabel: tLocal.dzd,
                    quantity: 1,
                    category: 'zakat',
                  })
                }
                className="w-full min-h-[40px] px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
              >
                <ShoppingBasket className="w-4 h-4" />
                <span>{tLocal.addToBasketBtn}</span>
              </button>
            )}
          </div>

          <form
            onSubmit={handleAddEntry}
            className="rounded-3xl p-6 space-y-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="flex items-center gap-2 text-base font-bold" style={{ color: 'var(--text-primary)' }}>
              <Coins className="w-5 h-5" style={{ color: 'var(--accent-gold)' }} />
              <span>{tLocal.pledgeTitle}</span>
            </div>

            <div className="text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
              {selectedCause.title[language]}
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                {tLocal.amountLabel}
              </span>
              <input
                type="number"
                min={100}
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                dir="ltr"
                className="w-full min-h-[42px] px-3.5 py-2 rounded-xl text-sm font-mono font-bold tabular-nums outline-none"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                {tLocal.noteLabel}
              </span>
              <input
                type="text"
                value={recipientNote}
                onChange={(e) => setRecipientNote(e.target.value)}
                placeholder={tLocal.notePlaceholder}
                className="w-full min-h-[42px] px-3.5 py-2 rounded-xl text-sm outline-none"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="submit"
                className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-contrast)',
                }}
              >
                {savedNotice ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>{savedNotice ? tLocal.savedMsg : tLocal.saveBtn}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  addBasketItem({
                    causeId: selectedCause.id,
                    title: selectedCause.title,
                    amount: Math.max(100, Number(amountInput) || selectedCause.suggestedAmountDzd),
                    currencyLabel: tLocal.dzd,
                    quantity: 1,
                    category: 'charity',
                  })
                }
                className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
                style={{
                  backgroundColor: 'var(--gold-soft)',
                  color: 'var(--accent-gold)',
                }}
              >
                <ShoppingBasket className="w-4 h-4" />
                <span>{tLocal.addToBasketBtn}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Causes Grid + History */}
        <div className="lg:col-span-7 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
            {CHARITY_CAUSES.map((cause) => {
              const active = selectedCause.id === cause.id;
              return (
                <article
                  key={cause.id}
                  className="rounded-3xl p-5 flex flex-col justify-between gap-3"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: `1.5px solid ${active ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
                    boxShadow: 'var(--shadow-card)',
                  }}
                >
                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold" style={{ color: 'var(--accent-gold)' }}>
                      {cause.category[language]} · {formatDigits(cause.suggestedAmountDzd.toLocaleString('en-US'))} {tLocal.dzd}
                    </div>
                    <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                      {cause.title[language]}
                    </h3>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {cause.description[language]}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSelectCause(cause)}
                      className="flex-1 min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors"
                      style={{
                        backgroundColor: active ? 'var(--gold-soft)' : 'var(--bg-surface-alt)',
                        color: active ? 'var(--accent-gold)' : 'var(--text-primary)',
                      }}
                    >
                      {active ? tLocal.selectedCauseBtn : tLocal.selectCauseBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        addBasketItem({
                          causeId: cause.id,
                          title: cause.title,
                          amount: cause.suggestedAmountDzd,
                          currencyLabel: tLocal.dzd,
                          quantity: 1,
                          category: cause.id.includes('orphan') ? 'orphan' : 'charity',
                        })
                      }
                      className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1"
                      style={{
                        backgroundColor: 'var(--accent-primary)',
                        color: 'var(--accent-contrast)',
                      }}
                    >
                      <ShoppingBasket className="w-3.5 h-3.5" />
                      <span>{tLocal.addToBasketBtn}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Personal Charity Log */}
          <div
            className="rounded-3xl p-6 space-y-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                {tLocal.historyTitle}
              </h3>
              <span className="text-xs font-bold tabular-nums" style={{ color: 'var(--accent-primary)' }}>
                {tLocal.totalLogged.replace('{n}', formatDigits(totalPledgedDzd.toLocaleString('en-US')))}
              </span>
            </div>

            {charityLog.length === 0 ? (
              <p className="text-xs py-3" style={{ color: 'var(--text-muted)' }}>
                {tLocal.emptyLog}
              </p>
            ) : (
              <div className="space-y-2.5 max-h-72 overflow-y-auto">
                {charityLog.map((entry) => (
                  <div
                    key={entry.id}
                    className="p-3.5 rounded-2xl flex items-center justify-between gap-3"
                    style={{ backgroundColor: 'var(--bg-surface-alt)' }}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                        {entry.causeTitle}
                      </div>
                      <div className="text-xs flex flex-wrap items-center gap-2 mt-0.5" style={{ color: 'var(--text-muted)' }}>
                        <span className="tabular-nums">{formatDigits(entry.dateKey)}</span>
                        {entry.recipientNote && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="truncate">{entry.recipientNote}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        dir="ltr"
                        className="text-sm font-bold tabular-nums"
                        style={{ color: 'var(--accent-gold)' }}
                      >
                        {formatDigits(entry.amountDzd.toLocaleString('en-US'))} {tLocal.dzd}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteEntry(entry.id)}
                        className="min-h-[34px] min-w-[34px] rounded-lg flex items-center justify-center"
                        style={{ color: 'var(--text-muted)' }}
                        aria-label="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
