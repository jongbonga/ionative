// Hand-written part of the component pages. Everything about the API (properties, types,
// defaults, events, methods) is read from the source by scripts/extract-api.mjs; this file adds
// what the source can't say: grouping, native mapping, examples and screenshots.
//
// Page fields:
//   slug, title, category, summary       page identity and lead paragraph
//   tags                                  ion-* elements documented on the page (first = main)
//   ios / android                         the native view each platform renders
//   shots                                 screenshot names from apps/demo-angular/screenshots/,
//                                         without the `ios-` / `android-` prefix
//   example                               template in Angular syntax ([prop], (event)); the
//                                         generator derives the Vue and NativeScript XML tabs.
//                                         `angularOnly: true` when it uses Angular-only features.
//   script                                optional TypeScript shown after the template
//   options                               interfaces (from the source) to document as option tables
//   extraProps                            attributes the source reads without a `Property`
//   notes                                 markdown paragraphs: differences from Ionic, tips

export const categories = [
  'Actions',
  'Forms',
  'Lists',
  'Layout',
  'Navigation',
  'Overlays',
  'Display',
  'Media',
];

export const pages = [
  // ───────────────────────────── Actions
  {
    slug: 'button',
    title: 'Button',
    category: 'Actions',
    tags: ['ion-button'],
    summary: 'Buttons let people act with a tap. `fill`, `expand`, `size`, `shape` and `color` work as in Ionic, and every NativeScript `Button` property (`text`, `tap`, Tailwind classes) still applies.',
    ios: '`UIButton` with `UIButton.Configuration` (filled, tinted, plain)',
    android: 'Material `MaterialButton` (filled, outlined, text button)',
    shots: ['main'],
    example: `<ion-button text="Default" (tap)="save()"></ion-button>
<ion-button text="Outline" fill="outline" color="secondary"></ion-button>
<ion-button text="Clear" fill="clear" color="danger"></ion-button>
<ion-button text="Block, round, large" expand="block" shape="round" size="large" color="tertiary"></ion-button>
<ion-button text="Disabled" disabled="true"></ion-button>`,
    notes: [
      'Ionic renders the label from the element\'s text content. IONative also accepts `text="..."`, which works the same in every framework.',
      'In a toolbar, put buttons inside `<ion-buttons slot="start|end">`: they become native bar button items (see [Header & Toolbar](./header)).',
    ],
  },
  {
    slug: 'fab',
    title: 'Floating Action Button',
    category: 'Actions',
    tags: ['ion-fab', 'ion-fab-button', 'ion-fab-list'],
    summary: 'A circular button that floats over the content for the screen\'s main action. With `ion-fab-list` children it opens a speed dial of smaller buttons.',
    ios: 'filled circular `UIButton` (UIKit has no FAB)',
    android: 'Material `FloatingActionButton`',
    shots: ['fab-toast', 'more-1'],
    example: `<ion-fab vertical="bottom" horizontal="end">
  <ion-fab-button><ion-icon name="add"></ion-icon></ion-fab-button>
  <ion-fab-list side="top">
    <ion-fab-button (tap)="share()"><ion-icon name="share"></ion-icon></ion-fab-button>
    <ion-fab-button (tap)="remove()"><ion-icon name="trash"></ion-icon></ion-fab-button>
  </ion-fab-list>
</ion-fab>`,
    notes: ['`ion-fab` is always fixed over `ion-content` (Ionic\'s `slot="fixed"`), so the `slot` attribute is optional.'],
  },
  {
    slug: 'ripple-effect',
    title: 'Ripple Effect',
    category: 'Actions',
    tags: ['ion-ripple-effect'],
    summary: 'Touch feedback for any view, the equivalent of Ionic\'s `ion-activatable` + `ion-ripple-effect`.',
    ios: 'the parent dims while pressed (Ionic ios has no ripple)',
    android: 'platform `RippleDrawable` as the parent\'s foreground',
    shots: ['more-1'],
    example: `<GridLayout height="64" (tap)="open()">
  <Label text="Tap me" horizontalAlignment="center" verticalAlignment="middle"></Label>
  <ion-ripple-effect type="bounded"></ion-ripple-effect>
</GridLayout>`,
  },

  // ───────────────────────────── Forms
  {
    slug: 'input',
    title: 'Input',
    category: 'Forms',
    tags: ['ion-input', 'ion-input-password-toggle'],
    summary: 'Single-line text input with Ionic\'s label placements, fills, helper / error text, counter and clear button.',
    ios: '`UITextField` with Ionic-style labels',
    android: 'Material `TextInputLayout` + `TextInputEditText`',
    shots: ['inputs', 'input-error'],
    example: `<ion-input label="Name" [value]="name" (ionInput)="onName($event)" clearInput="true"></ion-input>
<ion-input label="Email" labelPlacement="stacked" type="email" placeholder="you@example.com" fill="outline"
  helperText="We never share it" [errorText]="emailError"></ion-input>
<ion-input label="Code" labelPlacement="fixed" type="number" counter="true" maxlength="6" fill="outline"></ion-input>
<ion-input label="Password" type="password" fill="outline">
  <ion-input-password-toggle slot="end"></ion-input-password-toggle>
</ion-input>`,
    script: `onName(event) {
  this.name = event.detail.value; // same shape as Ionic's CustomEvent
}`,
    notes: ['`errorText` shows as soon as it is set; Ionic only shows it with the `ion-invalid ion-touched` classes. Bind it to `undefined` while the field is valid.'],
  },
  {
    slug: 'textarea',
    title: 'Textarea',
    category: 'Forms',
    tags: ['ion-textarea'],
    summary: 'Multi-line text input. Shares every option of [Input](./input).',
    ios: '`UITextView` with Ionic-style labels',
    android: 'multi-line Material `TextInputLayout`',
    shots: ['inputs'],
    example: `<ion-textarea label="Notes" labelPlacement="stacked" placeholder="Anything else?"
  fill="outline" counter="true" maxlength="140" (ionBlur)="saveDraft()"></ion-textarea>`,
  },
  {
    slug: 'searchbar',
    title: 'Searchbar',
    category: 'Forms',
    tags: ['ion-searchbar'],
    summary: 'A search field with clear and cancel buttons and an optional input debounce.',
    ios: '`UISearchBar` (minimal style)',
    android: 'androidx `SearchView` on a Material surface',
    shots: ['searchbar', 'inputs'],
    example: `<ion-searchbar placeholder="Search fruit" showCancelButton="focus" debounce="300"
  (ionInput)="search($event)" (ionClear)="reset()" (ionCancel)="reset()"></ion-searchbar>`,
  },
  {
    slug: 'toggle',
    title: 'Toggle',
    category: 'Forms',
    tags: ['ion-toggle'],
    summary: 'An on/off switch with an optional label. `ionChange` fires when the user flips it, not when `checked` is set from code.',
    ios: '`UISwitch`',
    android: 'Material 3 `MaterialSwitch`',
    shots: ['forms'],
    example: `<ion-toggle [checked]="wifi" (ionChange)="onWifi($event)">Wi-Fi</ion-toggle>
<ion-toggle checked="true" color="success">Success color</ion-toggle>
<ion-toggle labelPlacement="end" color="danger">Label at the end</ion-toggle>
<ion-toggle checked="true" disabled="true">Disabled</ion-toggle>`,
    script: `onWifi(event) {
  this.wifi = event.detail.checked;
}`,
  },
  {
    slug: 'checkbox',
    title: 'Checkbox',
    category: 'Forms',
    tags: ['ion-checkbox'],
    summary: 'A checkbox with an optional label and an indeterminate state.',
    ios: 'SF Symbols circle, as Ionic\'s ios mode draws it (UIKit has no checkbox)',
    android: 'Material 3 `MaterialCheckBox`',
    shots: ['forms'],
    example: `<ion-checkbox checked="true" (ionChange)="onTerms($event)">Accept terms</ion-checkbox>
<ion-checkbox indeterminate="true" color="tertiary">Indeterminate</ion-checkbox>
<ion-checkbox labelPlacement="end" color="warning">Label at the end</ion-checkbox>`,
  },
  {
    slug: 'radio',
    title: 'Radio',
    category: 'Forms',
    tags: ['ion-radio-group', 'ion-radio'],
    summary: 'Pick one value from a group. The group holds the value and fires `ionChange`.',
    ios: 'checkmark row (Ionic\'s ios look)',
    android: 'Material `MaterialRadioButton`',
    shots: ['range-radio-select', 'select-popover'],
    example: `<ion-list>
  <ion-radio-group [value]="plan" (ionChange)="onPlan($event)">
    <ion-item><ion-radio value="free">Free</ion-radio></ion-item>
    <ion-item><ion-radio value="pro">Pro</ion-radio></ion-item>
    <ion-item><ion-radio value="ent" disabled="true">Enterprise</ion-radio></ion-item>
  </ion-radio-group>
</ion-list>`,
  },
  {
    slug: 'range',
    title: 'Range',
    category: 'Forms',
    tags: ['ion-range'],
    summary: 'A slider with one or two knobs, steps, snapping, ticks and a value pin.',
    ios: '`UISlider`; a two-knob slider drawn by IONative for `dualKnobs`',
    android: 'Material `Slider` / `RangeSlider`',
    shots: ['range-radio-select', 'select-popover'],
    example: `<ion-range min="0" max="100" step="5" snaps="true" ticks="true" pin="true"
  [value]="volume" (ionInput)="onVolume($event)"></ion-range>
<ion-range dualKnobs="true" min="0" max="100" color="success" [value]="price"></ion-range>`,
    notes: ['With `dualKnobs`, `value` is `{ lower, upper }`, as in Ionic.'],
  },
  {
    slug: 'select',
    title: 'Select',
    category: 'Forms',
    tags: ['ion-select', 'ion-select-option'],
    summary: 'Choose one or several options. `interface` picks how the choices open: `alert` (default), `action-sheet` or `popover`.',
    ios: '`UIMenu` for popover; `UIAlertController` for alert and action sheet',
    android: '`PopupMenu` for popover; Material dialog / bottom sheet for alert and action sheet',
    shots: ['select-popover', 'range-radio-select'],
    example: `<ion-item>
  <ion-select label="Fruit" interface="popover" [value]="fruit" (ionChange)="onFruit($event)">
    <ion-select-option value="apple">Apple</ion-select-option>
    <ion-select-option value="banana">Banana</ion-select-option>
  </ion-select>
</ion-item>
<ion-item>
  <ion-select label="Toppings" multiple="true" placeholder="None">
    <ion-select-option value="cheese">Cheese</ion-select-option>
    <ion-select-option value="olives">Olives</ion-select-option>
  </ion-select>
</ion-item>`,
  },
  {
    slug: 'datetime',
    title: 'Datetime',
    category: 'Forms',
    tags: ['ion-datetime', 'ion-datetime-button'],
    summary: 'Date and time pickers. `ion-datetime` is inline; `ion-datetime-button` shows the value and opens the platform picker.',
    ios: 'inline / compact `UIDatePicker`',
    android: '`DatePicker`, `TimePicker` and `NumberPicker`; Material date / time dialogs from the button',
    shots: ['datetime', 'datetime-dialog'],
    example: `<ion-datetime-button datetime="when"></ion-datetime-button>
<ion-datetime id="when" presentation="date-time" min="2026-01-01" max="2027-12-31"
  [value]="when" (ionChange)="onWhen($event)"></ion-datetime>
<ion-datetime presentation="month-year" value="2026-12"></ion-datetime>`,
    notes: ['Values are ISO 8601 strings, as in Ionic.'],
  },
  {
    slug: 'picker',
    title: 'Picker',
    category: 'Forms',
    tags: ['ion-picker', 'ion-picker-column', 'ion-picker-column-option'],
    summary: 'Ionic\'s inline wheel picker: one or more columns side by side.',
    ios: '`UIPickerView` per column',
    android: '`NumberPicker` per column',
    shots: ['picker-otp'],
    example: `<ion-picker height="200">
  <ion-picker-column [value]="size" (ionChange)="onSize($event)">
    <ion-picker-column-option value="s">Small</ion-picker-column-option>
    <ion-picker-column-option value="m">Medium</ion-picker-column-option>
    <ion-picker-column-option value="l">Large</ion-picker-column-option>
  </ion-picker-column>
</ion-picker>`,
  },
  {
    slug: 'input-otp',
    title: 'Input OTP',
    category: 'Forms',
    tags: ['ion-input-otp'],
    summary: 'One-time code entry: a row of boxes over one hidden native field, so SMS / one-time-code autofill works.',
    ios: 'boxes over a `UITextField` with `textContentType = .oneTimeCode`',
    android: 'boxes over an SMS-OTP autofill field',
    shots: ['picker-otp'],
    example: `<ion-input-otp length="4" [value]="code" (ionComplete)="verify($event)"></ion-input-otp>
<ion-input-otp length="6" separators="3" fill="solid" shape="soft"></ion-input-otp>`,
  },
  {
    slug: 'segment',
    title: 'Segment',
    category: 'Forms',
    tags: ['ion-segment', 'ion-segment-button'],
    summary: 'A row of mutually exclusive buttons. With `contentId` the buttons drive an [ion-segment-view](./segment-view).',
    ios: '`UISegmentedControl`',
    android: '`MaterialButtonToggleGroup`',
    shots: ['segment', 'forms'],
    example: `<ion-segment [value]="view" (ionChange)="onView($event)">
  <ion-segment-button value="day">Day</ion-segment-button>
  <ion-segment-button value="week">Week</ion-segment-button>
  <ion-segment-button value="month" disabled="true">Month</ion-segment-button>
</ion-segment>`,
  },

  // ───────────────────────────── Lists
  {
    slug: 'list',
    title: 'List & Item',
    category: 'Lists',
    tags: ['ion-list', 'ion-item', 'ion-label', 'ion-note'],
    summary: 'Lists of rows. `inset` gives the iOS inset-grouped look and a Material card on Android; items can be buttons with a detail chevron.',
    ios: 'inset-grouped table-style cells',
    android: 'Material list items',
    shots: ['lists', 'lists-dark'],
    example: `<ion-list inset="true">
  <ion-item>
    <ion-label>Airplane Mode</ion-label>
    <ion-toggle slot="end"></ion-toggle>
  </ion-item>
  <ion-item button="true" detail="true" (tap)="openWifi()">
    <ion-label>Wi-Fi</ion-label>
    <ion-note slot="end">Home</ion-note>
  </ion-item>
  <ion-item lines="none">
    <ion-label color="danger">Danger label, no line</ion-label>
  </ion-item>
</ion-list>`,
  },
  {
    slug: 'list-header',
    title: 'List Header & Divider',
    category: 'Lists',
    tags: ['ion-list-header', 'ion-item-divider', 'ion-item-group'],
    summary: 'Section titles above a list and divider rows between groups of items.',
    ios: 'Ionic ios section title; light gray divider band',
    android: 'Ionic md header; divider line',
    shots: ['more-2'],
    example: `<ion-list>
  <ion-list-header>
    <ion-label>Countries</ion-label>
    <ion-button text="See all" fill="clear" size="small"></ion-button>
  </ion-list-header>
  <ion-item-group>
    <ion-item-divider><ion-label>A</ion-label></ion-item-divider>
    <ion-item><ion-label>Angola</ion-label></ion-item>
    <ion-item><ion-label>Argentina</ion-label></ion-item>
  </ion-item-group>
</ion-list>`,
  },
  {
    slug: 'item-sliding',
    title: 'Item Sliding',
    category: 'Lists',
    tags: ['ion-item-sliding', 'ion-item-options', 'ion-item-option'],
    summary: 'Swipe a row to reveal actions. A full swipe on an `expandable` option fires `ionSwipe`.',
    ios: 'the item slides over its options with a pan gesture',
    android: 'the same pan gesture, Material colors',
    shots: ['item-sliding'],
    example: `<ion-item-sliding>
  <ion-item><ion-label>Ada Lovelace</ion-label></ion-item>
  <ion-item-options side="start">
    <ion-item-option color="success" (tap)="archive()">Archive</ion-item-option>
  </ion-item-options>
  <ion-item-options side="end" (ionSwipe)="remove()">
    <ion-item-option color="danger" expandable="true" (tap)="remove()">Delete</ion-item-option>
  </ion-item-options>
</ion-item-sliding>`,
    notes: ['Native swipe actions (`UIContextualAction`, `ItemTouchHelper`) only work on native table rows, which cannot wrap an arbitrary NativeScript view, so the slide is drawn by IONative on both platforms.'],
  },
  {
    slug: 'reorder',
    title: 'Reorder',
    category: 'Lists',
    tags: ['ion-reorder-group', 'ion-reorder'],
    summary: 'Drag rows into a new order by their handle. Call `detail.complete()` when the drop is handled.',
    ios: 'drag handle, rows slide out of the way',
    android: 'drag handle, rows slide out of the way',
    shots: ['reorder'],
    example: `<ion-list>
  <ion-reorder-group [disabled]="!editing" (ionItemReorder)="onReorder($event)">
    <ion-item><ion-label>Buy milk</ion-label><ion-reorder slot="end"></ion-reorder></ion-item>
    <ion-item><ion-label>Walk the dog</ion-label><ion-reorder slot="end"></ion-reorder></ion-item>
  </ion-reorder-group>
</ion-list>`,
    script: `onReorder(event) {
  // Pass the array to get it back reordered, as in Ionic.
  this.tasks = event.detail.complete(this.tasks);
}`,
  },
  {
    slug: 'virtual-list',
    title: 'Virtual List',
    category: 'Lists',
    tags: ['ion-virtual-list'],
    summary: 'A recycling list for long data sets, in place of Ionic\'s removed `ion-virtual-scroll`. IONative only.',
    ios: 'recycling `UITableView` (NativeScript `ListView`)',
    android: 'recycling `ListView`',
    shots: ['virtual-list'],
    angularOnly: true,
    example: `<ion-virtual-list [items]="rows">
  <ng-template let-item="item" let-i="index">
    <ion-item>
      <ion-label>{{ item }}</ion-label>
      <ion-note slot="end">{{ i }}</ion-note>
    </ion-item>
  </ng-template>
</ion-virtual-list>`,
    notes: ['Outside Angular, use the framework\'s own `ListView` template syntax (Vue `<ListView :items>` with a `#default` slot, core XML `<ListView.itemTemplate>`): `ion-virtual-list` is a `ListView` with Ionic row separators.'],
  },

  // ───────────────────────────── Layout
  {
    slug: 'app',
    title: 'App',
    category: 'Layout',
    tags: ['ion-app'],
    summary: 'Ionic\'s root container: a full-size grid on the background color. Optional in IONative.',
    ios: 'root `GridLayout`',
    android: 'root `GridLayout`',
    shots: [],
    example: `<ion-app>
  <page-router-outlet></page-router-outlet>
</ion-app>`,
    angularOnly: true,
  },
  {
    slug: 'content',
    title: 'Content',
    category: 'Layout',
    tags: ['ion-content'],
    summary: 'The scrolling body of a page. Hosts `ion-refresher`, `ion-infinite-scroll` and `ion-fab`.',
    ios: '`UIScrollView`',
    android: '`ScrollView` inside a `SwipeRefreshLayout`',
    shots: ['content'],
    example: `<ion-content>
  <ion-refresher (ionRefresh)="reload($event)"></ion-refresher>
  <ion-list>
    <ion-item><ion-label>Item 1</ion-label></ion-item>
  </ion-list>
  <ion-infinite-scroll (ionInfinite)="loadMore($event)"></ion-infinite-scroll>
</ion-content>`,
  },
  {
    slug: 'grid',
    title: 'Grid',
    category: 'Layout',
    tags: ['ion-grid', 'ion-row', 'ion-col'],
    summary: 'Ionic\'s responsive 12-column grid, with `size`, `offset`, `push` / `pull` and breakpoint variants.',
    ios: 'wrapping flexbox rows',
    android: 'wrapping flexbox rows',
    shots: ['more-1'],
    example: `<ion-grid>
  <ion-row>
    <ion-col><Label text="1 of 3"></Label></ion-col>
    <ion-col><Label text="2 of 3"></Label></ion-col>
    <ion-col><Label text="3 of 3"></Label></ion-col>
  </ion-row>
  <ion-row>
    <ion-col size="12" sizeMd="6"><Label text="12, md 6"></Label></ion-col>
    <ion-col size="4" offset="4"><Label text="offset 4"></Label></ion-col>
  </ion-row>
</ion-grid>`,
    extraProps: {
      IonCol: [
        { name: 'size', type: "string | number | 'auto'", doc: 'Columns out of 12. Left out, columns share the row equally; `auto` fits the content.' },
        { name: 'offset', type: 'string | number', doc: 'Empty columns before this one.' },
        { name: 'push', type: 'string | number', doc: 'Moves the column right by this many columns.' },
        { name: 'pull', type: 'string | number', doc: 'Moves the column left by this many columns.' },
        { name: 'sizeXs … sizeXl', type: 'string | number', doc: 'Breakpoint variants of `size` (and `offsetMd`, `pushLg`…): applied when the window is at least that wide (576 / 768 / 992 / 1200 dp).' },
      ],
    },
  },
  {
    slug: 'header',
    title: 'Header & Toolbar',
    category: 'Layout',
    tags: ['ion-header', 'ion-toolbar', 'ion-title', 'ion-buttons', 'ion-back-button'],
    summary: 'The page\'s top bar. `ion-toolbar` inside `ion-header` becomes the native navigation bar; buttons in `ion-buttons` become native bar items.',
    ios: '`UINavigationBar` with bar button items (large titles with `size="large"`)',
    android: 'Material `Toolbar` with menu items',
    shots: ['toolbar', 'content'],
    example: `<ion-header>
  <ion-toolbar color="primary">
    <ion-buttons slot="start">
      <ion-back-button></ion-back-button>
    </ion-buttons>
    <ion-title>Content</ion-title>
    <ion-buttons slot="end">
      <ion-button (tap)="settings()"><ion-icon ios="settings-outline" md="settings-sharp"></ion-icon></ion-button>
      <ion-button text="Add" (tap)="add()"></ion-button>
    </ion-buttons>
  </ion-toolbar>
</ion-header>`,
    notes: ['A NativeScript page has one native navigation bar, so only the first `ion-toolbar` of a page becomes the bar. For a bar at the bottom, use [Footer](./footer).'],
  },
  {
    slug: 'footer',
    title: 'Footer',
    category: 'Layout',
    tags: ['ion-footer'],
    summary: 'A bar under the page content. Children are laid out in a row: `slot="start"` first, then the rest, then `slot="end"`.',
    ios: 'translucent bar with a hairline',
    android: 'elevated Material surface',
    shots: ['display-1'],
    example: `<GridLayout rows="*, auto">
  <ion-content row="0">…</ion-content>
  <ion-footer row="1">
    <Label slot="start" text="3 selected"></Label>
    <ion-button slot="end" text="Share" fill="clear"></ion-button>
  </ion-footer>
</GridLayout>`,
  },
  {
    slug: 'split-pane',
    title: 'Split Pane',
    category: 'Layout',
    tags: ['ion-split-pane'],
    summary: 'Shows the start menu beside the content on wide screens and as a side menu on narrow ones.',
    ios: 'two-column layout; the menu overlay below the breakpoint',
    android: 'two-column layout; the menu overlay below the breakpoint',
    shots: ['split-pane'],
    example: `<ion-split-pane when="md" (ionSplitPaneVisible)="onSplit($event)">
  <ion-menu>
    <ion-list>
      <ion-menu-toggle><ion-item button="true"><ion-label>Inbox</ion-label></ion-item></ion-menu-toggle>
    </ion-list>
  </ion-menu>
  <StackLayout class="p-4"><Label text="Inbox"></Label></StackLayout>
</ion-split-pane>`,
  },

  // ───────────────────────────── Navigation
  {
    slug: 'tabs',
    title: 'Tabs',
    category: 'Navigation',
    tags: ['ion-tabs', 'ion-tab', 'ion-tab-bar', 'ion-tab-button'],
    summary: 'A tab bar with one page per tab. In Angular, a `<router-outlet>` in place of the `ion-tab`s makes the tabs follow the router.',
    ios: '`UITabBar` (bottom or top)',
    android: 'Material `BottomNavigationView`; `TabLayout` for `slot="top"`',
    shots: ['tabs', 'tabs-badge', 'tabs-dark', 'router-tabs-top'],
    example: `<ion-tabs (ionTabsDidChange)="onTab($event)">
  <ion-tab tab="home"><Label text="Home"></Label></ion-tab>
  <ion-tab tab="calendar"><Label text="Calendar"></Label></ion-tab>
  <ion-tab-bar slot="bottom">
    <ion-tab-button tab="home"><ion-icon name="home"></ion-icon><ion-label>Home</ion-label></ion-tab-button>
    <ion-tab-button tab="calendar">
      <ion-icon name="calendar"></ion-icon><ion-label>Calendar</ion-label>
      <ion-badge color="danger">3</ion-badge>
    </ion-tab-button>
  </ion-tab-bar>
</ion-tabs>`,
  },
  {
    slug: 'menu',
    title: 'Menu',
    category: 'Navigation',
    tags: ['ion-menu', 'ion-menu-button', 'ion-menu-toggle'],
    summary: 'A side menu that slides in from the start or end edge, opened by `ion-menu-button`, `ion-menu-toggle`, an edge swipe or `menuController`.',
    ios: 'slide-in panel over the window (`overlay`, `push`, `reveal`)',
    android: 'Material `SideSheetDialog`',
    shots: ['menu', 'menu-end', 'menu-push', 'menu-reveal'],
    example: `<ion-menu type="overlay" (ionDidOpen)="opened()">
  <ion-list>
    <ion-menu-toggle>
      <ion-item button="true" (tap)="go('inbox')"><ion-label>Inbox</ion-label></ion-item>
    </ion-menu-toggle>
  </ion-list>
</ion-menu>
<ion-header>
  <ion-toolbar>
    <ion-buttons slot="start"><ion-menu-button></ion-menu-button></ion-buttons>
    <ion-title>Inbox</ion-title>
  </ion-toolbar>
</ion-header>`,
    script: `import { menuController } from 'ionative';

await menuController.open();       // first enabled menu
await menuController.open('end');  // by side or menuId
await menuController.enable(false);`,
  },
  {
    slug: 'nav',
    title: 'Nav',
    category: 'Navigation',
    tags: ['ion-nav', 'ion-nav-link'],
    summary: 'A navigation stack inside a page, independent of the router, with Ionic\'s iOS slide and Material rise-in transitions. The Android back button pops it first.',
    ios: 'view stack with the iOS push transition',
    android: 'view stack with the Material transition',
    shots: ['ion-nav'],
    angularOnly: true,
    example: `<ion-nav [root]="root"></ion-nav>

<!-- inside a pushed component -->
<ion-nav-link [component]="detail" [componentProps]="{ depth: 1 }">
  <ion-button text="Forward" expand="block"></ion-button>
</ion-nav-link>
<ion-nav-link routerDirection="back"><ion-button text="Back" fill="outline"></ion-button></ion-nav-link>`,
    script: `// Angular: inject the nav from inside a pushed component
nav = inject(IonNavDirective);
next() { this.nav.push(DetailComponent, { depth: 2 }); }`,
    notes: ['Without Angular, push NativeScript views with the element\'s own methods: `pushView(view)`, `popView()`, `setRootView(view)`.'],
  },
  {
    slug: 'breadcrumbs',
    title: 'Breadcrumbs',
    category: 'Navigation',
    tags: ['ion-breadcrumbs', 'ion-breadcrumb'],
    summary: 'A trail of locations. Long trails collapse to `…` with `maxItems`.',
    ios: '`›` separators (Ionic ios)',
    android: '`/` separators (Ionic md)',
    shots: ['display-1'],
    example: `<ion-breadcrumbs color="primary" maxItems="3" (ionCollapsedClick)="expand()">
  <ion-breadcrumb (tap)="go('/')">Home</ion-breadcrumb>
  <ion-breadcrumb>Electronics</ion-breadcrumb>
  <ion-breadcrumb>Photography</ion-breadcrumb>
  <ion-breadcrumb>Cameras</ion-breadcrumb>
</ion-breadcrumbs>`,
  },

  // ───────────────────────────── Overlays
  {
    slug: 'modal',
    title: 'Modal',
    category: 'Overlays',
    tags: [],
    controller: 'modalController',
    summary: 'Card and sheet modals. With `breakpoints` it is a sheet that snaps to fractions of the screen.',
    ios: 'UIKit page sheet; `UISheetPresentationController` detents for sheets',
    android: 'full-screen dialog; Material `BottomSheetDialog` for sheets',
    shots: ['sheet', 'ion-modal', 'component-modal', 'card'],
    angularOnly: true,
    example: `<ion-modal [isOpen]="open" [breakpoints]="[0, 0.4, 1]" [initialBreakpoint]="0.4" (didDismiss)="open = false">
  <ng-template>
    <StackLayout class="p-6">
      <Label text="Sheet modal" class="text-xl font-bold"></Label>
      <ion-button text="Close" expand="block" (tap)="open = false"></ion-button>
    </StackLayout>
  </ng-template>
</ion-modal>`,
    script: `// Any framework: pass a NativeScript view
import { modalController } from 'ionative';

const modal = await modalController.create({ content: myView, breakpoints: [0, 0.5, 1], initialBreakpoint: 0.5 });
await modal.present();
const { data, role } = await modal.onDidDismiss();

// Angular: ModalController renders a component
const modal = await this.modalCtrl.create({ component: ProfileComponent, componentProps: { name: 'Ada' } });`,
    options: ['IonModalOptions', 'IonModalResult'],
  },
  {
    slug: 'popover',
    title: 'Popover',
    category: 'Overlays',
    tags: [],
    controller: 'popoverController',
    summary: 'Content anchored to the element that opened it.',
    ios: '`UIPopoverPresentationController` (kept a popover on iPhone)',
    android: 'elevated `PopupWindow`',
    shots: ['popover'],
    angularOnly: true,
    example: `<ion-button id="info" text="Info"></ion-button>
<ion-popover trigger="info" side="top" (didDismiss)="closed($event)">
  <ng-template>
    <StackLayout class="p-4"><Label text="Tap outside to close."></Label></StackLayout>
  </ng-template>
</ion-popover>`,
    script: `import { popoverController } from 'ionative';

onTap(event) {
  const popover = await popoverController.create({ content: menuView, event });
  await popover.present();
}`,
    options: ['IonPopoverOptions'],
  },
  {
    slug: 'alert',
    title: 'Alert',
    category: 'Overlays',
    tags: [],
    controller: 'alertController',
    summary: 'A dialog with a message, buttons and optional text, radio or checkbox inputs. A button handler that returns `false` keeps it open.',
    ios: '`UIAlertController` (alert style)',
    android: '`MaterialAlertDialogBuilder`',
    shots: ['alert-radio', 'more-alert'],
    example: `<ion-alert [isOpen]="open" header="Delete draft?" message="This cannot be undone."
  [buttons]="buttons" (didDismiss)="onClose($event)"></ion-alert>`,
    angularOnly: true,
    script: `import { alertController } from 'ionative';

const alert = await alertController.create({
  header: 'Sign in',
  inputs: [{ name: 'email', type: 'email', placeholder: 'Email' }],
  buttons: [
    { text: 'Cancel', role: 'cancel' },
    { text: 'OK', role: 'confirm', handler: (v) => !!v.email }, // false keeps it open
  ],
});
await alert.present();
const { data, role } = await alert.onDidDismiss();`,
    options: ['AlertOptions', 'AlertInput', 'IonOverlayButton', 'IonOverlayResult'],
  },
  {
    slug: 'action-sheet',
    title: 'Action Sheet',
    category: 'Overlays',
    tags: [],
    controller: 'actionSheetController',
    summary: 'A list of actions sliding up from the bottom. `role: "destructive"` and `role: "cancel"` style the buttons natively.',
    ios: '`UIAlertController` (action sheet style)',
    android: 'Material `BottomSheetDialog`',
    shots: ['action-sheet', 'action-sheet-dark'],
    angularOnly: true,
    example: `<ion-action-sheet [isOpen]="open" header="Album" [buttons]="actions" (didDismiss)="open = false"></ion-action-sheet>`,
    script: `import { actionSheetController } from 'ionative';

const sheet = await actionSheetController.create({
  header: 'Album',
  buttons: [
    { text: 'Delete', role: 'destructive', icon: 'trash' },
    { text: 'Share', icon: 'share' },
    { text: 'Cancel', role: 'cancel' },
  ],
});
await sheet.present();`,
    options: ['ActionSheetOptions', 'IonOverlayButton'],
  },
  {
    slug: 'toast',
    title: 'Toast',
    category: 'Overlays',
    tags: [],
    controller: 'toastController',
    summary: 'A short message at the top, middle or bottom of the screen, with optional buttons.',
    ios: 'floating pill (UIKit has no toast)',
    android: 'Material `Snackbar`',
    shots: ['toast', 'toast-top'],
    angularOnly: true,
    example: `<ion-toast [isOpen]="open" message="Saved" [duration]="2000" (didDismiss)="open = false"></ion-toast>`,
    script: `import { toastController } from 'ionative';

const toast = await toastController.create({
  message: 'Message archived',
  duration: 3000,
  position: 'bottom',
  buttons: [{ text: 'Undo', role: 'undo' }],
});
await toast.present();`,
    options: ['ToastOptions'],
  },
  {
    slug: 'loading',
    title: 'Loading',
    category: 'Overlays',
    tags: [],
    controller: 'loadingController',
    summary: 'A blocking spinner with an optional message while work is in progress.',
    ios: 'blurred box with `UIActivityIndicatorView`',
    android: 'Material dialog with `CircularProgressIndicator`',
    shots: ['loading'],
    angularOnly: true,
    example: `<ion-loading [isOpen]="busy" message="Saving…" [duration]="1500"></ion-loading>`,
    script: `import { loadingController } from 'ionative';

const loading = await loadingController.create({ message: 'Saving…' });
await loading.present();
await save();
await loading.dismiss();`,
    options: ['LoadingOptions'],
  },
  {
    slug: 'backdrop',
    title: 'Backdrop',
    category: 'Overlays',
    tags: ['ion-backdrop'],
    summary: 'A full-size scrim behind custom overlays. Fires `ionBackdropTap`.',
    ios: 'full-size view on `--ion-backdrop-color`',
    android: 'full-size view on `--ion-backdrop-color`',
    shots: [],
    example: `<ion-backdrop visible="true" tappable="true" (ionBackdropTap)="close()"></ion-backdrop>`,
  },

  // ───────────────────────────── Display
  {
    slug: 'badge',
    title: 'Badge',
    category: 'Display',
    tags: ['ion-badge'],
    summary: 'A small capsule with a count or label. Inside an `ion-tab-button` it becomes the native tab badge.',
    ios: 'capsule label; native `UITabBarItem` badge in tabs',
    android: 'capsule label; Material `BadgeDrawable` in tabs',
    shots: ['tabs-badge'],
    example: `<ion-badge color="danger">3</ion-badge>`,
  },
  {
    slug: 'card',
    title: 'Card',
    category: 'Display',
    tags: ['ion-card', 'ion-card-header', 'ion-card-title', 'ion-card-subtitle', 'ion-card-content'],
    summary: 'A surface grouping related content, with Ionic\'s ios / md metrics.',
    ios: 'rounded surface with shadow (Ionic ios)',
    android: 'Material elevated card (Ionic md)',
    shots: ['display-1', 'display-2'],
    example: `<ion-card>
  <ion-card-header>
    <ion-card-subtitle>Card subtitle</ion-card-subtitle>
    <ion-card-title>Card title</ion-card-title>
  </ion-card-header>
  <ion-card-content>
    <Label text="Here's a small text description for the card content." textWrap="true"></Label>
  </ion-card-content>
</ion-card>`,
  },
  {
    slug: 'chip',
    title: 'Chip',
    category: 'Display',
    tags: ['ion-chip'],
    summary: 'A compact element for a tag, filter or contact, holding an icon, avatar and label.',
    ios: 'capsule row with Ionic ios styling',
    android: 'capsule row with Ionic md styling',
    shots: ['chip-skeleton', 'display-1'],
    example: `<ion-chip (tap)="filter()"><ion-label>Default</ion-label></ion-chip>
<ion-chip color="primary"><ion-icon name="star"></ion-icon><ion-label>Primary</ion-label></ion-chip>
<ion-chip color="success" outline="true"><ion-label>Outline</ion-label></ion-chip>`,
    notes: ['Neither UIKit nor Material\'s `Chip` can host arbitrary children (icon, avatar, label, close icon), so the chip is the same styled row on both platforms.'],
  },
  {
    slug: 'accordion',
    title: 'Accordion',
    category: 'Display',
    tags: ['ion-accordion-group', 'ion-accordion'],
    summary: 'Expandable sections. The group decides which accordions are open (`value`, `multiple`).',
    ios: 'expanding rows, item chevron rotates',
    android: 'expanding rows, item chevron rotates',
    shots: ['display-2'],
    example: `<ion-accordion-group [value]="open" expand="inset" (ionChange)="onToggle($event)">
  <ion-accordion value="first">
    <ion-item slot="header"><ion-label>First accordion</ion-label></ion-item>
    <StackLayout slot="content" class="p-4"><Label text="First content"></Label></StackLayout>
  </ion-accordion>
  <ion-accordion value="second">
    <ion-item slot="header"><ion-label>Second accordion</ion-label></ion-item>
    <StackLayout slot="content" class="p-4"><Label text="Second content"></Label></StackLayout>
  </ion-accordion>
</ion-accordion-group>`,
  },
  {
    slug: 'segment-view',
    title: 'Segment View',
    category: 'Display',
    tags: ['ion-segment-view', 'ion-segment-content'],
    summary: 'Swipeable pages linked to an `ion-segment`: picking a button scrolls to its page, swiping selects the button.',
    ios: 'paging `UIScrollView`',
    android: 'snapping `HorizontalScrollView`',
    shots: ['display-2'],
    example: `<ion-segment value="first">
  <ion-segment-button value="first" contentId="first">First</ion-segment-button>
  <ion-segment-button value="second" contentId="second">Second</ion-segment-button>
</ion-segment>
<ion-segment-view height="120">
  <ion-segment-content id="first"><Label text="First — swipe me"></Label></ion-segment-content>
  <ion-segment-content id="second"><Label text="Second"></Label></ion-segment-content>
</ion-segment-view>`,
  },
  {
    slug: 'skeleton-text',
    title: 'Skeleton Text',
    category: 'Display',
    tags: ['ion-skeleton-text'],
    summary: 'Placeholder bars shown while content loads; `animated` pulses them.',
    ios: 'rounded bar',
    android: 'rounded bar',
    shots: ['chip-skeleton'],
    example: `<ion-skeleton-text animated="true" width="40%" height="20"></ion-skeleton-text>
<ion-skeleton-text animated="true" width="90%"></ion-skeleton-text>`,
  },
  {
    slug: 'progress-bar',
    title: 'Progress Bar',
    category: 'Display',
    tags: ['ion-progress-bar'],
    summary: 'A horizontal bar for determinate progress (`value` from 0 to 1) or an indeterminate loop.',
    ios: '`UIProgressView` (Core Animation for indeterminate)',
    android: 'Material `LinearProgressIndicator`',
    shots: ['main'],
    example: `<ion-progress-bar [value]="progress"></ion-progress-bar>
<ion-progress-bar type="indeterminate" color="success"></ion-progress-bar>`,
  },
  {
    slug: 'spinner',
    title: 'Spinner',
    category: 'Display',
    tags: ['ion-spinner'],
    summary: 'An activity indicator.',
    ios: '`UIActivityIndicatorView`',
    android: 'Material `CircularProgressIndicator`',
    shots: ['forms'],
    example: `<ion-spinner></ion-spinner>
<ion-spinner color="primary"></ion-spinner>
<ion-spinner name="lines-small" color="danger" [paused]="!busy"></ion-spinner>`,
    notes: ['Ionic\'s `name` variants are accepted; each platform draws its own native indicator rather than Ionic\'s SVG shapes.'],
  },
  {
    slug: 'text',
    title: 'Text',
    category: 'Display',
    tags: ['ion-text'],
    summary: 'Gives the labels inside it an Ionic color.',
    ios: 'colors its child `Label`s',
    android: 'colors its child `Label`s',
    shots: ['more-1'],
    example: `<ion-text color="danger"><Label text="Danger text" textWrap="true"></Label></ion-text>`,
  },
  {
    slug: 'refresher',
    title: 'Refresher',
    category: 'Display',
    tags: ['ion-refresher', 'ion-refresher-content'],
    summary: 'Pull to refresh inside `ion-content`. Call `event.target.complete()` when done.',
    ios: '`UIRefreshControl`',
    android: '`SwipeRefreshLayout`',
    shots: ['refresher', 'content'],
    example: `<ion-content>
  <ion-refresher (ionRefresh)="reload($event)">
    <ion-refresher-content pullingText="Pull to refresh" refreshingText="Refreshing…"></ion-refresher-content>
  </ion-refresher>
</ion-content>`,
    script: `async reload(event) {
  await this.fetch();
  event.target.complete();
}`,
  },
  {
    slug: 'infinite-scroll',
    title: 'Infinite Scroll',
    category: 'Display',
    tags: ['ion-infinite-scroll', 'ion-infinite-scroll-content'],
    summary: 'Loads more items when the user scrolls near the end. Call `event.target.complete()` when the items are in.',
    ios: 'scroll threshold + `ion-spinner`',
    android: 'scroll threshold + `ion-spinner`',
    shots: ['more-2', 'content'],
    example: `<ion-infinite-scroll threshold="100px" (ionInfinite)="loadMore($event)">
  <ion-infinite-scroll-content loadingSpinner="dots" loadingText="Loading more…"></ion-infinite-scroll-content>
</ion-infinite-scroll>`,
  },

  // ───────────────────────────── Media
  {
    slug: 'icon',
    title: 'Icon',
    category: 'Media',
    tags: ['ion-icon'],
    summary: 'Ionicons drawn natively from their SVG paths: crisp at any size and tinted with `color`. Register the icons you use with `addIcons`, as in Ionic.',
    ios: 'template `UIImage` drawn with `UIBezierPath`',
    android: 'tinted drawable drawn with `android.graphics.Path`',
    shots: ['toolbar', 'tabs'],
    example: `<ion-icon name="heart" color="danger" width="24" height="24"></ion-icon>
<ion-icon ios="settings-outline" md="settings-sharp"></ion-icon>`,
    script: `// main.ts
import { addIcons } from 'ionative';
import { heart, settingsOutline, settingsSharp } from 'ionicons/icons';

addIcons({ heart, settingsOutline, settingsSharp });
// or every icon (bigger bundle): import { addAllIcons } from 'ionative/icons/all';`,
  },
  {
    slug: 'avatar',
    title: 'Avatar & Thumbnail',
    category: 'Media',
    tags: ['ion-avatar', 'ion-thumbnail'],
    summary: 'Clip an image to a circle (`ion-avatar`) or a square (`ion-thumbnail`), usually at the start of an item.',
    ios: '48 pt clipped view',
    android: '48 dp clipped view',
    shots: ['display-2'],
    example: `<ion-item>
  <ion-avatar slot="start"><Image src="~/assets/ada.jpg"></Image></ion-avatar>
  <ion-label>Ada Lovelace</ion-label>
</ion-item>
<ion-item>
  <ion-thumbnail slot="start"><Image src="~/assets/cover.jpg"></Image></ion-thumbnail>
  <ion-label>Thumbnail item</ion-label>
</ion-item>`,
  },
  {
    slug: 'img',
    title: 'Img',
    category: 'Media',
    tags: ['ion-img'],
    summary: 'An image loaded off the main thread, with Ionic\'s load and error events.',
    ios: 'async `Image`',
    android: 'async `Image`',
    shots: ['more-2'],
    example: `<ion-img src="https://picsum.photos/id/1015/600/300" alt="River" height="160" stretch="aspectFill"
  (ionImgDidLoad)="loaded()" (ionError)="failed()"></ion-img>`,
  },
];

