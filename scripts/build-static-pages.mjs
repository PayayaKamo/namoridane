/**
 * 公开构建的后处理：为每张作品、每篇随笔和主要页面生成独立的静态 HTML。
 *
 * GitHub Pages 没有服务端 rewrite，深链直接打开或刷新需要真实文件；
 * 同时把 title / description / canonical / OG / JSON-LD 写进 HTML，
 * 让不执行 JavaScript 的抓取器也能读到每张作品的信息。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const DIST = path.join(ROOT, 'dist')
const SITE_URL = 'https://payayakamo.github.io/namoridane/'
const COVER = `${SITE_URL}og-cover.jpg`

// 默认中文页与运行时三语栏目使用同一批公开路径，tests/router.test.ts 核对二者的标题、摘要与链接。
export const ROUTES = [
  {
    dir: 'gallery',
    title: '水母绘图库 · 水母绘日记 · Namori Diary',
    description:
      '按年月浏览 Namori 的「水母绘日记」，用角色和标签筛选插画，查看大图与 Instagram 原帖。',
  },
  {
    dir: 'archive',
    title: '其他作品档案 · 水母绘日记 · Namori Diary',
    description:
      '浏览 Namori（なもり）在 X、Pixiv、Threads 和 note 等平台发布的插画、漫画与照片，查看发布日期和原帖出处。',
  },
  {
    dir: 'notes',
    title: '水母随笔 · 水母绘日记 · Namori Diary',
    description: '阅读なもり在 note 发表的随笔，对照日文原文与中文译文，查看随文插图和译注。',
  },
  {
    dir: 'calendar',
    title: '绘日记日历 · 水母绘日记 · Namori Diary',
    description: '在日历上选择日期，看看 Namori 当天画了什么，也可以回顾往年同一天的绘日记。',
  },
  {
    dir: 'reader',
    title: '翻阅 · 水母绘日记 · Namori Diary',
    description: '按顺序翻阅 Namori 的「水母绘日记」和其他作品，逐张查看插画与照片。',
  },
  {
    dir: 'search',
    title: '绘日记搜索 · 水母绘日记 · Namori Diary',
    description: '通过关键词、日期、标签或角色查找 Namori 的「水母绘日记」。',
  },
  {
    dir: 'characters',
    title: '绘日记角色图鉴 · 水母绘日记 · Namori Diary',
    description: '看看哪些角色出现在「水母绘日记」中，按角色浏览相关插画。',
  },
  {
    dir: 'stats',
    title: '绘日记统计 · 水母绘日记 · Namori Diary',
    description: '查看「水母绘日记」的收录情况、年份分布和角色出场次数。',
  },
  {
    dir: 'storylines',
    title: '绘日记故事线 · 水母绘日记 · Namori Diary',
    description: '按主题和顺序重读相互关联的绘日记，看看 Namori 笔下的故事如何展开。',
  },
  {
    dir: 'about',
    title: '关于 · 水母绘日记 · Namori Diary',
    description: '了解水母绘日记网站、联系方式和项目版本。',
  },
]

const META_RE = (kind, key) =>
  new RegExp(`<meta\\s+${kind}="${escapeRegExp(key)}"[\\s\\S]*?/>`, 'i')

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function escapeXml(value) {
  return escapeHtml(value).replace(/'/g, '&apos;')
}

function replaceMeta(html, kind, key, value) {
  const tag = `<meta ${kind}="${key}" content="${escapeHtml(value)}" />`
  const re = META_RE(kind, key)
  if (re.test(html)) return html.replace(re, () => tag)
  return html.replace('</head>', () => `    ${tag}\n  </head>`)
}

function replaceHead(
  html,
  { title, description, url, image, imageAlt, imageWidth, imageHeight, type },
) {
  let next = html.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escapeHtml(title)}</title>`)
  next = replaceMeta(next, 'name', 'description', description)
  next = replaceMeta(next, 'property', 'og:type', type)
  next = replaceMeta(next, 'property', 'og:title', title)
  next = replaceMeta(next, 'property', 'og:description', description)
  next = replaceMeta(next, 'property', 'og:url', url)
  next = replaceMeta(next, 'property', 'og:image', image)
  next = replaceMeta(next, 'property', 'og:image:width', String(imageWidth))
  next = replaceMeta(next, 'property', 'og:image:height', String(imageHeight))
  next = replaceMeta(next, 'property', 'og:image:alt', imageAlt)
  next = replaceMeta(next, 'name', 'twitter:title', title)
  next = replaceMeta(next, 'name', 'twitter:description', description)
  next = replaceMeta(next, 'name', 'twitter:image', image)
  next = replaceMeta(next, 'name', 'twitter:image:alt', imageAlt)
  next = next.replace(
    /<link rel="canonical" href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${escapeHtml(url)}" />`,
  )
  return next
}

function replaceNoscript(html, content) {
  const re = /<noscript>[\s\S]*?<\/noscript>/i
  if (re.test(html)) return html.replace(re, () => `<noscript>${content}</noscript>`)
  return html.replace(
    '<div id="root"></div>',
    () => `<div id="root"></div>\n    <noscript>${content}</noscript>`,
  )
}

function insertJsonLd(html, payload) {
  const script = `<script type="application/ld+json" id="page-seo-jsonld">${JSON.stringify(payload).replace(/</g, '\\u003c')}</script>`
  return html.replace('</head>', () => `    ${script}\n  </head>`)
}

function dateIso(annotation, item) {
  if (!annotation?.date?.confirmed) return item.publishedAt || ''
  const { year, month, day } = annotation.date
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function captionSnippet(caption) {
  if (!caption) return ''
  const text = String(caption).replace(/\s+/g, ' ').trim()
  return text.length > 100 ? `${text.slice(0, 100)}…` : text
}

function writeFile(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, content)
}

export function renderRoute(template, route) {
  const url = `${SITE_URL}${route.dir}/`
  let page = replaceHead(template, {
    title: route.title,
    description: route.description,
    url,
    image: COVER,
    imageAlt: 'Namori「水母绘日记」插画拼贴',
    imageWidth: 1200,
    imageHeight: 630,
    type: 'website',
  })
  page = replaceNoscript(
    page,
    `<h1>${escapeHtml(route.title)}</h1><p>${escapeHtml(route.description)}</p><p>本站浏览需要启用 JavaScript。</p>`,
  )
  return insertJsonLd(page, {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: route.title,
    description: route.description,
    inLanguage: 'zh-CN',
    isPartOf: { '@id': `${SITE_URL}#website` },
  })
}

export function renderEssay(template, article) {
  const { title, date, url: original, cover, blocks } = article
  const url = SITE_URL + 'notes/' + article.key + '/'
  const imageUrl = (asset) => SITE_URL + 'art-media/p/' + asset.id + '.webp'
  const image = imageUrl(cover)
  const description = captionSnippet(blocks.find((block) => block.type === 'p')?.zh || title.zh)
  let page = replaceHead(template, {
    title: title.zh + ' · 水母随笔 · Namori Diary',
    description,
    url,
    image,
    imageAlt: title.zh,
    imageWidth: cover.w,
    imageHeight: cover.h,
    type: 'article',
  })
  page = replaceMeta(page, 'property', 'og:image:type', 'image/webp')
  const body = blocks
    .map((block) => {
      const picture =
        block.type === 'image'
          ? '<img loading="lazy" style="max-width:100%" src="' +
            escapeHtml(imageUrl(block)) +
            '" alt="' +
            escapeHtml(block.zh || block.ja) +
            '" />'
          : ''
      return (
        picture + '<p lang="ja">' + escapeHtml(block.ja) + '</p><p>' + escapeHtml(block.zh) + '</p>'
      )
    })
    .join('')
  page = replaceNoscript(
    page,
    '<article><h1>' +
      escapeHtml(title.zh) +
      '</h1><h2 lang="ja">' +
      escapeHtml(title.ja) +
      '</h2>' +
      '<p>なもり · ' +
      escapeHtml(date) +
      ' · <a href="' +
      escapeHtml(original) +
      '">note 原文</a> · 中文为非官方译文</p>' +
      body +
      '</article>',
  )
  return insertJsonLd(page, {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title.zh,
    description,
    datePublished: date,
    inLanguage: ['ja', 'zh-CN'],
    author: { '@type': 'Person', name: 'なもり', url: 'https://note.com/namoridane' },
    isBasedOn: original,
    url,
    image,
  })
}

function main() {
  const templatePath = path.join(DIST, 'index.html')
  const indexPath = path.join(DIST, 'data', 'index.json')
  if (!fs.existsSync(templatePath) || !fs.existsSync(indexPath)) {
    throw new Error('找不到 dist/index.html 或 dist/data/index.json，请先执行公开构建')
  }

  const template = fs.readFileSync(templatePath, 'utf8')
  const index = JSON.parse(fs.readFileSync(indexPath, 'utf8'))
  const seedPath = path.join(DIST, 'data', 'userdata.seed.json')
  const seed = fs.existsSync(seedPath)
    ? JSON.parse(fs.readFileSync(seedPath, 'utf8'))
    : { items: {}, tags: [] }
  const tags = new Map((seed.tags ?? []).map((tag) => [tag.id, tag.name]))
  const annotations = seed.items ?? {}

  const items = Array.isArray(index.items) ? index.items : []
  const generatedAt = new Date().toISOString().slice(0, 10)

  // 主要页面
  for (const route of ROUTES) {
    const page = renderRoute(template, route)
    writeFile(path.join(DIST, route.dir, 'index.html'), page)
  }

  const essays = JSON.parse(fs.readFileSync(path.join(DIST, 'notes-data', 'index.json'), 'utf8'))
  const keys = new Set()
  for (const article of essays) {
    if (!/^n[0-9a-f]{12}$/.test(article.key) || keys.has(article.key)) {
      throw new Error('随笔编号无效或重复 ' + article.key)
    }
    keys.add(article.key)
    writeFile(path.join(DIST, 'notes', article.key, 'index.html'), renderEssay(template, article))
  }

  // 每张作品的独立页面
  for (const item of items) {
    const url = `${SITE_URL}item/${encodeURIComponent(item.id)}/`
    const annotation = annotations[item.id]
    const iso = dateIso(annotation, item)
    const tagNames = (annotation?.tags ?? []).flatMap((id) => (tags.has(id) ? [tags.get(id)] : []))
    const title = iso ? `Namori 绘日记 ${iso} · 水母绘日记` : 'Namori 绘日记 · 水母绘日记'
    const image = `${SITE_URL}${item.original}`
    const thumb = `${SITE_URL}${item.thumb}`
    const snippet = captionSnippet(item.caption)
    const dateLabel = iso ? `（${iso}）` : ''
    const imageAlt = `Namori「水母绘日记」${dateLabel}插画`
    const description = `Namori 的「水母绘日记」${dateLabel}。${
      tagNames.length ? `相关标签有${tagNames.slice(0, 4).join('、')}。` : ''
    }${snippet || '查看大图和 Instagram 原帖。'}`

    let page = replaceHead(template, {
      title,
      description,
      url,
      image,
      imageAlt,
      imageWidth: item.w,
      imageHeight: item.h,
      type: 'article',
    })
    page = replaceNoscript(
      page,
      `<h1>${escapeHtml(title)}</h1><p>${escapeHtml(description)}</p>` +
        `<p><img src="${escapeHtml(thumb)}" alt="${escapeHtml(imageAlt)}" /></p>` +
        `<p>收录于 <a href="${SITE_URL}">水母绘日记 · Namori Diary</a>` +
        (item.permalink ? ` · <a href="${escapeHtml(item.permalink)}">Instagram 原帖</a>` : '') +
        '</p><p>本站浏览需要启用 JavaScript。</p>',
    )
    page = insertJsonLd(page, {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'ImageObject',
          '@id': `${url}#image`,
          url,
          contentUrl: image,
          thumbnailUrl: thumb,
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
            { '@type': 'ListItem', position: 1, name: '水母绘日记 · Namori Diary', item: SITE_URL },
            { '@type': 'ListItem', position: 2, name: title, item: url },
          ],
        },
      ],
    })
    writeFile(path.join(DIST, 'item', item.id, 'index.html'), page)
  }

  // sitemap：首页 + 主要页面 + 每张作品
  const urls = [
    `<url><loc>${SITE_URL}</loc><lastmod>${generatedAt}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority>` +
      `<image:image><image:loc>${COVER}</image:loc><image:title>Namori 的绘日记与其他作品</image:title></image:image></url>`,
    ...ROUTES.map(
      (route) =>
        `<url><loc>${SITE_URL}${route.dir}/</loc><lastmod>${generatedAt}</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>`,
    ),
    ...essays.map(
      ({ key }) =>
        `<url><loc>${SITE_URL}notes/${key}/</loc><lastmod>${generatedAt}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>`,
    ),
    ...items.map((item) => {
      const annotation = annotations[item.id]
      const iso = dateIso(annotation, item)
      const title = iso ? `Namori 绘日记 ${iso}` : 'Namori 绘日记'
      return (
        `<url><loc>${SITE_URL}item/${encodeURIComponent(item.id)}/</loc><lastmod>${generatedAt}</lastmod><changefreq>monthly</changefreq><priority>0.6</priority>` +
        `<image:image><image:loc>${SITE_URL}${item.large}</image:loc>` +
        `<image:title>${escapeXml(title)}</image:title><image:caption>Namori「水母绘日记」插画</image:caption></image:image></url>`
      )
    }),
  ]
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
>
${urls.join('\n')}
</urlset>
`
  writeFile(path.join(DIST, 'sitemap.xml'), sitemap)

  // GitHub Pages 的未知路径回退：返回应用外壳，由客户端路由接管
  fs.copyFileSync(templatePath, path.join(DIST, '404.html'))

  console.log(
    `[pages] ${items.length} 个作品页、${essays.length} 篇随笔、${ROUTES.length} 个栏目页、sitemap 与 404.html 已生成`,
  )
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main()
