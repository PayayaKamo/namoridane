import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SiteFooter } from '../src/components/SiteFooter'
import { WeChatLink } from '../src/components/ContactLinks'
import { getLocale, setLocale } from '../src/i18n/core'
import { AboutView } from '../src/views/AboutView'

vi.mock('../src/state/store', () => ({ useStore: () => ({ items: [], tags: [] }) }))

const initialLocale = getLocale()
afterEach(() => {
  vi.unstubAllGlobals()
  setLocale(initialLocale)
})

describe('关于本站 · 找到我', () => {
  it.each([
    ['zh', 'PayaYa 2026 年度报告', '年报源码与绘日记报告'],
    ['ja', 'PayaYa 2026 年間レポート', 'レポートのソースコードと絵日記の振り返り'],
    ['en', 'PayaYa 2026 Annual Report', 'Report source code and diary highlights'],
  ] as const)('%s 年报链接同时出现在关于页与页脚', (locale, label, desc) => {
    setLocale(locale)
    vi.stubGlobal('__BUILD_TIME__', '2026-12-31T00:00:00Z')
    vi.stubGlobal('__APP_VERSION__', '1.0.0')
    for (const key of ['__ARCHIVE_COUNT__', '__NOTE_COUNT__', '__NOTE_IMAGE_COUNT__']) vi.stubGlobal(key, 0)
    const url = 'https://github.com/PayayaKamo/PayaYa-2026'
    const html = renderToStaticMarkup(createElement(AboutView))
    const cards = html.match(/<a class="about-link"[^>]*>.*?<\/a>/g) ?? []
    const reports = cards.filter((card) => card.includes(`href="${url}"`))
    expect(reports).toHaveLength(1)
    expect(reports[0]).toContain('target="_blank" rel="noopener noreferrer"')
    expect(reports[0]).toContain(label)
    expect(reports[0]).toContain(desc)
    expect(renderToStaticMarkup(createElement(SiteFooter))).toContain(url)
  })
})

describe('站点页脚', () => {
  it('保留原有四个外部链接并为年报链接提供相同的新窗口保护', () => {
    const footer = renderToStaticMarkup(createElement(SiteFooter))
    expect(footer).toContain('href="https://github.com/payayakamo"')
    expect(footer).toContain('href="https://github.com/PayayaKamo/namoridane"')
    expect(footer).toContain('href="https://xhslink.cn/o/AmThiRAG07o"')
    expect(footer).toContain('href="https://xhslink.cn/o/22fet2ONRIv"')
    expect(footer.match(/target="_blank" rel="noopener noreferrer"/g)).toHaveLength(5)
  })

  it.each([
    ['zh', '微信公众号 · @PayapayaYa'],
    ['ja', 'WeChat 公式アカウント · @PayapayaYa'],
    ['en', 'WeChat official account · @PayapayaYa'],
  ] as const)('%s 页脚和关于卡片使用同一公众号，未打开时不加载图片', (locale, label) => {
    setLocale(locale)
    const footer = renderToStaticMarkup(createElement(SiteFooter))
    const card = renderToStaticMarkup(createElement(WeChatLink, { card: true }))
    for (const html of [footer, card]) {
      expect(html).toContain(label)
      expect(html).toMatch(/<button[^>]*aria-haspopup="dialog"/)
      expect(html).not.toContain('wechat-qr.webp')
    }
  })
})
