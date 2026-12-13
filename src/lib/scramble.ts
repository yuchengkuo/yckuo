// Svelte action: glitches the element's text on mount, then every few seconds.
// Adapted from https://github.com/tol-is/use-scramble
const FRAME_MS = 1000 / 9

const randomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min

export function scramble(node: HTMLElement) {
  const text = node.textContent ?? ''
  // About 2 in 11 characters glitch. Known quirk: reduced motion only halves that.
  const threshold = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 10 : 9
  let frames: number[] = []
  let last = 0
  let raf = 0

  function draw(now: number) {
    if (now - last > FRAME_MS) {
      last = now
      node.textContent = [...text]
        // U+2300–U+238B, Miscellaneous Technical: ⌘, ⌥, ⇧
        .map((char, i) => (frames[i]-- > 0 ? String.fromCharCode(randomInt(8960, 9099)) : char))
        .join('')
      if (node.textContent === text) return void (raf = 0)
    }
    raf = requestAnimationFrame(draw)
  }

  function play() {
    if (raf) return
    frames = [...text].map((char) =>
      char !== ' ' && randomInt(0, 10) >= threshold ? randomInt(3, 5) : 0
    )
    raf = requestAnimationFrame(draw)
  }

  play()
  const timer = setInterval(() => setTimeout(play, Math.random() * 3000), 3000)
  return {
    destroy() {
      clearInterval(timer)
      cancelAnimationFrame(raf)
    }
  }
}
