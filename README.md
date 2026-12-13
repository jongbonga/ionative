# IONative

Ionic's component API, rendered as **real native views** with **NativeScript**, themed with Ionic's
`--ion-color-*` CSS variables and **Tailwind CSS v4**.

| Ionic | iOS (ios mode) | Android (md mode) |
| --- | --- | --- |
| `ion-button` | `UIButton` + `UIButton.Configuration` | Material `MaterialButton` |
| `ion-progress-bar` | `UIProgressView` (+ Core Animation for indeterminate) | Material `LinearProgressIndicator` |
| `ion-modal` (card) | UIKit page sheet | full-screen dialog |
| `ion-modal` (sheet, `breakpoints`) | `UISheetPresentationController` detents | Material `BottomSheetDialog` |
| `ion-toggle` | `UISwitch` | Material 3 `MaterialSwitch` |
| `ion-checkbox` | SF Symbols circle (Ionic's ios look) | Material `MaterialCheckBox` |
| `ion-spinner` | `UIActivityIndicatorView` | Material `CircularProgressIndicator` |
| `ion-input` / `ion-textarea` | `UITextField` / `UITextView` + labels | Material `TextInputLayout` |
| `ion-searchbar` | `UISearchBar` (minimal) | androidx `SearchView` on a Material surface |
| `ion-segment` / `ion-segment-button` | `UISegmentedControl` | `MaterialButtonToggleGroup` |
| `ion-list` / `ion-item` / `ion-label` / `ion-note` | Inset-grouped table cells | Material list items |
| `ion-header` / `ion-toolbar` / `ion-title` / `ion-buttons` | `UINavigationBar` + bar button items | Material `Toolbar` + menu items |
| `ion-nav` / `ion-nav-link` | view stack inside the page, iOS slide transition | view stack, md rise-in transition; back button pops |
| `ion-menu` / `ion-menu-button` / `ion-menu-toggle` | slide-in panel over the window | Material `SideSheetDialog` |
| `ion-tabs` / `ion-tab` / `ion-tab-bar` / `ion-tab-button` (also router-driven, `slot="top"`) | `UITabBar` (bottom or top) | Material `BottomNavigationView`; `TabLayout` for `slot="top"` |
| `ion-badge` | capsule label (native tab badge inside `ion-tab-button`) | capsule label (Material `BadgeDrawable` in tabs) |
| `ion-range` (`dualKnobs`, `pin`, `ticks`) | `UISlider`; two-knob slider drawn by IONative | Material `RangeSlider` |
| `ion-radio` / `ion-radio-group` | checkmark row (Ionic's ios look) | Material `MaterialRadioButton` |
| `ion-select` / `ion-select-option` | `UIMenu` (popover), action sheet or alert | `PopupMenu` (popover), action sheet or alert |
| `ion-datetime` / `ion-datetime-button` | inline / compact `UIDatePicker` | `DatePicker` / `TimePicker` / `NumberPicker`; dialogs from the button |
| `ion-picker` / `ion-picker-column` | `UIPickerView` per column | `NumberPicker` per column |
| `ion-input-otp` | boxes over a one-time-code `UITextField` | boxes over an SMS-OTP autofill field |
| `ion-chip` | capsule row (Ionic styling; no native chip hosts children) | capsule row (Ionic md styling) |
| `ion-skeleton-text` | rounded bar, pulsing when `animated` | rounded bar, pulsing when `animated` |
| `ion-card` (+ header, title, subtitle, content) | rounded surface with shadow (Ionic ios) | elevated card (Ionic md) |
| `ion-avatar` / `ion-thumbnail` | 48pt circle / square clip | 48dp circle / square clip |
| `ion-accordion` / `ion-accordion-group` | expanding rows, item chevron toggles | expanding rows, item chevron toggles |
| `ion-breadcrumbs` / `ion-breadcrumb` | `›` trail with `maxItems` collapse | `/` trail with `maxItems` collapse |
| `ion-footer` | bottom bar with hairline | elevated bottom bar |
| `ion-segment-view` / `ion-segment-content` | paging UIScrollView linked to `ion-segment` | snapped HorizontalScrollView linked to `ion-segment` |
| `ion-split-pane` | start menu inline when wide, overlay when narrow | same |
| `ion-item-sliding` / `ion-item-options` / `ion-item-option` | item slides over options (pan) | item slides over options (pan) |
| `ion-reorder-group` / `ion-reorder` | drag handle reorder | drag handle reorder |
| `ion-virtual-list` (IONative) | recycling `UITableView` (NativeScript ListView) | recycling Android ListView |
| `ion-content` + `ion-refresher` | `UIScrollView` + `UIRefreshControl` | `ScrollView` in a `SwipeRefreshLayout` |
| `ion-infinite-scroll` | scroll threshold + `ion-spinner` | scroll threshold + `ion-spinner` |
| `ion-fab` / `ion-fab-button` | circular `UIButton` (no native FAB): prominent glass on iOS 26+, filled before | Material `FloatingActionButton` |
| `ion-icon` | Ionicons drawn with UIBezierPath | Ionicons drawn with android.graphics.Path |
| `ion-grid` / `ion-row` / `ion-col` (`size`, `offset`, `push`/`pull`, breakpoint variants, `fixed`) | 12-column wrapping flex rows | same |
| `ion-list-header` / `ion-item-divider` / `ion-item-group` | Ionic ios section title, gray divider band | Ionic md header, divider line |
| `ion-text` | colors the Labels inside it | same |
| `ion-img` (`ionImgWillLoad`, `ionImgDidLoad`, `ionError`) | async `Image` | async `Image` |
| `ion-app` | root grid on the background color | same |
| `ion-fab-list` (`side`, `activated`) | small buttons around the fab, close icon while open | same, Material FABs |
| `ion-ripple-effect` (`bounded` / `unbounded`) | dims the parent while pressed (Ionic ios has no ripple) | platform ripple as the parent's foreground |
| `ion-input-password-toggle` | eye button in the `UITextField` | Material password-toggle end icon |
| `ion-refresher-content` / `ion-infinite-scroll-content` | `UIRefreshControl` title; spinner + text | spinner + text (no refresher text) |
| `ion-alert` / `ion-action-sheet` / `ion-toast` / `ion-loading` (declarative, Angular) | `[isOpen]` / `trigger` over the controllers | same |
| `ion-backdrop` | full-size scrim, `ionBackdropTap` | same |
| `alertController` | `UIAlertController` | `MaterialAlertDialogBuilder` |
| `actionSheetController` | `UIAlertController` (action sheet) | Material `BottomSheetDialog` |
| `loadingController` | blurred box with `UIActivityIndicatorView` | Material dialog with `CircularProgressIndicator` |
| `popoverController` / `ion-popover` | `UIPopoverPresentationController` (kept a popover on iPhone) | elevated `PopupWindow` |
| `toastController` | Floating pill: Liquid Glass on iOS 26+, blurred material before | Material `Snackbar` |

Ionic's `ios` / `md` modes stop being CSS skins: on iOS you get UIKit, on Android Material.

> Status: early. Every component above runs in `apps/demo-angular` on the iOS simulator and the Android
> emulator; screenshots are in `apps/demo-angular/screenshots/`.

## Install

```bash
npm install ionative @nativescript/tailwind tailwindcss
```

`app.css`:

```css
@import 'tailwindcss';
@import 'ionative/src/css/ionative.css';   /* --ion-color-* defaults (Ionic 8) */
@import 'ionative/src/css/tailwind.css';   /* bg-primary, text-danger... from the same variables */

.ns-root { --ion-color-primary: #3880ff; } /* re-theme like Ionic's variables.css */
```

## Use

Core XML:

```xml
<Page xmlns:ion="ionative">
  <StackLayout class="p-4 gap-4">
    <ion:IonButton text="Save" color="success" fill="outline" expand="block" tap="{{ save }}" />
    <ion:IonProgressBar value="{{ progress }}" />
    <ion:IonProgressBar type="indeterminate" color="warning" />
  </StackLayout>
</Page>
```

Angular: call `registerIonElements()` once in main.ts and add `IonicNativeModule` to a component's imports.
Vue / React: register `ionElements` the same way with their `registerElement`. Then keep Ionic's tag names. The
controllers, router tabs, `ion-nav` and toolbar helpers are Angular-only for now; Vue and React adapters are planned
for Phase 4 (see `docs/PLAN.md`).

```ts
import { registerIonElements } from 'ionative/angular';
registerIonElements();
// <ion-button color="danger" fill="clear" text="Delete" (tap)="remove()"></ion-button>
```

### Icons

IONative ships [Ionicons](https://ionic.io/ionicons) (MIT) and draws them natively, tinted like any native icon.
Register the icons you use, exactly as in Ionic, so only those end up in your bundle:

```ts
import { addIcons } from 'ionative';
import { heart, heartOutline, heartSharp, settingsOutline } from 'ionicons/icons';
addIcons({ heart, heartOutline, heartSharp, settingsOutline });
// <ion-icon name="heart" color="danger"></ion-icon>
// <ion-icon ios="heart-outline" md="heart-sharp" size="large"></ion-icon>
// <ion-icon [icon]="heart"></ion-icon>   (SVG data, no registration needed)
```

`addAllIcons()` from `ionative/icons/all` registers all of them, for prototypes. The same names work in
`ion-button` / `ion-tab-button` / `ion-fab-button` children and in overlay `icon` options. `ios` / `md` pick a name
per platform (iOS is ios mode, Android md mode). An unregistered name draws nothing and logs one warning.

### Liquid Glass (iOS 26+)

UIKit's own controls (`UISwitch`, the navigation and tab bars, sliders, segmented controls) take the iOS 26
design from the system. IONative detects whether that is the case for your app, and uses glass for the
surfaces it draws itself: `ion-fab-button`, toasts and the loading box.

```ts
import { liquidGlass } from 'ionative';

liquidGlass.supported;   // iOS 26+, built with the iOS 26 SDK, not opted out in Info.plist
liquidGlass.info;        // { supported, reason, osVersion, sdkVersion, compatibilityMode }
liquidGlass.enabled;     // supported, and not switched off
liquidGlass.set(false);  // IONative's surfaces go back to the filled / blurred look; 'auto' or true restores
liquidGlass.toggle();
liquidGlass.onChange((enabled) => { /* ... */ });
```

While it is on, the root view and every modal carry the `ion-liquid-glass` class, so CSS and Tailwind can
follow it (`.ion-liquid-glass .my-bar { background-color: transparent; }`). It is never supported on Android.

Detection reads three things: the iOS version, the SDK the app was built with (an app built with Xcode 16 keeps
the old design on iOS 26), and `UIDesignRequiresCompatibility` in Info.plist, Apple's opt-out, which iOS 27
ignores for apps built with the iOS 27 SDK. `set(false)` can't take glass off the system's own controls: only
that Info.plist key does, while Apple still honors it.

A page's `<ion-header>` toolbar becomes the native navigation bar (UINavigationBar / Material Toolbar),
in place of NativeScript's `<ActionBar>`:

```html
<ion-header>
  <ion-toolbar color="primary">
    <ion-buttons slot="start"><ion-back-button></ion-back-button></ion-buttons>
    <ion-title>Inbox</ion-title>
    <ion-buttons slot="end">
      <ion-button (tap)="compose()"><ion-icon name="create"></ion-icon></ion-button>
    </ion-buttons>
  </ion-toolbar>
</ion-header>
<ion-content>...</ion-content>
```

Side menus and tabs keep Ionic's markup; `menuController` / `MenuController` open and close menus:

```html
<ion-menu (ionDidClose)="closed()">
  <ion-list>
    <ion-menu-toggle><ion-item button="true" (tap)="go('inbox')"><ion-label>Inbox</ion-label></ion-item></ion-menu-toggle>
  </ion-list>
</ion-menu>
<ion-tabs (ionTabsDidChange)="changed($event.tab)">
  <ion-tab tab="home">...</ion-tab>
  <ion-tab tab="profile">...</ion-tab>
  <ion-tab-bar slot="bottom">
    <ion-tab-button tab="home"><ion-icon name="home"></ion-icon><ion-label>Home</ion-label></ion-tab-button>
    <ion-tab-button tab="profile"><ion-icon name="person"></ion-icon><ion-label>Profile</ion-label></ion-tab-button>
  </ion-tab-bar>
</ion-tabs>
```

Modals use Ionic's `modalController` API:

```ts
import { modalController } from 'ionative';

const modal = await modalController.create({
  content: () => new MySheetView(),
  breakpoints: [0, 0.5, 1],
  initialBreakpoint: 0.5,
});
await modal.present();
const { data, role } = await modal.onDidDismiss();
```

Angular gets Ionic Angular's `ModalController` and a declarative `<ion-modal>` from `ionative/angular`:

```ts
import { IonicNativeModule, ModalController } from 'ionative/angular';

const modal = await this.modalCtrl.create({ component: ProfileModal, componentProps: { name: 'Ada' } });
await modal.present();
// inside ProfileModal: this.modalCtrl.dismiss({ saved: true }, 'confirm');
```

```html
<ion-modal [isOpen]="open()" [breakpoints]="[0, 0.5, 1]" [initialBreakpoint]="0.5" (didDismiss)="open.set(false)">
  <ng-template>...</ng-template>
</ion-modal>
```

Alerts, action sheets and toasts use Ionic's controllers (`AlertController`, `ActionSheetController`,
`ToastController` in `ionative/angular`). A button handler returning `false` keeps the overlay open:

```ts
import { alertController, toastController } from 'ionative';

const alert = await alertController.create({
  header: 'Sign in',
  inputs: [{ name: 'email', type: 'email', placeholder: 'Email' }],
  buttons: [{ text: 'Cancel', role: 'cancel' }, { text: 'OK', role: 'confirm', handler: (v) => !!v.email }],
});
await alert.present();
const { data, role } = await alert.onDidDismiss(); // data.values.email

const toast = await toastController.create({ message: 'Saved', duration: 2000, position: 'top', color: 'success' });
await toast.present();
```

Toggle and checkbox take their label as child text and fire `ionChange` with `detail.checked`, as in Ionic:

```html
<ion-toggle [checked]="wifi()" (ionChange)="wifi.set($event.detail.checked)">Wi-Fi</ion-toggle>
<ion-checkbox indeterminate="true" labelPlacement="end">Select all</ion-checkbox>
```

## Differences from Ionic

- `color` means Ionic's color (`primary`, `danger`, `#ff00aa`). Set text color with CSS or Tailwind (`text-white`).
- Button label is the `text` attribute (NativeScript buttons don't take child content yet).
- Android: the library adds `com.google.android.material:material` and wraps its views in a Material 3 theme.
- Android sheets support two resting heights (lowest and highest non-zero breakpoint).
- Tailwind `gap-*` doesn't space NativeScript stack layouts (only `FlexboxLayout` on Android); use margins.
- `ion-spinner` `name` only picks the size: each platform draws its native spinner. Android can't freeze its
  indeterminate animation, so `paused` shows a still arc.
- `ion-input` on Android: the label always floats (Material's style), so `start` / `fixed` behave like `floating`;
  no `fill` looks like Material's filled field. `errorText` shows whenever it is set (Ionic waits for `ion-invalid ion-touched`).
- `ion-searchbar` on Android has no cancel button (`showCancelButton` is ignored); the X fires `ionClear`.
- Overlays: `icon` takes a registered Ionicons name (`trash`, `share`, ...), like `ion-icon`.
- Alerts: iOS shows radio and checkbox inputs through `UIAlertController`'s undocumented `contentViewController`.
  Android shows at most three buttons (cancel → negative, the last → positive, one more → neutral). `textarea` is a
  single-line field on iOS. Alerts don't dismiss on a backdrop tap on iOS.
- Action sheets on iOS: tapping outside runs the `cancel` button when there is one, so the role is `cancel`, not `backdrop`.
- Toasts on Android (Snackbar): one button, and no swipe to dismiss (Snackbar only swipes inside a CoordinatorLayout).
- `ion-list` is a plain stack of `ion-item`s, not a recycling `ListView`: fine for settings-style lists; for long
  data use NativeScript's `ListView` with `ion-item` as the template. `ion-item` takes `slot="start"` / `"end"` children;
  `button` items show a chevron on iOS (Ionic's ios mode) and need `detail="true"` on Android (md mode).
- `ion-toolbar` (Angular): one per page, inside `ion-header`; its buttons become native bar buttons, so an
  `ion-button` there shows its `text` or `ion-icon`, not its fill. iOS keeps its own back button; on Android
  `ion-back-button` is the navigation arrow. Android puts every button on the trailing side.
- `ion-menu` opens over the whole window (navigation bar included). iOS has no native drawer, so IONative slides a
  panel in over a scrim; Android uses Material's modal side sheet (scrim, swipe and back button included).
- `ion-tabs` uses Ionic's non-router form (`ion-tab` holds the content); router-outlet tabs aren't supported yet.
- `ion-refresher` and `ion-infinite-scroll` fire `ionRefresh` / `ionInfinite`; call `event.target.complete()`
  (or `event.detail.complete()`). NativeScript events carry `object`; IONative also sets `target`, as in Ionic.
  `ion-content` children scroll; `slot="fixed"` children and `ion-fab` float above it.
- `ion-icon` draws registered Ionicons (see Icons above); `src` / `flipRtl` / `lazy` aren't supported yet.
- Not yet: `ion-progress-bar` `buffer` / `reversed`, `canDismiss` as a function, icon slots.

Prior art: [rdlauer/nativescript-ionic](https://github.com/rdlauer/nativescript-ionic), an Ionic-inspired CSS theme for NativeScript (archived).

See [docs/PLAN.md](docs/PLAN.md) for the design and roadmap. `example/app` is a NativeScript Core page using every component.
