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
