import { View } from '@nativescript/core';
import { IonCheckboxBase } from './checkbox-common';
import { resolveIonColor } from '../common/color';
export * from './checkbox-common';

/** UIKit has no checkbox: a button drawing Ionic's ios-mode circle with SF Symbols. */
class CheckboxControl extends View {
  createNativeView(): any {
    const button = UIButton.buttonWithType(UIButtonType.Custom);
    button.setPreferredSymbolConfigurationForImageInState(
      UIImageSymbolConfiguration.configurationWithPointSizeWeight(24, UIImageSymbolWeight.Regular),
      UIControlState.Normal,
    );
    return button;
  }
}

/** iOS: checkmark.circle.fill / minus.circle.fill / circle, like Ionic's ios checkbox. */
export class IonCheckbox extends IonCheckboxBase {
  protected createControl() {
    const control = new CheckboxControl();
    control.on('tap', () => this.isEnabled && this.userChanged(!this.checked));
    return control;
  }

  syncChecked() {
    this.refreshIonStyle();
  }

  protected applyNativeStyle(): void {
    const button = this.control.nativeViewProtected as UIButton;
    const on = this.checked || this.indeterminate;
    const symbol = this.indeterminate ? 'minus.circle.fill' : this.checked ? 'checkmark.circle.fill' : 'circle';
    button.setImageForState(UIImage.systemImageNamed(symbol), UIControlState.Normal);
    button.tintColor = on ? resolveIonColor(this, this.ionColor).base.ios : UIColor.systemGray3Color;
    button.alpha = this.isEnabled ? 1 : 0.3;
    // VoiceOver: a button named by the label, selected when checked, "mixed" when indeterminate.
    button.isAccessibilityElement = true;
    button.accessibilityLabel = this.accessibilityLabel || this.text || (null as any);
    button.accessibilityValue = this.indeterminate ? 'mixed' : (null as any);
    button.accessibilityTraits = UIAccessibilityTraitButton | (this.checked ? UIAccessibilityTraitSelected : 0) | (this.isEnabled ? 0 : UIAccessibilityTraitNotEnabled);
  }
}
