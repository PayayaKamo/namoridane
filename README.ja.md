# Namori Diary · なもり先生の絵日記とイラスト、エッセイ

[English](README.md) · [中文](README.zh-CN.md) · [日本語](README.ja.md)

[サイトを開く](https://payayakamo.github.io/namoridane/) · [めくる](https://payayakamo.github.io/namoridane/reader/) · [絵日記カレンダー](https://payayakamo.github.io/namoridane/calendar/) · [絵日記の統計](https://payayakamo.github.io/namoridane/stats/)

なもり先生の絵と文章を集めた個人アーカイブです。『ゆるゆり』の絵日記を日付から探したり、イラストの掲載元をたどったり、絵日記が生まれた背景を先生ご本人の文章で読んだりできます。

| コンテンツ | 収録数 | 楽しみ方 |
| --- | ---: | --- |
| [絵日記ギャラリー](https://payayakamo.github.io/namoridane/gallery/) | 1,037 枚 | 日付、キャラクター、タグで探して Instagram の投稿を開く |
| [その他の作品](https://payayakamo.github.io/namoridane/archive/) | 2,217 枚 | 7 つの掲載元からイラストや漫画、写真を絞り込み、ページ表示と連続表示を切り替える |
| [エッセイ](https://payayakamo.github.io/namoridane/notes/) | 120 本 | 日本語と中国語で本文を検索し、対訳を読みながら挿絵を拡大する |

絵日記は 1,035 日分あります。リポジトリにある Instagram の画像は計 1,123 枚で、絵日記以外の 86 枚は公開版の絵日記ギャラリーと統計の対象外です。

React、TypeScript、Vite で構築し、GitHub Pages で公開しています。画面は日本語、中国語、英語に対応しています。配色はブラウザーに合わせるほか、ライトまたはダークに固定できます。絵日記を Enter かスペースで開くと「閉じる」にフォーカスが移ります。Tab と Shift+Tab でダイアログ内を移動し、Esc で一つずつ閉じられます。

公開版は閲覧専用で、ログインは不要です。ローカル管理版では注釈の編集、JSON の入出力、原画の一括 ZIP ダウンロードもできます。

## エッセイ

まずは[「絵日記」](https://payayakamo.github.io/namoridane/notes/nfbedebedff43/)からどうぞ。その日に描くキャラクターの決め方や、日常の出来事を絵日記の題材にするまでの話が読めます。

[目次](https://payayakamo.github.io/namoridane/notes/)には 2024 年 4 月 6 日から 2025 年 12 月 31 日までの記事を収録しています。テーマや年月で絞り込んだり、`/` キーでタイトル、本文、キャプションを検索したりできます。原文、中国語訳、対訳を切り替え、左右の矢印キーで前後の記事に移動できます。Esc で目次に戻ります。文字サイズ、表示言語、前回の読書位置はブラウザーに保存されます。

各記事から[なもり先生の note](https://note.com/namoridane) の元記事を開けます。中国語訳と訳注は非公式です。表紙 120 枚と本文の挿絵 178 枚は「その他の作品」の 2,217 枚に含まれます。「その他の作品」の note 画像からも該当記事へ移動できます。

**日本語版 PDF**　[note リンク版](https://payayakamo.github.io/namoridane/notes-data/namori-note.pdf) · [日中対訳リンク版](https://payayakamo.github.io/namoridane/notes-data/namori-web.pdf)。いずれも日本語の全 120 編を収録しています（A4 判、全 144 ページ、各約 66 MiB）。日中対訳リンク版では、各編の末尾の URL と QR コードから当サイトの対訳ページへ、右上のリンクから note の原文へ移動できます。

通常のビルドでは `public/notes-data/index.json` を読み込みます。記事を更新する場合は、先に作品アーカイブを更新し、Python 3.10 以降で `python scripts/prepare-notes.py "../note_なもり"` を実行してください。ローカルの `.work/catalog.json`、`.work/images.json`、`译稿/*.json` を `public/art-media/index.json` と照合し、掲載順と出典、画像を確認します。

PDF を更新する場合は、元の組版ツールとフォントを用意した Windows 環境に `pypdf` を追加し、`python scripts/prepare-note-pdfs.py "../note_なもり"` を実行します。記事 ID と各ページのリンクを照合し、2 冊を `public/notes-data/` に保存します。更新後は索引と一緒にコミットしてください。通常のビルドでは保存済みのファイルを使います。

## リンク

- GitHub プロフィール — <https://github.com/payayakamo>
- サイトのリポジトリ — <https://github.com/PayayaKamo/namoridane>
- 小紅書（Xiaohongshu）· PayaYa — <https://xhslink.cn/o/AmThiRAG07o>
- 小紅書（Xiaohongshu）· @PayayaKamo — <https://xhslink.cn/o/22fet2ONRIv>
- WeChat 公式アカウント · @PayapayaYa — フッターか「このサイト」でポインターを合わせると QR コードが表示されます。クリックまたはタップで拡大できます。

---

## その他の作品

[その他の作品](https://payayakamo.github.io/namoridane/archive/)では、X、Threads、note、Pixiv、Twitpic、DrawTwit、旧個人サイトの画像を掲載元、年、種類で絞り込めます。タイトル、タグ、作品 ID、投稿 ID でも検索できます。`20959870` や `渡せない` で試してみてください。

現在は開けない Pixiv の投稿もあります。作品の詳細には、掲載当時の記録や転載元を確認できるリンクを添えています。「[ゆるゆりスノボ](https://payayakamo.github.io/namoridane/archive/?site=Pixiv&q=7962984)」では、投稿画面のスクリーンショットで全体を、[紹介記事](https://news.gamme.com.tw/1465008)の掲載順に並べた 2 枚の写真で細部を見られます。

Pixiv の「[2016いろいろ2](https://payayakamo.github.io/namoridane/archive/?site=Pixiv&q=60703531)」全 18 ページと「[イカアイコンまとめ](https://payayakamo.github.io/namoridane/archive/?site=Pixiv&q=60703092)」全 16 ページを、投稿時の順番で読めます。各ページの詳細には、原画像のアーカイブと保存された複製のどちらを使ったかを記載しています。

- **表示形式を選ぶ**。「ページ表示」は 1 ページに 36 枚ずつ表示し、「連続表示」は画像をタイル状に並べ、下にスクロールすると次の画像を読み込みます。選んだ表示形式はブラウザが記憶します。
- **順にめくる**。絞り込み結果の上にある「めくる」を選ぶか、画像を開いて「ここからめくる」を選びます。絞り込みと並び順はそのままです。「アーカイブへ」で今の画像の位置に戻れます。
- **出典を確かめる**。画像を開くと同じ投稿のほかの画像、掲載元、推定日や縮小版の注記を確認できます。左右の矢印キーで移動し、Esc で閉じます。日付不明の画像は末尾に並びます。
- **動画を見る**。[ラフから線画まで](https://payayakamo.github.io/namoridane/archive/?site=X&q=1184351130391760897&view=79205f43787a65961448)を開き、作品の詳細画面か閲覧画面で再生できます。動画 5 本は一度ずつ、GIF アニメ 5 点は繰り返し再生します。表紙はそれぞれ 1 枚として数えます。

絵日記のカレンダー、日付確認、統計とは別に管理しています。SHA-256 が一致する画像や表示用 WebP が同一の画像は一枚にまとめ、すべての出典を残します。索引、長辺が最大 360 または 1120 ピクセルの WebP 画像、MP4 ファイルは `public/art-media/` に収録しています。X にログインせずに再生できます。

更新する場合は Python 3.10 以降で `python scripts/prepare-archive.py "<アーカイブのルート>"`、続いて `node scripts/build-archive.mjs` を実行します。既定のルートはリポジトリの親フォルダーです。X と Threads の索引、note の閲覧用ページを読み込みます。ローカルのファイルパスを含む中間データは Git の対象外の `.cache/` に保存されます。

## スクリーンショット

すべて実際に動作しているサイトから取得したもので、モックアップではありません（特記なき限り public ビルド）。

| ホーム | 絵日記カレンダー |
| --- | --- |
| ![ホーム](docs/screenshots/home.jpg) | ![絵日記カレンダー](docs/screenshots/calendar.webp) |

| エッセイの目次 | 日本語と中国語の対訳 |
| --- | --- |
| ![エッセイの目次](docs/screenshots/notes.jpg) | ![日本語と中国語の対訳](docs/screenshots/essay.jpg) |

| 絵日記の統計 |
| --- |
| ![絵日記の統計](docs/screenshots/stats.jpg) |

| その他の作品 · 連続表示 |
| --- |
| ![その他の作品 · 連続表示](docs/screenshots/archive.jpg) |

| 絵日記ギャラリー | 詳細（原文キャプション + 元投稿） |
| --- | --- |
| ![絵日記ギャラリー](docs/screenshots/gallery.webp) | ![詳細](docs/screenshots/detail.webp) |

| 日付で探す | めくる |
| --- | --- |
| ![日付で探す](docs/screenshots/datefind.webp) | ![めくる](docs/screenshots/reader.webp) |

| 絵日記のキャラクター | 絵日記のストーリー（public の空状態） |
| --- | --- |
| ![絵日記のキャラクター](docs/screenshots/characters.webp) | ![絵日記のストーリー](docs/screenshots/storylines.webp) |

| admin · データと書き戻し | スマホ · ホーム | スマホ · 絵日記カレンダー |
| --- | --- | --- |
| ![admin データ](docs/screenshots/admin-data.webp) | ![スマホ ホーム](docs/screenshots/mobile-home.jpg) | ![スマホ 絵日記カレンダー](docs/screenshots/mobile-calendar.webp) |

| スマホ · その他の作品 | スマホ · めくる |
| --- | --- |
| ![スマホ · その他の作品](docs/screenshots/mobile-archive.jpg) | ![スマホ · めくる](docs/screenshots/mobile-reader.jpg) |

| スマホの目次 | スマホの対訳 |
| --- | --- |
| ![スマホの目次](docs/screenshots/mobile-notes.jpg) | ![スマホの対訳](docs/screenshots/mobile-essay.jpg) |

> admin のスクリーンショットは書き戻しパネルのみで、メモ・日付校正の下書き・ローカルパスは含みません。

---

## クイックスタート

```bat
:: Windows ワンクリック起動（初回は依存関係のインストール、インデックス生成、ブラウザ起動）
start.cmd
```

または手動で：

```bash
npm install
npm run dev          # インデックスを増分生成して http://localhost:5173/ を起動
npm run lint         # src/・scripts/・tests/ を ESLint で検査
npm run typecheck    # tsc -b
npm test             # Vitest を実行
npm run build:admin  # ローカル admin -> dist/
npm run build:public # 読み取り専用 public -> dist/
npm run preview      # 直前のビルドをプレビュー
```

CI とデプロイのワークフローは Node.js 20 で実行します。

Instagram の原画像は `images/original/`、その他の作品の索引とプレビューは `public/art-media/`、日中対訳のエッセイは `public/notes-data/index.json` に収録済みです。起動時に再度取り込む必要はありません。

### npm スクリプト

| コマンド | 用途 |
| --- | --- |
| `npm run data` | 原本を走査し、サムネイル・大画像・`index.json`・シードを増分生成 |
| `npm run data:force` | キャッシュを無視してすべて再生成 |
| `npm run import -- "<dir>"` | 新しい画像フォルダを取り込み（ハッシュ重複排除・追跡可能な命名） |
| `npm run import:data -- <file.json> --target=public\|review` | エクスポートした JSON を `data/public.json` または `data/userdata.json` へ書き戻す（検証 + バックアップ） |
| `npm run ocr` | 任意・Windows 専用の OCR。レビュー画面の日付候補を事前入力（`data/ocr.json`） |
| `npm run dev` | `data` を実行してから Vite 開発サーバー（admin モード）を起動 |
| `npm run lint` | `src/`・`scripts/`・`tests/` を ESLint で検査 |
| `npm run typecheck` | TypeScript のプロジェクト検査（`tsc -b`、出力なし） |
| `npm test` / `npm run test:watch` | Vitest でテストを一度実行、または変更のたびに再実行 |
| `npm run build:admin` | admin ビルド：`data` + 型チェック + `vite build --mode admin` |
| `npm run build:public` | 公開用索引の生成、型チェック、ビルド、静的ページ・サイトマップ・`404.html` の生成後にローカルの管理用索引を復元 |
| `npm run purge` | `images/_trash/` の原本を完全削除 |
| `npm run preview` | `dist/` をプレビュー |
| `npm run deploy` | `build:public` 後に `dist/` を `gh-pages` ブランチへ push |

---

## 2 つのビルド、1 つのコードベース

`vite build` は `--mode admin|public` を受け取り、モードはコンパイル時定数 `__APP_MODE__` として公開されます。

| | `build:admin` | `build:public` |
| --- | --- | --- |
| 対象 | ローカルの自分用 | GitHub Pages の訪問者 |
| レビュー・手動日付・人物タグ付け | あり | なし |
| タグ / キャラクター / 翻訳の編集 | あり | 読み取り専用 |
| ストーリーライン構築（shortcode 入力含む） | あり | 読み取り専用 |
| コレクション、注釈の入出力、除外一覧、一括編集、原画像の ZIP ダウンロード | あり | なし |
| ローカル JSON 書き戻し | dev サーバーのみ | ビルドに含まれない |
| Instagram の画像 | リポジトリ内の全 1,123 枚 | 絵日記と確認した 1,037 枚 |
| その他の作品 | 7 つの掲載元から 2,217 枚 | 同じ 2,217 枚を絵日記とは別に集計 |
| エッセイ | 120 本の日本語原文と中国語訳 | 同じ本文・挿絵・訳注を掲載 |
| UI 言語 | 中国語 / 日本語 / 英語 | 中国語 / 日本語 / 英語 |
| 直リンク | 開発サーバーが処理 | 各セクション、絵日記 1 枚ごと、エッセイ 1 本ごとの HTML と `404.html` |
| 絵日記の日付 | 推定日を確認用に表示 | 確認済みの日付のみ表示 |

ビルドモードに応じて利用できる画面が変わります。リポジトリへの書き戻しや原画像のごみ箱への移動はローカル開発サーバーでのみ利用できます。

絵日記は公開サイトの詳細画面から 1 枚ずつダウンロードできます。「その他の作品」では圧縮したプレビューと出典へのリンクを表示し、分かる範囲で日付の根拠も示します。

---

## インターフェース言語

UI 文言はすべて `src/i18n/messages/` 配下の中国語・日本語・英語カタログから取得します。言語は保存済みの `namori.locale`、次に `navigator.languages`、最後に中国語へフォールバック、の順で決まります。切り替えると `<html lang>` とドキュメントタイトルが即座に更新され、`localStorage` に記憶されます。完全な切り替えはサイドバー下部、上部バーには素早く切り替えるためのコンパクトな循環ボタンがあります。

中国語 UI のサイト名は「水母绘日记」、日本語と英語 UI は **Namori Diary** を表示します。数値と日付は現在の言語で `Intl` により整形され、admin と public で同じ言語設定を共有します。

---

## URL・静的ページ・SEO

サイト内の移動には History API を使います。以下のパスはサイトのルート（GitHub Pages では `/namoridane/`）からの相対表記です。

- **見る** に `/`、`/gallery/`、`/archive/`、`/notes/`、`/reader/` があります。
- **絵日記を楽しむ** に `/calendar/`、`/search/`、`/characters/`、`/storylines/`、`/stats/` があります。
- **ツール** から `/about/` を開けます。管理画面には `/tags`、`/character-tagging`、`/collections`、`/diary-review`、`/review`、`/data` もあります。

旧形式の `#/item/<id>` や `#/gallery` リンクは開いた時点で `history.replaceState` により新しい URL へ書き換えられ（履歴は増えません）、`href="#/…"` も横取りされるため、過去の共有リンクもそのまま使えます。

トップページのほかに、`npm run build:public` は 10 セクション、絵日記 1,037 枚（`/item/<id>/`）、エッセイ 120 本（`/notes/<key>/`）の個別 HTML と共有用メタデータを生成します。これらの URL を `sitemap.xml` に載せ、ブラウザーで処理するルートには `404.html` を用意します。その他の作品の詳細は `/archive/?view=<id>` で開けます。

---

## public サイトへのデータ公開

以下では絵日記の公開用データを `data/public.json` に書き出します。その他の作品とエッセイの索引はそれぞれ `public/art-media/` と `public/notes-data/` にあります。表示設定とエッセイの読書位置はブラウザー内に保存されます。

### 方法 A：admin でエクスポートして書き戻す

1. admin の **データと設定** を開く。
2. **公開データ public.json をエクスポート** で公開用データのみをダウンロード（画像・キャプション・permalink・公開タグ・確認済み日付・Xiaohongshu / WeChat リンク）。
3. 同じページの **data/public.json へ書き込み** でリポジトリへ直接書き込み。`npm run dev`（admin モード）でのみ利用でき、本番ビルドではボタンと dev エンドポイントがコンパイル時に除去されます。
4. **レビューデータを書き込み** は完全なレビューデータを `data/userdata.json` に書き込みます（gitignore 済み・非公開内容を含む）。

書き込み前に必ず `.cache/data-backups/` へバックアップし、検証後にアトミックに書き込みます。書き込み先は `data/` 配下のみで、任意のパスは拒否されます。

### 方法 B：コマンドライン

```bash
npm run import:data -- "C:\Users\me\Downloads\public.json" --target=public
npm run import:data -- "C:\Users\me\Downloads\namori-diary-review.json" --target=review
```

不正または不一致のデータは上書きせずエラーで停止し、書き込み前にバックアップを作成します。

`data/public.json` は公開フィールドのみを保持します。メモ・分解メモ・翻訳下書きは除去され、日付も確認済みのみが出力されます。絵日記以外と確認した 86 枚は `excludedIds` に記録されるため、公開用の Instagram 索引には絵日記 1,037 枚が残ります。ローカルデータが最後のエクスポートより新しい場合、admin に **未公開の変更あり** が表示されます。

---

## ディレクトリ構成

```
namoridane/
├─ images/
│  ├─ original/             # Instagram の原画像（npm run import で追加）
│  └─ _trash/               # 削除済みで purge 待ちの原本（gitignored）
├─ data/
│  ├─ public.json           # build:public が使う公開シード（コミット済み）
│  ├─ userdata.json         # 完全なローカルレビューデータ（gitignored）
│  ├─ userdata.example.json # admin シード用の空スキーマ例
│  └─ ocr.json              # 任意の OCR 出力（コミット済み・admin のみ）
├─ docs/screenshots/        # README 用の画面写真（JPEG・WebP）
├─ public/
│  ├─ namori_icon.webp      # サイトアイコン（PNG 32/48/180/192 と ICO のフォールバック付き）
│  ├─ characters/           # プリセットキャラクターの 512×512 プレースホルダー
│  ├─ wechat-qr.webp        # WeChat 公式アカウントの QR コード（このサイト・フッター）
│  ├─ art-media/            # その他の作品の索引、表示用 WebP 画像、MP4 動画
│  ├─ notes-data/index.json # 日中対訳のエッセイ・挿絵の ID・訳注
│  ├─ og-cover.jpg          # Open Graph カバー画像
│  ├─ robots.txt            # クローラー向けルール
│  ├─ sitemap.xml           # 基本 sitemap（build:public で書き換え）
│  ├─ images/thumb/         # 480px WebP サムネイル（生成・gitignored）
│  ├─ images/large/         # 1400px WebP 大画像（生成・gitignored）
│  ├─ images/original/      # ダウンロード用の原本コピー（生成・gitignored）
│  └─ data/index.json       # アイテム索引（生成・gitignored）
├─ scripts/
│  ├─ build-index.mjs       # 原本 → 派生画像 → 索引 → シード
│  ├─ build-static-pages.mjs # セクション・絵日記・エッセイの HTML、メタ情報、サイトマップ、404.html
│  ├─ prepare-notes.py      # 原文・訳文・画像を照合して索引を作成
│  ├─ prepare-note-pdfs.py  # 日本語版 PDF 2 冊の作成と照合
│  ├─ import-images.mjs     # 新しい画像バッチの増分取り込み
│  ├─ import-data.mjs       # エクスポート JSON → data/*.json（検証 + バックアップ）
│  ├─ ocr-dates.mjs         # 任意の日付 OCR（Windows のみ）
│  └─ purge-trash.mjs       # images/_trash を完全削除
├─ src/
│  ├─ components/           # Layout / LocaleSwitch / SearchBar / ItemCard / 各ピッカー
│  ├─ i18n/                 # 言語判定と中国語 / 日本語 / 英語のメッセージ
│  ├─ lib/                  # router、dates、filtering、storage、publish、trash、canvas、
│  │                        # 検索、ZIP 出力、SEO、notes.ts、diaryStats.ts
│  ├─ state/store.tsx       # グローバル状態 + localStorage 永続化
│  ├─ views/                # home、calendar、gallery、detail、review、date-find、characters、
│  │                        # archive、notes、reader、storylines、stats、data、search、about
│  ├─ styles.css
│  ├─ styles-notes.css
│  ├─ styles-stats.css
│  └─ styles-views.css
├─ tests/                   # 絵日記・その他の作品・エッセイ・画面遷移・UI の Vitest テスト
├─ vite.config.ts           # ローカル書き戻し用の dev 専用ミドルウェア
└─ .github/workflows/       # ci.yml（品質ゲート）と deploy.yml（Pages）
```

---

## 機能

| モジュール | 説明 |
| --- | --- |
| ブランドとテーマ | サイトアイコン `namori_icon.webp`（WebP 主体、PNG/ICO フォールバック）。名称は Namori Diary（中国語名は「水母绘日记」）。初回描画前にテーマを反映し、自動設定ではブラウザの配色変更に追従します。手動の設定はブラウザごとに保存します。 |
| インターフェース言語 | 中国語 / 日本語 / 英語の完全なメッセージカタログ。言語は保存済みの選択またはブラウザ設定から決定し、サイドバーの切り替えと上部バーのコンパクトな循環ボタンで変更でき、ブラウザごとに記憶。`<html lang>`・タイトル・`Intl` 書式も追従 |
| URL と共有 | 絵日記やエッセイの個別リンクを共有できます。静的 HTML には canonical、Open Graph、JSON-LD を含みます。JavaScript が無効でもエッセイの日本語原文、中国語訳、挿絵を閲覧できます。 |
| ホーム | 絵日記・その他の作品・エッセイの収録数、おすすめのエッセイ、絵日記の年別・タグ別集計を表示します。「今日の一枚」は年を問わず同じ月日の絵日記から選び、該当する絵がなければ最新の確認済み絵日記を表示します。 |
| 絵日記カレンダー | サムネイル付き月グリッド。タイトル両側の前年 / 翌年ボタンと `←` / `→` で年を切り替え（月は下のセレクターで指定、入力欄フォーカス時は無効）。月タイトルと統計行をスティッキー表示。最古のデータ年から現在年までの連続した年タブ。初回は内容のある月へ自動移動（まず同月の近い年、次に最も近い月）。手動選択は常に優先 |
| 絵日記ギャラリー | 月別に閲覧でき、日記日・投稿日での並べ替えやタグ・翻訳状態での絞り込みに対応します。管理画面ではお気に入り・日付未確認の絞り込み、タグ・人物・コレクション・ストーリーの一括編集、原画像の分割 ZIP ダウンロード（最大 100 枚または 100 MB、キャンセル可）も使えます。 |
| 絵日記の詳細 | 大きな画像、日記日と投稿日、原文、元の投稿へのリンク、タグ、公開済みの翻訳を表示します。原画像のダウンロードや前後の移動もできます。管理画面ではメモの入力、お気に入りへの追加、人物タグの編集ができます。 |
| 人物タグ付け（管理画面） | `character` タグ次元を再利用：検索可能なチップ、クリックで付け外し、選択済みは先頭でハイライト、`↑`/`↓` + `Enter` のキーボード操作、その場で新規キャラクター作成。ギャラリーの複数選択で同じ人物を一括追加 / 削除。キャラクターページの登場回数は即時更新 |
| 絵日記のキャラクター | キャラクターごとに登場回数と最近の絵日記を確認できます。管理画面では名前や色の編集、17 種類のアバターの選択、切り抜きやアップロードもできます。 |
| その他の作品 | 掲載元、年、種類、キーワードで絞り込み、ページ表示と連続表示を切り替えられます。画像ごとに出典や日付の根拠を確認できます。 |
| エッセイ | テーマや年月で絞り込み、日中のタイトル・本文・キャプションや手書き文字の中国語訳を検索できます。原文・中国語訳・段落ごとの対訳を切り替え、訳注を開いたり、挿絵を拡大したり、文字サイズを調整したりできます。前回の続きから読むことも、絞り込んだ順に読み進めることもできます。 |
| めくる | 「絵日記」と「その他の作品」を切り替えられます。全画面表示に対応し、左右の矢印キーやスワイプで順にめくれます。 |
| 日付で探す | 絵日記検索に `20241219`、`2024-12-19`、`12-19`、`12/19` を入力するか、カレンダーで日付を選びます。年別に結果と元の投稿へのリンクを表示し、絞り込んだ結果を URL で共有できます。複数選択と推定日の表示は管理画面で利用できます。 |
| 絵日記のストーリー | 公開済みのストーリーを連続表示やスライドで読めます。管理画面では shortcode や Instagram のリンクからストーリーを作成し、重複や未一致の確認、画像の並べ替え、章メモ・表紙・タグの編集ができます。 |
| 絵日記レビュー（管理画面） | 未審査 / 絵日記 / 非絵日記 / すべてのキュー。大画像レビュー。OCR 候補と切り抜きプレビュー。推定日付 = 公開日 − 1 日。ワンキー確認。`N` で非絵日記。`←`/`→` でページ送り。進捗と残数。レビュー JSON のエクスポート。`/diary-review` は実際の URL |
| OCR（管理画面） | `npm run ocr` が画面に書かれた日付を読み取り `data/ocr.json` を生成。レビュー画面に最大 3 候補と信頼度を表示。Windows のみ・任意で、明瞭な日付文字に限られます |
| 絵日記検索 | キャプション、shortcode、タグ、キャラクター、翻訳、日付、ファイル名を最大 6 語で検索できます。一致箇所を強調表示し、検索履歴を削除できます。管理画面ではメモ、模写メモ、コレクションも検索できます。 |
| タグ（管理画面） | 5 つの組み込み次元 + カスタム次元。作成・編集・削除、色、使用数、一括タグ付け |
| 翻訳 | 公開された翻訳を読み、翻訳状態で絞り込めます。管理画面では多言語の翻訳編集、OCR 下書きの校正、CSV/JSON の入出力もできます。 |
| コレクション（管理画面） | 名前付きコレクション、複数選択で追加、ドラッグ並べ替え、カバー、閲覧、md/json/csv 出力 |
| 模写分解（管理画面） | 構図 / 配色 / 線 / 表情のメモ、自動パレット、類似画像の提案 |
| 絵日記の統計 | 年を選び、月別の棒グラフからその月のカレンダーを開けます。枚数と記録のある日数を区別し、収録枚数が最も多い月と年、最長の連続日数と空白期間を表示します。1 日あたりの平均枚数は記録のある日だけで計算します。 |
| キャラクター・タグ・投稿文 | 単独・ペア・グループ別の登場数を比較し、共演表や相関図から一緒に登場する絵を探せます。各キャラクターの初登場と直近の登場、タグの年次変化、投稿文の長さ・頻出語・絵文字も確認できます。日付は確認済み・推定・不明に分け、絵日記の日付と投稿日を比較します。 |
| このサイトと連絡先 | バージョン、ビルド日時、絵日記の収録年、キャラクター数、タグ数、作品の掲載元数、絵日記・その他の作品・エッセイの収録数を表示します。フッターと同様に GitHub と小紅書へのリンク、WeChat 公式アカウントの QR コードがあります。 |
| データと設定（管理画面） | 完全な注釈 JSON の入出力（マージまたは置換）、レビュー JSON、翻訳 CSV/JSON、公開シードのエクスポート、**dev 専用の書き戻し**、ストレージ使用量、クリーンアップ待ち一覧、リセット、スキーマとショートカット。保存容量不足・破損・利用不可のときは理由を示すバナーと **注釈 JSON をすべてエクスポート** / **保存を再試行** を表示 |
| スマホのナビゲーション | 画面下部からホーム、絵日記ギャラリー、その他の作品、エッセイ、「めくる」に移動できます。カレンダーや絵日記検索などはメニューから開けます。 |

### キーボードショートカット

| キー | 動作 |
| --- | --- |
| `←` / `→` | 詳細・「めくる」では前後の画像、エッセイでは絞り込み結果の前後の記事、カレンダーでは前年・翌年へ移動 |
| `Page Up` / `Page Down` / `Home` / `End` | 閲覧中の範囲で前の画像・次の画像・最初の画像・最後の画像に移動 |
| `Esc` | 詳細・ダイアログ・スマホの検索パネルを閉じる。エッセイ本文からは絞り込み済みの一覧に戻る |
| `/` | その他の作品・エッセイ一覧では各検索欄へ移動。エッセイ本文からは一覧の検索欄を開く。ほかのページでは絵日記検索欄があればそこに移動 |
| `↑` / `↓` | 検索候補が開いているときに上下移動 |
| `R` | エッセイ一覧、その他の作品、「めくる」では現在の対象からランダムに 1 本または 1 枚を選択。ほかの絵日記ページでは絵日記をランダムに表示 |
| `F` | 絵日記の詳細・閲覧中にお気に入りを切り替え（管理画面のみ） |
| `Enter` | レビューで確認して次へ。選択 UI では入力名で作成 / 追加（管理画面） |
| `N` | レビューで非絵日記としてマーク（管理画面） |
| `1` / `2` / `3` | 絵日記の詳細で情報・翻訳・模写に切り替え。模写は管理画面のみ |
| `?` | ショートカットパネル |

---

## Instagram 画像の取得元とファイル名

`scripts/build-index.mjs` は次の順でソースディレクトリを解決します：

1. CLI 引数：`--src="D:\path\to\images"`
2. 環境変数：`NAMORI_SRC`
3. リポジトリのアーカイブ：`images/original/`（空なら自動作成）

ファイル名は追跡可能である必要があります：

```
YYYY-MM-DD-<11 文字の shortcode>[-n].jpg
unknown-<元のファイル名>.jpg
```

接頭辞は Instagram の **公開日**（`publishedAt`）。複数画像の投稿は `-0 / -1 / …` の接尾辞を使い、`postCount` と安定した `id` を計算します。原文キャプションは `caption`、元投稿リンクは shortcode から生成します。

### 日付ルール

- 公開日はファイル名から取得します。
- 画面に手書きされた日記の日付は **人が確認** します。黙って推測しません。
- OCR は信頼度付きの候補を最大 3 つ提示し、年は公開日に最も近い値で推定します。OCR はヒントであり事実ではありません。
- 有効な OCR 結果がない場合、レビュー画面は **公開日 − 1 日** を **推定** として事前入力します（月・年の境界も正しく繰り上げ）。
- `data/public.json` には確認済みの絵日記の日付のみを書き出します。

---

## データ構造

### 1. アイテム索引 — `public/data/index.json`

以下は管理画面用に生成した Instagram 索引の例です。その他の作品には `public/art-media/index.json` を使います。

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
      "category": "diary",                 // diary = 確認済み絵日記、other = 絵日記以外と確認済み
      "includedInPublic": true,            // 絵日記以外の 86 枚は false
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

`category` / `includedInPublic` は `data/public.json` のレビュー結論（`excludedIds`）に由来します。admin ビルドは Instagram の 1,123 件すべてを保持し、public ビルドは `includedInPublic: false` の項目を除外するため、確認済み絵日記の 1,037 件だけを索引します。

public モードでは `inferred*`・`ocr`・`suggestedDiaryDate` を除去しますが、`caption` と `shortcode` は詳細ページ用に残します。

### 2. ユーザーデータ v2 — `localStorage` / 入出力

ストレージキー：`namori.diary.userdata.v2`。型定義は [`src/types.ts`](src/types.ts)。

```jsonc
{
  "version": 2,
  "datasetId": "…",
  "dimensions": [{ "id": "character", "name": "人物/キャラクター", "order": 0, "builtIn": true }],
  "tags": [{ "id": "t_xxx", "name": "赤座灯里", "dimensionId": "character", "color": "#c96f4a" }],
  "characters": [{ "id": "t_xxx", "avatarItemId": "…", "avatarCrop": { "cx": 0.5, "cy": 0.5 } }],
  "collections": [{ "id": "c_xxx", "name": "模写参考", "itemIds": ["…"] }],
  "storylines": [{
    "id": "story_xxx",
    "title": "夏の一週間",
    "blocks": [
      { "id": "block_1", "type": "image", "itemId": "…" },
      { "id": "block_2", "type": "note", "text": "第 2 章：雨の日" }
    ],
    "published": true
  }],
  "items": {
    "2021-06-01-CPlLQUStuZq": {
      "tags": ["t_xxx"],
      "favorite": true,
      "reviewed": true,
      "excluded": false,
      "note": "非公開メモ",
      "date": { "year": 2021, "month": 5, "day": 31, "confirmed": true, "source": "manual" },
      "study": { "composition": "", "palette": "", "memo": "" }
    }
  }
}
```

- レビュー状態は `reviewed` + `excluded`：`false/false` 未審査、`true/false` 絵日記、`true/true` 非絵日記。
- `deleted` はすべてのビューと公開シードから除外し、原本は `images/_trash/` へ移動します。
- `date.source` は `inferred` / `published` / `manual`。`confirmed: true` のみ public に表示されます。
- 登場人物は `character` 次元の通常タグで、並行する別データはありません。

上記のサンプル値は説明用です。実際のデータには入力した名前がそのまま入ります。

### 3. エッセイ — `public/notes-data/index.json`

120 本の記事にはそれぞれ note の記事 ID（`key`）、元記事の URL、公開日、テーマ、日中のタイトル、表紙、本文と挿絵を順に並べた `blocks`、訳注 `notes` を収録しています。画像はその他の作品と同じ WebP ファイルを参照します。表紙 120 枚と本文の挿絵 178 枚は、その他の作品 2,217 枚のうち note 出典の 298 枚に含まれます。エッセイは記事単位で別に集計します。

ブラウザーは `namori.notes.language`、`namori.notes.size`、`namori.notes.bookmark` に表示言語、文字サイズ、最後に読んだ位置を保存します。

### データセットのバージョンとリセット

`index.json` はファイル一覧とバイト数から作られた `datasetId` を持ちます。id が変わると（新しい取り込み・画像削除）、アプリは以前の注釈を破棄して新規に開始します。**データと設定 → ローカル注釈を消去** でいつでもリセットできます。公開シードに `datasetId` はなく、public 側が読み込み後に公開索引へ紐づけます。

---

## 増分ビルド

- キャッシュ：`.cache/images.json`、キーは `file:target-size:mtime`。
- `npm run data` を再実行すると未変更の画像を再利用し、通常 1 秒程度で完了します。
- `npm run data:force` で強制再生成。
- レビューや注釈は画像アーカイブに触れません。索引が変わるのはソースファイルを増減したときだけです。

---

## 新しい画像バッチの追加

```bash
npm run import -- "C:\path\to\new\images"
```

通常の画像フォルダと **Instagram 保存ページのディレクトリ** の両方に対応します。

1. `.jpg` / `.jpeg` を再帰走査し、ページ資材や PNG/WebP の UI 画像は無視します。
2. 埋め込みページ JSON、GraphQL レスポンス、base64 `_DataURI` から `shortcode`・`taken_at`・画像 URL・キャプションを解析します。
3. 重複排除はファイル内容の SHA-256。既存ファイルやバッチ内重複はスキップします。
4. 日付を復元できない画像は `unknown-<shortcode>.jpg` となり、手入力待ちとして残ります。
5. ファイルをコピーするだけで、ソースディレクトリは変更しません。同じフォルダの再取り込みは冪等です。

その後 `npm run data`（またはビルド）で派生画像を生成し、索引を更新します。

---

## 絵日記の日付レビュー（原本は変更しません）

1. admin で **絵日記レビュー**（`/diary-review`）を開く。旧 `#/diary-review` は自動的に書き換えられます。
2. OCR 結果があれば候補を、なければ **公開日 − 1 日** を **推定** として事前入力。
3. `Enter` で確認して次へ、`N` で非絵日記、`←` / `→` でページ送り。
4. 進捗行に確認済み / 総数と残数を表示。
5. レビュー JSON をエクスポートしてバックアップ・復元できます。インポートはレビュー状態と確認済み日付のみを更新します。
6. 結果は **data/public.json へ書き込み** / **レビューデータを書き込み**（dev）または `npm run import:data` で書き戻します。

この流れで原本を切り抜く・改名する・上書きする・削除することはありません。

---

## 無関係な画像の削除

1. 詳細ページまたはギャラリーの複数選択で **削除** を押す。
2. 確認モーダルの後、すべてのビューと公開シードから即座に消え、原本は `images/_trash/` へ移動します。
3. 短期間は **元に戻す** トーストで復元できます。
4. **データと設定 → クリーンアップ待ちの原本** で個別に **復元**、または **クリーンアップを実行** で完全削除（`npm run purge` でも可）。

public ビルドには削除エンドポイントも削除コードパスも含まれません。

---

## 品質ゲート

次の 4 コマンドはローカルと CI で同一です：

| コマンド | 検査内容 |
| --- | --- |
| `npm run lint` | アプリ・スクリプト・テストを ESLint で検査 |
| `npm run typecheck` | TypeScript のプロジェクト検査（出力なし） |
| `npm test` | Vitest で絵日記・その他の作品・エッセイのデータ、記事と画像の対応、日付の集計、検索、画面遷移、キーボードフォーカス、レイアウト、テーマ、静的ページ、連絡先を検証します。 |
| `npm run build:public` | 実際のデプロイ産物そのもの（データ間引き・プリレンダー・sitemap を含む） |

`.github/workflows/ci.yml` はすべての Pull Request と `main` 以外のブランチへの push でこの流れを実行します。`.github/workflows/deploy.yml` は `main` で同じ検査を再度通してから Pages の成果物をアップロードするため、失敗するとデプロイされません。

---

## GitHub Pages へのデプロイ

リポジトリ：<https://github.com/PayayaKamo/namoridane.git>

`vite.config.ts` のベースパスは公開用が `/namoridane/`、管理用が `/` です。別の URL に公開する場合は、公開用ベースパスと `scripts/build-static-pages.mjs`、`src/lib/seo.ts`、`index.html` のサイト URL を確認してください。

`.github/workflows/deploy.yml` は検査と `npm run build:public` を実行し、`dist/` をアップロードして `actions/deploy-pages` で公開します。成果物には各セクション・絵日記・エッセイの個別 HTML、作品のプレビューと索引、`sitemap.xml`、`robots.txt`、`404.html` が含まれます。

1. リポジトリの **Settings → Pages → Build and deployment → Source** で **GitHub Actions** を選択。
2. `main` を push してワークフローの完了を待つ。
3. <https://payayakamo.github.io/namoridane/> を開く。

公開ビルドでは `data/public.json`、`public/art-media/index.json`、`public/notes-data/index.json` を読み込みます。エッセイの文章だけを修正した場合は、更新した記事の索引だけをコミットします。画像が変わった場合は両方の索引の画像 ID を照合し、新しい WebP ファイルもコミットしてください。動画を更新するときは `clip` が MP4 の SHA-256 の先頭 20 桁と一致することを確認し、`v/<clip>.mp4` と 2 サイズの表紙もコミットしてください。

---

## 注意と制限

- OCR は任意かつ Windows 専用（PowerShell WinRT、追加依存なし）。レビュー補助であり、日付は必ず人が確認します。
- Instagram のコメントは取得していません。コメントを捏造せず、空のコメント欄も残しません。
- 公開する絵日記の日付は確認済みです。その他の作品には投稿日、記録日、アップロード日、または推定と明記した日付を使用します。日付不明の作品は末尾に表示します。
- 言語は保存済みの選択（`namori.locale`）またはブラウザ設定で決まり、サーバー側の言語ネゴシエーションはありません。
- 注釈データはブラウザの `localStorage` 容量に制限されます。admin は現在の使用量を表示し、保存に失敗したときは案内と JSON バックアップを提供します。データが多い場合は定期的にエクスポートして整理してください。
- 公開ビルドは合計約 580 MB です。その他の作品の WebP 画像、MP4、索引が約 181 MB、エッセイの PDF 2 冊が計約 139 MB を占めます。絵日記はダウンロード用の原本と表示用の WebP 画像を収録しています。

---

## 著作権

すべてのイラストの著作権は Namori さんに帰属します。本リポジトリは個人の閲覧・学習・模写参考のためのもので、商用利用や原本の再配布は行わないでください。

## ライセンス

[MIT ライセンス](LICENSE) の適用対象はソースコードのみです。イラスト・写真・エッセイの原文・翻訳の権利はそれぞれの権利者に帰属します。原画像の再配布はご遠慮ください。
