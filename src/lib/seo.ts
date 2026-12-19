import type { NoteArticle } from './notes'
import type { DiaryItem, EffectiveDate } from '../types'
import type { Route as AppRoute, RouteName } from './router'
import { getLocale, localeTag, translate, type MessageKey } from '../i18n/core'

export const SITE_URL = 'https://payayakamo.github.io/namoridane/'
export const SITE_NAME = '水母绘日记 · Namori Diary'
export const OG_COVER = `${SITE_URL}og-cover.jpg`

interface PageMeta {
  title: string
  description: string
}

const descriptions: Partial<Record<RouteName, MessageKey>> = {
  gallery: 'lib.seo.description.gallery',
  archive: 'shell.page.archive.description',
  notes: 'shell.page.notes.description',
  calendar: 'lib.seo.description.calendar',
  reader: 'lib.seo.description.reader',
  search: 'lib.seo.description.search',
  characters: 'lib.seo.description.characters',
  storylines: 'lib.seo.description.storylines',
  stats: 'lib.seo.description.stats',
  about: 'lib.seo.description.about',
  datefind: 'lib.seo.description.datefind',
  collections: 'lib.seo.description.collections',
  tags: 'lib.seo.description.tags',
}

// 只为已生成独立静态页面的栏目设置专属规范地址。
const staticPages = new Set<RouteName>([
  'gallery',
  'archive',
  'notes',
  'calendar',
  'reader',
  'search',
  'characters',
  'storylines',
  'stats',
  'about',
])

function ensureMeta(kind: 'name' | 'property', key: string): HTMLMetaElement {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${kind}="${key}"]`)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(kind, key)
    document.head.appendChild(element)
  }
  return element
}

function setMeta(kind: 'name' | 'property', key: string, value: string): void {
  ensureMeta(kind, key).setAttribute('content', value)
}

function setCanonical(url: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!link) {
    link = document.createElement('link')
    link.rel = 'canonical'
    document.head.appendChild(link)
  }
  link.href = url
}

// 复用静态页面的脚本节点，站内跳转后移除上一页的结构化数据。
function setPageJsonLd(payload: unknown | null): void {
  const id = 'page-seo-jsonld'
  const existing = document.getElementById(id)
  if (!payload) {
    existing?.remove()
    return
  }
  const script = (existing as HTMLScriptElement | null) ?? document.createElement('script')
  script.id = id
  script.type = 'application/ld+json'
  script.textContent = JSON.stringify(payload)
  if (!existing) document.head.appendChild(script)
}

export function routeMeta(name: RouteName): PageMeta & { url: string } {
  const site = translate('shell.siteTitle')
  const description = descriptions[name]
  return {
    title: description
      ? `${translate(`shell.page.${name}.title`)} · ${site}`
      : `${translate('home.hero.title')} · ${translate('shell.brandSub')}`,
    description: translate(description ?? 'lib.seo.description.home'),
    url: staticPages.has(name) ? `${SITE_URL}${name}/` : SITE_URL,
  }
}

function setSiteMeta(): void {
  setMeta('property', 'og:site_name', translate('shell.siteTitle'))
  setMeta('property', 'og:locale', localeTag().replace('-', '_'))
}

/** 路由级标题、描述与分享卡（作品详情由 GalleryView 单独覆盖） */
export function applyRouteSeo(route: AppRoute): void {
  if (route.name === 'item' || (route.name === 'notes' && route.param)) return
  const meta = routeMeta(route.name)
  const { url } = meta
  const imageAlt = translate('lib.seo.coverAlt')
  setSiteMeta()
  document.title = meta.title
  setMeta('name', 'description', meta.description)
  setMeta('property', 'og:type', 'website')
  setMeta('property', 'og:title', meta.title)
  setMeta('property', 'og:description', meta.description)
  setMeta('property', 'og:url', url)
  setMeta('property', 'og:image', OG_COVER)
  setMeta('property', 'og:image:type', 'image/jpeg')
  setMeta('property', 'og:image:width', '1200')
  setMeta('property', 'og:image:height', '630')
  setMeta('property', 'og:image:alt', imageAlt)
  setMeta('name', 'twitter:title', meta.title)
  setMeta('name', 'twitter:description', meta.description)
  setMeta('name', 'twitter:image', OG_COVER)
  setMeta('name', 'twitter:image:alt', imageAlt)
  setCanonical(url)
  setPageJsonLd(
    url === SITE_URL
      ? null
      : {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          '@id': `${url}#webpage`,
          url,
          name: meta.title,
          description: meta.description,
          inLanguage: localeTag(),
          isPartOf: { '@id': `${SITE_URL}#website` },
        },
  )
}

