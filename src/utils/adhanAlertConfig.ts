export interface AdhanAlertConfig {
  preAdhanMinutes: 0 | 5 | 10 | 15;
  repeatCount: 1 | 2 | 3;
  iqamahRepeatMinutes: 0 | 5 | 10 | 15;
  useAuthenticVoice: boolean;
  defaultMuezzinId: string;
  alertDurationSeconds: number;
}

const STORAGE_KEY = 'maalem_adhan_alert_cfg_v1';

export const DEFAULT_ADHAN_ALERT_CONFIG: AdhanAlertConfig = {
  preAdhanMinutes: 10,
  repeatCount: 2,
  iqamahRepeatMinutes: 10,
  useAuthenticVoice: true,
  defaultMuezzinId: 'muezzin-28',
  alertDurationSeconds: 60,
};

export function loadAdhanAlertConfig(): AdhanAlertConfig {
  try {
    const legacyMuezzin = localStorage.getItem('maalem_default_muezzin');
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        ...DEFAULT_ADHAN_ALERT_CONFIG,
        defaultMuezzinId: legacyMuezzin || DEFAULT_ADHAN_ALERT_CONFIG.defaultMuezzinId,
      };
    }
    const parsed = JSON.parse(raw) as Partial<AdhanAlertConfig>;
    const dur = Number(parsed.alertDurationSeconds);
    return {
      preAdhanMinutes:
        parsed.preAdhanMinutes === 0 ||
        parsed.preAdhanMinutes === 5 ||
        parsed.preAdhanMinutes === 10 ||
        parsed.preAdhanMinutes === 15
          ? parsed.preAdhanMinutes
          : DEFAULT_ADHAN_ALERT_CONFIG.preAdhanMinutes,
      repeatCount:
        parsed.repeatCount === 1 || parsed.repeatCount === 2 || parsed.repeatCount === 3
          ? parsed.repeatCount
          : DEFAULT_ADHAN_ALERT_CONFIG.repeatCount,
      iqamahRepeatMinutes:
        parsed.iqamahRepeatMinutes === 0 ||
        parsed.iqamahRepeatMinutes === 5 ||
        parsed.iqamahRepeatMinutes === 10 ||
        parsed.iqamahRepeatMinutes === 15
          ? parsed.iqamahRepeatMinutes
          : DEFAULT_ADHAN_ALERT_CONFIG.iqamahRepeatMinutes,
      useAuthenticVoice:
        typeof parsed.useAuthenticVoice === 'boolean'
          ? parsed.useAuthenticVoice
          : DEFAULT_ADHAN_ALERT_CONFIG.useAuthenticVoice,
      defaultMuezzinId:
        typeof parsed.defaultMuezzinId === 'string' && parsed.defaultMuezzinId
          ? parsed.defaultMuezzinId
          : legacyMuezzin || DEFAULT_ADHAN_ALERT_CONFIG.defaultMuezzinId,
      alertDurationSeconds:
        Number.isFinite(dur) ? Math.min(180, Math.max(10, Math.round(dur))) : DEFAULT_ADHAN_ALERT_CONFIG.alertDurationSeconds,
    };
  } catch {
    return DEFAULT_ADHAN_ALERT_CONFIG;
  }
}

export function saveAdhanAlertConfig(cfg: AdhanAlertConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    localStorage.setItem('maalem_default_muezzin', cfg.defaultMuezzinId);
  } catch {
    // Ignore storage restriction
  }
}
