import { describe, expect, it } from 'vitest'
import { tabWrapTarget } from '../src/components/useModalDialog'

describe('作品详情的 Tab 循环', () => {
  const controls = ['close', 'download', 'translate']
  it('末项 Tab 回到首项，首项 Shift+Tab 回到末项', () => {
    expect(tabWrapTarget(controls, 'translate', false)).toBe('close')
    expect(tabWrapTarget(controls, 'close', true)).toBe('translate')
  })
  it('中间项交给浏览器按原顺序移动', () => {
    expect(tabWrapTarget(controls, 'download', false)).toBeUndefined()
    expect(tabWrapTarget(controls, 'download', true)).toBeUndefined()
  })
  it('当前按钮失效后，从对应端重新进入详情', () => {
    expect(tabWrapTarget(controls, 'hidden', true)).toBe('translate')
    expect(tabWrapTarget(controls, null, false)).toBe('close')
  })
  it('找不到作品时仅有返回按钮，正反向都停在此处', () => {
    for (const reverse of [true, false]) {
      expect(tabWrapTarget(['back'], 'back', reverse)).toBe('back')
      expect(tabWrapTarget([], null, reverse)).toBeUndefined()
    }
  })
})
