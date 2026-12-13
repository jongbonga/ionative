import { readFileSync } from 'node:fs';
import { defineConfig } from 'vitepress';

const sidebarComponents = JSON.parse(readFileSync(new URL('../.generated/sidebar.json', import.meta.url), 'utf8'));
const repo = 'https://github.com/jongbonga/ionative';

// GitHub Pages serves a project site under /<repo>/. DOCS_BASE overrides it (e.g. "/" for a custom domain).
const base = process.env.DOCS_BASE ?? '/ionative/';

export default defineConfig({
  base,
  title: 'IONative',
  description: "Ionic's component API, rendered as real UIKit and Material views with NativeScript.",
  lang: 'en-US',
  cleanUrls: true,
  lastUpdated: true,
  srcExclude: ['**/.generated/**', 'README.md'],
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}logo.svg` }],
    ['meta', { name: 'theme-color', content: '#0054e9' }],
  ],
  themeConfig: {
    logo: '/logo.svg',
    nav: [
      { text: 'Guide', link: '/guide/introduction', activeMatch: '/guide/' },
      { text: 'Components', link: '/components/', activeMatch: '/components/' },
    ],
    sidebar: {
      '/guide/': [
        {
          text: 'Getting started',
          items: [
            { text: 'Introduction', link: '/guide/introduction' },
            { text: 'Installation', link: '/guide/installation' },
            { text: 'Frameworks', link: '/guide/frameworks' },
          ],
        },
        {
          text: 'Customizing',
          items: [
            { text: 'Theming & colors', link: '/guide/theming' },
            { text: 'Platform styles', link: '/guide/platform-styles' },
          ],
        },
        { text: 'Components', items: [{ text: 'All components', link: '/components/' }] },
      ],
      '/components/': [{ text: 'Overview', items: [{ text: 'All components', link: '/components/' }] }, ...sidebarComponents],
    },
    socialLinks: [{ icon: 'github', link: repo }],
    search: { provider: 'local' },
    editLink: {
      // Component pages are generated from website/content/pages.mjs and the source's JSDoc.
      // The function is serialized to the client: it can't use variables from this file.
      pattern: ({ filePath }) =>
        filePath.startsWith('components/')
          ? 'https://github.com/jongbonga/ionative/edit/main/website/content/pages.mjs'
          : `https://github.com/jongbonga/ionative/edit/main/website/docs/${filePath}`,
      text: 'Edit this page on GitHub',
    },
    outline: { level: [2, 3] },
    footer: {
      message: 'MIT licensed. Ionicons are © Ionic (MIT). IONative is not affiliated with Ionic.',
    },
  },
});
