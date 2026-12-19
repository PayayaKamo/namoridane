import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it } from 'vitest'
import { SiteFooter } from '../src/components/SiteFooter'
import { WeChatLink } from '../src/components/ContactLinks'
import { getLocale, setLocale } from '../src/i18n/core'

const initialLocale = getLocale()
afterEach(() => {
  setLocale(initialLocale)
})

describe('站点页脚', () => {
  it('保留四个外部链接及其新窗口保护', () => {
    const footer = renderToStaticMarkup(createElement(SiteFooter))
    expect(footer).toContain('href="https://github.com/payayakamo"')
    expect(footer).toContain('href="https://github.com/PayayaKamo/namoridane"')
    expect(footer).toContain('href="https://xhslink.cn/o/AmThiRAG07o"')
    expect(footer).toContain('href="https://xhslink.cn/o/22fet2ONRIv"')
    expect(footer.match(/target="_blank" rel="noopener noreferrer"/g)).toHaveLength(4)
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
