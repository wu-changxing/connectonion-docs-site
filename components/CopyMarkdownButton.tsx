/**
 * @purpose Copy/download button for markdown content with floating mobile FAB and desktop inline buttons
 * @llm-note
 *   Dependencies: imports from [react, lucide-react] | imported by [app/page.tsx, app/agent/page.tsx, app/tools/page.tsx, +26 more pages]
 *   Data flow: receives {markdownPath?: string, content?: string} → fetch(markdownPath) or use content → copy to clipboard or download as .md file
 *   State/Effects: manages {copied, loading, error, showFloating} states | fetches markdown from public folder | writes to navigator.clipboard | creates Blob for download | haptic feedback (navigator.vibrate 50ms)
 *   Integration: exposes CopyMarkdownButton component | two modes: markdownPath (fetch) or directContent (prop) | backward compatible
 *   Performance: lazy loads markdown on mount | scroll listener for floating button (100px threshold) | cleanup on unmount
 *   UX: floating FAB on mobile (bottom-right, appears after 100px scroll) | desktop inline buttons | green success state (2s) | loading spinner | haptic feedback
 */
'use client'

import { trackCompanyEvent } from '../lib/companyAnalytics'
import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { HiOutlineClipboard, HiOutlineCheck, HiOutlineArrowDownTray, HiOutlineArrowPath } from 'react-icons/hi2'
import { localeFromPath } from '../lib/i18n'
import { ui } from '../lib/ui'

interface CopyMarkdownButtonProps {
  // For new implementation with static files
  markdownPath?: string
  // For backward compatibility with existing pages
  content?: string
  filename?: string
  className?: string
  // Control mobile behavior
  floatingMobile?: boolean
  showMobileLabel?: boolean
}

