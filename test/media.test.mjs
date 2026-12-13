import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { getImgProps, getVideoProps, DEFAULT_WIDTHS } from '../src/lib/media/cloudinary.ts'
import { imageSizes, spanFromRatio } from '../src/lib/media/gridSpan.ts'
import { strip } from '../src/lib/media/strip.ts'
import { featuredFirst } from '../src/lib/util.ts'
import { ratioFromGetInfo } from '../scripts/aspect-ratios.mjs'

const CDN = 'https://res.cloudinary.com/yucheng'

// Exact URLs: a lost or extra transformation looks fine on screen but changes what is downloaded.
describe('Cloudinary URLs', () => {
  const image = (width) => `${CDN}/image/upload/c_limit,w_${width},q_auto,f_auto/work/x`

  test('images offer five widths without upscaling, each URL matching its label, with no dpr', () => {
    const { src, srcset } = getImgProps('work/x')
    assert.deepEqual(DEFAULT_WIDTHS, [400, 840, 1100, 1650, 2100])
    assert.equal(src, image(1218))
    assert.equal(srcset, DEFAULT_WIDTHS.map((w) => `${image(w)} ${w}w`).join(', '))
  })

  test('strip thumbnails ask only for the widths they pass', () => {
    assert.equal(getImgProps('work/x', [96, 192]).srcset, `${image(96)} 96w, ${image(192)} 192w`)
  })

  test('videos are capped at 1200px without upscaling, with a first-frame poster', () => {
    assert.deepEqual(getVideoProps('work/x'), {
      src: `${CDN}/video/upload/c_limit,w_1200,q_auto,f_auto/work/x`,
      poster: `${CDN}/video/upload/c_limit,w_1200,so_0,q_auto,f_jpg/work/x`
    })
  })
})

describe('Media sizes (a wrong one makes the page jump)', () => {
  const info = (input, output) => JSON.stringify({ input, output })

  test('records the original size, not the resized one', () => {
    const body = info({ width: 3840, height: 3112 }, { width: 400, height: 324 })
    assert.equal(ratioFromGetInfo(body), '3840/3112')
  })

  for (const [problem, body] of [
    ['an empty response', ''],
    ['an empty object (a video asked about as an image)', '{}'],
    ['only the resized size', info(undefined, { width: 400, height: 324 })],
    ['a zero height', info({ width: 3840, height: 0 })],
    ['a missing height', info({ width: 3840 })]
  ])
    test(`refuses ${problem}`, () => assert.throws(() => ratioFromGetInfo(body)))
})

describe('Grid widths: taller media take fewer columns', () => {
  for (const [ratio, columns] of [
    [0.001, 1],
    [0.24, 1],
    [0.25, 2],
    [0.49, 2],
    [0.5, 3],
    [0.79, 3],
    [0.8, 4],
    [50, 4]
  ])
    test(`width/height ${ratio} takes ${columns}`, () =>
      assert.equal(spanFromRatio(ratio), columns))

  test('refuses a size that cannot be real', () => {
    for (const ratio of [0, -0.8, NaN, Infinity, -Infinity])
      assert.throws(() => spanFromRatio(ratio))
  })
})

describe('Image sizes (too small a guess looks blurry)', () => {
  // main.css: 16px gaps, 40px side padding, a 1600px body, and figures bleeding 16px each side.
  const rendered = (columns, viewport) => {
    const column = (Math.min(viewport, 1600) - 80 - 11 * 16) / 12
    return columns * column + (columns - 1) * 16 + 32
  }
  const asked = (sizes, viewport) => {
    const [, wide, fluid] = sizes.split(', ')
    if (viewport >= 1600) return Number(/(\d+)px$/.exec(wide)[1])
    const [, vw, px] = /calc\((\d+)vw \+ (\d+)px\)/.exec(fluid)
    return (viewport * vw) / 100 + Number(px)
  }

  for (const [className, columns] of [
    [undefined, 5],
    ['start-8', 5],
    ['span-2', 2],
    ['start-1 span-8', 8],
    ['span-full', 12]
  ])
    test(`"${className ?? ''}" asks for at least the ${columns} columns it can fill`, () => {
      for (const viewport of [768, 1024, 1440, 1599, 1600, 2560]) {
        const extra = asked(imageSizes(className), viewport) - rendered(columns, viewport)
        assert.ok(extra >= 0 && extra < 80, `${viewport}px: ${extra}px over`)
      }
    })
})

describe('Homepage strip', () => {
  const body = [
    '![First](/work/a "caption") {% .span-6 %}',
    '![A clip](work/c) {% image_isvideo=true %}',
    '![Remote](https://example.com/x.png)',
    '![Again](/work/a)'
  ].join('\n')
  const ids = (items) => items.map((m) => m.id + (m.isVideo ? ' (video)' : ''))

  test('shows the thumbnail, then each body asset once, skipping outside URLs', () => {
    assert.deepEqual(ids(strip(body, 'work/t')), ['work/t', 'work/a', 'work/c (video)'])
  })

  test('moves a thumbnail repeated in the body to the front', () => {
    assert.deepEqual(ids(strip(body, 'work/c')), ['work/c', 'work/a'])
  })

  test('is empty when a work has no media', () => assert.deepEqual(strip('Prose only.'), []))
})

test('"Next" follows the homepage: featured works first, date order within each group', () => {
  const work = (id, featured) => ({ id, data: { featured } })
  const byDate = [work('a', true), work('b', false), work('c', true), work('d', false)]
  assert.deepEqual(
    featuredFirst(byDate).map((w) => w.id),
    ['a', 'c', 'b', 'd']
  )
})
