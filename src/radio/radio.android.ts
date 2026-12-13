import { View } from '@nativescript/core';
import { resolveIonColor } from '../common/color';
import { colorStates } from '../common/color-states';
import { materialContext } from '../common/material-context';
import { IonRadioBase } from './radio-common';
export * from './radio-common';

class RadioButtonView extends View {
  createNativeView(): any {
    const button = new (com.google.android.material as any).radiobutton.MaterialRadioButton(materialContext(this._context));
    button.setMinWidth(0);
    button.setMinimumWidth(0);
    return button;
  }
}

/** Android: Material's MaterialRadioButton, tinted with the Ionic color. */
export class IonRadio extends IonRadioBase {
  private syncing = false;

  protected createControl() {
    const control = new RadioButtonView();
    control.on('loaded', () => {
      const button = control.nativeViewProtected as android.widget.RadioButton;
      button.setOnCheckedChangeListener(
        new android.widget.CompoundButton.OnCheckedChangeListener({
          onCheckedChanged: (_b, on) => {
            if (this.syncing) return;
            if (on) this.pick();
            this.syncChecked();
          },
        }),
      );
      this.syncChecked();
    });
    return control;
  }

  syncChecked() {
    const button = this.control.nativeViewProtected as android.widget.RadioButton;
    if (!button) return;
    this.syncing = true;
    button.setChecked(!!this.checked);
    this.syncing = false;
  }

  protected applyNativeStyle(): void {
    const button = this.control.nativeViewProtected as android.widget.RadioButton;
    const { base } = resolveIonColor(this, this.ionColor);
    // The theme's unchecked color (follows light / dark), as Material's own radio uses.
    const M = com.google.android.material as any;
    const onSurfaceVariant = M.color.MaterialColors.getColor(button.getContext(), M.R.attr.colorOnSurfaceVariant, android.graphics.Color.GRAY) as number;
    button.setButtonTintList(colorStates([android.R.attr.state_checked, base], [0, onSurfaceVariant]));
    button.setEnabled(this.isEnabled);
  }
}
