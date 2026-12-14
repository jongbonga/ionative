import { Application, Screen, Utils } from '@nativescript/core';
import { currentActivity } from '../common/android-activity';
import { IonModal, initialStop, presentCardModal, type IonModalOptions, type IonModalPlatformHandle } from './modal-common';
import { materialContext } from '../common/material-context';
export * from './modal-common';

const Behavior = com.google.android.material.bottomsheet.BottomSheetBehavior;

/**
 * Android: sheet modals use Material's BottomSheetDialog. Material sheets have two resting heights
 * (peek and expanded), so the lowest non-zero breakpoint becomes the peek height and the highest
 * the expanded height. More than two stops are approximated for now (see docs/PLAN.md).
 */
function presentSheet(modal: IonModal, onClosed: () => void): IonModalPlatformHandle {
  const activity = (modal.parent._context ?? currentActivity()) as android.app.Activity;
  const context = materialContext(activity as unknown as android.content.Context);
  const { breakpoints = [], initialBreakpoint, handle = true, handleBehavior = 'cycle', canDismiss = true } = modal.options;
  const stops = breakpoints.filter((b) => b > 0).sort((a, b) => a - b);
  const screenHeight = Utils.layout.toDevicePixels(Screen.mainScreen.heightDIPs);
  const maxHeight = Math.round(screenHeight * stops[stops.length - 1]);
  const initial = initialStop(breakpoints, initialBreakpoint) ?? stops[0];

  // Attach the NativeScript view tree as a root, the same way NativeScript's own modals do.
  const content = modal.content as any;
  content._setupAsRootView(activity);
  content.parent = Application.getRootView();
  content._isAddedToNativeVisualTree = true;

  // Like Ionic, the handle floats over the top of the content instead of pushing it down.
  content.cssClasses.add('ns-modal');
  const container = new android.widget.FrameLayout(context);
  container.addView(content.nativeViewProtected, new android.widget.FrameLayout.LayoutParams(-1, -1));
  let handleView: android.view.View | undefined;
  if (handle) {
    handleView = new (com.google.android.material.bottomsheet as any).BottomSheetDragHandleView(context) as android.view.View;
    container.addView(handleView, new android.widget.FrameLayout.LayoutParams(-1, -2, android.view.Gravity.TOP));
  }

  const dialog = new com.google.android.material.bottomsheet.BottomSheetDialog(context);
  dialog.setContentView(container, new android.view.ViewGroup.LayoutParams(-1, maxHeight));
  dialog.setCancelable(canDismiss);

  const behavior = dialog.getBehavior();
  behavior.setFitToContents(true);
  behavior.setHideable(canDismiss && breakpoints.includes(0));
  if (stops.length > 1) {
    behavior.setPeekHeight(Math.round(screenHeight * stops[0]));
    behavior.setSkipCollapsed(false);
    behavior.setState(initial >= stops[stops.length - 1] ? Behavior.STATE_EXPANDED : Behavior.STATE_COLLAPSED);
  } else {
    behavior.setSkipCollapsed(true);
    behavior.setState(Behavior.STATE_EXPANDED);
  }

  // Ionic 9 `handleBehavior="cycle"`: tapping the handle moves between the resting heights.
  if (handleView && handleBehavior === 'cycle' && stops.length > 1) {
    handleView.setOnClickListener(
      new android.view.View.OnClickListener({
        onClick: () => behavior.setState(behavior.getState() === Behavior.STATE_EXPANDED ? Behavior.STATE_COLLAPSED : Behavior.STATE_EXPANDED),
      }),
    );
  }

  dialog.setOnShowListener(
    new android.content.DialogInterface.OnShowListener({
      onShow: () => content.callLoaded(),
    }),
  );
  dialog.setOnDismissListener(
    new android.content.DialogInterface.OnDismissListener({
      onDismiss: () => {
        content.callUnloaded();
        content._tearDownUI(true);
        content._isAddedToNativeVisualTree = false;
        content.parent = undefined;
        onClosed();
      },
    }),
  );
  dialog.show();
  return { close: () => dialog.dismiss() };
}

function present(modal: IonModal, onClosed: () => void): IonModalPlatformHandle {
  if (modal.isSheet) return presentSheet(modal, onClosed);
  // Full-screen dialogs are edge-to-edge: keep the content clear of the status and navigation bars.
  (modal.content as any).androidOverflowEdge = 'none';
  return presentCardModal(modal, onClosed);
}

export const modalController = {
  async create<T = any>(options: IonModalOptions) {
    return new IonModal<T>(options, present);
  },
};
