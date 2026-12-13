import { Application, ContentView, CoreTypes, GridLayout } from '@nativescript/core';
import { IonMenuBase } from './menu-common';
export * from './menu-common';

/**
 * iOS: UIKit has no side menu, so the menu slides in over a dimmed window like Ionic's
 * (presented over full screen so it also covers the navigation bar). Tapping the scrim closes it.
 */
export class IonMenu extends IonMenuBase {
  protected present(opened: () => void, closed: () => void) {
    const end = this.side === 'end';
    const offset = end ? this.menuWidth : -this.menuWidth;
    const host = new GridLayout();
    host.columns = end ? '*, auto' : 'auto, *';
    const scrim = new ContentView();
    scrim.backgroundColor = 'rgba(0, 0, 0, 0.32)';
    scrim.opacity = 0;
    GridLayout.setColumnSpan(scrim, 2);
    scrim.on('tap', () => this.close());
    host.addChild(scrim);
    this.width = this.menuWidth;
    this.translateX = offset;
    GridLayout.setColumn(this, end ? 1 : 0);
    host.addChild(this);

    const animate = (open: boolean) =>
      Promise.all([
        scrim.animate({ opacity: open ? 1 : 0, duration: 250 }),
        this.animate({ translate: { x: open ? 0 : offset, y: 0 }, duration: 250, curve: CoreTypes.AnimationCurve.easeOut }),
      ]);

    host.once('shownModally', () => {
      host.viewController.view.backgroundColor = UIColor.clearColor;
      if (!this.style.backgroundColor) this.nativeViewProtected.backgroundColor = UIColor.systemBackgroundColor;
      animate(true).then(opened);
    });
    // From the root view: the topmost page's controller can be detached right after a navigation.
    Application.getRootView().showModal(host, {
      animated: false,
      ios: { presentationStyle: UIModalPresentationStyle.OverFullScreen },
      closeCallback: () => {
        host.removeChild(this);
        closed();
      },
    });
    let closing: Promise<void> | undefined;
    return { close: () => (closing ??= animate(false).then(() => host.closeModal())) };
  }
}
