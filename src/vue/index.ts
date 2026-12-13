import { registerElement } from 'nativescript-vue';
import { ionElements } from '../elements';
import { planRegistrations } from '../common/registration';

/**
 * Registers every IONative element with NativeScript Vue. Call once before `createApp(...).start()`:
 *
 *   import { registerIonElements } from 'ionative/vue';
 *   registerIonElements();
 *
 * Templates then use Ionic's names: `<ion-button color="danger" fill="outline" @tap="remove">`.
 */
export function registerIonElements() {
  for (const { name, view, meta } of planRegistrations(ionElements)) {
    // 4 = NSVViewFlags.LAYOUT_VIEW is not needed: children go through the view's `_addChildFromBuilder`.
    registerElement(name, () => view as any, meta.skipAddToDom ? { viewFlags: 1 /* SKIP_ADD_TO_DOM */ } : undefined);
  }
}

export { ionElements } from '../elements';
