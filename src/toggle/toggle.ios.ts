import { Switch } from '@nativescript/core';
import { IonToggleBase } from './toggle-common';
import { resolveIonColor } from '../common/color';
export * from './toggle-common';

/** iOS: UISwitch, tinted with the Ionic color when on. */
export class IonToggle extends IonToggleBase {
  protected createControl() {
    return new Switch();
  }

  protected applyNativeStyle(): void {
    (this.control.nativeViewProtected as UISwitch).onTintColor = resolveIonColor(this, this.ionColor).base.ios;
  }
}
