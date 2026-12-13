// Columns out of a grid's ten. Thresholds are tuned by eye (docs/adr/0004-derived-grid-spans.md).

// Class prefixes an author uses to place an image by hand (`.span-6`, `.start-2`).
export const PLACEMENT_PREFIXES = ['span', 'start', 'end'] as const

export type GridSpan = 1 | 2 | 3 | 4

export function spanFromRatio(ratio: number): GridSpan {
  if (!Number.isFinite(ratio) || ratio <= 0)
    throw new Error(`spanFromRatio: ratio must be a positive finite number, got ${ratio}`)

  if (ratio >= 0.8) return 4
  if (ratio >= 0.5) return 3
  if (ratio >= 0.25) return 2
  return 1
}

// `sizes` for an image, never less than it renders: main.css has 12 columns from 768px in a 1600px
// body. Without `.span-N` an image is at most the 5-column measure.
export function imageSizes(className = '') {
  const span = /(?:^|\s)span-(\d+|full)(?!\S)/.exec(className)?.[1]
  const columns = span === 'full' ? 12 : Number(span ?? 5)
  const vw = Math.ceil((columns * 100) / 12)
  return `(max-width: 767px) 100vw, (min-width: 1600px) ${columns * 128 + 16}px, calc(${vw}vw + 16px)`
}
