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
      if (button.badge?.text) {
        item.badgeValue = button.badge.text;
        if (button.badge.ionColor) item.badgeColor = resolveIonColor(button.badge, button.badge.ionColor).base.ios;
      }
      items.addObject(item);
    });
    bar.setItemsAnimated(items, false);
    this.refreshIonStyle();
    this.applySelection();
  }

  applySelection() {
    const bar = this.nativeViewProtected as UITabBar;
    const index = this.buttons.findIndex((b) => b.tab === this.selectedTab);
    const items = bar?.items;
    if (items && index >= 0 && index < items.count) bar.selectedItem = items.objectAtIndex(index);
  }

  refreshIonStyle() {
    const bar = this.nativeViewProtected as UITabBar;
    if (!bar) return;
    const color = this.ionColor ? resolveIonColor(this, this.ionColor) : undefined;
    bar.tintColor = color ? color.contrast.ios : resolveIonColor(this, 'primary').base.ios;
    bar.unselectedItemTintColor = color?.contrast.ios.colorWithAlphaComponent(0.7) ?? null;
    // An appearance, so the color also paints the iOS 26 floating glass bar.
    const appearance = UITabBarAppearance.new();
    if (color) {
      appearance.configureWithOpaqueBackground();
      appearance.backgroundColor = color.base.ios;
      for (const layout of [appearance.stackedLayoutAppearance, appearance.inlineLayoutAppearance, appearance.compactInlineLayoutAppearance]) {
        for (const [state, c] of [[layout.normal, bar.unselectedItemTintColor], [layout.selected, color.contrast.ios]] as const) {
          state.iconColor = c;
          state.titleTextAttributes = NSDictionary.dictionaryWithObjectForKey(c, NSForegroundColorAttributeName) as any;
        }
      }
    } else appearance.configureWithDefaultBackground();
    // iOS 26 draws a floating glass capsule that ignores the appearance background: paint the bar's own view.
    bar.backgroundColor = color?.base.ios ?? null;
    bar.standardAppearance = appearance;
    bar.scrollEdgeAppearance = appearance;
    // The appearance's badge color would override each item's: give colored badges their own appearance.
    this.buttons.forEach((button, i) => {
      const items = bar.items;
      if (!button.badge?.ionColor || !items || i >= items.count) return;
      const own = appearance.copy() as UITabBarAppearance;
      const badge = resolveIonColor(button.badge, button.badge.ionColor).base.ios;
      for (const layout of [own.stackedLayoutAppearance, own.inlineLayoutAppearance, own.compactInlineLayoutAppearance]) {
        layout.normal.badgeBackgroundColor = badge;
        layout.selected.badgeBackgroundColor = badge;
      }
      items.objectAtIndex(i).standardAppearance = own;
    });
  }
}
