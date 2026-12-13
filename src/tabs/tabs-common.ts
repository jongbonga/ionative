import { CSSType, GridLayout, Image, Label, Property, View, booleanConverter } from '@nativescript/core';
import { makeIonColorProperty } from '../common/ion-color';
import { ICONS } from '../overlay/overlay-common';
import { IonBadge } from '../badge/badge';

/** `<IonTab tab="home">`: one tab's content inside `<IonTabs>`, shown while selected. */
@CSSType('IonTab')
export class IonTab extends GridLayout {
  tab = '';
}

/** `<IonTabButton tab="home">` with an `<IonIcon>` and an `<IonLabel>`: one item of the native tab bar. */
@CSSType('IonTabButton')
export class IonTabButton extends View {
  tab = '';
  icon?: string;
  declare disabled: boolean;
  bar?: IonTabBarBase;
  private label?: Label;
  /** An `<IonBadge>` child, shown as the native tab badge. */
  badge?: IonBadge;
  private sync = () => this.bar?.refreshItems();

  get text() {
    return this.label?.text ?? '';
  }
  /** [SF Symbol, Android drawable] for the icon name. */
  get symbol() {
    return ICONS[this.icon ?? ''] ?? [this.icon ?? '', this.icon ?? ''];
  }

  _addChildFromBuilder(_name: string, value: any): void {
    if (value instanceof IonBadge) {
      this.badge = value;
      value.on('textChange', this.sync);
    } else if (value instanceof Image) this.icon = (value as any).name;
    else if (value instanceof Label) {
      this.label = value;
      value.on('textChange', this.sync);
    }
    this.sync();
  }
}
new Property<IonTabButton, boolean>({ name: 'disabled', defaultValue: false, valueConverter: booleanConverter, valueChanged: (b) => b.bar?.refreshItems() }).register(IonTabButton);

/**
 * Shared logic for `<IonTabBar>`: its `<IonTabButton>` children become the items of the native bar
 * (UITabBar / Material BottomNavigationView). `selectedTab` marks the selected one; `color` paints the bar.
 */
@CSSType('IonTabBar')
export abstract class IonTabBarBase extends View {
  declare ionColor: string;
  readonly buttons: IonTabButton[] = [];
  /** Ionic's `slot="top"` puts the bar above the tabs (Material tabs on Android); the default is the bottom bar. */
  declare slot: string;
  selectedTab?: string;
  tabs?: { select(tab: string): void };

  _addChildFromBuilder(_name: string, value: any): void {
    if (!(value instanceof IonTabButton)) return;
    value.bar = this;
    this.buttons.push(value);
    this.refreshItems();
  }

  _removeView(view: any): void {
    this.buttons.splice(this.buttons.indexOf(view) >>> 0, 1);
    this.refreshItems();
  }

  /** The native bar picked the item at `index`. */
  protected picked(index: number) {
    const tab = this.buttons[index]?.tab;
    if (tab) this.tabs?.select(tab);
  }

  /** Rebuilds the native items, then selects `selectedTab`. */
  abstract refreshItems(): void;
  abstract applySelection(): void;
  abstract refreshIonStyle(): void;
}
makeIonColorProperty(IonTabBarBase as any);

/**
 * `<IonTabs>`: `<IonTab>` children and an `<IonTabBar>`, as in Ionic. Fires `ionTabsWillChange` and
 * `ionTabsDidChange` with `detail.tab`; `select(tab)` and `getSelected()` work like Ionic's. In Angular, a
 * `<router-outlet>` in place of the `<IonTab>`s makes the tabs follow the router (each button's `tab` is a child route).
 */
@CSSType('IonTabs')
export class IonTabs extends GridLayout {
  private selected?: string;
  private bar?: IonTabBarBase;

  constructor() {
    super();
    this.rows = '*, auto';
    this.cssClasses.add('ion-tabs');
  }

  _registerLayoutChild(child: View) {
    super._registerLayoutChild(child);
    if (child instanceof IonTabBarBase) {
      const top = child.slot === 'top';
      this.rows = top ? 'auto, *' : '*, auto';
      for (const c of this.getChildren()) GridLayout.setRow(c, c === child ? (top ? 0 : 1) : top ? 1 : 0);
      this.bar = child;
      child.tabs = this;
      child.selectedTab = this.selected;
      child.applySelection();
    } else {
      GridLayout.setRow(child, this.bar?.slot === 'top' ? 1 : 0);
      if (!(child instanceof IonTab)) return;
      if (this.selected === undefined) this.select(child.tab);
      else child.visibility = child.tab === this.selected ? 'visible' : 'collapse';
    }
  }

  async select(tab: string) {
    if (tab === this.selected) return false;
    this.notify({ eventName: 'ionTabsWillChange', object: this, tab, detail: { tab } } as any);
    this.selected = tab;
    for (const child of this.getChildren()) if (child instanceof IonTab) child.visibility = child.tab === tab ? 'visible' : 'collapse';
    if (this.bar) {
      this.bar.selectedTab = tab;
      this.bar.applySelection();
    }
    this.notify({ eventName: 'ionTabsDidChange', object: this, tab, detail: { tab } } as any);
    return true;
  }

  async getSelected() {
    return this.selected;
  }

  async getTab(tab: string) {
    return this.getChildren().find((c) => c instanceof IonTab && c.tab === tab) as IonTab | undefined;
  }

  private getChildren() {
    const children: View[] = [];
    this.eachChildView((c) => {
      children.push(c as View);
      return true;
    });
    return children;
  }
}
