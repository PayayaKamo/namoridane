export const noteTags = ['吃喝', '起居', '游戏', '读书观影', '闲想', '工作', '画画'] as const
export type NoteTag = (typeof noteTags)[number]
export type NoteLanguage = 'zh' | 'ja' | 'pair'

interface TextPair {
  ja: string
  zh: string
}
interface Asset {
  id: string
  w: number
  h: number
}

export interface NoteImage extends Asset, TextPair {
  type: 'image'
  handwriting?: string
  spaceBefore?: boolean
}
export interface NoteParagraph extends TextPair {
  type: 'p'
  links?: { label: string; url: string }[]
  spaceBefore?: boolean
}
export type NoteBlock = NoteImage | NoteParagraph
export interface NoteFootnote {
  term: string
  text: string
  url?: string
}
export interface NoteArticle {
  key: string
  index: number
  date: string
  url: string
  tag: NoteTag
  title: TextPair
  cover: Asset
  blocks: NoteBlock[]
  notes: NoteFootnote[]
}

// Only the catalogue filters follow a reader to another essay or back to the index.
export function notePath(
  key = '',
  params = new URLSearchParams(),
  changes: Record<string, string> = {},
) {
  const next = new URLSearchParams()
  for (const name of ['q', 'year', 'month', 'tag', 'order']) {
    const value = params.get(name)
    if (value) next.set(name, value)
  }
  for (const [name, value] of Object.entries(changes)) {
    if (value) next.set(name, value)
    else next.delete(name)
  }
  return (
    '/notes/' +
    (key ? encodeURIComponent(key) + '/' : '') +
    (next.size ? '?' + next.toString() : '')
  )
}

export function noteImageUrl(asset: Asset, large = false) {
  return import.meta.env.BASE_URL + 'art-media/' + (large ? 'p/' : 't/') + asset.id + '.webp'
}

const normalize = (text: string) => text.normalize('NFKC').toLowerCase()

export function prepareNotes(articles: NoteArticle[]) {
  return articles.map((article) => {
    const lines = article.blocks.flatMap((b) =>
      b.type === 'image' && b.handwriting ? [b.ja, b.zh, b.handwriting] : [b.ja, b.zh],
    )
    const content = normalize(
      [article.key, article.date, article.tag, article.title.ja, article.title.zh, ...lines].join(
        '\n',
      ),
    )
    return { article, content }
  })
}

export function filterNotes(index: ReturnType<typeof prepareNotes>, query: URLSearchParams) {
  const year = query.get('year'),
    month = query.get('month'),
    tag = query.get('tag')
  const words = normalize(query.get('q') ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  const ascending = query.get('order') === 'asc'
  return index
    .filter(
      ({ article: a, content }) =>
        (!year || a.date.slice(0, 4) === year) &&
        (!month || a.date.slice(5, 7) === month) &&
        (!tag || tag === a.tag) &&
        words.every((word) => content.includes(word)),
    )
    .map(({ article }) => article)
    .sort((a, b) => (ascending ? 1 : -1) * (a.date.localeCompare(b.date) || a.index - b.index))
}

// Show the matching paragraph or caption even when it is in the other language.
export function noteExcerpt(article: NoteArticle, lang: 'zh' | 'ja', query: string) {
  const words = normalize(query).trim().split(/\s+/).filter(Boolean)
  const first = article.blocks.find((b) => b.type === 'p')?.[lang] ?? ''
  if (words.length) {
    for (const b of article.blocks) {
      for (const language of [lang, lang === 'zh' ? 'ja' : 'zh'] as const) {
        const text = b[language] || ''
        const line = normalize(text)
        for (const word of words) {
          const index = line.indexOf(word)
          if (index < 0) continue
          return { lang: language, text: index > 10 ? '…' + text.slice(index - 10) : text }
        }
      }
      if (
        b.type === 'image' &&
        b.handwriting &&
        words.some((word) => normalize(b.handwriting!).includes(word))
      ) {
        return { lang: 'zh', text: b.handwriting }
      }
    }
  }
  return { lang, text: first }
}

export function translatorNotes(article: NoteArticle) {
  const annotations = new Map<number, NoteFootnote[]>()
  for (const note of article.notes) {
    const index = article.title.zh.includes(note.term)
      ? -1
      : article.blocks.findIndex((b) => b.zh.includes(note.term))
    annotations.set(index, [...(annotations.get(index) ?? []), note])
  }
  return annotations
}
