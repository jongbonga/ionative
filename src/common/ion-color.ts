import { Property, type View } from '@nativescript/core';

/**
 * Ionic's `color` attribute ("primary", "danger", "#ff00aa"...).
 *
 * NativeScript views already have a `color` property meaning text color. Ionative views take it
 * over so templates read exactly like Ionic (`<IonButton color="danger">`). Text color is still
 * available through CSS / Tailwind (`class="text-white"`), which sets the style directly.
 */
export interface IonColorable extends View {
  ionColor: string;
  refreshIonStyle(): void;
}

export function makeIonColorProperty<T extends IonColorable>(ctor: Function) {
  const ionColorProperty = new Property<T, string>({
    name: 'ionColor',
    defaultValue: '',
    valueChanged: (target) => target.refreshIonStyle(),
  });
  ionColorProperty.register(ctor as any as new () => T);
  Object.defineProperty(ctor.prototype, 'color', {
    configurable: true,
    get(this: T) {
      return this.ionColor;
    },
    set(this: T, value: unknown) {
      this.ionColor = value == null ? '' : String(value);
    },
  });
  return ionColorProperty;
}
