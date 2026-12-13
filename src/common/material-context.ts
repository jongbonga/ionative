/**
 * Material Components require a MaterialComponents/Material3 theme on their Context.
 * NativeScript's default AppTheme is AppCompat, so wrap the context with Material 3.
 * (Colors are set per component from the Ionic palette, so the wrapper theme only supplies defaults.)
 */
export function materialContext(context: android.content.Context): android.content.Context {
  const res = context.getResources();
  const themeId = res.getIdentifier('Theme.Material3.DayNight.NoActionBar', 'style', context.getPackageName());
  return themeId ? (new android.view.ContextThemeWrapper(context, themeId) as unknown as android.content.Context) : context;
}
