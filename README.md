# yuchengkuo.com

[Astro](https://astro.build) · [Markdoc](https://markdoc.dev) · [UnoCSS](https://unocss.dev/) · [Vercel](https://vercel.com)

Content lives in a private `content/` submodule, so this repo does not build without access to it.

```
src/pages        routes
src/components   UI
src/lib          logic, with media handling in lib/media
src/styles       global CSS
scripts          build check, aspect ratios, deploy helpers
test             pnpm test
docs/adr         decisions
```
