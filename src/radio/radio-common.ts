import { CSSType, Property, StackLayout, View, booleanConverter } from '@nativescript/core';
import { makeIonColorProperty } from '../common/ion-color';
import { LabeledControl } from '../common/labeled-control';

/**
 * Shared logic for `<IonRadio value="a">Label</IonRadio>`: picked by tapping the row, checked when it
 * matches its `<IonRadioGroup>`'s value. `disabled`, `color`, `labelPlacement` as in Ionic.
 */
@CSSType('IonRadio')
export abstract class IonRadioBase extends LabeledControl<View> {
  value: any;

  constructor() {
    super();
    this.cssClasses.add('ion-radio');
    this.on('tap', () => this.pick());
  }

  get group(): IonRadioGroup | undefined {
    let p = this.parent;
    while (p && !(p instanceof IonRadioGroup)) p = p.parent;
    return p as IonRadioGroup | undefined;
  }

  onLoaded() {
    super.onLoaded();
    this.checked = this.group ? this.group.value === this.value : this.checked;
  }

  protected pick() {
    if (this.isEnabled) this.group?.picked(this.value);
  }
}
makeIonColorProperty(IonRadioBase);

/**
 * `<IonRadioGroup [value]="x" (ionChange)>`: holds the selected radio's value. Fires `ionChange` with
 * `detail.value` when the user picks; `allowEmptySelection` lets a second tap clear it, like Ionic.
 */
@CSSType('IonRadioGroup')
export class IonRadioGroup extends StackLayout {
  declare value: any;
  declare allowEmptySelection: boolean;

  picked(value: any) {
    const next = this.allowEmptySelection && value === this.value ? undefined : value;
    if (next === this.value) return;
    this.value = next;
    this.notify({ eventName: 'ionChange', object: this, value: next, detail: { value: next } } as any);
  }

  /** Checks the radio whose value matches. */
  refresh() {
    const visit = (v: View) => {
      if (v instanceof IonRadioBase) v.checked = v.value === this.value;
      v.eachChildView((c) => (visit(c as View), true));
    };
    visit(this);
  }

  onLoaded() {
    super.onLoaded();
    this.refresh();
  }
}
new Property<IonRadioGroup, any>({ name: 'value', valueChanged: (g) => g.refresh() }).register(IonRadioGroup);
new Property<IonRadioGroup, boolean>({ name: 'allowEmptySelection', defaultValue: false, valueConverter: booleanConverter }).register(IonRadioGroup);