/** Shared descriptions of the events; a page's own `events` entry wins. */
export const eventDocs = {
  ionChange: 'The user committed a new value. Read `event.detail.value` (`detail.checked` for toggles and checkboxes).',
  ionInput: 'The value changed while the user is typing or dragging. `event.detail.value`.',
  ionBlur: 'The field lost focus.',
  ionFocus: 'The field gained focus.',
  ionClear: 'The clear button was tapped.',
  ionCancel: 'The user dismissed without choosing (cancel button, backdrop).',
  ionDismiss: 'The options overlay closed.',
  ionRefresh: 'The user pulled to refresh. Call `event.target.complete()` when done.',
  ionInfinite: 'The user scrolled within `threshold` of the end. Call `event.target.complete()` when the items are in.',
  ionWillOpen: 'The menu is about to open.',
  ionDidOpen: 'The menu finished opening.',
  ionWillClose: 'The menu is about to close.',
  ionDidClose: 'The menu finished closing.',
  ionTabsWillChange: 'A tab is about to be selected. `event.detail.tab`.',
  ionTabsDidChange: 'A tab was selected. `event.detail.tab`.',
  ionNavWillChange: 'The stack is about to change.',
  ionNavDidChange: 'The stack changed.',
  ionSplitPaneVisible: 'The split pane was shown or hidden. `event.detail.visible`.',
  ionDrag: 'The item is being dragged. `event.detail.amount`, `event.detail.ratio`.',
  ionSwipe: 'An `expandable` option was swiped all the way.',
  ionItemReorder: 'A row was dropped. `detail.from`, `detail.to`, `detail.complete(listOrTrue)`.',
  ionReorderStart: 'A drag started.',
  ionReorderMove: 'A dragged row passed another. `detail.from`, `detail.to`.',
  ionReorderEnd: 'Ionic 8+ alias of `ionItemReorder`.',
  ionCollapsedClick: 'The `…` of a collapsed trail was tapped.',
  ionComplete: 'Every box is filled. `event.detail.value`.',
  ionImgWillLoad: 'The image started loading.',
  ionImgDidLoad: 'The image loaded.',
  ionError: 'The image failed to load.',
  ionBackdropTap: 'The backdrop was tapped.',
  ionKnobMoveStart: 'The user started dragging a knob.',
  ionKnobMoveEnd: 'The user released a knob.',
};

