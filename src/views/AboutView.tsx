import { useMemo } from 'react'
import { useStore } from '../state/store'
import { useI18n } from '../i18n'
import { localeTag } from '../i18n/core'
import { archiveSites } from '../lib/archive'
import { Icon } from '../components/Icon'
import { CONTACT_LINKS, WeChatLink } from '../components/ContactLinks'

export function AboutView() {
  const { items, tags, getDate } = useStore()
  const { t, locale } = useI18n()

  const numberFormat = useMemo(() => new Intl.NumberFormat(localeTag(locale)), [locale])

  const summary = useMemo(() => {
    let yearFrom = ''
    let yearTo = ''
    for (const item of items) {
      const iso = getDate(item).iso || item.publishedAt
      const year = iso.slice(0, 4)
      if (!year) continue
      if (!yearFrom || year < yearFrom) yearFrom = year
      if (!yearTo || year > yearTo) yearTo = year
    }
    return {
      works: items.length,
      tags: tags.length,
      characters: tags.filter((tag) => tag.dimensionId === 'character').length,
      yearFrom,
      yearTo,
    }
  }, [items, tags, getDate])

  const years =
    summary.yearFrom && summary.yearTo
      ? summary.yearFrom === summary.yearTo
        ? summary.yearFrom
        : `${summary.yearFrom} — ${summary.yearTo}`
      : '—'

  const buildTime = useMemo(() => {
    const date = new Date(__BUILD_TIME__)
    if (Number.isNaN(date.getTime())) return __BUILD_TIME__
    return new Intl.DateTimeFormat(localeTag(locale), {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Shanghai',
      timeZoneName: 'short',
    }).format(date)
  }, [locale])

  const facts: { label: string; value: string }[] = [
    { label: t('about.site.version'), value: `v${__APP_VERSION__}` },
    { label: t('about.site.buildTime'), value: buildTime },
    { label: t('about.site.works'), value: numberFormat.format(summary.works) },
    { label: t('about.site.years'), value: years },
    { label: t('about.site.characters'), value: numberFormat.format(summary.characters) },
    { label: t('about.site.tags'), value: numberFormat.format(summary.tags) },
    { label: t('shell.nav.archive'), value: numberFormat.format(__ARCHIVE_COUNT__) },
    { label: t('about.site.sources'), value: numberFormat.format(archiveSites.length) },
    { label: t('shell.nav.notes'), value: numberFormat.format(__NOTE_COUNT__) },
    { label: t('about.site.illustrations'), value: numberFormat.format(__NOTE_IMAGE_COUNT__) },
  ]

  return (
    <div className="about">
      <header className="about-head">
        <div className="page-eyebrow">{t('about.eyebrow')}</div>
        <h1 className="about-title">{t('about.title')}</h1>
        <p className="about-lead">{t('about.lead')}</p>
      </header>

      <section className="about-section">
        <h2 className="about-section-title">{t('about.findMe')}</h2>
        <div className="about-links">
          {CONTACT_LINKS.map(({ id, icon, href }) => (
            <AboutLink
              key={id}
              href={href}
              icon={icon}
              label={t(`about.links.${id}.label`)}
              desc={t(`about.links.${id}.desc`)}
            />
          ))}
          <WeChatLink card />
        </div>
      </section>

      <section className="about-section">
        <h2 className="about-section-title">{t('about.site.title')}</h2>
        <dl className="about-facts">
          {facts.map((fact) => (
            <div className="about-fact" key={fact.label}>
              <dt>{fact.label}</dt>
              <dd className="num">{fact.value}</dd>
            </div>
          ))}
        </dl>
        <p className="about-note">{t('about.site.note')}</p>
      </section>
    </div>
  )
}

function AboutLink({ href, icon, label, desc }: { href: string; icon: string; label: string; desc: string }) {
  return (
    <a className="about-link" href={href} target="_blank" rel="noopener noreferrer">
      <span className="about-link-icon">
        <Icon name={icon} size={17} />
      </span>
      <span className="about-link-body">
        <span className="about-link-label">{label}</span>
        <span className="about-link-desc">{desc}</span>
      </span>
      <Icon name="share" size={14} className="about-link-arrow" />
    </a>
  )
}
