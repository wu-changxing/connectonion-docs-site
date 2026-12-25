/**
 * @purpose Bottom-of-page navigation component showing prev/next links and example series progress dots
 * @llm-note
 *   Dependencies: imports from [next/link, next/navigation, lucide-react, lib/navigation] | imported by [app/page.tsx, app/quickstart/page.tsx, app/agent/page.tsx, +28 more pages]
 *   Data flow: receives pathname from usePathname() → getPageByHref() returns {prev, next, section, exampleIndex} → renders prev/next buttons + progress dots
 *   State/Effects: reads URL pathname | no state mutations | no API calls | client-side navigation via Link
 *   Integration: exposes ContentNavigation component | uses lib/navigation for page metadata | returns null if page not in navigation map
 *   UX: example series shows dots with active indicator (purple w-8 vs gray w-2) | prev/next buttons with hover effects | empty div spacers for alignment
 */
'use client'

import { InstallConnectOnion } from './InstallConnectOnion'
import Link from 'next/link'
import { HiOutlineArrowLeft, HiOutlineArrowRight } from 'react-icons/hi2'
import { usePathname } from 'next/navigation'
import { getPageByHref } from '../lib/navigation'
import { englishPathOf, localeFromPath } from '../lib/i18n'
import { localizeHref } from '../lib/translated-docs'
import { navSection, navTitle, ui } from '../lib/ui'

export function ContentNavigation({ installShown = false }: { installShown?: boolean } = {}) {
  const pathname = usePathname()
  // Guides render their localized install section before related links.
  const section = englishPathOf(pathname).split('/')[1]
  const showInstall = englishPathOf(pathname) !== '/cli/gsheet' && !['guides', 'blog', 'links', 'roadmap', 'releases', 'threat-model'].includes(section)
  return (
    <>
      {!installShown && showInstall && <InstallConnectOnion lang={localeFromPath(pathname)} />}
      <PageLinks pathname={pathname} />
    </>
  )
}

function PageLinks({ pathname }: { pathname: string }) {
  const locale = localeFromPath(pathname)
  const t = ui(locale)
  const currentPage = getPageByHref(englishPathOf(pathname))
  if (!currentPage) return null

  const { prev, next } = currentPage
  const prevPage = prev ? getPageByHref(prev.href) : null
  const nextPage = next ? getPageByHref(next.href) : null
  const prevHref = prev ? localizeHref(prev.href, locale) : null
  const nextHref = next ? localizeHref(next.href, locale) : null

  return (
    <div className="mt-16 pt-10 border-t border-gray-200">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {prev && prevHref ? (
          <Link
            href={prevHref}
            className="oo-card oo-card-link group flex flex-col gap-2 p-6"
          >
            <div className="flex items-center gap-2 text-gray-500 group-hover:text-gray-600 transition-colors">
              <HiOutlineArrowLeft className="w-3.5 h-3.5" />
              <span className="text-[13px] font-semibold">{t.previous}</span>
            </div>
            {prevPage?.section && (
              <div className="text-xs font-semibold text-[var(--oo-text-muted)]">{navSection(locale, prevPage.section)}</div>
            )}
            <div className="text-base font-semibold text-gray-900 leading-snug">{navTitle(locale, prev.href, prev.title)}</div>
          </Link>
        ) : (
          <div />
        )}

        {next && nextHref ? (
          <Link
            href={nextHref}
            className="oo-card oo-card-link group flex flex-col gap-2 p-6 sm:items-end sm:text-right"
          >
            <div className="flex items-center gap-2 text-gray-500 group-hover:text-gray-600 transition-colors sm:flex-row-reverse">
              <HiOutlineArrowRight className="w-3.5 h-3.5" />
              <span className="text-[13px] font-semibold">{t.next}</span>
            </div>
            {nextPage?.section && (
              <div className="text-xs font-semibold text-[var(--oo-text-muted)]">{navSection(locale, nextPage.section)}</div>
            )}
            <div className="text-base font-semibold text-gray-900 leading-snug">{navTitle(locale, next.href, next.title)}</div>
          </Link>
        ) : (
          <div />
        )}
      </div>
    </div>
  )
}