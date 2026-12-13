import { registerElement } from 'react-nativescript';
import type { NativeScriptProps } from 'react-nativescript';
import { ionElements } from '../elements';
import { planRegistrations } from '../common/registration';

/**
 * Registers every IONative element with React NativeScript. Call once before `start(<App />)`:
 *
 *   import { registerIonElements } from 'ionative/react';
 *   registerIonElements();
 *
 * JSX tags use camelCase, as for built-in elements: `<ionButton color="danger" fill="outline" onTap={remove} />`.
 */
export function registerIonElements() {
  for (const { name, view, meta } of planRegistrations(ionElements)) {
    registerElement(name, () => view as any, meta.skipAddToDom ? { viewFlags: 1 /* SKIP_ADD_TO_DOM */ } : undefined);
  }
}

type Pascal = Extract<keyof typeof ionElements, `Ion${string}`>;
type Tag<K extends Pascal> = NativeScriptProps<Partial<Omit<InstanceType<(typeof ionElements)[K]>, 'color' | 'children'>> & { color?: string }, InstanceType<(typeof ionElements)[K]>>;

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements extends IonIntrinsicElements {}
  }
}

// React 19 types look tags up on `React.JSX`; React 18 types and react-nativescript use the global one above.
declare module 'react' {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements extends IonIntrinsicElements {}
  }
}

export type IonIntrinsicElements = { [K in Pascal as Uncapitalize<K>]: Tag<K> };

export { ionElements } from '../elements';
