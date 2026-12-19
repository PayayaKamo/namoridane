import { afterEach, describe, expect, it, vi } from 'vitest'
import { getLocale, setLocale, translate } from '../src/i18n/core'
import { parsePath } from '../src/lib/router'
import { routeMeta, SITE_URL } from '../src/lib/seo'

const initialLocale = getLocale()

afterEach(() => {
  setLocale(initialLocale)
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe('作品档案入口', () => {
  it.each(['/archive', '/archive/', '#/archive/'])('识别 %s 并保留筛选参数', (path) => {
    const route = parsePath(`${path}?q=なもり&year=2011`)
    expect(route.name).toBe('archive')
    expect(route.param).toBe('')
    expect(route.query.get('q')).toBe('なもり')
    expect(route.query.get('year')).toBe('2011')
  })

  it('从 GitHub Pages 子目录直接打开时还原站内路径', async () => {
    vi.stubEnv('BASE_URL', '/namoridane/')
    vi.resetModules()
    const { currentPath, siteHref } = await import('../src/lib/router')
    const pathname = siteHref('/archive/')
    expect(pathname).toBe('/namoridane/archive/')
    vi.stubGlobal('window', { location: { pathname, search: '?year=2011' } })
    expect(currentPath()).toBe('/archive/?year=2011')
  })

  it.each([
    ['zh', '作品档案'],
    ['ja', '作品アーカイブ'],
    ['en', 'Artwork archive'],
  ] as const)('导航、面包屑与分享标题使用 %s 文案', (locale, title) => {
    setLocale(locale)
    const meta = routeMeta('archive')
    expect(translate('shell.nav.archive')).toBe(title)
    expect(translate('shell.page.archive.title')).toBe(title)
    expect(meta.title).toBe(`${title} · ${translate('shell.siteTitle')}`)
    expect(meta.description).toContain('pixiv')
    expect(meta.url).toBe(`${SITE_URL}archive/`)
  })
})
