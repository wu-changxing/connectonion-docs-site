/**
 * @purpose Main sidebar navigation component with search, collapsible sections, and copy features
 * @context Primary navigation for desktop users, always visible on lg+ screens
 * @llm-note Integrates full-text search from searchIndex, markdown search from markdownLoader,
 *           manages section collapse state, highlights active page, provides copy-all-docs button
 */
'use client'

import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { HiOutlineMagnifyingGlass, HiOutlineChevronRight, HiOutlineChevronDown, HiOutlineClipboard, HiOutlineCheck, HiOutlineXMark, HiOutlineArrowPath } from 'react-icons/hi2'
import { FaGithub, FaDiscord, FaPython } from 'react-icons/fa'
import { copyAllDocsToClipboard } from '../lib/copyAllDocs'
import { SearchHighlight } from './SearchHighlight'
import { searchPages } from '../lib/enhancedSearch'
import { searchMarkdownDocuments, getMatchSnippet } from '../lib/markdownLoader'
import { useCopyMarkdown } from '../hooks/useCopyMarkdown'
import { hasMarkdownContent } from '../lib/markdownMapping'
import { navigation as navData } from '../lib/navigation'
import { VERSION } from '../lib/version'
import { englishPathOf, localeFromPath, type Locale } from '../lib/i18n'
import { localizeHref } from '../lib/translated-docs'
import { fill, navSection, navTitle, ui } from '../lib/ui'

interface SearchResult {
  item: typeof navData[0]
  score: number
  matches: string[]
  snippet?: string
}

