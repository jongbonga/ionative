import { Utils } from '@nativescript/core';
import { IonSpinnerBase } from './spinner-common';
import { resolveIonColor } from '../common/color';
import { materialContext } from '../common/material-context';
export * from './spinner-common';

type Indicator = com.google.android.material.progressindicator.CircularProgressIndicator;

/** Android: Material 3 CircularProgressIndicator (Ionic's md default is this "circular" spinner). */
export class IonSpinner extends IonSpinnerBase {
  createNativeView(): any {
    const indicator = new com.google.android.material.progressindicator.CircularProgressIndicator(materialContext(this._context));
    indicator.setIndeterminate(true);
    return indicator;
  }

  protected applyNativeStyle(): void {
    const indicator = this.nativeViewProtected as Indicator;
    const colors = Array.create('int', 1);
    // Like Ionic (currentColor), an uncolored spinner takes the text color.
    colors[0] = this.ionColor || !this.style.color ? resolveIonColor(this, this.ionColor).base.android : this.style.color.android;
    indicator.setIndicatorColor(colors);
    indicator.setIndicatorSize(Utils.layout.toDevicePixels(this.small ? 20 : 28));
    indicator.setTrackThickness(Utils.layout.toDevicePixels(this.small ? 3 : 4));
    // Material can't freeze its indeterminate animation: paused shows a still arc instead.
    if (indicator.isIndeterminate() === this.paused) {
      indicator.setVisibility(android.view.View.INVISIBLE);
      indicator.setIndeterminate(!this.paused);
      indicator.setVisibility(android.view.View.VISIBLE);
    }
    if (this.paused) indicator.setProgressCompat(30, false);
  }
}
