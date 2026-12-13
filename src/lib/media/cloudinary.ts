import { buildImageUrl, buildVideoUrl, setConfig } from 'cloudinary-build-url'
import type { TransformerOption } from '@cld-apis/types'

setConfig({ cloudName: 'yucheng' })

export const DEFAULT_WIDTHS = [400, 840, 1100, 1650, 2100]

const VIDEO_WIDTH_CAP = 1200

// No dpr: srcset/sizes already handle pixel density, and dpr_auto would overfetch.
export function getImgProps(id: string, widths: number[] = DEFAULT_WIDTHS) {
  const at = (width: number) =>
    buildImageUrl(id, {
      // `limit`, so a source narrower than `width` is never upscaled.
      transformations: { quality: 'auto', format: 'auto', resize: { type: 'limit', width } }
    })
  const average = Math.ceil(widths.reduce((a, b) => a + b) / widths.length)
  return { src: at(average), srcset: widths.map((w) => `${at(w)} ${w}w`).join(', ') }
}

export function getVideoProps(id: string, transformations: TransformerOption = {}) {
  const resize = { type: 'limit' as const, width: VIDEO_WIDTH_CAP, ...transformations.resize }
  return {
    src: buildVideoUrl(id, {
      transformations: { quality: 'auto', format: 'auto', ...transformations, resize }
    }),
    // start must be the string '0': the builder drops a falsy number.
    poster: buildVideoUrl(id, {
      transformations: { quality: 'auto', format: 'jpg', offset: { start: '0' }, resize }
    })
  }
}
