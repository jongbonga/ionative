/** Ionic's overlay result: `onDidDismiss()` resolves with `{ data, role }`. */
export interface IonOverlayResult<T = any> {
  data?: T;
  role?: string;
}

/** A button in an alert, action sheet or toast. A handler returning `false` keeps the overlay open, as in Ionic. */
export interface IonOverlayButton {
  text?: string;
  role?: 'cancel' | 'destructive' | 'selected' | string;
  icon?: string;
  data?: any;
  handler?: (value?: any) => boolean | void | Promise<boolean | void>;
}

/** What a platform presenter returns: how to take the overlay off screen. */
export type IonOverlayClose = () => void;

/**
 * What `alertController.create()`, `actionSheetController.create()` and `toastController.create()` return:
 * `present()`, `dismiss(data, role)` and `onDidDismiss()`, like Ionic's overlay elements.
 * The presenter shows the native UI and calls `finish(result)` once it is gone.
 */
export class IonOverlay<O = any, T = any> {
  private close?: IonOverlayClose;
  private result: IonOverlayResult<T> = { role: 'backdrop' };
  private resolveDismiss!: (r: IonOverlayResult<T>) => void;
  private readonly dismissed = new Promise<IonOverlayResult<T>>((resolve) => (this.resolveDismiss = resolve));
  private done = false;

  constructor(
    readonly options: O,
    private readonly presenter: (overlay: IonOverlay<O, T>) => IonOverlayClose,
  ) {}

  async present(): Promise<void> {
    if (!this.close && !this.done) this.close = this.presenter(this);
  }

  /**
   * Takes the overlay off screen. False when there was nothing on screen. Dismissing an overlay that was
   * never presented retires it: `onDidDismiss()` resolves (so whoever built its content can release it)
   * and a later `present()` does nothing.
   */
  async dismiss(data?: T, role?: string): Promise<boolean> {
    if (this.done) return false;
    if (!this.close) {
      this.finish({ data, role });
      return false;
    }
    this.result = { data, role };
    this.close();
    return true;
  }

  onDidDismiss(): Promise<IonOverlayResult<T>> {
    return this.dismissed;
  }

  /** Runs a button's handler; dismisses with the button's role unless the handler returned false. */
  async press(button: IonOverlayButton, value?: any, data: any = button.data) {
    if ((await button.handler?.(value)) === false) return;
    this.dismiss(data, button.role);
  }

  /** For presenters: the native UI is gone. Resolves `onDidDismiss()` once. */
  finish(result?: IonOverlayResult<T>) {
    if (this.done) return;
    this.done = true;
    this.resolveDismiss(result ?? this.result);
  }
}

/**
 * Guards a native presentation that animates in. UIKit and Android ignore (or mishandle) a dismiss that
 * arrives while the presentation transition is still running, which would leave the overlay on screen and
 * `onDidDismiss()` pending forever. `close()` before `presented()` is remembered and runs once the
 * transition ends; later calls to `close()` are ignored.
 */
export function transitionGate(dismissNow: () => void) {
  let presented = false;
  let wanted = false;
  let closed = false;
  const run = () => {
    if (closed || !presented || !wanted) return;
    closed = true;
    dismissNow();
  };
  return {
    /** The presentation transition has finished. */
    presented() {
      presented = true;
      run();
    },
    /** Take the overlay off screen, now or as soon as it is fully presented. */
    close() {
      wanted = true;
      run();
    },
  };
}

/**
 * For a presenter that cannot show its UI yet. `wait(run)` subscribes to whatever it is waiting for and
 * returns how to unsubscribe; it calls `run(present)` when ready. Closing before that cancels the wait and
 * calls `cancelled()`; closing after it closes what was presented.
 */
export function deferUntil(wait: (run: (present: () => IonOverlayClose) => void) => () => void, cancelled: () => void): IonOverlayClose {
  let close: IonOverlayClose | undefined;
  let closed = false;
  const stop = wait((present) => {
    if (!closed && !close) close = present();
  });
  return () => {
    if (closed) return;
    closed = true;
    if (close) return close();
    stop();
    cancelled();
  };
}

/** Ionic accepts plain strings as buttons. */
export const toButtons = (buttons: (string | IonOverlayButton)[] = []): IonOverlayButton[] =>
  buttons.map((b) => (typeof b === 'string' ? { text: b } : b));
