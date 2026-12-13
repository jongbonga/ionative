import { createLiquidGlass, evaluateLiquidGlass } from './liquid-glass-common';
export * from './liquid-glass-common';

// Liquid Glass is an iOS design: Material components on Android are unaffected, and every check is false.
export const { getLiquidGlassSupport, isLiquidGlassActive, getLiquidGlassMode, setLiquidGlass, onLiquidGlassChange } = createLiquidGlass(
  () => evaluateLiquidGlass({ ios: false, osVersion: 0, sdkVersion: 0, optOutFlag: undefined, hasGlassClass: false }),
  () => false,
);