function captionSnippet(caption: string | null): string {
  if (!caption) return ''
  const text = caption.replace(/\s+/g, ' ').trim()
  return text.length > 100 ? `${text.slice(0, 100)}…` : text
}

/** 单张作品的独立地址与分享卡信息 */
export function applyItemSeo(
  item: DiaryItem,
  date: EffectiveDate | null,
  tagNames: string[],
): void {
  const url = `${SITE_URL}item/${encodeURIComponent(item.id)}/`
  const image = `${SITE_URL}${item.original}`
  const iso = date?.iso || item.publishedAt
  const site = translate('shell.siteName')
  const title = iso
    ? translate('lib.seo.itemTitle', { date: iso, site })
    : translate('lib.seo.itemTitleNoDate', { site })
  const english = getLocale() === 'en'
  const dateLabel = iso ? (english ? ` (${iso})` : `（${iso}）`) : ''
  const tags = tagNames.slice(0, 4).join(english ? ', ' : '、')
  const imageAlt = translate('lib.seo.itemAlt', { date: dateLabel })
  const description =
    translate('lib.seo.itemIntro', { date: dateLabel }) +
    (tags ? translate('lib.seo.itemTags', { tags }) : '') +
    (captionSnippet(item.caption) || translate('lib.seo.itemFallback'))

  setSiteMeta()
  document.title = title
  setMeta('name', 'description', description)
  setMeta('property', 'og:type', 'article')
  setMeta('property', 'og:title', title)
  setMeta('property', 'og:description', description)
  setMeta('property', 'og:url', url)
  setMeta('property', 'og:image', image)
  setMeta('property', 'og:image:type', 'image/jpeg')
  setMeta('property', 'og:image:width', String(item.w))
  setMeta('property', 'og:image:height', String(item.h))
  setMeta('property', 'og:image:alt', imageAlt)
  setMeta('name', 'twitter:title', title)
  setMeta('name', 'twitter:description', description)
  setMeta('name', 'twitter:image', image)
  setMeta('name', 'twitter:image:alt', imageAlt)
  setCanonical(url)

  setPageJsonLd({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ImageObject',
        '@id': `${url}#image`,
        url,
        contentUrl: image,
        thumbnailUrl: `${SITE_URL}${item.thumb}`,
        name: title,
        caption: description,
        datePublished: item.publishedAt || undefined,
        creator: {
          '@type': 'Person',
          name: 'Namori',
          sameAs: 'https://www.instagram.com/namoridane',
        },
        isPartOf: { '@id': `${SITE_URL}#website` },
        width: item.w,
        height: item.h,
        encodingFormat: 'image/jpeg',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: translate('shell.siteTitle'), item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: title, item: url },
        ],
      },
    ],
  })
}

export function applyNoteSeo(article: NoteArticle) {
  const lang = getLocale() === 'zh' ? 'zh' : 'ja'
  const title = article.title[lang] + ' · ' + translate('shell.nav.notes') + ' · Namori Diary'
  const description = captionSnippet(
    article.blocks.find((b) => b.type === 'p')?.[lang] || article.title[lang],
  )
  const url = SITE_URL + 'notes/' + article.key + '/'
  const image = SITE_URL + 'art-media/p/' + article.cover.id + '.webp'
  document.title = title
  setSiteMeta()
  setCanonical(url)
  setMeta('name', 'description', description)
  setMeta('property', 'og:type', 'article')
  setMeta('property', 'og:url', url)
  setMeta('property', 'og:image:type', 'image/webp')
  setMeta('property', 'og:image:width', String(article.cover.w))
  setMeta('property', 'og:image:height', String(article.cover.h))
  for (const [key, value] of Object.entries({
    title,
    description,
    image,
    'image:alt': article.title[lang],
  })) {
    setMeta('property', 'og:' + key, value)
    setMeta('name', 'twitter:' + key, value)
  }
  setPageJsonLd({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title[lang],
    datePublished: article.date,
    inLanguage: ['ja', 'zh-CN'],
    author: { '@type': 'Person', name: 'なもり', url: 'https://note.com/namoridane' },
    isBasedOn: article.url,
    url,
    image,
    description,
  })
}
