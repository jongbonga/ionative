import type { ContentView } from '@nativescript/core';
import { IonContentBase } from './content-common';
export * from './content-common';
/** `<IonContent>`: scrolling page body with native pull to refresh (UIRefreshControl / SwipeRefreshLayout). */
export declare class IonContent extends IonContentBase {
  protected createHost(): ContentView;
  protected applyRefresher(enabled: boolean): void;
  protected endRefreshing(): void;
}
