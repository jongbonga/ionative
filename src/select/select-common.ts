import { CSSType, Color, GridLayout, Label, Property, booleanConverter, isIOS } from '@nativescript/core';
import { sameValue } from '../common/values';
import { ionTextColor } from '../common/theme';
import { resolveIonColor } from '../common/color';
import { makeIonColorProperty } from '../common/ion-color';
import { caretDownSharp, chevronExpand } from '../icon/builtin';
import { iconView } from '../icon/icon-render';
import { alertController, actionSheetController } from '../overlay/overlay';

/** `<IonSelectOption value="apple">Apple</IonSelectOption>`: one choice of an `<IonSelect>` (not drawn itself). */
@CSSType('IonSelectOption')
export class IonSelectOption extends Label {
  value: any;
  declare disabled: boolean;
}
new Property<IonSelectOption, boolean>({ name: 'disabled', defaultValue: false, valueConverter: booleanConverter }).register(IonSelectOption);

export type IonSelectInterface = 'alert' | 'action-sheet' | 'popover';

/**
 * Shared logic for `<IonSelect label="Fruit" placeholder="Pick one" interface="popover" [multiple] [value]>`.
 * A row with the label, the selected text and a chevron; tapping it opens the chosen interface like Ionic:
 * `alert` (default; radios, or checkboxes with `multiple`), `action-sheet`, or `popover` (a native menu
 * anchored to the row). Fires `ionChange` with `detail.value`, `ionCancel` and `ionDismiss`.
 */
@CSSType('IonSelect')
export abstract class IonSelectBase extends GridLayout {
  declare ionColor: string;
  declare value: any;
  declare label: string;
  declare placeholder: string;
  declare interface: IonSelectInterface;
  declare multiple: boolean;
  declare disabled: boolean;
  cancelText = 'Cancel';
  okText = 'OK';
  readonly options: IonSelectOption[] = [];
  protected readonly labelView = new Label();
  protected readonly valueView = new Label();
  /** Ionic's toggle icon: chevron-expand (ios) / caret-down-sharp (md). */
  protected readonly chevron = iconView(isIOS ? chevronExpand : caretDownSharp, isIOS ? 18 : 16);

  constructor() {
    super();
    this.cssClasses.add('ion-select');
    this.columns = 'auto, *, auto';
    this.minHeight = 44;
    for (const [i, v] of [this.labelView, this.valueView, this.chevron].entries()) {
      v.verticalAlignment = 'middle';
      GridLayout.setColumn(v, i);
      this.addChild(v);
    }
    this.valueView.textAlignment = 'right';
    this.valueView.marginLeft = 12;
    this.valueView.opacity = 0.6;
    this.chevron.marginLeft = 6;
    this.chevron.opacity = 0.5;
    this.on('tap', () => this.isEnabled && this.open());
  }

  _addChildFromBuilder(name: string, value: any): void {
    if (value instanceof IonSelectOption) {
      this.options.push(value);
      value.on('textChange', () => this.refresh());
      this.refresh();
    } else this.addChild(value);
  }

  _removeView(view: any): void {
    const i = this.options.indexOf(view);
    if (i >= 0) {
      this.options.splice(i, 1);
      this.refresh();
    } else this.removeChild(view);
  }

  protected isSelected(o: IonSelectOption) {
    return this.multiple ? (Array.isArray(this.value) && this.value.includes(o.value)) : this.value === o.value;
  }

  /** The text shown for the value, like Ionic's `selectedText`. */
  get selectedText() {
    return this.options.filter((o) => this.isSelected(o)).map((o) => o.text).join(', ');
  }

  refresh() {
    this.labelView.text = this.label ?? '';
    this.labelView.visibility = this.label ? 'visible' : 'collapse';
    const text = this.selectedText;
    this.valueView.text = text || this.placeholder || '';
    this.valueView.opacity = text ? 0.6 : 0.4;
    this.opacity = this.isEnabled ? 1 : 0.4;
    this.refreshIonStyle();
  }

  /** @internal */
  choose(value: any) {
    // Ionic 9: `ionChange` only when the value changed.
    if (sameValue(this.value, value)) return;
    this.value = value;
    this.notify({ eventName: 'ionChange', object: this, value, detail: { value } } as any);
  }

  /** @internal */
  dismissed(cancelled: boolean) {
    if (cancelled) this.notify({ eventName: 'ionCancel', object: this });
    this.notify({ eventName: 'ionDismiss', object: this });
  }

  async open() {
    if (this.interface === 'popover') return this.openPopover();
    const header = this.label || undefined;
    if (this.interface === 'action-sheet' && !this.multiple) {
      const sheet = await actionSheetController.create({
        header,
        buttons: [
          ...this.options.map((o) => ({ text: o.text, role: this.isSelected(o) ? 'selected' : undefined, data: o.value })),
          { text: this.cancelText, role: 'cancel' },
        ],
      });
      await sheet.present();
      const { data, role } = await sheet.onDidDismiss();
      if (role !== 'cancel' && role !== 'backdrop' && data !== undefined) this.choose(data);
      return this.dismissed(role === 'cancel' || role === 'backdrop');
    }
    const alert = await alertController.create({
      header,
      inputs: this.options.map((o) => ({ type: this.multiple ? 'checkbox' : 'radio', label: o.text, value: o.value, checked: this.isSelected(o), disabled: o.disabled })),
      buttons: [{ text: this.cancelText, role: 'cancel' }, { text: this.okText }],
    });
    await alert.present();
    const { data, role } = await alert.onDidDismiss();
    if (role !== 'cancel' && role !== 'backdrop') this.choose(data?.values);
    this.dismissed(role === 'cancel' || role === 'backdrop');
  }

  onLoaded() {
    super.onLoaded();
    this.refresh();
  }

  refreshIonStyle() {
    this.chevron.tintColor = this.ionColor ? resolveIonColor(this, this.ionColor).base : (this.style.color ?? ionTextColor(this));
  }

  /** Native menu anchored to the row. */
  protected abstract openPopover(): void;
}
for (const name of ['value', 'label', 'placeholder'] as const) {
  new Property<IonSelectBase, any>({ name, valueChanged: (s) => s.refresh() }).register(IonSelectBase);
}
new Property<IonSelectBase, IonSelectInterface>({ name: 'interface', defaultValue: 'alert' }).register(IonSelectBase);
new Property<IonSelectBase, boolean>({ name: 'multiple', defaultValue: false, valueConverter: booleanConverter, valueChanged: (s) => s.refresh() }).register(IonSelectBase);
new Property<IonSelectBase, boolean>({
  name: 'disabled',
  defaultValue: false,
  valueConverter: booleanConverter,
  valueChanged: (s, _o, v) => {
    s.isEnabled = !v;
    s.refresh();
  },
}).register(IonSelectBase);
makeIonColorProperty(IonSelectBase);
