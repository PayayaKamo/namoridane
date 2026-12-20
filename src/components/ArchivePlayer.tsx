import { useState } from 'react'
import { useI18n } from '../i18n'
import { clipUrl, type ArchiveSource } from '../lib/archive'

export function ArchivePlayer({ source, poster }: { source: ArchiveSource; poster: string }) {
  const { t } = useI18n()
  const [failed, setFailed] = useState(false)
  const src = clipUrl(source.clip)
  const gif = source.category === '动图封面'
  const label = t(gif ? 'archive.categories.动图封面' : 'archive.categories.视频')
  if (!src || failed)
    return (
      <div role="status">
        <p>{t('archive.clipFailed')}</p>
        {src && (
          <button className="btn btn-sm" onClick={() => setFailed(false)}>
            {t('archive.retry')}
          </button>
        )}
      </div>
    )
  return (
    <video
      aria-label={[label, source.title].filter(Boolean).join(' · ')}
      controls
      playsInline
      loop={gif}
      preload="none"
      poster={poster}
      src={src}
      onError={() => setFailed(true)}
    />
  )
}
