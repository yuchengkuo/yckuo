import { defineConfig } from 'astro/config'
import markdoc from '@astrojs/markdoc'
import svelte from '@astrojs/svelte'
import unocss from 'unocss/astro'
import { aspectRatios } from './scripts/aspect-ratios.mjs'

// Dev only, and must precede unocss: otherwise Vite appends a second __uno.css whose reset beats our element styles.
const unoSingleDevStylesheet = {
  name: 'uno-single-dev-stylesheet',
  enforce: 'pre',
  apply: 'serve',
  resolveId(id) {
    return /^\/__uno(?:_[^/\\]*?)?\.css$/.test(id) ? id : undefined
  }
}

export default defineConfig({
  vite: { plugins: [unoSingleDevStylesheet] },
  integrations: [
    // `mdoc` must be listed here and in uno.config.ts, or the grid classes written in content vanish.
    unocss({
      injectReset: false,
      content: {
        filesystem: ['content/**/*.mdoc'],
        pipeline: {
          include: [/\.(vue|svelte|[jt]sx|mdx?|mdoc|astro|elm|php|phtml|html)($|\?)/]
        }
      }
    }),
    markdoc(),
    svelte(),
    aspectRatios()
  ],
  devToolbar: { enabled: false }
})
