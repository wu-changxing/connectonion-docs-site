/**
 * @purpose The docs' languages: one list of locales, their paths, hreflang
 *   codes and own names, and the metadata helpers every home page shares
 * @llm-note English lives at /<doc>, every other language at /<locale>/<doc>.
 *   A translated doc is a file, content/<locale>/<doc>.md (see
 *   content/README.md); lib/translated-docs.ts knows which ones exist. An
 *   address with a locale in front but no translation redirects to English,
 *   so a rendered page's language is simply its prefix.
 */
import type { Metadata } from 'next'
import { twitterMeta } from './social'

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

/** The language of an address: /ja/quickstart is 'ja', /quickstart is 'en'. */
export function localeFromPath(pathname: string | null | undefined): Locale {
  const first = (pathname || '/').split(/[/?#]/)[1]
  return first !== 'en' && (LOCALES as readonly string[]).includes(first) ? (first as Locale) : 'en'
}

/** The English address of a page: /ja/quickstart → /quickstart, /ja → /. */
export function englishPathOf(pathname: string | null | undefined): string {
  const path = (pathname || '/').split(/[?#]/)[0].replace(/\/+$/, '') || '/'
  const locale = localeFromPath(path)
  return locale === 'en' ? path : path.slice(locale.length + 1) || '/'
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

/** localStorage keys: the language picked in the menu, and the one-time look at
 *  the browser's language (lib/locale-redirect.mjs). */
export const LOCALE_CHOICE_KEY = 'co-docs-locale'
export const LOCALE_AUTO_KEY = 'co-docs-locale-auto'
