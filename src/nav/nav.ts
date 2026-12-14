import { Application, CSSType, ContentView, CoreTypes, GridLayout, Property, StackLayout, booleanConverter, isAndroid, isIOS, type PanGestureEventData, type View } from '@nativescript/core';
import { ionBackgroundColor } from '../common/theme';
import { shouldCompleteSwipe } from '../common/values';

/**
 * `<IonNav>`: Ionic's stand-alone navigation stack (not tied to the router or the page's navigation bar).
 * Views slide in from the right on iOS and rise in on Android, as Ionic's ios / md transitions do; the Android
 * back button pops it first. Fires `ionNavWillChange` / `ionNavDidChange`. In Angular, push components with
 * `IonNavDirective` (`<ion-nav [root]>`, `#nav="ionNav"`, or `inject(IonNavDirective)` inside a pushed page).
 */
@CSSType('IonNav')
export class IonNav extends GridLayout {
  /** Ionic 9 `swipeGesture` (as on the router outlet): swipe in from the left edge to go back. Default true on iOS, false on Android. */
  declare swipeGesture: boolean;
  private stack: View[] = [];
  private edge?: View;
  private busy = Promise.resolve();
  private onBack = (e: any) => {
    if (this.isLoaded && this.canGoBack()) {
      e.cancel = true;
      this.popView();
    }
  };

  constructor() {
    super();
    this.cssClasses.add('ion-nav');
    this.clipToBounds = true;
  }

  /** A thin strip along the left edge that catches the back swipe; kept above the pages and shown when there is a page to go back to. */
  private syncEdge() {
    if (!this.swipeGesture) {
      if (this.edge) this.removeChild(this.edge);
      this.edge = undefined;
      this.pageSwipeBack(true);
      return;
    }
    let edge = this.edge;
    if (!edge) {
      edge = new ContentView();
      edge.width = 20;
      edge.horizontalAlignment = 'left';
      // A fully transparent view receives no touches; this is invisible but opaque to hit testing.
      edge.backgroundColor = 'rgba(0,0,0,0.004)' as any;
      edge.on('pan', (e: any) => this.onEdgePan(e as PanGestureEventData));
      this.edge = edge;
    }
    if (edge.parent === this) this.removeChild(edge);
    this.addChild(edge);
    edge.visibility = this.canGoBack() ? 'visible' : 'collapse';
    this.pageSwipeBack(!this.canGoBack());
  }

  /** On iOS the page's own edge swipe would pop the whole page first; hand the edge to this stack while it can go back. */
  private pageSwipeBack(enabled: boolean) {
    if (!isIOS) return;
    const nav = (this.page?.ios as UIViewController | undefined)?.navigationController as any;
    // iOS 26+ also pops on a swipe from anywhere in the content.
    for (const recognizer of [nav?.interactivePopGestureRecognizer, nav?.interactiveContentPopGestureRecognizer]) {
      if (recognizer) recognizer.enabled = enabled && this.page.enableSwipeBackNavigation;
    }
  }

  private onEdgePan(e: PanGestureEventData) {
    const top = this.stack.at(-1);
    const under = this.stack.at(-2);
    if (!top || !under || this.busyPopping) return;
    const width = this.getActualSize().width;
    const dx = Math.max(0, e.deltaX);
    if (e.state === 1) {
      under.visibility = 'visible';
      if (!top.style.backgroundColor) top.style.backgroundColor = ionBackgroundColor(this);
    }
    if (e.state === 1 || e.state === 2) {
      top.translateX = dx;
      under.translateX = -width / 3 + (dx / width) * (width / 3);
      return;
    }
    // Finished or cancelled.
    const complete = e.state === 3 && shouldCompleteSwipe(dx, width, (e as any).velocityX ?? 0);
    this.busyPopping = true;
    const duration = 200;
    const curve = CoreTypes.AnimationCurve.easeOut;
    Promise.all([
      top.animate({ translate: { x: complete ? width : 0, y: 0 }, duration, curve }),
      under.animate({ translate: { x: complete ? 0 : -width / 3, y: 0 }, duration, curve }),
    ]).then(async () => {
      if (complete) {
        under.translateX = 0;
        await this.popView(1, false);
      } else {
        under.visibility = 'collapse';
        under.translateX = 0;
      }
      this.busyPopping = false;
    });
  }
  private busyPopping = false;

