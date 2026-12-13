import type { Image } from '@nativescript/core';
export * from './ionicons';
/** A NativeScript Image showing the icon at `size`, for components' own glyphs; color it with `tintColor`. */
export declare function iconView(svg: string, size: number): Image;
/**
 * An Ionicon (SVG data, as `resolveIcon` returns it) drawn natively at `size` (pt / dp): a template UIImage
 * on iOS (colored by tintColor), a BitmapDrawable on Android (colored by its tint).
 */
export declare function ioniconImage(svg: string, size: number): any;
/** The icon written once as a PNG in the app's temp folder, for APIs that take a path (ActionItem.icon). */
export declare function ioniconFile(svg: string, size: number): string;
