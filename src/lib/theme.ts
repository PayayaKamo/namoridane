import { THEME_KEY } from './storage'

export type ThemePreference = 'system' | 'light' | 'dark'
const PREFERENCE_KEY = `${THEME_KEY}.preference`

/** 旧版自动写入暗色，只有亮色能确定是用户手选。新版只在用户操作时记录偏好。 */
export function readThemePreference(): ThemePreference {
  try {
    const saved = localStorage.getItem(PREFERENCE_KEY)
    if (saved === 'light' || saved === 'dark') return saved
    if (saved === null && localStorage.getItem(THEME_KEY) === 'light') return 'light'
  } catch {
    // 禁用本地存储时仍可跟随浏览器
  }
  return 'system'
}

export function saveThemePreference(preference: ThemePreference): void {
  try {
    // 明确记录 system，防止旧版亮色偏好在下次访问时重新生效。
    localStorage.setItem(PREFERENCE_KEY, preference)
  } catch {
    // 仅当前页面生效
  }
}

/** 自动模式订阅浏览器配色变化。切到手动模式或卸载时由 React 清理订阅。 */
export function applyTheme(preference: ThemePreference) {
  const media =
    preference === 'system' ? window.matchMedia?.('(prefers-color-scheme: dark)') : undefined
  const update = () => {
    const dark = preference === 'dark' || media?.matches
    const root = document.documentElement
    root.dataset.theme = dark ? 'dark' : 'light'
    root.style.colorScheme = root.dataset.theme
    const color = dark ? '#171614' : '#f3ede1'
    root.style.backgroundColor = color
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    if (meta) meta.content = color
  }

  update()
  if (!media) return
  if (media.addEventListener) {
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }
  // 旧版 Safari 的 MediaQueryList 仅支持 addListener。
  media.addListener?.(update)
  return () => media.removeListener?.(update)
}
