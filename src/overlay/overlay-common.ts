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

/**
 * Ionicons names used in action sheets and toasts, mapped to SF Symbols (iOS) and Material icon drawables
 * (Android, `android.R.drawable`). Names not listed are used as an SF Symbol name / drawable name as given.
 */
export const ICONS: Record<string, [sfSymbol: string, android: string]> = {
  trash: ['trash', 'ic_menu_delete'],
  'trash-outline': ['trash', 'ic_menu_delete'],
  share: ['square.and.arrow.up', 'ic_menu_share'],
  'share-outline': ['square.and.arrow.up', 'ic_menu_share'],
  heart: ['heart', 'star_off'],
  'heart-outline': ['heart', 'star_off'],
  star: ['star', 'star_off'],
  add: ['plus', 'ic_menu_add'],
  create: ['pencil', 'ic_menu_edit'],
  pencil: ['pencil', 'ic_menu_edit'],
  close: ['xmark', 'ic_menu_close_clear_cancel'],
  camera: ['camera', 'ic_menu_camera'],
  image: ['photo', 'ic_menu_gallery'],
  search: ['magnifyingglass', 'ic_menu_search'],
  send: ['paperplane', 'ic_menu_send'],
  information: ['info.circle', 'ic_dialog_info'],
  'information-circle': ['info.circle', 'ic_dialog_info'],
  'checkmark-circle': ['checkmark.circle', ''],
  warning: ['exclamationmark.triangle', 'ic_dialog_alert'],
  alert: ['exclamationmark.circle', 'ic_dialog_alert'],
  call: ['phone', 'ic_menu_call'],
  location: ['location', 'ic_menu_mylocation'],
  home: ['house', 'ic_menu_view'],
  settings: ['gearshape', 'ic_menu_preferences'],
  person: ['person', 'ic_menu_myplaces'],
  list: ['list.bullet', 'ic_menu_agenda'],
  calendar: ['calendar', 'ic_menu_today'],
  mail: ['envelope', 'ic_dialog_email'],
  time: ['clock', 'ic_menu_recent_history'],
  refresh: ['arrow.clockwise', 'ic_menu_rotate'],
  menu: ['line.3.horizontal', 'ic_menu_sort_by_size'],
  'ellipsis-vertical': ['ellipsis', 'ic_menu_more'],
  'help-circle': ['questionmark.circle', 'ic_menu_help'],
  save: ['square.and.arrow.down', 'ic_menu_save'],
};
