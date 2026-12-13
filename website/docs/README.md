# IONative docs site

VitePress site published to GitHub Pages by `.github/workflows/docs.yml`.

```bash
cd website
npm install
npm run dev      # http://localhost:5173/ionative/
npm run build    # docs/.vitepress/dist
npm test         # checks the docs against the source
```

Component pages (`docs/components/*.md`) are generated; don't edit them. Edit:

- `content/pages.mjs`: grouping, native mapping, examples, screenshots and notes for each page.
- The JSDoc comments in `src/`: property, event and method descriptions come from there
  (`scripts/extract-api.mjs`). Undocumented properties fall back to `propDocs` in `content/pages.mjs`.
- `docs/guide/*.md`: the guides, hand-written.

Screenshots come from `apps/demo-angular/screenshots/` (`ios-<name>.png` / `android-<name>.png`) and are resized
to WebP at build time.
