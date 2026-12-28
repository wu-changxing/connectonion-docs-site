import { readFileSync } from 'node:fs'
import { getAllBlogPosts } from '../lib/blog-content.mjs'
import { englishRoutes, HREFLANG, LOCALES } from '../lib/i18n-content.mjs'

const localOnly = JSON.parse(readFileSync(new URL('../lib/local-only-docs.json', import.meta.url), 'utf8'))
/** True for a page written in one language that has no English page. */
export const isLocalOnly = (englishPath) => Object.hasOwn(localOnly, englishPath)

const read = () => JSON.parse(readFileSync(new URL('../lib/translated-docs.json', import.meta.url), 'utf8'))

/** [{ locale, path, englishPath, hreflang }] of every translated doc. */
export function translatedDocs() {
  return Object.entries(read()).flatMap(([englishPath, locales]) => locales.map((locale) => ({ locale, path: `/${locale}${englishPath}`, englishPath, hreflang: HREFLANG[locale] })))
}

export function translatedLangs() {
  return Object.fromEntries(translatedDocs().map((doc) => [doc.path, doc.hreflang]))
}

/** /ja/<doc> goes to the English doc until there is a translation, so a guessed
 *  or old address is never a 404. Temporary (302), because the translation can
 *  arrive later and a browser never forgets a 301. */
export function missingTranslationRedirects() {
  const translated = read()
  const routes = englishRoutes().filter((route) => !/^\/(blog|releases)\//.test(route))
  const posts = getAllBlogPosts().map((post) => post.href)
  return LOCALES.flatMap((locale) =>
    // A language without a blog has one rule for all of it, below.
    [...routes, ...(translated['/blog']?.includes(locale) ? posts : [])]
      .filter((route) => !translated[route]?.includes(locale))
      .map((route) => [`/${locale}${route}`, route]))
}
/** Whole sections that exist only in English: everything below these addresses. */
export function englishOnlySections() {
  const blog = read()['/blog'] ?? []
  return LOCALES.flatMap((l) => [...(blog.includes(l) ? [] : [`/${l}/blog`]), `/${l}/releases`].map((from) => [from, from.slice(l.length + 1)]))
}
