# Introduction

IONative gives NativeScript apps [Ionic](https://ionicframework.com/docs/components)'s component API (the same
tags, attributes, events and controllers) and renders each component as the platform's own control:

| Ionic | iOS | Android |
| --- | --- | --- |
| `ion-button` | `UIButton.Configuration` | Material `MaterialButton` |
| `ion-toggle` | `UISwitch` | Material 3 `MaterialSwitch` |
| `ion-modal` (sheet) | `UISheetPresentationController` | Material `BottomSheetDialog` |
| `ion-tabs` | `UITabBar` | Material `BottomNavigationView` |
| `alertController` | `UIAlertController` | `MaterialAlertDialogBuilder` |

The [components page](/components/#native-mapping) has the full mapping.

## Why

Ionic draws its components with web technology inside a web view, and imitates each platform with two CSS
"modes" (`ios` and `md`). IONative keeps Ionic's developer experience and drops the imitation:

- **Mode = platform.** iOS renders UIKit, Android renders Material Components. There is no `mode` attribute: a
  Material button on iOS would defeat the point.
- **Each component extends the closest NativeScript view** (`IonButton extends Button`), so `tap`, `text`,
  accessibility and every layout or Tailwind class keep working.
- **Colors come from CSS variables** (`--ion-color-primary`…), so an Ionic theme file works unchanged.
- **Where neither platform has a control** (chip, card, accordion, item sliding), IONative draws the same view on
  both platforms with Ionic's ios / md metrics. Each component page says which case it is.

## Status

IONative is early. Every component in these docs runs in the
[Angular demo app](https://github.com/jongbonga/ionative/tree/main/apps/demo-angular) on the iOS simulator and the
Android emulator; the screenshots on each page come from it. The API follows the current Ionic major version, and
each page's properties, events and methods are generated from the library's source, so they match the code they
document.

Next: [install it](./installation).
