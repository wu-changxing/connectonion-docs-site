/**
 * @purpose On a reader's first visit to /, send them to the home in their
 *   browser's language if the docs home has one
 * @context Rendered only by app/page.tsx (the English home). Client-side on
 *   purpose: the server always answers / in English, so crawlers and links
 *   see one stable page.
 * @llm-note Runs once per browser: it never fires again after it has looked,
 *   and never when the reader has picked a language in the switcher.
 */
'use client'

import { useEffect } from 'react'
import { LOCALE_AUTO_KEY, LOCALE_CHOICE_KEY, LOCALE_INFO, matchBrowserLocale } from '../../lib/i18n'

export function LocaleRedirect() {
  useEffect(() => {
    try {
      if (window.location.pathname !== '/') return
      if (localStorage.getItem(LOCALE_CHOICE_KEY) || localStorage.getItem(LOCALE_AUTO_KEY)) return
      localStorage.setItem(LOCALE_AUTO_KEY, '1')
      const langs = navigator.languages?.length ? navigator.languages : [navigator.language]
      const match = matchBrowserLocale(langs)
      if (match && match !== 'en') {
        window.location.replace(LOCALE_INFO[match].path + window.location.search + window.location.hash)
      }
    } catch {}
  }, [])
  return null
}
