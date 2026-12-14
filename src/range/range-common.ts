import { CSSType, Property, View, booleanConverter } from '@nativescript/core';
import { makeIonColorProperty } from '../common/ion-color';

export type IonRangeValue = number | { lower: number; upper: number };

const num = (v: any) => (typeof v === 'string' ? parseFloat(v) : v);

/**
 * Shared logic for `<IonRange>`: Ionic's `min`, `max`, `step`, `snaps`, `ticks`, `pin`, `dualKnobs`, `value`
 * (a number, or `{ lower, upper }` with `dualKnobs`), `disabled`, `color`. Fires `ionInput` while dragging,
 * `ionChange` on release, and `ionKnobMoveStart` / `ionKnobMoveEnd`, each with `detail.value` like Ionic (and `detail.knob`, `lower` or `upper`, on a dual-knob range, as in Ionic 9.1).
 */
@CSSType('IonRange')
export abstract class IonRangeBase extends View {
  declare ionColor: string;
  declare min: number;
  declare max: number;
  declare step: number;
  declare snaps: boolean;
  declare ticks: boolean;
  declare pin: boolean;
  declare dualKnobs: boolean;
  declare value: IonRangeValue;
  declare disabled: boolean;

  constructor() {
    super();
    this.cssClasses.add('ion-range');
  }

  get lower() {
    return typeof this.value === 'object' ? this.value.lower : this.dualKnobs ? this.min : (this.value ?? this.min);
  }
  get upper() {
    return typeof this.value === 'object' ? this.value.upper : (this.value ?? this.min);
  }

  /** `v` rounded to `step` and kept within `min`..`max`. */
  protected snap(v: number) {
    const s = this.step > 0 ? this.step : 1;
    return Math.min(this.max, Math.max(this.min, +(this.min + Math.round((v - this.min) / s) * s).toFixed(6)));
  }

  /** The user moved a knob: values in range units. */
  protected moved(a: number, b?: number) {
    const value: IonRangeValue = this.dualKnobs ? { lower: this.snap(Math.min(a, b!)), upper: this.snap(Math.max(a, b!)) } : this.snap(a);
    if (JSON.stringify(value) === JSON.stringify(this.value)) return;
    this.value = value;
    this.fire('ionInput');
  }

  protected fire(eventName: string) {
    const detail: { value: IonRangeValue; knob?: 'lower' | 'upper' } = { value: this.value };
    if (this.activeKnob && eventName.startsWith('ionKnob')) detail.knob = this.activeKnob;
    this.notify({ eventName, object: this, value: this.value, detail } as any);
  }

  private startValue?: string;

  /** Ionic 9: which knob of a dual-knob range is being moved (`detail.knob`); undefined for a single knob. */
  private activeKnob?: 'lower' | 'upper';

  protected knobStart(knob?: 'lower' | 'upper') {
    this.startValue = JSON.stringify(this.value);
    this.activeKnob = this.dualKnobs ? knob : undefined;
    this.fire('ionKnobMoveStart');
  }
  /** Like Ionic, `ionChange` fires on release only when the value changed. */
  protected knobEnd() {
    this.fire('ionKnobMoveEnd');
    if (JSON.stringify(this.value) !== this.startValue) this.fire('ionChange');
    this.activeKnob = undefined;
  }

  onLoaded() {
    super.onLoaded();
    this.refreshIonStyle();
  }

  /** Push min/max/step/value/flags to the native control. */
  abstract sync(): void;
  abstract refreshIonStyle(): void;
}

const sync = (t: IonRangeBase) => t.nativeViewProtected && t.sync();
for (const [name, defaultValue] of [['min', 0], ['max', 100], ['step', 1]] as const) {
  new Property<IonRangeBase, number>({ name, defaultValue, valueConverter: parseFloat, valueChanged: sync }).register(IonRangeBase);
}
for (const name of ['snaps', 'ticks', 'pin', 'dualKnobs'] as const) {
  new Property<IonRangeBase, boolean>({ name, defaultValue: false, valueConverter: booleanConverter, valueChanged: sync }).register(IonRangeBase);
}
new Property<IonRangeBase, IonRangeValue>({ name: 'value', valueConverter: num, valueChanged: sync }).register(IonRangeBase);
new Property<IonRangeBase, boolean>({
  name: 'disabled',
  defaultValue: false,
  valueConverter: booleanConverter,
  valueChanged: (t, _o, v) => {
    t.isEnabled = !v;
    t.refreshIonStyle();
  },
}).register(IonRangeBase);
makeIonColorProperty(IonRangeBase);
