import { CSSType, Color, ContentView, CoreTypes, GestureStateTypes, Property, StackLayout, Utils, booleanConverter, isIOS, type PanGestureEventData, type TouchGestureEventData, type View } from '@nativescript/core';
import { reorderThreeOutline, reorderTwoSharp } from '../icon/builtin';
import { iconView } from '../icon/icon-render';

/** The handle: Ionic's reorder icon, reorder-three-outline (ios) / reorder-two-sharp (md), at 31 / 24. */
function handleGlyph(): View {
  const image = iconView(isIOS ? reorderThreeOutline : reorderTwoSharp, isIOS ? 31 : 24);
  image.tintColor = new Color(isIOS ? '#a0a0a5' : '#8a8a8a');
  return image;
}

/**
 * `<IonReorder slot="end">`: the drag handle of a row in an `<IonReorderGroup>`; wrap a row in it to drag the whole row.
 * Hidden while the group is `disabled`, as in Ionic.
 */
@CSSType('IonReorder')
export class IonReorder extends ContentView {
  /** Wraps a row rather than showing the handle glyph. */
  wraps = false;

  constructor() {
    super();
    this.cssClasses.add('ion-reorder');
    this.content = handleGlyph();
    this.verticalAlignment = 'middle';
    if (isIOS) {
      this.on('pan', (args) => {
        const e = args as PanGestureEventData;
        const group = this.group;
        if (e.state === GestureStateTypes.began) group?.dragStart(this.dragRow);
        else if (e.state === GestureStateTypes.changed) group?.dragMove(e.deltaY);
        else group?.dragEnd();
      });
    } else {
      // Android: take the touch from the first move so the scroll view doesn't claim it.
      let startY = 0;
      this.on('touch', (args) => {
        const e = args as TouchGestureEventData;
        const group = this.group;
        const y = Utils.layout.toDeviceIndependentPixels((e.android as android.view.MotionEvent).getRawY());
        if (e.action === 'down') {
          (this.nativeViewProtected as android.view.View).getParent()?.requestDisallowInterceptTouchEvent(true);
          startY = y;
          group?.dragStart(this.dragRow);
        } else if (e.action === 'move') group?.dragMove(y - startY);
        else group?.dragEnd();
      });
    }
  }

  _addChildFromBuilder(_name: string, value: any) {
    this.wraps = true;
    this.content = value;
  }

  /** The row being dragged: the group's child that holds this handle. */
  get dragRow() {
    let view: View = this;
    while (view.parent && !(view.parent instanceof IonReorderGroup)) view = view.parent as View;
    return view;
  }

  get group() {
    const group = this.dragRow.parent;
    return group instanceof IonReorderGroup && !group.disabled ? group : undefined;
  }
}

/**
 * `<IonReorderGroup [disabled]="false" (ionItemReorder)="...">`: rows that can be dragged into a new order by their
 * `<IonReorder>` handle. When dropped it fires `ionItemReorder` (and Ionic 8's `ionReorderEnd`) with
 * `detail.from`, `detail.to` and `detail.complete(listOrReorder)`: pass the array to get it back reordered (and update
 * your list from it), or `true` / nothing to have the group move the rows itself. Rows stay displaced until then.
 */
@CSSType('IonReorderGroup')
export class IonReorderGroup extends StackLayout {
  declare disabled: boolean;
  private drag?: { row: View; from: number; to: number; rows: View[]; tops: number[]; heights: number[] };
  private pending?: View[];

  constructor() {
    super();
    this.cssClasses.add('ion-reorder-group');
  }

  refresh() {
    const show = this.disabled ? 'collapse' : 'visible';
    const visit = (v: View): boolean => {
      if (v instanceof IonReorder) v.wraps || (v.visibility = show);
      else v.eachChildView(visit);
      return true;
    };
    this.eachChildView(visit);
  }

  onLoaded() {
    super.onLoaded();
    this.refresh();
  }

  dragStart(row: View) {
    this.resetPending();
    const rows: View[] = [];
    this.eachLayoutChild((c) => rows.push(c));
    const heights = rows.map((r) => r.getActualSize().height);
    const tops = heights.map((_, i) => heights.slice(0, i).reduce((a, b) => a + b, 0));
    const from = rows.indexOf(row);
    if (from < 0) return;
    this.drag = { row, from, to: from, rows, tops, heights };
    row.style.zIndex = 10;
    row.animate({ scale: { x: 1.02, y: 1.02 }, opacity: 0.9, duration: 120 });
    if (!isIOS) row.androidElevation = 8;
    this.notify({ eventName: 'ionReorderStart', object: this });
  }

  dragMove(dy: number) {
    const d = this.drag;
    if (!d) return;
    const { from, rows, tops, heights } = d;
    const total = tops[rows.length - 1] + heights[rows.length - 1];
    dy = Math.max(-tops[from], Math.min(dy, total - tops[from] - heights[from]));
    d.row.translateY = dy;
    const center = tops[from] + heights[from] / 2 + dy;
    let to = rows.findIndex((_, i) => center < tops[i] + heights[i]);
    if (to < 0) to = rows.length - 1;
    if (to !== d.to) {
      d.to = to;
      rows.forEach((r, i) => {
        if (i === from) return;
        const shift = i > from && i <= to ? -heights[from] : i < from && i >= to ? heights[from] : 0;
        if (r.translateY !== shift) r.animate({ translate: { x: 0, y: shift }, duration: 150 });
      });
      this.notify({ eventName: 'ionReorderMove', object: this, detail: { from, to } });
    }
  }

  dragEnd() {
    const d = this.drag;
    if (!d) return;
    this.drag = undefined;
    const { row, from, to, rows, heights } = d;
    const offset = to > from ? rows.slice(from + 1, to + 1).reduce((a, r) => a + heights[rows.indexOf(r)], 0) : -rows.slice(to, from).reduce((a, r) => a + heights[rows.indexOf(r)], 0);
    this.pending = rows;
    // The event goes out once the row has landed, so the rows sit where the new order puts them.
    row.animate({ translate: { x: 0, y: offset }, scale: { x: 1, y: 1 }, opacity: 1, duration: 150, curve: CoreTypes.AnimationCurve.easeOut }).then(() => {
      row.style.zIndex = 0;
      if (!isIOS) row.androidElevation = 0;
      const complete = (listOrReorder?: boolean | any[]) => {
        this.resetPending();
        if (Array.isArray(listOrReorder)) {
          const list = [...listOrReorder];
          list.splice(to, 0, ...list.splice(from, 1));
          return list;
        }
        if (listOrReorder !== false && to !== from) {
          this.removeChild(row);
          this.insertChild(row, to);
        }
        return true;
      };
      const detail = { from, to, complete };
      for (const eventName of ['ionItemReorder', 'ionReorderEnd']) this.notify({ eventName, object: this, detail });
    });
  }

  private resetPending() {
    this.pending?.forEach((r) => (r.translateY = 0));
    this.pending = undefined;
  }
}
new Property<IonReorderGroup, boolean>({ name: 'disabled', defaultValue: true, valueConverter: booleanConverter, valueChanged: (g) => g.refresh() }).register(IonReorderGroup);
