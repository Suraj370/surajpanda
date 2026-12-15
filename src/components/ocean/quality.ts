/**
 * Quality tiers for the ocean hero. Inspired by vgpu's "Adaptive Quality"
 * example: start on High, downgrade at most once, and always say why.
 */
export type Tier = "high" | "low";
export type Preference = "auto" | Tier;
export type Reason = "default" | "forced" | "battery" | "fps" | "unsupported";

export interface QualityState {
  readonly preference: Preference;
  readonly effective: Tier;
  readonly reason: Reason;
  /** Smoothed presented frames per second, or null before the first window. */
  readonly fps: number | null;
}

export const REASON_LABELS: Record<Reason, string> = {
  default: "default",
  forced: "forced",
  battery: "low battery",
  fps: "FPS drops",
  unsupported: "no WebGPU",
};

export interface TierSettings {
  /** Particle grid sampling stride: 1 draws all 512² particles, 2 draws 256². */
  readonly stride: number;
  /** Multiplier on point size so a sparser grid still reads as a surface. */
  readonly pointScale: number;
  readonly bloom: boolean;
}

export const TIERS: Record<Tier, TierSettings> = {
  high: { stride: 1, pointScale: 1, bloom: true },
  low: { stride: 2, pointScale: 1.7, bloom: false },
};

export function particleCount(tier: Tier, resolution: number): number {
  const grid = Math.floor(resolution / TIERS[tier].stride);
  return grid * grid;
}

/** Frames slower than this (ms) count as a drop: 40 fps. */
const SLOW_FRAME_MS = 25;
/** Ignore gaps longer than this: tab switches, pauses, debugger stops. */
const GAP_MS = 250;
const WARMUP_MS = 2000;
const WINDOW_MS = 1500;
/** Consecutive slow windows before Auto downgrades. */
const SLOW_WINDOWS = 2;

/**
 * Watches presented frame times. Reports a smoothed FPS per window and
 * returns true from `sample` once the frame rate has been poor for
 * SLOW_WINDOWS windows in a row.
 */
export function createFrameHealth(onFps: (fps: number) => void) {
  let started = 0;
  let last = 0;
  let windowStart = 0;
  let frames = 0;
  let elapsed = 0;
  let slowWindows = 0;

  return {
    reset() {
      started = last = windowStart = 0;
      frames = elapsed = slowWindows = 0;
    },
    sample(now: number): boolean {
      if (!started) {
        started = last = windowStart = now;
        return false;
      }
      const dt = now - last;
      last = now;
      if (dt > GAP_MS) {
        windowStart = now;
        frames = elapsed = 0;
        return false;
      }
      frames++;
      elapsed += dt;
      if (now - windowStart < WINDOW_MS) return false;
      const avg = elapsed / Math.max(1, frames);
      onFps(1000 / avg);
      windowStart = now;
      frames = elapsed = 0;
      if (now - started < WARMUP_MS) return false;
      slowWindows = avg > SLOW_FRAME_MS ? slowWindows + 1 : 0;
      return slowWindows >= SLOW_WINDOWS;
    },
  };
}

interface BatteryManagerLike {
  readonly charging: boolean;
  readonly level: number;
}

/** Advisory only: unsupported browsers simply report "fine". */
export async function batteryIsLow(): Promise<boolean> {
  const nav = navigator as Navigator & { getBattery?: () => Promise<BatteryManagerLike> };
  if (!nav.getBattery) return false;
  try {
    const battery = await nav.getBattery();
    return !battery.charging && battery.level <= 0.2;
  } catch {
    return false;
  }
}
