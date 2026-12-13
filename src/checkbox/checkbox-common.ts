import { CSSType, Property, booleanConverter, type View } from '@nativescript/core';
import { makeIonColorProperty } from '../common/ion-color';
import { LabeledControl } from '../common/labeled-control';

/** Shared logic for `<IonCheckbox>`: Ionic's `checked`, `indeterminate`, `disabled`, `color`, `labelPlacement`, `ionChange`. */
@CSSType('IonCheckbox')
export abstract class IonCheckboxBase extends LabeledControl<View> {
  declare indeterminate: boolean;

  constructor() {
    super();
    this.cssClasses.add('ion-checkbox');
  }

  /** Like Ionic, a user change clears `indeterminate`. */
  protected userChanged(checked: boolean) {
    this.indeterminate = false;
    super.userChanged(checked);
  }
}

makeIonColorProperty(IonCheckboxBase);
new Property<IonCheckboxBase, boolean>({
  name: 'indeterminate',
  defaultValue: false,
  valueConverter: booleanConverter,
  valueChanged: (t) => t.syncChecked(),
}).register(IonCheckboxBase);
