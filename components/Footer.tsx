'use client'

/**
 * The design system's footer: an ink block, radius 32, inside the container.
 * An intro, three link columns and the legal line. English on docs pages,
 * Chinese on /zh.
 */
import Link from 'next/link'
import { usePathname } from 'next/navigation'

type Col = { title: string; links: { label: string; href: string; external?: boolean }[] }

const EN: { intro: string; cols: Col[] } = {
  intro: 'The agent CLI harness. One co command connects your agent to mail, chat, a browser and your files.',
  cols: [
    {
      title: 'Start',
      links: [
        { label: 'Quickstart', href: '/quickstart' },
        { label: 'All co commands', href: '/cli' },
        { label: 'Guides', href: '/guides' },
        { label: 'Releases', href: '/releases' },
      ],
    },
    {
      title: 'Build',
      links: [
        { label: 'Python SDK', href: '/agent' },
        { label: 'Tools', href: '/useful-tools' },
        { label: 'Plugins', href: '/useful-plugins' },
        { label: 'co rem', href: '/rem' },
      ],
    },
    {
      title: 'Community',
      links: [
        { label: 'GitHub', href: 'https://github.com/openonion/connectonion', external: true },
        { label: 'Discord', href: 'https://discord.gg/4xfD9k8AUF', external: true },
        { label: 'PyPI', href: 'https://pypi.org/project/connectonion/', external: true },
        { label: 'Design Journal', href: '/blog' },
      ],
    },
  ],
}

const ZH: { intro: string; cols: Col[] } = {
  intro: '智能体的 CLI 工具集。一条 co 命令，就能让你的智能体用上邮件、聊天、浏览器和文件。',
  cols: [
    {
      title: '开始',
      links: [
        { label: '快速开始', href: '/quickstart' },
        { label: '全部 co 命令', href: '/cli' },
        { label: '指南', href: '/guides' },
        { label: '版本发布', href: '/releases' },
      ],
    },
    {
      title: '开发',
      links: [
        { label: 'Python SDK', href: '/agent' },
        { label: '工具', href: '/useful-tools' },
        { label: '插件', href: '/useful-plugins' },
        { label: 'co rem', href: '/rem' },
      ],
    },
    {
      title: '社区',
      links: [
        { label: 'GitHub', href: 'https://github.com/openonion/connectonion', external: true },
        { label: 'Discord', href: 'https://discord.gg/4xfD9k8AUF', external: true },
        { label: 'PyPI', href: 'https://pypi.org/project/connectonion/', external: true },
        { label: '设计日志', href: '/blog' },
      ],
    },
  ],
}

export default function Footer() {
  const pathname = usePathname() || '/'
  const zh = pathname === '/zh' || pathname.startsWith('/zh/')
  const t = zh ? ZH : EN
  const year = new Date().getFullYear()

  return (
    <footer className="mt-auto px-3 pb-3 pt-16 sm:px-6 sm:pb-6" lang={zh ? 'zh-CN' : undefined}>
      <div className="mx-auto w-full max-w-[1232px] rounded-[32px] bg-[var(--oo-ink)] px-6 py-10 text-[var(--oo-grey-50)] sm:px-10 sm:py-12">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="col-span-2 max-w-sm sm:col-span-3 md:col-span-1">
            <Link href={zh ? '/zh' : '/'} className="inline-flex items-center gap-2.5 text-[20px] font-extrabold tracking-[-0.02em] text-[var(--oo-grey-50)] no-underline [font-family:var(--oo-font-display)] [font-stretch:85%]">
              {/* The official logo, used as it is. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/onion-logo.png" alt="" width={28} height={28} className="h-7 w-7" />
              ConnectOnion
            </Link>
            <p className="mt-4 text-[15px] leading-relaxed text-[var(--oo-grey-400)]">{t.intro}</p>
          </div>
          {t.cols.map((col) => (
            <div key={col.title}>
              <h2 className="text-[15px] font-semibold tracking-normal text-[var(--oo-grey-50)] [font-family:var(--oo-font-body)] [font-stretch:normal]">{col.title}</h2>
              <ul className="mt-3 space-y-1">
                {col.links.map((l) => (
                  <li key={l.href}>
                    {l.external ? (
                      <a href={l.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center text-[15px] text-[var(--oo-grey-400)] no-underline transition-colors hover:text-[var(--oo-grey-50)]">
                        {l.label}
                      </a>
                    ) : (
                      <Link href={l.href} className="inline-flex min-h-9 items-center text-[15px] text-[var(--oo-grey-400)] no-underline transition-colors hover:text-[var(--oo-grey-50)]">
                        {l.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-[var(--oo-grey-800)] pt-6 text-[13px] text-[var(--oo-grey-400)] sm:flex-row sm:items-center sm:justify-between">
          <span>© {year} OpenOnion · Apache-2.0</span>
          <a href="https://www.connectonion.com" className="text-[var(--oo-grey-400)] no-underline hover:text-[var(--oo-grey-50)]">connectonion.com</a>
        </div>
      </div>
    </footer>
  )
}
