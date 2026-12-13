import { iconSvg } from '../icon/icon-common';
import { ioniconImage } from '../icon/icon-render';
import { Application, Utils } from '@nativescript/core';
import { IonOverlay, toButtons, transitionGate, type IonOverlayButton, type IonOverlayClose } from '../common/overlay';
import { resolveIonColor } from '../common/color';
import { alertValues, dismissAfter, type ActionSheetOptions, type AlertOptions, type LoadingOptions, type ToastOptions } from './overlay-common';
import { glassEffect, isLiquidGlassActive } from '../liquid-glass/liquid-glass.ios';
export * from './overlay-common';

/** Native callbacks and delegates are held weakly by UIKit: keep them here until their overlay is gone. */
const live = new Set<unknown>();
const keep = (overlay: IonOverlay, ...objects: unknown[]) => {
  objects.forEach((o) => live.add(o));
  overlay.onDidDismiss().then(() => objects.forEach((o) => live.delete(o)));
};

@NativeClass
class Callback extends NSObject {
  static ObjCExposedMethods = { run: { returns: interop.types.void, params: [NSObject] } };
  fn!: (sender: any) => void;
  static with(fn: (sender: any) => void) {
    const c = Callback.new() as Callback;
    c.fn = fn;
    return c;
  }
  run(sender: any) {
    this.fn(sender);
  }
}

@NativeClass
class BackdropDelegate extends NSObject implements UIAdaptivePresentationControllerDelegate {
  static ObjCProtocols = [UIAdaptivePresentationControllerDelegate];
  overlay!: IonOverlay;
  allow!: boolean;
  presentationControllerShouldDismiss() {
    return this.allow;
  }
  presentationControllerDidDismiss() {
    this.overlay.finish({ role: 'backdrop' });
  }
}

/** The controller to present from: the top of whatever is already presented (a modal may be open). */
function topController(): UIViewController {
  let vc = Utils.ios.getRootViewController();
  while (vc.presentedViewController && !vc.presentedViewController.beingDismissed) vc = vc.presentedViewController;
  return vc;
}

/**
 * Presents `vc` and returns how to close it. A dismiss requested while UIKit is still animating the
 * presentation would be dropped, so it is held until the transition completes.
 */
function presentClosable(overlay: IonOverlay, vc: UIViewController): IonOverlayClose {
  const gate = transitionGate(() => {
    if (vc.presentingViewController) vc.dismissViewControllerAnimatedCompletion(true, () => overlay.finish());
    else overlay.finish();
  });
  topController().presentViewControllerAnimatedCompletion(vc, true, () => gate.presented());
  return gate.close;
}

/** An overlay button's or toast's Ionicon (`icon`), as a template image. */
const symbol = (icon?: string) => {
  const svg = iconSvg(icon);
  return svg ? ioniconImage(svg, 22) : null;
};

/** Shows a UIAlertController; buttons whose handler returns false re-present it, so it looks like it stayed open. */
function presentController(overlay: IonOverlay, controller: UIAlertController, buttons: IonOverlayButton[], value: () => any, data: (b: IonOverlayButton, v: any) => any) {
  const styles: Record<string, UIAlertActionStyle> = { cancel: UIAlertActionStyle.Cancel, destructive: UIAlertActionStyle.Destructive };
  for (const b of buttons) {
    const action = UIAlertAction.actionWithTitleStyleHandler(b.text ?? '', styles[b.role!] ?? UIAlertActionStyle.Default, () => {
      // UIKit has already dismissed the alert when an action runs: a handler returning false re-presents it.
      const v = value();
      Promise.resolve()
        .then(() => b.handler?.(v))
        .then(
          (result) => {
            if (result === false) topController().presentViewControllerAnimatedCompletion(controller, true, null as any);
            else overlay.finish({ data: data(b, v), role: b.role });
          },
          (error) => {
            // A throwing handler must not leave onDidDismiss() pending.
            overlay.finish({ role: b.role });
            throw error;
          },
        );
    });
    const image = symbol(b.icon);
    if (image) action.setValueForKey(image, 'image');
    if (b.role === 'selected') action.setValueForKey(true, 'checked');
    controller.addAction(action);
  }
  return presentClosable(overlay, controller);
}

