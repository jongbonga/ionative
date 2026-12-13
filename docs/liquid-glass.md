# Liquid Glass (iOS 26+)

IONative's iOS components can draw with Apple's Liquid Glass. Detection and an app-level toggle live in
`ionative` (`src/liquid-glass/`). Android is unaffected: Material components never use glass, and every check is false.

## Toggle

```ts
import { setLiquidGlass, isLiquidGlassActive, getLiquidGlassSupport, onLiquidGlassChange } from 'ionative';

setLiquidGlass('auto'); // default: follow the system design
setLiquidGlass(true);   // 'on': glass wherever iOS 26+ can draw it
setLiquidGlass(false);  // 'off': classic styling for IONative components
```

| Mode | iOS 26+ app | iOS 26+ app with `UIDesignRequiresCompatibility` | iOS 18 and older, Android |
| --- | --- | --- | --- |
| `auto` | glass | classic (matches the system bars) | classic |
| `on` | glass | glass | classic |
| `off` | classic | classic | classic |

Live buttons and FABs restyle at once; toasts and loading overlays use the current state the next time they open.
While glass is active the root view and open modals have the CSS class `ion-liquid-glass` (it is also a NativeScript
system class, so roots and modals created later get it too), so CSS / Tailwind can follow it:
`.ion-liquid-glass .card { border-radius: 24; }`.

## Detection

`getLiquidGlassSupport()` returns:

- `supported`: the OS can draw glass (NativeScript's `Utils.supportsGlass()`, i.e. iOS 26+, and `UIGlassEffect` exists).
- `system`: UIKit's own chrome (tab bar, navigation bar, sheets) renders with glass. False when the app was built with an
  SDK older than 26 (read from `DTPlatformVersion` in the built Info.plist) or runs in compatibility mode.
- `reason`: why `system` is false: `platform` (Android), `os-version` (before iOS 26), `sdk-version` (built with an
  older SDK) or `compatibility-mode`.
- `compatibilityMode`: the app sets `UIDesignRequiresCompatibility` and the OS honors it. Apps built with the iOS 27 SDK
  get this only on iOS 26 devices: iOS 27 ignores the key.
- `reduceTransparency`: the user's accessibility setting, read live. UIKit already frosts glass in that case; the value
  is there for custom drawing.
- `osVersion`, `sdkVersion`: major versions.

## What changes per component

| Component | Classic | Liquid Glass |
| --- | --- | --- |
| `ion-button` `fill="solid"` | `UIButton.Configuration.filled()` | `.prominentGlass()`, tinted with `color`, capsule |
| `ion-button` `fill="outline"` | `.plain()` + stroke | `.glass()`, text in `color`, capsule |
| `ion-button` `fill="clear"` | `.plain()` | unchanged |
| `ion-fab-button` | filled circle + layer shadow | `.prominentGlass()` tinted, glass shadow |
| `toastController` | blurred material (solid when colored) | `UIGlassEffect`, tinted when colored, interactive |
| `loadingController` | blurred material box | `UIGlassEffect` box, continuous 24pt corners |

`expand="full"` keeps square edges with glass. Tab bars, navigation bars (`ion-toolbar`), sheets and popovers are
UIKit's own: iOS draws them with glass whenever the system design is on, whatever this toggle says.

## Turning glass off for the whole app

The toggle only covers IONative's own drawing. To keep UIKit's bars classic too, add to
`App_Resources/iOS/Info.plist`:

```xml
<key>UIDesignRequiresCompatibility</key>
<true/>
```

Apple treats this as temporary: it works for apps built with Xcode 26, and for Xcode 27 builds only on iOS 26 devices.
With `auto`, IONative components follow it automatically.

## Custom views

NativeScript 9 has its own glass: the `iosGlassEffect` property on any view and the `<LiquidGlass>` /
`<LiquidGlassContainer>` layouts. Gate them on the same toggle so the whole app agrees:

```ts
view.iosGlassEffect = isLiquidGlassActive() ? { variant: 'regular', interactive: true } : 'none';
onLiquidGlassChange((on) => (view.iosGlassEffect = on ? 'regular' : 'none'));
```

## Tests

`npm test` runs `tools/liquid-glass/rules.test.ts` in Node (no simulator): the OS / SDK / opt-out matrix, the three
modes, and the controller (listeners, CSS class on root and modals) against a stubbed `@nativescript/core`.
