import { CSSType, Color, CoreTypes, GridLayout, Label, Property, StackLayout, booleanConverter, isIOS, type View } from '@nativescript/core';
import { ionBackgroundColor, themeColor } from '../common/theme';
import { resolveIonColor } from '../common/color';
import { makeIonColorProperty } from '../common/ion-color';

/**
 * `<IonItemOption color expandable (tap)>Delete</IonItemOption>`: one action revealed behind a sliding item,
 * filled with its color (`primary` by default) and its contrast text, as in Ionic.
 */
@CSSType('IonItemOption')
export class IonItemOption extends Label {
  declare ionColor: string;
  declare expandable: boolean;
  declare disabled: boolean;

  constructor() {
    super();
    this.cssClasses.add('ion-item-option');
    this.padding = '0 16';
    this.minWidth = 72;
    this.verticalAlignment = 'stretch';
    this.textAlignment = 'center';
    this.style.fontSize = isIOS ? 16 : 14;
    if (!isIOS) this.style.textTransform = 'uppercase';
    // Closes the item after the tap, like Ionic's options do once handled.
    this.on('tap', () => (this.parent?.parent as unknown as IonItemSlidingBase)?.close());
  }

  onLoaded() {
    super.onLoaded();
    this.refreshIonStyle();
  }

  refreshIonStyle() {
    const { base, contrast } = resolveIonColor(this, this.ionColor || 'primary');
    this.style.backgroundColor = base;
    this.style.color = contrast;
    this.opacity = this.disabled ? 0.5 : 1;
    this.isUserInteractionEnabled = !this.disabled;
  }
}
makeIonColorProperty(IonItemOption);
for (const name of ['expandable', 'disabled'])
  new Property<IonItemOption, boolean>({ name, defaultValue: false, valueConverter: booleanConverter, valueChanged: (o) => o.refreshIonStyle() }).register(IonItemOption);

/** `<IonItemOptions side="end">`: the options revealed by swiping the item toward the other side. Fires `ionSwipe` on a full swipe of an `expandable` option. */
@CSSType('IonItemOptions')
export class IonItemOptions extends StackLayout {
  declare side: 'start' | 'end';

  constructor() {
    super();
    this.cssClasses.add('ion-item-options');
    this.orientation = 'horizontal';
    this.horizontalAlignment = 'right';
  }
}
new Property<IonItemOptions, string>({
  name: 'side',
  defaultValue: 'end',
  valueChanged: (o, _old, side) => (o.horizontalAlignment = side === 'start' ? 'left' : 'right'),
}).register(IonItemOptions);

/**
 * `<IonItemSliding>` with an `<IonItem>` and `<IonItemOptions>`: Ionic's swipe-to-reveal row. Neither platform's
 * row actions can wrap an arbitrary NativeScript view, so the item slides over its options with a horizontal pan.
 * Fires `ionDrag` (`detail.amount`, `detail.ratio`). Methods: `open(side)`, `close()`, `closeOpened()`, `getOpenAmount()`.
 */
@CSSType('IonItemSliding')
export abstract class IonItemSlidingBase extends GridLayout {
  declare disabled: boolean;
  private static opened?: IonItemSlidingBase;
  protected item?: View;
  private amount = 0;
  private startAmount = 0;

  constructor() {
    super();
    this.cssClasses.add('ion-item-sliding');
    this.clipToBounds = true;
  }

  _registerLayoutChild(child: View) {
    super._registerLayoutChild(child);
    if (child instanceof IonItemOptions) child.visibility = 'hidden';
    else {
      this.item = child;
      // In front of the options, and opaque so they stay hidden until it slides.
      child.style.zIndex = 1;
      if (!child.style.backgroundColor) child.style.backgroundColor = themeColor(this, '--ion-item-background', ionBackgroundColor(this).hex);
      child.on('tap', () => this.amount && this.close());
    }
  }

