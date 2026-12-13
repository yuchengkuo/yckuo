import {
  defineConfig,
  presetWind4,
  presetIcons,
  transformerDirectives,
  transformerVariantGroup
} from 'unocss'

import * as Radix from '@radix-ui/colors'

const radixThemes = Object.fromEntries(Object.entries(Radix).filter(([k]) => !k.match(/Dark/)))
const radixThemesDark = Object.fromEntries(Object.entries(Radix).filter(([k]) => k.match(/Dark/)))

export default defineConfig({
  // enforce 'pre': otherwise dev's first paint ships raw --uno declarations.
  transformers: [transformerDirectives({ enforce: 'pre' }), transformerVariantGroup()],
  extractors: [
    {
      name: 'MDC order',
      order: 10,
      async extract(ctx) {
        // Grid classes live in content: keep `mdoc` here and in astro.config.mjs.
        if (!/\.(?:md|mdc|mdoc|markdown)$/i.test(ctx.id ?? '')) return

        ctx.code.match(/\.[\w:/\-]+/g)?.forEach((c) => {
          ctx.extracted.add(c.slice(1))
        })
      }
    }
  ],
  presets: [
    presetWind4({
      dark: 'media',
      preflights: {
        reset: true,
        theme: 'on-demand'
      }
    }),
    presetIcons({
      collections: {
        custom: {
          logo: `<svg width="20" height="15" viewBox="0 0 20 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1.41578 12.1684C0.765321 13.4694 1.71131 15 3.16578 15V15C3.90687 15 4.58435 14.5813 4.91578 13.9184L10.9705 1.80902C11.3861 0.97789 10.7817 0 9.85246 0L6.66667 0H2.02254C1.09331 0 0.488945 0.97789 0.904508 1.80902L3.57162 7.14325C3.68391 7.36783 3.68391 7.63217 3.57163 7.85675L1.41578 12.1684Z" fill="currentColor"/><path d="M16.4284 7.85675C16.3161 7.63217 16.3161 7.36783 16.4284 7.14325L18.5842 2.83156C19.2347 1.53064 18.2887 0 16.8342 0V0C16.0931 0 15.4156 0.418708 15.0842 1.08156L9.02951 13.191C8.61394 14.0221 9.21831 15 10.1475 15H13.3333H17.9775C18.9067 15 19.5111 14.0221 19.0955 13.191L16.4284 7.85675Z" fill="currentColor"/></svg>`
        }
      },
      extraProperties: {
        display: 'inline-block',
        'vertical-align': 'middle'
      },
      warn: true
    })
  ],
  theme: {
    // Declare fonts only here, as strings: an array silently emits no --font-* variable.
    font: {
      sans: 'Brockmann, ui-sans-serif, sans-serif',
      serif: 'Newsreader, Iowan Old Style, ui-serif, Charter, Georgia, serif',
      mono: 'Geist Mono, ui-monospace, monospace'
    },
    colors: {
      accent: '#44F440',
      radix: {
        ...transformRadixColors(radixThemes),
        dark: {
          ...transformRadixColors(radixThemesDark)
        }
      }
    }
  },
  shortcuts: [
    /* Semantic colors */
    {
      'bg-screen': 'bg-rx-sage-1',
      'bg-surface': 'bg-rx-sage-3',
      'bg-selection': 'bg-rx-sage-4',
      'bg-button-primary': 'bg-rx-green-11',
      'bg-button-primary-hover': 'bg-rx-gray-12',
      'bg-button-secondary': 'bg-rx-sage-3',
      'bg-button-secondary-hover': 'bg-rx-gray-12',

      'text-primary': 'text-rx-sage-12',
      'text-secondary': 'text-rx-sage-10',
      'text-tertiary': 'text-rx-sage-8',
      'text-selection': 'text-rx-green-12',
      'text-on-color': 'text-rx-sage-1',

      'border-neutral': 'border-rx-sage-5',
      // Same colour in both themes, on purpose.
      'border-button-primary': 'border-radix-sage-12',
      'border-button-secondary': 'border-rx-sage-6',
      'underline-neutral': 'underline-rx-sage-8',
      'underline-neutral-hover': 'underline-rx-sage-10'
    },
    /* Text Style Overwrite */
    { 'text-xs': 'font-size-3 leading-5' },
    /* Utility */
    {
      'border-dash': 'border-b border-dashed border-neutral',
      button: 'bg-transparent'
    },
    { 'font-mono': 'font-mono slashed-zero' },
    [/^size-(.*)$/, ([, s]) => `w-${s} h-${s}`],
    [/^bg-rx-(.*)$/, ([, r]) => `bg-radix-${r} dark:bg-radix-dark-${r}`],
    [/^text-rx-(.*)$/, ([, r]) => `text-radix-${r} dark:text-radix-dark-${r}`],
    [/^border-rx-(.*)$/, ([, r]) => `border-radix-${r} dark:border-radix-dark-${r}`],
    [/^underline-rx-(.*)$/, ([, r]) => `underline-radix-${r} dark:underline-radix-dark-${r}`],
    /* Grid specific shortcut */
    { 'grid-subgrid': 'grid grid-cols-subgrid' },
    [/^span-(.*)$/, ([, r]) => `col-span-${r}`],
    [/^start-(.*)$/, ([, r]) => `col-start-${r}`],
    [/^end-(.*)$/, ([, r]) => `col-end-${r}`],
    // Layout tokens name an intent, not a column. All are full width below md.
    {
      'layout-full': 'span-full',
      'layout-content': 'span-full md:start-4 md:span-6',
      'layout-measure': 'span-full md:start-4 md:span-5',
      'layout-aside': 'span-full md:start-1 md:span-6'
    }
  ],
  // Dev extracts lazily, so list the fonts or --font-serif can go missing.
  safelist: ['font-sans', 'font-serif', 'font-mono'],
  layers: {
    default: 1,
    shortcuts: 2
  }
})

function transformRadixColors(radixThemes = {}) {
  return Object.fromEntries(
    Object.entries(radixThemes).map(([k, v]) => {
      const match = k.match(/^(.*)Dark$/)
      if (match) return [match[1], removeRadixColorPrefix(v as object)]
      return [k, removeRadixColorPrefix(v as object)]
    })
  )
}

function removeRadixColorPrefix(radix = {}) {
  return Object.fromEntries(Object.entries(radix).map(([k, v]) => [k.match(/\d+/)?.[0] || k, v]))
}
