import { CSSType, Color, GridLayout, Label, Property, StackLayout, TextField, booleanConverter } from '@nativescript/core';
import { isDarkMode } from '../common/theme';
import { resolveIonColor } from '../common/color';
import { makeIonColorProperty } from '../common/ion-color';

/**
 * Shared logic for `<IonInputOtp length="4" type="number" [value] (ionInput) (ionComplete)>`.
 * Like native one-time-code fields, one invisible text field takes the input (so paste and SMS code
 * autofill work) and a row of boxes shows one character each. `fill`, `shape`, `separators` as in Ionic.
 */
@CSSType('IonInputOtp')
export abstract class IonInputOtpBase extends GridLayout {
  declare ionColor: string;
  declare value: string;
  declare length: number;
  declare type: 'number' | 'text';
  declare fill: 'outline' | 'solid';
  declare shape: 'round' | 'rectangular' | 'soft';
  declare separators: string;
  declare disabled: boolean;
  /** Ionic 9.1: helper text under the boxes. */
  declare hint: string;
  private readonly hintLabel = new Label();
  protected readonly field = new TextField();
  private readonly boxRow = new StackLayout();
  private boxes: Label[] = [];
  private shapeKey = '';

  constructor() {
    super();
    this.cssClasses.add('ion-input-otp');
    this.boxRow.orientation = 'horizontal';
    this.boxRow.horizontalAlignment = 'center';
    this.rows = 'auto, auto';
    this.addChild(this.boxRow);
    this.hintLabel.fontSize = 12;
    this.hintLabel.horizontalAlignment = 'center';
    this.hintLabel.marginTop = 8;
    this.hintLabel.opacity = 0.7;
    this.hintLabel.visibility = 'collapse';
    GridLayout.setRow(this.hintLabel, 1);
    this.addChild(this.hintLabel);
    // Nearly transparent but still touchable, on top of the boxes.
    this.field.opacity = 0.02;
    this.field.color = new Color('transparent');
    this.field.on('textChange', () => this.typed());
    // One text field is the control; the boxes only draw its characters, so screen readers skip them.
    this.boxRow.accessibilityHidden = true;
    this.addChild(this.field);
  }

  private typed() {
    const allowed = this.type === 'text' ? /[^a-zA-Z0-9]/g : /\D/g;
    const value = (this.field.text ?? '').replace(allowed, '').slice(0, this.length);
    if (value !== this.field.text) this.field.text = value;
    if (value === (this.value ?? '')) return this.render();
    this.value = value;
    this.notify({ eventName: 'ionInput', object: this, value, detail: { value } } as any);
    if (value.length === this.length) {
      this.notify({ eventName: 'ionComplete', object: this, value, detail: { value } } as any);
      this.field.dismissSoftInput();
    }
  }

  /** Focuses the input, like Ionic's `setFocus()`. */
  setFocus() {
    this.field.focus();
  }

  render() {
    const length = Math.max(1, this.length || 4);
    const key = `${length}/${this.separators}`;
    if (key !== this.shapeKey) {
      this.shapeKey = key;
      this.boxRow.removeChildren();
      const separators = (this.separators ?? '').split(',').map(Number).filter(Boolean);
      this.boxes = Array.from({ length }, (_, i) => {
        const box = new Label();
        box.width = 48;
        box.height = 56;
        box.fontSize = 22;
        box.textAlignment = 'center';
        box.verticalAlignment = 'middle';
        box.marginLeft = i ? 8 : 0;
        this.boxRow.addChild(box);
        if (separators.includes(i + 1) && i < length - 1) {
          const dash = new Label();
          dash.text = '-';
          dash.verticalAlignment = 'middle';
          dash.marginLeft = 8;
          this.boxRow.addChild(dash);
        }
        return box;
      });
      this.field.maxLength = length;
    }
    const value = this.value ?? '';
    if (this.field.text !== value) this.field.text = value;
    const { base } = resolveIonColor(this, this.ionColor);
    const dark = isDarkMode();
    const radius = this.shape === 'rectangular' ? 0 : this.shape === 'soft' ? 6 : 12;
    this.boxes.forEach((box, i) => {
      box.text = value[i] ?? '';
      const active = i === Math.min(value.length, length - 1);
      box.borderRadius = radius;
      box.borderWidth = this.fill === 'solid' ? (active ? 2 : 0) : active ? 2 : 1;
      box.borderColor = active ? base : new Color(dark ? '#48484a' : '#c8c8cc');
      box.backgroundColor = this.fill === 'solid' ? new Color(dark ? '#2c2c2e' : '#f0f0f3') : new Color('transparent');
    });
    // The hidden field is the control screen readers stop on, so it carries the name.
    this.field.accessibilityLabel = this.accessibilityLabel || `Code, ${length} characters`;
    this.hintLabel.text = this.hint ?? '';
    this.hintLabel.visibility = this.hint ? 'visible' : 'collapse';
    this.opacity = this.isEnabled ? 1 : 0.5;
  }

  onLoaded() {
    super.onLoaded();
    this.render();
  }

  refreshIonStyle() {
    this.render();
  }
}
const render = (t: IonInputOtpBase) => t.render();
new Property<IonInputOtpBase, string>({ name: 'value', valueChanged: render }).register(IonInputOtpBase);
new Property<IonInputOtpBase, number>({ name: 'length', defaultValue: 4, valueConverter: parseFloat, valueChanged: render }).register(IonInputOtpBase);
new Property<IonInputOtpBase, string>({ name: 'type', defaultValue: 'number', valueChanged: (t) => (t as any).applyKeyboard?.() }).register(IonInputOtpBase);
for (const [name, defaultValue] of [['fill', 'outline'], ['shape', 'round'], ['separators', ''], ['hint', '']] as const) {
  new Property<IonInputOtpBase, string>({ name, defaultValue, valueChanged: render }).register(IonInputOtpBase as any);
}
new Property<IonInputOtpBase, boolean>({
  name: 'disabled',
  defaultValue: false,
  valueConverter: booleanConverter,
  valueChanged: (t, _o, v) => {
    t.isEnabled = !v;
    t.render();
  },
}).register(IonInputOtpBase as any);
makeIonColorProperty(IonInputOtpBase);
