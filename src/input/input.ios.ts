import { Color, GridLayout, ItemSpec, Label, TextField, TextView } from '@nativescript/core';
import { IonInputBase } from './input-common';
import { resolveIonColor } from '../common/color';
import { eye, eyeOff } from '../icon/builtin';
import { iconSvg } from '../icon/icon-common';
import { ioniconImage } from '../icon/icon-render';
export * from './input-common';

const ios = (c: UIColor) => Color.fromIosColor(c);

/**
 * iOS: a UITextField (UITextView for textarea). UIKit fields have no label, helper or counter,
 * so those are Labels around it, laid out like Ionic's ios mode.
 */
export class IonInput extends IonInputBase {
  private readonly labelView = new Label();
  private readonly bottom = new GridLayout();
  private readonly note = new Label();
  private readonly count = new Label();

  constructor() {
    super();
    this.rows = 'auto, auto, auto';
    this.columns = 'auto, *';
    this.labelView.verticalAlignment = 'middle';
    this.labelView.marginRight = 12;
    this.addChild(this.labelView);
    this.bottom.columns = '*, auto';
    this.bottom.marginTop = 4;
    for (const label of [this.note, this.count]) label.fontSize = 12;
    this.note.textWrap = true;
    GridLayout.setColumn(this.count, 1);
    this.bottom.addChild(this.note);
    this.bottom.addChild(this.count);
    GridLayout.setRow(this.bottom, 2);
    GridLayout.setColumnSpan(this.bottom, 2);
    this.addChild(this.bottom);
  }

  protected createField() {
    const field = this.multiline ? new TextView() : new TextField();
    // UITextView defaults to a 12pt font; match UITextField.
    if (this.multiline) Object.assign(field, { height: 96, fontSize: 17 });
    return field;
  }

  protected applyNativeStyle(): void {
    const field = this.field;
    const native = field.nativeViewProtected as UITextField | UITextView;
    const { base } = resolveIonColor(this, this.ionColor);
    const focused = native.isFirstResponder;
    // Ionic's floating label sits inside the empty, unfocused field and floats up on focus or text.
    // UIKit has no such label, so while it rests the label text is the field's placeholder.
    const resting = this.labelPlacement === 'floating' && !focused && !this.value && !!this.label;
    const hint = resting ? (this.label as string) : (this.placeholder ?? '');
    native.tintColor = base.ios;
    if (native instanceof UITextField) {
      native.clearButtonMode = this.clearInput ? UITextFieldViewMode.WhileEditing : UITextFieldViewMode.Never;
      this.applyPasswordToggle(native);
      field.hint = hint;
    } else {
      (field as TextView).hint = hint;
      native.backgroundColor = null;
    }

    // Label: beside the field (start, fixed) or above it (stacked, floating).
    const above = this.labelPlacement === 'stacked' || this.labelPlacement === 'floating';
    this.labelView.text = this.label ?? '';
    this.labelView.visibility = this.label && !resting ? 'visible' : 'collapse';
    this.labelView.fontSize = above ? 13 : 17;
    this.labelView.width = this.labelPlacement === 'fixed' ? 100 : 'auto';
    this.labelView.marginBottom = above ? 6 : 0;
    this.labelView.verticalAlignment = this.multiline && !above ? 'top' : 'middle';
    GridLayout.setColumnSpan(this.labelView, above ? 2 : 1);
    GridLayout.setRow(field, above ? 1 : 0);
    GridLayout.setColumn(field, above ? 0 : 1);
    GridLayout.setColumnSpan(field, above ? 2 : 1);

    // Ionic's fill="outline" / "solid"; no fill leaves the bare field (ion-item draws the lines).
    field.borderRadius = this.fill ? 10 : 0;
    field.borderWidth = this.fill === 'outline' ? (focused ? 2 : 1) : 0;
    field.borderColor = focused ? base : ios(UIColor.separatorColor);
    field.backgroundColor = this.fill === 'solid' ? ios(UIColor.tertiarySystemFillColor) : (undefined as any);
    field.padding = this.fill ? '10 12' : '8 0';

    // Helper or error text, and the counter.
    const error = this.errorText;
    this.note.text = error || this.helperText || '';
    this.note.color = error ? resolveIonColor(this, 'danger').base : ios(UIColor.secondaryLabelColor);
    this.count.color = ios(UIColor.secondaryLabelColor);
    this.applyValueStyle();
    this.opacity = this.isEnabled ? 1 : 0.4;
  }

  /** The counter is the only part that follows the text (Android's TextInputLayout counts by itself). */
  protected applyValueStyle(): void {
    this.count.text = this.counter && this.maxlength ? this.counterText : '';
    this.bottom.visibility = this.note.text || this.count.text ? 'visible' : 'collapse';
  }

  private applyPasswordToggle(field: UITextField) {
    const toggle = this.passwordToggle;
    if (!toggle) {
      field.rightView = null;
      return;
    }
    const button = passwordButton(field, () => toggle.toggle());
    // Ionic's eye / eye-off, or showIcon / hideIcon (an Ionicon name or SVG data).
    const svg = this.type === 'password' ? iconSvg(toggle.showIcon) ?? eye : iconSvg(toggle.hideIcon) ?? eyeOff;
    button.setImageForState(ioniconImage(svg, 22), UIControlState.Normal);
    button.tintColor = toggle.ionColor ? resolveIonColor(toggle, toggle.ionColor).base.ios : UIColor.secondaryLabelColor;
    field.rightView = button;
    field.rightViewMode = UITextFieldViewMode.Always;
  }
}

/** The eye button of an `<IonInputPasswordToggle>`: eye while hidden, eye-off while shown, as Ionic. */
const toggleButtons = new WeakMap<UITextField, UIButton>();
function passwordButton(field: UITextField, onTap: () => void) {
  let button = toggleButtons.get(field);
  if (!button) {
    button = UIButton.buttonWithType(UIButtonType.System);
    button.frame = CGRectMake(0, 0, 36, 30);
    const target = TapTarget.new() as TapTarget;
    target.callback = onTap;
    (button as any).tapTarget = target;
    button.addTargetActionForControlEvents(target, 'tap', UIControlEvents.TouchUpInside);
    toggleButtons.set(field, button);
  }
  return button;
}

@NativeClass()
class TapTarget extends NSObject {
  static ObjCExposedMethods = { tap: { returns: interop.types.void, params: [] } };
  callback?: () => void;
  tap() {
    this.callback?.();
  }
}

/** `<IonTextarea>`: the same, over a UITextView. */
export class IonTextarea extends IonInput {
  protected get multiline() {
    return true;
  }
}
