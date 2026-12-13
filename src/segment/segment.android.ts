import { Color, Utils } from '@nativescript/core';
import { isEnabledProperty } from '@nativescript/core/ui/core/view';
import { IonSegmentBase } from './segment-common';
import { resolveIonColor, withAlpha } from '../common/color';
import { colorStates } from '../common/color-states';
import { materialContext } from '../common/material-context';
export * from './segment-common';

// MaterialButtonToggleGroup's listener interface and R are missing from the bundled typings.
const M = () => com.google.android.material as any;

/** Android: MaterialButtonToggleGroup of outlined MaterialButtons (Material's segmented button). */
export class IonSegment extends IonSegmentBase {
  private building = false;

  createNativeView(): any {
    const group = new (M().button.MaterialButtonToggleGroup)(materialContext(this._context));
    group.setSingleSelection(true);
    group.setSelectionRequired(true);
    group.addOnButtonCheckedListener(
      new (M().button.MaterialButtonToggleGroup.OnButtonCheckedListener)({
        onButtonChecked: (g: any, id: number, checked: boolean) => {
          if (!checked || this.building) return;
          for (let i = 0; i < g.getChildCount(); i++) if (g.getChildAt(i).getId() === id) this.userSelected(i);
        },
      }),
    );
    return group;
  }

  protected buildNative(): void {
    const group = this.nativeViewProtected as any;
    this.building = true;
    group.removeAllViews();
    for (const b of this.buttons) {
      const button = new (M().button.MaterialButton)(group.getContext(), null, M().R.attr.materialButtonOutlinedStyle);
      button.setId(android.view.View.generateViewId());
      button.setText(b.text ?? b.value ?? '');
      group.addView(button, new android.widget.LinearLayout.LayoutParams(0, -2, 1));
    }
    this.building = false;
    this.syncSelection();
    this.applyNativeStyle();
    this.requestLayout();
  }

  // The group's setEnabled re-enables every button, so enabling goes through applyNativeStyle.
  [isEnabledProperty.setNative]() {
    this.applyNativeStyle();
  }

  protected syncSelection(): void {
    const group = this.nativeViewProtected as any;
    const child = group.getChildAt(this.selectedIndex);
    this.building = true;
    if (child) group.check(child.getId());
    else group.clearChecked();
    this.building = false;
  }

  protected applyNativeStyle(): void {
    const group = this.nativeViewProtected as any;
    const { base } = resolveIonColor(this, this.ionColor);
    const checked = android.R.attr.state_checked;
    const onSurface = M().color.MaterialColors.getColor(group, M().R.attr.colorOnSurface) as number;
    for (let i = 0; i < group.getChildCount(); i++) {
      const button = group.getChildAt(i);
      button.setEnabled(this.isEnabled && !this.disabled && !this.buttons[i].disabled);
      button.setBackgroundTintList(colorStates([checked, withAlpha(base, 0.16)], [0, new Color(0, 0, 0, 0)]));
      button.setTextColor(colorStates([-android.R.attr.state_enabled, withAlpha(new Color(onSurface), 0.38)], [checked, base], [0, onSurface]));
      button.setRippleColor(colorStates([0, withAlpha(base, 0.2)]));
      button.setMinWidth(Utils.layout.toDevicePixels(48));
    }
  }
}
