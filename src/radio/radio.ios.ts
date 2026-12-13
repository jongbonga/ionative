import { View } from '@nativescript/core';
import { resolveIonColor } from '../common/color';
import { IonRadioBase } from './radio-common';
export * from './radio-common';

/** The checkmark Ionic's ios-mode radio shows on the selected row. */
class Checkmark extends View {
  createNativeView(): any {
    const view = UIImageView.alloc().initWithImage(
      UIImage.systemImageNamedWithConfiguration('checkmark', UIImageSymbolConfiguration.configurationWithPointSizeWeight(17, UIImageSymbolWeight.Semibold)),
    );
    view.contentMode = UIViewContentMode.Center;
    return view;
  }
}

/** iOS: like Ionic's ios mode, a checkmark at the end of the selected row (UITableViewCell style). */
export class IonRadio extends IonRadioBase {
  protected createControl() {
    const mark = new Checkmark();
    mark.width = 24;
    mark.height = 24;
    return mark;
  }

  syncChecked() {
    this.refreshIonStyle();
  }

  protected applyNativeStyle(): void {
    const view = this.control.nativeViewProtected as UIImageView;
    view.tintColor = resolveIonColor(this, this.ionColor).base.ios;
    view.alpha = this.checked ? (this.isEnabled ? 1 : 0.3) : 0;
    this.opacity = this.isEnabled ? 1 : 0.5;
    // VoiceOver: the whole row is one button, selected when it is the group's value (the checkmark alone says nothing).
    const row = this.nativeViewProtected as UIView | undefined;
    if (row) {
      row.isAccessibilityElement = true;
      row.accessibilityLabel = this.accessibilityLabel || this.text || (null as any);
      row.accessibilityTraits = UIAccessibilityTraitButton | (this.checked ? UIAccessibilityTraitSelected : 0) | (this.isEnabled ? 0 : UIAccessibilityTraitNotEnabled);
    }
  }
}
