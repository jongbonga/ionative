const wrappers = new WeakMap<android.content.Context, android.content.Context>();

/**
 * Material Components require a MaterialComponents/Material3 theme on their Context.
 * NativeScript's default AppTheme is AppCompat, so wrap the context with Material 3.
 * (Colors are set per component from the Ionic palette, so the wrapper theme only supplies defaults.)
 *
 * One wrapper per context: components call this on every style refresh, and a ContextThemeWrapper
 * builds a whole Theme. The WeakMap lets a destroyed activity and its wrapper go.
 */
export function materialContext(context: android.content.Context): android.content.Context {
  const cached = wrappers.get(context);
  if (cached) return cached;
  const res = context.getResources();
  const themeId = res.getIdentifier('Theme.Material3.DayNight.NoActionBar', 'style', context.getPackageName());
  const wrapped = themeId ? (new android.view.ContextThemeWrapper(context, themeId) as unknown as android.content.Context) : context;
  wrappers.set(context, wrapped);
  return wrapped;
}
