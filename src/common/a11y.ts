/**
 * A spoken label for an icon-only control, from its Ionicon name: "add-circle-outline" → "add circle",
 * "logo-github" → "github". Undefined for SVG data or anything that is not a plain icon name, so the
 * caller leaves the label alone. A fallback only: an app's own `accessibilityLabel` always wins.
 */
export function iconLabel(icon: unknown): string | undefined {
  if (typeof icon !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(icon)) return undefined;
  const words = icon.replace(/-(outline|sharp)$/, '').replace(/^logo-/, '').split('-');
  return words.join(' ') || undefined;
}

/** A number as a screen reader should say it: no float noise ("0.30000000000000004" → "0.3"). */
export function spokenNumber(value: number): string {
  return String(+value.toFixed(4));
}

/**
 * Moves a slider knob one accessibility step. `position` is 0..1; `step` and the range are in value units.
 * VoiceOver's increment / decrement gestures move by the range's `step`, or by a tenth of the range when
 * the step is finer than that (as UISlider does).
 */
export function nudgeKnob(position: number, direction: 1 | -1, min: number, max: number, step: number): number {
  const range = max - min;
  if (!(range > 0)) return position;
  const tenth = range / 10;
  const amount = step > 0 ? Math.max(step, Math.round(tenth / step) * step || step) : tenth;
  return Math.min(1, Math.max(0, position + (direction * amount) / range));
}
