import { Application, Color, Utils } from '@nativescript/core';
import { ionBackgroundColor } from '../common/theme';
import { currentActivity } from '../common/android-activity';
import { IonOverlay, type IonOverlayClose } from '../common/overlay';
import { popoverParts, type IonPopoverOptions } from './popover-common';
export * from './popover-common';

const dp = (v: number) => Utils.layout.toDevicePixels(v);

/** Android: an elevated `PopupWindow` dropping from the anchor (Ionic's md popover is 250dp wide). */
function present(overlay: IonOverlay<IonPopoverOptions>): IonOverlayClose {
  const o = overlay.options;
  const { content, anchor } = popoverParts(o);
  const context = currentActivity() as unknown as android.content.Context;
  // Not a NativeScript modal, so take the app's CSS and the root class that carries the --ion-* variables.
  content._inheritStyleScope(((anchor ?? Application.getRootView()) as any)._styleScope);
  content.cssClasses.add('ns-modal');
  content._setupAsRootView(context);
  content.callLoaded();
  const view = content.nativeViewProtected as android.view.View;
  const anchorView = anchor?.nativeViewProtected as android.view.View | undefined;
  const width = o.size === 'cover' && anchorView ? anchorView.getWidth() : dp(250);
  view.measure(android.view.View.MeasureSpec.makeMeasureSpec(width, android.view.View.MeasureSpec.EXACTLY), android.view.View.MeasureSpec.makeMeasureSpec(0, android.view.View.MeasureSpec.UNSPECIFIED));
  const height = view.getMeasuredHeight();

  const popup = new android.widget.PopupWindow(view, width, height, o.backdropDismiss !== false);
  const background = new android.graphics.drawable.GradientDrawable();
  background.setColor(ionBackgroundColor(content).android);
  background.setCornerRadius(dp(4));
  popup.setBackgroundDrawable(background);
  popup.setElevation(dp(8));
  popup.setOutsideTouchable(o.backdropDismiss !== false);
  popup.setOnDismissListener(
    new android.widget.PopupWindow.OnDismissListener({
      onDismiss: () => {
        content.callUnloaded();
        content._tearDownUI(true);
        overlay.finish();
      },
    }),
  );
  if (!anchorView) popup.showAtLocation((Application.getRootView().nativeViewProtected as android.view.View), android.view.Gravity.CENTER, 0, 0);
  else if (o.side === 'top') popup.showAsDropDown(anchorView, 0, -(anchorView.getHeight() + height));
  else popup.showAsDropDown(anchorView, 0, 0, o.side === 'end' || o.side === 'right' ? android.view.Gravity.END : android.view.Gravity.START);
  return () => popup.dismiss();
}

export const popoverController = {
  async create(options: IonPopoverOptions) {
    return new IonOverlay(options, present);
  },
};
