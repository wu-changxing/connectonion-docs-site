/**
 * Which docs exist in which languages, and the links between them.
 * lib/translated-docs.json is written by scripts/i18n/sync.mjs at every build:
 * { "/quickstart": ["zh", "ja"], … }.
 */
import type { Metadata } from 'next'
import { BASE_URL, LOCALE_INFO, englishPathOf, localeFromPath, type Locale } from './i18n'
import { twitterMeta } from './social'
import localOnlyDocs from './local-only-docs.json'
import translatedDocs from './translated-docs.json'

export type TranslatedDoc = {
  locale: Exclude<Locale, 'en'>
  path: string
  englishPath: string
  hreflang: string
}

const PAGES = translatedDocs as Record<string, string[]>
const hasTranslation = (englishPath: string, locale: Locale) => Object.hasOwn(PAGES, englishPath) && PAGES[englishPath].includes(locale)

/** True for a page written in one language that has no English page. */
export const isLocalOnly = (englishPath: string) => Object.hasOwn(localOnlyDocs, englishPath)

export function translatedPathsFor(englishPath: string): TranslatedDoc[] {
  if (!Object.hasOwn(PAGES, englishPath)) return []
  return (PAGES[englishPath] as TranslatedDoc['locale'][]).map((locale) => ({
    locale,
    path: `/${locale}${englishPath}`,
    englishPath,
    hreflang: LOCALE_INFO[locale].hreflang,
  }))
}

export const TRANSLATED_DOCS: TranslatedDoc[] = Object.keys(PAGES).flatMap(translatedPathsFor)

export function translatedDocFromPath(pathname: string | null | undefined): TranslatedDoc | undefined {
  const locale = localeFromPath(pathname)
  return translatedPathsFor(englishPathOf(pathname)).find((doc) => doc.locale === locale)
}

/** A link for a reader of this language: /quickstart → /ja/quickstart when that
 *  page exists, else the English page. Other addresses stay as they are. */
export function localizeHref(href: string, locale: Locale): string {
  if (locale === 'en' || !href.startsWith('/')) return href
  const [, path, rest] = href.match(/^([^?#]*)([^]*)$/)!
  const clean = path.replace(/\/+$/, '') || '/'
  if (clean === '/') return LOCALE_INFO[locale].path + rest
  return hasTranslation(clean, locale) ? `/${locale}${clean}${rest}` : href
}

/** Where the language menu goes from this page: the same page in that language,
 *  else that language's index of the section, else its home. */
export function pathInLocale(pathname: string | null | undefined, target: Locale): string {
  const english = englishPathOf(pathname)
  if (target === 'en') return isLocalOnly(english) ? `/${english.split('/')[1]}` : english
  const page = [english, `/${english.split('/')[1]}`].find((path) => hasTranslation(path, target))
  return page ? `/${target}${page}` : LOCALE_INFO[target].path
}

/** hreflang set for a doc and its translations; null when it has none. A page in
 *  one language only names itself. */
export function docLanguages(englishPath: string): Record<string, string> | null {
  const translations = translatedPathsFor(englishPath)
  if (translations.length === 0) return null
  if (isLocalOnly(englishPath)) return { [translations[0].hreflang]: `${BASE_URL}${translations[0].path}` }
  const english = `${BASE_URL}${englishPath}`
  return {
    en: english,
    ...Object.fromEntries(translations.map((doc) => [doc.hreflang, `${BASE_URL}${doc.path}`])),
    'x-default': english,
  }
}

export function translatedGuideMetadata(doc: TranslatedDoc, title: string, description: string): Metadata {
  const url = `${BASE_URL}${doc.path}`
  const image = `${BASE_URL}/og-image.png`
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url, languages: docLanguages(doc.englishPath)! },
    openGraph: {
      title,
      description,
      url,
      siteName: 'ConnectOnion Docs',
      locale: LOCALE_INFO[doc.locale].og,
      type: 'article',
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: twitterMeta({ title, description, images: [image] }),
  }
}
