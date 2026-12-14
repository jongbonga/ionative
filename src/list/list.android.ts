import { Color, Image, ImageSource, type View } from '@nativescript/core';
import { chevronForward } from '../icon/builtin';
import { ioniconImage } from '../icon/icon-render';
import { IonItemBase, IonListBase } from './list-common';
import { materialContext } from '../common/material-context';
export * from './list-common';

// MaterialColors and R are missing from the bundled typings.
const M = () => com.google.android.material as any;
// The app theme is AppCompat, so resolve Material 3 colors through a Material context.
const themeColor = (view: android.view.View, attr: number) => M().color.MaterialColors.getColor(materialContext(view.getContext()), attr, 0) as number;

/** Android: a column of Material list items; `inset` makes it a rounded card with side margins (CSS). */
export class IonList extends IonListBase {
  protected applyNativeStyle(): void {
    // Clip the items to the card's rounded outline.
    const view = this.nativeViewProtected as android.view.View;
    view.setOutlineProvider(this.inset ? android.view.ViewOutlineProvider.BACKGROUND : (null as any));
    view.setClipToOutline(this.inset);
    if (this.inset) this.style.backgroundColor = new Color(themeColor(view, M().R.attr.colorSurfaceContainerLow));
  }
}

/** Android: a Material list item on the surface color, with a ripple for `button` items and a divider. */
export class IonItem extends IonItemBase {
  // Material list items don't show a chevron unless asked (`detail="true"`), like Ionic's md mode.
  protected defaultDetail = false;

  protected createChevron(): View {
    // Ionic's detail icon: chevron-forward at 20.
    const chevron = new Image();
    chevron.imageSource = new ImageSource(ioniconImage(chevronForward, 20).getBitmap());
    chevron.width = 20;
    chevron.height = 20;
    return chevron;
  }

  protected applyNativeStyle(): void {
    const view = this.nativeViewProtected as android.view.View;
    // Through NativeScript's style, which owns the background drawable. Material dividers run full width.
    if (!this.ionColor) this.style.backgroundColor = new Color(themeColor(view, M().R.attr.colorSurfaceContainerLow));
    this.style.borderBottomWidth = this.resolvedLines === 'none' ? 0 : 1;
    this.style.borderBottomColor = new Color(themeColor(view, M().R.attr.colorOutlineVariant));
    if (this.chevron) (this.chevron as Image).tintColor = new Color(themeColor(view, M().R.attr.colorOnSurfaceVariant));
    let ripple: android.graphics.drawable.Drawable | null = null;
    if (this.button) {
      const value = new android.util.TypedValue();
      view.getContext().getTheme().resolveAttribute(android.R.attr.selectableItemBackground, value, true);
      ripple = view.getContext().getDrawable(value.resourceId);
    }
    view.setForeground(ripple as any);
  }
}
