import { describe, expect, it } from 'vitest'
import { archivePage, packArchive, readArchiveLayout } from '../src/lib/archiveLayout'
import { archiveReturnPath, readerPath } from '../src/lib/reader'
import { archiveFilters, type ArchiveRow } from '../src/lib/archive'

const rows = Array.from({ length: 81 }, (_, i): ArchiveRow => {
  const source = { site: 'X' as const, key: String(i), category: '插画', url: '' }
  return { work: { id: 'w' + i, w: 400, h: ((i % 7) + 1) * 100, sources: [source] }, source }
})
const params = (query: string) => new URLSearchParams(query)

describe('其他作品档案分页与定位', () => {
  it('筛选与排序经过翻阅和返回后仍能匹配同一批图片', () => {
    const query = params('site=Pixiv&year=2011&type=插画&q=桜+花&order=asc&layout=masonry&page=3')
    const reading = params(readerPath('archive', 'w73', query).split('?')[1])
    const back = params(archiveReturnPath(reading, 76, 'w76').split('?')[1])
    expect(archiveFilters(reading)).toEqual({
      site: 'Pixiv',
      year: '2011',
      category: '插画',
      q: '桜 花',
      ascending: true,
    })
    expect(archiveFilters(back)).toEqual(archiveFilters(query))
    expect(archivePage(rows, back, readArchiveLayout(back))).toMatchObject({
      page: 3,
      start: 0,
      end: 81,
    })
  })
  it('固定页每页 36 张，超出范围的页号和小数不会遗漏尾页', () => {
    expect(archivePage(rows, params('page=2.8'), 'grid')).toEqual({
      page: 2,
      total: 3,
      start: 36,
      end: 72,
    })
    expect(archivePage(rows, params('page=999'), 'grid')).toEqual({
      page: 3,
      total: 3,
      start: 72,
      end: 81,
    })
    expect(archivePage([], params('page=3'), 'grid')).toEqual({
      page: 1,
      total: 1,
      start: 0,
      end: 0,
    })
  })
  it('从翻阅跨页返回，按最新位置选中卡片', () => {
    const path = archiveReturnPath(params('site=X&layout=grid'), 36, 'w36')
    const query = params(path.split('?')[1])
    expect(query.get('focus')).toBe('w36')
    expect(archivePage(rows, query, readArchiveLayout(query)).start).toBe(36)
    expect(archivePage(rows, params('view=w80&page=1'), 'grid').start).toBe(72)
  })
  it('瀑布流打开靠前的作品不收起已加载内容，切回分页时以选中作品为准', () => {
    const query = params('layout=masonry&page=3&focus=w10')
    expect(archivePage(rows, query, readArchiveLayout(query))).toEqual({
      page: 3,
      total: 3,
      start: 0,
      end: 81,
    })
    expect(archivePage(rows, query, 'grid').page).toBe(1)
    expect(archivePage(rows, params('view=w37'), 'masonry').end).toBe(72)
  })
})

describe('瀑布流排版', () => {
  it.each([292, 390, 679, 680, 1000, 1484])(
    '宽度 %i 下按顺序填空，追加后既有卡片不跳位',
    (width) => {
      const first = packArchive(rows.slice(0, 36), width)
      const { positions, height } = packArchive(rows, width)
      expect(positions.slice(0, 36)).toEqual(first.positions)
      const ends = new Map<number, number>()
      for (const [i, p] of positions.entries()) {
        expect(p.top).toBeGreaterThanOrEqual(ends.get(p.left) ?? 0)
        expect(p.top).toBeGreaterThanOrEqual(positions[i - 1]?.top ?? 0)
        expect(p.left + p.width).toBeLessThanOrEqual(width + 0.01)
        ends.set(p.left, p.top + p.height)
      }
      expect(ends.size).toBeGreaterThanOrEqual(2)
      expect(Math.max(...ends.values())).toBe(height)
    },
  )
})
