import { ContentView } from '@nativescript/core';
import { resolveIonColor } from '../common/color';
import { materialContext } from '../common/material-context';
import { IonContentBase } from './content-common';
export * from './content-common';

// SwipeRefreshLayout is missing from the bundled typings.
const SRL = () => (androidx as any).swiperefreshlayout.widget.SwipeRefreshLayout;

/** Hosts the scroll view in a SwipeRefreshLayout, which must be its direct parent. */
class RefreshHost extends ContentView {
  createNativeView() {
    return new (SRL())(this._context);
  }
}

/** Android: a SwipeRefreshLayout around the scroll view, spinner in Ionic's primary color. */
export class IonContent extends IonContentBase {
  protected createHost() {
    return new RefreshHost();
  }

  protected applyRefresher(enabled: boolean): void {
    const layout = this.host.nativeViewProtected;
    if (!layout) return;
    layout.setEnabled(enabled);
    if (!enabled) return;
    const M = com.google.android.material as any;
    const surface = M.color.MaterialColors.getColor(materialContext(layout.getContext()), M.R.attr.colorSurfaceContainerHigh, 0);
    layout.setProgressBackgroundColorSchemeColor(surface);
    const colors = Array.create('int', 1);
    colors[0] = resolveIonColor(this, 'primary').base.android;
    layout.setColorSchemeColors(colors);
    layout.setOnRefreshListener(
      new (SRL().OnRefreshListener)({
        onRefresh: () => (this as any).refresher?.refresh(),
      }),
    );
  }

  protected endRefreshing(): void {
    this.host.nativeViewProtected?.setRefreshing(false);
  }
}
