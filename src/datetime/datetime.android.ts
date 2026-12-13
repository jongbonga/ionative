import { Utils } from '@nativescript/core';
import { isDarkMode } from '../common/theme';
import { resolveIonColor, withAlpha } from '../common/color';
import { materialContext } from '../common/material-context';
import { IonDatetimeBase, IonDatetimeButtonBase, IonDatetimePresentation, parseIso } from './datetime-common';

/** Button text in the device locale (V8 on Android has no Intl, so java.text formats it). */
function displayText(d: Date, presentation: IonDatetimePresentation) {
  const at = new java.util.Date(d.getTime());
  const date = presentation.startsWith('month') || presentation === 'year'
    ? new java.text.SimpleDateFormat('LLLL yyyy').format(at)
    : java.text.DateFormat.getDateInstance(java.text.DateFormat.MEDIUM).format(at);
  const time = java.text.DateFormat.getTimeInstance(java.text.DateFormat.SHORT).format(at);
  return presentation === 'time' ? time : presentation === 'date-time' || presentation === 'time-date' ? `${date} ${time}` : date;
}
export * from './datetime-common';

const M = () => com.google.android.material as any;
const dp = (v: number) => Utils.layout.toDevicePixels(v);

/**
 * Android: an inline DatePicker (calendar) for dates, a TimePicker (clock) for time, both stacked for
 * date-time, and month / year NumberPickers for month-year (Android has no inline month picker).
 */
export class IonDatetime extends IonDatetimeBase {
  private datePicker?: android.widget.DatePicker;
  private timePicker?: android.widget.TimePicker;
  private month?: android.widget.NumberPicker;
  private year?: android.widget.NumberPicker;
  private syncing = false;

  createNativeView() {
    const context = materialContext(this._context);
    const box = new android.widget.LinearLayout(context);
    box.setOrientation(android.widget.LinearLayout.VERTICAL);
    box.setGravity(android.view.Gravity.CENTER_HORIZONTAL);
    const p = this.presentation;
    if (p.startsWith('month') || p === 'year') {
      const row = new android.widget.LinearLayout(context);
      row.setGravity(android.view.Gravity.CENTER);
      this.month = new android.widget.NumberPicker(context);
      this.month.setMinValue(0);
      this.month.setMaxValue(11);
      // V8 on Android has no Intl month names, so take them from Java.
      const names = java.text.DateFormatSymbols.getInstance().getMonths();
      this.month.setDisplayedValues(Array.from({ length: 12 }, (_, m) => names[m]) as any);
      this.year = new android.widget.NumberPicker(context);
      this.year.setMinValue(1900);
      this.year.setMaxValue(2100);
      const listener = new android.widget.NumberPicker.OnValueChangeListener({ onValueChange: () => this.changed() });
      this.month.setOnValueChangedListener(listener);
      this.year.setOnValueChangedListener(listener);
      if (p !== 'year') row.addView(this.month);
      if (p !== 'month') row.addView(this.year);
      box.addView(row);
      return box;
    }
    if (p !== 'time') {
      this.datePicker = new android.widget.DatePicker(context);
      box.addView(this.datePicker);
    }
    if (p !== 'date') {
      this.timePicker = new android.widget.TimePicker(context);
      this.timePicker.setOnTimeChangedListener(new android.widget.TimePicker.OnTimeChangedListener({ onTimeChanged: () => this.changed() }));
      box.addView(this.timePicker);
    }
    return box;
  }

  initNativeView() {
    super.initNativeView();
    this.sync();
  }

  private changed() {
    if (this.syncing) return;
    const d = this.date;
    if (this.datePicker) d.setFullYear(this.datePicker.getYear(), this.datePicker.getMonth(), this.datePicker.getDayOfMonth());
    if (this.timePicker) d.setHours(this.timePicker.getHour(), this.timePicker.getMinute());
    if (this.month) d.setFullYear(this.year!.getValue(), this.month.getValue(), 1);
    this.picked(d);
  }

  sync() {
    const d = this.date;
    this.syncing = true;
    if (this.datePicker) {
      this.datePicker.init(d.getFullYear(), d.getMonth(), d.getDate(), new android.widget.DatePicker.OnDateChangedListener({ onDateChanged: () => this.changed() }));
      const min = parseIso(this.min), max = parseIso(this.max);
      if (min) this.datePicker.setMinDate(min.getTime());
      if (max) this.datePicker.setMaxDate(max.getTime());
    }
    if (this.timePicker) {
      this.timePicker.setHour(d.getHours());
      this.timePicker.setMinute(d.getMinutes());
    }
    if (this.month) {
      this.month.setValue(d.getMonth());
      this.year!.setValue(d.getFullYear());
    }
    // `disabled` on the container does not reach the pickers inside it.
    for (const picker of [this.datePicker, this.timePicker, this.month, this.year]) picker?.setEnabled(this.isEnabled);
    (this.nativeViewProtected as android.view.View)?.setAlpha(this.isEnabled ? 1 : 0.38);
    this.syncing = false;
  }

  refreshIonStyle() {}
}

/** Android: a tonal MaterialButton that opens the date dialog, then the time dialog for date-time. */
export class IonDatetimeButton extends IonDatetimeButtonBase {
  createNativeView() {
    const button = new (M().button.MaterialButton)(materialContext(this._context));
    button.setAllCaps(false);
    button.setOnClickListener(new android.view.View.OnClickListener({ onClick: () => this.open() }));
    return button;
  }

  sync() {
    const dt = this.linked;
    const button = this.nativeViewProtected;
    if (!dt || !button) return;
    button.setText(displayText(dt.date, dt.presentation));
    const { base } = resolveIonColor(dt, dt.ionColor);
    button.setBackgroundTintList(android.content.res.ColorStateList.valueOf(withAlpha(base, 0.12).android));
    button.setTextColor(base.android);
    button.setInsetTop(0);
    button.setInsetBottom(0);
    button.setMinHeight(dp(40));
  }

  /**
   * Platform DatePickerDialog / TimePickerDialog: MaterialDatePicker needs the app theme itself to be
   * MaterialComponents, which NativeScript's AppCompat AppTheme is not.
   */
  private open() {
    // The platform dialog theme for the current appearance (a fixed Light theme stayed white in dark mode).
    const dialogTheme = () => (isDarkMode() ? android.R.style.Theme_Material_Dialog : android.R.style.Theme_Material_Light_Dialog);
    const dt = this.linked;
    if (!dt) return;
    const date = dt.date;
    const pickTime = () =>
      new android.app.TimePickerDialog(
        this._context,
        dialogTheme(),
        new android.app.TimePickerDialog.OnTimeSetListener({
          onTimeSet: (_v, hour, minute) => {
            date.setHours(hour, minute);
            dt.picked(date);
          },
        }),
        date.getHours(),
        date.getMinutes(),
        android.text.format.DateFormat.is24HourFormat(this._context),
      ).show();
    if (dt.presentation === 'time') return pickTime();
    const dialog = new android.app.DatePickerDialog(
      this._context,
      dialogTheme(),
      new android.app.DatePickerDialog.OnDateSetListener({
        onDateSet: (_v, y, m, d) => {
          date.setFullYear(y, m, d);
          if (dt.presentation === 'date-time' || dt.presentation === 'time-date') pickTime();
          else dt.picked(date);
        },
      }),
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
    );
    const min = parseIso(dt.min), max = parseIso(dt.max);
    if (min) dialog.getDatePicker().setMinDate(min.getTime());
    if (max) dialog.getDatePicker().setMaxDate(max.getTime());
    dialog.show();
  }
}
