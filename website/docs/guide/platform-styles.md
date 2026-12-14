# Platform styles

Ionic has two modes: `ios` and `md`. In IONative the platform is the mode: iOS renders UIKit (Ionic's `ios`
look), Android renders Material Components (Ionic's `md` look). There is no `mode` attribute.

Each component page has a **Renders as** table with the native view on each platform. Components fall in three
groups:

1. **A native control on both platforms**: button, toggle, input, searchbar, segment, range, datetime, picker,
   toolbar, tabs, alert, action sheet, modal, popover… These behave and look like the platform's own controls,
   including accessibility, haptics and system dark mode.
2. **A native control on one platform**: checkbox and radio on iOS (UIKit has none), toast on iOS (no system
   toast), FAB on iOS (no system FAB). IONative draws Ionic's ios look there.
3. **No native control**: chip, card, badge, accordion, breadcrumbs, item sliding, reorder, skeleton text, grid.
   These are styled NativeScript views with Ionic's ios / md metrics on each platform.

## Platform-specific CSS

NativeScript adds `.ns-ios` and `.ns-android` to the root view, so you can scope styles per platform:

```css
.ns-android IonButton { padding: 0 16; }
.ns-ios IonCard { margin: 16; }
```

Component class names (`IonButton`, `IonCard`…) are also valid CSS type selectors, as are Ionic's
`ion-button`-style classes that each component adds to itself.

## Icons per platform

`ion-icon`'s `ios` and `md` attributes pick a different icon on each platform, as in Ionic:

```html
<ion-icon ios="settings-outline" md="settings-sharp"></ion-icon>
```
