# IONative: design and plan

## Goal

Write mobile UI the way you write Ionic (same component names, attributes, colors, modal API) and get
truly native controls: UIKit on iOS, Material Components on Android. Styling and layout stay in CSS with Tailwind.

## Why NativeScript + Tailwind

- NativeScript views *are* the native views, and TypeScript can call UIKit/Android APIs directly, so each
  Ionic component maps onto the platform control Apple/Google ship (no web view, no bridge to write).
- NativeScript CSS supports custom properties that inherit down the view tree. Ionic's theming model
  (`--ion-color-primary`, `.ns-dark` overrides, re-theming a subtree) carries over unchanged.
- `@nativescript/tailwind` 4.1 supports Tailwind v4. `ionative/src/css/tailwind.css` maps Ionic's palette into
  Tailwind's theme with `@theme inline`, so `bg-primary` and `<IonButton color="primary">` share one source of truth.
- Works with NativeScript Core, Angular, Vue, React and Solid. Angular matters most: it's Ionic's largest audience.

What already exists, and how we relate to it:

- `rdlauer/nativescript-ionic`: an Ionic-look CSS theme for NativeScript, archived Sept 2026. Skin only, no native controls.
- `@nativescript-community/ui-material-*` (7.4, maintained): Material widgets on both platforms. On iOS they use
  Google's MDC pods (deprecated, Material look on iOS), which is the opposite of Ionic's ios mode. We use Google's
  Material library directly on Android only, and UIKit on iOS. Their BottomSheet code was the reference for ours.
- Expo UI (SwiftUI/Compose for React Native) was the alternative foundation considered; an Expo draft is kept in
  `ionative-expo-draft/` for reference.

## Component API rules

1. **Same names, same attributes as Ionic.** `IonButton` / `ion-button`, `color`, `fill`, `expand`, `size`, `shape`,
   `disabled`; `IonProgressBar` `value` (0–1), `type`; `modalController.create({ breakpoints, initialBreakpoint, handle, canDismiss })`.
2. **Mode = platform.** `ios` renders UIKit, `md` renders Material. No `mode` prop: a Material button on iOS would defeat the point.
3. **Each component extends the closest NativeScript view** (`IonButton extends Button`), so `tap`, `text`, `isEnabled`,
   accessibility, and every layout/Tailwind class keep working.
4. **Colors come from CSS variables** read at load time via `style.getCssVariable`, with Ionic 8 defaults as fallback.
5. **File layout per component:** `x-common.ts` (properties, shared logic), `x.ios.ts`, `x.android.ts`, `x.d.ts`.

## Phases

**Phase 0: proof of concept (this repo).** IonButton, IonProgressBar, modalController (card + sheet), CSS variables,
Tailwind bridge, Core XML example. Type-checked for both platforms.

**Phase 1: run it and harden it.**
- Example app in a NativeScript Angular project; run on iOS simulator and Android emulator, fix what breaks.
- Re-read CSS variables when classes change (dark-mode toggle without reload).
- `ion-button` icons (`slot="start"`/`"end"` via SF Symbols / Material icons), `ion-progress-bar` `buffer`, `reversed`.
- Android sheet: more than two breakpoints (`halfExpandedRatio`), survive rotation (move to a DialogFragment).
- Declarative `<ion-modal [isOpen]>` wrappers for Angular and Vue on top of `modalController`.
- Visual tests: screenshot each component in both modes.

Phase 1 is done (branch `phase1/angular-demo`): the Angular demo runs on both platforms, and `ionative/angular`
ships `ModalController` and `<ion-modal [isOpen]>`.

**Phase 2: the everyday set.** Done so far: toggle, checkbox, spinner, input, textarea, searchbar, segment, alert / action sheet / toast controllers, list / item / label / note. `ion-toggle` (UISwitch / MaterialSwitch), `ion-checkbox`, `ion-input` / `ion-textarea`,
`ion-searchbar` (UISearchBar / SearchView), `ion-segment` (UISegmentedControl / MaterialButtonToggleGroup),
`ion-spinner`, `ion-alert` and `ion-action-sheet` (UIAlertController / MaterialAlertDialog / BottomSheet),
`ion-toast` (Snackbar), `ion-list` / `ion-item` / `ion-label` / `ion-note` (inset-grouped cells / Material list items).

