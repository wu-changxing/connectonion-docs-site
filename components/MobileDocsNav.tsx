/**
 * @purpose Phone drawer that holds the docs sidebar
 * @llm-note
 *   Imported by: [ClientLayout.tsx], which owns the open state and puts the
 *   menu button inside the floating SiteNav pill (the old separate mobile top
 *   bar is gone). Closes on route change and on backdrop tap; locks body
 *   scroll while open.
 */
'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { DocsSidebar } from './DocsSidebar'

export function MobileDocsDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname()

  useEffect(() => {
    onClose()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  if (!open) return null

  return (
    <div className="md:hidden">
      <div className="fixed inset-0 z-40 bg-black/50" onClick={onClose} aria-hidden="true" />
      <div
        id="mobile-docs-menu"
        className="fixed bottom-3 left-3 top-[80px] z-[45] w-[min(320px,calc(100vw-24px))] overflow-hidden rounded-[24px] border border-[var(--oo-border)] bg-[var(--oo-surface)] shadow-[var(--oo-shadow-raised)]"
      >
        <DocsSidebar />
      </div>
    </div>
  )
}
