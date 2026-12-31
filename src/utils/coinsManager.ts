export const COINS_SYNC_EVENT = 'maalem-coins-sync';
export const DEFAULT_STARTER_COINS = 100;

const COINS_STORAGE_PREFIX = 'maalem_user_coins_v2_';
const COINS_DAILY_MULT_PREFIX = 'maalem_user_mult_v2_';

export interface CoinsWalletState {
  coins: number;
  multiplier: number;
  lastRewardReason?: string;
}

function getWalletKey(uid?: string): string {
  const clean = (uid || 'guest').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'guest';
  return `${COINS_STORAGE_PREFIX}${clean}`;
}

export function loadLocalCoins(uid?: string): number {
  try {
    const raw = localStorage.getItem(getWalletKey(uid));
    if (raw === null) {
      localStorage.setItem(getWalletKey(uid), String(DEFAULT_STARTER_COINS));
      return DEFAULT_STARTER_COINS;
    }
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed < 0) return DEFAULT_STARTER_COINS;
    return Math.floor(parsed);
  } catch {
    return DEFAULT_STARTER_COINS;
  }
}

export function saveLocalCoins(uid: string | undefined, nextCoins: number, reason?: string): number {
  const safe = Math.min(10000000, Math.max(0, Math.floor(nextCoins)));
  try {
    localStorage.setItem(getWalletKey(uid), String(safe));
    window.dispatchEvent(
      new CustomEvent(COINS_SYNC_EVENT, {
        detail: { uid: uid || 'guest', coins: safe, reason: reason || '' },
      })
    );
  } catch {
    // ignore storage quota errors
  }
  return safe;
}

export function getEngagementMultiplier(uid?: string): number {
  try {
    const todayKey = new Date().toISOString().slice(0, 10);
    const raw = localStorage.getItem(`${COINS_DAILY_MULT_PREFIX}${uid || 'guest'}`);
    if (!raw) return 1;
    const parsed = JSON.parse(raw) as { date?: string; actions?: number };
    if (parsed.date !== todayKey) return 1;
    const actions = Number(parsed.actions || 0);
    if (actions >= 40) return 3;
    if (actions >= 15) return 2;
    return 1;
  } catch {
    return 1;
  }
}

function bumpDailyEngagementAction(uid?: string): number {
  try {
    const todayKey = new Date().toISOString().slice(0, 10);
    const key = `${COINS_DAILY_MULT_PREFIX}${uid || 'guest'}`;
    const raw = localStorage.getItem(key);
    let actions = 0;
    if (raw) {
      const parsed = JSON.parse(raw) as { date?: string; actions?: number };
      if (parsed.date === todayKey) actions = Number(parsed.actions || 0);
    }
    actions += 1;
    localStorage.setItem(key, JSON.stringify({ date: todayKey, actions }));
    if (actions >= 40) return 3;
    if (actions >= 15) return 2;
    return 1;
  } catch {
    return 1;
  }
}

export function awardEngagementCoins(
  baseAmount: number,
  reason: string,
  uid?: string
): { nextCoins: number; awarded: number; multiplier: number } {
  const current = loadLocalCoins(uid);
  const multiplier = bumpDailyEngagementAction(uid);
  const awarded = Math.min(250, Math.max(1, Math.round(baseAmount * multiplier)));
  const nextCoins = saveLocalCoins(uid, current + awarded, reason);
  return { nextCoins, awarded, multiplier };
}

export function spendLocalCoins(cost: number, uid?: string): { ok: boolean; nextCoins: number } {
  const current = loadLocalCoins(uid);
  const safeCost = Math.max(1, Math.floor(cost));
  if (current < safeCost) {
    return { ok: false, nextCoins: current };
  }
  const nextCoins = saveLocalCoins(uid, current - safeCost, 'gift_spend');
  return { ok: true, nextCoins };
}
