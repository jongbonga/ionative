import { CSSType, Switch, colorProperty } from '@nativescript/core';
import { makeIonColorProperty } from '../common/ion-color';
import { LabeledControl } from '../common/labeled-control';

/** Shared logic for `<IonToggle>`: Ionic's `checked`, `disabled`, `color`, `labelPlacement`, `ionChange`. */
@CSSType('IonToggle')
export abstract class IonToggleBase extends LabeledControl<Switch> {
  private syncing = false;

  constructor() {
    super();
    this.cssClasses.add('ion-toggle');
    // The Ionic color owns the switch: inherited CSS `color` must not tint its thumb.
    (this.control as any)[colorProperty.setNative] = () => {};
    this.control.on('checkedChange', () => this.syncing || this.userChanged(this.control.checked));
  }

  syncChecked() {
    this.syncing = true;
    this.control.checked = this.checked;
    this.syncing = false;
  }
}

makeIonColorProperty(IonToggleBase);
