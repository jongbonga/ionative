# Frameworks

IONative's components are NativeScript views, so every NativeScript flavor can use them once they are registered
(see [Installation](./installation#register-the-elements)). The framework only changes the template syntax and
how much is wrapped for you.

## Support

| | Angular | Vue | React | Svelte | Solid | Core XML |
| --- | --- | --- | --- | --- | --- | --- |
| Elements (`ion-*` tags) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ (`ion:IonButton`) |
| Imperative controllers (`modalController`, `alertController`…) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Injectable controllers (`ModalController`, `AlertController`…) | ✅ | | | | | |
| Declarative overlays (`ion-modal [isOpen]`, `ion-alert`, `ion-popover`…) | ✅ | | | | | |
| Router-driven tabs, `ion-nav` with components, `ion-virtual-list` templates | ✅ | | | | | |
| Tested in a demo app | ✅ | — | — | — | — | — |

Angular is first-class: `ionative/angular` ships the wrappers and the demo app uses it. For the other flavors the
elements and the framework-agnostic controllers work; the framework wrappers (declarative overlays, router tabs)
are planned. Until a demo app covers them, treat Vue, React, Svelte and Solid support as unverified.

## Template syntax

Each component page shows its example in Angular, Vue and core XML; the Vue and XML versions are derived from the
Angular one. The differences:

| | Angular | Vue | React | Core XML |
| --- | --- | --- | --- | --- |
| Static attribute | `fill="outline"` | `fill="outline"` | `fill="outline"` | `fill="outline"` |
| Bound value | `[value]="name"` | `:value="name"` | `value={name}` | `value="{{ name }}"` |
| Event | `(ionChange)="f($event)"` | `@ionChange="f"` | `onIonChange={f}` | `ionChange="f"` |
| Label text | `<ion-toggle>Wi-Fi</ion-toggle>` | same | `text="Wi-Fi"` | `text="Wi-Fi"` |

Events follow Ionic: `ionChange`, `ionInput`, `ionRefresh`… The handler receives NativeScript's event data with a
`detail` object shaped like Ionic's `CustomEvent.detail`, so `event.detail.value` reads the same in every flavor.

## Overlays without Angular

The controllers take a NativeScript view (or a function that builds one) instead of a component:

```ts
import { modalController, alertController } from 'ionative';
import { StackLayout, Label } from '@nativescript/core';

const content = new StackLayout();
content.addChild(Object.assign(new Label(), { text: 'Hello' }));

const modal = await modalController.create({ content, breakpoints: [0, 0.5, 1], initialBreakpoint: 0.5 });
await modal.present();

const alert = await alertController.create({ header: 'Saved', buttons: ['OK'] });
await alert.present();
```

In Vue or React, render your component to a native view with the framework's own helper (for example
NativeScript-Vue's `createNativeView`) and pass its root view as `content`.
