import type { Color } from '@nativescript/core';

/**
 * Android only: a ColorStateList from [state, color] pairs, checked in order. Use 0 as the state
 * for the fallback, e.g. `colorStates([android.R.attr.state_checked, on], [0, off])`.
 */
export function colorStates(...pairs: [state: number, color: Color | number][]): android.content.res.ColorStateList {
  const states = Array.create('[I', pairs.length);
  const colors = Array.create('int', pairs.length);
  pairs.forEach(([state, color], i) => {
    const set = Array.create('int', state ? 1 : 0);
    if (state) set[0] = state;
    states[i] = set;
    colors[i] = typeof color === 'number' ? color : color.android;
  });
  return new android.content.res.ColorStateList(states, colors);
}