/**
 * Radio and checkbox inputs: UIAlertController has no API for them, so a list of rows goes in its
 * `contentViewController` (an undocumented key, widely used; see docs/PLAN.md).
 */
function choiceList(overlay: IonOverlay, alert: UIAlertController, options: AlertOptions, checked: boolean[]) {
  const inputs = options.inputs!;
  const radio = inputs[0].type === 'radio';
  const [off, on] = radio ? ['circle', 'checkmark.circle.fill'] : ['square', 'checkmark.square.fill'];
  const content = UIViewController.new();
  const stack = UIStackView.alloc().initWithFrame(CGRectZero);
  stack.axis = UILayoutConstraintAxis.Vertical;
  stack.translatesAutoresizingMaskIntoConstraints = false;
  const rows = inputs.map((input, i) => {
    const config = UIButtonConfiguration.plainButtonConfiguration();
    config.title = input.label ?? String(input.value ?? '');
    config.imagePadding = 12;
    config.baseForegroundColor = UIColor.labelColor;
    const row = UIButton.buttonWithConfigurationPrimaryAction(config, null);
    row.contentHorizontalAlignment = UIControlContentHorizontalAlignment.Leading;
    row.enabled = !input.disabled;
    row.heightAnchor.constraintEqualToConstant(44).active = true;
    stack.addArrangedSubview(row);
    return row;
  });
  const refresh = () =>
    rows.forEach((row, i) => {
      const config = row.configuration!;
      config.image = UIImage.systemImageNamed(checked[i] ? on : off);
      row.configuration = config;
    });
  const tap = Callback.with((sender) => {
    const i = rows.indexOf(sender);
    if (radio) checked.fill(false);
    checked[i] = radio || !checked[i];
    refresh();
  });
  rows.forEach((row) => row.addTargetActionForControlEvents(tap, 'run', UIControlEvents.TouchUpInside));
  refresh();
  content.view.addSubview(stack);
  NSLayoutConstraint.activateConstraints([
    stack.leadingAnchor.constraintEqualToAnchor(content.view.leadingAnchor),
    stack.trailingAnchor.constraintEqualToAnchor(content.view.trailingAnchor),
    stack.topAnchor.constraintEqualToAnchor(content.view.topAnchor),
  ] as any);
  content.preferredContentSize = CGSizeMake(270, rows.length * 44);
  alert.setValueForKey(content, 'contentViewController');
  keep(overlay, tap, content);
}

function presentAlert(overlay: IonOverlay<AlertOptions>): IonOverlayClose {
  const o = overlay.options;
  const inputs = o.inputs ?? [];
  const message = [o.subHeader, o.message].filter(Boolean).join('\n\n') || null;
  const alert = UIAlertController.alertControllerWithTitleMessagePreferredStyle(o.header ?? null, message, UIAlertControllerStyle.Alert);
  const checked = inputs.map((i) => !!i.checked);
  const keyboards: Record<string, UIKeyboardType> = { number: UIKeyboardType.DecimalPad, email: UIKeyboardType.EmailAddress, tel: UIKeyboardType.PhonePad, url: UIKeyboardType.URL };
  if (['radio', 'checkbox'].includes(inputs[0]?.type!)) choiceList(overlay, alert, o, checked);
  else
    inputs.forEach((input) =>
      alert.addTextFieldWithConfigurationHandler((field) => {
        field.placeholder = input.placeholder ?? input.label ?? '';
        field.text = input.value == null ? '' : String(input.value);
        field.secureTextEntry = input.type === 'password';
        field.keyboardType = keyboards[input.type!] ?? UIKeyboardType.Default;
      }),
    );
  const text = () => Array.from({ length: alert.textFields?.count ?? 0 }, (_, i) => alert.textFields!.objectAtIndex(i).text ?? '');
  return presentController(overlay, alert, toButtons(o.buttons), () => alertValues(inputs, text(), checked), (_, values) => ({ values }));
}

