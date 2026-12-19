import { readFileSync } from 'node:fs'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderEssay, renderRoute, ROUTES } from '../scripts/build-static-pages.mjs'
import { getLocale, setLocale, translate } from '../src/i18n/core'
import { navigate, parsePath, pathToUrl, type RouteName } from '../src/lib/router'
import { OG_COVER, routeMeta, SITE_URL } from '../src/lib/seo'

const initialLocale = getLocale()

afterEach(() => {
  setLocale(initialLocale)
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe('详情链接', () => {
  it('为作品与随笔详情目录补齐尾斜线，保留查询串', () => {
    expect(pathToUrl('/item/DC05eUaz17G')).toBe(pathToUrl('/item/DC05eUaz17G/'))
    expect(pathToUrl('/item/abc?from=gallery')).toMatch(/item\/abc\/\?from=gallery$/)
    expect(pathToUrl('/archive/?q=abc')).toMatch(/archive\/\?q=abc$/)
  })

  it('从随笔正文点导航返回目录时回到顶部，在目录中筛选时保持当前位置', () => {
    const scrollTo = vi.fn()
    const location = { pathname: pathToUrl('/notes/nfbedebedff43/'), search: '', hash: '' }
    vi.stubGlobal('window', { location, scrollTo, dispatchEvent: vi.fn() })
    vi.stubGlobal('history', { pushState: vi.fn(), replaceState: vi.fn() })
    vi.stubGlobal('PopStateEvent', Event)
    navigate('/notes/')
    expect(scrollTo).toHaveBeenCalledWith(0, 0)
    location.pathname = pathToUrl('/notes/')
    navigate('/notes/?year=2024', true)
    expect(scrollTo).toHaveBeenCalledTimes(1)
  })

  it('错误编码的作品编号不会导致应用无法启动', () => {
    expect(parsePath('/item/%FF/').param).toBe('%FF')
    expect(parsePath('/item/%41/').param).toBe('A')
  })
})

describe('其他作品档案入口', () => {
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
    ['zh', '其他作品档案'],
    ['ja', 'その他の作品'],
    ['en', 'Other artwork'],
  ] as const)('导航、面包屑与分享标题使用 %s 文案', (locale, title) => {
    setLocale(locale)
    const meta = routeMeta('archive')
    expect(translate('shell.nav.archive')).toBe(title)
    expect(translate('shell.page.archive.title')).toBe(title)
    expect(meta.title).toBe(`${title} · ${translate('shell.siteTitle')}`)
    expect(meta.description).toMatch(/pixiv/i)
    expect(meta.url).toBe(`${SITE_URL}archive/`)
  })
})

const template = readFileSync(new URL('../index.html', import.meta.url), 'utf8')

function checkShareCard(html: string, route: RouteName) {
  const { title, description, url } = routeMeta(route)
  expect(html).toContain(`<title>${title}</title>`)
  expect(html).toContain(`<link rel="canonical" href="${url}"`)
  const tags = Object.fromEntries(
    [...html.matchAll(/<meta\s+(?:name|property)="([^"]+)"\s+content="([^"]*)"/g)].map(
      ([, name, value]) => [name, value],
    ),
  )
  expect(tags).toMatchObject({
    description,
    'og:site_name': translate('shell.siteTitle'),
    'og:title': title,
    'og:description': description,
    'og:image': OG_COVER,
    'og:image:alt': translate('lib.seo.coverAlt'),
    'og:url': url,
    'twitter:title': title,
    'twitter:description': description,
    'twitter:image': OG_COVER,
    'twitter:image:alt': translate('lib.seo.coverAlt'),
  })
  const fallback = html.match(/<noscript>([\s\S]*?)<\/noscript>/)?.[1]
  expect(fallback).toContain(title)
  expect(fallback).toContain(description)
  const nodes = [
    ...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g),
  ]
    .map(([, json]) => JSON.parse(json))
    .flatMap((node) => node['@graph'] ?? node)
  expect(nodes).toContainEqual(expect.objectContaining({ url, name: title, description }))
}

describe('静态页面与分享卡片', () => {
  it('首页说明三类内容，并且不固化作品数量', () => {
    setLocale('zh')
    checkShareCard(template, 'home')
    for (const locale of ['zh', 'ja', 'en'] as const) {
      setLocale(locale)
      const home = routeMeta('home')
      expect(home.url).toBe(SITE_URL)
      for (const source of ['Instagram', 'X', 'Pixiv', 'note']) {
        expect(home.description).toContain(source)
      }
      expect(home.description).not.toMatch(/\d/)
    }
  })

  it('随笔直链保留出处、双语正文和站内封面', () => {
    const key = 'nfbedebedff43'
    expect(pathToUrl('/notes/' + key + '?year=2024')).toMatch(/notes\/nfbedebedff43\/\?year=2024$/)
    const article = {
      key,
      date: '2024-12-14',
      url: 'https://note.com/namoridane/n/' + key,
      title: { zh: '绘日记', ja: '絵日記' },
      cover: { id: 'cover', w: 800, h: 450 },
      blocks: [{ type: 'p', zh: '<文字> $&', ja: '絵を描く' }],
    }
    const html = renderEssay(template, article)
    expect(html).toContain('<title>绘日记 · 水母随笔 · Namori Diary</title>')
    expect(html).toContain(`<link rel="canonical" href="${SITE_URL}notes/${key}/"`)
    expect(html).toContain('property="og:image:type" content="image/webp"')
    expect(html).toContain(SITE_URL + 'art-media/p/cover.webp')
    expect(html).toContain('&lt;文字&gt; $&amp;')
    expect(html).toContain('<p lang="ja">絵を描く</p>')
    expect(html).toContain('"isBasedOn":"' + article.url + '"')
  })

  it('各栏目的静态标题、摘要和规范地址与站内跳转一致', () => {
    setLocale('zh')
    const expected = {
      gallery: '水母绘图库',
      archive: '其他作品档案',
      notes: '水母随笔',
      search: '绘日记搜索',
      stats: '绘日记统计',
      characters: '绘日记角色图鉴',
      calendar: '绘日记日历',
      storylines: '绘日记故事线',
      reader: '翻阅',
      about: '关于',
    }
    expect(ROUTES.map(({ dir }) => dir).sort()).toEqual(Object.keys(expected).sort())
    for (const route of ROUTES) {
      const name = route.dir as keyof typeof expected
      const meta = routeMeta(name)
      expect(meta.title).toBe(`${expected[name]} · ${translate('shell.siteTitle')}`)
      expect(meta.url).toBe(`${SITE_URL}${name}/`)
      checkShareCard(renderRoute(template, route), name)
    }
  })

  it.each(['zh', 'ja', 'en'] as const)('切换到 %s 时分享标题跟随页面标题', (locale) => {
    setLocale(locale)
    for (const route of ROUTES) {
      const name = route.dir as RouteName
      const meta = routeMeta(name)
      const title = translate(`shell.page.${name}.title`)
      expect(meta.title).toBe(`${title} · ${translate('shell.siteTitle')}`)
      expect(meta.description).not.toMatch(/^(?:lib|shell)\./)
    }
    expect(routeMeta('reader').description).toMatch(
      /绘日记.*其他作品|絵日記.*その他の作品|diary.*other works/,
    )
  })
})
