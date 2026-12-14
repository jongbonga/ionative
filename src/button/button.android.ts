import { Color, Utils } from '@nativescript/core';
import { IonButtonBase } from './button-common';
import { resolveIonColor, withAlpha } from '../common/color';
import { materialContext } from '../common/material-context';
export * from './button-common';

/** Ionic `md` mode font sizes, in sp. */
const TEXT_SIZE = { small: 13, default: 14, large: 20 } as const;

/**
 * Android: a real Material Components MaterialButton (ripple, elevation, state layers).
 * solid → filled, outline → stroked, clear → text button.
 */
export class IonButton extends IonButtonBase {
  createNativeView(): any {
    return new com.google.android.material.button.MaterialButton(materialContext(this._context));
  }

  protected applyNativeStyle(): void {
    const button = this.nativeViewProtected as unknown as com.google.android.material.button.MaterialButton;
    const { base, contrast } = resolveIonColor(this, this.ionColor);
    const dp = (v: number) => Utils.layout.toDevicePixels(v);
    const csl = (c: Color) => android.content.res.ColorStateList.valueOf(c.android);
    const filled = this.isFilled;

    button.setBackgroundTintList(csl(filled ? base : new Color('transparent')));
    button.setTextColor(filled ? contrast.android : base.android);
    button.setRippleColor(csl(withAlpha(filled ? contrast : base, 0.2)));
    button.setStrokeColor(csl(base));
    button.setStrokeWidth(this.fill === 'outline' ? dp(1) : 0);
    button.setElevation(filled ? dp(2) : 0);
    button.setCornerRadius(this.shape === 'round' ? dp(999) : this.expand === 'full' ? 0 : dp(4));
    button.setTextSize(android.util.TypedValue.COMPLEX_UNIT_SP, TEXT_SIZE[this.size] ?? TEXT_SIZE.default);
    button.setAllCaps(true);
    // Ionic dims disabled buttons; a single-color tint list has no disabled state.
    button.setAlpha(this.isEnabled ? 1 : 0.5);
  }
}
