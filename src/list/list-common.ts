import { CSSType, Color, ContentView, FlexboxLayout, Label, Property, StackLayout, View, booleanConverter, isIOS } from '@nativescript/core';
import { makeIonColorProperty } from '../common/ion-color';
import { resolveIonColor, withAlpha } from '../common/color';

export type IonItemLines = 'full' | 'inset' | 'none';

/** `<IonLabel>`: text that wraps, with Ionic's `color`. */
@CSSType('IonLabel')
export class IonLabel extends Label {
  declare ionColor: string;
  constructor() {
    super();
    this.textWrap = true;
    this.cssClasses.add('ion-label');
  }
  onLoaded(): void {
    super.onLoaded();
    this.refreshIonStyle();
  }
  refreshIonStyle() {
    if (this.ionColor) this.style.color = resolveIonColor(this, this.ionColor).base;
  }
}
makeIonColorProperty(IonLabel);

/** `<IonNote>`: secondary text, usually `slot="end"` in an item. */
@CSSType('IonNote')
export class IonNote extends IonLabel {
  constructor() {
    super();
    this.textWrap = false;
    this.cssClasses.add('ion-note');
  }
}

/**
 * Shared logic for `<IonList>`: a group of items. `inset` gives the rounded, inset-grouped card on iOS and
 * an inset card on Android; `lines` sets the separators of every item that doesn't set its own.
 */
@CSSType('IonList')
export abstract class IonListBase extends StackLayout {
  declare inset: boolean;
  declare lines: IonItemLines;

  constructor() {
    super();
    this.cssClasses.add('ion-list');
  }

  onLoaded(): void {
    super.onLoaded();
    this.refreshIonStyle();
  }

  // Items added or removed later (an @for, a ListView) move the inset list's last item.
  _registerLayoutChild(child: View): void {
    super._registerLayoutChild(child);
    if (this.isLoaded) this.refreshIonStyle();
  }

  _unregisterLayoutChild(child: View): void {
    super._unregisterLayoutChild(child);
    if (this.isLoaded) this.refreshIonStyle();
  }

  refreshIonStyle(): void {
    this.cssClasses[this.inset ? 'add' : 'delete']('ion-list-inset');
    this._onCssStateChange();
    const items = this.getItems();
    // Like Ionic, the last item of an inset list has no separator.
    items.forEach((item, i) => item.refreshIonStyle(this.inset && i === items.length - 1));
    if (this.nativeViewProtected) this.applyNativeStyle();
  }

  private getItems() {
    const items: IonItemBase[] = [];
    this.eachLayoutChild((child) => child instanceof IonItemBase && items.push(child));
    return items;
  }

  protected abstract applyNativeStyle(): void;
}
new Property<IonListBase, boolean>({ name: 'inset', defaultValue: false, valueConverter: booleanConverter, valueChanged: (t) => t.refreshIonStyle() }).register(IonListBase);
new Property<IonListBase, IonItemLines>({ name: 'lines', valueChanged: (t) => t.refreshIonStyle() }).register(IonListBase);

const ORDER: Record<string, number> = { start: 0, end: 2 };

/**
 * Shared logic for `<IonItem>`: a row with `slot="start"` / default / `slot="end"` children,
 * Ionic's `button`, `detail` (chevron), `lines`, `color` and `disabled`. A flex row, so children are
 * centered in the item's min-height; the separator is drawn natively under it.
 */
@CSSType('IonItem')
export abstract class IonItemBase extends FlexboxLayout {
  declare ionColor: string;
  declare button: boolean;
  declare detail: boolean | undefined;
  declare lines: IonItemLines | undefined;
  declare disabled: boolean;
  protected chevron?: View;
  private last = false;
  // FlexboxLayout ignores min-height, so an empty, zero-width child holds the row open to it.
  private spacer = new ContentView();

  constructor() {
    super();
    this.cssClasses.add('ion-item');
    this.alignItems = 'center';
    this.spacer.width = 0;
    FlexboxLayout.setOrder(this.spacer, 4);
    this.addChild(this.spacer);
  }

  // Children are ordered by slot; the default slot takes the free space.
  _registerLayoutChild(child: View): void {
    const slot = (child as any).slot as string | undefined;
    if (child !== this.chevron && child !== this.spacer) {
      FlexboxLayout.setOrder(child, ORDER[slot!] ?? 1);
      if (slot) {
        FlexboxLayout.setFlexShrink(child, 0);
        child.margin = slot === 'start' ? '0 16 0 0' : '0 0 0 12';
      } else FlexboxLayout.setFlexGrow(child, 1);
    }
    super._registerLayoutChild(child);
  }

  onLoaded(): void {
    super.onLoaded();
    this.refreshIonStyle(this.last);
  }

  /** The separator to draw: `none` for the last item of an inset list. */
  get resolvedLines(): IonItemLines {
    return this.last ? 'none' : (this.lines ?? (this.parent as IonListBase)?.lines ?? 'inset');
  }