/** Public methods worth documenting; everything else the extractor finds is internal plumbing. */
export const publicMethods = new Set([
  'open', 'close', 'toggle', 'complete', 'setFocus', 'select', 'getSelected', 'getTab', 'pushView', 'popView',
  'setRootView', 'canGoBack', 'getLength', 'closeOpened', 'getOpenAmount', 'show', 'destroy',
]);

/**
 * Descriptions for properties the source leaves undocumented, following Ionic's API docs.
 * Keys: `name` for every element, or `Class.name` for one element (wins over `name`).
 */
export const propDocs = {
  activated: 'Whether the fab lists are open.',
  active: 'Shows the crumb as the current location. The last crumb is active by default.',
  allowEmptySelection: 'Lets a second tap on the selected radio clear the value.',
  alt: 'Accessibility description of the image.',
  animated: 'Pulses the placeholder.',
  button: 'Makes the item tappable, with the platform\'s pressed state.',
  cancelText: 'Text of the cancel button in the alert and action sheet interfaces.',
  checked: 'Whether it is on / checked.',
  clearInput: 'Shows a button that clears the value.',
  counter: 'Shows a `length / maxlength` counter under the field.',
  datetime: 'The `id` of the `ion-datetime` whose value the button shows and edits.',
  debounce: 'Milliseconds to wait after typing before `ionInput` fires.',
  detail: 'Shows the detail chevron at the end (on by default for `button` items on iOS).',
  disabled: 'Prevents interaction and dims the element.',
  dualKnobs: 'Shows two knobs; `value` becomes `{ lower, upper }`.',
  edge: 'Lets the fab straddle the top or bottom edge of the content.',
  errorText: 'Error message under the field; shown, in the danger color, while set.',
  'IonButton.expand': '`block` fills the width with rounded corners, `full` fills it edge to edge.',
  'IonAccordionGroup.expand': '`inset` draws the group as an inset card.',
  expandable: 'A full swipe triggers this option (`ionSwipe` on its `ion-item-options`).',
  'IonButton.fill': '`solid`, `outline` or `clear` (`default` behaves like `solid`).',
  fill: 'Field style: `solid` (filled) or `outline`. Left out, the platform\'s plain style.',
  fixed: 'Caps the grid width at each breakpoint, like Ionic.',
  helperText: 'Hint under the field, hidden while `errorText` is shown.',
  hideIcon: 'Icon shown while the password is visible (default `eye-off`).',
  horizontal: 'Horizontal position: `start`, `center` or `end`.',
  icon: 'Ionicon name or SVG data (registered with `addIcons`).',
  indeterminate: 'Shows a dash instead of a checkmark (mixed state).',
  inset: 'Draws the list as an inset, rounded group.',
  interface: 'How the options open: `alert`, `action-sheet` or `popover`.',
  itemsAfterCollapse: 'Crumbs kept after the `…` when collapsed (default 1).',
  itemsBeforeCollapse: 'Crumbs kept before the `…` when collapsed (default 1).',
  label: 'The label shown with the control.',
  labelPlacement: 'Where the label sits: `start` or `end`.',
  'IonInput.labelPlacement': 'Where the label sits: `start`, `fixed`, `stacked` or `floating`.',
  'IonTextarea.labelPlacement': 'Where the label sits: `start`, `fixed`, `stacked` or `floating`.',
  length: 'Number of boxes.',
  lines: 'Separator style: `full`, `inset` or `none`.',
  loadingSpinner: 'Spinner name shown while loading (`crescent`, `dots`, `lines`…).',
  loadingText: 'Text shown next to the spinner.',
  'IonRange.max': 'Largest value.',
  'IonDatetime.max': 'Latest selectable date (ISO 8601).',
  maxItems: 'Collapses the trail to `…` when it has more crumbs than this.',
  maxlength: 'Largest number of characters.',
  menu: 'The `menuId` or side of the menu to open; the first enabled menu when left out.',
  menuId: 'Id that `menuController` and `ion-menu-button menu="..."` use to find this menu.',
  'IonRange.min': 'Smallest value.',
  'IonDatetime.min': 'Earliest selectable date (ISO 8601).',
  multiple: 'Allows several values; `value` becomes an array.',
  'IonSpinner.name': 'Ionic spinner name (`crescent`, `dots`, `lines`…). Each platform draws its native indicator.',
  'IonIcon.name': 'Registered Ionicon name, e.g. `heart` or `settings-outline`.',
  okText: 'Text of the confirm button in the alert interface.',
  outline: 'Draws an outlined chip instead of a filled one.',
  paused: 'Stops the animation.',
  pin: 'Shows the value above the knob while dragging.',
  placeholder: 'Text shown while empty.',
  presentation: 'Which fields to show: `date-time`, `time-date`, `date`, `time`, `month`, `month-year`, `year`.',
  pullingText: 'Text under the indicator while pulling (iOS only).',
  refreshingText: 'Text under the indicator while refreshing (iOS only).',
  selectedTab: 'The selected tab (set by `ion-tabs`).',
  separators: 'Positions after which a separator is drawn, e.g. `"3"` or `"2,4"`.',
  'IonButton.shape': '`round` for fully rounded ends.',
  'IonInputOtp.shape': 'Box corners: `round`, `rectangular` or `soft`.',
  showCancelButton: 'When the cancel button shows: `never`, `always` or `focus`.',
  showIcon: 'Icon shown while the password is hidden (default `eye`).',
  'IonMenu.side': 'Edge the menu slides in from: `start` or `end`.',
  'IonItemOptions.side': 'Side the options are revealed on: `start` or `end`.',
  'IonFabList.side': 'Where the buttons open around the main button: `top`, `bottom`, `start` or `end`.',
  'IonButton.size': '`small`, `default` or `large`.',
  'IonIcon.size': '`small` or `large`; or set `width` / `height`.',
  'IonFabButton.size': '`small` for a mini fab.',
  'IonTitle.size': '`large` gives iOS\'s large title.',
  slot: '`start` or `end` of the toolbar.',
  snaps: 'Snaps the knob to `step` values.',
  step: 'Value increment.',
  tab: 'The tab name, matching an `ion-tab` (or a child route with the router).',
  tappable: 'Fires `ionBackdropTap` when tapped (default true).',
  text: 'The label (same as the element\'s text content).',
  threshold: 'Distance from the end that triggers `ionInfinite`: `"15%"` or `"100px"`.',
  ticks: 'Shows a tick mark at each step (with `snaps`).',
  'IonProgressBar.type': '`determinate` or `indeterminate`.',
  'IonInput.type': 'Keyboard and content type: `text`, `email`, `number`, `password`, `tel`, `url`, `search`…',
  'IonTextarea.type': 'Keyboard type.',
  'IonRippleEffect.type': '`bounded` keeps the ripple inside the parent; `unbounded` lets it spill out.',
  'IonInputOtp.type': '`number` or `text` keyboard.',
  value: 'The current value.',
  'IonRadio.value': 'The value the group takes when this radio is picked.',
  'IonSelectOption.value': 'The value the select takes when this option is picked.',
  'IonPickerColumnOption.value': 'The value the column takes when this row is picked.',
  'IonSegmentButton.value': 'The value the segment takes when this button is picked.',
  'IonAccordion.value': 'Identifies the accordion in its group\'s `value`.',
  vertical: 'Vertical position: `top`, `center` or `bottom`.',
  visible: 'Draws the scrim; `false` keeps it clear but still tappable.',
  when: 'Breakpoint (`xs`, `sm`, `md`, `lg`, `xl`), a width in dp, or a boolean.',
};

