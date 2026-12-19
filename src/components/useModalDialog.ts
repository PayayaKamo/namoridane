import { useLayoutEffect, useRef, type KeyboardEvent } from 'react'

/** Native modal dialogs make the entire background inert, including sibling portals. */
export function useModalDialog() {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current!
    const overflow = document.body.style.overflow
    const opener = document.activeElement
    document.body.style.overflow = 'hidden'
    dialog.showModal()
    dialog.querySelector<HTMLElement>('[data-initial-focus]')?.focus({ preventScroll: true })
    return () => {
      dialog.close()
      document.body.style.overflow = overflow
      if (opener instanceof HTMLElement && opener.isConnected && opener !== document.body) {
        opener.focus({ preventScroll: true })
      }
    }
  }, [])
  return ref
}

// Chromium can leave a native dialog for the browser toolbar at the ends of the tab order.
// Recompute after tab changes so collapsed panels and disabled controls are skipped.
export function containDialogKeys(event: KeyboardEvent<HTMLDialogElement>) {
  event.stopPropagation()
  if (
    event.key !== 'Tab' ||
    event.defaultPrevented ||
    event.ctrlKey ||
    event.altKey ||
    event.metaKey
  )
    return
  const dialog = event.currentTarget
  const controls = Array.from(
    dialog.querySelectorAll<HTMLElement>(
      'button, a[href], input, select, textarea, [tabindex], [contenteditable="true"], video[controls]',
    ),
  ).filter(
    (el) =>
      el.tabIndex >= 0 &&
      !el.matches(':disabled') &&
      !el.closest('[inert]') &&
      el.getClientRects().length > 0 &&
      getComputedStyle(el).visibility === 'visible',
  )
  const next = tabWrapTarget(
    controls,
    dialog.ownerDocument.activeElement as HTMLElement | null,
    event.shiftKey,
  )
  if (next || !controls.length) {
    event.preventDefault()
    next?.focus()
  }
}

export function tabWrapTarget<T>(items: T[], active: T | null, reverse: boolean) {
  if (!items.length) return
  const index = active == null ? -1 : items.indexOf(active)
  if (index < 0 || index === (reverse ? 0 : items.length - 1))
    return items[reverse ? items.length - 1 : 0]
}
