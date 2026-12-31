import React, { useMemo, useState } from 'react';
import { Bell, Megaphone, Pause, Play, Radio, SlidersHorizontal, X } from 'lucide-react';
import { Language, TickerSettings } from '../types';
import { BroadcastRecord } from '../firebase';
import { SUPPLICATIONS_DATA } from '../data/duas';
import { getArabicFontCss } from '../data/arabicFonts';

interface ScrollingTickerBannerProps {
  language: Language;
  broadcasts: BroadcastRecord[];
  fridayResponseHourEnabled: boolean;
  morningEnabled: boolean;
  eveningEnabled: boolean;
  sleepReminderEnabled: boolean;
  isRaining?: boolean;
  maghribTime?: string;
  tickerSettings?: TickerSettings;
  onUpdateTickerSettings?: (patch: Partial<TickerSettings>) => void;
  onOpenDeveloperSpace?: () => void;
}

const MATHURAT_GEMS: Record<Language, string[]> = {
  ar: [
    'قال الحسن البصري رحمه الله: تفقَّدوا الحلاوة في ثلاثة أشياء: في الصلاة، وفي الذكر، وفي قراءة القرآن.',
    'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ.',
    'قال ابن القيم رحمه الله: الذكرُ نورٌ للقلب في الدنيا، ونورٌ في القبر، ونورٌ على الصراط.',
    'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ — كنزٌ من كنوز الجنة وفرجٌ عند الكربات.',
    'قال عمر بن الخطاب رضي الله عنه: خُذوا بحظكم من العزلة وذكر الله في الخلوات.',
    'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ، وَشُكْرِكَ، وَحُسْنِ عِبَادَتِكَ.',
  ],
  fr: [
    'Al-Hasan Al-Basri : Cherchez la douceur de la foi dans la prière, le dhikr et la lecture du Coran.',
    'Soubhana Allahi wa bihamdih, autant que Ses créatures, Sa satisfaction et l’encre de Ses paroles.',
    'Ibn Al-Qayyim : Le dhikr est une lumière pour le cœur ici-bas, dans la tombe et sur le Sirat.',
    'La hawla wa la qouwata illa billah — un trésor précieux parmi les trésors du Paradis.',
  ],
  en: [
    'Al-Hasan Al-Basri: Seek sweetness of faith in three places: in prayer, in dhikr, and in reciting the Quran.',
    'SubhanAllahi wa bihamdihi, by the number of His creation, His pleasure, the weight of His Throne, and the ink of His words.',
    'Ibn Al-Qayyim: Remembrance of Allah is light for the heart in this life, light in the grave, and light on the Bridge.',
    'La hawla wa la quwwata illa billah — a cherished treasure from the treasures of Paradise.',
  ],
};

