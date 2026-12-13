import { resolveIonColor, withAlpha } from '../common/color';
import { materialContext } from '../common/material-context';
import { IonRangeBase } from './range-common';
export * from './range-common';

const slider = () => (com.google.android.material as any).slider;

/** Android: Material's RangeSlider (one or two thumbs), with its value label as Ionic's `pin` and tick marks. */
export class IonRange extends IonRangeBase {
  private syncing = false;

  createNativeView() {
    const s = new (slider().RangeSlider)(materialContext(this._context));
    s.addOnChangeListener(
      new (slider().RangeSlider.OnChangeListener)({
        onValueChange: (view: any, _value: number, fromUser: boolean) => {
          if (!fromUser || this.syncing) return;
          const values = view.getValues();
          this.moved(values.get(0).floatValue(), values.size() > 1 ? values.get(1).floatValue() : undefined);
        },
      }),
    );
    s.addOnSliderTouchListener(
      new (slider().RangeSlider.OnSliderTouchListener)({
        // Material keeps the values sorted, so the touched (active) thumb's index is 0 for lower and 1 for upper.
        // The focused index still names the previous thumb at this point.
        onStartTrackingTouch: (view: any) => this.knobStart(view.getActiveThumbIndex() === 1 ? 'upper' : 'lower'),
        onStopTrackingTouch: () => this.knobEnd(),
      }),
    );
    return s;
  }

  initNativeView() {
    super.initNativeView();
    this.sync();
  }

  sync() {
    const s = this.nativeViewProtected;
    if (!s) return;
    this.syncing = true;
    s.setValueFrom(this.min);
    s.setValueTo(this.max);
    // Material needs (max - min) to be a multiple of the step; otherwise slide freely and round in `moved`.
    const steps = (this.max - this.min) / this.step;
    s.setStepSize(this.step > 0 && Math.abs(steps - Math.round(steps)) < 1e-6 ? this.step : 0);
    const values = new java.util.ArrayList<java.lang.Float>();
    values.add(java.lang.Float.valueOf(this.snap(this.lower)));
    if (this.dualKnobs) values.add(java.lang.Float.valueOf(this.snap(this.upper)));
    s.setValues(values);
    s.setLabelBehavior(this.pin ? 0 /* LABEL_FLOATING */ : 2 /* LABEL_GONE */);
    s.setTickVisible?.(this.ticks && this.snaps);
    this.syncing = false;
  }

  refreshIonStyle() {
    const s = this.nativeViewProtected;
    if (!s) return;
    const { base, contrast } = resolveIonColor(this, this.ionColor);
    const list = (c: any) => android.content.res.ColorStateList.valueOf(c.android);
    s.setTrackActiveTintList(list(base));
    s.setTrackInactiveTintList(list(withAlpha(base, 0.24)));
    s.setThumbTintList(list(base));
    s.setHaloTintList(list(withAlpha(base, 0.2)));
    s.setTickActiveTintList(list(withAlpha(contrast, 0.6)));
    s.setTickInactiveTintList(list(withAlpha(base, 0.6)));
    s.setAlpha(this.isEnabled ? 1 : 0.38);
  }
}
