/**
 * @purpose The docs home's languages: one list of locales, their paths, hreflang
 *   codes and own names, and the metadata helpers every home page shares
 * @llm-note Home pages are translated for every locale. A few docs listed in
 *   lib/translated-docs.json are also real pages (the CLI vs MCP comparison
 *   in zh, ja and ko). Every other /<locale>/<doc> still redirects to the
 *   English doc. English lives at /, locale homes at /<path>.
 *
 *   localeFromPath returns the locale of a home or a translated doc, so
 *   html lang, the nav and the footer follow the page. Untranslated
 *   locale-prefixed URLs never render: next.config.ts redirects them.
 */
import type { Metadata } from 'next'
import { twitterMeta } from './social'
import { TRANSLATED_DOCS, translatedDocFromPath } from './translated-docs'

export const BASE_URL = 'https://docs.connectonion.com'

export const LOCALES = ['en', 'zh', 'ja', 'ko', 'es', 'fr', 'de', 'pt-br'] as const
export type Locale = (typeof LOCALES)[number]

export const LOCALE_INFO: Record<
  Locale,
  {
    /** The home page's path. */
    path: string
    /** hreflang and the html lang attribute. */
    hreflang: string
    /** Open Graph locale. */
    og: string
    /** The language's name in itself, for the switcher. */
    name: string
    /** The switcher's short label. */
    short: string
  }
> = {
  en: { path: '/', hreflang: 'en', og: 'en_US', name: 'English', short: 'EN' },
  zh: { path: '/zh', hreflang: 'zh-CN', og: 'zh_CN', name: '中文', short: '中文' },
  ja: { path: '/ja', hreflang: 'ja', og: 'ja_JP', name: '日本語', short: '日本語' },
  ko: { path: '/ko', hreflang: 'ko', og: 'ko_KR', name: '한국어', short: '한국어' },
  es: { path: '/es', hreflang: 'es', og: 'es_ES', name: 'Español', short: 'ES' },
  fr: { path: '/fr', hreflang: 'fr', og: 'fr_FR', name: 'Français', short: 'FR' },
  de: { path: '/de', hreflang: 'de', og: 'de_DE', name: 'Deutsch', short: 'DE' },
  'pt-br': { path: '/pt-br', hreflang: 'pt-BR', og: 'pt_BR', name: 'Português', short: 'PT' },
}

/** The locale of a translated home or translated doc, else 'en'.
 *  /zh is Chinese. /zh/guides/cli-vs-mcp is the Chinese comparison.
 *  /zh/quickstart is not a translated page, so it stays 'en'
 *  (and next.config.ts redirects it to /quickstart). */
export function localeFromPath(pathname: string | null | undefined): Locale {
  const path = (pathname || '/').split('?')[0].replace(/\/+$/, '') || '/'
  for (const locale of LOCALES) {
    if (locale !== 'en' && path === LOCALE_INFO[locale].path) return locale
  }
  return translatedDocFromPath(path)?.locale ?? 'en'
}

/** Where the language menu goes from this page: the same page in that language,
 *  else that language's index of the section, else its home. */
export function pathInLocale(pathname: string | null | undefined, locale: Locale): string {
  const path = (pathname || '/').split('?')[0].replace(/\/+$/, '') || '/'
  if (isLocaleHome(path)) return LOCALE_INFO[locale].path
  const english = translatedDocFromPath(path)?.englishPath ?? path
  if (locale === 'en') return english
  const inLocale = (englishPath: string) =>
    TRANSLATED_DOCS.find((doc) => doc.locale === locale && doc.englishPath === englishPath)?.path
  return inLocale(english) ?? inLocale(`/${english.split('/')[1]}`) ?? LOCALE_INFO[locale].path
}

/** True on one of the eight home pages. */
export function isLocaleHome(pathname: string | null | undefined): boolean {
  const p = pathname || '/'
  return LOCALES.some((l) => LOCALE_INFO[l].path === p)
}

/** Absolute URL of a locale's home. English is the bare origin, as before. */
export function homeUrl(locale: Locale): string {
  return locale === 'en' ? BASE_URL : `${BASE_URL}${LOCALE_INFO[locale].path}`
}

/** The full hreflang set for the home pages, x-default to English. Written out
 *  key by key so the object satisfies Next's typed language codes. */
export function homeLanguages() {
  return {
    en: homeUrl('en'),
    'zh-CN': homeUrl('zh'),
    ja: homeUrl('ja'),
    ko: homeUrl('ko'),
    es: homeUrl('es'),
    fr: homeUrl('fr'),
    de: homeUrl('de'),
    'pt-BR': homeUrl('pt-br'),
    'x-default': homeUrl('en'),
  }
}

export function homeAlternates(locale: Locale): NonNullable<Metadata['alternates']> {
  return { canonical: homeUrl(locale), languages: homeLanguages() }
}

/** Metadata for a translated home: its own title and description, canonical,
 *  the hreflang set and Open Graph in that locale. */
export function localeHomeMetadata(locale: Locale, title: string, description: string): Metadata {
  const url = homeUrl(locale)
  const image = `${BASE_URL}/og-image.png`
  return {
    title: { absolute: title },
    description,
    alternates: homeAlternates(locale),
    openGraph: {
      title,
      description,
      url,
      siteName: 'ConnectOnion Docs',
      locale: LOCALE_INFO[locale].og,
      alternateLocale: LOCALES.filter((l) => l !== locale).map((l) => LOCALE_INFO[l].og),
      type: 'website',
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: twitterMeta({ title, description, images: [image] }),
  }
}

/** localStorage keys: an explicit choice in the switcher, and the one-time
 *  browser-language check on /. */
export const LOCALE_CHOICE_KEY = 'co-docs-locale'
export const LOCALE_AUTO_KEY = 'co-docs-locale-auto'

/** The supported locale for the reader's first preferred language, or null. */
export function matchBrowserLocale(languages: readonly string[]): Locale | null {
  for (const tag of languages) {
    const primary = tag.toLowerCase().split('-')[0]
    if (primary === 'en') return 'en'
    if (primary === 'pt') return 'pt-br'
    if ((LOCALES as readonly string[]).includes(primary)) return primary as Locale
  }
  return null
}
