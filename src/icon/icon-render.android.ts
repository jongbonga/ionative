import { Utils, knownFolders, path as fsPath } from '@nativescript/core';
import { getIconData, type IconShape } from './ionicons';
export * from './ionicons';

const cache = new Map<string, android.graphics.Bitmap>();

function nativePath(shape: IconShape) {
  const p = new android.graphics.Path();
  for (const c of shape.commands) {
    if (c[0] === 'M') p.moveTo(c[1], c[2]);
    else if (c[0] === 'L') p.lineTo(c[1], c[2]);
    else if (c[0] === 'C') p.cubicTo(c[1], c[2], c[3], c[4], c[5], c[6]);
    else p.close();
  }
  if (shape.evenOdd) p.setFillType(android.graphics.Path.FillType.EVEN_ODD);
  return p;
}

function bitmap(name: string, size: number) {
  const key = `${name}@${size}`;
  if (cache.has(key)) return cache.get(key);
  const data = getIconData(name);
  if (!data) return undefined;
  const px = Math.max(1, Math.round(Utils.layout.toDevicePixels(size)));
  const bmp = android.graphics.Bitmap.createBitmap(px, px, android.graphics.Bitmap.Config.ARGB_8888);
  const canvas = new android.graphics.Canvas(bmp);
  canvas.scale(px / data.size, px / data.size);
  const Paint = android.graphics.Paint;
  for (const shape of data.shapes) {
    const paint = new Paint(Paint.ANTI_ALIAS_FLAG);
    paint.setColor(android.graphics.Color.BLACK);
    if (shape.stroke) {
      paint.setStyle(Paint.Style.STROKE);
      paint.setStrokeWidth(shape.stroke);
      paint.setStrokeCap(shape.cap === 'round' ? Paint.Cap.ROUND : shape.cap === 'square' ? Paint.Cap.SQUARE : Paint.Cap.BUTT);
      paint.setStrokeJoin(shape.join === 'round' ? Paint.Join.ROUND : shape.join === 'bevel' ? Paint.Join.BEVEL : Paint.Join.MITER);
    }
    canvas.drawPath(nativePath(shape), paint);
  }
  cache.set(key, bmp);
  return bmp;
}

/** Android: drawn with android.graphics.Path into a bitmap; the drawable takes tint like a vector icon. */
export function ioniconImage(name: string, size: number): android.graphics.drawable.BitmapDrawable | undefined {
  const bmp = bitmap(name, size);
  return bmp && new android.graphics.drawable.BitmapDrawable(Utils.android.getApplicationContext().getResources(), bmp);
}

export function ioniconFile(name: string, size: number): string | undefined {
  const file = fsPath.join(knownFolders.temp().path, `ionicon-${name}-${size}.png`);
  if (!new java.io.File(file).exists()) {
    const bmp = bitmap(name, size);
    if (!bmp) return undefined;
    const out = new java.io.FileOutputStream(file);
    bmp.compress(android.graphics.Bitmap.CompressFormat.PNG, 100, out);
    out.close();
  }
  return file;
}
