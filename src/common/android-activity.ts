import { Application } from '@nativescript/core';

/**
 * The activity to show a dialog, sheet or popup on: the foreground one, else the one the app started with.
 * Throws a readable error when the app has none (it is not running in the foreground yet).
 */
export function currentActivity(): android.app.Activity {
  const activity = Application.android.foregroundActivity ?? Application.android.startActivity;
  if (!activity) throw new Error('IONative: there is no Android activity to present from yet.');
  return activity as android.app.Activity;
}
