import { Color } from '@nativescript/core';
import { resolveIonColor } from '../common/color';
import { materialContext } from '../common/material-context';
import { IonToolbarBase } from './toolbar-common';
export * from './toolbar-common';

/** Android: the Toolbar, on Material's surface color (or `color` with its contrast) in light and dark mode. */
export class IonToolbar extends IonToolbarBase {
  protected applyNativeStyle(): void {
    const toolbar = this.nativeViewProtected as androidx.appcompat.widget.Toolbar;
    let background: Color, text: Color;
    if (this.ionColor) {
      ({ base: background, contrast: text } = resolveIonColor(this, this.ionColor));
    } else {
      const M = com.google.android.material as any;
      const context = materialContext(toolbar.getContext());
      background = new Color(M.color.MaterialColors.getColor(context, M.R.attr.colorSurfaceContainer, 0));
      text = new Color(M.color.MaterialColors.getColor(context, M.R.attr.colorOnSurface, 0));
    }
    this.style.backgroundColor = background;
    this.style.color = text;
    // Tint the navigation icon and the action items like the title, once NativeScript has rebuilt the menu.
    const tint = android.content.res.ColorStateList.valueOf(text.android);
    toolbar.post(
      new java.lang.Runnable({
        run: () => {
          // The menu button gets AppCompat's hamburger; Android has no public menu icon.
          if (this.navigationButton?.android.systemIcon === 'ic_menu_sort_by_size') {
            const icon = new androidx.appcompat.graphics.drawable.DrawerArrowDrawable(toolbar.getContext());
            icon.setColor(text.android);
            toolbar.setNavigationIcon(icon);
          } else toolbar.getNavigationIcon()?.setTintList(tint);
          const menu = toolbar.getMenu();
          for (let i = 0; i < menu.size(); i++) {
            const item = menu.getItem(i);
            androidx.core.view.MenuItemCompat.setIconTintList(item, tint);
            const title = new android.text.SpannableString(item.getTitle()?.toString() ?? '');
            title.setSpan(new android.text.style.ForegroundColorSpan(text.android), 0, title.length(), 0);
            item.setTitle(title);
          }
        },
      }),
    );
  }
}
