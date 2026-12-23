/**
 * @purpose Client-side layout wrapper: floating nav, docs sidebar, article surface, footer
 * @context Consumed by app/layout.tsx
 * @llm-note OpenOnion design system layout. Every route gets the floating
 *   SiteNav pill. Docs pages sit on the cool grey canvas: the sidebar on the
 *   canvas at left, the article on one white surface (radius 32), the
 *   "On this page" list beside it. The homes (/ and the seven translated
 *   ones in lib/i18n.ts) and the blog get the nav
 *   and the ink footer without the sidebar.
 */
'use client'

import { trackLinkClick } from '../lib/companyAnalytics'
import { useCallback, useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { getMarkdownPath } from '../lib/markdownMapping'
import { DocsSidebar } from './DocsSidebar'
import { MobileDocsDrawer } from './MobileDocsNav'
import { MobileSectionJump } from './MobileSectionJump'
import Footer from './Footer'
import { OnThisPage } from './OnThisPage'
import { HeadingAnchors } from './HeadingAnchors'
import { SiteNav } from './SiteNav'
import { LOCALE_INFO, isLocaleHome, localeFromPath } from '../lib/i18n'

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const markdown = getMarkdownPath(pathname)
  const isHome = isLocaleHome(pathname)
  const isBlog = pathname.startsWith('/blog')
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = useCallback(() => setMenuOpen(false), [])

  useEffect(() => {
    document.addEventListener('click', trackLinkClick, true)
    return () => document.removeEventListener('click', trackLinkClick, true)
  }, [])

  // The head script sets <html lang> on a full load; keep it right after a
  // client-side move between a translated home and the English docs.
  useEffect(() => {
    document.documentElement.setAttribute('lang', LOCALE_INFO[localeFromPath(pathname)].hreflang)
  }, [pathname])

  // The released reader snapshot needs the whole viewport for its own
  // navigation and source panes; the docs sidebar would make it unreadable.
  if (pathname === '/rem/demo') {
    return <>{children}</>
  }

  if (isHome) {
    return (
      <div className="flex min-h-screen flex-col">
        <SiteNav />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
    )
  }

  if (isBlog) {
    return (
      <div className="flex min-h-screen flex-col">
        <SiteNav />
        <main className="flex-1 px-3 pt-[84px] sm:px-6 sm:pt-[96px]">
          <div className="oo-surface mx-auto w-full max-w-[1232px] overflow-clip">{children}</div>
        </main>
        <HeadingAnchors />
        <Footer />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col">
      {markdown && <link rel="alternate" type="text/markdown" href={markdown} />}
      <SiteNav menuOpen={menuOpen} onMenu={() => setMenuOpen((o) => !o)} />
      <MobileDocsDrawer open={menuOpen} onClose={closeMenu} />
      <HeadingAnchors />

      <div className="mx-auto flex w-full max-w-[1280px] flex-1 gap-4 px-3 pt-[80px] sm:px-6 sm:pt-[96px]">
        {/* Desktop sidebar, on the canvas */}
        <aside className="sticky top-[96px] hidden h-[calc(100vh-112px)] w-60 shrink-0 md:block xl:w-64">
          <DocsSidebar />
        </aside>

        {/* The article on one white surface, with "On this page" beside it */}
        <main className="min-w-0 flex-1">
          <MobileSectionJump />
          <div className="oo-surface flex min-w-0 overflow-clip">
            <div className="doc-content min-w-0 flex-1">{children}</div>
            <div className="hidden flex-shrink-0 pr-4 pt-10 xl:block">
              <OnThisPage />
            </div>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  )
}