  private options(side: 'start' | 'end') {
    let found: IonItemOptions | undefined;
    this.eachChildView((c) => (c instanceof IonItemOptions && (c.side ?? 'end') === side && (found = c), !found));
    return found;
  }

  private optionsWidth(side: 'start' | 'end') {
    return this.options(side)?.getActualSize().width ?? 0;
  }

  onUnloaded(): void {
    // The static must not keep a row of a page that is gone.
    if (IonItemSlidingBase.opened === this) IonItemSlidingBase.opened = undefined;
    super.onUnloaded();
  }

  getOpenAmount() {
    return Promise.resolve(this.amount);
  }

  /** Called by the platform pan: `dx` since the drag began. */
  protected dragStart() {
    if (IonItemSlidingBase.opened && IonItemSlidingBase.opened !== this) IonItemSlidingBase.opened.close();
    this.startAmount = this.amount;
  }

  protected dragMove(dx: number) {
    let amount = this.startAmount - dx;
    const end = this.optionsWidth('end'), start = this.optionsWidth('start');
    const max = this.expandable('end') ? Infinity : end, min = this.expandable('start') ? -Infinity : -start;
    // Past the options it resists, as Ionic's does.
    if (amount > max) amount = max + (amount - max) * 0.3;
    if (amount < min) amount = min + (amount - min) * 0.3;
    if (!end && amount > 0) amount = 0;
    if (!start && amount < 0) amount = 0;
    this.slideTo(amount, false);
  }

  protected dragEnd(velocity: number) {
    const amount = this.amount, total = this.getActualSize().width;
    const side = amount > 0 ? 'end' : 'start';
    const options = this.options(side);
    const width = this.optionsWidth(side);
    // A full swipe of an expandable option.
    if (options && this.expandable(side) && Math.abs(amount) > total * 0.6) {
      this.slideTo(side === 'end' ? total : -total, true);
      options.notify({ eventName: 'ionSwipe', object: options, side, detail: { side } });
      return;
    }
    const flung = Math.abs(velocity) > 300 && Math.sign(-velocity) === Math.sign(amount);
    const open = width && (flung || Math.abs(amount) > width / 2);
    this.slideTo(open ? (side === 'end' ? width : -width) : 0, true);
  }

  private expandable(side: 'start' | 'end') {
    const options = this.options(side);
    let found = false;
    options?.eachChildView((c) => (c instanceof IonItemOption && c.expandable && (found = true), !found));
    return found;
  }

  open(side: 'start' | 'end' = 'end') {
    this.dragStart();
    this.slideTo(side === 'end' ? this.optionsWidth('end') : -this.optionsWidth('start'), true);
    return Promise.resolve();
  }

  close() {
    this.slideTo(0, true);
    return Promise.resolve();
  }

  closeOpened() {
    const opened = IonItemSlidingBase.opened;
    opened?.close();
    return Promise.resolve(!!opened);
  }

  private slideTo(amount: number, animated: boolean) {
    this.amount = amount;
    IonItemSlidingBase.opened = amount ? this : IonItemSlidingBase.opened === this ? undefined : IonItemSlidingBase.opened;
    for (const side of ['start', 'end'] as const) {
      const o = this.options(side);
      if (o) o.visibility = (side === 'end' ? amount > 0 : amount < 0) ? 'visible' : 'hidden';
    }
    if (!this.item) return;
    if (animated) this.item.animate({ translate: { x: -amount, y: 0 }, duration: 250, curve: CoreTypes.AnimationCurve.easeOut });
    else this.item.translateX = -amount;
    const width = this.optionsWidth(amount > 0 ? 'end' : 'start') || 1;
    this.notify({ eventName: 'ionDrag', object: this, detail: { amount, ratio: amount / width } });
  }
}
new Property<IonItemSlidingBase, boolean>({ name: 'disabled', defaultValue: false, valueConverter: booleanConverter }).register(IonItemSlidingBase);
