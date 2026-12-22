/**
 * Locale-prefixed docs that are real pages. Every other /<locale>/<doc>
 * still redirects to the English doc (next.config.ts and Pages _redirects).
 */
import type { Metadata } from 'next'
import { twitterMeta } from './social'
import translatedDocs from './translated-docs.json'

const BASE_URL = 'https://docs.connectonion.com'
const LOCALE_OG = { zh: 'zh_CN', ja: 'ja_JP', ko: 'ko_KR', es: 'es_ES', fr: 'fr_FR', de: 'de_DE', 'pt-br': 'pt_BR' } as const
type DocLocale = keyof typeof LOCALE_OG

export type TranslatedDoc = {
  locale: DocLocale
  path: string
  englishPath: string
  hreflang: string
}

export const TRANSLATED_DOCS = translatedDocs as TranslatedDoc[]

const BY_PATH = new Map(TRANSLATED_DOCS.map((doc) => [doc.path, doc]))

export function translatedDocFromPath(pathname: string | null | undefined): TranslatedDoc | undefined {
  const path = (pathname || '/').split('?')[0].replace(/\/+$/, '') || '/'
  return BY_PATH.get(path)
}

export function translatedPathsFor(englishPath: string): TranslatedDoc[] {
  return TRANSLATED_DOCS.filter((doc) => doc.englishPath === englishPath)
}

export function comparisonLanguages() {
  const english = `${BASE_URL}/guides/cli-vs-mcp`
  return {
    en: english,
    'zh-CN': `${BASE_URL}/zh/guides/cli-vs-mcp`,
    ja: `${BASE_URL}/ja/guides/cli-vs-mcp`,
    ko: `${BASE_URL}/ko/guides/cli-vs-mcp`,
    'x-default': english,
  }
}

export function translatedGuideMetadata(doc: TranslatedDoc, title: string, description: string): Metadata {
  const url = `${BASE_URL}${doc.path}`
  const image = `${BASE_URL}/og-image.png`
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url, languages: comparisonLanguages() },
    openGraph: {
      title,
      description,
      url,
      siteName: 'ConnectOnion Docs',
      locale: LOCALE_OG[doc.locale],
      type: 'article',
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: twitterMeta({ title, description, images: [image] }),
  }
}
