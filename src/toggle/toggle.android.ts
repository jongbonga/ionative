import { Switch } from '@nativescript/core';
import { IonToggleBase } from './toggle-common';
import { resolveIonColor } from '../common/color';
import { colorStates } from '../common/color-states';
import { materialContext } from '../common/material-context';
export * from './toggle-common';

// MaterialSwitch (Material 3) is newer than the bundled typings.
type MaterialSwitch = android.widget.CompoundButton & Record<string, any>;

/** A NativeScript Switch backed by Material 3's MaterialSwitch. */
class MaterialSwitchView extends Switch {
  createNativeView(): any {
    return new (com.google.android.material as any).materialswitch.MaterialSwitch(materialContext(this._context));
  }
}

/** Android: Material 3 MaterialSwitch; the Ionic color fills the track when on. */
export class IonToggle extends IonToggleBase {
  private defaults?: { track: number; thumb: number };

  protected createControl() {
    return new MaterialSwitchView();
  }

  protected applyNativeStyle(): void {
    const sw = this.control.nativeViewProtected as MaterialSwitch;
    const { base, contrast } = resolveIonColor(this, this.ionColor);
    this.defaults ??= {
      track: sw.getTrackTintList().getColorForState(Array.create('int', 0), 0),
      thumb: sw.getThumbTintList().getColorForState(Array.create('int', 0), 0),
    };
    const checked = android.R.attr.state_checked;
    sw.setTrackTintList(colorStates([checked, base], [0, this.defaults.track]));
    sw.setThumbTintList(colorStates([checked, contrast], [0, this.defaults.thumb]));
    sw.setAlpha(this.isEnabled ? 1 : 0.38);
  }
}
