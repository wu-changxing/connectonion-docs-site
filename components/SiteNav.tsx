/**
 * @purpose The site's one header: the OpenOnion floating pill nav
 * @context Rendered by ClientLayout on every route (home, /zh, docs, blog)
 * @llm-note Design system recipe (openonion/design SKILL.md "Nav"): sticky
 *   floating pill 16px from the top, 64px tall, container width, glass
 *   surface with the raised shadow. Official logo left, at most five links,
 *   one primary button right; links hide below 760px. The 中文 / EN switch
 *   is a plain link (no auto-redirect): the docs are English, /zh is the
 *   Chinese home that links into them.
 */
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { FaGithub } from 'react-icons/fa'
import { HiOutlineBars3, HiOutlineXMark } from 'react-icons/hi2'

const LINKS = [
  { href: '/cli', en: 'CLI', zh: '命令', prefixes: ['/cli', '/deploy'] },
  { href: '/guides', en: 'Guides', zh: '指南', prefixes: ['/guides'] },
  { href: '/agent', en: 'Python SDK', zh: 'Python SDK', prefixes: ['/agent', '/prompts', '/tools', '/models', '/llm_do', '/on_events', '/plugin', '/useful-tools', '/useful-plugins', '/tui', '/auto-debug', '/logging', '/xray'] },
  { href: '/rem', en: 'co rem', zh: 'co rem', prefixes: ['/rem'] },
  { href: '/blog', en: 'Blog', zh: '博客', prefixes: ['/blog'] },
]

export function SiteNav({
  menuOpen,
  onMenu,
}: {
  /** Docs pages pass these to show the sidebar drawer button on phones. */
  menuOpen?: boolean
  onMenu?: () => void
}) {
  const pathname = usePathname() || '/'
  const zh = pathname === '/zh' || pathname.startsWith('/zh/')

  const link =
    'inline-flex min-h-10 items-center whitespace-nowrap rounded-full px-3 text-[15px] font-medium no-underline transition-colors'

  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-50 px-3 sm:top-4 sm:px-6">
      <nav
        aria-label={zh ? '主导航' : 'Main'}
        className="oo-glass pointer-events-auto mx-auto flex h-14 w-full max-w-[1232px] items-center justify-between gap-2 rounded-full pl-2 pr-2 sm:h-16 sm:pl-4"
      >
        <div className="flex min-w-0 items-center gap-1">
          {onMenu && (
            <button
              type="button"
              onClick={onMenu}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--oo-text)] hover:bg-[var(--oo-surface-sunk)] md:hidden"
              aria-label={menuOpen ? 'Close documentation menu' : 'Open documentation menu'}
              aria-expanded={!!menuOpen}
              aria-controls="mobile-docs-menu"
            >
              {menuOpen ? <HiOutlineXMark className="h-5 w-5" /> : <HiOutlineBars3 className="h-5 w-5" />}
            </button>
          )}
          <Link
            href={zh ? '/zh' : '/'}
            className="flex min-h-10 shrink-0 items-center gap-2.5 rounded-full pl-1 pr-2 text-[18px] font-extrabold tracking-[-0.02em] text-[var(--oo-text)] no-underline [font-family:var(--oo-font-display)] [font-stretch:85%]"
            aria-label={zh ? 'ConnectOnion 文档首页' : 'ConnectOnion docs home'}
          >
            {/* The official logo, used as it is. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/onion-logo.png" alt="" width={28} height={28} className="h-7 w-7" />
            <span>ConnectOnion</span>
            <span className="hidden text-[15px] font-semibold text-[var(--oo-text-muted)] [font-family:var(--oo-font-body)] [font-stretch:normal] tracking-normal sm:inline">
              {zh ? '文档' : 'Docs'}
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-0.5">
          <div className="hidden items-center gap-0.5 lg:flex">
            {LINKS.map(({ href, en, zh: zhLabel, prefixes }) => {
              const active = prefixes.some((p) => pathname === p || pathname.startsWith(p + '/'))
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={`${link} ${
                    active
                      ? 'bg-[var(--oo-surface-sunk)] text-[var(--oo-text)]'
                      : 'text-[var(--oo-text-muted)] hover:bg-[var(--oo-surface-sunk)] hover:text-[var(--oo-text)]'
                  }`}
                >
                  {zh ? zhLabel : en}
                </Link>
              )
            })}
          </div>
          <a
            href={zh ? '/' : '/zh'}
            hrefLang={zh ? 'en' : 'zh-CN'}
            lang={zh ? 'en' : 'zh-CN'}
            className={`${link} text-[var(--oo-text-muted)] hover:bg-[var(--oo-surface-sunk)] hover:text-[var(--oo-text)]`}
            aria-label={zh ? 'Switch to English' : '切换到中文'}
          >
            {zh ? 'EN' : '中文'}
          </a>
          <a
            href="https://github.com/openonion/connectonion"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--oo-text-muted)] transition-colors hover:bg-[var(--oo-surface-sunk)] hover:text-[var(--oo-text)]"
            aria-label="GitHub"
          >
            <FaGithub className="h-[18px] w-[18px]" />
          </a>
          <Link href="/quickstart" className="oo-btn oo-btn-primary oo-btn-sm ml-1 hidden sm:inline-flex">
            {zh ? '快速开始' : 'Quickstart'}
          </Link>
        </div>
      </nav>
    </div>
  )
}
