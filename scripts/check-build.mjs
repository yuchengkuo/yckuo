#!/usr/bin/env node
/**
 * Fails the build on mistakes Astro would ship without a warning. Run after `astro build`.
 * Each check states the outcome it protects, why it matters, and on failure what to fix.
 */
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import Markdoc from '@markdoc/markdoc'
import { createGetHeadings } from '@astrojs/markdoc/runtime'
import { ROOT, walk, collectionGlobs, collectionFiles, filesFor } from './content.mjs'
import { mediaSites, stripSites } from './content.mjs'
import { scanLines } from '../src/lib/media/markdown.ts'
import { PLACEMENT_PREFIXES } from '../src/lib/media/gridSpan.ts'
import { LOADED_LANGUAGES } from '../src/lib/highlighter.ts'

const DIST = path.join(ROOT, 'dist')
const read = (file) => fs.readFileSync(file, 'utf8')
const source = (file) => read(path.join(ROOT, file))
const load = (file) => import(pathToFileURL(path.join(ROOT, file)).href)

const built = walk(DIST)
const pages = built
  .filter((f) => f.endsWith('.html'))
  .map((f) => ({ name: path.relative(DIST, f), html: read(f) }))
const css = built
  .filter((f) => f.endsWith('.css'))
  .map(read)
  .join('\n')
const content = collectionFiles().map((f) => ({ file: path.relative(ROOT, f), text: read(f) }))

/** Throws listing up to five offenders, then the fix. */
function none(offenders, problem, fix) {
  assert(!offenders.length, `${offenders.length} ${problem}: ${offenders.slice(0, 5)}\n${fix}`)
}

const checks = []
const check = (outcome, why, run) => checks.push({ outcome, why, run })

check(
  'Every content collection finds its files',
  'A mistyped folder builds an empty site without an error.',
  () => {
    assert(pages.length, 'dist/ has no HTML. Run `astro build` first.')
    none(
      collectionGlobs()
        .filter((g) => !filesFor(g).length)
        .map((g) => `${g.base}/${g.pattern}`),
      'collection(s) match nothing',
      'Check `base` in src/content.config.ts and that the content submodule is checked out.'
    )
    return `${content.length} content files`
  }
)

check(
  'Grid classes written in content reach the CSS',
  'Without them every annotated image collapses to one column.',
  () => {
    const token = new RegExp(`\\.((?:${PLACEMENT_PREFIXES.join('|')})-[a-zA-Z0-9]+)`, 'g')
    const used = new Set(content.flatMap(({ text }) => [...text.matchAll(token)].map((m) => m[1])))
    assert(used.size, 'no grid classes found in content')
    none(
      [...used].filter((c) => !new RegExp(`\\.${c}(?![\\w-])`).test(css)),
      'class(es) missing from the CSS',
      "`mdoc` must be in astro.config.mjs's pipeline.include and uno.config.ts's extractor."
    )
    return `${used.size} classes`
  }
)

