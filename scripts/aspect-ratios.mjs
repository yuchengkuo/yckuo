#!/usr/bin/env node
/**
 * Keeps content/aspect-ratios.json: the real size of every Cloudinary asset the content uses,
 * so each media box is reserved before the file loads (docs/adr/0001-committed-ratio-manifest.md).
 *
 *     pnpm ratios          add missing ids, drop unused ones
 *     pnpm ratios --dry    report only
 *
 * `pnpm dev` adds missing ids on start and on save. It never drops any, so a half-finished
 * edit cannot lose an entry.
 */
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { contentRoot, mediaSites } from './content.mjs'

export function getInfoUrl(id, isVideo) {
  const base = 'https://res.cloudinary.com/yucheng'
  // A video answers `{}` to a plain fl_getinfo, so ask about its first frame.
  return isVideo
    ? `${base}/video/upload/fl_getinfo,so_0/${id}.png`
    : `${base}/image/upload/fl_getinfo/${id}`
}

/** '3840/3112' from a fl_getinfo body. Throws rather than recording a wrong size. */
export function ratioFromGetInfo(body, id = 'fl_getinfo') {
  let input
  try {
    input = JSON.parse(body).input
  } catch {
    throw new Error(`${id}: response is not JSON`)
  }
  // Only `input` is the asset's size; `output` is the size after transformation.
  if (![input?.width, input?.height].every((n) => Number.isInteger(n) && n > 0))
    throw new Error(`${id}: response has no positive input width and height`)
  return `${input.width}/${input.height}`
}

/** id -> isVideo. The manifest is flat, so one id cannot be both an image and a video. */
function contentIds() {
  const ids = new Map()
  for (const { id, isVideo } of mediaSites()) {
    if (ids.has(id) && ids.get(id) !== isVideo)
      throw new Error(`'${id}' is used as both an image and a video; rename one of the assets`)
    ids.set(id, isVideo)
  }
  return ids
}

export async function generateRatios({ log = console.log, dry = false, prune = false } = {}) {
  const ids = contentIds()
  if (!ids.size) return { added: 0, dropped: 0, failures: ['no content found'] }

  const file = path.join(contentRoot(), 'aspect-ratios.json')
  const ratios = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {}
  const missing = [...ids.keys()].filter((id) => !(id in ratios))
  const unused = prune ? Object.keys(ratios).filter((id) => !ids.has(id)) : []
  const failures = []
  let added = 0

  for (const id of unused) {
    log(`  ${dry ? 'would drop' : 'dropped'} ${id}`)
    if (!dry) delete ratios[id]
  }
  for (const id of missing) {
    if (dry) {
      log(`  would fetch ${id}`)
      continue
    }
    try {
      const response = await fetch(getInfoUrl(id, ids.get(id)))
      ratios[id] = ratioFromGetInfo(await response.text(), id)
      log(`  ${id} ${ratios[id]}`)
      added++
    } catch (err) {
      failures.push(err.message)
    }
  }

  const dropped = dry ? 0 : unused.length
  // Sorted so a new asset is a one-line diff; untouched when nothing changed.
  if (added || dropped) {
    const sorted = Object.keys(ratios)
      .sort()
      .map((id) => [id, ratios[id]])
    fs.writeFileSync(file, JSON.stringify(Object.fromEntries(sorted), null, 2) + '\n')
  }
  return { added, dropped, failures }
}

/** Astro integration, dev only. */
export function aspectRatios() {
  let logger
  let running = false
  let again = false

  // One run at a time: two writers would lose each other's entries.
  async function refresh() {
    if (running) return void (again = true)
    running = true
    try {
      do {
        again = false
        const { failures } = await generateRatios({ log: (m) => logger.info(m) })
        for (const failure of failures) logger.error(failure)
      } while (again)
    } finally {
      running = false
    }
  }

  return {
    name: 'aspect-ratios',
    hooks: {
      'astro:config:setup': async (options) => {
        if (options.command !== 'dev') return
        logger = options.logger
        await refresh()
      },
      'astro:server:setup': ({ server }) => {
        const onSave = (file) => {
          if (file.startsWith(contentRoot() + path.sep) && file.endsWith('.mdoc'))
            refresh().catch((err) => logger.error(err.message))
        }
        server.watcher.on('add', onSave)
        server.watcher.on('change', onSave)
      }
    }
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const report = await generateRatios({ dry: process.argv.includes('--dry'), prune: true })
  console.log(`aspect-ratios: ${report.added} added, ${report.dropped} dropped`)
  for (const failure of report.failures) console.error(`  failed ${failure}`)
  process.exit(report.failures.length ? 1 : 0)
}
