# Framework support

IONative's views are plain NativeScript views, so any NativeScript flavor can use them. Each flavor needs the elements registered once.

| Flavor | Entry point | Status |
| --- | --- | --- |
| NativeScript Angular 20 to 22 | `ionative/angular` | Built and run on iOS and Android (demo app). Controllers, declarative overlays, router tabs, virtual list. |
| NativeScript Core (XML) | `ionative`, `xmlns:ion="ionative"` | Type-checked, used by the proof of concept. |
| NativeScript Vue 3 (`nativescript-vue` 3.1) | `ionative/vue` | Registration and typings written and type-checked. **Not yet run on a device.** |
| React NativeScript 5 | `ionative/react` | Registration and typings written and type-checked. **Not yet run on a device.** |
| Solid, Svelte | none | Not planned. |

## Vue

```ts
import { createApp } from 'nativescript-vue';
import { registerIonElements } from 'ionative/vue';

registerIonElements();
createApp(App).start();
```

```vue
<template>
  <Page>
    <ion-button color="danger" fill="outline" text="Delete" @tap="remove" />
  </Page>
</template>
```

## React

```tsx
import { start } from 'react-nativescript';
import { registerIonElements } from 'ionative/react';

registerIonElements();
start(<App />);

// <ionButton color="danger" fill="outline" text="Delete" onTap={remove} />
```

JSX tags are camelCase (`ionButton`), like React NativeScript's built-ins. `ionative/react` augments `JSX.IntrinsicElements` (global and `React.JSX`) so props are type-checked.

## Things worth knowing

- **One spelling per element.** NativeScript Vue and React NativeScript normalize tag names (dashes removed, lower-cased), so `ion-button` and `IonButton` are the same tag and registering both throws. `ionElements` lists both spellings for Angular, which allows it; `planRegistrations` (src/common/registration.ts, unit tested) keeps one per normalized name.
- **Header, toolbar and menu attach to the page**, not to their parent, in every flavor (`SKIP_ADD_TO_DOM` in Vue and React, `skipAddToDom` in Angular).
- **`color`** is Ionic's color (`primary`, `#ff00aa`), not a text color, in every flavor.
- **Peer ranges.** `react-nativescript` 5.0.0 declares `@nativescript/core ^8.3.5` and `react ^18.2.0`; IONative needs `@nativescript/core` 9. Expect a peer warning, and an `overrides` entry for `@nativescript/core` until react-nativescript publishes a 9-compatible release. This has not been tried at runtime.
- **`nativescript-vue` 3.1.3** declares `@nativescript/core >=8.9.0`, which covers 9.
- Angular-only today: modal/popover/alert/toast controllers wrapping framework components (`ModalController`, `<ion-modal [isOpen]>`), `ion-virtual-list`'s template, router-driven tabs. The plain controllers (`modalController.create({ content })`) work from any flavor.

## Still to do

1. Run the demo for Vue and React on both simulators (needs the Mac).
2. Vue and React wrappers for declarative overlays and `ion-virtual-list`.
3. Router-driven tabs for Vue Router and React Router.
