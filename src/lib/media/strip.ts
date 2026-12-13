// A work's strip comes from its own media. No astro:content import, so plain Node can test it.
import { findImages } from './markdown.ts'

export type Media = { id: string; isVideo: boolean }

/** Every Cloudinary asset in `text`, in document order. Absolute URLs are not assets. */
export function bodyMedia(text: string): Array<Media & { line: number }> {
  const lines = text.split('\n')
  return findImages(text)
    .filter(({ src }) => src && !/^[a-z][a-z0-9+.-]*:/i.test(src))
    .map(({ src, line }) => ({
      // The leading `/` is a marker for Astro, not part of the id.
      id: src.replace(/^\//, ''),
      // The same-line annotation is the only record that an id is a video.
      isVideo: /image_isvideo\s*=\s*true/.test(lines[line - 1]),
      line
    }))
}

/** The thumbnail, then the body in order, each id once. */
export function strip(body: string, thumbnail?: string): Media[] {
  const all = [...(thumbnail ? [{ id: thumbnail, isVideo: false }] : []), ...bodyMedia(body)]
  return all
    .filter(({ id }, i) => all.findIndex((other) => other.id === id) === i)
    .map(({ id, isVideo }) => ({ id, isVideo }))
}
