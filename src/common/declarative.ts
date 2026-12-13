/** The part of an overlay (`IonOverlay`, `IonModal`) a declarative wrapper drives. */
export interface PresentedOverlay<R = any> {
  present(): Promise<void>;
  dismiss(data?: any, role?: string): Promise<boolean>;
  onDidDismiss(): Promise<R>;
}

export interface DeclarativeOverlayHooks<R> {
  didPresent?(): void;
  didDismiss?(result: R): void;
}

/**
 * The state behind a declarative overlay (`<ion-modal [isOpen]>`, `<ion-alert trigger>`...), shared by the
 * framework adapters. Creating an overlay is asynchronous, so requests can cross:
 *
 * - `dismiss()` (or `isOpen` going false) while the overlay is still being created: it is never shown.
 * - `present()` twice: one overlay.
 * - `destroy()` (the host component went away): whatever is open closes, and no more events are emitted.
 */
export class DeclarativeOverlay<O extends PresentedOverlay<R>, R = any> {
  private current?: O;
  private creating = false;
  private wanted = false;
  private destroyed = false;

  constructor(private readonly hooks: DeclarativeOverlayHooks<R> = {}) {}

  /** True while an overlay is on screen or being created. */
  get isOpen() {
    return this.creating || !!this.current;
  }

  async present(create: () => Promise<O>): Promise<void> {
    if (this.destroyed) return;
    this.wanted = true;
    if (this.creating || this.current) return;
    this.creating = true;
    let overlay: O;
    try {
      overlay = await create();
    } finally {
      this.creating = false;
    }
    if (!this.wanted || this.destroyed) {
      // Closed while it was being created: release it without ever showing it.
      await overlay.dismiss();
      return;
    }
    this.current = overlay;
    await overlay.present();
    if (!this.destroyed) this.hooks.didPresent?.();
    const result = await overlay.onDidDismiss();
    if (this.current === overlay) this.current = undefined;
    this.wanted = false;
    if (!this.destroyed) this.hooks.didDismiss?.(result);
  }

  dismiss(data?: unknown, role?: string): Promise<boolean> {
    this.wanted = false;
    return this.current?.dismiss(data, role) ?? Promise.resolve(false);
  }

  /** The host is gone: close what is open and stop emitting. */
  destroy(): void {
    this.destroyed = true;
    void this.dismiss();
  }
}
