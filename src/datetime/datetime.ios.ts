import { Utils } from '@nativescript/core';
import { resolveIonColor } from '../common/color';
import { IonDatetimeBase, IonDatetimeButtonBase, parseIso, type IonDatetimePresentation } from './datetime-common';
export * from './datetime-common';

@NativeClass()
class PickerTarget extends NSObject {
  static ObjCExposedMethods = { changed: { returns: interop.types.void, params: [UIDatePicker] } };
  owner?: WeakRef<{ changed(d: Date): void }>;
  changed(p: UIDatePicker) {
    this.owner?.deref()?.changed(p.date as unknown as Date);
  }
}

const mode = (p: IonDatetimePresentation) =>
  p === 'time' ? UIDatePickerMode.Time : p === 'date' ? UIDatePickerMode.Date : p.startsWith('month') || p === 'year' ? UIDatePickerMode.YearAndMonth : UIDatePickerMode.DateAndTime;

function configure(picker: UIDatePicker, dt: IonDatetimeBase, style: UIDatePickerStyle) {
  picker.datePickerMode = mode(dt.presentation);
  // Month/year and time pickers are wheels (as in Ionic); dates use the inline calendar.
  picker.preferredDatePickerStyle = picker.datePickerMode === UIDatePickerMode.YearAndMonth ? UIDatePickerStyle.Wheels : picker.datePickerMode === UIDatePickerMode.Time && style === UIDatePickerStyle.Inline ? UIDatePickerStyle.Wheels : style;
  picker.minimumDate = (parseIso(dt.min) as any) ?? null;
  picker.maximumDate = (parseIso(dt.max) as any) ?? null;
  picker.date = dt.date as any;
  picker.tintColor = resolveIonColor(dt, dt.ionColor).base.ios;
}

function picker(owner: { changed(d: Date): void }) {
  const p = UIDatePicker.new();
  const target = PickerTarget.new() as PickerTarget;
  target.owner = new WeakRef(owner);
  p.addTargetActionForControlEvents(target, 'changed', UIControlEvents.ValueChanged);
  return [p, target] as const;
}

/** iOS: an inline UIDatePicker (calendar for dates, wheels for time and month-year). */
export class IonDatetime extends IonDatetimeBase {
  private target?: PickerTarget;

  createNativeView() {
    const [p, target] = picker(this);
    this.target = target;
    return p;
  }

  initNativeView() {
    super.initNativeView();
    this.sync();
  }

  changed(d: Date) {
    this.picked(d);
  }

  // The inline picker reports a short fitting size (it clips the time row): use its intrinsic height.
  onMeasure(widthMeasureSpec: number, heightMeasureSpec: number) {
    const picker = this.nativeViewProtected as UIDatePicker;
    const width = Utils.layout.getMeasureSpecSize(widthMeasureSpec);
    const fit = picker.systemLayoutSizeFittingSizeWithHorizontalFittingPriorityVerticalFittingPriority(
      CGSizeMake(Utils.layout.toDeviceIndependentPixels(width), 0), 1000, 50);
    const height = Math.max(fit.height, picker.intrinsicContentSize.height);
    this.setMeasuredDimension(width, Utils.layout.toDevicePixels(height));
  }

  sync() {
    configure(this.nativeViewProtected, this, UIDatePickerStyle.Inline);
  }

  refreshIonStyle() {
    if (this.nativeViewProtected) (this.nativeViewProtected as UIDatePicker).tintColor = resolveIonColor(this, this.ionColor).base.ios;
  }
}

/** iOS: UIKit's own datetime button, a compact UIDatePicker. */
export class IonDatetimeButton extends IonDatetimeButtonBase {
  private target?: PickerTarget;

  createNativeView() {
    const [p, target] = picker(this);
    this.target = target;
    return p;
  }

  changed(d: Date) {
    this.linked?.picked(d);
  }

  sync() {
    const dt = this.linked;
    if (dt && this.nativeViewProtected) configure(this.nativeViewProtected, dt, UIDatePickerStyle.Compact);
  }
}