**Phase 3: navigation and structure.** Done: `ion-content`, `ion-refresher`, `ion-infinite-scroll`, `ion-fab`, `ion-icon`,
`ion-header` / `ion-toolbar` / `ion-title` / `ion-buttons` / `ion-back-button` (native navigation bar), `ion-menu` /
`ion-menu-button` / `ion-menu-toggle` / `menuController` (Material SideSheetDialog / slide-in panel), `ion-tabs` / `ion-tab` /
`ion-tab-bar` / `ion-tab-button` (UITabBar / BottomNavigationView), router-driven tabs and a top tab bar, menu
edge-swipe and push / reveal, `ion-nav` / `ion-nav-link`. Left: a navigation stack per tab (Ionic's
`ion-router-outlet`), swipe-back in `ion-nav`.

**Phase 4: release and other frameworks.** npm package with framework sub-entry points (`ionative/angular`, `ionative/vue`,
`ionative/react`), docs site with side-by-side Ionic vs IONative snippets, CI building the example on both platforms.

Vue and React adapters are not started. The elements already work there through `ionElements` and each flavor's
`registerElement`; what `ionative/angular` adds on top, and the adapters would need to repeat, is:
- Overlay controllers bound to the framework's renderer: `modalController.create({ component })` and popover need a
  way to render a Vue / React component into a native view (`createNativeView` in nativescript-vue,
  `render` into a `StackLayout` in React NativeScript), plus declarative `<ion-modal :is-open>` / `<IonModal isOpen>`.
- Router integration: tabs driven by `vue-router` / React Router, `ion-nav` pushing framework components with props.
- Toolbar into the page's ActionBar (the Angular `IonToolbarComponent` moves its content to the native bar).
- `ion-virtual-list` with the flavor's ListView templating, and `ionMenu` / item-sliding helpers where Angular uses
  directives.
- Event names: Vue's `@ion-change` works as is; React NativeScript needs `onIonChange` mapped to `ionChange`.
Plan: nativescript-vue 3 first (closer to Angular's template model), then React NativeScript, each with its own demo
app and the same screenshots.

## Platform gaps

- Tailwind `gap-*`: NativeScript only supports `gap` on Android `FlexboxLayout`; StackLayout/GridLayout ignore it.
- `ion-spinner`: native spinners only (no bubbles/dots/crescent shapes); Android `paused` is a still arc.
- `ion-input` on Android: TextInputLayout has no side label, so `start`/`fixed` float like `floating`. On iOS,
  `floating` doesn't animate; it sits above like `stacked`.
- `ion-searchbar` on Android: SearchView rather than Material's SearchBar/SearchView pair, which needs a
  CoordinatorLayout and an app-bar layout. No cancel button.
- `ion-segment-button`: text only; no icons, `layout` or scrollable segments yet.
- `ion-searchbar`: `ionClear` also fires when the text is deleted down to empty (Ionic fires it only for the clear button).
- Alerts on iOS: radio/checkbox lists go in the undocumented `contentViewController` key; `textarea` is a single-line
  field; no backdrop dismiss. A handler returning `false` re-presents the alert (UIAlertController always closes).
  Android: at most three buttons.
- Action sheets: the iOS < 26 tap-outside path (a tap recognizer on the dimming view) and the iPad popover anchor are
  written but untested (no such simulator here). With a cancel button, an outside tap reports `cancel`.
- Toasts on Android: Snackbar allows one action and no swipe outside a CoordinatorLayout; a `false` handler can't keep it.
- `ion-list`: a StackLayout of items (use `ion-virtual-list` for long lists). Item sizes come from `ionative.css` (`.ion-item`).
  `lines="inset"` on Android draws a full-width divider (Material has no inset dividers in lists).
- `ion-toolbar`: Angular only (it needs the page; `registerIonElements` keeps `ion-header` out of the layout).
  No footer toolbars, `ion-searchbar` in a toolbar, or segment in a toolbar. iOS 26 glass bar buttons keep their
  own text color on a colored bar. Android: buttons in `slot="start"` move to the end; `ion-back-button`
  `defaultHref`/`text` are ignored.
- `ion-menu`: `swipeGesture` opens the menu on a swipe in from its edge, but doesn't track the finger (the menu
  animates open once the swipe is recognized). iOS uses screen-edge pan recognizers on the root view; Android watches
  the activity's touches and, with gesture navigation, claims the middle 200dp of each edge from the system back
  gesture (Android's limit). On a page that can go back, the left edge stays the back gesture, so the start menu
  doesn't open from it. `type="push"` slides the page with the menu on both platforms; `type="reveal"` keeps the menu
  still as the page slides off it on iOS, and looks like `push` on Android (the Material side sheet always slides in). iOS has no native
  drawer, so the panel and scrim are drawn by IONative. An `ion-header` inside the menu would take over the page's
  navigation bar, so put a plain title in the menu for now. The menu stays registered until its Angular page is destroyed.
  On a pushed iOS page the native back button stays beside the menu button. `side="end"` and `menuController.enable()`
  verified on both platforms; with no `menu` given, the enabled start menu is used, else any enabled one (as in Ionic).
- `ion-tabs`: `<ion-tab tab="x">` content, or (Angular) a `<router-outlet>` with each button's `tab` a child route.
  The router form uses Angular's plain `router-outlet`, so a tab's page is recreated when you come back to it (Ionic
  keeps a navigation stack per tab). `slot="top"`: Material `TabLayout` on Android; iOS has no top tab bar, so it is
  a `UITabBar` placed above the content (on iOS 26 the floating glass capsule). Android's bottom bar shows at most five
  tabs. An `ion-badge` in a tab button becomes the native badge
  (`UITabBarItem.badgeValue` / Material `BadgeDrawable`). `ion-tab` is a GridLayout, so a lone child stretches (wrap content
  in a StackLayout). On iOS 26 a `color` paints the bar's full-width view behind the floating glass capsule (not the safe
  area below it); a disabled tab button isn't greyed on Android (Material ignores the state visually) but can't be picked.
