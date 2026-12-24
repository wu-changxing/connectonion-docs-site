import type { Locale } from './i18n'
import { localizeHref } from './translated-docs'

/** Links in a rendered article: to this language's page when there is one. A link
 *  that shows its own address stays, and one the site cannot follow becomes text. */
export function localizeLinks(html: string, locale: Locale, current: string): string {
  return html.replace(/<a href="([^"]*)"([^>]*)>([^]*?)<\/a>/g, (tag, href: string, rest: string, label: string) => {
    // ../connect.md and friends point into the package's docs folder, not at a page.
    if (/^(\.\.?\/)?[\w./-]+\.md(#|$)/.test(href) && !href.startsWith('/')) return label
    const local = href.replace(/^https:\/\/docs\.connectonion\.com(?=\/)/, '')
    if (!local.startsWith('/') || label === href) return tag
    const target = localizeHref(local, locale)
    // "English version" on the Chinese page means the English page.
    if (target === current && locale !== 'en') return `<a href="${local}" hrefLang="en"${rest}>${label}</a>`
    // A Japanese guide marks links to English pages; this page is in Japanese now.
    return `<a href="${target}"${rest}>${target === local ? label : label.replace(/（英語）$/, '')}</a>`
  })
}