  get showsDetail() {
    return this.detail ?? (this.button && this.defaultDetail);
  }

  refreshIonStyle(last = this.last): void {
    this.last = last;
    this.spacer.height = this.minHeight;
    if (this.showsDetail && !this.chevron) {
      this.chevron = this.createChevron();
      FlexboxLayout.setOrder(this.chevron, 3);
      FlexboxLayout.setFlexShrink(this.chevron, 0);
      this.chevron.marginLeft = 8;
      this.addChild(this.chevron);
    }
    if (this.chevron) this.chevron.visibility = this.showsDetail ? 'visible' : 'collapse';
    if (this.ionColor) {
      const { base, contrast } = resolveIonColor(this, this.ionColor);
      this.style.backgroundColor = base;
      this.style.color = contrast;
    }
    this.opacity = this.disabled ? 0.4 : 1;
    this.isUserInteractionEnabled = !this.disabled;
    if (this.nativeViewProtected) this.applyNativeStyle();
  }

  protected abstract defaultDetail: boolean;
  protected abstract createChevron(): View;
  protected abstract applyNativeStyle(): void;
}
const refreshItem = (t: IonItemBase) => t.refreshIonStyle();
for (const name of ['button', 'disabled'] as const)
  new Property<IonItemBase, boolean>({ name, defaultValue: false, valueConverter: booleanConverter, valueChanged: refreshItem }).register(IonItemBase);
new Property<IonItemBase, boolean>({ name: 'detail', valueConverter: booleanConverter, valueChanged: refreshItem }).register(IonItemBase);
new Property<IonItemBase, IonItemLines>({ name: 'lines', valueChanged: refreshItem }).register(IonItemBase);
makeIonColorProperty(IonItemBase);

const textColor = (view: View) => new Color(view.style.getCssVariable('--ion-text-color') || '#000000');

/**
 * `<IonListHeader>`: a section title above a list, usually an `<IonLabel>` and an optional `<IonButton>`.
 * Ionic ios: 22 bold; md: 14, dimmed.
 */
@CSSType('IonListHeader')
export class IonListHeader extends FlexboxLayout {
  declare ionColor: string;

  constructor() {
    super();
    this.cssClasses.add('ion-list-header');
    this.alignItems = 'center';
    this.justifyContent = 'space-between';
    this.padding = isIOS ? '16 20 4 20' : '12 16 4 16';
    this.style.fontSize = isIOS ? 22 : 14;
    this.style.fontWeight = isIOS ? 'bold' : '500';
  }

  onLoaded() {
    super.onLoaded();
    this.refreshIonStyle();
  }

  refreshIonStyle() {
    const { base, contrast } = resolveIonColor(this, this.ionColor);
    if (this.ionColor) this.style.backgroundColor = base;
    this.style.color = this.ionColor ? contrast : isIOS ? textColor(this) : withAlpha(textColor(this), 0.6);
  }
}
makeIonColorProperty(IonListHeader);

/**
 * `<IonItemDivider>`: a section row between items, with `slot="start"` / `slot="end"` children and `color`.
 * Ionic ios: a light gray band with 17 semibold text; md: the background with a divider line and 14 dimmed text.
 */
@CSSType('IonItemDivider')
export class IonItemDivider extends FlexboxLayout {
  declare ionColor: string;

  constructor() {
    super();
    this.cssClasses.add('ion-item-divider');
    this.alignItems = 'center';
    this.minHeight = isIOS ? 28 : 30;
    this.padding = isIOS ? '4 20' : '4 16';
    this.style.fontSize = isIOS ? 17 : 14;
    this.style.fontWeight = isIOS ? '600' : 'normal';
  }

  _registerLayoutChild(child: View) {
    const slot = (child as any).slot as string | undefined;
    FlexboxLayout.setOrder(child, ORDER[slot!] ?? 1);
    if (!slot) FlexboxLayout.setFlexGrow(child, 1);
    else child.margin = slot === 'start' ? '0 16 0 0' : '0 0 0 12';
    super._registerLayoutChild(child);
  }

  onLoaded() {
    super.onLoaded();
    this.refreshIonStyle();
  }

  refreshIonStyle() {
    const text = textColor(this);
    const { base, contrast } = resolveIonColor(this, this.ionColor);
    this.style.backgroundColor = this.ionColor ? base : isIOS ? withAlpha(text, 0.06) : new Color(this.style.getCssVariable('--ion-background-color') || '#ffffff');
    this.style.color = this.ionColor ? contrast : withAlpha(text, 0.6);
    this.style.borderBottomWidth = isIOS ? 0 : 1;
    this.style.borderBottomColor = withAlpha(text, 0.13);
  }
}
makeIonColorProperty(IonItemDivider);

/** `<IonItemGroup>`: groups an `<IonItemDivider>` with its items. */
@CSSType('IonItemGroup')
export class IonItemGroup extends StackLayout {
  constructor() {
    super();
    this.cssClasses.add('ion-item-group');
  }
}
