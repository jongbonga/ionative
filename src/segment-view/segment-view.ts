import { CSSType, ScrollView, StackLayout, isIOS, type View } from '@nativescript/core';
import { IonSegmentBase } from '../segment/segment-common';

/** `<IonSegmentContent id="a">`: one page of an `<IonSegmentView>`, shown by the segment button whose `contentId` is `a`. */
@CSSType('IonSegmentContent')
export class IonSegmentContent extends StackLayout {
  constructor() {
    super();
    this.cssClasses.add('ion-segment-content');
  }
}

/**
 * `<IonSegmentView>`: Ionic 8's swipeable pages for an `<IonSegment>`. A horizontal paging scroll view
 * (UIScrollView paging on iOS; snapped HorizontalScrollView on Android). Swiping selects the matching segment
 * button (firing its `ionChange`); picking a segment button scrolls to its `contentId`.
 */
@CSSType('IonSegmentView')
export class IonSegmentView extends ScrollView {
  private strip = new StackLayout();
  private settle?: ReturnType<typeof setTimeout>;

  constructor() {
    super();
    this.cssClasses.add('ion-segment-view');
    this.orientation = 'horizontal';
    this.scrollBarIndicatorVisible = false;
    this.strip.orientation = 'horizontal';
    this.content = this.strip;
    this.on('layoutChanged', () => this.fit());
    this.on('scroll', () => {
      clearTimeout(this.settle);
      this.settle = setTimeout(() => this.settled(), 150);
    });
  }

  _addChildFromBuilder(_name: string, child: unknown) {
    if (child instanceof IonSegmentContent) this.strip.addChild(child);
  }

  _removeView(child: any) {
    if (child instanceof IonSegmentContent) this.strip.removeChild(child);
    else super._removeView(child);
  }

  initNativeView() {
    super.initNativeView();
    if (isIOS) (this.nativeViewProtected as UIScrollView).pagingEnabled = true;
  }

  private get pages() {
    const pages: IonSegmentContent[] = [];
    this.strip.eachChildView((c) => (c instanceof IonSegmentContent && pages.push(c), true));
    return pages;
  }

  /** Each page is as wide as the view (set after the layout pass: a size set during one doesn't start a new one). */
  private fit() {
    const width = this.getActualSize().width;
    const stale = this.pages.filter((p) => p.width !== width);
    if (stale.length) setTimeout(() => stale.forEach((p) => (p.width = width)));
  }

  /** Scrolls to the page with this id. */
  show(id: string, animated = true) {
    const index = this.pages.findIndex((p) => p.id === id);
    if (index >= 0) this.scrollToHorizontalOffset(index * this.getActualSize().width, animated);
  }

  /** After a swipe: snap to the nearest page (Android) and select its segment button. */
  private settled() {
    const width = this.getActualSize().width;
    if (!width) return;
    const index = Math.round(this.horizontalOffset / width);
    if (Math.abs(this.horizontalOffset - index * width) > 1) return this.scrollToHorizontalOffset(index * width, true);
    const id = this.pages[index]?.id;
    if (id) IonSegmentBase.contentShown(id);
  }

  /** Called by `IonSegment` when a button with a `contentId` is picked. */
  static showContent(from: View, id: string) {
    const page = from.page?.getViewById<IonSegmentContent>(id);
    const view = page?.parent?.parent;
    if (view instanceof IonSegmentView) view.show(id);
  }
}
IonSegmentBase.showContent = IonSegmentView.showContent;
