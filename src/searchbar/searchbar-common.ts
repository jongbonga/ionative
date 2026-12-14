import { CSSType, Property, SearchBar } from '@nativescript/core';
import { makeIonColorProperty } from '../common/ion-color';
import { toAutocorrect } from '../common/values';

export type IonSearchbarCancelButton = 'never' | 'focus' | 'always';

/**
 * Shared logic for `<IonSearchbar>`: Ionic's `placeholder`, `value`, `showCancelButton`, `debounce`, `color`,
 * and `ionInput` (debounced), `ionChange` (search key), `ionClear`, `ionCancel`, all with `detail.value`.
 */
@CSSType('IonSearchbar')
export abstract class IonSearchbarBase extends SearchBar {
  declare ionColor: string;
  declare placeholder: string;
  declare value: string;
  declare showCancelButton: IonSearchbarCancelButton;
  declare debounce: number;
  /** Ionic 9: a boolean, default false. */
  declare autocorrect: boolean;
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    super();
    this.cssClasses.add('ion-searchbar');
    this.on('textChange', () => {
      if (this.value === this.text) return;
      this.value = this.text;
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.emit('ionInput'), this.debounce || 0);
    });
  }

  onLoaded(): void {
    super.onLoaded();
    this.refreshIonStyle();
  }

  onUnloaded(): void {
    clearTimeout(this.timer);
    super.onUnloaded();
  }

  refreshIonStyle(): void {
    this.hint = this.placeholder ?? '';
    if (this.nativeViewProtected) this.applyNativeStyle();
  }

  protected emit(eventName: string) {
    const value = this.text ?? '';
    this.notify({ eventName, object: this, value, detail: { value } });
  }

  protected abstract applyNativeStyle(): void;
}

const refresh = (t: IonSearchbarBase) => t.refreshIonStyle();
new Property<IonSearchbarBase, string>({ name: 'placeholder', defaultValue: 'Search', valueChanged: refresh }).register(IonSearchbarBase);
new Property<IonSearchbarBase, string>({ name: 'value', defaultValue: '', valueChanged: (t, _, v) => t.text !== v && (t.text = v) }).register(IonSearchbarBase);
new Property<IonSearchbarBase, IonSearchbarCancelButton>({ name: 'showCancelButton', defaultValue: 'never', valueChanged: refresh }).register(IonSearchbarBase);
new Property<IonSearchbarBase, number>({ name: 'debounce', defaultValue: 0, valueConverter: (v) => +v }).register(IonSearchbarBase);
// NativeScript's SearchBar has no `autocorrect`, so Ionic's attribute is applied by each platform's native style.
new Property<IonSearchbarBase, boolean>({ name: 'autocorrect', defaultValue: false, valueConverter: toAutocorrect, valueChanged: refresh }).register(IonSearchbarBase);
makeIonColorProperty(IonSearchbarBase);