- `ion-range` on iOS: `pin` and `ticks` aren't drawn (UISlider has neither); `dualKnobs` is read once when the view
  is created, so set it as a static attribute. The two-knob slider is IONative-drawn (UIKit has none) and dragged
  with a pan recognizer so it wins over the iOS 26 full-width back swipe. Android `step` only applies when it
  divides `max - min` (RangeSlider throws otherwise).
- `ion-select`: `interface="popover"` with `multiple` falls back to the alert. iOS popover is a `UIMenu`, so it opens
  from the row rather than as a sheet; Android popover is a `PopupMenu` anchored at the row's end.
- `ion-datetime`: `presentation` is read once when the view is created. iOS inline date-time is UIDatePicker's
  calendar + time row; `month-year`/`month`/`year` use the wheels (UIKit has no month-only grid, so `month` and `year`
  show both wheels). Android inline uses platform `DatePicker`/`TimePicker` (calendar + clock, so date-time is tall)
  and month/year `NumberPicker`s. The Android button opens the platform `DatePickerDialog` → `TimePickerDialog`:
  Material's `MaterialDatePicker` needs the app theme itself to be MaterialComponents, which NativeScript's
  AppCompat AppTheme is not. Neither the dialogs nor the inline pickers take the Ionic `color` on Android.
- `ion-picker`: one wheel per column, no `ion-picker` highlight band styling; Android `NumberPicker` reports a pick
  when the scroll settles.
