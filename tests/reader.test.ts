import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ARCHIVE_PAGE_SIZE, type Artwork } from '../src/lib/archive'
import { translate } from '../src/i18n/core'
import { effectiveDate } from '../src/lib/dates'
import {
  archiveReturnPath,
  diaryStartIndex,
  readerKeyTarget,
  readerPath,
  readerScope,
  swipeStep,
} from '../src/lib/reader'
import { parsePath } from '../src/lib/router'
import { ReaderView } from '../src/views/ReaderView'
import type { DiaryItem } from '../src/types'

const mock = vi.hoisted(() => ({ public: true, useArchiveWorks: vi.fn() }))
vi.mock('../src/lib/appMode', () => ({
  get IS_PUBLIC() {
    return mock.public
  },
}))
vi.mock('../src/lib/archive', async (original) => ({
  ...(await original<typeof import('../src/lib/archive')>()),
  useArchiveWorks: mock.useArchiveWorks,
}))
vi.mock('../src/state/store', () => ({ useStore: () => store }))

function entry(id: string, day: number) {
  return {
    id,
    large: `large/${id}.webp`,
    postIndex: 0,
    publishedAt: '2024-01-31',
    inferredYear: 2024,
    inferredMonth: 1,
    inferredDay: day,
  } as DiaryItem
}

const a = entry('first', 1)
const b = entry('second', 18)
const c = entry('pending', 17)
const store = {
  get items() {
    return mock.public ? [a, b] : [a, b, c]
  },
  confirmedDiaryItems: [a, b],
  itemMap: new Map([a, b, c].map((item) => [item.id, item])),
  annotations: {},
  getDate: (item: DiaryItem) => effectiveDate(item),
}

function artwork(id: string, date: string, part = 1): Artwork {
  return {
    id,
    w: 620,
    h: 480,
    sources: [
      {
        site: 'X',
        category: '插画',
        key: date,
        url: 'https://example.com/',
        title: 'なもり',
        date,
        part,
      },
    ],
  }
}

const works = [
  artwork('sibling', '2024-02-02', 2),
  artwork('older', '2021-08-09'),
  artwork('cover', '2024-02-02', 1),
]

function render(path: string) {
  return renderToStaticMarkup(createElement(ReaderView, { route: parsePath(path) }))
}

afterEach(() => {
  mock.public = true
  mock.useArchiveWorks.mockReset()
})

describe('绘日记翻阅', () => {
  it('默认进入绘日记，兼容原有 start 入口且不请求作品档案', () => {
    expect(render('/reader/')).toContain('large/first.webp')
    expect(render('/reader?start=second')).toContain('large/second.webp')
    expect(mock.useArchiveWorks).not.toHaveBeenCalled()
  })
  it('公开端不显示管理端的全部或收藏', () => {
    const html = render('/reader/?scope=all')
    expect(readerScope(new URLSearchParams('scope=all'), true)).toBe('diary')
    expect(html).not.toContain('book-all')
    expect(html).not.toContain(translate('browse.reader.favorite'))
    expect(html).toContain(translate('browse.reader.scopeArchive'))
    expect(html).toContain('type="range"')
  })
  it('管理端保留全部及收藏，切回已审核范围后按最近日期定位', () => {
    mock.public = false
    const html = render('/reader/?scope=all&start=pending')
    expect(html).toContain('book-all')
    expect(html).toContain('large/pending.webp')
    expect(html).toContain(translate('browse.reader.favorite'))
    expect(render('/reader/?scope=diary&start=pending')).toContain('large/second.webp')
    expect(diaryStartIndex([], c, store.getDate)).toBe(0)
  })
})

