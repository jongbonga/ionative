import { currentActivity } from '../common/android-activity';
import { Application, Color, Frame, Utils } from '@nativescript/core';
import { materialContext } from '../common/material-context';
import { IonMenuBase, swipeMenu } from './menu-common';
export * from './menu-common';

/**
 * Watches the activity's touches, without taking them, for a swipe in from the left or right edge
 * (Material's side sheet can be dragged closed but not open). Installed once per activity.
 */
function installEdgeSwipe(activity: android.app.Activity) {
  const window = activity.getWindow();
  const original = window.getCallback();
  if ((original as any).ionEdgeSwipe) return;
  const density = activity.getResources().getDisplayMetrics().density;
  // With gesture navigation the system takes edge swipes as "back": claim the middle 200dp of each edge
  // that has a menu to open (the most Android allows), like DrawerLayout does.
  const decor = window.getDecorView();
  const exclude = () => {
    if (android.os.Build.VERSION.SDK_INT < 29) return;
    const { widthPixels: w, heightPixels: h } = activity.getResources().getDisplayMetrics();
    const half = 100 * density, edge = 20 * density;
    const rects = new java.util.ArrayList<android.graphics.Rect>();
    if (swipeMenu('start') && !Frame.topmost()?.canGoBack()) rects.add(new android.graphics.Rect(0, h / 2 - half, edge, h / 2 + half));
    if (swipeMenu('end')) rects.add(new android.graphics.Rect(w - edge, h / 2 - half, w, h / 2 + half));
    decor.setSystemGestureExclusionRects(rects);
  };
  decor.post(new java.lang.Runnable({ run: exclude }));
  let start: { x: number; y: number; side: 'start' | 'end' } | undefined;
  const callback = new android.view.Window.Callback({
    dispatchTouchEvent(e: android.view.MotionEvent) {
      const x = e.getRawX(), y = e.getRawY();
      const width = activity.getResources().getDisplayMetrics().widthPixels;
      if (e.getActionMasked() === android.view.MotionEvent.ACTION_UP) exclude();
      if (e.getActionMasked() === android.view.MotionEvent.ACTION_DOWN) {
        const side = x < 20 * density ? 'start' : x > width - 20 * density ? 'end' : undefined;
        start = side && !(side === 'start' && Frame.topmost()?.canGoBack()) ? { x, y, side } : undefined;
      } else if (start && e.getActionMasked() === android.view.MotionEvent.ACTION_MOVE) {
        const dx = (x - start.x) * (start.side === 'start' ? 1 : -1);
        if (Math.abs(y - start.y) > 40 * density) start = undefined;
        else if (dx > 40 * density) {
          const menu = swipeMenu(start.side);
          start = undefined;
          if (menu && !menu.isOpen) {
            // The views under the finger lose the touch to the menu.
            const cancel = android.view.MotionEvent.obtain(e);
            cancel.setAction(android.view.MotionEvent.ACTION_CANCEL);
            original.dispatchTouchEvent(cancel);
            cancel.recycle();
            menu.open();
            return true;
          }
        }
      }
      return original.dispatchTouchEvent(e);
    },
    dispatchKeyEvent: (e: any) => original.dispatchKeyEvent(e),
    dispatchKeyShortcutEvent: (e: any) => original.dispatchKeyShortcutEvent(e),
    dispatchTrackballEvent: (e: any) => original.dispatchTrackballEvent(e),
    dispatchGenericMotionEvent: (e: any) => original.dispatchGenericMotionEvent(e),
    dispatchPopulateAccessibilityEvent: (e: any) => original.dispatchPopulateAccessibilityEvent(e),
    onCreatePanelView: (id: any) => original.onCreatePanelView(id),
    onCreatePanelMenu: (id: any, menu: any) => original.onCreatePanelMenu(id, menu),
    onPreparePanel: (id: any, view: any, menu: any) => original.onPreparePanel(id, view, menu),
    onMenuOpened: (id: any, menu: any) => original.onMenuOpened(id, menu),
    onMenuItemSelected: (id: any, item: any) => original.onMenuItemSelected(id, item),
    onWindowAttributesChanged: (attrs: any) => original.onWindowAttributesChanged(attrs),
    onContentChanged: () => original.onContentChanged(),
    onWindowFocusChanged: (focus: any) => original.onWindowFocusChanged(focus),
    onAttachedToWindow: () => original.onAttachedToWindow(),
    onDetachedFromWindow: () => original.onDetachedFromWindow(),
    onPanelClosed: (id: any, menu: any) => original.onPanelClosed(id, menu),
    onSearchRequested: (event?: any) => (event ? original.onSearchRequested(event) : original.onSearchRequested()),
    onWindowStartingActionMode: (cb: any, type?: number) => (type === undefined ? original.onWindowStartingActionMode(cb) : original.onWindowStartingActionMode(cb, type)),
    onActionModeStarted: (mode: any) => original.onActionModeStarted(mode),
    onActionModeFinished: (mode: any) => original.onActionModeFinished(mode),
    onProvideKeyboardShortcuts: (data: any, menu: any, id: any) => original.onProvideKeyboardShortcuts(data, menu, id),
    onPointerCaptureChanged: (capture: any) => original.onPointerCaptureChanged(capture),
  } as any);
  (callback as any).ionEdgeSwipe = true;
  window.setCallback(callback);
}

