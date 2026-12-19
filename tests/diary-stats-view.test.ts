import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { translate } from '../src/i18n/core'
import { StatsView } from '../src/views/StatsView'

const mode = vi.hoisted(() => ({ public: true }))
vi.mock('../src/lib/appMode', () => ({
  get IS_PUBLIC() {
    return mode.public
  },
}))
vi.mock('../src/state/store', () => ({ useStore: () => store }))

const store = {
  items: [] as { id: number; iso: string }[],
  confirmedDiaryItems: [],
  annotations: {},
  collections: [],
  tags: [],
  tagMap: new Map(),
  dimensions: [],
  data: { items: {} },
  getDate: ({ iso }: { iso: string }) => ({ iso, confirmed: !!iso }),
}

function render(isPublic: boolean, ...dates: string[]) {
  mode.public = isPublic
  store.items = dates.map((iso, id) => ({ iso, id }))
  return renderToStaticMarkup(createElement(StatsView))
}

describe('绘日记统计展示', () => {
  it('公开端默认展示最近一年，只有当月有作品时才能打开日历', () => {
    const html = render(true, '2022-10-11', '2022-10-11', '2021-08-11')
    expect(html).toContain(translate('stats.monthly.total', { count: 2, days: 1 }))
    expect(html.match(/class="bar-col"[^>]*disabled/g)).toHaveLength(11)
    expect(html).toContain(translate('stats.dateBasis.public'))
    expect(html).not.toContain(translate('stats.yearly.localNotes'))
  })

  it('管理端暂无有效日期时不显示空柱图、无效均值或虚假连续记录', () => {
    const html = render(false, '')
    expect(html).toContain(translate('stats.yearly.localNotes'))
    expect(html).toContain(translate('stats.timeline.noData'))
    expect(html).not.toContain(translate('stats.timeline.gapNone'))
    expect(html).not.toMatch(/stats-months|NaN|Infinity|undefined/)
  })
})
