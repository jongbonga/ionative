import { iconSvg } from '../icon/icon-common';
import { ioniconImage } from '../icon/icon-render';
import { Application, Utils } from '@nativescript/core';
import { IonOverlay, deferUntil, toButtons, type IonOverlayButton, type IonOverlayClose } from '../common/overlay';
import { resolveIonColor } from '../common/color';
import { materialContext } from '../common/material-context';
import { alertValues, dismissAfter, type ActionSheetOptions, type AlertOptions, type LoadingOptions, type ToastOptions } from './overlay-common';
export * from './overlay-common';

// Material's dialog, snackbar and R classes are missing from the bundled typings.
const M = () => com.google.android.material as any;
const dp = (v: number) => Utils.layout.toDevicePixels(v);
type Activity = android.app.Activity;
const foreground = () => (Application.android.foregroundActivity ?? null) as Activity | null;
const themed = (activity: Activity) => materialContext(activity as unknown as android.content.Context);

/**
 * Runs a presenter with the foreground activity. With the app in the background there is none (an overlay
 * presented after a network call, say): the overlay then waits for the next activity to resume instead of crashing.
 */
function withActivity<O>(present: (overlay: IonOverlay<O>, activity: Activity) => IonOverlayClose) {
  return (overlay: IonOverlay<O>): IonOverlayClose => {
    const current = foreground();
    if (current) return present(overlay, current);
    return deferUntil(
      (run) => {
        const onResume = () => {
          const activity = foreground();
          if (!activity) return;
          Application.android.off('activityResumed', onResume);
          run(() => present(overlay, activity));
        };
        Application.android.on('activityResumed', onResume);
        return () => Application.android.off('activityResumed', onResume);
      },
      () => overlay.finish(),
    );
  };
}
const themeColor = (context: android.content.Context, attr: number) => M().color.MaterialColors.getColor(context, attr, 0) as number;
const ionColor = (name: string) => resolveIonColor(Application.getRootView(), name);

/** The top system bar inset, through WindowInsetsCompat (getSystemWindowInsetTop is deprecated). */
function statusBarInset(view: android.view.View): number {
  const X = androidx.core.view as any;
  const insets = X.ViewCompat.getRootWindowInsets(view);
  return insets?.getInsets(X.WindowInsetsCompat.Type.systemBars()).top ?? 0;
}

/** An overlay button's or toast's Ionicon (`icon`), tinted. */
function iconDrawable(_context: android.content.Context, icon: string | undefined, tint: number) {
  const svg = iconSvg(icon);
  if (!svg) return null;
  const drawable = ioniconImage(svg, 24);
  drawable.setTint(tint);
  drawable.setBounds(0, 0, dp(24), dp(24));
  return drawable;
}

function text(context: android.content.Context, value: string, sizeSp: number, color: number) {
  const view = new android.widget.TextView(context);
  view.setText(value);
  view.setTextSize(sizeSp);
  view.setTextColor(color);
  return view;
}