function presentActionSheet(overlay: IonOverlay<ActionSheetOptions>): IonOverlayClose {
  const o = overlay.options;
  const sheet = UIAlertController.alertControllerWithTitleMessagePreferredStyle(o.header ?? null, o.subHeader ?? null, UIAlertControllerStyle.ActionSheet);
  const presenter = topController();
  // iPad shows action sheets as popovers, which need an anchor: the middle of the window, without an arrow.
  const popover = sheet.popoverPresentationController;
  if (popover && UIDevice.currentDevice.userInterfaceIdiom === UIUserInterfaceIdiom.Pad) {
    popover.sourceView = presenter.view;
    popover.sourceRect = CGRectMake(CGRectGetMidX(presenter.view.bounds), CGRectGetMidY(presenter.view.bounds), 0, 0);
    popover.permittedArrowDirections = 0 as UIPopoverArrowDirection;
  }
  const close = presentController(overlay, sheet, toButtons(o.buttons), () => undefined, (b) => b.data);
  const allow = o.backdropDismiss !== false;
  if (Utils.SDK_VERSION >= 26) {
    // Tapping outside dismisses through the presentation controller. (With a cancel button,
    // UIKit runs that button instead, so the role is `cancel`, not `backdrop`.)
    const delegate = BackdropDelegate.new() as BackdropDelegate;
    delegate.overlay = overlay;
    delegate.allow = allow;
    if (sheet.presentationController) sheet.presentationController.delegate = delegate;
    keep(overlay, delegate);
  } else if (allow) {
    // Before iOS 26 that delegate crashes UIAlertController; watch taps on the dimmed area instead.
    const tap = Callback.with((recognizer: UITapGestureRecognizer) => {
      if (!CGRectContainsPoint(sheet.view.bounds, recognizer.locationInView(sheet.view))) overlay.dismiss(undefined, 'backdrop');
    });
    setTimeout(() => {
      const recognizer = UITapGestureRecognizer.alloc().initWithTargetAction(tap, 'run');
      recognizer.cancelsTouchesInView = false;
      sheet.view.superview?.addGestureRecognizer(recognizer);
    }, 400);
    keep(overlay, tap);
  }
  return close;
}

