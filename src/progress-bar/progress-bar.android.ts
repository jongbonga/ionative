import { IonProgressBarBase } from './progress-bar-common';
import { resolveIonColor, withAlpha } from '../common/color';
import { materialContext } from '../common/material-context';
export * from './progress-bar-common';

const MAX = 1000;
type Indicator = com.google.android.material.progressindicator.LinearProgressIndicator;

/** Android: Material Components LinearProgressIndicator (determinate + indeterminate). */
export class IonProgressBar extends IonProgressBarBase {
  createNativeView(): any {
    const indicator = new com.google.android.material.progressindicator.LinearProgressIndicator(materialContext(this._context));
    indicator.setMax(MAX);
    return indicator;
  }

  protected applyNativeStyle(): void {
    const indicator = this.nativeViewProtected as unknown as Indicator;
    const { base } = resolveIonColor(this, this.ionColor);
    const colors = Array.create('int', 1);
    colors[0] = base.android;
    indicator.setIndicatorColor(colors);
    indicator.setTrackColor(withAlpha(base, 0.2).android);

    const indeterminate = this.type === 'indeterminate';
    if (indicator.isIndeterminate() !== indeterminate) {
      // Material requires the indicator to be hidden while switching modes.
      indicator.setVisibility(android.view.View.INVISIBLE);
      indicator.setIndeterminate(indeterminate);
      indicator.setVisibility(android.view.View.VISIBLE);
    }
    if (!indeterminate) indicator.setProgressCompat(Math.round(this.clampedValue * MAX), true);
  }
}