describe('其他作品翻阅', () => {
  it.each(['视频', '动图封面'])('翻阅%s时按需播放，只有动图循环', (category) => {
    const work = artwork('poster', '2020-12-21')
    const clip = 'deadbeef987654321abc'
    Object.assign(work.sources[0], { category, clip })
    mock.useArchiveWorks.mockReturnValue({ works: [work] })
    const page = render('/reader/?scope=archive')
    expect(page).toContain('<video')
    expect(page).toContain('controls=')
    expect(page).toContain('preload="none"')
    expect(page).toContain('art-media/p/poster.webp')
    expect(page).toContain('art-media/v/' + clip + '.mp4')
    expect(page).not.toMatch(/autoplay|video\.twimg\.com/i)
    expect(page.includes('loop=')).toBe(category === '动图封面')
  })
  it('从档案筛选结果第一张开始，沿用同帖顺序和新旧排序', () => {
    mock.useArchiveWorks.mockReturnValue({ works })
    expect(render('/reader/?scope=archive')).toContain('art-media/p/cover.webp')
    expect(render('/reader/?scope=archive&order=asc')).toContain('art-media/p/older.webp')
    const selected = render('/reader/?scope=archive&year=2024&start=sibling')
    expect(selected).toContain('art-media/p/sibling.webp')
    expect(selected).toContain('2 / 2')
    expect(selected).toContain(translate('browse.reader.backArchive'))
  })
  it('起始图片不在结果中时从该筛选范围开头开始，空结果可返回档案', () => {
    mock.useArchiveWorks.mockReturnValue({ works })
    expect(render('/reader/?scope=archive&year=2021&start=cover')).toContain(
      'art-media/p/older.webp',
    )
    const html = render('/reader/?scope=archive&site=Threads')
    expect(html).toContain(translate('archive.none'))
    expect(html).not.toContain('art-media/p/')
    expect(html).toContain(translate('browse.reader.backArchive'))
  })
  it('档案载入和错误状态仍可切回日记或重试', () => {
    mock.useArchiveWorks.mockReturnValueOnce({}).mockReturnValueOnce({ failed: true })
    expect(render('/reader/?scope=archive')).toContain(translate('common.loading'))
    const html = render('/reader/?scope=archive')
    expect(html).toContain(translate('archive.retry'))
    expect(html).toContain(translate('browse.reader.scopeDiary'))
  })
  it('跨页返回与详情定位根据当前序号重新计算页数，保留有意义的查询参数', () => {
    const filters = {
      site: 'X',
      type: '插画',
      year: '2024',
      q: 'なもり & 春',
      order: 'asc',
      layout: 'masonry',
    }
    const origin = new URLSearchParams({ ...filters, view: 'former', page: '9', focus: 'old' })
    const reader = parsePath(readerPath('archive', 'selected', origin))
    expect(Object.fromEntries(reader.query)).toEqual({
      scope: 'archive',
      start: 'selected',
      ...filters,
    })
    const index = ARCHIVE_PAGE_SIZE
    const back = parsePath(archiveReturnPath(reader.query, index, 'selected'))
    expect(back.name).toBe('archive')
    expect(Object.fromEntries(back.query)).toEqual({ ...filters, page: '2', focus: 'selected' })
    const detail = parsePath(archiveReturnPath(reader.query, index - 1, 'first-page', true))
    expect(Object.fromEntries(detail.query)).toEqual({ ...filters, view: 'first-page' })
    expect(readerPath('diary', 'first', reader.query)).toBe('/reader/?scope=diary&start=first')
  })
})

describe('键盘和手机翻页', () => {
  it('方向键和翻页键在边界停下，Home 和 End 跳到首尾', () => {
    expect(readerKeyTarget('ArrowLeft', 0, 3)).toBe(0)
    expect(readerKeyTarget('ArrowRight', 2, 3)).toBe(2)
    expect(readerKeyTarget('PageUp', 2, 3)).toBe(1)
    expect(readerKeyTarget('PageDown', 0, 3)).toBe(1)
    expect(readerKeyTarget('Home', 1, 3)).toBe(0)
    expect(readerKeyTarget('End', 1, 3)).toBe(2)
    expect(readerKeyTarget('End', 0, 0)).toBeNull()
    expect(readerKeyTarget('Escape', 1, 3)).toBeNull()
  })

  it('左右滑动翻页，短触及纵向滚动不翻页', () => {
    expect(swipeStep(-90, 12)).toBe(1)
    expect(swipeStep(80, -18)).toBe(-1)
    expect(swipeStep(10, 3)).toBe(0)
    expect(swipeStep(90, 180)).toBe(0)
  })
})
