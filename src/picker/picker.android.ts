import { materialContext } from '../common/material-context';
import { IonPickerColumnBase } from './picker-common';
export * from './picker-common';

/** Android: a NumberPicker (wheel) per column. */
export class IonPickerColumn extends IonPickerColumnBase {
  createNativeView() {
    const p = new android.widget.NumberPicker(materialContext(this._context));
    p.setWrapSelectorWheel(false);
    p.setDescendantFocusability(android.view.ViewGroup.FOCUS_BLOCK_DESCENDANTS);
    p.setOnScrollListener(
      new android.widget.NumberPicker.OnScrollListener({
        onScrollStateChange: (view, state) => {
          if (state === android.widget.NumberPicker.OnScrollListener.SCROLL_STATE_IDLE) this.settle(view.getValue());
        },
      }),
    );
    p.setOnValueChangedListener(
      new android.widget.NumberPicker.OnValueChangeListener({
        onValueChange: (view) => {
          // Taps on the rows above/below change the value without a scroll.
          if (!view.isPressed()) this.settle(view.getValue());
        },
      }),
    );
    return p;
  }

  initNativeView() {
    super.initNativeView();
    this.reload();
  }

  private settle(index: number) {
    if (this.options[index]?.disabled) this.nativeViewProtected.setValue(this.selectedIndex);
    else this.picked(index);
  }

  reload() {
    const p = this.nativeViewProtected as android.widget.NumberPicker;
    if (!p || !this.options.length) return;
    // setDisplayedValues must not be shorter than the current range: reset the range first.
    p.setDisplayedValues(null as any);
    p.setMinValue(0);
    p.setMaxValue(this.options.length - 1);
    p.setDisplayedValues(this.options.map((o) => o.text ?? '') as any);
    p.setValue(this.selectedIndex);
  }

  refreshIonStyle() {}
}