/** Descriptions for overlay option fields the source leaves undocumented (`Interface.field` or `field`). */
export const optionDocs = {
  header: 'Title.',
  subHeader: 'Line under the title.',
  message: 'Body text.',
  buttons: 'Buttons, as strings or `IonOverlayButton` objects. A `cancel` role is placed and styled the platform\'s way.',
  inputs: 'Text, radio or checkbox inputs (one kind per alert). Handlers get the checked radio\'s value, the checked checkboxes\' values, or the text values keyed by `name`.',
  backdropDismiss: 'Whether tapping outside (or the Android back button) dismisses it.',
  duration: 'Milliseconds before it dismisses itself; `0` keeps it open.',
  position: '`top`, `middle` or `bottom`.',
  icon: 'Ionicon name.',
  color: 'Ionic color name or CSS color.',
  swipeGesture: '`vertical` lets the user swipe it away.',
  spinner: 'Spinner name, or `null` for none.',
  showBackdrop: 'Dims the screen behind it.',
  'AlertInput.type': 'Input kind. Radio and checkbox inputs make a choice list.',
  'AlertInput.name': 'Key of this input in the values passed to handlers.',
  'AlertInput.placeholder': 'Text shown while empty.',
  'AlertInput.value': 'Initial value (text inputs) or the value it stands for (radio / checkbox).',
  'AlertInput.label': 'Label of a radio or checkbox input.',
  'AlertInput.checked': 'Initially selected (radio / checkbox).',
  'AlertInput.disabled': 'Cannot be changed.',
  'IonOverlayButton.text': 'Label.',
  'IonOverlayButton.role': '`cancel`, `destructive` (red), `selected`, or your own; returned in `onDidDismiss().role`.',
  'IonOverlayButton.icon': 'Ionicon name (action sheets and toasts).',
  'IonOverlayButton.data': 'Returned in `onDidDismiss().data` when this button closes the overlay.',
  'IonOverlayButton.handler': 'Called on tap with the input values; returning `false` keeps the overlay open.',
  'IonOverlayResult.data': 'The `data` passed to `dismiss()`, the tapped button\'s `data`, or an alert\'s input values.',
  'IonOverlayResult.role': 'The `role` passed to `dismiss()`, the tapped button\'s role, or `backdrop`.',
  'IonModalResult.data': 'The `data` passed to `dismiss()`.',
  'IonModalResult.role': 'The `role` passed to `dismiss()`, or `backdrop` when the user swiped it away.',
  'IonModalOptions.initialBreakpoint': 'Breakpoint the sheet opens at.',
  'IonPopoverOptions.side': 'Side of the anchor the popover opens on.',
};