export function CopyMarkdownButton({ 
  markdownPath,
  content: directContent,
  filename = 'content.md', 
  className = '',
  floatingMobile = true,
  showMobileLabel = false
}: CopyMarkdownButtonProps) {
  const t = ui(localeFromPath(usePathname()))
  const [copied, setCopied] = useState(false)
  const [content, setContent] = useState(directContent || '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const [showFloating, setShowFloating] = useState(false)

  // If markdownPath is provided, fetch the content
  useEffect(() => {
    if (markdownPath && !directContent) {
      setLoading(true)
      setError(false)
      
      fetch(markdownPath)
        .then(res => {
          if (!res.ok) throw new Error('Failed to load markdown')
          return res.text()
        })
        .then(text => {
          setContent(text)
          setLoading(false)
        })
        .catch(err => {
          console.error('Failed to load markdown:', err)
          setError(true)
          setLoading(false)
        })
    }
  }, [markdownPath, directContent])

  // Handle floating button visibility on mobile
  useEffect(() => {
    if (floatingMobile) {
      const handleScroll = () => {
        setShowFloating(window.scrollY > 100)
      }
      window.addEventListener('scroll', handleScroll)
      return () => window.removeEventListener('scroll', handleScroll)
    }
  }, [floatingMobile])

  const handleCopy = async () => {
    if (!content || loading) return
    
    try {
      await navigator.clipboard.writeText(content)
      trackCompanyEvent('copy_docs_for_ai', { location: 'page' })
      setCopied(true)
      
      // Haptic feedback for mobile (if supported)
      if ('vibrate' in navigator) {
        navigator.vibrate(50)
      }
      
      // Reset after 2 seconds
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const handleDownload = () => {
    // If we have a markdown path, use direct download
    if (markdownPath) {
      const link = document.createElement('a')
      link.href = markdownPath
      link.download = markdownPath.split('/').pop() || filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } 
    // Otherwise use the blob method for backward compatibility
    else if (content) {
      const blob = new Blob([content], { type: 'text/markdown' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    }
  }

  // Don't render if there's an error loading
  if (error) return null

  return (
    <>
      <span role="status" aria-live="polite" className="sr-only">{copied ? t.copied : ''}</span>
      {/* Desktop buttons - hidden on mobile if using floating */}
      <div className={`${floatingMobile ? 'hidden lg:flex' : 'flex'} gap-2 ${className}`}>
        {/* Copy Button */}
        <button
          onClick={handleCopy}
          disabled={loading || !content}
          className={`
            relative flex min-h-9 min-w-9 items-center justify-center gap-2 px-4 py-1.5
            ${copied
              ? 'bg-white border-gray-900 text-gray-900'
              : 'bg-white border-gray-200 text-gray-900 hover:border-gray-900'
            }
            border rounded-full
            transition-all duration-200 ease-out
            text-sm font-semibold
            ${loading || !content ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            active:scale-95
          `}
          title={copied ? t.copiedToClipboard : t.copyToClipboard}
          aria-label={copied ? t.copiedToClipboard : t.copyToClipboard}
        >
          {loading ? (
            <>
              <HiOutlineArrowPath className="w-4 h-4 animate-spin" />
              <span className={showMobileLabel ? 'inline' : 'hidden sm:inline'}>{t.loading}</span>
            </>
          ) : copied ? (
            <>
              <HiOutlineCheck className="w-4 h-4 animate-in fade-in zoom-in duration-200" />
              <span className={showMobileLabel ? 'inline' : 'hidden sm:inline'}>{t.copied}</span>
            </>
          ) : (
            <>
              <HiOutlineClipboard className="w-4 h-4" />
              <span className={showMobileLabel ? 'inline' : 'hidden sm:inline'}>{showMobileLabel ? t.copyPage : t.copy}</span>
            </>
          )}
        </button>
        
        {/* Download Button - only on larger screens */}
        <div className="hidden sm:block">
          {markdownPath ? (
            <a
              href={markdownPath}
              download={markdownPath.split('/').pop() || filename}
              className="
                flex min-h-9 items-center gap-2 px-4 py-1.5
                bg-white border border-gray-200 text-gray-900
                hover:border-gray-900
                rounded-full
                transition-all duration-200 ease-out
                text-sm font-semibold cursor-pointer
                active:scale-95
              "
              title={t.downloadMarkdown}
            >
              <HiOutlineArrowDownTray className="w-4 h-4" />
              <span className="hidden sm:inline">{t.download}</span>
            </a>
          ) : (
            <button
              onClick={handleDownload}
              disabled={loading || !content}
              className={`
                flex min-h-9 items-center gap-2 px-4 py-1.5
                bg-white border border-gray-200 text-gray-900
                hover:border-gray-900
                rounded-full
                transition-all duration-200 ease-out
                text-sm font-semibold
                ${loading || !content ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                active:scale-95
              `}
              title={t.downloadMarkdown}
            >
              <HiOutlineArrowDownTray className="w-4 h-4" />
              <span className="hidden sm:inline">{t.download}</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile floating button */}
      {floatingMobile && (
        <div className={`
          lg:hidden fixed bottom-6 right-6 z-40
          transition-all duration-300 transform
          ${showFloating ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0 pointer-events-none'}
        `}>
          <button
            inert={!showFloating}
            onClick={handleCopy}
            disabled={loading || !content}
            className={`
              p-3 rounded-full shadow-2xl
              transition-all duration-200 transform active:scale-95
              ${copied 
                ? 'bg-[var(--oo-green)] text-[var(--oo-ink)]'
                : 'bg-gray-900 text-white'
              }
              ${loading || !content ? 'opacity-50 cursor-not-allowed' : ''}
            `}
            title={copied ? t.copied : t.copyPageMarkdown}
            aria-label={copied ? t.copied : t.copyPageMarkdown}
          >
            {loading ? (
              <HiOutlineArrowPath className="w-6 h-6 animate-spin" />
            ) : copied ? (
              <HiOutlineCheck className="w-6 h-6" />
            ) : (
              <HiOutlineClipboard className="w-6 h-6" />
            )}
          </button>
        </div>
      )}
    </>
  )
}
