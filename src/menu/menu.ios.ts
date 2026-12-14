import { Application, ContentView, CoreTypes, Frame, GridLayout } from '@nativescript/core';
import { IonMenuBase, swipeMenu } from './menu-common';
export * from './menu-common';

// UIRectEdge.Left / .Right (the enum isn't in the typings).
const LEFT = 2, RIGHT = 8;

@NativeClass()
class EdgeSwipe extends NSObject implements UIGestureRecognizerDelegate {
  static ObjCProtocols = [UIGestureRecognizerDelegate];
  static ObjCExposedMethods = { swiped: { returns: interop.types.void, params: [UIScreenEdgePanGestureRecognizer] } };

  private side(g: UIGestureRecognizer) {
    return (g as UIScreenEdgePanGestureRecognizer).edges === LEFT ? 'start' : 'end';
  }

  // Only with a menu to open, and not where the left edge swipe goes back a page.
  gestureRecognizerShouldBegin(g: UIGestureRecognizer) {
    const side = this.side(g);
    const menu = swipeMenu(side);
    return !!menu && !menu.isOpen && !(side === 'start' && Frame.topmost()?.canGoBack());
  }

  swiped(g: UIScreenEdgePanGestureRecognizer) {
    if (g.state === UIGestureRecognizerState.Began) swipeMenu(this.side(g))?.open();
  }
}

let edge: EdgeSwipe | undefined;
/** Adds the left and right edge swipes to the app's root view once. */
function installEdgeSwipe() {
  if (edge) return;
  const root = Application.getRootView()?.viewController?.view as UIView | undefined;
  if (!root) return;
  edge = EdgeSwipe.new() as EdgeSwipe;
  for (const edges of [LEFT, RIGHT]) {
    const g = UIScreenEdgePanGestureRecognizer.alloc().initWithTargetAction(edge, 'swiped');
    g.edges = edges as any;
    g.delegate = edge;
    root.addGestureRecognizer(g);
  }
}

/**
 * iOS: UIKit has no side menu, so the menu slides in over a dimmed window like Ionic's
 * (presented over full screen so it also covers the navigation bar). Tapping the scrim closes it.
 * `push` slides the page along with it; `reveal` slides the page off a menu that stays put.
 */
export class IonMenu extends IonMenuBase {
  constructor() {
    super();
    // After the root view exists.
    setTimeout(installEdgeSwipe);
  }

  protected present(opened: () => void, closed: () => void) {
    const end = this.side === 'end';
    const offset = end ? this.menuWidth : -this.menuWidth;
    const host = new GridLayout();
    host.columns = end ? '*, auto' : 'auto, *';
    const scrim = new ContentView();
    scrim.backgroundColor = this.type === 'overlay' ? 'rgba(0, 0, 0, 0.32)' : 'rgba(0, 0, 0, 0.08)';
    scrim.opacity = 0;
    GridLayout.setColumnSpan(scrim, 2);
    scrim.on('tap', () => this.close());
    host.addChild(scrim);
    this.width = this.menuWidth;
    // `reveal`: the menu sits still inside a clip that slides in, so it is uncovered from the edge.
    const clip = new GridLayout();
    clip.clipToBounds = true;
    clip.translateX = offset;
    this.translateX = this.type === 'reveal' ? -offset : 0;
    clip.addChild(this);
    GridLayout.setColumn(clip, end ? 1 : 0);
    host.addChild(clip);
    const page = Application.getRootView();
    const moves = this.type !== 'overlay';

    const animate = (open: boolean) =>
      Promise.all([
        scrim.animate({ opacity: open ? 1 : 0, duration: 250 }),
        clip.animate({ translate: { x: open ? 0 : offset, y: 0 }, duration: 250, curve: CoreTypes.AnimationCurve.easeOut }),
        this.type === 'reveal' && this.animate({ translate: { x: open ? 0 : -offset, y: 0 }, duration: 250, curve: CoreTypes.AnimationCurve.easeOut }),
        moves && page.animate({ translate: { x: open ? -offset : 0, y: 0 }, duration: 250, curve: CoreTypes.AnimationCurve.easeOut }),
      ]);

    host.once('shownModally', () => {
      host.viewController.view.backgroundColor = UIColor.clearColor;
      if (!this.style.backgroundColor) this.nativeViewProtected.backgroundColor = UIColor.systemBackgroundColor;
      animate(true).then(opened);
    });
    // From the root view: the topmost page's controller can be detached right after a navigation.
    page.showModal(host, {
      animated: false,
      ios: { presentationStyle: UIModalPresentationStyle.OverFullScreen },
      closeCallback: () => {
        clip.removeChild(this);
        this.translateX = 0;
        closed();
      },
    });
    let closing: Promise<void> | undefined;
    return { close: () => (closing ??= animate(false).then(() => host.closeModal())) };
  }
}
