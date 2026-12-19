import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, expect, it, vi } from 'vitest'
import { HomeView } from '../src/views/HomeView'

vi.mock('../src/lib/appMode', () => ({ IS_PUBLIC: true }))
vi.mock('../src/state/store', () => ({
  useStore: () => ({
    items: [{ id: 'year-end', publishedAt: '2025-01-01' }],
    annotations: {
      'year-end': { tags: [], date: { year: 2024, month: 12, day: 31, confirmed: true } },
    },
    confirmedDiaryItems: [],
    collections: [],
    tags: [],
    tagUsage: {},
  }),
}))

afterEach(() => {
  vi.unstubAllGlobals()
})

it('首页年度图按校对后的日记年份计数，和图库筛选及统计页一致', () => {
  vi.stubGlobal('__ARCHIVE_COUNT__', 0)
  vi.stubGlobal('__NOTE_COUNT__', 0)
  vi.stubGlobal('__NOTE_PICKS__', [])
  const html = renderToStaticMarkup(createElement(HomeView))
  expect(html).toContain('class="year-name num">2024</span>')
  expect(html).not.toContain('class="year-name num">2025</span>')
  expect(html).toContain('class="year-count num">1</span>')
})