check(
  'Headings are still collected',
  'One async Markdoc transform empties getHeadings() for every page.',
  async () => {
    const config = (await load('markdoc.config.mjs')).default
    // Parse frontmatter with the same helper @astrojs/markdoc uses.
    const fromMarkdoc = createRequire(
      createRequire(import.meta.url).resolve('@astrojs/markdoc/package.json')
    )
    const { parseFrontmatter } = await import(
      pathToFileURL(fromMarkdoc.resolve('@astrojs/internal-helpers/frontmatter')).href
    )
    const headingsIn = (text) => {
      let count = 0
      scanLines(text, (line) => /^#{1,6}\s+\S/.test(line) && count++)
      return count
    }
    const tokenizer = new Markdoc.Tokenizer({ allowComments: true })
    const lost = []
    let total = 0
    for (const { file, text } of content) {
      const parsed = parseFrontmatter(text, { frontmatter: 'empty-with-lines' })
      const ast = Markdoc.parse(tokenizer.tokenize(parsed.content))
      const headings = createGetHeadings(JSON.stringify(ast), config, {})()
      const written = headingsIn(parsed.content)
      total += headings.length
      if (headings.length !== written) lost.push(`${file}: ${headings.length} of ${written}`)
      if (headings.some((h) => h.text.includes('#'))) lost.push(`${file}: '#' in heading text`)
    }
    none(
      lost,
      'page(s) with wrong headings',
      'Keep every transform in markdoc.config.mjs synchronous, and the anchor without a text child.'
    )
    assert(total, 'no headings found in any content file')
    return `${total} headings`
  }
)

check(
  'Every code block gets highlighted',
  'A language Shiki was not loaded with renders as plain text.',
  () => {
    const languages = new Set()
    for (const { file, text } of content) {
      const closed = scanLines(text, undefined, (language) => languages.add(language))
      assert(closed, `unterminated code fence in ${file}`)
    }
    none(
      [...languages].filter((l) => l !== 'text' && !LOADED_LANGUAGES.includes(l)),
      'language(s) not loaded',
      'Import them in src/lib/highlighter.ts.'
    )
    return [...languages].join(', ')
  }
)

check(
  'Each page loads one UnoCSS stylesheet',
  'None means no utilities; two puts the reset on top of the prose styles.',
  () => {
    // presetWind4's reset identifies the UnoCSS sheet.
    const reset = /\*,:after,:before,::backdrop[^{]*\{box-sizing:border-box/
    const isUno = (href) => reset.test(read(path.join(DIST, href)))
    const links = (html) => html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/g)
    none(
      pages
        .filter((p) => [...links(p.html)].filter((m) => isUno(m[1])).length !== 1)
        .map((p) => p.name),
      'page(s) without exactly one',
      "Don't `import 'uno.css'`; the UnoCSS integration already injects it."
    )
    return `${pages.length} pages`
  }
)

check(
  'Headings show an anchor and code keeps its italics',
  'Both come from single rules in prose.css that look removable.',
  () => {
    const prose = source('src/styles/prose.css')
    assert(prose.includes('a[data-anchor]::after'), 'prose.css lost the a[data-anchor]::after rule')
    assert(
      /var\(\s*--shiki-light-font-style\s*[,)]/.test(prose),
      'prose.css no longer reads var(--shiki-light-font-style), so light-mode italics are lost'
    )
    return 'both rules present'
  }
)

check(
  'No island wrapper sits inside <main>',
  'Astro wrappers are invisible boxes that still break `>` selectors, so the grid falls apart.',
  () => {
    const inMain = (html) => html.slice(html.indexOf('<main'), html.indexOf('</main>'))
    none(
      pages
        .filter((p) => /<astro-(island|slot|static-slot)\b/.test(inMain(p.html)))
        .map((p) => p.name),
      'page(s) affected',
      'Remove the `client:` directive from the component inside <main>.'
    )
    return `${pages.length} pages`
  }
)

check(
  'Each font is declared once and has a font file',
  'A second declaration wins in dev only and shows the fallback font.',
  async () => {
    const { theme } = (await load('uno.config.ts')).default
    const plain = (s) =>
      s
        .replace(/["']/g, '')
        .replace(/\s*,\s*/g, ',')
        .trim()
    for (const [slot, stack] of Object.entries(theme.font)) {
      const declared = [...css.matchAll(new RegExp(`--font-${slot}\\s*:\\s*([^;}]+)`, 'g'))]
      assert.equal(
        declared.length,
        1,
        `--font-${slot} is declared ${declared.length} times. Declare it only in uno.config.ts.`
      )
      assert.equal(plain(declared[0][1]), plain(stack), `--font-${slot} differs from uno.config.ts`)
      const family = plain(stack).split(',')[0]
      assert(
        new RegExp(`font-family:\\s*["']?${family}["']?`, 'i').test(css),
        `no @font-face for '${family}'. Add one in src/styles/theme.css.`
      )
    }
    return Object.keys(theme.font).join(', ')
  }
)

check(
  'Every image and video reserves its space before loading',
  'Otherwise the page jumps while the reader is reading.',
  () => {
    // Inline styles only: a ratio in a stylesheet is not a reserved media box.
    const boxes = pages.flatMap((p) =>
      [...p.html.matchAll(/style="([^"]*)"/g)].flatMap(([, style]) =>
        [...style.matchAll(/aspect-ratio:([^;]*)/g)].map((m) => ({
          page: p.name,
          value: m[1].trim()
        }))
      )
    )
    none(
      boxes
        .filter((b) => !/^[1-9]\d*\s*\/\s*[1-9]\d*$/.test(b.value))
        .map((b) => `${b.page} "${b.value}"`),
      'box(es) with an invalid ratio',
      'Run `pnpm ratios` and commit content/aspect-ratios.json.'
    )
    // Drafts are not built, and nothing renders `cover` yet.
    const expected = [
      ...mediaSites().filter((s) => !s.draft && s.from !== 'cover'),
      ...stripSites()
    ]
    assert.equal(
      boxes.length,
      expected.length,
      'the built box count differs from the media in content: a component stopped (or doubled) rendering a box'
    )
    return `${boxes.length} boxes`
  }
)

check(
  '{% grid %} images get the width the code gave them',
  'A span with no matching style, or wider than the grid, is silently clamped.',
  () => {
    // Returns the grid's HTML, counting nested divs to find its end.
    const grids = (html) =>
      html
        .split('<div class="media-grid"')
        .slice(1)
        .map((rest) => {
          let depth = 1
          for (const m of rest.matchAll(/<div\b|<\/div>/g))
            if (!(depth += m[0] === '</div>' ? -1 : 1)) return rest.slice(0, m.index)
          return rest
        })
    const blocks = pages.flatMap((p) => grids(p.html))
    const spans = new Set(
      blocks.flatMap((b) => [...b.matchAll(/data-span="(\d+)"/g)].map((m) => m[1]))
    )
    const styles = css + pages.map((p) => p.html).join('')
    none(
      [...spans].filter((v) => !new RegExp(`\\[data-span=["']?${v}["']?\\]`).test(styles)),
      'data-span value(s) with no style',
      'Match src/components/Grid.astro to src/lib/media/gridSpan.ts.'
    )
    none(
      blocks.flatMap((b) =>
        [...b.matchAll(/<figure\b[^>]*\bclass="([^"]*)"/g)].flatMap((m) =>
          m[1].split(/\s+/).filter((c) => Number(/^span-(\d+)$/.exec(c)?.[1]) > 10)
        )
      ),
      'class(es) wider than the 10-column grid',
      'Lower the .span-N in that content file.'
    )
    return `${blocks.length} grids`
  }
)

let failed = 0
console.log('\nChecking the build\n')
for (const { outcome, why, run } of checks) {
  try {
    console.log(`  ✓ ${outcome} (${await run()})`)
  } catch (err) {
    failed++
    console.log(
      `  ✗ ${outcome}\n    Why it matters: ${why}\n    ${err.message.replaceAll('\n', '\n    ')}`
    )
  }
}
console.log(`\n  ${checks.length - failed}/${checks.length} checks pass\n`)
process.exit(failed ? 1 : 0)
