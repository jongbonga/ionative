import { Image, ImageSource, Utils, knownFolders, path as fsPath } from '@nativescript/core';
import { LruCache } from '../common/lru';
import { getIconData, iconKey, type IconShape } from './ionicons';
export * from './ionicons';

// Bounded: see LruCache.
const cache = new LruCache<string, android.graphics.Bitmap>(256);

function nativePath(shape: IconShape) {
  const p = new android.graphics.Path();
  for (const c of shape.commands) {
    if (c[0] === 'M') p.moveTo(c[1], c[2]);
    else if (c[0] === 'L') p.lineTo(c[1], c[2]);
    else if (c[0] === 'C') p.cubicTo(c[1], c[2], c[3], c[4], c[5], c[6]);
    else p.close();
  }
  p.setFillType(shape.evenOdd ? android.graphics.Path.FillType.EVEN_ODD : android.graphics.Path.FillType.WINDING);
  return p;
}

/** The icon drawn in black on transparent at `size` dp; the alpha is what tint colors. */
function bitmap(svg: string, size: number) {
  const key = `${iconKey(svg)}@${size}`;
  let bmp = cache.get(key);
  if (bmp) return bmp;
  const { viewBox, shapes } = getIconData(svg);
  const [vx, vy, vw, vh] = viewBox;
  const px = Math.max(1, Math.round(Utils.layout.toDevicePixels(size)));
  bmp = android.graphics.Bitmap.createBitmap(px, px, android.graphics.Bitmap.Config.ARGB_8888);
  const canvas = new android.graphics.Canvas(bmp);
  const scale = Math.min(px / vw, px / vh);
  canvas.translate((px - vw * scale) / 2 - vx * scale, (px - vh * scale) / 2 - vy * scale);
  canvas.scale(scale, scale);
  const Paint = android.graphics.Paint;
  for (const shape of shapes) {
    const path = nativePath(shape);
    const paint = new Paint(Paint.ANTI_ALIAS_FLAG);
    paint.setColor(android.graphics.Color.BLACK);
    if (shape.fill) {
      paint.setStyle(Paint.Style.FILL);
      canvas.drawPath(path, paint);
    }
    if (shape.stroke) {
      paint.setStyle(Paint.Style.STROKE);
      paint.setStrokeWidth(shape.stroke);
      paint.setStrokeCap(shape.cap === 'round' ? Paint.Cap.ROUND : shape.cap === 'square' ? Paint.Cap.SQUARE : Paint.Cap.BUTT);
      paint.setStrokeJoin(shape.join === 'round' ? Paint.Join.ROUND : shape.join === 'bevel' ? Paint.Join.BEVEL : Paint.Join.MITER);
      paint.setStrokeMiter(shape.miterLimit);
      canvas.drawPath(path, paint);
    }
  }
  cache.set(key, bmp);
  return bmp;
}

/**
 * Android: an Ionicon (SVG data from `resolveIcon`) drawn with android.graphics.Path into a `size`-dp bitmap.
 * The drawable is new each call, so each can take its own tint (setTint / setImageTintList).
 */
export function ioniconImage(svg: string, size: number): android.graphics.drawable.BitmapDrawable {
  const drawable = new android.graphics.drawable.BitmapDrawable(Utils.android.getApplicationContext().getResources(), bitmap(svg, size));
  drawable.setBounds(0, 0, drawable.getIntrinsicWidth(), drawable.getIntrinsicHeight());
  return drawable;
}

/** A NativeScript Image showing the icon at `size`, for components' own glyphs; color it with `tintColor`. */
export function iconView(svg: string, size: number): Image {
  const image = new Image();
  image.imageSource = new ImageSource(bitmap(svg, size));
  image.width = image.height = size;
  image.stretch = 'aspectFit';
  return image;
}

/** The icon written once as a PNG in the temp folder, for APIs that take a path (ActionItem.icon). */
export function ioniconFile(svg: string, size: number): string {
  const file = fsPath.join(knownFolders.temp().path, `ionicon-${iconKey(svg)}-${size}.png`);
  if (!new java.io.File(file).exists()) {
    const out = new java.io.FileOutputStream(file);
    bitmap(svg, size).compress(android.graphics.Bitmap.CompressFormat.PNG, 100, out);
    out.close();
  }
  return file;
}
