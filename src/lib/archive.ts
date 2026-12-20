import { useEffect, useState } from 'react'

export const archiveSites = [
  'X',
  'Pixiv',
  'note',
  'Threads',
  'Twitpic',
  'Website',
  'DrawTwit',
] as const
export type ArchiveSite = (typeof archiveSites)[number]

export interface ArchiveSource {
  site: ArchiveSite
  key: string
  url: string
  date?: string
  basis?: 'index' | 'upload' | 'estimated'
  category: string
  title?: string
  series?: string
  tags?: string
  part?: number
  count?: number
  via?: 'snapshot' | 'copy'
  reference?: string
  postedJst?: string
  presentation?: 'page' | 'sequence'
  small?: boolean
  related?: string
  clip?: string
  inferred?: boolean
  twitpic?: string
  xMatch?: string
}

export interface Artwork {
  id: string
  w: number
  h: number
  sources: ArchiveSource[]
}

export interface ArchiveRow {
  work: Artwork
  source: ArchiveSource
}
export const ARCHIVE_PAGE_SIZE = 36
export const mediaBase = import.meta.env.BASE_URL + 'art-media/'
export const mediaUrl = (work: Artwork, large = false) =>
  mediaBase + (large ? 'p/' : 't/') + work.id + '.webp'
export const clipUrl = (id?: string) =>
  id && /^[a-f0-9]{20}$/.test(id) ? mediaBase + 'v/' + id + '.mp4' : undefined

export const sourceKey = (s: ArchiveSource) => s.site + '/' + s.key

type Filters = { site: string; category: string; year: string; q: string; ascending: boolean }

export function archiveFilters(query: URLSearchParams): Filters {
  return {
    site: query.get('site') ?? '',
    category: query.get('type') ?? '',
    year: query.get('year') ?? '',
    q: query.get('q') ?? '',
    ascending: query.get('order') === 'asc',
  }
}

const normalize = (text: string) => text.normalize('NFKC').toLowerCase()

export function prepareWorks(works: Artwork[]) {
  const groups = new Map<string, ArchiveRow[]>()
  const sources = new Map<ArchiveSource, string>()
  const countBySite = new Map<string, number>()
  for (const work of works) {
    for (const site of new Set(work.sources.map((s) => s.site))) {
      countBySite.set(site, (countBySite.get(site) ?? 0) + 1)
    }
    for (const source of work.sources) {
      const key = sourceKey(source)
      const list = groups.get(key) ?? []
      list.push({ work, source })
      groups.set(key, list)
      sources.set(
        source,
        normalize(
          [
            source.site,
            source.title,
            source.key,
            source.series,
            source.category,
            source.tags,
            source.date,
            source.related,
          ].join(' '),
        ),
      )
    }
  }
  for (const group of groups.values())
    group.sort((a, b) => (a.source.part ?? Infinity) - (b.source.part ?? Infinity))
  const variants = new Map<Artwork, ArchiveRow[]>()
  const pair = (work: Artwork, target: ArchiveRow) => {
    if (work === target.work) return
    const list = variants.get(work) ?? []
    if (list.every((other) => other.work !== target.work)) list.push(target)
    variants.set(work, list)
  }
  for (const work of works) {
    for (const source of work.sources) {
      if (!source.twitpic && !source.xMatch) continue
      const others = source.twitpic ? (groups.get('Twitpic/' + source.twitpic) ?? []) : []
      const [post, index] = source.xMatch?.split('_') ?? []
      const x = post
        ? (groups.get('X/' + post)?.filter((s) => (s.source.part ?? 1) === Number(index)) ?? [])
        : []
      for (const other of [...others, ...x]) {
        pair(work, other)
        pair(other.work, { work, source })
      }
    }
  }
  return {
    works,
    groups,
    variants,
    sources,
    countBySite,
  }
}

// Date, category, and words must match the same source of a deduplicated image.
export function archiveRows(
  index: ReturnType<typeof prepareWorks>,
  filters: Filters,
): ArchiveRow[] {
  const words = normalize(filters.q).trim().split(/\s+/).filter(Boolean)
  const result: ArchiveRow[] = []
  for (const work of index.works) {
    const source = work.sources.find(
      (s) =>
        (!filters.site || s.site === filters.site) &&
        (!filters.category || s.category === filters.category) &&
        (!filters.year || (s.date?.slice(0, 4) ?? 'unknown') === filters.year) &&
        words.every((word) => index.sources.get(s)?.includes(word)),
    )
    if (source) result.push({ work, source })
  }
  const order = filters.ascending ? 1 : -1
  return result.sort(({ source: a }, { source: b }) => {
    if (Boolean(a.date) !== Boolean(b.date)) return a.date ? -1 : 1
    return (
      order *
        ((a.date ?? '').localeCompare(b.date ?? '') || sourceKey(a).localeCompare(sourceKey(b))) ||
      (a.part ?? Number.MAX_SAFE_INTEGER) - (b.part ?? Number.MAX_SAFE_INTEGER)
    )
  })
}

// Share the index between the archive and the reader without loading it on diary pages.
let cachedWorks: Artwork[] | undefined

export function useArchiveWorks() {
  const [works, setWorks] = useState<Artwork[] | undefined>(cachedWorks)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    if (cachedWorks) return
    const controller = new AbortController()
    fetch(mediaBase + 'index.json', { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error()
        const items: Artwork[] = await response.json()
        if (!Array.isArray(items) || !items.length) throw new Error()
        if (controller.signal.aborted) return
        cachedWorks = items
        setWorks(items)
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true)
      })
    return () => controller.abort()
  }, [attempt])
  const retry = () => {
    setFailed(false)
    setAttempt((n) => n + 1)
  }
  return { works, failed, retry }
}
