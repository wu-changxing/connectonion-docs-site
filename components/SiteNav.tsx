/**
 * @purpose The site's one header: the OpenOnion floating pill nav
 * @context Rendered by ClientLayout on every route (the eight homes, docs, blog)
 * @llm-note Design system recipe (openonion/design SKILL.md "Nav"): sticky
 *   floating pill 16px from the top, 64px tall, container width, glass
 *   surface with the raised shadow. Official logo left, at most five links,
 *   one primary button right; links hide below 760px. The nav speaks the
 *   page's language and links to that language's pages where they exist. The
 *   language menu (LanguageSwitcher) keeps the reader on the same page.
 */
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { FaGithub } from 'react-icons/fa'
import { HiOutlineBars3, HiOutlineXMark } from 'react-icons/hi2'
import { LOCALE_INFO, englishPathOf, localeFromPath, type Locale } from '../lib/i18n'
import { localizeHref } from '../lib/translated-docs'
import { ui } from '../lib/ui'
import { LanguageSwitcher } from './LanguageSwitcher'

const LINKS: { href: string; key: 'cli' | 'guides' | 'sdk' | 'rem' | 'blog'; prefixes: string[] }[] = [
  { href: '/cli', key: 'cli', prefixes: ['/cli', '/deploy'] },
  { href: '/guides', key: 'guides', prefixes: ['/guides'] },
  { href: '/agent', key: 'sdk', prefixes: ['/agent', '/prompts', '/tools', '/models', '/llm_do', '/on_events', '/plugin', '/useful-tools', '/useful-plugins', '/tui', '/auto-debug', '/logging', '/xray'] },
  { href: '/rem', key: 'rem', prefixes: ['/rem'] },
  { href: '/blog', key: 'blog', prefixes: ['/blog'] },
]

type NavStrings = {
  cli: string
  guides: string
  sdk: string
  rem: string
  blog: string
  docs: string
  quickstart: string
  main: string
  home: string
}

const NAV: Record<Locale, NavStrings> = {
  en: { cli: 'CLI', guides: 'Guides', sdk: 'Python SDK', rem: 'co rem', blog: 'Blog', docs: 'Docs', quickstart: 'Quickstart', main: 'Main', home: 'ConnectOnion docs home' },
  zh: { cli: '命令', guides: '指南', sdk: 'Python SDK', rem: 'co rem', blog: '博客', docs: '文档', quickstart: '快速开始', main: '主导航', home: 'ConnectOnion 文档首页' },
  ja: { cli: 'CLI', guides: 'ガイド', sdk: 'Python SDK', rem: 'co rem', blog: 'ブログ', docs: 'ドキュメント', quickstart: 'クイックスタート', main: 'メインナビゲーション', home: 'ConnectOnion ドキュメントのホーム' },
  ko: { cli: 'CLI', guides: '가이드', sdk: 'Python SDK', rem: 'co rem', blog: '블로그', docs: '문서', quickstart: '빠른 시작', main: '주 메뉴', home: 'ConnectOnion 문서 홈' },
  es: { cli: 'CLI', guides: 'Guías', sdk: 'Python SDK', rem: 'co rem', blog: 'Blog', docs: 'Docs', quickstart: 'Inicio rápido', main: 'Principal', home: 'Inicio de la documentación de ConnectOnion' },
  fr: { cli: 'CLI', guides: 'Guides', sdk: 'Python SDK', rem: 'co rem', blog: 'Blog', docs: 'Docs', quickstart: 'Démarrage rapide', main: 'Navigation principale', home: 'Accueil de la documentation ConnectOnion' },
  de: { cli: 'CLI', guides: 'Anleitungen', sdk: 'Python SDK', rem: 'co rem', blog: 'Blog', docs: 'Doku', quickstart: 'Schnellstart', main: 'Hauptnavigation', home: 'Startseite der ConnectOnion-Doku' },
  'pt-br': { cli: 'CLI', guides: 'Guias', sdk: 'Python SDK', rem: 'co rem', blog: 'Blog', docs: 'Docs', quickstart: 'Início rápido', main: 'Navegação principal', home: 'Início da documentação do ConnectOnion' },
}

export function SiteNav({
  menuOpen,
  onMenu,
}: {
  /** Docs pages pass these to show the sidebar drawer button on phones. */
  menuOpen?: boolean
  onMenu?: () => void
}) {
  const pathname = usePathname() || '/'
  const locale = localeFromPath(pathname)
  const t = NAV[locale]
  const words = ui(locale)
  const page = englishPathOf(pathname)

  const link =
    'inline-flex min-h-10 items-center whitespace-nowrap rounded-full px-3 text-[15px] font-medium no-underline transition-colors'

  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-50 px-3 sm:top-4 sm:px-6">
      <nav
        aria-label={t.main}
        className="oo-glass pointer-events-auto mx-auto flex h-14 w-full max-w-[1232px] items-center justify-between gap-2 rounded-full pl-2 pr-2 sm:h-16 sm:pl-4"
      >
        <div className="flex min-w-0 items-center gap-1">
          {onMenu && (
            <button
              type="button"
              onClick={onMenu}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--oo-text)] hover:bg-[var(--oo-surface-sunk)] md:hidden"
              aria-label={menuOpen ? words.closeMenu : words.openMenu}
              aria-expanded={!!menuOpen}
              aria-controls="mobile-docs-menu"
            >
              {menuOpen ? <HiOutlineXMark className="h-5 w-5" /> : <HiOutlineBars3 className="h-5 w-5" />}
            </button>
          )}
          <Link
            href={LOCALE_INFO[locale].path}
            className="flex min-h-10 shrink-0 items-center gap-2.5 rounded-full pl-1 pr-2 text-[18px] font-extrabold tracking-[-0.02em] text-[var(--oo-text)] no-underline [font-family:var(--oo-font-display)] [font-stretch:85%]"
            aria-label={t.home}
          >
            {/* The official logo, used as it is. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/onion-logo.png" alt="" width={28} height={28} className="h-7 w-7" />
            <span>ConnectOnion</span>
            <span className="hidden text-[15px] font-semibold text-[var(--oo-text-muted)] [font-family:var(--oo-font-body)] [font-stretch:normal] tracking-normal sm:inline">
              {t.docs}
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-0.5">
          <div className="hidden items-center gap-0.5 lg:flex">
            {LINKS.map(({ href, key, prefixes }) => {
              const active = prefixes.some((p) => page === p || page.startsWith(p + '/'))
              return (
                <Link
                  key={href}
                  href={localizeHref(href, locale)}
                  aria-current={active ? 'page' : undefined}
                  className={`${link} ${
                    active
                      ? 'bg-[var(--oo-surface-sunk)] text-[var(--oo-text)]'
                      : 'text-[var(--oo-text-muted)] hover:bg-[var(--oo-surface-sunk)] hover:text-[var(--oo-text)]'
                  }`}
                >
                  {t[key]}
                </Link>
              )
            })}
          </div>
          <LanguageSwitcher current={locale} pathname={pathname} />
          <a
            href="https://github.com/openonion/connectonion"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--oo-text-muted)] transition-colors hover:bg-[var(--oo-surface-sunk)] hover:text-[var(--oo-text)]"
            aria-label="GitHub"
          >
            <FaGithub className="h-[18px] w-[18px]" />
          </a>
          <Link href={localizeHref('/quickstart', locale)} className="oo-btn oo-btn-primary oo-btn-sm ml-1 hidden sm:inline-flex">
            {t.quickstart}
          </Link>
        </div>
      </nav>
    </div>
  )
}
