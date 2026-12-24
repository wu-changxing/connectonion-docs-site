/**
 * @purpose GitHub star banner promoting repository with live star count and founder chat offer
 * @context A small launcher floats at bottom-right after the reader scrolls past the
 *          first screen; its full panel opens on request and dismissal persists
 * @llm-note Uses GitHub API for live star count, dark theme matching site design (gray-950),
 *           implements slide-in animation, persists dismissal state to avoid showing again
 *
 * These bugs must not return:
 *   1. It used to appear on a timer, which meant it covered the hero terminal on first
 *      paint — the one thing the page exists to show. It is scroll-gated now.
 *   2. The star count fetched github.com/wu-changxing/connectonion, which is not where
 *      the repo lives. It 404s, so the count silently never rendered.
 *   3. Release status is a decision surface. The banner must not cover candidate
 *      versions, promotion requirements, or blocker evidence on /releases or
 *      an individual release note.
 *   4. The full panel covered first-run commands and reference text on phones.
 *      Keep it behind the small launcher until the reader opens it.
 */
'use client'

import { trackCompanyEvent } from '../lib/companyAnalytics'
import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { englishPathOf, localeFromPath } from '../lib/i18n'
import { fill, ui } from '../lib/ui'
import { FaStar, FaTimes } from 'react-icons/fa'

export default function GitHubStarBanner() {
  const pathname = usePathname()
  const t = ui(localeFromPath(pathname))
  const page = englishPathOf(pathname)
  const isReleasePage = page === '/releases' || page.startsWith('/releases/')
  const isTrialPage = page === '/rem' || page.startsWith('/rem/')
  const [isVisible, setIsVisible] = useState(false)
  const [starCount, setStarCount] = useState<number | null>(null)
  const [isDismissed, setIsDismissed] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)

  useEffect(() => {
    setIsVisible(false)
    setIsExpanded(false)
    if (isReleasePage || isTrialPage) return

    const dismissed = localStorage.getItem('github-star-banner-dismissed')
    if (dismissed === 'true') {
      setIsDismissed(true)
      return
    }

    const onScroll = () => {
      if (window.scrollY > window.innerHeight * 0.9) {
        setIsVisible(true)
        window.removeEventListener('scroll', onScroll)
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })

    fetch('https://api.github.com/repos/openonion/connectonion')
      .then(res => res.json())
      .then(data => {
        if (data.stargazers_count) {
          setStarCount(data.stargazers_count)
        }
      })
      .catch(() => {
        // Fail silently
      })

    return () => window.removeEventListener('scroll', onScroll)
  }, [pathname, isReleasePage, isTrialPage])

  const handleDismiss = () => {
    setIsVisible(false)
    setIsExpanded(false)
    localStorage.setItem('github-star-banner-dismissed', 'true')
    setIsDismissed(true)
  }

  const handleStarClick = () => {
    trackCompanyEvent('github_click', { location: 'star_banner' })
    window.open('https://github.com/openonion/connectonion', '_blank')
    handleDismiss()
  }

  if (isDismissed || isReleasePage || isTrialPage) return null

  return (
    <div
      inert={!isVisible}
      className={`fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 transition-opacity duration-200 ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {isExpanded ? (
        <div className="relative w-[min(300px,calc(100vw-32px))] rounded-2xl border border-gray-200 bg-white p-4 shadow-2xl sm:w-[340px] sm:p-6">

          <button
            onClick={handleDismiss}
            className="absolute top-1 right-1 min-h-[48px] min-w-[48px] flex items-center justify-center rounded-full text-gray-500 hover:text-gray-900 transition-colors"
            aria-label={t.close}
          >
            <FaTimes className="w-3 h-3" />
          </button>

          <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-full border border-gray-200">
            <FaStar className="h-5 w-5 text-gray-900" />
          </div>

          <h3 className="mb-1 text-xl font-extrabold text-gray-900">
            {t.starTitle}
          </h3>
          <p className="mb-4 text-sm leading-relaxed text-gray-600">
            {t.starText}
          </p>

          <button
            onClick={handleStarClick}
            className="oo-btn oo-btn-secondary w-full flex-wrap py-2 text-sm"
          >
            <FaStar className="w-3.5 h-3.5" />
            <span>{t.starButton}</span>
            {starCount !== null && (
              <span className="text-xs font-normal opacity-70">· {fill(t.starCount, { n: starCount.toLocaleString() })}</span>
            )}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsExpanded(true)}
          className="oo-glass flex h-12 w-12 items-center justify-center rounded-full text-gray-900"
          aria-label={t.starShow}
          title={t.starHint}
        >
          <FaStar className="h-5 w-5" />
        </button>
      )}
    </div>
  )
}
