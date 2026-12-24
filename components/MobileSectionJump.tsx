'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { localeFromPath } from '../lib/i18n'
import { ui } from '../lib/ui'
import { HiOutlineListBullet } from 'react-icons/hi2'

interface Heading {
  id: string
  text: string
  level: number
}

export function MobileSectionJump() {
  const [headings, setHeadings] = useState<Heading[]>([])
  const pathname = usePathname()
  const t = ui(localeFromPath(pathname))

  useEffect(() => {
    setHeadings([])
    const timer = setTimeout(() => {
      const elements = Array.from(document.querySelectorAll('h2.heading-2, h3.heading-3'))
      const items: Heading[] = elements.map(el => {
        if (!el.id) {
          const slug = (el.textContent || '')
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9\s-]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-')
            .replace(/^-|-$/g, '')
            .slice(0, 60)
          el.id = slug
        }
        ;(el as HTMLElement).style.scrollMarginTop = '7rem'
        return {
          id: el.id,
          text: el.textContent?.trim() || '',
          level: parseInt(el.tagName[1]),
        }
      }).filter(h => h.text && h.id)
      setHeadings(items)
    }, 100)
    return () => clearTimeout(timer)
  }, [pathname])

  if (headings.length < 4) return null

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value
    if (!id) return
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' })
    e.target.value = ''
  }

  return (
    <div className="md:hidden sticky top-[76px] z-30 pb-2">
      <div className="oo-glass relative flex min-h-11 items-center gap-2.5 rounded-full px-4">
        <HiOutlineListBullet className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
        <select
          onChange={handleChange}
          defaultValue=""
          className="min-w-0 w-full min-h-11 text-[14px] text-gray-900 font-medium bg-transparent appearance-none cursor-pointer pr-5"
          aria-label={t.jumpToSection}
        >
          <option value="" disabled className="text-gray-500">{t.jumpToSection}…</option>
          {headings.map(h => (
            <option key={h.id} value={h.id} className="text-gray-900">
              {h.level === 3 ? '  · ' : ''}{h.text}
            </option>
          ))}
        </select>
        <svg className="w-3 h-3 text-gray-500 absolute right-3 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>
  )
}
