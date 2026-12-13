import { CSSType, Property, View, booleanConverter } from '@nativescript/core';
import { makeIonColorProperty } from '../common/ion-color';

/** `<IonSegmentButton value="..">Label</IonSegmentButton>`: one option of an `<IonSegment>`. Draws nothing itself. */
@CSSType('IonSegmentButton')
export class IonSegmentButton extends View {
  declare value: string;
  declare text: string;
  declare disabled: boolean;
}
const rebuildParent = (b: IonSegmentButton) => (b.parent as IonSegmentBase)?.rebuild?.();
for (const name of ['value', 'text'] as const) new Property<IonSegmentButton, string>({ name, valueChanged: rebuildParent }).register(IonSegmentButton);
new Property<IonSegmentButton, boolean>({ name: 'disabled', defaultValue: false, valueConverter: booleanConverter, valueChanged: rebuildParent }).register(IonSegmentButton);

/**
 * Shared logic for `<IonSegment>`: Ionic's `value`, `color`, `disabled` and `ionChange` (`detail.value`).
 * The options are its `<IonSegmentButton>` children.
 */
@CSSType('IonSegment')
export abstract class IonSegmentBase extends View {
  declare ionColor: string;
  declare value: string;
  declare disabled: boolean;
  readonly buttons: IonSegmentButton[] = [];

  constructor() {
    super();
    this.cssClasses.add('ion-segment');
  }

  _addChildFromBuilder(_name: string, child: unknown): void {
    if (!(child instanceof IonSegmentButton)) return;
    this.buttons.push(child);
    this._addView(child);
    this.rebuild();
  }

  _removeView(child: any): void {
    const i = this.buttons.indexOf(child);
    if (i >= 0) this.buttons.splice(i, 1);
    super._removeView(child);
    this.rebuild();
  }

  get selectedIndex() {
    return this.buttons.findIndex((b) => b.value === this.value);
  }

  initNativeView(): void {
    super.initNativeView();
    this.rebuild();
  }

  /** Recreate the native segments from the buttons. */
  rebuild(): void {
    if (this.nativeViewProtected) this.buildNative();
  }

  refreshIonStyle(): void {
    if (this.nativeViewProtected) this.applyNativeStyle();
  }

  /** Called by the native control when the user picks a segment. */
  protected userSelected(index: number) {
    const value = this.buttons[index]?.value;
    if (value === undefined || value === this.value) return;
    this.value = value;
    this.notify({ eventName: 'ionChange', object: this, value, detail: { value } });
  }

  protected abstract buildNative(): void;
  protected abstract syncSelection(): void;
  protected abstract applyNativeStyle(): void;
}

new Property<IonSegmentBase, string>({ name: 'value', valueChanged: (t) => t.nativeViewProtected && (t as any).syncSelection() }).register(IonSegmentBase);
new Property<IonSegmentBase, boolean>({ name: 'disabled', defaultValue: false, valueConverter: booleanConverter, valueChanged: (t) => t.rebuild() }).register(IonSegmentBase);
makeIonColorProperty(IonSegmentBase);
