const SOUND_STORAGE_KEY = "crealab_sound_enabled_v1";

let sharedAudioCtx: AudioContext | null = null;
let lastTickAt = 0;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    try {
      sharedAudioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function isSoundEnabled(): boolean {
  try {
    const raw = window.localStorage.getItem(SOUND_STORAGE_KEY);
    return raw === null ? true : raw === "true";
  } catch {
    return true;
  }
}

export function setSoundEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(SOUND_STORAGE_KEY, String(enabled));
  } catch {
    // ignore storage quota errors
  }
  if (enabled) {
    playToggleSound(true);
  }
}

function playTone(
  freq: number,
  durationSec: number,
  gainPeak: number,
  type: OscillatorType = "sine",
  delaySec = 0,
): void {
  if (!isSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, gainPeak), now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.01);
  } catch {
    // gracefully ignore Web Audio errors before interaction
  }
}

export function playSliderTick(normalizedRatio = 0.5): void {
  const nowMs = performance.now();
  if (nowMs - lastTickAt < 45) return;
  lastTickAt = nowMs;
  const clamped = Math.max(0, Math.min(1, normalizedRatio));
  const freq = 360 + clamped * 340;
  playTone(freq, 0.024, 0.022, "triangle");
}

export function playToggleSound(active: boolean): void {
  playTone(active ? 540 : 410, 0.045, 0.032, "sine");
}

export function playStepSound(): void {
  playTone(620, 0.035, 0.028, "triangle");
}

export function playSuccessChime(): void {
  playTone(523.25, 0.08, 0.035, "sine", 0);
  playTone(783.99, 0.12, 0.032, "sine", 0.065);
}

export function playResetSound(): void {
  playTone(440, 0.06, 0.028, "sine", 0);
  playTone(329.63, 0.09, 0.024, "sine", 0.05);
}
