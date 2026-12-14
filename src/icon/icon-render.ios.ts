import { Image, ImageSource, knownFolders, path as fsPath } from '@nativescript/core';
import { LruCache } from '../common/lru';
import { getIconData, iconKey, type IconShape } from './ionicons';
export * from './ionicons';

// Bounded: see LruCache.
const cache = new LruCache<string, UIImage>(256);

function bezier(shape: IconShape) {
  const p = UIBezierPath.bezierPath();
  for (const c of shape.commands) {
    if (c[0] === 'M') p.moveToPoint(CGPointMake(c[1], c[2]));
    else if (c[0] === 'L') p.addLineToPoint(CGPointMake(c[1], c[2]));
    else if (c[0] === 'C') p.addCurveToPointControlPoint1ControlPoint2(CGPointMake(c[5], c[6]), CGPointMake(c[1], c[2]), CGPointMake(c[3], c[4]));
    else p.closePath();
  }
  p.usesEvenOddFillRule = shape.evenOdd;
  return p;
}

/**
 * iOS: an Ionicon (SVG data from `resolveIcon`) drawn with UIBezierPath into a `size`-point template image,
 * so `tintColor` colors it like an SF Symbol.
 */
export function ioniconImage(svg: string, size: number): UIImage {
  const key = `${iconKey(svg)}@${size}`;
  let image = cache.get(key);
  if (image) return image;
  const { viewBox, shapes } = getIconData(svg);
  const [vx, vy, vw, vh] = viewBox;
  const scale = Math.min(size / vw, size / vh);
  // UIGraphicsImageRenderer (the screen's scale, transparent) replaces the deprecated UIGraphicsBeginImageContext.
  const drawn = UIGraphicsImageRenderer.alloc().initWithSize(CGSizeMake(size, size)).imageWithActions((rendererContext) => {
  const context = rendererContext.CGContext;
  // Fit the viewBox, centered, as an <svg> does by default (xMidYMid meet).
  CGContextTranslateCTM(context, (size - vw * scale) / 2 - vx * scale, (size - vh * scale) / 2 - vy * scale);
  CGContextScaleCTM(context, scale, scale);
  UIColor.blackColor.set();
  for (const shape of shapes) {
    const p = bezier(shape);
    if (shape.fill) p.fill();
    if (shape.stroke) {
      p.lineWidth = shape.stroke;
      p.lineCapStyle = shape.cap === 'round' ? CGLineCap.kCGLineCapRound : shape.cap === 'square' ? CGLineCap.kCGLineCapSquare : CGLineCap.kCGLineCapButt;
      p.lineJoinStyle = shape.join === 'round' ? CGLineJoin.kCGLineJoinRound : shape.join === 'bevel' ? CGLineJoin.kCGLineJoinBevel : CGLineJoin.kCGLineJoinMiter;
      p.miterLimit = shape.miterLimit;
      p.stroke();
    }
  }
  });
  image = drawn.imageWithRenderingMode(UIImageRenderingMode.AlwaysTemplate);
  cache.set(key, image);
  return image;
}

/** A NativeScript Image showing the icon at `size`, for components' own glyphs; color it with `tintColor`. */
export function iconView(svg: string, size: number): Image {
  const image = new Image();
  image.imageSource = new ImageSource(ioniconImage(svg, size));
  image.width = image.height = size;
  image.stretch = 'aspectFit';
  return image;
}

/** The icon written once as a PNG in the temp folder, for APIs that take a path (ActionItem.icon). Tint it as a template. */
export function ioniconFile(svg: string, size: number): string {
  const scale = UIScreen.mainScreen.scale;
  const file = fsPath.join(knownFolders.temp().path, `ionicon-${iconKey(svg)}-${size}@${scale}x.png`);
  if (!NSFileManager.defaultManager.fileExistsAtPath(file)) UIImagePNGRepresentation(ioniconImage(svg, size))!.writeToFileAtomically(file, true);
  return file;
}
