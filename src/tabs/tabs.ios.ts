import { resolveIonColor } from '../common/color';
import { IonTabBarBase } from './tabs-common';
import { iconSvg } from '../icon/icon-common';
import { ioniconImage } from '../icon/icon-render';
export * from './tabs-common';

@NativeClass()
class TabBarDelegate extends NSObject implements UITabBarDelegate {
  static ObjCProtocols = [UITabBarDelegate];
  owner?: WeakRef<IonTabBar>;
  tabBarDidSelectItem(_bar: UITabBar, item: UITabBarItem) {
    (this.owner?.deref() as any)?.picked(item.tag);
  }
}

/** iOS: a UITabBar with an SF Symbol item per button, tinted with the primary color like Ionic's. */
export class IonTabBar extends IonTabBarBase {
  private delegate?: TabBarDelegate;

  createNativeView() {
    return UITabBar.new();
  }

  initNativeView() {
    super.initNativeView();
    this.delegate = TabBarDelegate.new() as TabBarDelegate;
    this.delegate.owner = new WeakRef(this);
    (this.nativeViewProtected as UITabBar).delegate = this.delegate;
    this.refreshItems();
  }

  refreshItems() {
    const bar = this.nativeViewProtected as UITabBar;
    if (!bar) return;
    const items = NSMutableArray.new<UITabBarItem>();
    this.buttons.forEach((button, i) => {
      const svg = iconSvg(button.icon);
      const item = UITabBarItem.alloc().initWithTitleImageTag(button.text, svg ? ioniconImage(svg, 26) : null, i);
      item.enabled = !button.disabled;
      items.addObject(item);
    });
    bar.setItemsAnimated(items, false);
    this.refreshIonStyle();
    this.applySelection();
  }

  applySelection() {
    const bar = this.nativeViewProtected as UITabBar;
    const index = this.buttons.findIndex((b) => b.tab === this.selectedTab);
    if (bar && index >= 0 && index < bar.items.count) bar.selectedItem = bar.items.objectAtIndex(index);
  }

  refreshIonStyle() {
    const bar = this.nativeViewProtected as UITabBar;
    if (!bar) return;
    const color = this.ionColor ? resolveIonColor(this, this.ionColor) : undefined;
    bar.barTintColor = color?.base.ios ?? null;
    bar.tintColor = color ? color.contrast.ios : resolveIonColor(this, 'primary').base.ios;
    bar.unselectedItemTintColor = color?.contrast.ios.colorWithAlphaComponent(0.7) ?? null;
  }
}
