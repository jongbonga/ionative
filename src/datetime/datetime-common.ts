import { CSSType, Property, View, booleanConverter } from '@nativescript/core';
import { makeIonColorProperty } from '../common/ion-color';

export type IonDatetimePresentation = 'date' | 'time' | 'date-time' | 'time-date' | 'month-year' | 'month' | 'year';

const pad = (n: number) => String(n).padStart(2, '0');

/** Ionic's ISO 8601 strings, read as local time ('2026-12-13' would otherwise parse as UTC). */
export function parseIso(value: string | undefined): Date | undefined {
  if (!value) return undefined;
  // Ionic's datetime ignores time zones: "2026-05-01T09:30:00Z" is 09:30 on the wall clock, wherever the device is.
  if (value.includes('T') || /^\d{2}:\d{2}/.test(value)) value = value.replace(/(Z|[+-]\d{2}:?\d{2})$/i, '');
  if (/^\d{2}:\d{2}/.test(value)) value = `1970-01-01T${value}`;
  else if (/^\d{4}-\d{2}$/.test(value)) value += '-01T00:00';
  else if (/^\d{4}-\d{2}-\d{2}$/.test(value)) value += 'T00:00';
  const d = new Date(value);
  return isNaN(d.getTime()) ? undefined : d;
}

/** The ISO string for `presentation`, as Ionic writes it. */
export function formatIso(d: Date, presentation: IonDatetimePresentation) {
  const date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const time = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  switch (presentation) {
    case 'time':
      return time;
    case 'month-year':
    case 'month':
    case 'year':
      return date.slice(0, 7);
    case 'date':
      return date;
    default:
      return `${date}T${time}:00`;
  }
}

/**
 * Shared logic for `<IonDatetime presentation="date" [value] min max>`: an inline native picker.
 * `value`, `min`, `max` are ISO strings; fires `ionChange` with `detail.value` like Ionic.
 */
@CSSType('IonDatetime')
export abstract class IonDatetimeBase extends View {
  declare ionColor: string;
  declare value: string;
  declare min: string;
  declare max: string;
  declare presentation: IonDatetimePresentation;
  declare disabled: boolean;

  constructor() {
    super();
    this.cssClasses.add('ion-datetime');
  }

  get date() {
    return parseIso(this.value) ?? new Date();
  }

  /** The user picked `d`. */
  picked(d: Date) {
    const value = formatIso(d, this.presentation);
    if (value === this.value) return;
    this.value = value;
    this.notify({ eventName: 'ionChange', object: this, value, detail: { value } } as any);
  }

  onLoaded() {
    super.onLoaded();
    this.refreshIonStyle();
  }

  abstract sync(): void;
  abstract refreshIonStyle(): void;
}
const sync = (t: IonDatetimeBase) => t.nativeViewProtected && t.sync();
for (const name of ['value', 'min', 'max'] as const) new Property<IonDatetimeBase, string>({ name, valueChanged: sync }).register(IonDatetimeBase);
new Property<IonDatetimeBase, IonDatetimePresentation>({ name: 'presentation', defaultValue: 'date-time', valueChanged: sync }).register(IonDatetimeBase);
new Property<IonDatetimeBase, boolean>({
  name: 'disabled',
  defaultValue: false,
  valueConverter: booleanConverter,
  valueChanged: (t, _o, v) => {
    t.isEnabled = !v;
    // The platform view may be a container: let it pass the state on to its pickers.
    if (t.nativeViewProtected) t.sync();
  },
}).register(IonDatetimeBase);
makeIonColorProperty(IonDatetimeBase);

/**
 * `<IonDatetimeButton datetime="when">`: shows the value of the `<IonDatetime id="when">` it names and lets the
 * user change it natively (a compact UIDatePicker on iOS, MaterialDatePicker / MaterialTimePicker on Android).
 * The named datetime can sit in a hidden `<IonModal>` as in Ionic; its `value` and `ionChange` are updated.
 */
@CSSType('IonDatetimeButton')
export abstract class IonDatetimeButtonBase extends View {
  datetime = '';
  private linkedView?: IonDatetimeBase;
  private onLinkedChange = () => this.sync();

  get linked(): IonDatetimeBase | undefined {
    if (this.linkedView) return this.linkedView;
    const found = this.page?.getViewById(this.datetime);
    if (found instanceof IonDatetimeBase) {
      this.linkedView = found;
      found.on('ionChange', this.onLinkedChange);
    }
    return this.linkedView;
  }

  onLoaded() {
    super.onLoaded();
    this.sync();
  }

  onUnloaded(): void {
    // Looked up again on the next load: the datetime must not keep this button alive through its listener.
    this.linkedView?.off('ionChange', this.onLinkedChange);
    this.linkedView = undefined;
    super.onUnloaded();
  }

  abstract sync(): void;
}
