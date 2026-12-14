import { CSSType, Property, StackLayout, booleanConverter, eachDescendant, type View } from '@nativescript/core';

/**
 * `<IonAccordion value="a">` with a `slot="header"` child (usually an `<IonItem>`) and a `slot="content"` child.
 * Tapping the header expands it; the header item's chevron points down, and up when expanded (Ionic's toggle icon).
 * Neither platform has an accordion control, so this is the same view on both.
 */
@CSSType('IonAccordion')
export class IonAccordion extends StackLayout {
  declare value: string;
  declare disabled: boolean;
  protected header?: View;
  private content?: View;
  private expanded = false;
  private headingLevel?: string | number;

  constructor() {
    super();
    this.cssClasses.add('ion-accordion');
  }

  get group() {
    return this.parent instanceof IonAccordionGroup ? this.parent : undefined;
  }

  _registerLayoutChild(child: View) {
    super._registerLayoutChild(child);
    const slot = (child as any).slot;
    if (slot === 'header') {
      this.header = child;
      (child as any).detail = true;
      child.on('tap', () => !this.disabled && !this.group?.disabled && this.group?.toggle(this.value));
      child.on('loaded', () => this.setHeading(this.headingLevel));
    } else if (slot === 'content') this.content = child;
    this.setExpanded(this.expanded, false);
  }

  /**
   * Makes the header one screen-reader element read as a heading with its text. A container is not read on
   * its own (only the labels inside it), and the platforms have no heading levels, so the level is its value.
   */
  setHeading(level: string | number | undefined) {
    this.headingLevel = level;
    const header = this.header;
    if (!header || !level) return;
    const texts: string[] = [];
    eachDescendant(header, (v: any) => (v.text && texts.push(v.text), true));
    header.accessible = true;
    header.accessibilityRole = 'header' as any;
    header.accessibilityLabel = texts.join(', ');
    header.accessibilityValue = `level ${String(level).replace(/^h/i, '')}`;
  }

  setExpanded(expanded: boolean, animated = true) {
    this.expanded = expanded;
    if (this.content) {
      this.content.visibility = expanded ? 'visible' : 'collapse';
      if (expanded && animated && this.content.isLoaded) {
        this.content.opacity = 0;
        this.content.animate({ opacity: 1, duration: 200 });
      }
    }
    const chevron = (this.header as any)?.chevron as View | undefined;
    if (chevron && animated && chevron.isLoaded) chevron.animate({ rotate: expanded ? -90 : 90, duration: 200 });
    else if (chevron) chevron.rotate = expanded ? -90 : 90;
    this.opacity = this.disabled || this.group?.disabled ? 0.4 : 1;
  }
}
new Property<IonAccordion, string>({ name: 'value', valueChanged: (a) => a.group?.refresh() }).register(IonAccordion);
new Property<IonAccordion, boolean>({ name: 'disabled', defaultValue: false, valueConverter: booleanConverter, valueChanged: (a) => a.group?.refresh() }).register(IonAccordion);

/**
 * `<IonAccordionGroup [value] multiple expand="inset">`: opens the accordions whose `value` is in `value`
 * (a string, or an array with `multiple`) and fires `ionChange` (`detail.value`) when the user toggles one.
 */
@CSSType('IonAccordionGroup')
export class IonAccordionGroup extends StackLayout {
  declare value: string | string[] | undefined;
  declare multiple: boolean;
  declare disabled: boolean;
  declare expand: 'compact' | 'inset';
  /** Ionic 9.1: the heading level (1-6, or `h1`-`h6`) the headers announce to screen readers. */
  declare headingLevel: string | number | undefined;

  constructor() {
    super();
    this.cssClasses.add('ion-accordion-group');
  }

  _registerLayoutChild(child: View) {
    super._registerLayoutChild(child);
    this.refresh();
  }

  private get open() {
    return ([] as (string | undefined)[]).concat(this.value ?? []);
  }

  toggle(value: string) {
    const open = this.open;
    const next = open.includes(value) ? open.filter((v) => v !== value) : this.multiple ? [...open, value] : [value];
    this.value = this.multiple ? (next as string[]) : next[0];
    this.notify({ eventName: 'ionChange', object: this, value: this.value, detail: { value: this.value } });
  }

  refresh() {
    const open = this.open;
    this.eachChildView((c) => {
      if (!(c instanceof IonAccordion)) return true;
      c.setExpanded(open.includes(c.value), this.isLoaded);
      c.setHeading(this.headingLevel);
      return true;
    });
    // Ionic's inset accordions sit in a rounded, inset card.
    const inset = this.expand === 'inset';
    this.margin = inset ? 16 : 0;
    this.borderRadius = inset ? 8 : 0;
    this.clipToBounds = inset;
  }
}
new Property<IonAccordionGroup, string | string[]>({ name: 'value', valueChanged: (g) => g.refresh() }).register(IonAccordionGroup);
new Property<IonAccordionGroup, string | number>({ name: 'headingLevel', valueChanged: (g) => g.refresh() }).register(IonAccordionGroup);
new Property<IonAccordionGroup, string>({ name: 'expand', defaultValue: 'compact', valueChanged: (g) => g.refresh() }).register(IonAccordionGroup);
for (const name of ['multiple', 'disabled'])
  new Property<IonAccordionGroup, boolean>({ name, defaultValue: false, valueConverter: booleanConverter, valueChanged: (g) => g.refresh() }).register(IonAccordionGroup);
