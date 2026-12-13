import { GestureStateTypes, type PanGestureEventData } from '@nativescript/core';
import { IonItemSlidingBase } from './item-sliding-common';
export * from './item-sliding-common';

export class IonItemSliding extends IonItemSlidingBase {
  /** undefined until the drag's direction is known; only horizontal drags slide. */
  private horizontal?: boolean;
  private last = { x: 0, t: 0, v: 0 };

  constructor() {
    super();
    this.on('pan', (args) => {
      const e = args as PanGestureEventData;
      if (this.disabled) return;
      const now = Date.now();
      if (e.state === GestureStateTypes.began) this.horizontal = undefined;
      else if (e.state === GestureStateTypes.changed) {
        if (this.horizontal === undefined) {
          this.horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
          if (!this.horizontal) return;
          this.dragStart();
          // Keep the scroll view from taking the drag over.
          (this.nativeViewProtected as android.view.View).getParent()?.requestDisallowInterceptTouchEvent(true);
          this.last = { x: e.deltaX, t: now, v: 0 };
        }
        if (!this.horizontal) return;
        this.dragMove(e.deltaX);
        const dt = now - this.last.t;
        if (dt > 0) this.last = { x: e.deltaX, t: now, v: ((e.deltaX - this.last.x) / dt) * 1000 };
      } else if (this.horizontal) {
        this.horizontal = undefined;
        this.dragEnd(this.last.v);
      }
    });
  }
}
