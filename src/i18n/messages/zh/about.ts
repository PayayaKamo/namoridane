// AboutView 文案
export const about = {
  eyebrow: 'About',
  title: '关于本站',
  lead: '这里收录了なもり（@namoridane）在 Instagram 发布的手绘日记，可以按日期、角色和标签查找。其他作品档案还整理了来自 X、Pixiv、note、Threads 和旧个人站等处的插画、漫画、照片和视频。还可以对照日文原文和中文译文阅读她在 note 发表的随笔。',
  findMe: '找到我',
  links: {
    github: { label: 'GitHub 主页', desc: '账号主页与日常更新' },
    repository: { label: '站点仓库', desc: '本站源码与数据管线' },
    xiaohongshu: { label: '小红书 · @PayaYa', desc: '绘日记归档与资源分享' },
    xiaohongshuAlt: { label: '小红书 · @PayayaKamo', desc: '网站开发、科技与绘画' },
    annualReport: { label: 'PayaYa 2026 年度报告', desc: '年报源码与绘日记报告' },
    wechat: {
      label: '微信公众号 · @PayapayaYa',
      desc: '更新提醒与幕后记录',
      hint: '查看二维码',
      openImage: '打开二维码原图',
      qrAlt: 'PayapayaYa 微信公众号二维码',
    },
  },
  site: {
    title: '本站信息',
    version: '版本号',
    buildTime: '构建时间',
    works: '绘日记',
    years: '绘日记覆盖年份',
    characters: '绘日记角色',
    tags: '绘日记标签',
    illustrations: '随笔配图（已计入其他作品）',
    sources: '档案来源',
    note: '绘日记来自 Instagram，其他作品的出处与日期依据见各图详情。本站仅供浏览、学习与临摹参考。',
  },
}

export type AboutMessages = typeof about
