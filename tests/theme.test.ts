import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { applyTheme, readThemePreference, saveThemePreference } from '../src/lib/theme'

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
const initialTheme = html.match(/<script id="initial-theme">([\s\S]*?)<\/script>/)?.[1] ?? ''

function setup(dark: boolean, legacy?: string, saved?: string) {
  const values = new Map<string, string>()
  if (legacy) values.set('namori.theme', legacy)
  if (saved) values.set('namori.theme.preference', saved)
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: vi.fn((key: string, value: string) => values.set(key, value)),
  }
  const media = Object.assign(new EventTarget(), { matches: dark })
  const matchMedia = vi.fn((query: string) => {
    expect(query).toBe('(prefers-color-scheme: dark)')
    return media
  })
  const root = { dataset: { theme: '' }, style: { colorScheme: '', backgroundColor: '' } }
  const meta = { content: '' }
  vi.stubGlobal('localStorage', storage)
  vi.stubGlobal('window', { matchMedia })
  vi.stubGlobal('document', {
    documentElement: root,
    querySelector: (selector: string) => (selector === 'meta[name="theme-color"]' ? meta : null),
  })
  const boot = () => runInNewContext(initialTheme, { localStorage, window, document })
  const change = (matches: boolean) => {
    media.matches = matches
    media.dispatchEvent(new Event('change'))
  }
  return { root, meta, storage, boot, change }
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('首屏与应用主题一致', () => {
  it.each([
    [false, undefined, undefined, 'system', 'light'],
    [true, undefined, undefined, 'system', 'dark'],
    [false, 'dark', undefined, 'system', 'light'],
    [true, 'light', undefined, 'light', 'light'],
    [false, 'light', 'dark', 'dark', 'dark'],
    [true, 'dark', 'light', 'light', 'light'],
    [true, 'light', 'system', 'system', 'dark'],
    [false, undefined, 'invalid', 'system', 'light'],
  ] as const)('浏览器暗色 %s，旧值 %s，偏好 %s', (dark, legacy, saved, mode, expected) => {
    const { root, meta, boot, storage } = setup(dark, legacy, saved)
    const color = expected === 'dark' ? '#171614' : '#f3ede1'
    boot()
    expect(root.dataset.theme).toBe(expected)
    expect(root.style).toEqual({ colorScheme: expected, backgroundColor: color })
    expect(meta.content).toBe(color)
    expect(readThemePreference()).toBe(mode)
    root.dataset.theme = ''
    const cleanup = applyTheme(readThemePreference())
    expect(root.dataset.theme).toBe(expected)
    expect(storage.setItem).not.toHaveBeenCalled()
    cleanup?.()
  })

  it('跟随实时变化，手选后停止跟随，切回自动后立即同步并覆盖旧亮色偏好', () => {
    const { root, meta, change, boot, storage } = setup(false, 'light')
    saveThemePreference('system')
    const cleanup = applyTheme(readThemePreference())
    change(true)
    expect(root.dataset.theme).toBe('dark')
    expect(meta.content).toBe('#171614')
    expect(storage.setItem).toHaveBeenCalledTimes(1)
    cleanup?.()
    saveThemePreference('light')
    applyTheme(readThemePreference())
    change(false)
    change(true)
    expect(root.dataset.theme).toBe('light')
    expect(meta.content).toBe('#f3ede1')
    saveThemePreference('system')
    const stop = applyTheme(readThemePreference())
    expect(root.dataset.theme).toBe('dark')
    stop?.()
    root.dataset.theme = ''
    boot()
    expect(root.dataset.theme).toBe('dark')
    expect(readThemePreference()).toBe('system')
  })

  it('本地存储不可用仍跟随浏览器，也可在当前页手选', () => {
    const { root, boot } = setup(true)
    vi.stubGlobal('localStorage', undefined)
    boot()
    expect(root.dataset.theme).toBe('dark')
    expect(readThemePreference()).toBe('system')
    saveThemePreference('light')
    applyTheme('light')
    expect(root.dataset.theme).toBe('light')
  })

  it('无 matchMedia 时仍可打开页面并切换主题', () => {
    const { root, boot } = setup(true)
    vi.stubGlobal('window', {})
    boot()
    expect(root.dataset.theme).toBe('light')
    applyTheme('system')
    expect(root.dataset.theme).toBe('light')
    saveThemePreference('dark')
    boot()
    expect(root.dataset.theme).toBe('dark')
  })

  it('旧版浏览器使用 addListener 订阅并在离开自动模式后清理', () => {
    const { root } = setup(false)
    const media = { matches: false, addListener: vi.fn(), removeListener: vi.fn() }
    vi.stubGlobal('window', { matchMedia: () => media })
    const cleanup = applyTheme('system')
    const update = media.addListener.mock.calls[0][0]
    media.matches = true
    update()
    expect(root.dataset.theme).toBe('dark')
    cleanup?.()
    expect(media.removeListener).toHaveBeenCalledWith(update)
  })
})
