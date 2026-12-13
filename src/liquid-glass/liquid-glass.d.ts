import { LiquidGlassController, type LiquidGlassInfo } from './liquid-glass-common';
export * from './liquid-glass-common';
/** Whether the system draws Liquid Glass for this app (iOS 26+, iOS 26 SDK, not opted out in Info.plist). */
export declare function detectLiquidGlass(): LiquidGlassInfo;
/** Liquid Glass detection (`supported`, `info`) and switch (`enabled`, `set()`, `toggle()`, `onChange()`). */
export declare const liquidGlass: LiquidGlassController;
