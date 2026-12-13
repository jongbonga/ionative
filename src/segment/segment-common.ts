import { CSSType, Property, View, booleanConverter } from '@nativescript/core';
import { makeIonColorProperty } from '../common/ion-color';

/** `<IonSegmentButton value="..">Label</IonSegmentButton>`: one option of an `<IonSegment>`. Draws nothing itself. */
@CSSType('IonSegmentButton')
export class IonSegmentButton extends View {
  declare value: string;
  /** Ionic 8: the id of the `<IonSegmentContent>` this button shows in an `<IonSegmentView>`. */
  declare contentId?: string;
  declare text: string;
  declare disabled: boolean;
}
const rebuildParent = (b: IonSegmentButton) => (b.parent as IonSegmentBase)?.rebuild?.();
for (const name of ['value', 'text', 'contentId'] as const) new Property<IonSegmentButton, string>({ name, valueChanged: rebuildParent }).register(IonSegmentButton);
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
  private static live = new Set<IonSegmentBase>();
  /** Set by `IonSegmentView` (kept out of this file so segments without views don't load it). */
  static showContent?: (from: View, id: string) => void;

  constructor() {
    super();
    this.cssClasses.add('ion-segment');
  }

  onLoaded() {
    super.onLoaded();
    IonSegmentBase.live.add(this);
  }

  onUnloaded() {
    IonSegmentBase.live.delete(this);
    super.onUnloaded();
  }

  /** A segment view was swiped to the content with this id: select the button that points at it. */
  static contentShown(id: string) {
    for (const segment of IonSegmentBase.live) {
      const index = segment.buttons.findIndex((b) => b.contentId === id);
      if (index >= 0) segment.userSelected(index);
    }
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

  /** Shows the selected button's `contentId` in its `<IonSegmentView>`. */
  showContent() {
    const id = this.buttons[this.selectedIndex]?.contentId;
    if (id) IonSegmentBase.showContent?.(this, id);
  }

  protected abstract buildNative(): void;
  protected abstract syncSelection(): void;
  protected abstract applyNativeStyle(): void;
}

new Property<IonSegmentBase, string>({
  name: 'value',
  valueChanged: (t) => {
    if (t.nativeViewProtected) (t as any).syncSelection();
    t.showContent();
  },
}).register(IonSegmentBase);
new Property<IonSegmentBase, boolean>({ name: 'disabled', defaultValue: false, valueConverter: booleanConverter, valueChanged: (t) => t.rebuild() }).register(IonSegmentBase);
makeIonColorProperty(IonSegmentBase);
