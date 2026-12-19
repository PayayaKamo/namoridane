import { useI18n } from '../i18n'
import type { ThemePreference } from '../lib/theme'
import { useStore } from '../state/store'
import { Icon } from './Icon'

const options = ['system', 'light', 'dark'] as const
const icons = { system: 'contrast', light: 'sun', dark: 'moon' }

/** 使用原生选择器，侧栏折叠后仍可用键盘和触摸选择全部三种模式。 */
export function ThemeSwitch({ compact = false }: { compact?: boolean }) {
  const { themePreference, setThemePreference } = useStore()
  const { t } = useI18n()
  const current = t(`shell.theme.${themePreference}`)

  return (
    <label
      className={`theme-switch btn${compact ? ' btn-soft btn-sm' : ''}`}
      title={`${t('common.theme')} · ${current}`}
    >
      <Icon name={icons[themePreference]} size={15} />
      <span aria-hidden="true">{current}</span>
      <Icon name="down" size={12} />
      <select
        aria-label={t('common.theme')}
        value={themePreference}
        onChange={(event) => setThemePreference(event.target.value as ThemePreference)}
      >
        {options.map((mode) => (
          <option key={mode} value={mode}>
            {t(`shell.theme.${mode}`)}
          </option>
        ))}
      </select>
    </label>
  )
}
