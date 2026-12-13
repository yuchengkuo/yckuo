export function formatDate(date: string | number | Date, options: Intl.DateTimeFormatOptions = {}) {
  if (!Object.keys(options).length) options.dateStyle = 'medium'
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Taipei',
    ...options
  }).format(new Date(date))
}

// The homepage order: featured first. "Next" links must follow it.
export function featuredFirst<T extends { data: { featured: boolean } }>(entries: T[]): T[] {
  return [...entries.filter((e) => e.data.featured), ...entries.filter((e) => !e.data.featured)]
}
