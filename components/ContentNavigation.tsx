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
import { localizedDocHref, translatedDocFromPath } from '../lib/translated-docs'

export function ContentNavigation() {
  const pathname = usePathname()
  const path = translatedDocFromPath(pathname)?.englishPath ?? pathname
  // GuideArticle renders its localized install section before related links.
  const section = path.split('/')[1]
  const showInstall = !['guides', 'blog', 'links', 'roadmap', 'releases', 'threat-model'].includes(section)
  return (
    <>
      {showInstall && <InstallConnectOnion />}
      <PageLinks pathname={pathname} />
    </>
  )
}

function PageLinks({ pathname }: { pathname: string }) {
  const currentDoc = translatedDocFromPath(pathname)
  const currentPage = getPageByHref(currentDoc?.englishPath ?? pathname)
  const labels = currentDoc?.locale === 'zh' ? ['上一篇', '下一篇'] : currentDoc?.locale === 'ja' ? ['前のページ', '次のページ'] : ['Previous', 'Next']
  if (!currentPage) return null

  const { prev, next } = currentPage
  const prevPage = prev ? getPageByHref(prev.href) : null
  const nextPage = next ? getPageByHref(next.href) : null
  const prevHref = prev ? localizedDocHref(pathname, prev.href) : null
  const nextHref = next ? localizedDocHref(pathname, next.href) : null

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
              <span className="text-[13px] font-semibold">{labels[0]}</span>
            </div>
            {prevPage?.section && (
              <div className="text-xs font-semibold text-[var(--oo-text-muted)]">{prevPage.section}</div>
            )}
            <div className="text-base font-semibold text-gray-900 leading-snug">{prev.title}</div>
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
              <span className="text-[13px] font-semibold">{labels[1]}</span>
            </div>
            {nextPage?.section && (
              <div className="text-xs font-semibold text-[var(--oo-text-muted)]">{nextPage.section}</div>
            )}
            <div className="text-base font-semibold text-gray-900 leading-snug">{next.title}</div>
          </Link>
        ) : (
          <div />
        )}
      </div>
    </div>
  )
}