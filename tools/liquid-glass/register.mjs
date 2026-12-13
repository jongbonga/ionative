// Lets Node resolve the library's extensionless relative imports ('./liquid-glass-rules') to .ts files.
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`
export async function resolve(spec, ctx, next) {
  try { return await next(spec, ctx); }
  catch (e) { if (e.code === 'ERR_MODULE_NOT_FOUND' && spec.startsWith('.') && !spec.endsWith('.ts')) return next(spec + '.ts', ctx); throw e; }
}`));
