import type { HomeMessages } from '../zh/home'

export const home: HomeMessages = {
  hero: {
    eyebrow: 'なもり  ·  Namori Diary',
    title: 'なもりの絵日記・イラスト・エッセイ',
    lead: 'なもり先生の Instagram の絵日記 {count} 枚と、X や Pixiv などのイラスト・漫画・写真・動画など {archiveCount} 点を収録。note のエッセイ {noteCount} 編は日本語と中国語で読めます。',
    startReading: 'めくりはじめる',
    openCalendar: 'カレンダーを見る',
  },
  essays: {
    title: 'おすすめのエッセイ',
    all: '全 {count} 編を見る',
    hint: '日本語原文・中国語訳',
  },
  daily: {
    label: '今日の1枚',
    imageAlt: 'Namori Diary {date} の今日の1枚',
    fromPastYear: '過去の今日 · {date} 投稿',
    shuffle: '別の1枚',
  },
  empty: {
    publicTitle: '内容を整理しています',
    publicHint: '絵日記はまだ整理中です。また後でのぞいてみてください。',
    localTitle: 'まだ画像がありません',
    localHintBefore: '解凍し直した Instagram 保存ページのフォルダを取り込んでください：',
    localHintAfterImport: '、続けて ',
    localHintAfterData: '（または ',
    localHintAfterDev: '）を実行すると索引と派生画像が作られます。注釈は現在のデータセット版に紐づき、データを差し替えると古い記録は無効になります。',
  },
  stats: {
    archiveHint: 'イラスト・漫画・写真',
    total: '絵日記',
    totalHint: 'Instagram より',
    years: '絵日記の収録年',
    tagged: 'タグ付きの絵日記',
    taggedHint: '全 {count} 個のタグ、{uses} 回使用',
    pending: '日付未校正',
    pendingHint: '{count} 枚確認済み',
    favoritesHint: '詳細ページでハートをタップ',
    collectionsHint: '模写参考 / 場面分け',
  },
  years: {
    title: '年別の絵日記',
    viewStats: '絵日記の統計を見る',
    barTitle: '{year} · {count} 枚',
  },
  topTags: {
    title: 'よく使うタグ',
    manage: '管理',
  },
  quick: {
    title: 'クイックアクセス',
    calendar: { title: '絵日記カレンダー', desc: '月ごとの絵日記を見る' },
    gallery: { title: '絵日記ギャラリー', desc: '日付やタグから絵日記を探す' },
    archive: { title: 'その他の作品', desc: '掲載元・年・種類で絞り込む' },
    characters: { title: '絵日記のキャラクター', desc: '登場する絵日記を人物ごとに見る' },
    review: { title: '日付の校正', desc: '手書きの日付と投稿日を照合' },
    collections: { title: 'コレクション', desc: 'お気に入りを同じ冊子に' },
  },
}
