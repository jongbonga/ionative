import { knownFolders, path as fsPath } from '@nativescript/core';
import { getIconData, type IconShape } from './ionicons';
export * from './ionicons';

const cache = new Map<string, UIImage>();

function bezier(shape: IconShape, scale: number) {
  const p = UIBezierPath.bezierPath();
  for (const c of shape.commands) {
    if (c[0] === 'M') p.moveToPoint(CGPointMake(c[1] * scale, c[2] * scale));
    else if (c[0] === 'L') p.addLineToPoint(CGPointMake(c[1] * scale, c[2] * scale));
    else if (c[0] === 'C') p.addCurveToPointControlPoint1ControlPoint2(CGPointMake(c[5] * scale, c[6] * scale), CGPointMake(c[1] * scale, c[2] * scale), CGPointMake(c[3] * scale, c[4] * scale));
    else p.closePath();
  }
  p.usesEvenOddFillRule = shape.evenOdd;
  return p;
}

/** iOS: drawn with UIBezierPath into a template image, so tintColor colors it like an SF Symbol. */
export function ioniconImage(name: string, size: number): UIImage | undefined {
  const key = `${name}@${size}`;
  if (cache.has(key)) return cache.get(key);
  const data = getIconData(name);
  if (!data) return undefined;
  const scale = size / data.size;
  UIGraphicsBeginImageContextWithOptions(CGSizeMake(size, size), false, 0);
  UIColor.blackColor.set();
  for (const shape of data.shapes) {
    const p = bezier(shape, scale);
    if (shape.stroke) {
      p.lineWidth = shape.stroke * scale;
      p.lineCapStyle = shape.cap === 'round' ? CGLineCap.kCGLineCapRound : shape.cap === 'square' ? CGLineCap.kCGLineCapSquare : CGLineCap.kCGLineCapButt;
      p.lineJoinStyle = shape.join === 'round' ? CGLineJoin.kCGLineJoinRound : shape.join === 'bevel' ? CGLineJoin.kCGLineJoinBevel : CGLineJoin.kCGLineJoinMiter;
      p.stroke();
    } else p.fill();
  }
  const image = UIGraphicsGetImageFromCurrentImageContext().imageWithRenderingMode(UIImageRenderingMode.AlwaysTemplate);
  UIGraphicsEndImageContext();
  cache.set(key, image);
  return image;
}

export function ioniconFile(name: string, size: number): string | undefined {
  const scale = UIScreen.mainScreen.scale;
  const file = fsPath.join(knownFolders.temp().path, `ionicon-${name}-${size}@${scale}x.png`);
  if (!NSFileManager.defaultManager.fileExistsAtPath(file)) {
    const image = ioniconImage(name, size);
    if (!image) return undefined;
    UIImagePNGRepresentation(image).writeToFileAtomically(file, true);
  }
  return file;
}
