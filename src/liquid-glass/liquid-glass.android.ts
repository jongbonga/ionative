import { LiquidGlassController, type LiquidGlassInfo } from './liquid-glass-common';
export * from './liquid-glass-common';

/** Liquid Glass is an iOS design: never supported on Android, so `enabled` stays false. */
export function detectLiquidGlass(): LiquidGlassInfo {
  return { supported: false, reason: 'platform' };
}

export const liquidGlass = new LiquidGlassController(detectLiquidGlass);
