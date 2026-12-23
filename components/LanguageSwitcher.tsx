/**
 * @purpose The nav's language menu: a small pill that opens a list of the
 *   eight languages, each named in itself
 * @context Rendered by SiteNav on every route. Each entry links to this page in
 *   that language; pathInLocale picks the section index or the home when the
 *   page has no translation.
 * @llm-note A plain link list, not a select, so it works with any pointer and
 *   without script. Picking a language remembers it in localStorage, which
 *   stops LocaleRedirect from second-guessing the reader on /.
 */
'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { HiOutlineCheck, HiOutlineChevronDown, HiOutlineLanguage } from 'react-icons/hi2'
import { LOCALES, LOCALE_CHOICE_KEY, LOCALE_INFO, pathInLocale, type Locale } from '../lib/i18n'

const LABEL: Record<Locale, string> = {
  en: 'Language',
  zh: '语言',
  ja: '言語',
  ko: '언어',
  es: 'Idioma',
  fr: 'Langue',
  de: 'Sprache',
  'pt-br': 'Idioma',
}

export function LanguageSwitcher({ current, pathname }: { current: Locale; pathname: string | null }) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const menuId = useId()

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const remember = (l: Locale) => {
    try {
      localStorage.setItem(LOCALE_CHOICE_KEY, l)
    } catch {}
  }

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`${LABEL[current]}: ${LOCALE_INFO[current].name}`}
        className={`inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[15px] font-medium transition-colors hover:bg-[var(--oo-surface-sunk)] hover:text-[var(--oo-text)] ${
          open ? 'bg-[var(--oo-surface-sunk)] text-[var(--oo-text)]' : 'text-[var(--oo-text-muted)]'
        }`}
      >
        <HiOutlineLanguage className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
        <span lang={LOCALE_INFO[current].hreflang}>{LOCALE_INFO[current].short}</span>
        <HiOutlineChevronDown
          className={`h-3.5 w-3.5 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>
      <ul
        id={menuId}
        hidden={!open}
        aria-label={LABEL[current]}
        className="absolute right-0 top-[calc(100%+12px)] z-50 w-52 rounded-[var(--oo-radius-lg)] border border-[var(--oo-border)] bg-[var(--oo-surface)] p-1.5 shadow-[var(--oo-shadow-raised)]"
      >
        {LOCALES.map((l) => {
          const active = l === current
          return (
            <li key={l}>
              <a
                href={pathInLocale(pathname, l)}
                hrefLang={LOCALE_INFO[l].hreflang}
                lang={LOCALE_INFO[l].hreflang}
                aria-current={active ? 'true' : undefined}
                onClick={() => {
                  remember(l)
                  setOpen(false)
                }}
                className={`flex min-h-11 items-center justify-between gap-3 rounded-full px-4 text-[15px] no-underline transition-colors hover:bg-[var(--oo-surface-sunk)] ${
                  active ? 'bg-[var(--oo-surface-sunk)] font-semibold text-[var(--oo-text)]' : 'font-medium text-[var(--oo-text)]'
                }`}
              >
                {LOCALE_INFO[l].name}
                {active && <HiOutlineCheck className="h-4 w-4 shrink-0 text-[var(--oo-success)]" aria-hidden="true" />}
              </a>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
