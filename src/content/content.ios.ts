import { ContentView } from '@nativescript/core';
import { IonContentBase } from './content-common';
export * from './content-common';

@NativeClass()
class RefreshTarget extends NSObject {
  static ObjCExposedMethods = { refresh: { returns: interop.types.void, params: [] } };
  owner!: WeakRef<IonContent>;
  refresh() {
    const content = this.owner.deref() as any;
    content?.title(true);
    content?.refresher?.refresh();
  }
}

/** iOS: a UIRefreshControl on the scroll view. */
export class IonContent extends IonContentBase {
  private control?: UIRefreshControl;
  private target?: RefreshTarget;

  protected createHost() {
    return new ContentView();
  }

  protected applyRefresher(enabled: boolean): void {
    const scroll = this.scrollView.nativeViewProtected as UIScrollView;
    if (enabled && !this.control) {
      this.target = RefreshTarget.new() as RefreshTarget;
      this.target.owner = new WeakRef(this);
      this.control = UIRefreshControl.new();
      this.control.addTargetActionForControlEvents(this.target, 'refresh', UIControlEvents.ValueChanged);
    }
    scroll.refreshControl = enabled ? this.control! : null;
    this.title(false);
  }

  /** `<IonRefresherContent>`'s pulling / refreshing text under the spinner. */
  title(refreshing: boolean) {
    const content = this.refresher?.content;
    const text = refreshing ? content?.refreshingText : content?.pullingText;
    if (this.control) this.control.attributedTitle = text ? NSAttributedString.alloc().initWithString(text) : null;
  }

  protected endRefreshing(): void {
    this.control?.endRefreshing();
    this.title(false);
  }
}
