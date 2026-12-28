import { LOCALE_INFO, type Locale } from '../../lib/i18n'
import { isLocalOnly, translatedPathsFor } from '../../lib/translated-docs'

/** "Also available in: English · 中文 · …" above an article that has translations. */
export function LanguageLinks({ englishPath, current, label }: { englishPath: string; current: Locale; label: string }) {
  const links = [...(isLocalOnly(englishPath) ? [] : [{ locale: 'en' as Locale, path: englishPath }]), ...translatedPathsFor(englishPath)].filter((l) => l.locale !== current)
  if (links.length === 0) return null
  return (
    <p className="mb-8 text-sm text-gray-600" data-i18n-skip="">
      {label}:{' '}
      {links.map((l, i) => (
        <span key={l.locale}>
          {i > 0 && ' · '}
          <a href={l.path} hrefLang={LOCALE_INFO[l.locale].hreflang} lang={LOCALE_INFO[l.locale].hreflang}>{LOCALE_INFO[l.locale].name}</a>
        </span>
      ))}
    </p>
  )
}
