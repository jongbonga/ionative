import { ContentView } from '@nativescript/core';
import { IonContentBase } from './content-common';
export * from './content-common';

@NativeClass()
class RefreshTarget extends NSObject {
  static ObjCExposedMethods = { refresh: { returns: interop.types.void, params: [] } };
  owner: WeakRef<IonContent>;
  refresh() {
    (this.owner.deref() as any)?.refresher?.refresh();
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
  }

  protected endRefreshing(): void {
    this.control?.endRefreshing();
  }
}
