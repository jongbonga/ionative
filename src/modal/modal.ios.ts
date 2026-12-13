import { IonModal, presentCardModal, type IonModalOptions, type IonModalPlatformHandle } from './modal-common';
export * from './modal-common';

/**
 * iOS: both kinds use a native page sheet. Sheet modals add UISheetPresentationController
 * detents (iOS 16+ custom detents), so breakpoints, the grabber and swipe-to-dismiss are UIKit's own.
 */
function present(modal: IonModal, onClosed: () => void): IonModalPlatformHandle {
  const handle = presentCardModal(modal, onClosed, { presentationStyle: UIModalPresentationStyle.PageSheet });
  const controller = modal.content.viewController as UIViewController | undefined;
  const { breakpoints, initialBreakpoint, handle: grabber = true, canDismiss = true } = modal.options;

  if (controller && !modal.isSheet) {
    controller.modalInPresentation = !canDismiss;
  }
  const sheet = controller?.sheetPresentationController;
  if (sheet && breakpoints?.length) {
    const id = (b: number) => (b >= 1 ? UISheetPresentationControllerDetentIdentifierLarge : `ion-${b}`);
    const detents = breakpoints
      .filter((b) => b > 0)
      .map((b) =>
        b >= 1
          ? UISheetPresentationControllerDetent.largeDetent()
          : UISheetPresentationControllerDetent.customDetentWithIdentifierResolver(id(b), (ctx) => ctx.maximumDetentValue * b),
      );
    sheet.animateChanges(() => {
      sheet.detents = NSArray.arrayWithArray(detents);
      sheet.selectedDetentIdentifier = id(initialBreakpoint ?? breakpoints.find((b) => b > 0)!);
      sheet.prefersGrabberVisible = grabber;
      sheet.prefersScrollingExpandsWhenScrolledToEdge = false;
    });
    // Like Ionic: a sheet can only be swiped away when it has a 0 breakpoint.
    controller!.modalInPresentation = !(canDismiss && breakpoints.includes(0));
  }
  return handle;
}

export const modalController = {
  async create<T = any>(options: IonModalOptions) {
    return new IonModal<T>(options, present);
  },
};
