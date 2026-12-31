import { useEffect, useState } from 'react'
import { useI18n } from '../i18n'
import { Icon } from './Icon'
import { Modal } from './Modal'
import './contact-links.css'

export const CONTACT_LINKS = [
  {
    id: 'github',
    footerKey: 'githubProfile',
    icon: 'share',
    href: 'https://github.com/payayakamo',
  },
  {
    id: 'repository',
    footerKey: 'repository',
    icon: 'layers',
    href: 'https://github.com/PayayaKamo/namoridane',
  },
  {
    id: 'xiaohongshu',
    footerKey: 'xiaohongshu',
    icon: 'spark',
    href: 'https://xhslink.cn/o/AmThiRAG07o',
  },
  {
    id: 'xiaohongshuAlt',
    footerKey: 'xiaohongshuAlt',
    icon: 'spark',
    href: 'https://xhslink.cn/o/22fet2ONRIv',
  },
  {
    id: 'annualReport',
    footerKey: 'annualReport',
    icon: 'chart',
    href: 'https://github.com/PayayaKamo/PayaYa-2026',
  },
] as const

const QR_URL = `${import.meta.env.BASE_URL}wechat-qr.webp`

export function WeChatLink({ card = false }: { card?: boolean }) {
  const { t } = useI18n()
  const label = t('about.links.wechat.label')
  const [preview, setPreview] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!preview) return
    const dismiss = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPreview(false)
    }
    window.addEventListener('keydown', dismiss)
    return () => window.removeEventListener('keydown', dismiss)
  }, [preview])

  return (
    <>
      <button
        type="button"
        className={card ? 'about-link about-link-wechat' : 'site-footer-link site-footer-wechat'}
        aria-haspopup="dialog"
        onPointerEnter={(event) => {
          if (event.pointerType === 'mouse' && !open) setPreview(true)
        }}
        onPointerLeave={() => setPreview(false)}
        onClick={(event) => {
          // 部分浏览器不会在点击时聚焦按钮，先让弹窗记住正确的返回位置。
          event.currentTarget.focus({ preventScroll: true })
          setPreview(false)
          setOpen(true)
        }}
      >
        {card ? (
          <>
            <span className="about-link-icon">
              <Icon name="qr" size={17} />
            </span>
            <span className="about-link-body">
              <span className="about-link-label">{label}</span>
              <span className="about-link-desc">{t('about.links.wechat.desc')}</span>
            </span>
            <span className="about-link-hint">{t('about.links.wechat.hint')}</span>
          </>
        ) : (
          <>
            {label}
            <Icon name="qr" size={14} />
          </>
        )}
        {preview && (
          <span className="about-qr" aria-hidden="true">
            <img src={QR_URL} alt="" width={180} height={180} />
            <span>{label}</span>
          </span>
        )}
      </button>
      {open && (
        <Modal title={label} onClose={() => setOpen(false)}>
          <a className="wechat-qr-full" href={QR_URL} target="_blank" rel="noopener noreferrer">
            <img src={QR_URL} alt={t('about.links.wechat.qrAlt')} width={360} height={360} />
            <span>
              {t('about.links.wechat.openImage')}
              <Icon name="share" size={13} />
            </span>
          </a>
        </Modal>
      )}
    </>
  )
}
