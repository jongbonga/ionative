import type { View } from '@nativescript/core';

/** Options mirror Ionic's `popoverController.create()`. */
export interface IonPopoverOptions {
  /** The view to show, or a factory that builds it. */
  content: View | (() => View);
  /** The tap event that opens it, as in Ionic: the popover points at `event.object`. */
  event?: { object?: any };
  /** Anchor view when there's no event (Ionic's `trigger`). Without either it opens in the middle of the screen. */
  trigger?: View;
  side?: 'top' | 'bottom' | 'start' | 'end' | 'left' | 'right';
  /** `cover` matches the anchor's width. */
  size?: 'auto' | 'cover';
  backdropDismiss?: boolean;
  /** Available to the content as `bindingContext`, like `componentProps`. */
  componentProps?: any;
}

export function popoverParts(options: IonPopoverOptions) {
  const content = typeof options.content === 'function' ? options.content() : options.content;
  if (options.componentProps) content.bindingContext = options.componentProps;
  return { content, anchor: (options.event?.object ?? options.trigger) as View | undefined };
}
