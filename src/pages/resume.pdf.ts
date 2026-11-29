/*
 * The PDF lives in the private `content/` submodule, not `public/`: this repo is public, and
 * every committed version of the resume (phone number included) would stay in its history.
 * The file is copied in by hand with `pnpm resume` and never built here; the source of truth
 * is the separate resume project.
 *
 * `process.cwd()`: the build runs this file from a bundle elsewhere, so `import.meta.url` is
 * wrong. A missing file fails the build. Response headers are set in `vercel.json`; the ones
 * here only cover `pnpm dev` and `pnpm preview`.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { APIRoute } from 'astro'

const pdf = readFileSync(join(process.cwd(), 'content', 'resume.pdf'))

export const GET: APIRoute = () =>
  new Response(pdf, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'inline; filename="YuCheng-Kuo-Resume.pdf"'
    }
  })
