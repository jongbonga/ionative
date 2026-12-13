import { CSSType, Color, ListView, isIOS, type ItemEventData } from '@nativescript/core';

/**
 * `<IonVirtualList [items]>` with an `<ng-template let-item>` row (usually an `<IonItem>`): a recycling list
 * (UITableView on iOS, a recycling ListView on Android) for long lists, in place of Ionic's removed
 * `ion-virtual-scroll`. Rows draw their own Ionic separators, so the native ones are off.
 */
@CSSType('IonVirtualList')
export class IonVirtualList extends ListView {
  constructor() {
    super();
    this.cssClasses.add('ion-list');
    this.cssClasses.add('ion-virtual-list');
    this.separatorColor = new Color('transparent');
    // iOS: a recycled row whose text changed width keeps its old layout until asked again.
    if (isIOS) this.on('itemLoading', (e: ItemEventData) => setTimeout(() => e.view?.requestLayout()));
  }
}