/** A floating pill like Ionic's ios toast: blurred material (or the `color`), safe-area aware, optional swipe. */
function presentToast(overlay: IonOverlay<ToastOptions>): IonOverlayClose {
  const o = overlay.options;
  const window = Utils.ios.getWindow() as UIWindow;
  const colored = o.color ? resolveIonColor(Application.getRootView(), o.color) : null;
  const foreground = colored?.contrast.ios ?? UIColor.labelColor;

  // Liquid Glass (tinted with the color) when active; otherwise the blurred material or a solid color.
  const glass = glassEffect({ tint: colored?.base.ios, interactive: true });
  const surface = glass
    ? UIVisualEffectView.alloc().initWithEffect(glass)
    : colored
      ? UIView.new()
      : UIVisualEffectView.alloc().initWithEffect(UIBlurEffect.effectWithStyle(UIBlurEffectStyle.SystemThickMaterial));
  if (colored && !glass) surface.backgroundColor = colored.base.ios;
  surface.layer.cornerRadius = 24;
  surface.layer.cornerCurve = kCACornerCurveContinuous;
  surface.clipsToBounds = true;
  surface.translatesAutoresizingMaskIntoConstraints = false;
  // The pill itself only casts the shadow, so the rounded surface can clip.
  const pill = UIView.new();
  pill.translatesAutoresizingMaskIntoConstraints = false;
  pill.layer.shadowColor = UIColor.blackColor.CGColor;
  pill.layer.shadowOpacity = 0.15;
  pill.layer.shadowRadius = 16;
  pill.layer.shadowOffset = CGSizeMake(0, 4);
  pill.addSubview(surface);
  const body = surface instanceof UIVisualEffectView ? surface.contentView : surface;

  const row = UIStackView.new();
  row.axis = UILayoutConstraintAxis.Horizontal;
  row.alignment = UIStackViewAlignment.Center;
  row.spacing = 12;
  row.translatesAutoresizingMaskIntoConstraints = false;
  const icon = symbol(o.icon);
  if (icon) {
    const image = UIImageView.alloc().initWithImage(icon);
    image.tintColor = foreground;
    image.setContentHuggingPriorityForAxis(1000, UILayoutConstraintAxis.Horizontal);
    row.addArrangedSubview(image);
  }
  const texts = UIStackView.new();
  texts.axis = UILayoutConstraintAxis.Vertical;
  texts.spacing = 2;
  for (const [text, font] of [
    [o.header, UIFont.preferredFontForTextStyle(UIFontTextStyleHeadline)],
    [o.message, UIFont.preferredFontForTextStyle(UIFontTextStyleSubheadline)],
  ] as const) {
    if (!text) continue;
    const label = UILabel.new();
    label.text = text;
    label.font = font;
    label.textColor = foreground;
    label.numberOfLines = 0;
    texts.addArrangedSubview(label);
  }
  row.addArrangedSubview(texts);
  for (const b of toButtons(o.buttons)) {
    const config = UIButtonConfiguration.plainButtonConfiguration();
    config.title = b.text ?? '';
    config.image = symbol(b.icon);
    config.baseForegroundColor = colored ? foreground : UIColor.tintColor;
    const button = UIButton.buttonWithConfigurationPrimaryAction(config, UIAction.actionWithHandler(() => overlay.press(b, undefined, undefined)));
    button.setContentHuggingPriorityForAxis(1000, UILayoutConstraintAxis.Horizontal);
    row.addArrangedSubview(button);
  }
  body.addSubview(row);
  window.addSubview(pill);

  const safe = window.safeAreaLayoutGuide;
  const position = o.position ?? 'bottom';
  NSLayoutConstraint.activateConstraints([
    surface.leadingAnchor.constraintEqualToAnchor(pill.leadingAnchor),
    surface.trailingAnchor.constraintEqualToAnchor(pill.trailingAnchor),
    surface.topAnchor.constraintEqualToAnchor(pill.topAnchor),
    surface.bottomAnchor.constraintEqualToAnchor(pill.bottomAnchor),
    row.leadingAnchor.constraintEqualToAnchorConstant(pill.leadingAnchor, 18),
    row.trailingAnchor.constraintEqualToAnchorConstant(pill.trailingAnchor, -10),
    row.topAnchor.constraintEqualToAnchorConstant(pill.topAnchor, 8),
    row.bottomAnchor.constraintEqualToAnchorConstant(pill.bottomAnchor, -8),
    pill.heightAnchor.constraintGreaterThanOrEqualToConstant(48),
    pill.centerXAnchor.constraintEqualToAnchor(safe.centerXAnchor),
    pill.widthAnchor.constraintLessThanOrEqualToConstant(560),
    pill.widthAnchor.constraintLessThanOrEqualToAnchorConstant(safe.widthAnchor, -32),
    position === 'top'
      ? pill.topAnchor.constraintEqualToAnchorConstant(safe.topAnchor, 8)
      : position === 'middle'
        ? pill.centerYAnchor.constraintEqualToAnchor(safe.centerYAnchor)
        : pill.bottomAnchor.constraintEqualToAnchorConstant(safe.bottomAnchor, -8),
  ] as any);
  // Full width less the margins, up to 560pt, like Ionic's ios toast.
  const width = pill.widthAnchor.constraintEqualToConstant(560);
  width.priority = 999;
  width.active = true;

  const away = CGAffineTransformMakeTranslation(0, position === 'top' ? -120 : position === 'middle' ? 0 : 120);
  pill.alpha = 0;
  pill.transform = away;
  UIView.animateWithDurationDelayUsingSpringWithDampingInitialSpringVelocityOptionsAnimationsCompletion(0.45, 0, 0.85, 0, 0, () => {
    pill.alpha = 1;
    pill.transform = CGAffineTransformIdentity;
  }, null as any);

  // A toast takes no focus, so VoiceOver would never read it: announce it.
  const spoken = [o.header, o.message].filter(Boolean).join('. ');
  if (spoken) UIAccessibilityPostNotification(UIAccessibilityAnnouncementNotification, spoken as any);

  if (o.swipeGesture === 'vertical') {
    const pan = Callback.with((recognizer: UIPanGestureRecognizer) => {
      const dy = recognizer.translationInView(pill).y;
      if (recognizer.state === UIGestureRecognizerState.Changed) pill.transform = CGAffineTransformMakeTranslation(0, dy);
      if (recognizer.state !== UIGestureRecognizerState.Ended) return;
      if (Math.abs(dy) > 40) overlay.dismiss(undefined, 'swipe');
      else UIView.animateWithDurationAnimations(0.2, () => (pill.transform = CGAffineTransformIdentity));
    });
    pill.addGestureRecognizer(UIPanGestureRecognizer.alloc().initWithTargetAction(pan, 'run'));
    keep(overlay, pan);
  }
  const timer = o.duration ? setTimeout(() => overlay.dismiss(undefined, 'timeout'), o.duration) : undefined;

  return () => {
    clearTimeout(timer);
    UIView.animateWithDurationAnimationsCompletion(
      0.25,
      () => {
        pill.alpha = 0;
        if (pill.transform.ty === 0) pill.transform = away;
      },
      () => {
        pill.removeFromSuperview();
        overlay.finish();
      },
    );
  };
}

