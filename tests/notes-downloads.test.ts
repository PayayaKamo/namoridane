import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it } from 'vitest'
import { getLocale, setLocale } from '../src/i18n/core'
import { NoteDownloads } from '../src/views/NotesView'

const initialLocale = getLocale()
afterEach(() => setLocale(initialLocale))

describe('日文随笔集下载', () => {
  it.each([
    ['zh', '日文', 'note 原文', '本站中日对照'],
    ['ja', '日本語', 'note リンク', '日中対訳'],
    ['en', 'Japanese', 'Links to note', 'Bilingual site links'],
  ] as const)('%s 提供两个可直接下载的日文版本，区分各自的链接目标', (locale, lang, note, web) => {
    setLocale(locale)
    const html = renderToStaticMarkup(createElement(NoteDownloads))
    expect(html).toContain(lang)
    const anchors = html.match(/<a\b[^>]*>.*?<\/a>/g) ?? []
    expect(anchors).toHaveLength(2)
    for (const [file, label] of [
      ['namori-note.pdf', note],
      ['namori-web.pdf', web],
    ]) {
      const link = anchors.find((a) => a.includes(`download="${file}"`))
      expect(link).toContain(`href="${import.meta.env.BASE_URL}notes-data/${file}"`)
      expect(link).toContain(label)
    }
  })
})
