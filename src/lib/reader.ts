import { ARCHIVE_PAGE_SIZE } from './archive'
import type { DiaryItem, EffectiveDate } from '../types'

export type ReaderScope = 'diary' | 'all' | 'archive'

export function readerScope(params: URLSearchParams, isPublic: boolean): ReaderScope {
  const scope = params.get('scope')
  if (scope === 'archive') return scope
  return !isPublic && scope === 'all' ? 'all' : 'diary'
}

// Only copy the filters shared by the archive and reader. Page and selection
// always follow the current image, even after moving across a page boundary.
function archiveParams(query: URLSearchParams) {
  const params = new URLSearchParams()
  for (const name of ['site', 'year', 'type', 'q', 'order', 'layout']) {
    const value = query.get(name)
    if (value) params.set(name, value)
  }
  return params
}

export function readerPath(
  scope: ReaderScope,
  start: string | null = null,
  query = new URLSearchParams(),
) {
  const params = new URLSearchParams({ scope })
  if (start) params.set('start', start)
  if (scope === 'archive') archiveParams(query).forEach((value, key) => params.set(key, value))
  return '/reader/?' + params.toString()
}

export function archiveReturnPath(query: URLSearchParams, index = 0, id?: string, detail = false) {
  const params = archiveParams(query)
  const page = Math.floor(index / ARCHIVE_PAGE_SIZE) + 1
  if (page > 1) params.set('page', String(page))
  if (id) params.set(detail ? 'view' : 'focus', id)
  return '/archive/' + (params.size ? '?' + params.toString() : '')
}

export function diaryStartIndex(
  ordered: DiaryItem[],
  start: DiaryItem | undefined,
  getDate: (item: DiaryItem) => EffectiveDate,
) {
  if (!start) return 0
  const found = ordered.findIndex((item) => item.id === start.id)
  if (found >= 0) return found
  // When leaving the admin "all" scope, keep the closest confirmed entry.
  const target = Date.parse(getDate(start).iso)
  let best = 0
  let distance = Infinity
  ordered.forEach((item, index) => {
    const delta = Math.abs(Date.parse(getDate(item).iso) - target)
    if (delta < distance) {
      best = index
      distance = delta
    }
  })
  return best
}

export function swipeStep(dx: number, dy: number) {
  if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy) * 1.5) return 0
  return dx < 0 ? 1 : -1
}

export function readerKeyTarget(key: string, index: number, total: number) {
  if (!total) return null
  if (key === 'ArrowLeft' || key === 'PageUp') return Math.max(0, index - 1)
  if (key === 'ArrowRight' || key === 'PageDown') return Math.min(total - 1, index + 1)
  if (key === 'Home') return 0
  if (key === 'End') return total - 1
  return null
}
