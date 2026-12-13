import { Color } from '@nativescript/core';
import { resolveIonColor } from '../common/color';
import { materialContext } from '../common/material-context';
import { IonTabBarBase } from './tabs-common';
export * from './tabs-common';

type TabLayout = com.google.android.material.tabs.TabLayout;
const isTabLayout = (view: any): view is TabLayout => view instanceof com.google.android.material.tabs.TabLayout;

/** Selected / unselected colors for the bar's items. */
function tints(selected: number, unselected: number) {
  const states = Array.create('[I', 2);
  states[0] = Array.create('int', 1);
  states[0][0] = android.R.attr.state_selected;
  states[1] = Array.create('int', 0);
  const colors = Array.create('int', 2);
  colors[0] = selected;
  colors[1] = unselected;
  return new android.content.res.ColorStateList(states, colors);
}

/**
 * Android: Material's BottomNavigationView (up to five items), with system or app drawables;
 * with `slot="top"`, Material's TabLayout (fixed tabs with an indicator, like Ionic md's top tabs).
 */
export class IonTabBar extends IonTabBarBase {
  private defaults?: { background: android.graphics.drawable.Drawable; icon: android.content.res.ColorStateList; text: android.content.res.ColorStateList };
  /** Set while the tabs are rebuilt or selected from code, so TabLayout's callbacks don't report a pick. */
  private quiet = false;

  createNativeView() {
    if (this.slot === 'top') return this.createTabLayout();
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

  private createTabLayout() {
    const T = com.google.android.material.tabs.TabLayout;
    const tabs = new T(materialContext(this._context));
    tabs.setTabMode(T.MODE_FIXED);
    tabs.setTabGravity(T.GRAVITY_FILL);
    tabs.addOnTabSelectedListener(
      new T.OnTabSelectedListener({
        onTabSelected: (tab) => !this.quiet && this.picked(tab.getPosition()),
        onTabUnselected: () => {},
        onTabReselected: () => {},
      }) as any,
    );
    return tabs;
  }

  initNativeView() {
    super.initNativeView();
    this.refreshItems();
  }

  refreshItems() {
    if (isTabLayout(this.nativeViewProtected)) return this.refreshTabs(this.nativeViewProtected);
    const nav = this.nativeViewProtected as com.google.android.material.bottomnavigation.BottomNavigationView;
    if (!nav) return;
    const context = nav.getContext();
    const menu = nav.getMenu();
    menu.clear();
    this.buttons.slice(0, nav.getMaxItemCount()).forEach((button, i) => {
      const name = button.symbol[1];
      const id = (android.R.drawable as any)[name] ?? context.getResources().getIdentifier(name, 'drawable', context.getPackageName());
      const item = menu.add(0, i, i, button.text);
      if (id) item.setIcon(id);
      item.setEnabled(!button.disabled);
      if (button.badge?.text) {
        const badge = nav.getOrCreateBadge(i);
        (badge as any).setText(button.badge.text);
        badge.setBackgroundColor(resolveIonColor(button.badge, button.badge.ionColor, 'danger').base.android);
      } else nav.removeBadge(i);
    });
    this.refreshIonStyle();
    this.applySelection();
  }

  private refreshTabs(tabs: TabLayout) {
    const context = tabs.getContext();
    this.quiet = true;
    tabs.removeAllTabs();
    this.buttons.forEach((button) => {
      const tab = tabs.newTab().setText(button.text);
      const name = button.symbol[1];
      const id = (android.R.drawable as any)[name] ?? context.getResources().getIdentifier(name, 'drawable', context.getPackageName());
      if (id && button.icon) tab.setIcon(id);
      if (button.badge?.text) {
        const badge = tab.getOrCreateBadge();
        (badge as any).setText(button.badge.text);
        badge.setBackgroundColor(resolveIonColor(button.badge, button.badge.ionColor, 'danger').base.android);
      }
      tabs.addTab(tab, false);
      tab.view.setEnabled(!button.disabled);
    });
    this.quiet = false;
    this.refreshIonStyle();
    this.applySelection();
  }

  applySelection() {
    if (isTabLayout(this.nativeViewProtected)) {
      const tabs = this.nativeViewProtected;
      const index = this.buttons.findIndex((b) => b.tab === this.selectedTab);
      this.quiet = true;
      if (index >= 0 && index < tabs.getTabCount()) tabs.selectTab(tabs.getTabAt(index));
      this.quiet = false;
      return;
    }
    const nav = this.nativeViewProtected as com.google.android.material.bottomnavigation.BottomNavigationView;
    const index = this.buttons.findIndex((b) => b.tab === this.selectedTab);
    if (nav && index >= 0 && index < nav.getMenu().size()) nav.setSelectedItemId(index);
  }

  refreshIonStyle() {
    if (isTabLayout(this.nativeViewProtected)) {
      // Ionic md: the primary color marks the selected tab on the surface; `color` fills the bar.
      const tabs = this.nativeViewProtected;
      const text = resolveIonColor(this, undefined, 'medium').base.android;
      const { base, contrast } = resolveIonColor(this, this.ionColor || 'primary');
      const [selected, unselected] = this.ionColor ? [contrast.android, android.graphics.Color.argb(178, android.graphics.Color.red(contrast.android), android.graphics.Color.green(contrast.android), android.graphics.Color.blue(contrast.android))] : [base.android, text];
      tabs.setBackgroundColor(this.ionColor ? base.android : new Color(this.style.getCssVariable('--ion-background-color') || '#ffffff').android);
      tabs.setTabTextColors(tints(selected, unselected));
      tabs.setTabIconTint(tints(selected, unselected));
      tabs.setSelectedTabIndicatorColor(selected);
      return;
    }
    const nav = this.nativeViewProtected as com.google.android.material.bottomnavigation.BottomNavigationView;
    if (!nav) return;
    this.defaults ??= { background: nav.getBackground(), icon: nav.getItemIconTintList(), text: nav.getItemTextColor() };
    if (!this.ionColor) {
      nav.setBackground(this.defaults.background);
      nav.setItemIconTintList(this.defaults.icon);
      nav.setItemTextColor(this.defaults.text);
      return;
    }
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
