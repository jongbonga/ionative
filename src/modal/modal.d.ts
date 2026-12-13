import { IonModal, type IonModalOptions } from './modal-common';
export * from './modal-common';
/** Ionic's `modalController`, backed by UISheetPresentationController (iOS) and Material BottomSheetDialog (Android). */
export declare const modalController: {
  create<T = any>(options: IonModalOptions): Promise<IonModal<T>>;
};
