# Installation

IONative needs a NativeScript 9 app (any flavor). Tailwind is optional but recommended.

```bash
npm install ionative
# optional, for the Tailwind classes
npm install -D @nativescript/tailwind tailwindcss
```

`ionicons` is installed with IONative and provides the icons.

## Styles

In `app.css` (or `app.scss`):

```css
@import 'tailwindcss';                     /* if you use Tailwind */
@import 'ionative/src/css/ionative.css';   /* --ion-color-* defaults, light and dark */
@import 'ionative/src/css/tailwind.css';   /* bg-primary, text-danger... from the same variables */
```

## Register the elements

::: code-group
```ts [Angular]
// main.ts
import { registerIonElements } from 'ionative/angular';
registerIonElements();

// in each standalone component
import { IonicNativeModule } from 'ionative/angular';
@Component({ imports: [NativeScriptCommonModule, IonicNativeModule], schemas: [NO_ERRORS_SCHEMA] })
```
```ts [Vue]
// app.ts
import { registerElement } from 'nativescript-vue';
import { ionElements } from 'ionative';

for (const [name, view] of Object.entries(ionElements)) registerElement(name, () => view);
```
```ts [React]
// app.ts
import { registerElement } from 'react-nativescript';
import { ionElements } from 'ionative';

for (const [name, view] of Object.entries(ionElements)) registerElement(name, () => view);
```
```ts [Svelte]
// app.ts
import { registerNativeViewElement } from '@nativescript-community/svelte-native/dom';
import { ionElements } from 'ionative';

for (const [name, view] of Object.entries(ionElements)) registerNativeViewElement(name, () => view);
```
```xml [Core XML]
<!-- No registration: declare the namespace on the page -->
<Page xmlns:ion="ionative">
  <ion:IonButton text="Save" color="success" tap="{{ save }}" />
</Page>
```
:::

`ionElements` maps both Ionic's kebab-case names (`ion-button`) and the class names (`IonButton`) to the views.

## Icons

Register the [Ionicons](https://ionic.io/ionicons) you use, exactly as in Ionic, so only those end up in your bundle:

```ts
import { addIcons } from 'ionative';
import { heart, settingsOutline } from 'ionicons/icons';

addIcons({ heart, settingsOutline });
```

`addAllIcons()` from `ionative/icons/all` registers every icon, for prototypes. See [Icon](/components/icon).

## First screen

```html
<ion-header>
  <ion-toolbar>
    <ion-title>Inbox</ion-title>
  </ion-toolbar>
</ion-header>
<ion-content>
  <ion-list inset="true">
    <ion-item button="true" (tap)="open()">
      <ion-label>Welcome</ion-label>
      <ion-note slot="end">now</ion-note>
    </ion-item>
  </ion-list>
</ion-content>
```

Next: [frameworks](./frameworks), or [theming](./theming).
