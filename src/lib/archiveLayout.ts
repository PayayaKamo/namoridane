import { ARCHIVE_PAGE_SIZE, type ArchiveRow } from './archive'

export type ArchiveLayout = 'grid' | 'masonry'
export const ARCHIVE_LAYOUT_KEY = 'namori.archive.layout'

export function readArchiveLayout(params: URLSearchParams): ArchiveLayout {
  const value = params.get('layout')
  if (value === 'grid' || value === 'masonry') return value
  try {
    if (localStorage.getItem(ARCHIVE_LAYOUT_KEY) === 'masonry') return 'masonry'
  } catch {
    // The address bar still carries the selection when storage is disabled.
  }
  return 'grid'
}

export function archivePage(rows: ArchiveRow[], params: URLSearchParams, layout: ArchiveLayout) {
  const total = Math.max(1, Math.ceil(rows.length / ARCHIVE_PAGE_SIZE))
  const requested = Math.min(total, Math.max(1, Math.floor(Number(params.get('page')) || 1)))
  const selected = params.get('view') || params.get('focus')
  const index = selected ? rows.findIndex((r) => r.work.id === selected) : -1
  const selectedPage = Math.floor(index / ARCHIVE_PAGE_SIZE) + 1
  // Opening an earlier image must not remove batches the user has already loaded.
  const page = layout === 'masonry' ? Math.max(requested, selectedPage) : selectedPage || requested
  const start = layout === 'masonry' ? 0 : (page - 1) * ARCHIVE_PAGE_SIZE
  return { page, total, start, end: Math.min(rows.length, page * ARCHIVE_PAGE_SIZE) }
}

// Use the indexed dimensions so late image loads never shuffle the columns.
// Positions follow DOM order. Adding a batch leaves existing cards in place.
export function packArchive(rows: ArchiveRow[], width: number) {
  const compact = width < 680
  const gap = compact ? 12 : 16
  const columns = compact ? 2 : Math.max(2, Math.floor((width + gap) / (216 + gap)))
  const cardWidth = (width - gap * (columns - 1)) / columns
  const bottoms = Array<number>(columns).fill(0)
  const positions = rows.map(({ work }) => {
    const top = Math.min(...bottoms)
    const column = bottoms.indexOf(top)
    const frame = Math.round(((cardWidth - 2) * work.h) / work.w)
    const height = frame + (compact ? 66 : 74) + 2
    bottoms[column] = top + height + gap
    return { top, left: column * (cardWidth + gap), width: cardWidth, height }
  })
  return { positions, height: Math.max(0, Math.max(...bottoms) - gap) }
}
