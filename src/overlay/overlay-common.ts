import type { IonOverlayButton } from '../common/overlay';

export interface AlertInput {
  type?: 'text' | 'textarea' | 'number' | 'email' | 'password' | 'tel' | 'url' | 'radio' | 'checkbox';
  name?: string;
  placeholder?: string;
  value?: any;
  label?: string;
  checked?: boolean;
  disabled?: boolean;
}

/** Options mirror Ionic's `alertController.create()`. */
export interface AlertOptions {
  header?: string;
  subHeader?: string;
  message?: string;
  buttons?: (string | IonOverlayButton)[];
  inputs?: AlertInput[];
  backdropDismiss?: boolean;
}

/** Options mirror Ionic's `actionSheetController.create()`. Roles: `destructive`, `cancel`, `selected`. */
export interface ActionSheetOptions {
  header?: string;
  subHeader?: string;
  buttons: (string | IonOverlayButton)[];
  backdropDismiss?: boolean;
}

/** Options mirror Ionic's `toastController.create()`. */
export interface ToastOptions {
  header?: string;
  message?: string;
  /** Milliseconds; 0 keeps it until dismissed (Ionic's default). */
  duration?: number;
  position?: 'top' | 'middle' | 'bottom';
  buttons?: (string | IonOverlayButton)[];
  icon?: string;
  color?: string;
  swipeGesture?: 'vertical';
}

/** Options mirror Ionic's `loadingController.create()`. */
export interface LoadingOptions {
  message?: string;
  /** Milliseconds; 0 keeps it until dismissed (Ionic's default). */
  duration?: number;
  /** Set to `null` to hide the spinner (any other name shows the platform spinner). */
  spinner?: string | null;
  backdropDismiss?: boolean;
  showBackdrop?: boolean;
}

/** Ionic's `duration`: dismiss after it, unless already dismissed. */
export function dismissAfter(overlay: { dismiss(data?: any, role?: string): Promise<boolean> }, ms?: number) {
  if (ms) setTimeout(() => overlay.dismiss(undefined, 'timeout'), ms);
}

/**
 * The value an alert dismisses with, as in Ionic: the checked radio's value, the checked checkboxes' values,
 * or text inputs keyed by name (or index).
 */
export function alertValues(inputs: AlertInput[], text: string[], checked: boolean[]) {
  const kind = inputs[0]?.type;
  if (kind === 'radio') return inputs.find((_, i) => checked[i])?.value;
  if (kind === 'checkbox') return inputs.filter((_, i) => checked[i]).map((i) => i.value);
  if (!inputs.length) return undefined;
  return Object.fromEntries(inputs.map((input, i) => [input.name ?? i, text[i] ?? '']));
}