export const ScrollingTickerBanner: React.FC<ScrollingTickerBannerProps> = ({
  language,
  broadcasts,
  fridayResponseHourEnabled,
  morningEnabled,
  eveningEnabled,
  sleepReminderEnabled,
  isRaining,
  maghribTime,
  tickerSettings,
  onUpdateTickerSettings,
  onOpenDeveloperSpace,
}) => {
  const [paused, setPaused] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const effectiveSettings: TickerSettings = tickerSettings ?? {
    enabled: true,
    showBroadcasts: true,
    showReminders: true,
    showDuas: true,
    showMathurat: true,
    showBreakingNews: true,
    showWorldNews: true,
    showNationalNews: true,
    showLocalNews: true,
    showSportsNews: true,
    showEconomicNews: true,
    fontFamily: 'aref_ruqaa',
    speed: 'normal',
    durationSeconds: 55,
    fontSizePx: 14,
  };

  const tickerItems = useMemo(() => {
    const items: { id: string; text: string; kind: 'live' | 'friday' | 'reminder' | 'dua' }[] = [];
    const now = new Date();
    const day = now.getDay(); // 4=Thu, 5=Fri
    const hour = now.getHours();

    // User / Settings Custom Ticker Phrases & Ads
    if (Array.isArray(effectiveSettings.customItems) && effectiveSettings.customItems.length > 0) {
      effectiveSettings.customItems.forEach((phrase, idx) => {
        const clean = phrase.trim();
        if (clean) {
          items.push({
            id: `custom-${idx}`,
            text: clean,
            kind: 'reminder',
          });
        }
      });
    }

    // Active broadcasts from Firestore (developer & moderators)
    if (effectiveSettings.showBroadcasts) {
      for (const b of broadcasts) {
        if (!b.isActive) continue;
        items.push({
          id: `bc-${b.id}`,
          text: b.title ? `${b.title}: ${b.message}` : b.message,
          kind: b.kind === 'live_meeting' ? 'live' : b.kind === 'friday_hour' ? 'friday' : 'reminder',
        });
      }
    }

    // Thursday Night (>=18:00) through Friday Maghrib announcement & Reminders
    if (effectiveSettings.showReminders) {
      const isThursdayNight = day === 4 && hour >= 18;
      const isFriday = day === 5;
      if (fridayResponseHourEnabled && (isThursdayNight || isFriday)) {
        items.push({
          id: 'friday-hour-ticker',
          kind: 'friday',
          text:
            language === 'ar'
              ? `ليلة ويوم الجمعة المباركة: أكثروا من الصلاة على النبي ﷺ وقراءة سورة الكهف، ولا تغفلوا عن ساعة الإجابة قبل المغرب (${maghribTime || 'وقت الغروب'})`
              : language === 'fr'
                ? `Nuit et Jour du Vendredi : multipliez les prières sur le Prophète ﷺ, lisez Al-Kahf et invoquez avant Maghrib (${maghribTime || 'coucher'}).`
                : `Blessed Friday Night & Day: send abundant salutations upon the Prophet ﷺ, read Surah Al-Kahf, and seek the Hour of Response before Maghrib (${maghribTime || 'sunset'}).`,
        });
      }

      if (isRaining) {
        items.push({
          id: 'rain-ticker',
          kind: 'reminder',
          text:
            language === 'ar'
              ? 'ساعة نزول الغيث مباركة — ردد: «اللَّهُمَّ صَيِّبًا نَافِعًا» وأكثر من الدعاء عند المطر.'
              : language === 'fr'
                ? 'Moment béni de pluie : dites « Allahoumma sayyiban nafi‘an » et multipliez les invocations.'
                : 'Blessed moment of rain — recite “Allahumma sayyiban nafi‘an” and make heartfelt dua.',
        });
      }

      if (morningEnabled && hour >= 4 && hour < 11) {
        items.push({
          id: 'morning-ticker',
          kind: 'reminder',
          text:
            language === 'ar'
              ? 'أصبحنا وأصبح الملك لله — لا تنس قراءة أذكار الصباح الكاملة وآية الكرسي والمعوذات.'
              : language === 'fr'
                ? 'Temps du matin : pensez aux invocations complètes du matin et à Ayat Al-Kursi.'
                : 'Morning hours — keep your complete Morning Adhkar and Ayat Al-Kursi.',
        });
      }

      if (eveningEnabled && hour >= 15 && hour < 20) {
        items.push({
          id: 'evening-ticker',
          kind: 'reminder',
          text:
            language === 'ar'
              ? 'أمسينا وأمسى الملك لله — حافظ على أذكار المساء حصناً للقلب والنفس.'
              : language === 'fr'
                ? 'Temps du soir : préservez vos invocations du soir.'
                : 'Evening hours — recite your complete Evening Adhkar for serenity and protection.',
        });
      }

      if (sleepReminderEnabled && (hour >= 21 || hour < 3)) {
        items.push({
          id: 'sleep-ticker',
          kind: 'reminder',
          text:
            language === 'ar'
              ? 'تذكير أذكار النوم: آية الكرسي وخواتيم سورة البقرة والمعوذات الثلاث قبل المنام.'
              : language === 'fr'
                ? 'Rappel du coucher : récitez Ayat Al-Kursi, les 2 derniers versets d’Al-Baqara et les 3 Quls.'
                : 'Bedtime reminder: recite Ayat Al-Kursi, the end of Al-Baqarah, and the 3 Quls before sleep.',
        });
      }
    }

    // Selected Duas stream
    if (effectiveSettings.showDuas) {
      SUPPLICATIONS_DATA.slice(0, 6).forEach((dua) => {
        items.push({
          id: `dua-${dua.id}`,
          kind: 'dua',
          text:
            language === 'ar'
              ? `دعاء: «${dua.text}»`
              : `${dua.title[language]}: “${dua.translation[language]}”`,
        });
      });
    }

    // Classical Ma'thurat & Scholars' Gems
    if (effectiveSettings.showMathurat) {
      MATHURAT_GEMS[language].forEach((gem, idx) => {
        items.push({
          id: `mathur-${idx}`,
          kind: 'reminder',
          text: gem,
        });
      });
    }

    if (items.length === 0) {
      items.push({
        id: 'default-dhikr',
        kind: 'reminder',
        text:
          language === 'ar'
            ? 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ — اجعل لسانك رطباً بذكر الله طوال يومك ومسيرك.'
            : language === 'fr'
              ? 'C’est par l’évocation d’Allah que les cœurs s’apaisent — gardez le dhikr vivant toute la journée.'
              : 'Verily in the remembrance of Allah do hearts find rest — keep dhikr on your tongue today.',
      });
    }

    return items;
  }, [
    broadcasts,
    fridayResponseHourEnabled,
    morningEnabled,
    eveningEnabled,
    sleepReminderEnabled,
    isRaining,
    maghribTime,
    language,
    effectiveSettings.showBroadcasts,
    effectiveSettings.showReminders,
    effectiveSettings.showDuas,
    effectiveSettings.showMathurat,
    effectiveSettings.customItems,
  ]);

  if (!effectiveSettings.enabled) {
    if (!onUpdateTickerSettings) return null;
    return (
      <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs">
        <span style={{ color: 'var(--text-secondary)' }}>
          {language === 'ar' ? 'شريط الأدعية والمأثورات متوقف حالياً' : 'Duas & Reminders Ticker hidden'}
        </span>
        <button
          type="button"
          onClick={() => onUpdateTickerSettings({ enabled: true })}
          className="px-2.5 py-1 rounded-xl font-bold bg-[var(--accent-primary)] text-[var(--accent-contrast)] cursor-pointer"
        >
          {language === 'ar' ? 'إظهار الشريط' : 'Show Ticker'}
        </button>
      </div>
    );
  }

  const isRtl = language === 'ar';
  const hasLive = tickerItems.some((i) => i.kind === 'live');
  const hasFriday = tickerItems.some((i) => i.kind === 'friday');
  const durationMap: Record<TickerSettings['speed'], string> = {
    slow: '95s',
    normal: '55s',
    fast: '32s',
  };
  const customDuration =
    typeof effectiveSettings.durationSeconds === 'number' &&
    Number.isFinite(effectiveSettings.durationSeconds)
      ? `${Math.min(180, Math.max(20, effectiveSettings.durationSeconds))}s`
      : durationMap[effectiveSettings.speed];
  const tickerFontCss = getArabicFontCss(effectiveSettings.fontFamily);
  const tickerFontSize = Math.max(11, Math.min(22, effectiveSettings.fontSizePx ?? 14));

  return (
    <div className="w-full" dir={isRtl ? 'rtl' : 'ltr'}>
    <div
      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 shadow-sm flex items-center gap-2 overflow-hidden"
      style={{
        minHeight: effectiveSettings.heightPx ? `${effectiveSettings.heightPx}px` : undefined,
      }}
    >
      <button
        type="button"
        onClick={onOpenDeveloperSpace}
        className="shrink-0 min-h-[34px] px-2.5 py-1 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-primary)] text-[11px] font-bold inline-flex items-center gap-1.5 hover:bg-[var(--accent-primary)] hover:text-[var(--accent-contrast)] transition relative overflow-hidden"
      >
        <span className="relative flex items-center justify-center">
          <span className="absolute inset-0 rounded-full bg-rose-500/30 animate-ping" />
          {hasLive ? (
            <Radio className="w-3.5 h-3.5 relative animate-pulse text-emerald-500" />
          ) : hasFriday ? (
            <Megaphone className="w-3.5 h-3.5 relative animate-pulse text-[var(--accent-gold)]" />
          ) : (
            <Bell className="w-3.5 h-3.5 relative animate-pulse" />
          )}
        </span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap">
          {hasLive
            ? language === 'ar'
              ? 'مباشر'
              : 'Live'
            : language === 'ar'
              ? 'أدعية ومأثورات'
              : language === 'fr'
                ? 'Duas & Rappels'
                : 'Duas & Adhkar'}
        </span>
      </button>

      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        title={paused ? (language === 'ar' ? 'استئناف الشريط' : 'Resume') : (language === 'ar' ? 'إيقاف الشريط للقراءة' : 'Pause to read')}
        aria-label={paused ? (language === 'ar' ? 'استئناف الشريط' : 'Resume') : (language === 'ar' ? 'إيقاف الشريط للقراءة' : 'Pause')}
        className="shrink-0 min-h-[34px] min-w-[34px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-[var(--accent-primary)] flex items-center justify-center hover:bg-[var(--accent-soft)] transition"
      >
        {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
      </button>

      <div
        dir="ltr"
        className="w-0 flex-1 min-w-0 overflow-hidden whitespace-nowrap relative"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div
          className={`inline-flex w-max items-center gap-10 font-medium text-[var(--text-primary)] ${
            isRtl ? 'animate-ticker-rtl' : 'animate-ticker-ltr'
          }`}
          style={{
            fontFamily: tickerFontCss,
            fontSize: `${tickerFontSize}px`,
            ['--ticker-duration' as string]: customDuration,
            animationDuration: customDuration,
            animationPlayState: paused || effectiveSettings.allBarsPaused ? 'paused' : 'running',
          }}
        >
          {[...tickerItems, ...tickerItems].map((item, idx) => (
            <span
              key={`${item.id}-${idx}`}
              dir={isRtl ? 'rtl' : 'ltr'}
              className="inline-flex items-center gap-2.5 shrink-0"
            >
              <span className="opacity-50 font-bold">•</span>
              <span>{item.text}</span>
            </span>
          ))}
        </div>
      </div>

      {onUpdateTickerSettings && (
        <button
          type="button"
          onClick={() => setSettingsOpen((v) => !v)}
          title={language === 'ar' ? 'إعدادات شريط الأدعية' : 'Duas Ticker Settings'}
          aria-label={language === 'ar' ? 'إعدادات شريط الأدعية' : 'Duas Ticker Settings'}
          className="shrink-0 min-h-[34px] min-w-[34px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-[var(--text-primary)] flex items-center justify-center hover:bg-[var(--accent-soft)] transition cursor-pointer"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
        </button>
      )}
    </div>

    {settingsOpen && onUpdateTickerSettings && (
      <div
        className="mt-2 rounded-2xl border p-3 shadow-lg space-y-2.5 text-xs animate-page-pop"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--accent-primary)',
          color: 'var(--text-primary)',
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-bold" style={{ color: 'var(--accent-primary)' }}>
            {language === 'ar'
              ? 'إعدادات شريط الأدعية والمأثورات'
              : language === 'fr'
                ? 'Paramètres du fil Duas & Rappels'
                : 'Duas & Reminders Ticker Settings'}
          </span>
          <button
            type="button"
            onClick={() => setSettingsOpen(false)}
            className="w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer"
            style={{ backgroundColor: 'var(--bg-surface-alt)' }}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { key: 'showDuas', ar: 'أدعية مختارة', fr: 'Duas', en: 'Duas' },
              { key: 'showMathurat', ar: 'مأثورات وحكم', fr: 'Rappels', en: 'Mathurat' },
              { key: 'showReminders', ar: 'تنبيهات الأذكار', fr: 'Alertes', en: 'Reminders' },
              { key: 'showBroadcasts', ar: 'تنبيهات المطور', fr: 'Diffusions', en: 'Broadcasts' },
            ] as const
          ).map((opt) => {
            const active = Boolean(effectiveSettings[opt.key]);
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => onUpdateTickerSettings({ [opt.key]: !active })}
                className="px-2.5 py-1 rounded-xl text-[11px] font-bold cursor-pointer transition-colors"
                style={{
                  backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                  color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                  border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                }}
              >
                {active ? '✓ ' : ''}
                {opt[language]}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-bold">{language === 'ar' ? 'السرعة:' : 'Vitesse:'}</span>
            {([
              { sp: 'slow', sec: 95 },
              { sp: 'normal', sec: 55 },
              { sp: 'fast', sec: 32 },
            ] as const).map(({ sp, sec }) => (
              <button
                key={sp}
                type="button"
                onClick={() => onUpdateTickerSettings({ speed: sp, durationSeconds: sec })}
                className="px-2 py-0.5 rounded-lg text-[10px] font-bold cursor-pointer"
                style={{
                  backgroundColor: effectiveSettings.speed === sp ? 'var(--accent-gold)' : 'var(--bg-surface-alt)',
                  color: effectiveSettings.speed === sp ? '#0f172a' : 'var(--text-secondary)',
                }}
              >
                {sp === 'slow' ? (language === 'ar' ? 'هادئة' : 'Lente') : sp === 'normal' ? (language === 'ar' ? 'متوسطة' : 'Normale') : (language === 'ar' ? 'سريعة' : 'Rapide')}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onUpdateTickerSettings({ allBarsPaused: !effectiveSettings.allBarsPaused })}
              className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-amber-500/15 text-amber-700 cursor-pointer"
            >
              {effectiveSettings.allBarsPaused
                ? language === 'ar'
                  ? 'تشغيل جميع الأشرطة ▶'
                  : 'Resume All Bars'
                : language === 'ar'
                  ? 'إيقاف كل الأشرطة ⏸'
                  : 'Pause All Bars'}
            </button>
            <button
              type="button"
              onClick={() => onUpdateTickerSettings({ enabled: false })}
              className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-red-500/15 text-red-600 cursor-pointer"
            >
              {language === 'ar' ? 'إخفاء هذا الشريط' : 'Hide'}
            </button>
          </div>
        </div>
      </div>
    )}
    </div>
  );
};
