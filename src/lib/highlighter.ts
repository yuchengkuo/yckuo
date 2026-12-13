/*
 * Synchronous, because an async Markdoc transform silently empties getHeadings().
 * So the regex engine, languages and themes are all loaded statically.
 */
import { createHighlighterCoreSync } from 'shiki/core'
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript'
import { transformerNotationHighlight } from '@shikijs/transformers'

import ts from 'shiki/langs/typescript.mjs'
import tsx from 'shiki/langs/tsx.mjs'
import js from 'shiki/langs/javascript.mjs'
import jsx from 'shiki/langs/jsx.mjs'
import css from 'shiki/langs/css.mjs'
import html from 'shiki/langs/html.mjs'
import svelte from 'shiki/langs/svelte.mjs'
import json from 'shiki/langs/json.mjs'
import liquid from 'shiki/langs/liquid.mjs'

import { light, dark } from './tomorrow.ts'

export const highlighter = createHighlighterCoreSync({
  themes: [light, dark],
  langs: [ts, tsx, js, jsx, css, html, svelte, json, liquid],
  engine: createJavaScriptRegexEngine()
})

export const LOADED_LANGUAGES = highlighter.getLoadedLanguages()

const LOADED = new Set(LOADED_LANGUAGES)

export function highlight(code: string, lang: string) {
  if (lang !== 'text' && !LOADED.has(lang))
    throw new Error(`shiki: import the '${lang}' language in src/lib/highlighter.ts`)
  return highlighter.codeToHtml(code, {
    lang,
    themes: { light: light.name, dark: dark.name },
    transformers: [
      transformerNotationHighlight(),
      // Lets a wide block scroll sideways under Lenis.
      {
        pre(node) {
          node.properties['data-lenis-prevent-horizontal'] = ''
        }
      }
    ]
  })
}
