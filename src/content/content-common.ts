import { CSSType, ContentView, GridLayout, Property, ScrollView, StackLayout, View, booleanConverter, isIOS, type ScrollEventData } from '@nativescript/core';
import { IonSpinner } from '../spinner/spinner';

/** Ionic's `complete()` events: `event.target.complete()` or `event.detail.complete()`. */
const fire = (view: View & { complete(): void }, eventName: string) =>
  view.notify({ eventName, object: view, target: view, detail: { complete: () => view.complete() } } as any);

/**
 * `<IonRefresher>`: pull to refresh, inside `<IonContent>` like Ionic. Fires `ionRefresh`; call
 * `event.target.complete()` when done. The pull indicator is the platform's (UIRefreshControl / SwipeRefreshLayout).
 */
@CSSType('IonRefresher')
export class IonRefresher extends View {
  declare disabled: boolean;
  /** Set by the content: ends the native refreshing state. */
  onComplete?: () => void;

  constructor() {
    super();
    this.visibility = 'collapse';
  }
  createNativeView() {
    return isIOS ? UIView.new() : new android.view.View(this._context);
  }
  refresh() {
    fire(this, 'ionRefresh');
  }
  complete() {
    this.onComplete?.();
  }
}
new Property<IonRefresher, boolean>({
  name: 'disabled',
  defaultValue: false,
  valueConverter: booleanConverter,
  valueChanged: (t) => (t.parent as IonContentBase)?.refreshIonStyle?.(),
}).register(IonRefresher);

/**
 * `<IonInfiniteScroll>`: at the end of a scrolling view's content. Fires `ionInfinite` when the user scrolls
 * within `threshold` (Ionic's `'15%'` or `'100px'`) of the bottom; call `event.target.complete()` when the items are in.
 */
@CSSType('IonInfiniteScroll')
export class IonInfiniteScroll extends StackLayout {
  declare disabled: boolean;
  declare threshold: string;
  private loading = false;
  private scroller?: ScrollView;
  private spinner = new IonSpinner();
  private onScroll = (args: ScrollEventData) => this.check(args.object as ScrollView);

  constructor() {
    super();
    this.height = 64;
    this.spinner.visibility = 'hidden';
    this.spinner.verticalAlignment = 'middle';
    this.spinner.marginTop = 16;
    this.addChild(this.spinner);
  }

  onLoaded(): void {
    super.onLoaded();
    let view = this.parent;
    while (view && !(view instanceof ScrollView)) view = view.parent;
    this.scroller = view as ScrollView;
    this.scroller?.on('scroll', this.onScroll);
  }

  onUnloaded(): void {
    this.scroller?.off('scroll', this.onScroll);
    super.onUnloaded();
  }

  private check(scroll: ScrollView) {
    if (this.loading || this.disabled) return;
    const t = this.threshold || '15%';
    const px = t.endsWith('%') ? (scroll.getActualSize().height * parseFloat(t)) / 100 : parseFloat(t);
    if (scroll.scrollableHeight - scroll.verticalOffset > px) return;
    this.loading = true;
    this.spinner.visibility = 'visible';
    fire(this, 'ionInfinite');
  }

  complete() {
    this.loading = false;
    this.spinner.visibility = 'hidden';
  }
}
new Property<IonInfiniteScroll, boolean>({ name: 'disabled', defaultValue: false, valueConverter: booleanConverter }).register(IonInfiniteScroll);
new Property<IonInfiniteScroll, string>({ name: 'threshold', defaultValue: '15%' }).register(IonInfiniteScroll);

/**
 * Shared logic for `<IonContent>`: Ionic's scrolling page body. Children scroll; `slot="fixed"` children
 * (and `<IonFab>`) float above the scroll view; an `<IonRefresher>` child adds native pull to refresh.
 * Laid out as: this grid → refresh host → ScrollView → StackLayout of the children.
 */
@CSSType('IonContent')
export abstract class IonContentBase extends GridLayout {
  readonly scrollView = new ScrollView();
  readonly body = new StackLayout();
  protected host: ContentView;
  protected refresher?: IonRefresher;

  constructor() {
    super();
    this.cssClasses.add('ion-content');
    // Stay inside the safe area: a refresh re-layout otherwise lets the grid slide under the navigation bar.
    this.iosOverflowSafeArea = false;
    this.host = this.createHost();
    this.scrollView.content = this.body;
    this.host.content = this.scrollView;
    super.addChild(this.host);
  }

  /** Whether a child floats above the content instead of scrolling with it. */
  private isFixed(child: View) {
    return child === this.host || child instanceof IonRefresher || (child as any).slot === 'fixed' || child.cssType === 'ionfab';
  }

  // Children are split between the scrolling body and this grid. Body indexes come first, so the
  // indexes a framework reads back with getChildIndex and passes to insertChild stay consistent.
  getChildIndex(child: View): number {
    return child.parent === this.body ? this.body.getChildIndex(child) : this.body.getChildrenCount() + super.getChildIndex(child);
  }

  addChild(child: View): void {
    this.insertChild(child, Number.MAX_SAFE_INTEGER);
  }

  insertChild(child: View, index: number): boolean {
    const offset = this.body.getChildrenCount();
    if (!this.isFixed(child)) return this.body.insertChild(child, Math.min(index, offset));
    if (child instanceof IonRefresher) {
      this.refresher = child;
      child.onComplete = () => this.endRefreshing();
    }
    const result = super.insertChild(child, Math.min(Math.max(index - offset, 1), super.getChildrenCount()));
    this.refreshIonStyle();
    return result;
  }

  removeChild(child: View): void {
    if (child.parent === this.body) return this.body.removeChild(child);
    if (child === this.refresher) this.refresher = undefined;
    super.removeChild(child);
    this.refreshIonStyle();
  }

  onLoaded(): void {
    super.onLoaded();
    this.refreshIonStyle();
  }

  refreshIonStyle(): void {
    if (this.scrollView.nativeViewProtected) this.applyRefresher(!!this.refresher && !this.refresher.disabled);
  }

  /** The view that hosts the scroll view: on Android it must be the SwipeRefreshLayout. */
  protected abstract createHost(): ContentView;
  protected abstract applyRefresher(enabled: boolean): void;
  protected abstract endRefreshing(): void;
}
