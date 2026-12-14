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
    const toggle = this.control.nativeViewProtected as UISwitch;
    toggle.onTintColor = resolveIonColor(this, this.ionColor).base.ios;
    toggle.accessibilityLabel = this.accessibilityLabel || this.text || (null as any);
  }
}
