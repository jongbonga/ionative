# Theming & colors

IONative reads Ionic's color variables. Anything you know from an Ionic app's `theme/variables.css` applies.

## The `color` attribute

Every component with Ionic's `color` attribute takes a palette name or any CSS color:

```html
<ion-button color="danger" text="Delete"></ion-button>
<ion-toggle color="#ff00aa"></ion-toggle>
```

Palette names: `primary`, `secondary`, `tertiary`, `success`, `warning`, `danger`, `light`, `medium`, `dark`, and
any custom color you define with the same variables.

::: info `color` vs text color
NativeScript views use `color` for text color. IONative components take it over for Ionic's palette color, as
Ionic does. Set text color with CSS or Tailwind (`class="text-white"`).
:::

## Changing the palette

Override the variables on `.ns-root` (the app) and `.ns-modal` (iOS modals are separate roots):

```css
.ns-root, .ns-modal {
  --ion-color-primary: #3880ff;
  --ion-color-primary-contrast: #ffffff;
}
```

Variables cascade, so a subtree can have its own palette:

```css
.checkout { --ion-color-primary: #2dd55b; }
```

## Dark mode

NativeScript adds `.ns-dark` to the root in dark mode. `ionative.css` ships Ionic's dark values for it; override
them the same way:

```css
.ns-dark {
  --ion-background-color: #000000;
  --ion-color-primary: #4d8dff;
}
```

## Tailwind

`ionative/src/css/tailwind.css` maps the palette into Tailwind v4's theme with `@theme inline`, so utility classes
and component colors share one source of truth:

```html
<Label text="Saved" class="bg-success text-success-contrast p-3 rounded-lg"></Label>
<ion-button color="success" text="Saved"></ion-button>
```

Available: `{bg,text,border}-{primary,secondary,tertiary,success,warning,danger,light,medium,dark}` and their
`-contrast` pairs.