export function DocsSidebar() {
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [openSections, setOpenSections] = useState<string[]>([])
  const [isClientMounted, setIsClientMounted] = useState(false)
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copying' | 'success'>('idle')
  const pathname = usePathname()
  const navPath = englishPathOf(pathname)
  const locale = localeFromPath(pathname)
  const t = ui(locale)
  const titleOf = (item: { href: string; title: string }) => navTitle(locale, item.href, item.title)
  const router = useRouter()
  const searchInputRef = useRef<HTMLInputElement>(null)
  const activeItemRef = useRef<HTMLLIElement>(null)
  const { copyMarkdown, status: itemCopyStatus, copiedPath } = useCopyMarkdown()

  const navigationSections = useMemo(() => {
    const sections: Record<string, typeof navData> = {}
    const childItems = new Set<string>()

    navData.forEach(item => {
      if ((item as any).parent) childItems.add(item.href)
    })

    navData.forEach(item => {
      if (item.section === 'Admin') return
      if (item.section === 'Blog') return
      if ((item as any).hidden) return
      if (childItems.has(item.href)) return

      if (!sections[item.section]) sections[item.section] = []
      sections[item.section].push(item)
    })
    return sections
  }, [])

  const getChildren = (parentHref: string) =>
    navData.filter(item => (item as any).parent === parentHref && !(item as any).hidden)

  // On mount: open only the current section
  useEffect(() => {
    const currentPage = navData.find(page => page.href === navPath)
    setOpenSections(currentPage ? [currentPage.section] : ['Getting Started'])
    setIsClientMounted(true)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // On navigation: always collapse all, expand only current section
  useEffect(() => {
    if (!isClientMounted) return
    const currentPage = navData.find(page => page.href === navPath)
    if (currentPage) {
      setOpenSections([currentPage.section])
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navPath, isClientMounted])

  const performSearch = useCallback(async (query: string, locale: Locale) => {
    if (!query.trim()) { setSearchResults([]); return }

    const markdownResults = await searchMarkdownDocuments(query)
    const enhancedResults = searchPages(query)
    const results: SearchResult[] = []
    const processedHrefs = new Set<string>()

    markdownResults.forEach(docResult => {
      const navItem = navData.find(item => item.href === docResult.href)
      if (navItem && !processedHrefs.has(navItem.href)) {
        processedHrefs.add(navItem.href)
        results.push({ item: navItem, score: 150, matches: ['documentation'], snippet: getMatchSnippet(docResult.content, query, 100) })
      }
    })

    enhancedResults.forEach(pageResult => {
      const navItem = navData.find(item => item.href === pageResult.href)
      if (navItem && !processedHrefs.has(navItem.href)) {
        processedHrefs.add(navItem.href)
        results.push({ item: navItem, score: 100, matches: ['content'] })
      }
    })

    if (results.length < 5) {
      const q = query.toLowerCase()
      navData.forEach(item => {
        if (processedHrefs.has(item.href)) return
        let score = 0
        const matches: string[] = []
        if (item.title.toLowerCase().includes(q) || navTitle(locale, item.href, item.title).toLowerCase().includes(q)) { score += 10; matches.push('title') }
        if (item.keywords?.some(k => k.includes(q))) { score += 5; matches.push('keywords') }
        if (score > 0 && results.length < 10) results.push({ item, score, matches })
      })
    }

    results.sort((a, b) => b.score - a.score)
    setSearchResults(results.slice(0, 5))
    setSelectedIndex(0)
  }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        searchInputRef.current?.focus()
        return
      }
      const isSearchFocused = document.activeElement === searchInputRef.current
      if (!searchQuery || !isSearchFocused) return

      switch(e.key) {
        case 'ArrowDown': e.preventDefault(); setSelectedIndex(i => Math.min(i + 1, searchResults.length - 1)); break
        case 'ArrowUp':   e.preventDefault(); setSelectedIndex(i => Math.max(i - 1, 0)); break
        case 'Enter':
          e.preventDefault()
          if (searchResults[selectedIndex]) {
            router.push(localizeHref(searchResults[selectedIndex].item.href, locale))
            setSearchQuery('')
            setSearchResults([])
          }
          break
        case 'Escape':
          setSearchQuery('')
          setSearchResults([])
          searchInputRef.current?.blur()
          break
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [searchQuery, searchResults, selectedIndex, router, locale])

  useEffect(() => {
    const timer = setTimeout(() => performSearch(searchQuery, locale), 150)
    return () => clearTimeout(timer)
  }, [searchQuery, performSearch, locale])

  const toggleSection = (section: string) => {
    setOpenSections(prev =>
      prev.includes(section) ? prev.filter(s => s !== section) : [...prev, section]
    )
  }

  useEffect(() => {
    if (activeItemRef.current) {
      activeItemRef.current.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
    }
  }, [pathname])

  const handleCopyAllDocs = async () => {
    setCopyStatus('copying')
    const success = await copyAllDocsToClipboard()
    if (success) {
      setCopyStatus('success')
      setTimeout(() => setCopyStatus('idle'), 3000)
    } else {
      setCopyStatus('idle')
    }
  }

  return (
    <div className="flex h-full w-full flex-col">
      <span className="sr-only" role="status" aria-live="polite">
        {copyStatus === 'success' || itemCopyStatus === 'success' ? 'Copied' : ''}
      </span>

      {/* Search */}
      <div className="px-2 pb-3 pt-2">
        <div className="relative group">
          <HiOutlineMagnifyingGlass className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 transition-colors group-focus-within:text-gray-900" aria-hidden="true" />
          <input
            ref={searchInputRef}
            type="text"
            placeholder={t.searchDocs}
            aria-label={t.searchDocs}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-12 w-full rounded-lg border border-[var(--oo-text-muted)] bg-[var(--oo-surface)] pl-8 pr-10 text-sm text-[var(--oo-text)] placeholder:text-[var(--oo-text-muted)] transition-colors focus:border-[var(--oo-border-strong)]"
          />
          {searchQuery ? (
            <button
              onClick={() => { setSearchQuery(''); setSearchResults([]) }}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-200 rounded transition-colors"
              aria-label={t.clearSearch}
            >
              <HiOutlineXMark className="w-3 h-3 text-gray-400" />
            </button>
          ) : (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md border border-[var(--oo-border)] px-1 py-0.5 font-mono text-[10px] text-[var(--oo-text-muted)]">
              ⌘K
            </div>
          )}
        </div>
        {searchQuery && (
          <div className="mt-1 text-[10px] text-gray-500 px-0.5">
            {searchResults.length === 0 ? t.noResults : `${fill(t.resultCount, { n: searchResults.length })} · ${t.navigateHint}`}
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="custom-scrollbar flex-1 overflow-y-auto px-1 pb-4" aria-label={t.documentation}>
        {/* Search Results */}
        {searchQuery && searchResults.length > 0 && (
          <div className="mb-3 mx-1">
            <div className="rounded-[14px] border border-[var(--oo-border)] bg-[var(--oo-surface)] p-2">
              <div className="mb-1 px-2 pt-1 text-xs font-semibold text-[var(--oo-text-muted)]">
                {fill(t.resultCount, { n: searchResults.length })}
              </div>
              <div className="space-y-1">
                {searchResults.map((result, idx) => (
                  <Link
                    key={result.item.href}
                    href={localizeHref(result.item.href, locale)}
                    className={`block px-3 py-2 rounded-md text-sm transition-all ${
                      idx === selectedIndex
                        ? 'bg-[var(--oo-surface-sunk)] text-[var(--oo-text)]'
                        : 'text-[var(--oo-text)] hover:bg-[var(--oo-surface-sunk)]'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      {result.item.icon && (
                        <result.item.icon className={`w-4 h-4 mt-0.5 flex-shrink-0 text-gray-400`} />
                      )}
                      <div className="flex-1 min-w-0">
                        <SearchHighlight text={titleOf(result.item)} query={searchQuery} />
                        {result.snippet && (
                          <p className="text-search-snippet mt-1 line-clamp-2">
                            <SearchHighlight text={result.snippet} query={searchQuery} />
                          </p>
                        )}
                        <div className="text-[10px] text-gray-500 mt-1">{navSection(locale, result.item.section)}</div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Regular Navigation */}
        {Object.entries(navigationSections).map(([section, items], idx) => (
          <div key={section} className={`mb-2 ${idx > 0 ? 'pt-1' : ''}`}>
            <button
              aria-expanded={openSections.includes(section)}
              onClick={() => toggleSection(section)}
              className={`w-full flex min-h-9 items-center justify-between px-3 py-1 text-left text-[13px] font-semibold transition-colors rounded-full ${
                openSections.includes(section)
                  ? 'text-gray-900'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              <span className="flex-1 truncate">
                <SearchHighlight text={navSection(locale, section)} query={searchQuery} />
              </span>
              {openSections.includes(section)
                ? <HiOutlineChevronDown className="w-3 h-3 flex-shrink-0" />
                : <HiOutlineChevronRight className="w-3 h-3 flex-shrink-0 opacity-40" />
              }
            </button>

            {openSections.includes(section) && (
              <ul className="space-y-px" role="list">
                {items.map((item) => {
                  const isActive = navPath === item.href
                  const IconComponent = item.icon
                  const children = getChildren(item.href)

                  return (
                    <li key={item.href} role="listitem" ref={isActive ? activeItemRef : undefined}>
                      <div className="relative group">
                        <Link
                          href={localizeHref(item.href, locale)}
                          className={`block rounded-md px-3 py-1.5 text-sm transition-colors ${
                            isActive
                              ? 'bg-[var(--oo-surface)] font-semibold text-[var(--oo-text)]'
                              : 'text-[var(--oo-text-muted)] hover:bg-[var(--oo-surface)] hover:text-[var(--oo-text)]'
                          }`}
                          aria-current={isActive ? 'page' : undefined}
                        >
                          <div className="flex items-center gap-2">
                            {isActive ? (
                              <span className="oo-dot" aria-hidden="true" />
                            ) : IconComponent ? (
                              <IconComponent className="h-3.5 w-3.5 flex-shrink-0 text-gray-400" />
                            ) : null}
                            <SearchHighlight text={titleOf(item)} query={searchQuery} className="truncate flex-1 text-[13px]" />
                          </div>
                        </Link>

                        {hasMarkdownContent(item.href) && (
                          <button
                            onClick={(e) => { e.preventDefault(); e.stopPropagation(); copyMarkdown(item.href) }}
                            className="absolute right-2 top-1/2 -translate-y-1/2
                                       opacity-0 group-hover:opacity-100 focus-visible:opacity-100
                                       transition-opacity duration-200
                                       size-9 rounded-full bg-[var(--oo-surface)] text-[var(--oo-text-muted)] hover:bg-gray-100
                                       hidden lg:grid place-items-center"
                            aria-label={fill(t.copyTitle, { title: titleOf(item) })}
                          >
                            {itemCopyStatus === 'loading' && copiedPath === item.href ? (
                              <HiOutlineArrowPath className="w-4 h-4 text-gray-400 animate-spin" />
                            ) : itemCopyStatus === 'success' && copiedPath === item.href ? (
                              <HiOutlineCheck className="w-4 h-4 text-gray-900" />
                            ) : (
                              <HiOutlineClipboard className="w-4 h-4 text-gray-400 hover:text-gray-600" />
                            )}
                          </button>
                        )}
                      </div>

                      {children.length > 0 && (
                        <ul className="ml-4 mt-px space-y-px border-l border-[var(--oo-border)] pl-2" role="list">
                          {children.map((child) => {
                            const isChildActive = navPath === child.href
                            const ChildIcon = child.icon
                            return (
                              <li key={child.href} role="listitem" className="relative group">
                                <Link
                                  href={localizeHref(child.href, locale)}
                                  className={`block rounded-md px-2.5 py-1 text-[13px] transition-colors ${
                                    isChildActive
                                      ? 'bg-[var(--oo-surface)] font-semibold text-[var(--oo-text)]'
                                      : 'text-[var(--oo-text-muted)] hover:bg-[var(--oo-surface)] hover:text-[var(--oo-text)]'
                                  }`}
                                  aria-current={isChildActive ? 'page' : undefined}
                                >
                                  <div className="flex items-center gap-1.5">
                                    {isChildActive ? (
                                      <span className="oo-dot" aria-hidden="true" />
                                    ) : ChildIcon ? (
                                      <ChildIcon className="h-3 w-3 flex-shrink-0 text-gray-400" />
                                    ) : null}
                                    <SearchHighlight text={titleOf(child)} query={searchQuery} className="truncate flex-1" />
                                  </div>
                                </Link>
                              </li>
                            )
                          })}
                        </ul>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        ))}

        {searchQuery && searchResults.length === 0 && (
          <div className="px-4 py-8 text-center">
            <div className="text-gray-600 mb-1">{t.noResultsFound}</div>
            <div className="text-xs text-gray-500">{t.tryOther}</div>
          </div>
        )}
      </nav>

      {/* Footer */}
      <div className="border-t border-[var(--oo-border)] px-1 py-2">
        <div className="flex items-center gap-1">
          <a href="https://github.com/openonion/connectonion" target="_blank" rel="noopener noreferrer"
            className="p-2 rounded-full text-[var(--oo-text-muted)] hover:text-gray-700 hover:bg-gray-100 transition-all" title="GitHub">
            <FaGithub className="w-3.5 h-3.5" />
          </a>
          <a href="https://pypi.org/project/connectonion/" target="_blank" rel="noopener noreferrer"
            className="p-2 rounded-full text-[var(--oo-text-muted)] hover:text-gray-700 hover:bg-gray-100 transition-all" title="PyPI">
            <FaPython className="w-3.5 h-3.5" />
          </a>
          <a href="https://discord.gg/4xfD9k8AUF" target="_blank" rel="noopener noreferrer"
            className="p-2 rounded-full text-[var(--oo-text-muted)] hover:text-gray-700 hover:bg-gray-100 transition-all" title="Discord">
            <FaDiscord className="w-3.5 h-3.5" />
          </a>
          <button
            onClick={handleCopyAllDocs}
            disabled={copyStatus === 'copying'}
            className="p-2 rounded-full text-[var(--oo-text-muted)] hover:text-gray-700 hover:bg-gray-100 transition-all disabled:opacity-50"
            title={copyStatus === 'success' ? t.copied : t.copyAllDocs}
            aria-label={copyStatus === 'copying' ? t.copyingDocs : copyStatus === 'success' ? t.copied : t.copyAllDocs}
          >
            {copyStatus === 'copying' ? (
              <div className="w-3.5 h-3.5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
            ) : copyStatus === 'success' ? (
              <HiOutlineCheck className="w-3.5 h-3.5 text-gray-900" />
            ) : (
              <HiOutlineClipboard className="w-3.5 h-3.5" />
            )}
          </button>
          <div className="ml-auto flex items-center gap-1 pr-1">
            <span className="oo-dot" aria-hidden="true" />
            <span className="text-[11px] font-mono text-[var(--oo-text-muted)]">v{VERSION}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
