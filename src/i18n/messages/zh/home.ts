// HomeView 文案
export const home = {
  hero: {
    eyebrow: 'なもり  ·  Namori Diary',
    title: '水母绘日记、插画与随笔',
    lead: '这里收录了なもり（Namori）在 Instagram 发布的 {count} 张绘日记，以及来自 X、Pixiv 等平台的 {archiveCount} 张插画、漫画与照片。还可以读到她在 note 写下的 {noteCount} 篇随笔，日文原文和中文译文可对照阅读。',
    startReading: '开始翻阅',
    openCalendar: '看日历',
  },
  essays: {
    title: '随笔选读',
    all: '全部 {count} 篇',
    hint: '日文原文与中文译文',
  },
  daily: {
    label: '每日一图',
    imageAlt: 'Namori 水母绘日记 {date} 每日一图',
    fromPastYear: '往年今日 · {date} 发布',
    shuffle: '换一张',
  },
  empty: {
    publicTitle: '内容正在整理',
    publicHint: '绘日记还在整理中，稍后再来看看。',
    localTitle: '还没有图片',
    localHintBefore: '把重新解压的 Instagram 保存页目录导入：',
    localHintAfterImport: '，再运行 ',
    localHintAfterData: '（或 ',
    localHintAfterDev: '）生成索引和衍生图。标注会绑定当前数据集版本，换数据后旧记录自动作废。',
  },
  stats: {
    archiveHint: '插画、漫画与照片',
    total: '绘日记',
    totalHint: '来自 Instagram',
    years: '绘日记覆盖年份',
    tagged: '已标注的绘日记',
    taggedHint: '共 {count} 个标签，{uses} 次使用',
    pending: '待校对日期',
    pendingHint: '已确认 {count} 张',
    favoritesHint: '在详情页点按爱心',
    collectionsHint: '临摹参考 / 场景分组',
  },
  years: {
    title: '绘日记年度收录',
    viewStats: '查看绘日记统计',
    barTitle: '{year} · {count} 张',
  },
  topTags: {
    title: '常用标签',
    manage: '管理',
  },
  quick: {
    title: '快捷入口',
    calendar: { title: '绘日记日历', desc: '按月份看每天画了什么' },
    gallery: { title: '水母绘图库', desc: '按日期和标签找绘日记' },
    archive: { title: '其他作品档案', desc: '按来源、年份与类型浏览' },
    characters: { title: '绘日记角色图鉴', desc: '查看角色在哪些日记中出场' },
    review: { title: '日期校对', desc: '核对手写日期与发布日' },
    collections: { title: '合集', desc: '把喜欢的收进同一本册子' },
  },
}

export type HomeMessages = typeof home
