import ratios from '../../../content/aspect-ratios.json'

const RATIOS: Record<string, string> = ratios

// Throws on an unknown id: a default box would be the wrong size and still shift the page.
export function aspectRatio(id: string | undefined): string {
  const ratio = RATIOS[id ?? '']
  if (!ratio)
    throw new Error(
      `no aspect ratio for '${id}'. Run \`pnpm ratios\` and commit content/aspect-ratios.json. ` +
        `A video also needs \`image_isvideo=true\`.`
    )
  return ratio
}
