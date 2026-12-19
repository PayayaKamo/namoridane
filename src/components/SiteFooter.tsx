import { useI18n } from '../i18n'
import { CONTACT_LINKS, WeChatLink } from './ContactLinks'
import { Icon } from './Icon'

export function SiteFooter() {
  const { t } = useI18n()

  return (
    <footer className="site-footer">
      <span className="site-footer-copy">{t('shell.footerCopy')}</span>
      {CONTACT_LINKS.map(({ href, footerKey }) => (
        <a
          key={href}
          className="site-footer-link"
          href={href}
          target="_blank"
          rel="noopener noreferrer"
        >
          {t(`shell.footer.${footerKey}`)}
          <Icon name="share" size={12} />
        </a>
      ))}
      <WeChatLink />
    </footer>
  )
}