let SlideCallback: any;
/** A SideSheetCallback calling `onSlide` (an abstract class, so a subclass, made once). */
function slideCallback(onSlide: (offset: number) => void) {
  SlideCallback ??= (com.google.android.material as any).sidesheet.SideSheetCallback.extend('org.ionative.MenuSlideCallback', {
    onStateChanged() {},
    onSlide(_sheet: android.view.View, offset: number) {
      this.handler?.(offset);
    },
  });
  const callback = new SlideCallback();
  callback.handler = onSlide;
  return callback;
}

/**
 * Android: Material's modal side sheet, which brings the scrim, the swipe to close and the back button.
 * `push` and `reveal` slide the page along with the sheet (the sheet always slides in, so `reveal` looks like `push`).
 */
let watchingActivities = false;

export class IonMenu extends IonMenuBase {
  private surfaceText?: Color;

  constructor() {
    super();
    const activity = Application.android.foregroundActivity ?? Application.android.startActivity;
    if (activity) installEdgeSwipe(activity);
    // Every resumed activity, not only the first: a recreated activity (rotation with configChanges off,
    // a theme change, process restore) has a new window. installEdgeSwipe skips windows it already wrapped.
    if (!watchingActivities) {
      watchingActivities = true;
      Application.android.on('activityResumed', (e: any) => installEdgeSwipe(e.activity));
    }
  }

  protected present(opened: () => void, closed: () => void) {
    const activity = currentActivity();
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
    const end = this.side === 'end';
    const width = Utils.layout.toDevicePixels(this.menuWidth);
    const dialog = new M.sidesheet.SideSheetDialog(context);
    dialog.setContentView(this.nativeViewProtected, new android.view.ViewGroup.LayoutParams(width, -1));
    dialog.setSheetEdge(end ? android.view.Gravity.END : android.view.Gravity.START);
    // `push` / `reveal`: the page slides with the sheet as it opens and closes, and follows a drag to close.
    const page = activity.findViewById(android.R.id.content) as android.view.View;
    const direction = this.type !== 'overlay';
    // To the sheet's inner edge on screen: Material caps the sheet below the requested width.
    const shift = () => {
      const sheet = (this.nativeViewProtected as android.view.View).getParent() as unknown as android.view.View;
      const at = Array.create('int', 2);
      sheet.getLocationOnScreen(at);
      return end ? at[0] - page.getWidth() : at[0] + sheet.getWidth();
    };
    const slidePage = (to: number) => page.animate().translationX(to).setDuration(250).start();
    if (direction) {
      dialog.getBehavior().addCallback(slideCallback((offset) => page.setTranslationX(shift() * Math.min(offset, 1))));
      dialog.getWindow()?.setDimAmount(0.1);
    }
    dialog.setOnShowListener(
      new android.content.DialogInterface.OnShowListener({
        onShow: () => {
          if (direction) slidePage(shift());
          this.callLoaded();
          opened();
        },
      }),
    );
    dialog.setOnCancelListener(
      new android.content.DialogInterface.OnCancelListener({
        onCancel: () => {
          if (direction) slidePage(0);
          this.willClose();
        },
      }),
    );
    dialog.setOnDismissListener(
      new android.content.DialogInterface.OnDismissListener({
        onDismiss: () => {
          if (direction) slidePage(0);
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
