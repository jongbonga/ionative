export * from './ionicons';
/**
 * An Ionicon (SVG data, as `resolveIcon` returns it) drawn natively at `size` (pt / dp): a template UIImage
 * on iOS (colored by tintColor), a BitmapDrawable on Android (colored by its tint).
 */
export declare function ioniconImage(svg: string, size: number): any;
/** The icon written once as a PNG in the app's temp folder, for APIs that take a path (ActionItem.icon). */
export declare function ioniconFile(svg: string, size: number): string;
