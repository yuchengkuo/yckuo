import { getCollection } from 'astro:content'

// Undated entries sort first.
const UNPUBLISHED = new Date('2048-01').getTime()

type Dated = { data: { published?: Date } }

const publishedTime = (entry: Dated) => entry.data.published?.getTime() ?? UNPUBLISHED

const byPublishedDesc = (a: Dated, b: Dated) => publishedTime(b) - publishedTime(a)

const isVisible = ({ data }: { data: { draft: boolean } }) => !data.draft || import.meta.env.DEV

export async function getWorks() {
  return (await getCollection('works', isVisible)).sort(byPublishedDesc)
}

export async function getProjects() {
  return (await getCollection('projects', isVisible)).sort(byPublishedDesc)
}

export async function getPages() {
  return await getCollection('pages', isVisible)
}

export async function getNotes() {
  return (await getCollection('notes', isVisible)).sort(byPublishedDesc)
}
