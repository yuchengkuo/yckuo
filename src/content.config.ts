/*
 * One shared base, so `/${entry.id}` is every page's URL.
 * Unknown frontmatter keys are stripped, never rejected: a schema must not demand content edits.
 */
import { defineCollection, reference } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

const shared = {
  title: z.string(),
  description: z.string().optional(),
  subtitle: z.string().optional(),
  // coerce: YAML hands `2019-08` over as a string.
  date: z.coerce.date().optional(),
  published: z.coerce.date().optional(),
  updated: z.coerce.date(),
  draft: z.boolean().default(false)
}

const pages = defineCollection({
  loader: glob({ pattern: '*.mdoc', base: './content' }),
  schema: z.object({ ...shared })
})

// Ids drop the directory to match what `org:` writes.
const teams = defineCollection({
  loader: glob({
    pattern: 'work/team/*.yml',
    base: './content',
    generateId: ({ entry }) => entry.replace(/^work\/team\//, '').replace(/\.yml$/, '')
  }),
  schema: z.object({ ...shared })
})

const works = defineCollection({
  loader: glob({ pattern: 'work/*.mdoc', base: './content' }),
  schema: z.object({
    ...shared,
    featured: z.boolean().default(false),
    thumbnail: z.string().optional(),
    org: reference('teams'),
    category: z.array(z.string().max(15)),
    emoji: z.string().emoji(),
    meta: z.record(z.string(), z.union([z.string(), z.array(z.string())])).optional(),
    summary: z.string()
  })
})

const projects = defineCollection({
  loader: glob({ pattern: 'project/**/*.mdoc', base: './content' }),
  schema: z.object({
    ...shared,
    cover: z.string().optional(),
    tags: z.array(z.string()).optional(),
    category: z.array(z.string().max(15)),
    summary: z.string(),
    featured: z.boolean().default(false),
    link: z.url().optional()
  })
})

const notes = defineCollection({
  loader: glob({ pattern: 'note/**/*.mdoc', base: './content' }),
  schema: z.object({
    ...shared,
    tags: z.array(z.string()).optional()
  })
})

// glob(), because file() would make each top-level key its own entry.
const navigation = defineCollection({
  loader: glob({ pattern: 'navigation.yml', base: './content' }),
  schema: z.object({
    title: z.string(),
    updated: z.coerce.date(),
    navigation: z.array(
      z.object({
        key: z.string(),
        label: z.string(),
        url: z.string()
      })
    ),
    contact: z.array(z.object({ key: z.string(), label: z.string(), url: z.url() }))
  })
})

export const collections = { pages, teams, works, projects, notes, navigation }
