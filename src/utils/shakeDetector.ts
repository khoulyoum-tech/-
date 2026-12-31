export type ShakeSensitivity = 'low' | 'medium' | 'high';

const THRESHOLD_MAP: Record<ShakeSensitivity, number> = {
  low: 25,
  medium: 18,
  high: 13,
};

export function isShakeSupported(): boolean {
  return typeof window !== 'undefined' && 'DeviceMotionEvent' in window;
}

export function needsShakePermissionPrompt(): boolean {
  if (typeof window === 'undefined' || !('DeviceMotionEvent' in window)) return false;
  const dme = window.DeviceMotionEvent as unknown as {
    requestPermission?: () => Promise<'granted' | 'denied'>;
  };
  return typeof dme?.requestPermission === 'function';
}

export async function requestShakePermission(): Promise<'granted' | 'denied' | 'unsupported'> {
  if (!isShakeSupported()) return 'unsupported';
  const dme = window.DeviceMotionEvent as unknown as {
    requestPermission?: () => Promise<'granted' | 'denied'>;
  };
  if (typeof dme?.requestPermission === 'function') {
    try {
      const res = await dme.requestPermission();
      return res === 'granted' ? 'granted' : 'denied';
    } catch {
      return 'denied';
    }
  }
  return 'granted';
}

export function startShakeListener(
  onShake: () => void,
  options?: {
    sensitivity?: ShakeSensitivity;
    cooldownMs?: number;
  }
): () => void {
  if (!isShakeSupported()) return () => {};

  const threshold = THRESHOLD_MAP[options?.sensitivity ?? 'medium'];
  const cooldownMs = options?.cooldownMs ?? 1200;

  let lastX: number | null = null;
  let lastY: number | null = null;
  let lastZ: number | null = null;
  let lastTriggerAt = 0;
  let shakeHits = 0;
  let lastHitAt = 0;

  const handler = (event: DeviceMotionEvent) => {
    const acc = event.accelerationIncludingGravity ?? event.acceleration;
    if (!acc) return;
    const x = acc.x ?? 0;
    const y = acc.y ?? 0;
    const z = acc.z ?? 0;

    if (lastX === null || lastY === null || lastZ === null) {
      lastX = x;
      lastY = y;
      lastZ = z;
      return;
    }

    const delta = Math.abs(x - lastX) + Math.abs(y - lastY) + Math.abs(z - lastZ);
    lastX = x;
    lastY = y;
    lastZ = z;

    if (delta >= threshold) {
      const now = Date.now();
      if (now - lastHitAt > 700) {
        shakeHits = 1;
      } else {
        shakeHits += 1;
      }
      lastHitAt = now;

      if (shakeHits >= 2 && now - lastTriggerAt >= cooldownMs) {
        lastTriggerAt = now;
        shakeHits = 0;
        onShake();
      }
    }
  };

  window.addEventListener('devicemotion', handler, { passive: true });
  return () => {
    window.removeEventListener('devicemotion', handler);
  };
}
