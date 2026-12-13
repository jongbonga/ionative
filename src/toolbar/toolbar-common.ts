import { ActionBar, ActionItem, CSSType, Frame, Label, NavigationButton, Property, View, isIOS } from '@nativescript/core';
import { makeIonColorProperty } from '../common/ion-color';
import { iconSvg } from '../icon/icon-common';
import { ioniconFile } from '../icon/icon-render';
import { arrowBackSharp, menuOutline, menuSharp } from '../icon/builtin';

/** Toolbar icon size: Ionic's ios toolbar icons are 28, md's 24. */
const BAR_ICON = isIOS ? 28 : 24;

/** `<IonHeader>`: holds the page's `<IonToolbar>`, which becomes the native navigation bar. Not drawn itself. */
@CSSType('IonHeader')
export class IonHeader extends View {
  createNativeView() {
    return isIOS ? UIView.new() : new android.view.View(this._context);
  }
}

/** `<IonTitle>`: the toolbar title. `size="large"` gives iOS's large title. */
@CSSType('IonTitle')
export class IonTitle extends Label {
  declare size: 'large' | 'small' | undefined;
}
new Property<IonTitle, string>({ name: 'size', valueChanged: (t) => (t.parent as any)?.refreshItems?.() }).register(IonTitle as any);

/** `<IonBackButton>`: iOS already shows the native back button; Android gets a back arrow that goes back. */
@CSSType('IonBackButton')
export class IonBackButton extends View {}

/** `<IonMenuButton>`: opens the side menu (`menu` names one, as in Ionic). */
@CSSType('IonMenuButton')
export class IonMenuButton extends View {
  declare menu: string;
}
new Property<IonMenuButton, string>({ name: 'menu' }).register(IonMenuButton);

/** Ionic's `slot`: `start` / `secondary` on the leading side, `end` / `primary` on the trailing side. */
const isStart = (slot?: string) => slot === 'start' || slot === 'secondary';

/**
 * `<IonButtons slot="start|end">`: buttons for the toolbar. Each `<IonButton>` (its `text`, or an `<IonIcon>` /
 * `icon` for an icon button), `<IonBackButton>` and `<IonMenuButton>` becomes a native bar button.
 */
@CSSType('IonButtons')
export class IonButtons extends View {
  declare slot: string;
  readonly buttons: View[] = [];
  toolbar?: IonToolbarBase;

  _addChildFromBuilder(_name: string, value: any): void {
    if (value instanceof View) this.buttons.push(value);
    this.toolbar?.refreshItems();
  }

  _removeView(view: any): void {
    this.buttons.splice(this.buttons.indexOf(view), 1);
    this.toolbar?.refreshItems();
  }
}

/** Opens a menu; set by the menu module so the toolbar doesn't import it. */
export const menuButtonHandler: { toggle?: (menu?: string) => void } = {};

/**
 * Shared logic for `<IonToolbar>`: an ActionBar whose `<IonTitle>` and `<IonButtons>` children become the
 * title and bar buttons; `color` paints the bar. Inside `<IonHeader>` it is the page's navigation bar.
 */
@CSSType('IonToolbar')
export abstract class IonToolbarBase extends ActionBar {
  declare ionColor: string;
  // The <IonTitle> is stored in ActionBar's own `titleView`, which also makes it a child for CSS.
  private get ionTitle(): IonTitle | undefined {
    return this.titleView as IonTitle | undefined;
  }
  private groups: IonButtons[] = [];
  private syncTitle = () => this.refreshItems();

  constructor() {
    super();
    this.cssClasses.add('ion-toolbar');
    // Ionicons are template images: the bar tints them (iOS's default draws icon files as they are).
    if (isIOS) this.iosIconRenderingMode = 'alwaysTemplate';
  }

  _addChildFromBuilder(name: string, value: any): void {
    if (value instanceof IonTitle) {
      this.titleView = value;
      value.on('propertyChange', this.syncTitle);
    } else if (value instanceof IonButtons) {
      value.toolbar = this;
      this.groups.push(value);
    } else return (ActionBar.prototype as any)._addChildFromBuilder.call(this, name, value);
    this.refreshItems();
  }

  _removeView(view: any): void {
    if (view === this.titleView) this.titleView = undefined as any;
    else if (view instanceof IonButtons) this.groups.splice(this.groups.indexOf(view), 1);
    else return super._removeView(view);
    this.refreshItems();
  }

  /** Rebuilds the title, navigation button and action items from the children. */
  refreshItems(): void {
    this.title = this.ionTitle?.text ?? '';
    (this as any).iosLargeTitle = this.ionTitle?.size === 'large';
    let navigation: NavigationButton | undefined;
    const items: ActionItem[] = [];
    for (const group of this.groups) {
      for (const button of group.buttons) {
        if (button instanceof IonBackButton || button instanceof IonMenuButton) {
          // iOS draws its own back button; Android's start slot is the navigation icon.
          if (isIOS && button instanceof IonBackButton) continue;
          const item = this.createNavigationItem(button);
          if (isIOS) {
            item.ios.position = 'left';
            items.push(item as ActionItem);
          } else navigation = item as NavigationButton;
          continue;
        }
        const item = new ActionItem();
        const b = button as any;
        const svg = iconSvg(b.icon);
        if (svg) item.icon = ioniconFile(svg, BAR_ICON);
        else item.text = b.text ?? '';
        if (isIOS) item.ios.position = isStart(group.slot) ? 'left' : 'right';
        else item.android.position = 'actionBar';
        item.on('tap', () => button.notify({ eventName: 'tap', object: button }));
        items.push(item);
      }
    }
    this.navigationButton = navigation!;
    (this.actionItems as any).setItems(items);
    if (this.nativeViewProtected) this.applyNativeStyle();
  }

  private createNavigationItem(button: IonBackButton | IonMenuButton) {
    const item = isIOS ? new ActionItem() : new NavigationButton();
    const back = button instanceof IonBackButton;
    // Ionic's icons: menu-outline (ios) / menu-sharp (md), and md's arrow-back-sharp. iOS keeps its native back button.
    item.icon = ioniconFile(isIOS ? menuOutline : back ? arrowBackSharp : menuSharp, BAR_ICON);
    item.on('tap', () => {
      button.notify({ eventName: 'tap', object: button });
      if (back) Frame.topmost()?.goBack();
      else menuButtonHandler.toggle?.((button as IonMenuButton).menu);
    });
    return item;
  }

  onLoaded(): void {
    super.onLoaded();
    this.refreshItems();
  }

  refreshIonStyle(): void {
    if (this.nativeViewProtected) this.applyNativeStyle();
  }

  protected abstract applyNativeStyle(): void;
}
makeIonColorProperty(IonToolbarBase);
// ActionBar reads `color` back as the title Color, so the getter returns the style color; the setter stays Ionic's `color`.
const ionColorAccessor = Object.getOwnPropertyDescriptor(IonToolbarBase.prototype, 'color')!;
Object.defineProperty(IonToolbarBase.prototype, 'color', {
  ...ionColorAccessor,
  get(this: IonToolbarBase) {
    return this.style.color;
  },
});