/** MaterialAlertDialogBuilder. Buttons: `cancel` role → negative, the last other → positive, one more → neutral. */
function presentAlert(overlay: IonOverlay<AlertOptions>, activity: Activity): IonOverlayClose {
  const o = overlay.options;
  const context = themed(activity);
  const inputs = o.inputs ?? [];
  const choices = ['radio', 'checkbox'].includes(inputs[0]?.type!);
  const checked = inputs.map((i) => !!i.checked);
  const message = [o.subHeader, o.message].filter(Boolean).join('\n\n');
  const builder = new (M().dialog.MaterialAlertDialogBuilder)(context);
  builder.setCancelable(o.backdropDismiss !== false);

  if (choices && message) {
    // A dialog shows either a message or a list; put the message under the title instead.
    const title = new android.widget.LinearLayout(context);
    title.setOrientation(android.widget.LinearLayout.VERTICAL);
    title.setPadding(dp(24), dp(24), dp(24), dp(8));
    if (o.header) title.addView(text(context, o.header, 24, themeColor(context, M().R.attr.colorOnSurface)));
    const body = text(context, message, 14, themeColor(context, M().R.attr.colorOnSurfaceVariant));
    body.setPadding(0, dp(12), 0, 0);
    title.addView(body);
    builder.setCustomTitle(title);
  } else {
    if (o.header) builder.setTitle(o.header);
    if (message) builder.setMessage(message);
  }

  const labels = Array.create('java.lang.CharSequence', inputs.length);
  inputs.forEach((input, i) => (labels[i] = input.label ?? String(input.value ?? '')));
  if (inputs[0]?.type === 'radio') {
    builder.setSingleChoiceItems(labels, checked.indexOf(true), new android.content.DialogInterface.OnClickListener({
      onClick: (_, which) => {
        checked.fill(false);
        checked[which] = true;
      },
    }));
  } else if (inputs[0]?.type === 'checkbox') {
    const initial = Array.create('boolean', inputs.length);
    checked.forEach((c, i) => (initial[i] = c));
    builder.setMultiChoiceItems(labels, initial, new android.content.DialogInterface.OnMultiChoiceClickListener({ onClick: (_, which, on) => (checked[which] = on) }));
  }

  const edits: android.widget.EditText[] = [];
  if (!choices && inputs.length) {
    const form = new android.widget.LinearLayout(context);
    form.setOrientation(android.widget.LinearLayout.VERTICAL);
    form.setPadding(dp(24), dp(8), dp(24), 0);
    const types: Record<string, number> = { number: 0x2002, email: 0x21, password: 0x81, tel: 0x3, url: 0x11, textarea: 0x20001 };
    for (const input of inputs) {
      const layout = new (M().textfield.TextInputLayout)(context);
      const edit = new (M().textfield.TextInputEditText)(layout.getContext());
      edit.setInputType(types[input.type!] ?? 1);
      edit.setTypeface(android.graphics.Typeface.DEFAULT);
      // A string always: a number would pick setText(int resId) and crash.
      edit.setText(input.value == null ? '' : String(input.value));
      layout.setHint(input.label ?? input.placeholder ?? '');
      layout.addView(edit);
      form.addView(layout);
      edits.push(edit);
    }
    builder.setView(form);
  }

  const buttons = toButtons(o.buttons);
  const slots: [number, IonOverlayButton][] = [];
  const cancel = buttons.find((b) => b.role === 'cancel');
  const rest = buttons.filter((b) => b !== cancel);
  if (cancel) slots.push([android.content.DialogInterface.BUTTON_NEGATIVE, cancel]);
  if (rest.length) slots.push([android.content.DialogInterface.BUTTON_POSITIVE, rest[rest.length - 1]]);
  if (rest.length > 1) slots.push([android.content.DialogInterface.BUTTON_NEUTRAL, rest[rest.length - 2]]);
  for (const [which, b] of slots) {
    if (which === android.content.DialogInterface.BUTTON_NEGATIVE) builder.setNegativeButton(b.text, null);
    else if (which === android.content.DialogInterface.BUTTON_POSITIVE) builder.setPositiveButton(b.text, null);
    else builder.setNeutralButton(b.text, null);
  }

  const dialog = builder.create() as androidx.appcompat.app.AlertDialog;
  const values = () => alertValues(inputs, edits.map((e) => String(e.getText())), checked);
  dialog.setOnShowListener(
    new android.content.DialogInterface.OnShowListener({
      // Our own click listeners, so a handler returning false keeps the dialog open.
      onShow: () =>
        slots.forEach(([which, b]) => {
          const button = dialog.getButton(which);
          button.setTextColor(ionColor(b.role === 'destructive' ? 'danger' : 'primary').base.android);
          button.setOnClickListener(new android.view.View.OnClickListener({ onClick: () => overlay.press(b, values(), { values: values() }) }));
        }),
    }),
  );
  dialog.setOnDismissListener(new android.content.DialogInterface.OnDismissListener({ onDismiss: () => overlay.finish() }));
  dialog.show();
  return () => dialog.dismiss();
}

/** A Material bottom sheet of rows, like Ionic's md action sheet. Theme colors, so dark mode follows the system. */
function presentActionSheet(overlay: IonOverlay<ActionSheetOptions>, activity: Activity): IonOverlayClose {
  const o = overlay.options;
  const context = themed(activity);
  const dialog = new com.google.android.material.bottomsheet.BottomSheetDialog(context);
  dialog.setCancelable(o.backdropDismiss !== false);
  const list = new android.widget.LinearLayout(context);
  list.setOrientation(android.widget.LinearLayout.VERTICAL);
  list.setPadding(0, dp(8), 0, dp(8));
  const onSurface = themeColor(context, M().R.attr.colorOnSurface);
  const variant = themeColor(context, M().R.attr.colorOnSurfaceVariant);
  for (const [value, size] of [
    [o.header, 16],
    [o.subHeader, 14],
  ] as const) {
    if (!value) continue;
    const label = text(context, value, size, variant);
    label.setPadding(dp(16), dp(12), dp(16), dp(4));
    list.addView(label);
  }
  const ripple = new android.util.TypedValue();
  context.getTheme().resolveAttribute(android.R.attr.selectableItemBackground, ripple, true);
  const buttons = toButtons(o.buttons);
  // Ionic's md sheet puts cancel buttons last.
  const ordered = [...buttons.filter((b) => b.role !== 'cancel'), ...buttons.filter((b) => b.role === 'cancel')];
  for (const b of ordered) {
    const color = b.role === 'destructive' ? ionColor('danger').base.android : onSurface;
    const row = text(context, b.text ?? '', 16, color);
    row.setMinHeight(dp(52));
    row.setGravity(android.view.Gravity.CENTER_VERTICAL);
    row.setPadding(dp(16), 0, dp(16), 0);
    row.setBackgroundResource(ripple.resourceId);
    if (b.role === 'selected') row.setTypeface(null, android.graphics.Typeface.BOLD);
    const icon = iconDrawable(context, b.icon, b.role === 'destructive' ? color : variant);
    if (icon) {
      row.setCompoundDrawablesRelative(icon, null, null, null);
      row.setCompoundDrawablePadding(dp(32));
    }
    row.setOnClickListener(new android.view.View.OnClickListener({ onClick: () => overlay.press(b) }));
    list.addView(row, new android.widget.LinearLayout.LayoutParams(-1, -2));
  }
  dialog.setContentView(list);
  dialog.getBehavior().setState(com.google.android.material.bottomsheet.BottomSheetBehavior.STATE_EXPANDED);
  dialog.getBehavior().setSkipCollapsed(true);
  dialog.setOnDismissListener(new android.content.DialogInterface.OnDismissListener({ onDismiss: () => overlay.finish() }));
  dialog.show();
  return () => dialog.dismiss();
}

