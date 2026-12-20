# Namori Diary

[English](README.md) · [中文](README.zh-CN.md) · [日本語](README.ja.md)

[Visit the site](https://payayakamo.github.io/namoridane/) · [Reader](https://payayakamo.github.io/namoridane/reader/) · [Diary calendar](https://payayakamo.github.io/namoridane/calendar/) · [Diary stats](https://payayakamo.github.io/namoridane/stats/)

A personal archive of **Namori’s** (なもり) drawings and writing. Find a *Yuru Yuri* diary page by date, follow an illustration back to its original post, or read how Namori chose what to draw each day.

| Collection | Size | Explore |
| --- | ---: | --- |
| [Diary gallery](https://payayakamo.github.io/namoridane/gallery/) | 1,037 pages | Browse by date, character or tag and open the original Instagram posts |
| [Other artwork](https://payayakamo.github.io/namoridane/archive/) | 2,217 images | Filter illustrations, comics and photos from seven sources in a paged grid or masonry layout |
| [Essays](https://payayakamo.github.io/namoridane/notes/) | 120 essays | Search Japanese and Chinese text, compare paragraphs and enlarge illustrations |

The diary spans 1,035 distinct dates. The repository contains 1,123 Instagram images. The public diary and its statistics exclude the 86 images identified as other work.

Built with React, TypeScript and Vite on GitHub Pages. The interface supports English, Japanese and Chinese. Colors follow the browser by default, with light and dark overrides. Open a diary card with Enter or Space to focus Close. Tab and Shift+Tab stay inside the dialog and Escape closes one layer at a time.

The public site is read-only and requires no account. The local admin build supports annotations, JSON import and export, and batch ZIP downloads.

## Essays

Start with [絵日記 (Illustrated diary)](https://payayakamo.github.io/namoridane/notes/nfbedebedff43/). Namori describes how she picked a character and turned an everyday observation into a diary scene.

The [catalogue](https://payayakamo.github.io/namoridane/notes/) covers April 6, 2024 to December 31, 2025. Filter by topic, year or month. Press `/` to search titles, paragraphs and captions. Read in Japanese, Chinese or both, use the arrow keys to move between essays, and press Escape to return to the catalogue. The browser remembers your language, font size and last reading position.

Each essay links to [Namori’s original post on note](https://note.com/namoridane). The Chinese translations and annotations are unofficial. All 120 covers and 178 inline illustrations are already included in the 2,217 images in Other artwork. Open an image from note there to jump to its essay.

**Japanese PDF editions** · [Original note links](https://payayakamo.github.io/namoridane/notes-data/namori-note.pdf) · [Bilingual site links](https://payayakamo.github.io/namoridane/notes-data/namori-web.pdf). Both contain all 120 essays in Japanese (144 A4 pages, about 66 MiB each). The second edition links each essay’s QR code and printed URL to its Japanese and Chinese reading page. The header still links to the original on note.

Regular builds read `public/notes-data/index.json`. To refresh the essays, update the artwork archive first, then run `python scripts/prepare-notes.py "../note_なもり"` with Python 3.10+. The script checks the local archive’s `.work/catalog.json`, `.work/images.json` and `译稿/*.json` against `public/art-media/index.json` for article order, sources and images.

To refresh the downloads, run `python scripts/prepare-note-pdfs.py "../note_なもり"` on the Windows book workstation with the original layout tools, fonts and `pypdf`. It checks the article IDs and page links and places both files in `public/notes-data/`. Commit the PDFs with the index when refreshing the collection. Normal site builds use these files directly.

## Links

- GitHub profile — <https://github.com/payayakamo>
- Site repository — <https://github.com/PayayaKamo/namoridane>
- Xiaohongshu · PayaYa — <https://xhslink.cn/o/AmThiRAG07o>
- Xiaohongshu · @PayayaKamo — <https://xhslink.cn/o/22fet2ONRIv>
- WeChat official account · @PayapayaYa — Hover over the link in the footer or on **About** to preview the QR code, or click or tap to enlarge it.

---

## Other artwork

[Open Other artwork](https://payayakamo.github.io/namoridane/archive/) to browse images from X, Threads, note, Pixiv, Twitpic, DrawTwit and Namori’s former website. Filter by source, year or type, or search captions, tags and post or artwork IDs. Try `20959870` or `渡せない`.

Some Pixiv posts are no longer available. Where possible, the details link to an archived page, index or republication. For [ゆるゆりスノボ](https://payayakamo.github.io/namoridane/archive/?site=Pixiv&q=7962984), a screenshot of the post shows the entire snowboard. The two close-ups follow the order in [the article that preserved them](https://news.gamme.com.tw/1465008).

Read two complete Pixiv collections in page order. [2016いろいろ2](https://payayakamo.github.io/namoridane/archive/?site=Pixiv&q=60703531) has 18 pages and [イカアイコンまとめ](https://payayakamo.github.io/namoridane/archive/?site=Pixiv&q=60703092) has 16. Each page identifies its source as an archived original or a preserved copy.

- **Choose a layout.** Select **Pages** for 36 images per page or **Masonry** for continuous scrolling. Your browser remembers the choice.
- **Read in sequence.** Choose **Read** above the filtered results, or open an image and choose **Read from here**. The reader keeps your filters and sort order. **Back to archive** returns you to the current image in the results.
- **Check the source.** Open an image to see related pages, source links and notes on estimated dates or reduced copies. Use the arrow keys to move and Esc to close. Undated entries appear last.
- **Play a clip.** Try [drawing from rough sketch to line art](https://payayakamo.github.io/namoridane/archive/?site=X&q=1184351130391760897&view=79205f43787a65961448). Open a video or animation in the gallery or reader and press play. The five videos play once and the five animated GIFs loop. Their covers count once in the archive total.

Archive entries stay separate from the diary calendar, reviews and statistics. Files with identical SHA-256 digests or identical large WebP previews share a single card with all their sources. The site serves the index, WebP previews (360 and 1120 pixels on the long edge) and MP4 files from `public/art-media/`. Playback does not require an X account.

To refresh the archive locally, run `python scripts/prepare-archive.py "<archive root>"` with Python 3.10+ and then `node scripts/build-archive.mjs`. The default root is the repository's parent directory. The importer reads the curated X and Threads indexes and the note reader. Local source paths stay in the ignored `.cache/` directory.

## Screenshots

All screenshots are taken from the running site (public build unless noted), not mockups.

| Home | Diary calendar |
| --- | --- |
| ![Home](docs/screenshots/home.jpg) | ![Diary calendar](docs/screenshots/calendar.webp) |

| Essay catalogue | Japanese and Chinese |
| --- | --- |
| ![Essay catalogue](docs/screenshots/notes.jpg) | ![Japanese and Chinese](docs/screenshots/essay.jpg) |

| Diary stats |
| --- |
| ![Diary stats](docs/screenshots/stats.jpg) |

| Other artwork · Masonry |
| --- |
| ![Other artwork · Masonry](docs/screenshots/archive.jpg) |

| Diary gallery | Detail (caption + original post) |
| --- | --- |
| ![Diary gallery](docs/screenshots/gallery.webp) | ![Detail](docs/screenshots/detail.webp) |

| Find by date | Reader |
| --- | --- |
| ![Find by date](docs/screenshots/datefind.webp) | ![Reader](docs/screenshots/reader.webp) |

| Diary characters | Diary storylines (public empty state) |
| --- | --- |
| ![Diary characters](docs/screenshots/characters.webp) | ![Diary storylines](docs/screenshots/storylines.webp) |

| Admin · data & write-back | Phone · home | Phone · diary calendar |
| --- | --- | --- |
| ![Admin data](docs/screenshots/admin-data.webp) | ![Mobile home](docs/screenshots/mobile-home.jpg) | ![Mobile diary calendar](docs/screenshots/mobile-calendar.webp) |

| Phone · Other artwork | Phone · Reader |
| --- | --- |
| ![Phone · Other artwork](docs/screenshots/mobile-archive.jpg) | ![Phone · Reader](docs/screenshots/mobile-reader.jpg) |

| Mobile catalogue | Mobile reading |
| --- | --- |
| ![Mobile catalogue](docs/screenshots/mobile-notes.jpg) | ![Mobile reading](docs/screenshots/mobile-essay.jpg) |

> The admin screenshot only shows the write-back panel: no notes, date drafts or local paths.

---

## Quick start

```bat
:: Windows one-click launcher (installs deps, builds the index, opens the browser on first run)
start.cmd
```

Or manually:

```bash
npm install
npm run dev          # build the index incrementally, then serve http://localhost:5173/
npm run lint         # ESLint over src/, scripts/ and tests/
npm run typecheck    # tsc -b
npm test             # Vitest run
npm run build:admin  # local admin app  -> dist/
npm run build:public # read-only public site -> dist/
npm run preview      # preview the last build
```

Use Node.js 20 to match the CI and deployment workflows.

The repository includes Instagram originals in `images/original/`, artwork previews and metadata in `public/art-media/`, and the bilingual essay index in `public/notes-data/index.json`. These files are enough to run the site locally.

### npm scripts

| Command | Purpose |
| --- | --- |
| `npm run data` | Scan originals; incrementally generate thumbnails, large images, `index.json` and seed data |
| `npm run data:force` | Rebuild every derivative, ignoring the cache |
| `npm run import -- "<dir>"` | Import a new image folder: hash dedupe, traceable naming, merged into `images/original/` |
| `npm run import:data -- <file.json> --target=public\|review` | Write an exported JSON back into `data/public.json` or `data/userdata.json` (validated, with backup) |
| `npm run ocr` | Optional Windows-only OCR that pre-fills date hints for the review page (`data/ocr.json`) |
| `npm run dev` | Run `data` then start the Vite dev server (admin mode) |
| `npm run lint` | ESLint over `src/`, `scripts/` and `tests/` |
| `npm run typecheck` | TypeScript project build (`tsc -b`) with no emit |
| `npm test` / `npm run test:watch` | Run the Vitest suite once or in watch mode |
| `npm run build:admin` | Admin build: `data` + type check + `vite build --mode admin` |
| `npm run build:public` | Build the public index and site, check types and generate static pages, sitemap and `404.html`. Then restore the local admin index. |
| `npm run purge` | Permanently delete files waiting in `images/_trash/` |
| `npm run preview` | Preview `dist/` |
| `npm run deploy` | `build:public` then push `dist/` to the `gh-pages` branch |

---

## Two builds, one codebase

`vite build` receives `--mode admin|public`; the mode is exposed as the compile-time constant `__APP_MODE__`.

| | `build:admin` | `build:public` |
| --- | --- | --- |
| Audience | You, locally | Visitors, on GitHub Pages |
| Review, manual dates, character tagging | Yes | No |
| Tag / character / translation editing | Yes | Read-only display |
| Storyline building (including shortcode builder) | Yes | Read-only reading |
| Collections, annotation import/export, excluded items, bulk edits and original-image ZIP downloads | Yes | No |
| Local JSON write-back | Dev server only | Not compiled in |
| Instagram images | All 1,123 images in the repository | 1,037 confirmed diary pages |
| Other artwork | 2,217 images from 7 sources | Same collection, counted separately from the diary |
| Essays | 120 essays in Japanese with Chinese translations | Same text, illustrations and translator’s notes |
| UI languages | Chinese / Japanese / English | Chinese / Japanese / English |
| Deep links | Dev-server fallback | Static HTML for each section, diary page and essay, plus `404.html` |
| Diary dates | Suggested dates available for review | Only confirmed diary dates are shown |

The build mode controls which views are available. Only the local development server supports writing changes back to the repository and moving originals to the trash.

Visitors can download individual diary pages from the detail view. **Other artwork** offers compressed previews with source links and a note on the date where available.

---

## Interface languages

All UI copy comes from message catalogs under `src/i18n/messages/` (Chinese, Japanese and English). The locale is resolved in this order: the saved `namori.locale` value, then `navigator.languages`, then a Chinese fallback. Switching updates `<html lang>` and the document title immediately and is remembered in `localStorage`; the full switch sits at the bottom of the sidebar, and the top bar offers a compact cycle for quick switching.

The Chinese UI shows 水母绘日记 as the site name, while the Japanese and English UIs show **Namori Diary**. Numbers and dates are formatted with `Intl` for the active locale, and the choice applies to both the admin app and the public site.

---

## URLs, static pages and SEO

The site uses the History API. Paths below are relative to the site root (`/namoridane/` on GitHub Pages).

- **Browse** — `/`, `/gallery/`, `/archive/`, `/notes/` and `/reader/`.
- **Explore the diary** — `/calendar/`, `/search/`, `/characters/`, `/storylines/` and `/stats/`.
- **Tools** — `/about/`. The admin app also includes `/tags`, `/character-tagging`, `/collections`, `/diary-review`, `/review` and `/data`.

Links shared in the old `#/item/<id>` or `#/gallery` form are rewritten in place with `history.replaceState` when opened (no extra history entry), and `href="#/…"` anchors are intercepted, so legacy links keep working.

In addition to the homepage, `npm run build:public` generates individual HTML files and sharing metadata for 10 sections, 1,037 diary pages (`/item/<id>/`) and 120 essays (`/notes/<key>/`). The build lists these URLs in `sitemap.xml` and provides `404.html` for client-side routes. Other artwork opens in the archive via `/archive/?view=<id>`.

---

## Publishing data to the public site

The following workflow publishes diary annotations to `data/public.json`. Artwork and essays use separate indexes in `public/art-media/` and `public/notes-data/`. Browser preferences and essay reading progress stay on the device.

### Option A — export and write back in the admin app

1. Open **Data & Settings** in the admin app.
2. **Export public data public.json** downloads a public-only file (browse data: images, captions, permalinks, public tags, confirmed dates, Xiaohongshu / WeChat links).
3. In the same page, **Write to data/public.json** stores it straight into the repository — available only in `npm run dev` (admin mode); the button and its dev-server endpoint are compiled out of production builds.
4. **Write review data** writes the full review store to `data/userdata.json`, which is gitignored and contains private notes.

Every write first copies the previous file to `.cache/data-backups/`, then validates the payload and writes atomically. Only files inside `data/` can be targeted; arbitrary paths are rejected.

### Option B — command line

```bash
npm run import:data -- "C:\Users\me\Downloads\public.json" --target=public
npm run import:data -- "C:\Users\me\Downloads\namori-diary-review.json" --target=review
```

Invalid or mismatched payloads fail loudly instead of overwriting the current file; a backup is created first.

`data/public.json` keeps only public fields. Notes, study notes and translation drafts are stripped, and only confirmed diary dates are exported. The 86 images reviewed as non-diary are kept in `excludedIds`, leaving 1,037 diary pages in the public Instagram index. The admin page shows **Unpublished changes** whenever local data is newer than the last export.

---

## Project layout

```
namoridane/
├─ images/
│  ├─ original/             # Instagram originals, extended by npm run import
│  └─ _trash/               # deleted originals waiting for purge (gitignored)
├─ data/
│  ├─ public.json           # published seed used by build:public (committed)
│  ├─ userdata.json         # full local review store (gitignored)
│  ├─ userdata.example.json # empty schema example for the admin seed
│  └─ ocr.json              # optional OCR output (committed, admin only)
├─ docs/screenshots/        # README screenshots (JPEG and WebP)
├─ public/
│  ├─ namori_icon.webp      # site icon (plus PNG 32/48/180/192 and ICO fallbacks)
│  ├─ characters/           # 512×512 placeholder avatars for preset characters
│  ├─ wechat-qr.webp        # WeChat official account QR code (About and footer)
│  ├─ art-media/            # Other artwork index, WebP previews and MP4 clips
│  ├─ notes-data/index.json # Bilingual essays, image IDs and translator’s notes
│  ├─ og-cover.jpg          # Open Graph cover image
│  ├─ robots.txt            # crawler rules
│  ├─ sitemap.xml           # base sitemap, rewritten during build:public
│  ├─ images/thumb/         # 480px WebP thumbnails (generated, gitignored)
│  ├─ images/large/         # 1400px WebP large images (generated, gitignored)
│  ├─ images/original/      # originals copied for download (generated, gitignored)
│  └─ data/index.json       # item index (generated, gitignored)
├─ scripts/
│  ├─ build-index.mjs       # originals → derivatives → index → seed
│  ├─ build-static-pages.mjs # Section, diary and essay HTML, SEO, sitemap, 404.html
│  ├─ prepare-notes.py      # Match offline texts to artwork and write the essay index
│  ├─ prepare-note-pdfs.py  # Prepare and verify both Japanese PDF editions
│  ├─ import-images.mjs     # incremental import for new image batches
│  ├─ import-data.mjs       # exported JSON → data/*.json (validated, backed up)
│  ├─ ocr-dates.mjs         # optional date OCR (Windows only)
│  └─ purge-trash.mjs       # permanently empty images/_trash
├─ src/
│  ├─ components/           # Layout / LocaleSwitch / SearchBar / ItemCard / pickers ...
│  ├─ i18n/                 # locale detection and zh / ja / en message catalogs
│  ├─ lib/                  # router, dates, filters, storage, publish, trash, canvas,
│  │                        # Search, streaming ZIP, SEO, notes.ts, diaryStats.ts
│  ├─ state/store.tsx       # global state + localStorage persistence
│  ├─ views/                # home, calendar, gallery, detail, review, date-find, characters,
│  │                        # archive, notes, reader, storylines, stats, data, search, about
│  ├─ styles.css
│  ├─ styles-notes.css
│  ├─ styles-stats.css
│  └─ styles-views.css
├─ tests/                   # Vitest tests for diary, artwork, essays, navigation and UI
├─ vite.config.ts           # dev-only middleware for local write-back
└─ .github/workflows/       # ci.yml (quality gate) and deploy.yml (Pages)
```

---

## Features

| Module | Description |
| --- | --- |
| Brand & theme | Namori Diary uses `namori_icon.webp` with PNG/ICO fallbacks. The theme is applied before first paint and tracks browser changes in automatic mode. Manual preferences are saved in the current browser. |
| Interface languages | Complete Chinese / Japanese / English message catalogs; locale from the saved choice or the browser, switchable in the sidebar and via a compact top-bar cycle, remembered per browser; `<html lang>`, document title and `Intl` formatting follow |
| URLs & sharing | Copy a diary page or essay link directly. Static HTML includes canonical URLs, Open Graph and JSON-LD. Essays also include Japanese and Chinese text and inline images for readers without JavaScript. |
| Home | See separate counts for diary pages, artwork and essays, selected essays and a diary overview by year and tag. The daily pick matches today’s month and day across years, falling back to the latest confirmed diary page. |
| Diary calendar | Month grid with thumbnails; previous/next **year** buttons beside the title and `←` / `→` keys (ignored inside inputs); months are chosen with the picker below; sticky month title and stats line; continuous year tabs from the earliest data year to the current year; first visit auto-lands on a month that has content (same month in a closer year first, then the nearest month) while manual choices always win |
| Diary gallery | Browse by month, sort by diary or post date, and filter by tags or translation status. Admins can also filter by favourites or dates awaiting review, edit tags, characters, collections and storylines in bulk, and download originals in cancellable ZIP volumes of up to 100 images or 100 MB. |
| Diary details | View the full image, diary and post dates, caption, Instagram link, tags and available translations. Download the original or move to the next image. Admins can add notes, mark favourites and edit character tags. |
| Cast tagging (admin) | Reuses the `character` tag dimension: searchable chips, click to tag or untag, selected characters float to the top and stay highlighted, `↑`/`↓` + `Enter` keyboard support, create a new character inline; gallery multi-select can add or remove the same cast in bulk; character page stats update immediately |
| Diary characters | Browse by character, see appearance counts and recent entries. Admins can edit names and colours, choose from 17 preset avatars, crop an image or upload an avatar. |
| Other artwork | Filter by source, year, type and keyword. Browse pages or scroll continuously in a masonry layout. Each image retains its source links and date notes. |
| Essays | Filter by topic, year and month. Search Japanese and Chinese titles, paragraphs, captions and translated handwriting. Read either language or compare paragraphs, expand translator’s notes, zoom in on illustrations and adjust the text size. Continue from the last reading position or move between essays in the filtered results. |
| Reader | Switch between **Diary** and **Other works**. Read in sequence, enter full screen and use the arrow keys or swipe to turn pages. |
| Find by date | Enter `20241219`, `2024-12-19`, `12-19` or `12/19` in diary search, or select a day on the calendar. Results group entries by year and include links to the original posts. Share the filtered view by URL. Multi-select and suggested dates are available in the admin app. |
| Diary storylines | Read published storylines in sequence or slide by slide. Admins can create a storyline from shortcodes or Instagram links, check duplicates and missing entries, reorder images, and edit chapter notes, covers and tags. |
| Diary Review (admin) | Pending / diary / non-diary / all queues; large-image review; OCR candidates and crop preview; inferred date = publish date − 1 day; one-key confirm; `N` marks non-diary; `←`/`→` paging; progress and remaining count; export review JSON; `/diary-review` is a real URL |
| OCR (admin) | `npm run ocr` reads dates written on the page, writes `data/ocr.json`, and the review page shows up to three candidates with confidence; Windows-only, optional, limited to clear handwritten/printed dates |
| Diary search | Search captions, shortcodes, tags, characters, translations, dates and filenames with up to six keywords. Matches are highlighted, and recent searches can be cleared. Admins can also search their notes, study notes and collections. |
| Tags (admin) | Five built-in dimensions plus custom ones; create/edit/delete, colours, usage counts, batch tagging |
| Translations | Read published translations and filter by translation status. The admin app adds multilingual editing, OCR drafts and CSV/JSON import and export. |
| Collections (admin) | Named collections, multi-select add, drag reorder, cover, browse, export as md/json/csv |
| Study mode (admin) | Composition / palette / linework / expression notes, automatic palette, similar-image recommendations |
| Diary stats | Choose a year and open a month in the calendar from its bar. Counts distinguish pages from days with entries. See the month and year with the most pages, the longest streak and the longest gap. The daily average covers days with entries only. |
| Characters, tags and captions | Compare solo, pair and group appearances. Use the co-appearance matrix or relationship graph to find shared scenes and open a character’s first and latest appearances. Explore tag trends, caption lengths, frequent words and emoji. Date checks distinguish unconfirmed dates from missing dates and compare diary dates with post dates. |
| About & contact | About lists the version, build time, diary years, characters, tags, archive sources and totals for diary pages, artwork and essays. Both About and the footer link to GitHub and Xiaohongshu and show the WeChat QR code. |
| Data & Settings (admin) | Full annotation JSON export/import (merge or replace), review JSON, translation CSV/JSON, public seed export, **dev-only write-back**, storage usage readout, pending-cleanup list, reset, schema and shortcuts; when saving fails because storage is full, corrupt or unavailable, a banner explains what happened and offers **Export full annotation JSON** and **Retry save** |
| Phone layout | The bottom bar opens Home, Diary gallery, Other artwork, Essays and Reader. Open the menu for the calendar, diary search and other tools. |

### Keyboard shortcuts

| Key | Action |
| --- | --- |
| `←` / `→` | Previous or next image in detail and reader views, previous or next essay in the current results, or previous or next calendar year |
| `Page Up` / `Page Down` / `Home` / `End` | Previous, next, first or last image in the current reader selection |
| `Esc` | Close the detail view, dialog or mobile search panel. From an essay, return to the filtered list. |
| `/` | Focus search in the artwork archive or essay list. From an essay, open catalogue search. Elsewhere, focus diary search when available. |
| `↑` / `↓` | Move through search suggestions while the search box is open |
| `R` | Pick a random essay from the filtered catalogue or a random image from the archive or reader selection. On other diary pages, open a random diary entry. |
| `F` | Toggle a favourite in diary details or the diary reader (admin only) |
| `Enter` | Confirm and advance in the review page; add a shortcode or create a character in the pickers (admin) |
| `N` | Mark non-diary in the review page (admin) |
| `1` / `2` / `3` | Diary detail tabs for info, translation and study. Study is available only in the admin app. |
| `?` | Shortcut panel |

---

## Instagram image sources and file names

`scripts/build-index.mjs` resolves the source directory in this order:

1. CLI argument: `--src="D:\path\to\images"`
2. Environment variable: `NAMORI_SRC`
3. Repository archive: `images/original/` (created automatically when empty)

File names must be traceable:

```
YYYY-MM-DD-<11-char shortcode>[-n].jpg
unknown-<original-filename>.jpg
```

The date prefix is the Instagram **publish date** (`publishedAt`). Multi-image posts use a `-0 / -1 / …` suffix; the pipeline computes `postCount` and a stable `id`. The original Instagram caption is stored as `caption` and the post URL is derived from the shortcode.

### Date rules

- The publish date comes from the file name.
- The hand-written diary date on the page is **confirmed by a human**, never guessed silently.
- OCR can suggest up to three candidates with confidence, with the year inferred nearest to the publish date. OCR output is a hint, not a fact.
- If there is no usable OCR result, the review page pre-fills **publish date − 1 day** and labels it clearly as **Estimated** (crossing month and year boundaries correctly).
- Only confirmed diary dates are exported to `data/public.json`.

---

## Data schema

### 1. Item index — `public/data/index.json`

This example shows the generated Instagram index for the admin app. Other artwork uses `public/art-media/index.json`.

```jsonc
{
  "version": 9,
  "generatedAt": "2026-11-17T00:00:00.000Z",
  "datasetId": "…",
  "count": 1123,
  "years": { "2021": 258, "2022": 401, "2023": 155, "2024": 308, "2025": 1 },
  "items": [
    {
      "id": "2021-06-01-CPlLQUStuZq",
      "shortcode": "CPlLQUStuZq",
      "file": "2021-06-01-CPlLQUStuZq.jpg",
      "postIndex": 0,
      "postCount": 1,
      "category": "diary",                 // "diary" = confirmed diary page, "other" = reviewed as non-diary
      "includedInPublic": true,            // false for the 86 images reviewed as non-diary
      "publishedAt": "2021-06-01",
      "dateKnown": true,
      "inferredYear": 2021,
      "inferredMonth": 5,
      "inferredDay": 31,
      "caption": "#ゆるゆり活動日記 …",          // original Instagram caption, kept verbatim
      "thumb": "images/thumb/2021-06-01-CPlLQUStuZq.webp",
      "large": "images/large/2021-06-01-CPlLQUStuZq.webp",
      "original": "images/original/2021-06-01-CPlLQUStuZq.jpg",
      "w": 1080,
      "h": 1350,
      "color": "#e8dccb",
      "ocr": { "rawText": "5月31日", "candidates": [] },   // text read from the page, kept verbatim
      "suggestedDiaryDate": { "year": 2021, "month": 5, "day": 31 }
    }
  ]
}
```

`category` / `includedInPublic` come from the review conclusions in `data/public.json` (`excludedIds`): the admin build keeps all 1,123 Instagram images, while the public build filters out every item with `includedInPublic: false` and therefore indexes only the 1,037 confirmed diary pages.

In public mode, `inferred*`, `ocr` and `suggestedDiaryDate` are stripped; `caption` and `shortcode` stay so the detail page can show the original text and link.

### 2. User data v2 — `localStorage` / import-export

Storage key: `namori.diary.userdata.v2`. Full types: [`src/types.ts`](src/types.ts).

```jsonc
{
  "version": 2,
  "datasetId": "…",
  "dimensions": [{ "id": "character", "name": "People/Characters", "order": 0, "builtIn": true }],
  "tags": [{ "id": "t_xxx", "name": "Akaza Akari", "dimensionId": "character", "color": "#c96f4a" }],
  "characters": [{ "id": "t_xxx", "avatarItemId": "…", "avatarCrop": { "cx": 0.5, "cy": 0.5 } }],
  "collections": [{ "id": "c_xxx", "name": "Copy practice", "itemIds": ["…"] }],
  "storylines": [{
    "id": "story_xxx",
    "title": "A week in summer",
    "blocks": [
      { "id": "block_1", "type": "image", "itemId": "…" },
      { "id": "block_2", "type": "note", "text": "Chapter 2: rainy days" }
    ],
    "published": true
  }],
  "items": {
    "2021-06-01-CPlLQUStuZq": {
      "tags": ["t_xxx"],
      "favorite": true,
      "reviewed": true,
      "excluded": false,
      "note": "private note",
      "date": { "year": 2021, "month": 5, "day": 31, "confirmed": true, "source": "manual" },
      "study": { "composition": "", "palette": "", "memo": "" }
    }
  }
}
```

- Review state is `reviewed` + `excluded`: `false/false` pending, `true/false` confirmed diary, `true/true` confirmed non-diary.
- `deleted` removes an item from every view and from the published seed; the original file moves to `images/_trash/` first.
- `date.source`: `inferred`, `published` or `manual`. `confirmed` must be `true` for a date to appear on the public site.
- Cast tags are ordinary tags on the `character` dimension; there is no parallel cast table.

Sample values above are illustrative and translated; real stores keep whatever names you entered.

### 3. Essays — `public/notes-data/index.json`

Each of the 120 entries has a note `key`, source URL, publication date, topic, bilingual title, cover, ordered `blocks` and translator’s `notes`. Image blocks reference the same WebP files as the artwork archive. The 120 covers and 178 inline illustrations account for the 298 note images already included in the 2,217 artworks. The essays are counted separately from diary pages and artwork.

The browser remembers the reading language, text size and last reading position under `namori.notes.language`, `namori.notes.size` and `namori.notes.bookmark`.

### Dataset version and reset

`index.json` carries a `datasetId` derived from the sorted file list and byte sizes. When the id changes (new import, removed image), the app discards the previous annotation store and starts clean. **Data & Settings → Clear local annotations** resets annotations at any time. The public seed contains no `datasetId`; the public app binds it to the public index after loading.

---

## Incremental builds

- Cache: `.cache/images.json`; keys are `file:target-size:mtime`.
- Re-running `npm run data` reuses unchanged images and usually finishes in about a second.
- Force a rebuild with `npm run data:force`.
- Reviewing and annotating never touches the image archive; only adding or removing source files changes the index.

---

## Adding a new batch of images

```bash
npm run import -- "C:\path\to\new\images"
```

The script accepts both a plain image folder and an **Instagram saved-page directory**.

1. Recursively scans `.jpg` / `.jpeg`; page assets and PNG/WebP UI images are ignored.
2. Parses embedded page JSON, GraphQL responses and base64 `_DataURI` payloads for `shortcode`, `taken_at`, image URLs and the caption.
3. Dedupe uses the file content SHA-256. Files already present or duplicated within the batch are skipped.
4. Images without a recoverable date become `unknown-<shortcode>.jpg` and stay pending for manual date entry.
5. It only copies files; the source directory is never modified, and re-running the same folder is idempotent.

Then run `npm run data` (or a build) to produce derivatives and update the index.

---

## Reviewing diary dates (originals are never modified)

1. Open **Diary Review** (`/diary-review`) in the admin app; the old `#/diary-review` form is redirected automatically.
2. The page pre-fills an OCR suggestion when available, otherwise **publish date − 1 day** labelled **Estimated**.
3. Press `Enter` to confirm and jump to the next item; press `N` if the image is not a diary page; use `←` / `→` to page.
4. The progress line shows confirmed / total and the remaining count.
5. Export a review JSON for backup or restore; importing it updates only review state and confirmed dates.
6. Write the result back with **Write to data/public.json** / **Write review data** (dev) or `npm run import:data`.

Nothing in this flow crops, renames, overwrites or deletes originals.

---

## Deleting unrelated images

1. Use **Delete** on a detail page or in the gallery multi-selection.
2. Confirm the modal; the item disappears from all views and from the published seed, and the original moves to `images/_trash/`.
3. Use the toast **Undo** to restore it within a short window.
4. In **Data & Settings → Pending cleanup**, **Restore** individual items or **Run cleanup** to remove them permanently (`npm run purge` also works).

The public build contains no delete endpoint or delete code path.

---

## Quality gates

The same four commands run locally and in CI:

| Command | Checks |
| --- | --- |
| `npm run lint` | ESLint over the app, scripts and tests |
| `npm run typecheck` | TypeScript project build with no emit |
| `npm test` | Vitest checks diary, artwork and essay data, image references, date statistics, search, navigation, keyboard focus, layouts, themes, static pages and contact links. |
| `npm run build:public` | The exact deployable artifact, including data trimming, prerendered pages and the sitemap |

`.github/workflows/ci.yml` runs the sequence on every pull request and on pushes to non-`main` branches. `.github/workflows/deploy.yml` repeats it on `main` before uploading the Pages artifact, so a failing check blocks deployment.

---

## Deploying to GitHub Pages

Repository: <https://github.com/PayayaKamo/namoridane.git>

`vite.config.ts` sets the public base path to `/namoridane/` and the admin base to `/`. For a different Pages URL, update the public base path and the site URLs used in `scripts/build-static-pages.mjs`, `src/lib/seo.ts` and `index.html`.

`.github/workflows/deploy.yml` runs the checks, builds with `npm run build:public`, uploads `dist/` and deploys it with `actions/deploy-pages`. The artifact includes section, diary and essay HTML, artwork previews and indexes, `sitemap.xml`, `robots.txt` and `404.html`.

1. Repository **Settings → Pages → Build and deployment → Source** → **GitHub Actions**.
2. Push `main` and wait for the workflow.
3. Open <https://payayakamo.github.io/namoridane/>.

The public build uses `data/public.json`, `public/art-media/index.json` and `public/notes-data/index.json`. Text-only edits to essays need only the updated essay index. When images change, check the image IDs in both indexes and commit any new WebP previews. For video updates, check each source’s `clip` against the first 20 characters of the MP4 SHA-256 digest and commit the corresponding `v/<clip>.mp4` with both poster sizes.

---

## Notes and limitations

- OCR is optional and Windows-only (PowerShell WinRT, no extra dependencies). It is a review aid; the date is always confirmed by a human.
- Instagram comments are not scraped. The site never invents comments and leaves no empty comment section.
- The public diary uses confirmed diary dates. Other artwork can show post dates, historical index dates, upload dates or labelled estimates. Items with no known date appear last.
- The language is chosen per browser (`namori.locale`) or from the browser preference; there is no server-side negotiation.
- Annotations are limited by browser `localStorage`. The admin shows the current usage, warns when a save fails and offers a JSON backup, but large collections should be exported and cleared when needed.
- The public build totals about 580 MB. Other artwork uses about 181 MB for WebP images, MP4 clips and metadata. The two essay PDFs use about 139 MB together. The diary includes original images for download and WebP copies for browsing.

---

## Copyright

All illustrations belong to Namori. This repository is for personal browsing, study and drawing reference only. Do not use it commercially or redistribute the originals.

## License

The [MIT License](LICENSE) covers the source code only. Rights to illustrations, photos, essays and translations belong to their respective owners. Please do not redistribute original images.
