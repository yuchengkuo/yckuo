// Reads the content submodule the way the site does, using the globs in content.config.ts.
import fs from 'node:fs'
import path from 'node:path'
import { bodyMedia, strip } from '../src/lib/media/strip.ts'

export const ROOT = path.resolve(import.meta.dirname, '..')

export function walk(dir) {
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]))
}

export function collectionGlobs() {
  const config = fs.readFileSync(path.join(ROOT, 'src/content.config.ts'), 'utf8')
  const globs = [
    ...config.matchAll(/glob\(\{\s*pattern:\s*'([^']+)'\s*,\s*base:\s*'([^']+)'\s*\}\)/g)
  ].map(([, pattern, base]) => ({ pattern, base: path.resolve(ROOT, base) }))
  if (!globs.length) throw new Error('no glob({ pattern, base }) found in src/content.config.ts')
  return globs
}

export function filesFor({ pattern, base }) {
  return walk(base).filter((file) => path.matchesGlob(path.relative(base, file), pattern))
}

export const collectionFiles = () => [
  ...new Set(
    collectionGlobs()
      .filter((g) => g.pattern.endsWith('.mdoc'))
      .flatMap(filesFor)
  )
]

export const contentRoot = () => collectionGlobs()[0].base

function readEntry(file) {
  const raw = fs.readFileSync(file, 'utf8')
  const [block = '', frontmatter = ''] = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw) ?? []
  const field = (name) =>
    new RegExp(`^${name}:[ \\t]*(\\S+)[ \\t]*$`, 'm')
      .exec(frontmatter)?.[1]
      .replace(/^['"]|['"]$/g, '')
      .replace(/^\//, '')
  return { raw, body: raw.slice(block.length), field, draft: field('draft') === 'true' }
}

/** Every asset the content references. The ratio manifest needs exactly these. */
export function mediaSites() {
  return collectionFiles().flatMap((file) => {
    const { raw, field, draft } = readEntry(file)
    const frontmatter = ['thumbnail', 'cover']
      .filter(field)
      .map((from) => ({ id: field(from), isVideo: false, line: 0, from }))
    const body = bodyMedia(raw).map((media) => ({ ...media, from: 'body' }))
    return [...body, ...frontmatter].map((site) => ({ ...site, file, draft }))
  })
}

/** The homepage strips: a second box for media the work pages already show. */
export function stripSites() {
  const works = collectionGlobs().find((g) => g.pattern.startsWith('work/'))
  return filesFor(works).flatMap((file) => {
    const { body, field, draft } = readEntry(file)
    return draft
      ? []
      : strip(body, field('thumbnail')).map((media) => ({ ...media, from: 'strip' }))
  })
}
