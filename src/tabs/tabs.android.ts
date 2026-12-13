import { resolveIonColor } from '../common/color';
import { materialContext } from '../common/material-context';
import { IonTabBarBase } from './tabs-common';
import { iconSvg } from '../icon/icon-common';
import { ioniconImage } from '../icon/icon-render';
export * from './tabs-common';

/** Android: Material's BottomNavigationView (up to five items), with system or app drawables. */
export class IonTabBar extends IonTabBarBase {
  createNativeView() {
    const nav = new com.google.android.material.bottomnavigation.BottomNavigationView(materialContext(this._context));
    nav.setLabelVisibilityMode(com.google.android.material.navigation.NavigationBarView.LABEL_VISIBILITY_LABELED);
    nav.setOnItemSelectedListener(
      new com.google.android.material.navigation.NavigationBarView.OnItemSelectedListener({
        onNavigationItemSelected: (item) => {
          this.picked(item.getItemId());
          return true;
        },
      }),
    );
    return nav;
  }

  initNativeView() {
    super.initNativeView();
    this.refreshItems();
  }

  refreshItems() {
    const nav = this.nativeViewProtected as com.google.android.material.bottomnavigation.BottomNavigationView;
    if (!nav) return;
    const context = nav.getContext();
    const menu = nav.getMenu();
    menu.clear();
    this.buttons.slice(0, nav.getMaxItemCount()).forEach((button, i) => {
      const item = menu.add(0, i, i, button.text);
      const svg = iconSvg(button.icon);
      if (svg) item.setIcon(ioniconImage(svg, 24));
      item.setEnabled(!button.disabled);
    });
    this.refreshIonStyle();
    this.applySelection();
  }

  applySelection() {
    const nav = this.nativeViewProtected as com.google.android.material.bottomnavigation.BottomNavigationView;
    const index = this.buttons.findIndex((b) => b.tab === this.selectedTab);
    if (nav && index >= 0 && index < nav.getMenu().size()) nav.setSelectedItemId(index);
  }

  refreshIonStyle() {
    const nav = this.nativeViewProtected as com.google.android.material.bottomnavigation.BottomNavigationView;
    if (!nav || !this.ionColor) return;
    const { base, contrast } = resolveIonColor(this, this.ionColor);
    nav.setBackgroundColor(base.android);
    const states = Array.create('[I', 2);
    states[0] = Array.create('int', 1);
    states[0][0] = android.R.attr.state_checked;
    states[1] = Array.create('int', 0);
    const colors = Array.create('int', 2);
    colors[0] = contrast.android;
    colors[1] = android.graphics.Color.argb(178, android.graphics.Color.red(contrast.android), android.graphics.Color.green(contrast.android), android.graphics.Color.blue(contrast.android));
    const tint = new android.content.res.ColorStateList(states, colors);
    nav.setItemIconTintList(tint);
    nav.setItemTextColor(tint);
  }
}