- `ion-input-otp`: boxes are labels over one hidden field, so no per-box caret; `pattern` isn't supported.
- `ion-popover`: `trigger` (tap only; no `triggerAction="context-menu"|"hover"`), `event`, `side` (axis only: UIKit and
  PopupWindow flip to the side that fits), `size="cover"`, `backdropDismiss`. No `alignment`, `dismissOnSelect`,
  `showBackdrop` or nested popovers. iOS width is 200pt, Android 250dp (Ionic's defaults); height follows the content.
- `loadingController`: the spinner is the platform's (any `spinner` name shows it; `null` hides it); no `cssClass`.
- `ion-chip` / `ion-skeleton-text`: styled NativeScript views on both platforms. Material's `Chip` holds only text and
  one icon, and UIKit has none, so a chip is a row that hosts `ion-label` / `ion-icon` / `ion-avatar` like Ionic's.
  `animated` skeletons pulse opacity rather than Ionic's sliding shimmer.
- `ion-card` / `ion-avatar` / `ion-thumbnail` / `ion-accordion` / `ion-breadcrumbs` / `ion-footer`: neither platform has
  these controls, so they are styled NativeScript views with Ionic's ios / md metrics. Card margins are set in code, so a
  Tailwind `m-*` class doesn't override them yet. The accordion chevron is the header item's detail chevron turned to
  point down/up; content fades in rather than Ionic's height animation; no `toggleIcon`/`toggleIconSlot`, no `readonly`.
  `ion-footer` lays its children in a start / middle / end row: an `ion-toolbar` inside it isn't supported (an
  `ion-toolbar` becomes the page's navigation bar), and it has no `translucent` blur on iOS.
- `ion-segment-view`: a horizontal paging scroll view (UIScrollView paging on iOS, snapped HorizontalScrollView on
  Android); `swipeGesture` and `disabled` aren't supported. A swipe selects the segment button whose `contentId`
  matches; selecting a button scrolls to its content.
- `ion-split-pane`: a two-column layout (no `UISplitViewController`, which can't host NativeScript pages next to each
  other). When wide it moves the start `ion-menu` inline (disabled as an overlay) and fires `ionSplitPaneVisible`;
  narrow, the menu goes back to being an overlay. `contentId` is not needed; the menu's width is 28% of the pane
  (270–400). Verified by rotating both devices to landscape.
- `ion-item-sliding`: UITableView's swipe actions and RecyclerView's ItemTouchHelper only work on their own rows,
  so the item slides over its `ion-item-options` with a horizontal pan (a UIPanGestureRecognizer that only begins
  for horizontal drags on iOS; on Android the scroll view is told not to intercept once the drag is horizontal).
  Tapping an option closes the item; a full swipe of an `expandable` option fires `ionSwipe`. Option `ion-icon`s and
  Ionic's expanding-option animation aren't drawn.
- `ion-reorder-group` / `ion-reorder`: rows are dragged by the handle (SF Symbol `line.3.horizontal` on iOS, `≡` on
  Android) and the others shift aside; `ionItemReorder` / `ionReorderEnd` fire after the drop, with
  `detail.complete(array)` returning the reordered array (or `complete()` moving the rows itself). No auto-scroll
  while dragging near the edge of a scroll view, and `ionReorderMove` reports indexes only.
- `ion-virtual-list`: IONative's name for a recycling list (NativeScript `ListView`: UITableView / Android ListView) in
  place of Ionic's removed `ion-virtual-scroll`; Angular via `<ng-template let-item>` like `ListView`. Not RecyclerView,
  and no sticky headers or `ion-item-sliding` rows inside it yet.
- `ion-content`: no `scrollEvents`/`ionScroll`, `fullscreen` or `scrollToTop()` yet; it stays inside the iOS safe area.
  `ion-refresher` has no `ion-refresher-content` (the platform's indicator is used) and no `ionPull`/`ionStart`.
- `ion-infinite-scroll`: `position="bottom"` only; `ion-infinite-scroll-content` text is not shown.
- `ion-fab`: no `ion-fab-list`; iOS has no native FAB, so it is a filled UIButton with a shadow. The Android
  FAB is Material 3 (rounded square), Ionic md draws a circle.
- `ion-icon`: Ionicons (the `ionicons` package) parsed once and drawn natively (UIBezierPath template images on iOS,
  android.graphics.Path bitmaps on Android), tinted. Registered with `addIcons` as in Ionic; `ios` / `md` variants,
  `size`, `color`, `icon` (SVG data). Toolbar, tab, FAB, overlay and item-chevron icons go through the same registry.
  `npm run test:icons` checks all 1,357 icons against the browser's SVG rendering. Not yet: `src`, `flipRtl`.
- `ion-checkbox` on iOS: UIKit has no checkbox, so it is a UIButton drawing SF Symbols.
- `ion-nav` / `ion-nav-link` (custom on both platforms; neither has a nested navigation stack that isn't tied to
  the page's navigation bar): a GridLayout stack with Ionic's ios slide / md rise-in transitions. In Angular,
  `IonNavDirective` gives `push` / `pop` / `popToRoot` / `setRoot` / `canGoBack` / `getLength` and is injectable in
  pushed pages; `componentProps` go through `setInput`, so signal inputs work. No swipe-back gesture and no
  `insert` / `removeIndex` yet.
- `ion-grid`: flex rows with percent widths; breakpoint variants follow the window width (Ionic's media queries),
  re-read on rotation. `push` / `pull` translate the column instead of reordering.
- `ion-ripple-effect`: Android ripple only; iOS dims the parent, as Ionic ios has no ripple.
- `ion-refresher-content`: `pullingText` / `refreshingText` on iOS only (SwipeRefreshLayout has no text);
  `pullingIcon` and `refreshingSpinner` are ignored (the native spinner is used).
- `ion-item-divider`: no `sticky`.
- Declarative overlays (`<ion-alert>`, `<ion-action-sheet>`, `<ion-toast>`, `<ion-loading>`) are Angular-only, like
  `<ion-modal>`; they call the same controllers.

- Liquid Glass (`liquidGlass`, iOS 26+): detection is the iOS version, the SDK the app was built with and the
  `UIDesignRequiresCompatibility` Info.plist key (ignored by iOS 27 for apps built with the iOS 27 SDK). The switch
  covers what IONative draws (`ion-fab-button`, toast, loading); UIKit's own controls can't be switched at run time.
  A change reaches loaded FAB buttons at once, and toasts / loading boxes the next time they are shown. Not yet glass:
  `ion-footer`, the iOS menu panel, popovers. Written against the iOS 26 SDK typings and unit-checked for the
  detection rules; not yet run on a device.

## Open questions

- Which framework flavor to lead with (Angular recommended, as Ionic's biggest audience).
- Package name and GitHub location.
