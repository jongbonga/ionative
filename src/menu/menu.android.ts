import { Application, Color, Utils } from '@nativescript/core';
import { materialContext } from '../common/material-context';
import { IonMenuBase } from './menu-common';
export * from './menu-common';

/** Android: Material's modal side sheet, which brings the scrim, the swipe to close and the back button. */
export class IonMenu extends IonMenuBase {
  private surfaceText?: Color;

  protected present(opened: () => void, closed: () => void) {
    const activity = Application.android.foregroundActivity as android.app.Activity;
    const view = this as any;
    // Attach the view tree as a root, like the sheet modal does.
    view._setupAsRootView(activity);
    view.parent = Application.getRootView();
    view._isAddedToNativeVisualTree = true;

    const M = com.google.android.material as any;
    const context = materialContext(activity as any);
    // Text on the sheet's surface color, unless the app styled the menu.
    if (!this.style.color || this.style.color === this.surfaceText) {
      this.surfaceText = new Color(M.color.MaterialColors.getColor(context, M.R.attr.colorOnSurface, 0));
      this.style.color = this.surfaceText;
    }
    const dialog = new M.sidesheet.SideSheetDialog(context);
    dialog.setContentView(this.nativeViewProtected, new android.view.ViewGroup.LayoutParams(Utils.layout.toDevicePixels(this.menuWidth), -1));
    dialog.setSheetEdge(this.side === 'end' ? android.view.Gravity.END : android.view.Gravity.START);
    dialog.setOnShowListener(
      new android.content.DialogInterface.OnShowListener({
        onShow: () => {
          this.callLoaded();
          opened();
        },
      }),
    );
    dialog.setOnCancelListener(new android.content.DialogInterface.OnCancelListener({ onCancel: () => this.willClose() }));
    dialog.setOnDismissListener(
      new android.content.DialogInterface.OnDismissListener({
        onDismiss: () => {
          this.callUnloaded();
          view._tearDownUI(true);
          view._isAddedToNativeVisualTree = false;
          view.parent = undefined;
          closed();
        },
      }),
    );
    dialog.show();
    return { close: () => dialog.cancel() };
  }
}
