import { CSSType, GridLayout, Property, View, booleanConverter, type TextField, type TextView } from '@nativescript/core';
import { makeIonColorProperty } from '../common/ion-color';
import { toAutocorrect } from '../common/values';

export type IonInputLabelPlacement = 'start' | 'end' | 'fixed' | 'floating' | 'stacked';
export type IonInputType = 'text' | 'password' | 'email' | 'number' | 'tel' | 'url' | 'search';
export type IonInputFill = 'outline' | 'solid';

const keyboards = { email: 'email', number: 'number', tel: 'phone', url: 'url' } as const;

/**
 * Shared logic for `<IonInput>` and `<IonTextarea>`: a container owning the native text field.
 * Ionic's `label`, `labelPlacement`, `placeholder`, `type`, `value`, `clearInput`, `counter`, `maxlength`,
 * `helperText`, `errorText`, `fill`, `color` and its `ionInput` / `ionChange` / `ionFocus` / `ionBlur` events.
 */
@CSSType('IonInput')
export abstract class IonInputBase extends GridLayout {
  declare ionColor: string;
  declare label: string;
  declare labelPlacement: IonInputLabelPlacement;
  declare placeholder: string;
  declare type: IonInputType;
  declare value: string;
  declare clearInput: boolean;
  declare counter: boolean;
  declare maxlength: number;
  declare helperText: string;
  declare errorText: string;
  declare fill: IonInputFill;
  /** Ionic 9: a boolean, default false. The Ionic 8 strings `"on"` / `"off"` are still read as Ionic 8 meant them. */
  declare autocorrect: boolean;

  readonly field: TextField | TextView;
  /** Set by an `<IonInputPasswordToggle>` child. */
  passwordToggle?: IonInputPasswordToggle;
  private syncing = false;
  private focusValue = '';

  constructor() {
    super();
    this.cssClasses.add(this.multiline ? 'ion-textarea' : 'ion-input');
    this.field = this.createField();
    this.addChild(this.field);
    this.field.on('textChange', () => {
      if (this.syncing) return;
      this.syncing = true;
      this.value = this.field.text;
      this.syncing = false;
      this.emit('ionInput');
      // Typing changes only what depends on the text (the counter), not the field's whole style.
      this.refreshValueStyle();
    });
    this.field.on('focus', () => {
      this.focusValue = this.value ?? '';
      this.emit('ionFocus');
      this.refreshIonStyle();
    });
    this.field.on('blur', () => {
      this.emit('ionBlur');
      if ((this.value ?? '') !== this.focusValue) this.emit('ionChange');
      this.refreshIonStyle();
    });
  }

  /** IonTextarea overrides this; a getter so it is already right while the constructor runs. */
  protected get multiline() {
    return false;
  }

  get disabled(): boolean {
    return !this.isEnabled;
  }
  set disabled(value: boolean | string) {
    this.isEnabled = this.field.isEnabled = !(value === true || value === 'true' || value === '');
    this.refreshIonStyle();
  }

  syncValue() {
    if (this.syncing) return;
    this.syncing = true;
    this.field.text = this.value ?? '';
    this.syncing = false;
    this.refreshValueStyle();
  }

  private refreshValueStyle() {
    if (this.field.nativeViewProtected) this.applyValueStyle();
  }

  onLoaded(): void {
    super.onLoaded();
    this.refreshIonStyle();
  }

  refreshIonStyle(): void {
    const field = this.field as TextField;
    (field as TextField).autocorrect = this.autocorrect;
    field.secure = this.type === 'password';
    field.keyboardType = keyboards[this.type as keyof typeof keyboards];
    field.maxLength = this.maxlength > 0 ? this.maxlength : Number.POSITIVE_INFINITY;
    if (this.field.nativeViewProtected) this.applyNativeStyle();
  }

  /** `${length} / ${maxlength}`, Ionic's default counter text. */
  protected get counterText() {
    return `${(this.value ?? '').length} / ${this.maxlength}`;
  }

  private emit(eventName: string) {
    const value = this.value ?? '';
    this.notify({ eventName, object: this, value, detail: { value } });
  }

  protected abstract createField(): TextField | TextView;
  protected abstract applyNativeStyle(): void;
  /** The part of the style that depends on the text. Runs on every keystroke, so keep it small. */
  protected applyValueStyle(): void {}
}

const refresh = (t: IonInputBase) => t.refreshIonStyle();
const strings = ['label', 'placeholder', 'helperText', 'errorText', 'fill', 'type'] as const;
for (const name of strings) new Property<IonInputBase, string>({ name, valueChanged: refresh }).register(IonInputBase);
for (const name of ['clearInput', 'counter'] as const) {
  new Property<IonInputBase, boolean>({ name, defaultValue: false, valueConverter: booleanConverter, valueChanged: refresh }).register(IonInputBase);
}
new Property<IonInputBase, boolean>({ name: 'autocorrect', defaultValue: false, valueConverter: toAutocorrect, valueChanged: refresh }).register(IonInputBase);
new Property<IonInputBase, number>({ name: 'maxlength', valueConverter: (v) => +v, valueChanged: refresh }).register(IonInputBase);
new Property<IonInputBase, IonInputLabelPlacement>({ name: 'labelPlacement', defaultValue: 'start', valueChanged: refresh }).register(IonInputBase);
new Property<IonInputBase, string>({ name: 'value', defaultValue: '', valueChanged: (t) => t.syncValue() }).register(IonInputBase);
makeIonColorProperty(IonInputBase);

/**
 * `<IonInputPasswordToggle slot="end">` inside an `<IonInput type="password">`: an eye button that switches
 * the input between `password` and `text`, like Ionic. iOS: a button in the field; Android: Material's
 * password toggle end icon. `showIcon` / `hideIcon` take Ionicon names or SVG data on iOS (default eye / eye-off).
 */
@CSSType('IonInputPasswordToggle')
export class IonInputPasswordToggle extends View {
  declare showIcon: string;
  declare hideIcon: string;
  declare ionColor: string;

  constructor() {
    super();
    this.visibility = 'collapse';
  }

  get input() {
    return this.parent instanceof IonInputBase ? this.parent : undefined;
  }

  onLoaded() {
    super.onLoaded();
    if (!this.input) return;
    this.input.passwordToggle = this;
    this.input.refreshIonStyle();
  }

  onUnloaded() {
    if (this.input?.passwordToggle === this) this.input.passwordToggle = undefined;
    super.onUnloaded();
  }

  toggle() {
    const input = this.input;
    if (!input) return;
    input.type = input.type === 'password' ? 'text' : 'password';
  }

  refreshIonStyle() {
    this.input?.refreshIonStyle();
  }
}
for (const name of ['showIcon', 'hideIcon'] as const) new Property<IonInputPasswordToggle, string>({ name }).register(IonInputPasswordToggle);
makeIonColorProperty(IonInputPasswordToggle);
