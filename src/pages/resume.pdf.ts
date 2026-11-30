/*
 * The PDF lives in the private `content/` submodule, not `public/`: this repo is public, and
 * every committed version of the resume (phone number included) would stay in its history.
 * It is built in the separate resume project and copied in with `pnpm resume`.
 *
 * `process.cwd()`, not `import.meta.url`: the build runs this file from a bundle elsewhere.
 * The build emits a static file, so these headers reach only `pnpm dev`; production's are in
 * `vercel.json`.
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
