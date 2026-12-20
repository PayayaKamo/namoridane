# 水母绘日记 · Namori Diary

[English](README.md) · [中文](README.zh-CN.md) · [日本語](README.ja.md)

[打开网站](https://payayakamo.github.io/namoridane/) · [顺序翻阅](https://payayakamo.github.io/namoridane/reader/) · [绘日记日历](https://payayakamo.github.io/namoridane/calendar/) · [绘日记统计](https://payayakamo.github.io/namoridane/stats/)

这是一个个人整理的なもり（Namori）作品站。可以按日期找一张《摇曳百合》绘日记，顺着出处看她在不同平台发表的画，或读读她自己写下的创作过程。

| 栏目 | 收录 | 可以这样逛 |
| --- | ---: | --- |
| [水母绘图库](https://payayakamo.github.io/namoridane/gallery/) | 1,037 张 | 按日期、角色和标签找画，查看 Instagram 原帖 |
| [其他作品档案](https://payayakamo.github.io/namoridane/archive/) | 2,217 张 | 从七个来源筛选插画、漫画和照片，切换分页或瀑布流 |
| [水母随笔](https://payayakamo.github.io/namoridane/notes/) | 120 篇 | 搜索中日文正文，逐段对照原文与译文，放大随文插图 |

绘日记覆盖 1,035 个不同日期。仓库中的 Instagram 归档共有 1,123 张，另有 86 张经核对不属于绘日记，已从公开站点的绘图库与统计中排除。

网站以 React、TypeScript 和 Vite 构建，部署在 GitHub Pages。界面支持中、日、英三种语言，默认跟随浏览器配色，也可固定为亮色或暗色。用 Enter 或空格打开绘日记详情后，焦点落在「关闭」上。Tab 和 Shift+Tab 在弹窗内循环，Esc 逐层退出。

公开站点只读，无需登录。标注、导入导出与批量打包原图在本地管理端使用。

## 水母随笔

推荐从[《绘日记》](https://payayakamo.github.io/namoridane/notes/nfbedebedff43/)读起。なもり在这篇随笔里聊了她如何选择当天的角色，又怎样把生活里的一件小事画进故事里。

[随笔目录](https://payayakamo.github.io/namoridane/notes/)收录了 2024 年 4 月 6 日至 2025 年 12 月 31 日间的文章。按主题或年月筛选，也能按 `/` 搜索标题、正文与图注。进入文章后，切换中文、日文或中日对照，用左右方向键翻篇，按 Esc 回到目录。浏览器会记住字号、阅读语言和上次阅读位置。

日文原文和插图来自[なもり的 note](https://note.com/namoridane)，每篇附原文链接。中文译文与译注由整理者提供，属于非官方翻译。120 张封面和 178 张文内插图已计入其他作品档案的 2,217 张图片。从档案中打开 note 配图也可以跳回相应文章。

**日文随笔集下载**　[note 原文链接版](https://payayakamo.github.io/namoridane/notes-data/namori-note.pdf) · [本站中日对照链接版](https://payayakamo.github.io/namoridane/notes-data/namori-web.pdf)。两版均收录 120 篇日文随笔，A4 共 144 页，每份约 66 MiB。新版篇末的网址和二维码直达本站对应的中日对照页，页眉仍可打开 note 原帖。

日常构建直接读取 `public/notes-data/index.json`。更新本地随笔时，先更新作品档案，再用 Python 3.10+ 执行 `python scripts/prepare-notes.py "../note_なもり"`。脚本读取归档的 `.work/catalog.json`、`.work/images.json` 和 `译稿/*.json`，对照 `public/art-media/index.json` 检查顺序、出处与图片。

更新下载文件时，在已配好原排版工具和字体的 Windows 电脑上安装 `pypdf`，执行 `python scripts/prepare-note-pdfs.py "../note_なもり"`。脚本核对文章编号和逐页链接，将两份 PDF 放入 `public/notes-data/`，更新后与索引一并提交。日常网站构建直接使用这些文件。

## 相关链接

- GitHub 主页 — <https://github.com/payayakamo>
- 站点仓库 — <https://github.com/PayayaKamo/namoridane>
- 小红书 · PayaYa — <https://xhslink.cn/o/AmThiRAG07o>
- 小红书 · @PayayaKamo — <https://xhslink.cn/o/22fet2ONRIv>
- 微信公众号 · @PayapayaYa — 在页脚或「关于」页悬停预览二维码，点击或轻触即可放大。

---

## 其他作品档案

[打开其他作品档案](https://payayakamo.github.io/namoridane/archive/)，可按来源、年份和类型筛选 X、Threads、note、Pixiv、Twitpic、DrawTwit 与旧个人站的图片，也可以搜索标题、标签、作品号或帖号。试试 `20959870` 或 `渡せない`。

部分 Pixiv 原帖已无法打开。详情中的「查看存档依据」会带你到可供核对的快照、索引或转载页。例如《[ゆるゆりスノボ](https://payayakamo.github.io/namoridane/archive/?site=Pixiv&q=7962984)》的全景保存在投稿页截图里，两张局部照片按[转载报道](https://news.gamme.com.tw/1465008)中的顺序排列。

两套 Pixiv 合集都能按原页序翻阅了。《[2016いろいろ2](https://payayakamo.github.io/namoridane/archive/?site=Pixiv&q=60703531)》共 18 页，《[イカアイコンまとめ](https://payayakamo.github.io/namoridane/archive/?site=Pixiv&q=60703092)》共 16 页。每页详情会注明来源是原图快照还是留存副本。

- **切换布局**。选择「固定分页」每页显示 36 张，或切换到「瀑布流」连续向下浏览。浏览器会记住选择。
- **顺序翻阅**。在筛选结果上方点「翻阅」，或打开一张图片点「从这里翻阅」。翻阅时保留筛选条件和排序，点「返回档案」可回到当前图片所在的位置。
- **核对出处**。打开图片可查看同帖配图、出处、日期依据和缩小版标记。方向键切换图片，Esc 关闭。日期不明的图片排在末尾。
- **看创作过程**。打开[从草稿到线稿](https://payayakamo.github.io/namoridane/archive/?site=X&q=1184351130391760897&view=79205f43787a65961448)，可以在详情或翻阅页直接播放。档案收录的 5 段视频单次播放，5 张动图循环播放。每个封面只计一次，播放文件不另计。

档案按来源分别统计。同一文件或大图预览完全相同的图片合并为一张卡片，保留所有出处。「绘日记日历」、日期审核和「绘日记统计」仅使用绘日记数据。站点从 `public/art-media/` 加载索引、长边最大为 360 和 1120 像素的 WebP 展示图及 MP4 文件，无需登录 X 即可播放。原始图片、推文语料和工作缓存保留在本地。

本地更新时，用 Python 3.10+ 运行 `python scripts/prepare-archive.py "<归档根目录>"`，再运行 `node scripts/build-archive.mjs`。根目录包含三个归档文件夹，默认取仓库上一级。仅从正式索引及 note 阅读页选图，跳过明确标注的他人配图。按源文件 SHA-256 去重，再合并展示图字节相同的条目，保留每个来源和页码。带本机路径的中间文件只保留在被忽略的 `.cache/`。

## 界面截图

以下截图均由实际运行的站点截取（除注明外为公开端构建），不是示意图。

| 首页 | 绘日记日历 |
| --- | --- |
| ![首页](docs/screenshots/home.jpg) | ![绘日记日历](docs/screenshots/calendar.webp) |

| 水母随笔目录 | 中日对照阅读 |
| --- | --- |
| ![水母随笔目录](docs/screenshots/notes.jpg) | ![中日对照阅读](docs/screenshots/essay.jpg) |

| 绘日记统计 |
| --- |
| ![绘日记统计](docs/screenshots/stats.jpg) |

| 其他作品档案 · 瀑布流 |
| --- |
| ![其他作品档案 · 瀑布流](docs/screenshots/archive.jpg) |

| 水母绘图库 | 详情（原文案 + 原帖） |
| --- | --- |
| ![水母绘图库](docs/screenshots/gallery.webp) | ![详情](docs/screenshots/detail.webp) |

| 按日期查 | 翻阅 |
| --- | --- |
| ![按日期查](docs/screenshots/datefind.webp) | ![翻阅](docs/screenshots/reader.webp) |

| 绘日记角色图鉴 | 绘日记故事线（公开端空状态） |
| --- | --- |
| ![绘日记角色图鉴](docs/screenshots/characters.webp) | ![绘日记故事线](docs/screenshots/storylines.webp) |

| 管理端 · 数据与本地写回 | 手机 · 首页 | 手机 · 绘日记日历 |
| --- | --- | --- |
| ![管理端数据页](docs/screenshots/admin-data.webp) | ![手机首页](docs/screenshots/mobile-home.jpg) | ![手机绘日记日历](docs/screenshots/mobile-calendar.webp) |

| 手机 · 其他作品档案 | 手机 · 翻阅 |
| --- | --- |
| ![手机 · 其他作品档案](docs/screenshots/mobile-archive.jpg) | ![手机 · 翻阅](docs/screenshots/mobile-reader.jpg) |

| 手机随笔目录 | 手机对照阅读 |
| --- | --- |
| ![手机随笔目录](docs/screenshots/mobile-notes.jpg) | ![手机对照阅读](docs/screenshots/mobile-essay.jpg) |

> 管理端截图只保留写回面板，不含备注、日期校对草稿或本地路径。

---

## 快速开始

```bat
:: Windows 一键启动（首次会安装依赖、生成索引并打开浏览器）
start.cmd
```

或手动：

```bash
npm install
npm run dev          # 增量生成索引后启动 http://localhost:5173/
npm run lint         # ESLint 检查 src/、scripts/ 与 tests/
npm run typecheck    # tsc -b
npm test             # Vitest 运行
npm run build:admin  # 本地管理端 -> dist/
npm run build:public # 只读公开端 -> dist/
npm run preview      # 预览上一次构建
```

项目的持续集成与部署工作流均使用 Node.js 20。

仓库已包含 `images/original/` 中的 Instagram 原图、`public/art-media/` 中的其他作品索引与预览图，以及 `public/notes-data/index.json` 中的双语随笔。启动站点无需重新导入。

### npm 脚本

| 命令 | 用途 |
| --- | --- |
| `npm run data` | 扫描原图，增量生成缩略图、大图、`index.json` 与种子数据 |
| `npm run data:force` | 忽略缓存，重建全部派生文件 |
| `npm run import -- "<dir>"` | 导入新图片目录：哈希去重、可追溯命名，合并进 `images/original/` |
| `npm run import:data -- <file.json> --target=public\|review` | 把导出的 JSON 反向写入 `data/public.json` 或 `data/userdata.json`（校验 + 备份） |
| `npm run ocr` | 可选的 Windows 专用 OCR，为审核页预填日期线索（`data/ocr.json`） |
| `npm run dev` | 先跑 `data`，再启动 Vite 开发服务器（管理端） |
| `npm run lint` | 用 ESLint 检查 `src/`、`scripts/` 与 `tests/` |
| `npm run typecheck` | TypeScript 项目检查（`tsc -b`，不产出文件） |
| `npm test` / `npm run test:watch` | 用 Vitest 运行全部测试，或在文件变化时自动重跑 |
| `npm run build:admin` | 管理端构建：`data` + 类型检查 + `vite build --mode admin` |
| `npm run build:public` | 生成公开索引，检查类型，构建站点并生成静态页、站点地图和 `404.html`。最后恢复本地管理端索引。 |
| `npm run purge` | 永久删除 `images/_trash/` 里等待清理的原图 |
| `npm run preview` | 预览 `dist/` |
| `npm run deploy` | `build:public` 后把 `dist/` 推到 `gh-pages` 分支 |

---

## 两档构建，一套代码

`vite build` 接收 `--mode admin|public`，模式以编译期常量 `__APP_MODE__` 暴露。

| | `build:admin` | `build:public` |
| --- | --- | --- |
| 面向 | 本地自用 | GitHub Pages 访客 |
| 审核、手动日期、角色标注 | 有 | 无 |
| 标签 / 角色 / 翻译编辑 | 有 | 只读展示 |
| 故事线搭建（含 shortcode 建线） | 有 | 只读阅读 |
| 合集、标注导入导出、排除区、批量编辑和原图 ZIP 下载 | 有 | 无 |
| 本地 JSON 写回 | 仅 dev server | 不参与编译 |
| Instagram 图片 | 仓库内全部 1,123 张 | 已确认绘日记 1,037 张 |
| 其他作品档案 | 7 个来源，共 2,217 张 | 同样收录 2,217 张，与绘日记分开统计 |
| 水母随笔 | 120 篇日文随笔与中文译文 | 同样提供双语正文、配图和译注 |
| 界面语言 | 中文 / 日文 / 英文 | 中文 / 日文 / 英文 |
| 深链 | dev server 回退 | 各栏目、每张绘日记和每篇随笔均有独立 HTML，另有 `404.html` |
| 绘日记日期 | 显示推测日期供审核 | 只展示已确认的日记日期 |

构建模式决定可用的页面。将数据写回仓库、把原图移入回收站等操作仅在本地开发服务器上可用。

访客可以在绘日记详情页下载单张原图。其他作品档案提供压缩预览图和出处链接，并在有记录时标注日期依据。

---

## 界面语言

所有界面文案都来自 `src/i18n/messages/` 下的中文、日文、英文词条。语言按以下顺序确定：已保存的 `namori.locale`，其次 `navigator.languages`，最后回退到中文。切换语言会立即更新 `<html lang>` 与页面标题，并写入 `localStorage`；侧栏底部是完整切换器，顶栏提供一个紧凑的循环切换。

中文界面站名为「水母绘日记」，日文与英文界面统一显示 **Namori Diary**。数字与日期按当前语言用 `Intl` 格式化，管理端与公开端共用同一套语言选择。

---

## 网址、静态页面与 SEO

站点使用 History API 导航。下列路径均相对于站点根目录，GitHub Pages 上的根目录是 `/namoridane/`。

- **浏览** 包含首页 `/`、`/gallery/`、`/archive/`、`/notes/` 和 `/reader/`。
- **绘日记专属** 包含 `/calendar/`、`/search/`、`/characters/`、`/storylines/` 和 `/stats/`。
- **工具** 中可打开 `/about/`。管理端另有 `/tags`、`/character-tagging`、`/collections`、`/diary-review`、`/review` 和 `/data`。

旧的 `#/item/<id>`、`#/gallery` 等链接在打开时会用 `history.replaceState` 原地改写成新地址（不新增历史记录），页面内的 `href="#/…"` 也会被接管，因此旧分享链接继续可用。

除首页外，`npm run build:public` 还为 10 个栏目、1,037 张绘日记（`/item/<id>/`）和 120 篇随笔（`/notes/<key>/`）生成独立 HTML 和分享元数据。`sitemap.xml` 收录这些网址，`404.html` 供浏览器路由接管。其他作品通过 `/archive/?view=<id>` 在档案页打开详情。

---

## 发布数据到公开站

以下流程将绘日记的公开标注写入 `data/public.json`。其他作品和随笔分别使用 `public/art-media/` 与 `public/notes-data/` 下的独立索引。浏览器偏好与随笔阅读进度只保存在本地。

### 方式 A：管理端导出 + 写回

1. 打开管理端 **数据与设置**。
2. 点 **导出发布数据 public.json** 导出仅含公开内容的文件（图片、文案、permalink、公开标签、已确认日期、小红书 / 公众号链接）。
3. 在同一页点 **写入 data/public.json**，直接写进仓库——仅在 `npm run dev`（管理端）下可用；正式构建里按钮和 dev 接口都会被编译掉。
4. **写入审核数据** 把完整审核数据写入 `data/userdata.json`（已被 gitignore，含私有内容）。

每次写入都会先把旧文件备份到 `.cache/data-backups/`，校验载荷后原子写入；只允许写 `data/` 目录内的目标文件，任意路径会被拒绝。

### 方式 B：命令行

```bash
npm run import:data -- "C:\Users\me\Downloads\public.json" --target=public
npm run import:data -- "C:\Users\me\Downloads\namori-diary-review.json" --target=review
```

非法或不匹配的数据会直接报错，不会覆盖现有文件；写入前同样会备份。

`data/public.json` 只保留公开字段：备注、拆解笔记、翻译草稿都会被裁剪，日期也只导出已确认项。86 张确认为非绘日记的图片会记入 `excludedIds`，公开的 Instagram 索引保留 1,037 张绘日记。本地数据比上次导出新时，管理端会显示 **有未发布的修改**。

---

## 目录结构

```
namoridane/
├─ images/
│  ├─ original/             # Instagram 原图（npm run import 增量导入）
│  └─ _trash/               # 已删除、等待清理的原图（gitignored）
├─ data/
│  ├─ public.json           # build:public 使用的发布种子（已提交）
│  ├─ userdata.json         # 完整本地审核数据（gitignored）
│  ├─ userdata.example.json # 管理端种子用的空 schema 示例
│  └─ ocr.json              # 可选 OCR 输出（已提交，仅管理端）
├─ docs/screenshots/        # README 使用的站点截图（JPEG 和 WebP）
├─ public/
│  ├─ namori_icon.webp      # 站点图标（另有 PNG 32/48/180/192 与 ICO 回退）
│  ├─ characters/           # 预置角色的 512×512 头像占位
│  ├─ wechat-qr.webp        # 微信公众号二维码（关于页和页脚）
│  ├─ art-media/            # 其他作品档案索引、WebP 展示图和 MP4 视频
│  ├─ notes-data/index.json # 双语随笔、配图 ID 与译注
│  ├─ og-cover.jpg          # Open Graph 封面图
│  ├─ robots.txt            # 爬虫规则
│  ├─ sitemap.xml           # 基础 sitemap，build:public 时重写
│  ├─ images/thumb/         # 480px WebP 缩略图（生成，gitignored）
│  ├─ images/large/         # 1400px WebP 大图（生成，gitignored）
│  ├─ images/original/      # 供下载的原图副本（生成，gitignored）
│  └─ data/index.json       # 条目索引（生成，gitignored）
├─ scripts/
│  ├─ build-index.mjs       # 原图 → 派生图 → 索引 → 种子
│  ├─ build-static-pages.mjs # 栏目、绘日记和随笔 HTML、元数据、站点地图、404.html
│  ├─ prepare-notes.py      # 校验离线原文、译稿与配图，生成随笔索引
│  ├─ prepare-note-pdfs.py  # 生成并核对两份日文 PDF
│  ├─ import-images.mjs     # 新图片批次的增量导入
│  ├─ import-data.mjs       # 导出 JSON → data/*.json（校验 + 备份）
│  ├─ ocr-dates.mjs         # 可选日期 OCR（仅 Windows）
│  └─ purge-trash.mjs       # 永久清空 images/_trash
├─ src/
│  ├─ components/           # Layout / LocaleSwitch / SearchBar / ItemCard / 各种选择器
│  ├─ i18n/                 # 语言检测与中 / 日 / 英文词条
│  ├─ lib/                  # router、dates、filtering、storage、publish、trash、canvas、
│  │                        # 搜索、流式 ZIP、SEO、notes.ts、diaryStats.ts
│  ├─ state/store.tsx       # 全局状态 + localStorage 持久化
│  ├─ views/                # home、calendar、gallery、detail、review、date-find、characters、
│  │                        # archive、notes、reader、storylines、stats、data、search、about
│  ├─ styles.css
│  ├─ styles-notes.css
│  ├─ styles-stats.css
│  └─ styles-views.css
├─ tests/                   # 绘日记、其他作品、随笔、导航与界面测试（Vitest）
├─ vite.config.ts           # 本地写回用的 dev 专用中间件
└─ .github/workflows/       # ci.yml（质量闸门）与 deploy.yml（Pages）
```

---

## 功能

| 模块 | 说明 |
| --- | --- |
| 品牌与主题 | 「水母绘日记 / Namori Diary」使用 `namori_icon.webp` 和 PNG/ICO 备用图标。主题在首屏绘制前确定。自动模式实时跟随浏览器，手动偏好保存在当前浏览器中 |
| 界面语言 | 完整的中 / 日 / 英文词条；语言取自保存的选择或浏览器偏好，可在侧栏切换、也可用顶栏的紧凑循环切换，按浏览器记住；`<html lang>`、页面标题与 `Intl` 格式随之变化 |
| 网址与分享 | 绘日记和随笔均可复制独立链接。静态 HTML 包含 canonical、Open Graph 与 JSON-LD。未启用 JavaScript 时，随笔页仍可阅读日中双语正文和查看插图。 |
| 首页 | 分别列出绘日记、其他作品和随笔的数量，展示随笔选读与绘日记年度、标签概览。每日一图优先选取往年同月同日的绘日记，若没有则显示最近一张已确认的绘日记。 |
| 绘日记日历 | 带缩略图的月网格；标题两侧上/下年按钮与 `←` / `→` 切换年份（月份由下方选择器负责，输入框聚焦时不拦截）；月份标题与统计行吸顶；从最早数据年到当前年的连续年份选项卡；首次进入自动定位到有内容的月份（优先同月份的最近年份，其次最近月份），用户手动选择后不再自动跳转 |
| 水母绘图库 | 瀑布流按月分组，可按日记日期或发布日期排序，按标签、翻译状态筛选。管理端还可筛选收藏或待校对图片，批量整理标签、人物、合集和故事线，分卷下载原图 ZIP。每卷最多 100 张或 100 MB，支持取消。 |
| 绘日记详情 | 查看大图、日记日期与发布日期、原文案、原帖链接、标签及已发布的翻译。可逐张切换和下载原图。管理端还可填写备注、收藏和标注出场人物。 |
| 出场人物标注（管理端） | 复用 `character` 标签维度：可搜索芯片，点选即标记、再点取消，已选排前并高亮，支持 `↑`/`↓` + `Enter`，可就地新建角色；图库多选可批量添加 / 移除同一组角色；角色页出场统计实时更新 |
| 绘日记角色图鉴 | 按角色查看出场次数和最近出场的绘日记。管理端支持编辑名称和颜色，使用 17 个预置头像，或裁剪、上传自定义头像。 |
| 其他作品档案 | 按来源、年份、类型和关键词筛选。可选固定分页或连续瀑布流，保留各图出处和日期依据。 |
| 水母随笔 | 按主题、年份和月份筛选，搜索日中标题、正文、图注和手写文字译文。可单独阅读日文或中文，也可逐段对照、展开译注、放大配图和调整字号。支持从上次位置续读，或在筛选结果中逐篇翻阅。 |
| 翻阅 | 在「绘日记」与「其他作品」间切换，可全屏顺序浏览。用左右方向键或滑动翻页。 |
| 按日期查 | 在绘日记搜索框输入 `20241219`、`2024-12-19`、`12-19` 或 `12/19`，也可直接点选日历中的日期。结果按年份分组，附原帖链接，支持分享筛选后的网址。管理端还支持多选和查看推测日期。 |
| 绘日记故事线 | 可连续阅读或逐张翻阅已发布的故事线。管理端可通过 shortcode 或 Instagram 链接创建故事线，检查重复和未匹配的条目，调整顺序并编辑章节备注、封面和标签。 |
| 绘日记审核（管理端） | 待审 / 绘日记 / 非绘日记 / 全部 队列；大图审核；OCR 候选与裁切预览；推断日期 = 发布日 − 1 天；一键确认；`N` 标非绘日记；`←`/`→` 翻页；进度与剩余数；导出审核 JSON；`/diary-review` 是真实地址 |
| OCR（管理端） | `npm run ocr` 识别画面上的手写日期并写入 `data/ocr.json`，审核页展示最多三个候选与置信度；仅 Windows、可选，只对清晰的日期文字有效 |
| 绘日记搜索 | 按文案、shortcode、标签、角色、翻译、日期和文件名搜索。最多输入 6 个关键词，支持模糊匹配、命中高亮及清空搜索记录。管理端还可检索备注、拆解笔记和合集。 |
| 标签（管理端） | 五个内置维度 + 自定义维度；增删改、颜色、使用计数、批量打标签 |
| 翻译 | 查看已发布的翻译，按翻译状态筛选。管理端另有多语言翻译编辑、OCR 草稿校对和 CSV/JSON 导入导出。 |
| 合集（管理端） | 命名合集、多选加入、拖拽排序、封面、浏览、导出 md/json/csv |
| 临摹拆解（管理端） | 构图 / 配色 / 线条 / 表情备注，自动取色，相似图推荐 |
| 绘日记统计 | 选择年份后可点击月度柱形打开当月日历。分别统计张数与有记录的天数，展示收录最多的月份和年份、最长连续天数与最长无记录时段。日均张数只按有记录的日期计算。 |
| 角色、标签与文案 | 查看单人、两两组合和多人同框，在共现矩阵与关系图中查找同框作品，跳转到角色首次和最近一次出场的绘日记。可按年比较标签，查看文案长度、高频词与表情符号。日期统计区分已确认、推测和缺失日期，并比较日记日期与发布日期。 |
| 关于与联系 | 关于页显示版本、构建时间、绘日记年份、角色与标签数量、档案来源数，以及绘日记、其他作品与随笔各自的收录量。关于页和页脚均有 GitHub、小红书链接与公众号二维码。 |
| 数据与设置（管理端） | 完整标注 JSON 导入导出（合并或替换）、审核 JSON、翻译 CSV/JSON、发布种子导出、**仅 dev 的本地写回**、本地存储用量、待清理列表、重置、schema 与快捷键；当存储已满、损坏或不可用时，横幅会说明原因并提供 **导出完整标注 JSON** 与 **重试保存** |
| 手机导航 | 底栏依次为首页、水母绘、其他作品、随笔与翻阅。日历、绘日记搜索和其他功能可从菜单进入。 |

### 键盘快捷键

| 按键 | 作用 |
| --- | --- |
| `←` / `→` | 在详情或翻阅中切换图片，在随笔中按筛选顺序切换文章，在日历中切换年份 |
| `Page Up` / `Page Down` / `Home` / `End` | 在当前翻阅范围内跳至上一张、下一张、第一张或最后一张 |
| `Esc` | 关闭详情、弹窗或手机搜索面板。在随笔正文中返回筛选后的目录。 |
| `/` | 聚焦作品档案或随笔目录的搜索框。在随笔正文中打开目录搜索。其他页面有绘日记搜索框时聚焦该框。 |
| `↑` / `↓` | 搜索框展开时在候选间上下移动 |
| `R` | 在随笔目录中随机选一篇，在档案或翻阅中随机选一张，均遵循当前筛选范围。其他绘日记页面随机抽取绘日记。 |
| `F` | 在绘日记详情或翻阅时切换收藏状态（仅管理端） |
| `Enter` | 审核页确认并前进；选择器中按输入新建或添加（管理端） |
| `N` | 审核页标记为非绘日记（管理端） |
| `1` / `2` / `3` | 在绘日记详情中切换信息、翻译、拆解。拆解仅管理端可用。 |
| `?` | 快捷键面板 |

---

## Instagram 图片来源与命名

`scripts/build-index.mjs` 按以下顺序解析来源目录：

1. 命令行参数：`--src="D:\path\to\images"`
2. 环境变量：`NAMORI_SRC`
3. 仓库归档：`images/original/`（为空时自动创建）

文件名必须可追溯：

```
YYYY-MM-DD-<11 位 shortcode>[-n].jpg
unknown-<原始文件名>.jpg
```

前缀是 Instagram **发布日**（`publishedAt`）。多图帖子用 `-0 / -1 / …` 后缀，流水线会计算 `postCount` 和稳定的 `id`；原文案存为 `caption`，原帖链接由 shortcode 推导。

### 日期规则

- 发布日来自文件名。
- 画面上的手写日记日期必须由人工确认，不会被静默猜测。
- OCR 最多给出三个带置信度的候选，年份按最接近发布日推断；OCR 只是线索，不是事实。
- 没有可用 OCR 结果时，审核页预填 **发布日 − 1 天** 并标注 **推测**（跨月、跨年会正确进位）。
- `data/public.json` 只导出已确认的绘日记日期。

---

## 数据结构

### 1. 条目索引 — `public/data/index.json`

下例为管理端生成的 Instagram 索引。其他作品档案使用独立的 `public/art-media/index.json`。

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
      "category": "diary",                 // diary = 已确认绘日记，other = 已确认为非绘日记
      "includedInPublic": true,            // 86 张非绘日记为 false
      "publishedAt": "2021-06-01",
      "dateKnown": true,
      "inferredYear": 2021,
      "inferredMonth": 5,
      "inferredDay": 31,
      "caption": "#ゆるゆり活動日記 …",
      "thumb": "images/thumb/2021-06-01-CPlLQUStuZq.webp",
      "large": "images/large/2021-06-01-CPlLQUStuZq.webp",
      "original": "images/original/2021-06-01-CPlLQUStuZq.jpg",
      "w": 1080,
      "h": 1350,
      "color": "#e8dccb",
      "ocr": { "rawText": "5月31日", "candidates": [] },
      "suggestedDiaryDate": { "year": 2021, "month": 5, "day": 31 }
    }
  ]
}
```

`category` / `includedInPublic` 来自 `data/public.json` 的审核结论（`excludedIds`）：Instagram 索引在管理端保留全部 1,123 条，公开端构建会过滤掉所有 `includedInPublic: false` 的条目，因此只索引 1,037 张已确认绘日记。

公开模式下会剥离 `inferred*`、`ocr`、`suggestedDiaryDate`，但保留 `caption` 与 `shortcode`，供详情页显示原文案与原帖。

### 2. 用户数据 v2 — `localStorage` / 导入导出

存储键：`namori.diary.userdata.v2`。完整类型见 [`src/types.ts`](src/types.ts)。

```jsonc
{
  "version": 2,
  "datasetId": "…",
  "dimensions": [{ "id": "character", "name": "人物/角色", "order": 0, "builtIn": true }],
  "tags": [{ "id": "t_xxx", "name": "赤座灯里", "dimensionId": "character", "color": "#c96f4a" }],
  "characters": [{ "id": "t_xxx", "avatarItemId": "…", "avatarCrop": { "cx": 0.5, "cy": 0.5 } }],
  "collections": [{ "id": "c_xxx", "name": "临摹参考", "itemIds": ["…"] }],
  "storylines": [{
    "id": "story_xxx",
    "title": "夏日的一周",
    "blocks": [
      { "id": "block_1", "type": "image", "itemId": "…" },
      { "id": "block_2", "type": "note", "text": "第二章：雨天" }
    ],
    "published": true
  }],
  "items": {
    "2021-06-01-CPlLQUStuZq": {
      "tags": ["t_xxx"],
      "favorite": true,
      "reviewed": true,
      "excluded": false,
      "note": "私有备注",
      "date": { "year": 2021, "month": 5, "day": 31, "confirmed": true, "source": "manual" },
      "study": { "composition": "", "palette": "", "memo": "" }
    }
  }
}
```

- 审核状态由 `reviewed` + `excluded` 组合：`false/false` 待审、`true/false` 确认绘日记、`true/true` 确认非绘日记。
- `deleted` 会让条目从所有视图和发布种子中消失，原图先移入 `images/_trash/`。
- `date.source` 取值 `inferred` / `published` / `manual`；只有 `confirmed: true` 才会出现在公开端。
- 出场人物就是 `character` 维度上的普通标签，没有并行的第二套数据。

以上示例值仅作示意，实际数据以你自己录入的名称为准。

### 3. 水母随笔 — `public/notes-data/index.json`

120 篇随笔各自保留 note 文章编号 `key`、原文链接、发布日期、主题、双语标题、封面、按原文顺序排列的正文与插图 `blocks`、译注 `notes`。配图引用作品档案中的 WebP 文件。120 张封面与 178 张正文配图正是其他作品档案 2,217 张中来自 note 的 298 张。随笔单独按篇计数。

浏览器用 `namori.notes.language`、`namori.notes.size` 和 `namori.notes.bookmark` 记录阅读语言、字号与上次阅读位置。

### 数据集版本与重置

`index.json` 带有基于文件列表与字节数计算的 `datasetId`。当 id 变化（新导入、删除图片）时，应用会丢弃旧标注并重新开始。**数据与设置 → 清空本地标注** 可随时重置。发布种子不含 `datasetId`，公开端加载后与公开索引绑定。

---

## 增量构建

- 缓存：`.cache/images.json`，键为 `file:target-size:mtime`。
- 再次运行 `npm run data` 会复用未变图片，通常一秒内完成。
- 用 `npm run data:force` 强制重建。
- 审核与标注不会改动图片归档，只有增删源文件才会改变索引。

---

## 新增一批图片

```bash
npm run import -- "C:\path\to\new\images"
```

脚本同时支持普通图片目录和 **Instagram 保存页目录**。

1. 递归扫描 `.jpg` / `.jpeg`，忽略页面资源与 PNG/WebP 界面图。
2. 解析内嵌页面 JSON、GraphQL 响应与 base64 `_DataURI` 中的 `shortcode`、`taken_at`、图片地址与文案。
3. 去重使用文件内容 SHA-256；已存在或批内重复的文件会跳过。
4. 无法恢复日期的图片命名为 `unknown-<shortcode>.jpg`，留在待审队列等待人工填日期。
5. 只复制文件，不修改源目录；重复导入同一目录是幂等的。

然后运行 `npm run data`（或直接构建）生成派生图并更新索引。

---

## 审核绘日记日期（原图永不修改）

1. 在管理端打开 **绘日记审核**（`/diary-review`）；旧的 `#/diary-review` 会自动改写。
2. 有 OCR 结果时预填候选，否则预填 **发布日 − 1 天** 并标注 **推测**。
3. 按 `Enter` 确认并跳到下一张；按 `N` 标记为非绘日记；用 `←` / `→` 翻页。
4. 进度行显示 已确认 / 总数 与剩余数。
5. 可导出审核 JSON 备份或恢复；导入只更新审核状态与确认日期。
6. 用 **写入 data/public.json** / **写入审核数据**（dev）或 `npm run import:data` 回写结果。

整个流程不会裁剪、改名、覆盖或删除原图。

---

## 删除无关图片

1. 在详情页或图库多选中点 **删除**。
2. 确认弹窗后，条目立刻从所有视图和发布种子中消失，原图移入 `images/_trash/`。
3. 短时间内的 **撤销** 提示可以把原图恢复回来。
4. 在 **数据与设置 → 待清理原图** 中逐条 **恢复**，或 **执行清理** 永久删除（也可运行 `npm run purge`）。

公开端构建不包含删除接口或删除代码路径。

---

## 质量闸门

以下四条命令在本地与 CI 中完全一致：

| 命令 | 检查内容 |
| --- | --- |
| `npm run lint` | 用 ESLint 检查应用、脚本与测试 |
| `npm run typecheck` | TypeScript 项目检查（不产出文件） |
| `npm test` | Vitest 覆盖绘日记、档案和随笔数据、图文关联、日期统计、搜索、导航、键盘焦点、布局、主题、静态页与联系链接。 |
| `npm run build:public` | 与实际部署完全一致的产物，含数据裁剪、预渲染页面与 sitemap |

`.github/workflows/ci.yml` 会在每个 Pull Request 以及非 `main` 分支的推送时运行上述流程；`.github/workflows/deploy.yml` 在 `main` 上再跑一遍后才上传 Pages 产物，任何一步失败都会阻止部署。

---

## 部署到 GitHub Pages

仓库：<https://github.com/PayayaKamo/namoridane.git>

`vite.config.ts` 的公开端基础路径为 `/namoridane/`，管理端为 `/`。若部署到其他地址，请同步检查公开端基础路径及 `scripts/build-static-pages.mjs`、`src/lib/seo.ts`、`index.html` 中的站点地址。

`.github/workflows/deploy.yml` 完成检查后运行 `npm run build:public`，上传 `dist/`，并通过 `actions/deploy-pages` 发布。部署产物包含栏目、绘日记和随笔的独立 HTML、作品预览图与索引、`sitemap.xml`、`robots.txt` 和 `404.html`。

1. 仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。
2. 推送 `main` 并等待工作流完成。
3. 打开 <https://payayakamo.github.io/namoridane/>。

公开构建读取 `data/public.json`、`public/art-media/index.json` 和 `public/notes-data/index.json`。只改随笔文字时只需提交更新后的随笔索引。若配图有变动，请核对两份索引中的图片 ID，并一并提交新增的 WebP 文件。更新视频时，核对来源的 `clip` 是否为 MP4 文件 SHA-256 的前 20 位，将 `v/<clip>.mp4` 和两种尺寸的封面一并提交。

---

## 说明与限制

- OCR 可选且仅支持 Windows（PowerShell WinRT，无额外依赖），只是审核辅助，日期始终由人工确认。
- Instagram 评论没有抓取，站点不会伪造评论，也不会留下空评论区。
- 公开绘日记采用已确认的日记日期。其他作品档案使用发布日期、历史索引日期或上传日期，推算日期会单独标注，日期不明的图片排在末尾。
- 语言按浏览器选择（`namori.locale`）或浏览器偏好决定，没有服务端语言协商。
- 标注数据受浏览器 `localStorage` 容量限制。管理端会显示当前用量，保存失败时提示并提供 JSON 备份；数据较多时应及时导出并清理。
- 公开构建约 580 MB。其他作品档案的 WebP、MP4 和索引约占 181 MB，两份随笔 PDF 共约 139 MB。绘日记保留可下载的原图和便于浏览的 WebP 展示图。

---

## 版权

所有插画版权归 Namori 所有。本仓库仅用于个人浏览、学习与临摹参考，请勿商用或二次分发原图。

## 许可

[MIT 许可证](LICENSE) 仅适用于本仓库的源代码。插画、照片、随笔原文及译文的版权归各自权利人所有，请勿再分发原图。
