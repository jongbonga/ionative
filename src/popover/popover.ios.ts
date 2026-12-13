import { Application, Utils, View } from '@nativescript/core';
import { IonOverlay, type IonOverlayClose } from '../common/overlay';
import { popoverParts, type IonPopoverOptions } from './popover-common';
export * from './popover-common';

/**
 * Keeps the popover a popover on iPhone (UIKit adapts it to a sheet otherwise) and applies `backdropDismiss`;
 * dismiss callbacks go on to NativeScript's own delegate, which closes the modal.
 */
@NativeClass
class PopoverDelegate extends NSObject implements UIPopoverPresentationControllerDelegate {
  static ObjCProtocols = [UIPopoverPresentationControllerDelegate];
  next: any;
  allow!: boolean;
  adaptivePresentationStyleForPresentationController() {
    return UIModalPresentationStyle.None;
  }
  adaptivePresentationStyleForPresentationControllerTraitCollection() {
    return UIModalPresentationStyle.None;
  }
  presentationControllerShouldDismiss() {
    return this.allow;
  }
  presentationControllerDidDismiss(c: UIPresentationController) {
    this.next?.presentationControllerDidDismiss?.(c);
  }
  popoverPresentationControllerDidDismissPopover(c: UIPopoverPresentationController) {
    this.next?.popoverPresentationControllerDidDismissPopover?.(c);
  }
}

/** UIKit holds delegates weakly: keep them until their popover is gone. */
const live = new Set<PopoverDelegate>();

/** `side` picks the axis; UIKit flips to the other side when the content doesn't fit, as Ionic does. */
const vertical = UIPopoverArrowDirection.Up | UIPopoverArrowDirection.Down;
const horizontal = UIPopoverArrowDirection.Left | UIPopoverArrowDirection.Right;
const arrows: Record<string, UIPopoverArrowDirection> = { bottom: vertical, top: vertical, start: horizontal, left: horizontal, end: horizontal, right: horizontal };

/** iOS: NativeScript's popover modal from the anchor, sized to the content (Ionic's ios popover is 200pt wide). */
function present(overlay: IonOverlay<IonPopoverOptions>): IonOverlayClose {
  const o = overlay.options;
  const { content, anchor } = popoverParts(o);
  const delegate = PopoverDelegate.new() as PopoverDelegate;
  delegate.allow = o.backdropDismiss !== false;
  // Sized to the content; measured again once loaded, when its CSS (item heights...) applies.
  const fit = () => {
    const vc = content.viewController as UIViewController;
    const width = o.size === 'cover' && anchor ? anchor.getActualSize().width : 200;
    const { measuredHeight } = View.measureChild(null as any, content, Utils.layout.makeMeasureSpec(Utils.layout.toDevicePixels(width), Utils.layout.EXACTLY), Utils.layout.makeMeasureSpec(0, Utils.layout.UNSPECIFIED));
    if (vc) vc.preferredContentSize = CGSizeMake(width, Utils.layout.toDeviceIndependentPixels(measuredHeight));
  };
  content.once(View.loadedEvent, fit);
  content.once(View.showingModallyEvent, () => {
    const vc = content.viewController as UIViewController;
    const pc = vc.popoverPresentationController;
    if (!pc) return;
    delegate.next = pc.delegate;
    pc.delegate = delegate;
    pc.permittedArrowDirections = arrows[o.side!] ?? UIPopoverArrowDirection.Any;
    if (!anchor) {
      const root = Application.getRootView().nativeViewProtected as UIView;
      pc.sourceView = root;
      pc.sourceRect = CGRectMake(root.bounds.size.width / 2, root.bounds.size.height / 2, 0, 0);
      pc.permittedArrowDirections = 0 as UIPopoverArrowDirection;
    }
    fit();
  });
  (anchor ?? Application.getRootView()).showModal(content, {
    context: o.componentProps,
    closeCallback: () => overlay.finish(),
    ios: { presentationStyle: UIModalPresentationStyle.Popover },
  });
  live.add(delegate);
  overlay.onDidDismiss().then(() => live.delete(delegate));
  return () => content.closeModal();
}

export const popoverController = {
  async create(options: IonPopoverOptions) {
    return new IonOverlay(options, present);
  },
};
