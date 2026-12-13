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

Angular / Vue / React: register the elements once, then keep Ionic's tag names.

```ts
import { ionElements } from 'ionative';
for (const [name, view] of Object.entries(ionElements)) registerElement(name, () => view);
// <ion-button color="danger" fill="clear" text="Delete" (tap)="remove()"></ion-button>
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
- Not yet: `ion-progress-bar` `buffer` / `reversed`, `canDismiss` as a function, icon slots.

Prior art: [rdlauer/nativescript-ionic](https://github.com/rdlauer/nativescript-ionic), an Ionic-inspired CSS theme for NativeScript (archived).

See [docs/PLAN.md](docs/PLAN.md) for the design and roadmap. `example/app` is a NativeScript Core page using every component.