  onLoaded() {
    super.onLoaded();
    this.syncEdge();
    // The page turns its own back swipe on again each time it appears.
    this.page?.on('navigatedTo', this.onPageShown);
    if (isAndroid) Application.android.on('activityBackPressed', this.onBack);
  }

  // `navigatedTo` fires just before the page re-enables its swipe, so sync right after.
  private onPageShown = () => setTimeout(() => this.isLoaded && this.syncEdge());

  onUnloaded() {
    this.page?.off('navigatedTo', this.onPageShown);
    this.pageSwipeBack(true);
    if (isAndroid) Application.android.off('activityBackPressed', this.onBack);
    super.onUnloaded();
  }

  canGoBack() {
    return this.stack.length > 1;
  }

  getLength() {
    return this.stack.length;
  }

  /** Queued so pushes and pops run one at a time, like Ionic's transitions. */
  private queue<T>(run: () => Promise<T>) {
    const next = this.busy.then(run);
    this.busy = next.then(() => undefined, () => undefined);
    return next;
  }

  pushView(view: View, animated = true) {
    return this.queue(async () => {
      const from = this.stack.at(-1);
      this.notify({ eventName: 'ionNavWillChange', object: this });
      this.stack.push(view);
      this.addChild(view);
      this.syncEdge();
      if (from && animated) await this.transition(view, from, true);
      if (from) from.visibility = 'collapse';
      this.notify({ eventName: 'ionNavDidChange', object: this });
      return true;
    });
  }

  /** Removes the top `count` views (down to the root) and returns them. */
  popView(count = 1, animated = true) {
    return this.queue(async () => {
      count = Math.min(count, this.stack.length - 1);
      if (count < 1) return [] as View[];
      this.notify({ eventName: 'ionNavWillChange', object: this });
      const removed = this.stack.splice(-count);
      const to = this.stack.at(-1)!;
      to.visibility = 'visible';
      const top = removed.at(-1)!;
      removed.slice(0, -1).forEach((v) => this.removeChild(v));
      if (animated) await this.transition(top, to, false);
      this.removeChild(top);
      this.syncEdge();
      this.notify({ eventName: 'ionNavDidChange', object: this });
      return removed;
    });
  }

  /** Replaces the whole stack with `view`, returning the views removed. */
  setRootView(view: View) {
    return this.queue(async () => {
      const removed = this.stack.splice(0);
      removed.forEach((v) => this.removeChild(v));
      this.stack.push(view);
      this.addChild(view);
      this.syncEdge();
      this.notify({ eventName: 'ionNavDidChange', object: this });
      return removed;
    });
  }

  /** iOS: slide over from the right, the old view easing a third of the way left; md: rise and fade in. */
  private async transition(top: View, under: View, forward: boolean) {
    const width = this.getActualSize().width;
    const duration = isIOS ? 350 : 250;
    const curve = CoreTypes.AnimationCurve.easeOut;
    if (!top.style.backgroundColor) top.style.backgroundColor = ionBackgroundColor(this);
    if (isIOS) {
      top.translateX = forward ? width : 0;
      under.translateX = forward ? 0 : -width / 3;
      await Promise.all([
        top.animate({ translate: { x: forward ? 0 : width, y: 0 }, duration, curve }),
        under.animate({ translate: { x: forward ? -width / 3 : 0, y: 0 }, duration, curve }),
      ]);
      under.translateX = 0;
    } else {
      top.translateY = forward ? 40 : 0;
      top.opacity = forward ? 0 : 1;
      await top.animate({ translate: { x: 0, y: forward ? 0 : 40 }, opacity: forward ? 1 : 0, duration, curve });
    }
  }
}

/** `<IonNavLink [component] routerDirection="forward">`: tapping its content pushes, pops or sets the root of the enclosing `<IonNav>`. */
@CSSType('IonNavLink')
export class IonNavLink extends StackLayout {
  private onTap = () => this.notify({ eventName: 'navLinkTap', object: this });

  _registerLayoutChild(child: View) {
    super._registerLayoutChild(child);
    child.on('tap', this.onTap);
  }

  _unregisterLayoutChild(child: View) {
    super._unregisterLayoutChild(child);
    child.off('tap', this.onTap);
  }
}

new Property<IonNav, boolean>({ name: 'swipeGesture', defaultValue: isIOS, valueConverter: booleanConverter, valueChanged: (n) => n.isLoaded && (n as any).syncEdge() }).register(IonNav);
