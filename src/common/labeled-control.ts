import { GridLayout, Label, Property, booleanConverter, isIOS, type View } from '@nativescript/core';

export type IonLabelPlacement = 'start' | 'end';

/**
 * A native on/off control with Ionic's optional label (`<ion-toggle>Wi-Fi</ion-toggle>` or `text="Wi-Fi"`).
 * Like Ionic, the label sits at the start and the control at the end of the row.
 * `ionChange` fires when the user changes it, not when `checked` is set from code.
 */
export abstract class LabeledControl<C extends View = View> extends GridLayout {
  declare ionColor: string;
  declare checked: boolean;
  declare text: string;
  declare labelPlacement: IonLabelPlacement;
  protected readonly control: C;
  private readonly label = new Label();

  constructor() {
    super();
    this.control = this.createControl();
    this.label.verticalAlignment = 'middle';
    this.label.textWrap = true;
    this.control.verticalAlignment = 'middle';
    // iOS: the control says the label (VoiceOver would otherwise read it twice, as text and as the control).
    if (isIOS) this.label.accessible = false;
    this.addChild(this.label);
    this.addChild(this.control);
    this.layoutRow();
  }

  get disabled(): boolean {
    return !this.isEnabled;
  }
  set disabled(value: boolean | string) {
    this.isEnabled = !(value === true || value === 'true' || value === '');
    this.control.isEnabled = this.isEnabled;
    this.refreshIonStyle();
  }

  onLoaded(): void {
    super.onLoaded();
    this.refreshIonStyle();
  }

  refreshIonStyle(): void {
    if (this.control.nativeViewProtected) this.applyNativeStyle();
  }

  /** Called by the control when the user changes it. */
  protected userChanged(checked: boolean) {
    if (checked === this.checked) return;
    this.checked = checked;
    // `detail` mirrors Ionic's CustomEvent, so `$event.detail.checked` reads the same.
    this.notify({ eventName: 'ionChange', object: this, checked, value: checked, detail: { checked, value: checked } });
  }

  /** @internal */
  layoutRow() {
    const end = this.labelPlacement === 'end';
    this.label.text = this.text ?? '';
    this.label.visibility = this.text ? 'visible' : 'collapse';
    this.columns = this.text ? (end ? 'auto, *' : '*, auto') : 'auto';
    GridLayout.setColumn(this.label, end ? 1 : 0);
    GridLayout.setColumn(this.control, this.text && !end ? 1 : 0);
    this.label.marginLeft = end ? 12 : 0;
    this.label.marginRight = this.text && !end ? 12 : 0;
  }

  protected abstract createControl(): C;
  /** Push `checked` (and anything else stateful) to the native control. */
  abstract syncChecked(): void;
  protected abstract applyNativeStyle(): void;
}

new Property<LabeledControl, boolean>({
  name: 'checked',
  defaultValue: false,
  valueConverter: booleanConverter,
  valueChanged: (t) => t.syncChecked(),
}).register(LabeledControl);
new Property<LabeledControl, string>({ name: 'text', defaultValue: '', valueChanged: (t) => t.layoutRow() }).register(LabeledControl);
new Property<LabeledControl, IonLabelPlacement>({ name: 'labelPlacement', defaultValue: 'start', valueChanged: (t) => t.layoutRow() }).register(LabeledControl);
