/*
 * The PDF is in private content/, not public/, because this repo is public. Refresh with `pnpm resume`.
 * cwd, because the build runs this from a bundle. Production headers are in vercel.json.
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
