import React, { useEffect, useState } from 'react';
import { AudioLines } from 'lucide-react';
import { Language, RecitationVoiceRole } from '../types';
import { UI_TEXT } from '../i18n/translations';
import {
  getAvailableRecitersForDhikr,
  getDhikrVoiceRole,
  hasHisnStudioAudio,
  isQuranicDhikrId,
  setDhikrVoiceRole,
  subscribeRecitation,
} from '../utils/dhikrRecitation';

interface VoiceRoleSelectorProps {
  language: Language;
  compact?: boolean;
  dhikrId?: string;
}

export const VoiceRoleSelector: React.FC<VoiceRoleSelectorProps> = ({
  language,
  compact = false,
  dhikrId,
}) => {
  const [voiceRole, setVoiceRole] = useState<RecitationVoiceRole>(getDhikrVoiceRole);

  useEffect(() => {
    return subscribeRecitation((snap) => {
      setVoiceRole(snap.voiceRole);
    });
  }, []);

  const t = UI_TEXT[language].adhkar;
  const isSpecificQuranic = Boolean(dhikrId && isQuranicDhikrId(dhikrId));
  const availableRoles = getAvailableRecitersForDhikr(dhikrId);

  // Only show the reciters that ACTUALLY exist and work for the current context.
  // Never list Al-Husary, Al-Minshawi, or Alafasy when reading general non-Quranic Adhkar!
  if (!isSpecificQuranic) {
    const labelText =
      dhikrId && !hasHisnStudioAudio(dhikrId)
        ? language === 'ar'
          ? 'القراءة الصوتية المتاحة: نطق عربي مطابق تماماً للنص المكتوب'
          : language === 'fr'
            ? 'Voix disponible : lecture arabe conforme au texte écrit'
            : 'Available audio: Exact Arabic recitation matching the written dhikr'
        : language === 'ar'
          ? 'القارئ المتاح للأذكار: الشيخ حمد الدريهم (حصن المسلم)'
          : language === 'fr'
            ? 'Récitateur disponible : Cheikh Hamad Al-Durahim (Hisn)'
            : 'Available reciter: Sheikh Hamad Al-Durahim (Hisn al-Muslim)';

    return (
      <div
        className={`inline-flex flex-wrap items-center gap-2 ${
          compact ? 'px-3 py-1.5 rounded-xl' : 'px-4 py-2 rounded-2xl'
        }`}
        style={{
          backgroundColor: 'var(--bg-surface-alt)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <AudioLines className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent-gold)' }} />
        <span className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
          {labelText}
        </span>
      </div>
    );
  }

  const labelMap: Record<RecitationVoiceRole, string> = {
    al_durahim: t.voiceAlDurahim,
    alafasy: t.voiceAlafasy,
    husary: t.voiceHusary,
    minshawi: t.voiceMinshawi,
  };

  const effectiveActiveRole = availableRoles.includes(voiceRole) ? voiceRole : availableRoles[0];

  return (
    <div
      className={`inline-flex flex-wrap items-center gap-1.5 ${
        compact ? 'p-1 rounded-xl' : 'p-1.5 rounded-2xl'
      }`}
      style={{
        backgroundColor: 'var(--bg-surface-alt)',
        border: '1px solid var(--border-subtle)',
      }}
      role="group"
      aria-label={t.voiceLabel}
    >
      <span
        className={`flex items-center gap-1 font-semibold px-2 ${
          compact ? 'text-[11px]' : 'text-xs'
        }`}
        style={{ color: 'var(--text-muted)' }}
      >
        <AudioLines className="w-3.5 h-3.5" style={{ color: 'var(--accent-gold)' }} />
        <span>{t.voiceLabel}:</span>
      </span>

      {availableRoles.map((roleId) => {
        const active = effectiveActiveRole === roleId;
        return (
          <button
            key={roleId}
            type="button"
            onClick={() => {
              setDhikrVoiceRole(roleId);
              setVoiceRole(roleId);
            }}
            aria-pressed={active}
            className={`${
              compact ? 'min-h-[36px] px-2.5 text-[11px]' : 'min-h-[40px] px-3 text-xs'
            } rounded-lg font-bold whitespace-nowrap transition-colors`}
            style={{
              backgroundColor: active ? 'var(--accent-primary)' : 'transparent',
              color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
            }}
          >
            {labelMap[roleId]}
          </button>
        );
      })}
    </div>
  );
};
