import { createLiquidGlass } from './liquid-glass-common';
export * from './liquid-glass-common';

// Liquid Glass is an iOS design: Material components on Android are unaffected, and every check is false.
export const { getLiquidGlassSupport, isLiquidGlassActive, getLiquidGlassMode, setLiquidGlass, onLiquidGlassChange } = createLiquidGlass(() => ({
  supported: false,
  system: false,
  compatibilityMode: false,
  osVersion: 0,
  sdkVersion: 0,
}), () => false);
