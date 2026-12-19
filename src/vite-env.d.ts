/// <reference types="vite/client" />

/** 由 vite.config.ts 在构建时注入：'admin' | 'public' */
declare const __APP_MODE__: 'admin' | 'public'
/** package.json 中的版本号 */
declare const __APP_VERSION__: string
/** 构建时刻的 ISO 时间字符串 */
declare const __BUILD_TIME__: string
/** 其他作品档案去重后的张数，首页无需请求完整索引。 */
declare const __ARCHIVE_COUNT__: number
declare const __NOTE_IMAGE_COUNT__: number
declare const __NOTE_COUNT__: number
declare const __NOTE_PICKS__: { key: string; date: string; title: { zh: string; ja: string }; image: string }[]
