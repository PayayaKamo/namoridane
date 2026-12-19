import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { translate } from '../src/i18n/core'
import { effectiveDate } from '../src/lib/dates'
import { parsePath, type Route } from '../src/lib/router'
import type { DiaryItem, ItemAnnotation } from '../src/types'
import { calendarDayState, CalendarView } from '../src/views/CalendarView'
import { DateFindView } from '../src/views/DateFindView'
import { GalleryView } from '../src/views/GalleryView'

const mode = vi.hoisted(() => ({ public: false }))
vi.mock('../src/lib/appMode', () => ({
  get IS_PUBLIC() {
    return mode.public
  },
}))
vi.mock('../src/state/store', () => ({ useStore: () => store }))

afterEach(() => {
  mode.public = false
})

function item(id: string, publishedAt: string): DiaryItem {
  return {
    id,
    shortcode: id,
    thumb: `${id}.webp`,
    publishedAt,
    postCount: 1,
    postIndex: 0,
    inferredYear: 2024,
    inferredMonth: 2,
    inferredDay: 29,
  } as DiaryItem
}

const previous = item('previous', '2024-01-01')
const leap = item('leap', '2024-03-01')
const pending = item('pending', '2024-03-01')
const deleted = item('deleted', '2024-03-01')
const items = [previous, leap, pending]
const annotations: Record<string, ItemAnnotation> = {
  previous: {
    tags: [],
    favorite: false,
    reviewed: true,
    excluded: false,
    note: '',
    updatedAt: '2024-03-03',
    date: { year: 2023, month: 12, day: 31, confirmed: true, source: 'manual' },
  },
  leap: {
    tags: [],
    favorite: true,
    reviewed: true,
    excluded: false,
    note: '',
    updatedAt: '2024-03-01',
    date: { year: 2024, month: 2, day: 29, confirmed: true, source: 'manual' },
  },
  deleted: { tags: [], favorite: false, reviewed: false, excluded: false, note: '', updatedAt: '', deleted: true },
}
const store = {
  items,
  allItems: [...items, deleted],
  confirmedDiaryItems: [previous, leap],
  excludedItems: [],
  pendingReviewItems: [pending],
  annotations,
  getDate: (entry: DiaryItem) => effectiveDate(entry, annotations[entry.id]),
  years: ['2024'],
  tags: [],
  tagMap: new Map(),
  collections: [],
  dimensions: [],
}

function render(view: (props: { route: Route }) => JSX.Element, path: string) {
  return renderToStaticMarkup(createElement(view, { route: parsePath(path) }))
}

describe('图库按有效日记日期筛选和分组', () => {
  it('跨年发布的日记在所属年份可选', () => {
    const html = render(GalleryView, '/gallery?year=2023')
    expect(html).toContain('value="2023"')
    expect(html).toContain('previous.webp')
    expect(html).not.toContain('leap.webp')
  })

  it.each(['diaryDesc', 'publishedDesc'])('切换 %s 后月份也跟随倒序', (sort) => {
    const html = render(GalleryView, `/gallery?sort=${sort}`)
    expect(html).toMatch(/leap\.webp.*previous\.webp/s)
    expect(html).not.toContain(translate('browse.gallery.summaryDefaultSort'))
  })

  it('公开图库不受管理端排除区链接影响', () => {
    mode.public = true
    const html = render(GalleryView, '/gallery?excluded=1')
    expect(html).toContain('leap.webp')
    expect(html).not.toContain(translate('browse.gallery.excludedTitle'))
  })
})

describe('日历筛选', () => {
  it('缺图模式仅高亮空白日期', () => {
    expect(calendarDayState([], 'missing', annotations)).toMatchObject({ dimmed: false, missingHighlight: true })
    expect(calendarDayState([leap], 'missing', annotations)).toMatchObject({ dimmed: true, missingHighlight: false })
  })

  it('筛选后的图数和待校对标记只取自实际显示的条目', () => {
    const day = [leap, pending]
    expect(calendarDayState(day, 'favorite', annotations)).toMatchObject({ visible: [leap], pending: false })
    expect(calendarDayState(day, 'pending', annotations)).toMatchObject({ visible: [pending], pending: true })
  })

  it('越界或非整数的年月参数不覆盖有效长参数', () => {
    const html = render(CalendarView, '/calendar?y=Infinity&m=2.5&year=2023&month=12')
    expect(html).toContain('previous.webp')
    expect(html).not.toContain('leap.webp')
  })
})

describe('同月同日查询', () => {
  it.each(['02-30', '02-29&y=2023', '04-31', '12-01-02'])('无效日期 %s 不会被自动进位', (md) => {
    expect(render(DateFindView, `/datefind?md=${md}`)).toContain(translate('browse.datefind.invalidTitle'))
  })

  it('闰日可跨年份检索，推测日期按需加入且不含已删除项', () => {
    const confirmed = render(DateFindView, '/datefind?md=02-29')
    expect(confirmed).toContain('leap.webp')
    expect(confirmed).not.toContain('pending.webp')
    const inferred = render(DateFindView, '/datefind?md=02-29&infer=1')
    expect(inferred).toContain('pending.webp')
    expect(inferred).not.toContain('deleted.webp')
  })

  it('已失效的标签仍可清除', () => {
    expect(render(DateFindView, '/datefind?md=02-29&tags=old')).toContain(translate('browse.datefind.clearFilters'))
  })

  it('公开端只提供已确认日期浏览', () => {
    mode.public = true
    const html = render(DateFindView, '/datefind?md=02-29&infer=1')
    expect(html).toContain('leap.webp')
    expect(html).not.toContain('pending.webp')
    expect(html).not.toContain('datefind-toolbar')
    expect(html).not.toContain(translate('browse.datefind.includeInferred'))
  })
})
