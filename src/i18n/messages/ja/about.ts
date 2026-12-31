import type { AboutMessages } from '../zh/about'

export const about: AboutMessages = {
  eyebrow: 'About',
  title: 'このサイトについて',
  lead: 'なもり先生（@namoridane）が Instagram に投稿した絵日記を、日付・キャラクター・タグから探せます。「その他の作品」には、X、Pixiv、note、Threads、旧サイトなどで公開されたイラスト、漫画、写真、動画などをまとめました。note のエッセイは日本語の原文と中国語の翻訳を読み比べられます。',
  findMe: 'リンク',
  links: {
    github: { label: 'GitHub プロフィール', desc: 'アカウントと日々の更新' },
    repository: { label: 'サイトのリポジトリ', desc: 'このサイトのソースとデータ処理' },
    xiaohongshu: { label: '小红书 · @PayaYa', desc: '絵日記のアーカイブと素材共有' },
    xiaohongshuAlt: { label: '小红书 · @PayayaKamo', desc: 'Web 制作・テック・イラスト' },
    annualReport: { label: 'PayaYa 2026 年間レポート', desc: 'レポートのソースコードと絵日記の振り返り' },
    wechat: {
      label: 'WeChat 公式アカウント · @PayapayaYa',
      desc: '更新のお知らせと制作の裏側',
      hint: 'QR コードを表示',
      openImage: 'QR コードの原寸画像を開く',
      qrAlt: 'PayapayaYa の WeChat 公式アカウント QR コード',
    },
  },
  site: {
    title: 'サイト情報',
    version: 'バージョン',
    buildTime: 'ビルド日時',
    works: '絵日記',
    years: '絵日記の収録年',
    characters: '絵日記の登場人物',
    tags: '絵日記のタグ',
    illustrations: '挿絵・表紙（その他の作品に含む）',
    sources: 'その他の作品の掲載元',
    note: '絵日記の掲載元は Instagram です。その他の作品の出典と日付の根拠は、各作品の詳細で確認できます。閲覧・学習・模写の参考にご利用ください。',
  },
}
