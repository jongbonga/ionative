import { CSSType, GridLayout, Label, Property, View, booleanConverter } from '@nativescript/core';
import { makeIonColorProperty } from '../common/ion-color';

/** `<IonPickerColumnOption value="m">Medium</IonPickerColumnOption>`: one row of a picker column (not drawn itself). */
@CSSType('IonPickerColumnOption')
export class IonPickerColumnOption extends Label {
  value: any;
  disabled = false;
}

/**
 * Shared logic for `<IonPickerColumn [value] (ionChange)>`: one native wheel (UIPickerView / NumberPicker)
 * of `<IonPickerColumnOption>` rows. Fires `ionChange` with `detail.value` when the user settles on a row.
 */
@CSSType('IonPickerColumn')
export abstract class IonPickerColumnBase extends View {
  declare ionColor: string;
  declare value: any;
  declare disabled: boolean;
  readonly options: IonPickerColumnOption[] = [];

  _addChildFromBuilder(_name: string, value: any): void {
    if (!(value instanceof IonPickerColumnOption)) return;
    this.options.push(value);
    value.on('textChange', () => this.reload());
    this.reload();
  }

  _removeView(view: any): void {
    this.options.splice(this.options.indexOf(view) >>> 0, 1);
    this.reload();
  }

  get selectedIndex() {
    return Math.max(0, this.options.findIndex((o) => o.value === this.value));
  }

  /** The user settled on row `index`. */
  picked(index: number) {
    const option = this.options[index];
    if (!option || option.disabled || option.value === this.value) return;
    this.value = option.value;
    this.notify({ eventName: 'ionChange', object: this, value: option.value, detail: { value: option.value } } as any);
  }

  onLoaded() {
    super.onLoaded();
    this.refreshIonStyle();
  }

  /** Rebuild the native rows and select `value`. */
  abstract reload(): void;
  abstract refreshIonStyle(): void;
}
new Property<IonPickerColumnBase, any>({ name: 'value', valueChanged: (c) => c.reload() }).register(IonPickerColumnBase);
new Property<IonPickerColumnBase, boolean>({
  name: 'disabled',
  defaultValue: false,
  valueConverter: booleanConverter,
  valueChanged: (c, _o, v) => (c.isEnabled = !v),
}).register(IonPickerColumnBase);
makeIonColorProperty(IonPickerColumnBase);

/** `<IonPicker>`: Ionic 8's inline picker; its `<IonPickerColumn>` children sit side by side. */
@CSSType('IonPicker')
export class IonPicker extends GridLayout {
  constructor() {
    super();
    this.cssClasses.add('ion-picker');
  }

  _registerLayoutChild(child: View) {
    super._registerLayoutChild(child);
    const columns: View[] = [];
    this.eachChildView((c) => (columns.push(c as View), true));
    this.columns = columns.map(() => '*').join(', ');
    columns.forEach((c, i) => GridLayout.setColumn(c, i));
  }
}