/** Ionic's `alertController`: UIAlertController (iOS), MaterialAlertDialogBuilder (Android). */
export const alertController = {
  async create(options: AlertOptions) {
    return new IonOverlay(options, presentAlert);
  },
};

/** Ionic's `actionSheetController`: UIAlertController action sheet (iOS), BottomSheetDialog (Android). */
export const actionSheetController = {
  async create(options: ActionSheetOptions) {
    return new IonOverlay(options, presentActionSheet);
  },
};

/** Ionic's `toastController`: a floating material pill (iOS), Snackbar (Android). */
export const toastController = {
  async create(options: ToastOptions) {
    return new IonOverlay(options, presentToast);
  },
};

/**
 * Ionic's ios loading: spinner and message in a blurred rounded box over a dimmed backdrop.
 * UIKit has no loading HUD, so it is a full-screen controller built from UIKit views.
 */
function presentLoading(overlay: IonOverlay<LoadingOptions>): IonOverlayClose {
  const o = overlay.options;
  const vc = UIViewController.new();
  vc.modalPresentationStyle = UIModalPresentationStyle.OverFullScreen;
  vc.modalTransitionStyle = UIModalTransitionStyle.CrossDissolve;
  vc.view.backgroundColor = UIColor.blackColor.colorWithAlphaComponent(o.showBackdrop === false ? 0 : 0.3);
  const box = UIVisualEffectView.alloc().initWithEffect(glassEffect() ?? UIBlurEffect.effectWithStyle(UIBlurEffectStyle.SystemThickMaterial));
  box.layer.cornerRadius = isLiquidGlassActive() ? 24 : 8;
  box.layer.cornerCurve = kCACornerCurveContinuous;
  box.clipsToBounds = true;
  const row = UIStackView.new();
  row.axis = UILayoutConstraintAxis.Horizontal;
  row.alignment = UIStackViewAlignment.Center;
  row.spacing = 16;
  if (o.spinner !== null) {
    const spinner = UIActivityIndicatorView.alloc().initWithActivityIndicatorStyle(UIActivityIndicatorViewStyle.Large);
    spinner.startAnimating();
    row.addArrangedSubview(spinner);
  }
  if (o.message) {
    const label = UILabel.new();
    label.text = o.message;
    label.numberOfLines = 0;
    label.font = UIFont.boldSystemFontOfSize(15);
    row.addArrangedSubview(label);
  }
  for (const v of [box, row] as UIView[]) v.translatesAutoresizingMaskIntoConstraints = false;
  box.contentView.addSubview(row);
  vc.view.addSubview(box);
  NSLayoutConstraint.activateConstraints(NSArray.arrayWithArray([
    box.centerXAnchor.constraintEqualToAnchor(vc.view.centerXAnchor),
    box.centerYAnchor.constraintEqualToAnchor(vc.view.centerYAnchor),
    box.widthAnchor.constraintLessThanOrEqualToConstant(270),
    row.topAnchor.constraintEqualToAnchorConstant(box.contentView.topAnchor, 24),
    row.bottomAnchor.constraintEqualToAnchorConstant(box.contentView.bottomAnchor, -24),
    row.leadingAnchor.constraintEqualToAnchorConstant(box.contentView.leadingAnchor, 34),
    row.trailingAnchor.constraintEqualToAnchorConstant(box.contentView.trailingAnchor, -34),
  ]));
  if (o.backdropDismiss) {
    const tap = Callback.with(() => overlay.dismiss(undefined, 'backdrop'));
    vc.view.addGestureRecognizer(UITapGestureRecognizer.alloc().initWithTargetAction(tap, 'run'));
    keep(overlay, tap);
  }
  dismissAfter(overlay, o.duration);
  return presentClosable(overlay, vc);
}

/** Ionic's `loadingController`. */
export const loadingController = {
  async create(options: LoadingOptions = {}) {
    return new IonOverlay(options, presentLoading);
  },
};
