import { Utils } from '@nativescript/core';
import { IonSearchbarBase } from './searchbar-common';
import { resolveIonColor } from '../common/color';
import { materialContext } from '../common/material-context';
export * from './searchbar-common';

/**
 * Android: androidx SearchView in a rounded Material surface, like Ionic's md searchbar.
 * The close (X) button clears; Android has no cancel button, so `showCancelButton` is ignored.
 */
export class IonSearchbar extends IonSearchbarBase {
  constructor() {
    super();
    this.on('clear', () => this.emit('ionClear'));
    this.on('submit', () => this.emit('ionChange'));
  }

  createNativeView(): any {
    // Material context, so the theme's surface colors resolve.
    const view = new androidx.appcompat.widget.SearchView(materialContext(this._context));
    view.setIconified(false);
    return view;
  }

  protected applyNativeStyle(): void {
    const view = this.nativeViewProtected as androidx.appcompat.widget.SearchView;
    const M = com.google.android.material as any;
    const background = new android.graphics.drawable.GradientDrawable();
    background.setCornerRadius(Utils.layout.toDevicePixels(28));
    background.setColor(M.color.MaterialColors.getColor(view, M.R.attr.colorSurfaceContainerHigh) as number);
    view.setBackground(background);
    view.setQueryHint(this.placeholder ?? '');
    const T = android.text.InputType;
    view.setInputType(T.TYPE_CLASS_TEXT | (this.autocorrect ? T.TYPE_TEXT_FLAG_AUTO_CORRECT : 0));
    const { base } = resolveIonColor(this, this.ionColor);
    const edit = (this as any)._getTextView() as android.widget.EditText;
    if (edit && android.os.Build.VERSION.SDK_INT >= 29) edit.getTextCursorDrawable()?.setTint(base.android);
    // Drop the underline the AppCompat plate draws under the query.
    (this as any)._getSearchPlate()?.setBackground(null);
  }
}