/** Material Snackbar. One action (the first button); `top` / `middle` move it with layout gravity. */
function presentToast(overlay: IonOverlay<ToastOptions>, activity: Activity): IonOverlayClose {
  const o = overlay.options;
  const Snackbar = M().snackbar.Snackbar;
  const parent = activity.findViewById(android.R.id.content);
  const message = [o.header, o.message].filter(Boolean).join('\n');
  const bar = Snackbar.make(themed(activity), parent, message, o.duration ? o.duration : Snackbar.LENGTH_INDEFINITE);
  const view = bar.getView() as android.view.View;
  const label = view.findViewById(M().R.id.snackbar_text) as android.widget.TextView;
  label.setMaxLines(4);
  bar.setActionTextColor(ionColor('primary').base.android);
  if (o.color) {
    const { base, contrast } = ionColor(o.color);
    bar.setBackgroundTint(base.android);
    bar.setTextColor(contrast.android);
    bar.setActionTextColor(contrast.android);
  }
  const icon = iconDrawable(view.getContext(), o.icon, label.getCurrentTextColor());
  if (icon) {
    label.setCompoundDrawablesRelative(icon, null, null, null);
    label.setCompoundDrawablePadding(dp(12));
  }
  const button = toButtons(o.buttons)[0];
  if (button) bar.setAction(button.text ?? '', new android.view.View.OnClickListener({ onClick: () => button.handler?.() }));
  if (o.position && o.position !== 'bottom') {
    const params = view.getLayoutParams() as android.widget.FrameLayout.LayoutParams;
    params.gravity = (o.position === 'top' ? android.view.Gravity.TOP : android.view.Gravity.CENTER_VERTICAL) | android.view.Gravity.CENTER_HORIZONTAL;
    if (o.position === 'top') params.topMargin += statusBarInset(parent);
    view.setLayoutParams(params);
  }
  const Callback = Snackbar.Callback.extend({
    onDismissed(_: any, event: number) {
      const roles: Record<number, string> = { 0: 'swipe', 1: button?.role ?? '', 2: 'timeout' };
      overlay.finish(event === 3 ? undefined : { role: roles[event] || undefined });
    },
  });
  bar.addCallback(new Callback());
  bar.show();
  return () => bar.dismiss();
}

export const alertController = {
  async create(options: AlertOptions) {
    return new IonOverlay(options, withActivity(presentAlert));
  },
};

export const actionSheetController = {
  async create(options: ActionSheetOptions) {
    return new IonOverlay(options, withActivity(presentActionSheet));
  },
};

export const toastController = {
  async create(options: ToastOptions) {
    return new IonOverlay(options, withActivity(presentToast));
  },
};

/** Ionic's md loading: a Material dialog with an indeterminate CircularProgressIndicator beside the message. */
function presentLoading(overlay: IonOverlay<LoadingOptions>, activity: Activity): IonOverlayClose {
  const o = overlay.options;
  const context = themed(activity);
  const row = new android.widget.LinearLayout(context);
  row.setGravity(android.view.Gravity.CENTER_VERTICAL);
  row.setPadding(dp(24), dp(24), dp(24), dp(24));
  if (o.spinner !== null) {
    const spinner = new (M().progressindicator.CircularProgressIndicator)(context);
    spinner.setIndeterminate(true);
    const colors = Array.create('int', 1);
    colors[0] = ionColor('primary').base.android;
    spinner.setIndicatorColor(colors);
    row.addView(spinner);
  }
  if (o.message) {
    const label = text(context, o.message, 14, themeColor(context, M().R.attr.colorOnSurface));
    label.setPadding(o.spinner !== null ? dp(16) : 0, 0, 0, 0);
    row.addView(label);
  }
  const dialog = new (M().dialog.MaterialAlertDialogBuilder)(context).setView(row).setCancelable(!!o.backdropDismiss).create();
  dialog.setCanceledOnTouchOutside(!!o.backdropDismiss);
  dialog.setOnCancelListener(new android.content.DialogInterface.OnCancelListener({ onCancel: () => overlay.dismiss(undefined, 'backdrop') }));
  dialog.setOnDismissListener(new android.content.DialogInterface.OnDismissListener({ onDismiss: () => overlay.finish() }));
  if (o.showBackdrop === false) dialog.getWindow()?.setDimAmount(0);
  dialog.show();
  dismissAfter(overlay, o.duration);
  return () => dialog.dismiss();
}

export const loadingController = {
  async create(options: LoadingOptions = {}) {
    return new IonOverlay(options, withActivity(presentLoading));
  },
};
