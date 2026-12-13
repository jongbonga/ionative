import { IonOverlay } from '../common/overlay';
import type { ActionSheetOptions, AlertOptions, LoadingOptions, ToastOptions } from './overlay-common';
export * from './overlay-common';
/** Ionic's `alertController`: UIAlertController (iOS), MaterialAlertDialogBuilder (Android). */
export declare const alertController: { create(options: AlertOptions): Promise<IonOverlay<AlertOptions>> };
/** Ionic's `actionSheetController`: UIAlertController action sheet (iOS), Material BottomSheetDialog (Android). */
export declare const actionSheetController: { create(options: ActionSheetOptions): Promise<IonOverlay<ActionSheetOptions>> };
/** Ionic's `toastController`: a floating material pill (iOS), Material Snackbar (Android). */
export declare const toastController: { create(options: ToastOptions): Promise<IonOverlay<ToastOptions>> };
/** Ionic's `loadingController`: a blurred box with UIActivityIndicatorView (iOS), a Material dialog with CircularProgressIndicator (Android). */
export declare const loadingController: { create(options?: LoadingOptions): Promise<IonOverlay<LoadingOptions>> };
