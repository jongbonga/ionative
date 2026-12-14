import * as icons from 'ionicons/icons';
import { addIcons } from './ionicons';

/**
 * Registers every Ionicon (about 1,350, several hundred KB of SVG). Handy for prototypes; ship only the icons
 * you use with `addIcons({ ... })` instead. Imported from its own path so that apps that don't call it
 * don't bundle every icon:
 *
 *   import { addAllIcons } from 'ionative/icons/all';
 */
export function addAllIcons() {
  addIcons(icons as unknown as Record<string, string>);
}
