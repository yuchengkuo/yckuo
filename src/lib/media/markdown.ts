// The only Markdown scanning in the repo, shared by the homepage strip and the build check.

const FENCE = /^ {0,3}(`{3,}|~{3,})(.*)$/

/**
 * Walks `text`, reporting lines outside code fences.
 * Fences nest (a ```css inside a ````liquid is code), so a naive ``` toggle is wrong.
 * Returns false if a fence never closed, which hides everything after it.
 */
export function scanLines(text: string, onLine?: (line: string, index: number) => void) {
  let open: string | null = null
  text.split('\n').forEach((line, index) => {
    const [, marker, info] = FENCE.exec(line) ?? []
    // "``` `x`" is inline code, not a fence.
    if (marker && !(marker[0] === '`' && info.includes('`'))) {
      if (!open) open = marker
      else if (marker[0] === open[0] && marker.length >= open.length && !info.trim()) open = null
    } else if (!open) onLine?.(line, index)
  })
  return !open
}

// The src stops at the first space or `)`, before any title.
// shortcut: alt text may nest [brackets] two deep; count brackets instead if content needs more.
const IMAGE =
  /(?<!\\)!\[(?:\\.|[^\[\]\\]|\[(?:\\.|[^\[\]\\]|\[(?:\\.|[^\[\]\\])*\])*\])*\]\(([^\s)]*)/g

// Code spans match first, so a `<!--` written as code opens nothing.
const COMMENT = /(`[^`\n]*`)|<!--[\s\S]*?-->/g

/** Every `![alt](src)` outside code and comments, with its 1-based line number. */
export function findImages(text: string) {
  const lines = text.split('\n').map(() => '')
  scanLines(text, (line, index) => (lines[index] = line))
  // Markdoc drops comments, so these are not on the page. Their newlines stay, to keep line numbers.
  return lines
    .join('\n')
    .replace(COMMENT, (match, code) => code ?? match.replace(/[^\n]/g, ''))
    .split('\n')
    .flatMap((line, index) =>
      [...line.matchAll(IMAGE)].map(([, src]) => ({ src, line: index + 1 }))
    )
}
