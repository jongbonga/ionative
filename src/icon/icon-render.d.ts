export * from './ionicons';
/** A registered Ionicon as a template UIImage (iOS) or a tintable BitmapDrawable (Android), `size` in DIPs. */
export declare function ioniconImage(name: string, size: number): any;
/** The icon written once as a PNG in the app's temp folder, for APIs that take a path (ActionItem.icon). */
export declare function ioniconFile(name: string, size: number): string | undefined;
