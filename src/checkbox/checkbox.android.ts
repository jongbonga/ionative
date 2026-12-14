import { View } from '@nativescript/core';
import { IonCheckboxBase } from './checkbox-common';
import { resolveIonColor } from '../common/color';
import { colorStates } from '../common/color-states';
import { materialContext } from '../common/material-context';
export * from './checkbox-common';

// Checked states and icon tints are newer than the bundled typings.
type MaterialCheckBox = any;
const MaterialCheckBox = () => (com.google.android.material as any).checkbox.MaterialCheckBox;

class CheckboxControl extends View {
  createNativeView(): any {
    const box = new (MaterialCheckBox())(materialContext(this._context));
    box.setMinWidth(0);
    box.setMinHeight(0);
    return box;
  }
}

/** Android: Material 3 MaterialCheckBox, including its indeterminate state. */
export class IonCheckbox extends IonCheckboxBase {
  private syncing = false;
  private defaultTint?: number;

  protected createControl() {
    const control = new CheckboxControl();
    control.on('loaded', () => {
      const box = control.nativeViewProtected as MaterialCheckBox;
      box.setOnCheckedChangeListener(
        new android.widget.CompoundButton.OnCheckedChangeListener({
          onCheckedChanged: (_, checked) => this.syncing || this.userChanged(checked),
        }),
      );
      this.syncChecked();
    });
    return control;
  }

  syncChecked() {
    const box = this.control.nativeViewProtected as MaterialCheckBox;
    if (!box) return;
    this.syncing = true;
    const M = MaterialCheckBox();
    box.setCheckedState(this.indeterminate ? M.STATE_INDETERMINATE : this.checked ? M.STATE_CHECKED : M.STATE_UNCHECKED);
    this.syncing = false;
  }

  protected applyNativeStyle(): void {
    const box = this.control.nativeViewProtected as MaterialCheckBox;
    const { base, contrast } = resolveIonColor(this, this.ionColor);
    this.defaultTint ??= box.getButtonTintList().getDefaultColor();
    const indeterminate = (com.google.android.material as any).R.attr.state_indeterminate as number;
    box.setButtonTintList(colorStates([indeterminate, base], [android.R.attr.state_checked, base], [0, this.defaultTint!]));
    box.setButtonIconTintList(colorStates([0, contrast]));
    box.setAlpha(this.isEnabled ? 1 : 0.38);
  }
}
