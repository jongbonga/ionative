// Checks the icon registry: names, kebab-case, ios / md variants, SVG data. Run with `npm run test:icons`.
import { addIcons, resolveIcon, getIconName, hasIcon, toKebab } from '../../.icon-test/ionicons.js';
import { heart, heartOutline, heartSharp, logoIonic } from '../../.icon-test/icons.mjs';
const eq = (a, b, m) => { if (a !== b) { console.error('FAIL', m, a, b); process.exitCode = 1; } else console.log('ok', m); };
addIcons({ heart, heartOutline, heartSharp, logoIonic });
eq(hasIcon('heart-outline'), true, 'kebab registered');
eq(hasIcon('heartOutline'), true, 'camel registered');
eq(toKebab('logoIonic2'), 'logo-ionic-2', 'kebab digits');
eq(resolveIcon('heart', 'ios'), heart, 'by name');
eq(resolveIcon({ name: 'heart', ios: 'heart-outline', md: 'heart-sharp' }, 'ios'), heartOutline, 'ios variant');
eq(resolveIcon({ name: 'heart', ios: 'heart-outline', md: 'heart-sharp' }, 'md'), heartSharp, 'md variant');
eq(resolveIcon({ name: 'heart', ios: 'heart-outline' }, 'md'), heart, 'md falls back to name');
eq(resolveIcon({ icon: heartSharp }, 'ios'), heartSharp, 'svg data as icon');
eq(resolveIcon({ icon: { ios: heartOutline, md: heartSharp } }, 'md'), heartSharp, 'icon object per mode');
eq(resolveIcon('HEART', 'md'), heart, 'case-insensitive');
eq(resolveIcon('nope', 'md'), undefined, 'missing -> undefined');
eq(getIconName({ name: 'bad name!' }, 'md'), null, 'invalid chars');
