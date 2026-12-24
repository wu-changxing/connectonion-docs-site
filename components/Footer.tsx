'use client'

/**
 * The design system's footer: an ink block, radius 32, inside the container.
 * An intro, three link columns and the legal line, in the page's language.
 */
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LOCALE_INFO, localeFromPath, type Locale } from '../lib/i18n'
import { localizeHref } from '../lib/translated-docs'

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
        { label: 'X', href: 'https://x.com/Aaron_OpenOnion', external: true },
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
        { label: 'X', href: 'https://x.com/Aaron_OpenOnion', external: true },
        { label: 'PyPI', href: 'https://pypi.org/project/connectonion/', external: true },
        { label: '设计日志', href: '/blog' },
      ],
    },
  ],
}

/** The other homes share the columns and links; only the words change. */
function footer(
  intro: string,
  [start, build, community]: [string, string, string],
  [quickstart, allCommands, guides, releases, tools, plugins, journal]: [string, string, string, string, string, string, string],
): { intro: string; cols: Col[] } {
  return {
    intro,
    cols: [
      {
        title: start,
        links: [
          { label: quickstart, href: '/quickstart' },
          { label: allCommands, href: '/cli' },
          { label: guides, href: '/guides' },
          { label: releases, href: '/releases' },
        ],
      },
      {
        title: build,
        links: [
          { label: 'Python SDK', href: '/agent' },
          { label: tools, href: '/useful-tools' },
          { label: plugins, href: '/useful-plugins' },
          { label: 'co rem', href: '/rem' },
        ],
      },
      {
        title: community,
        links: [
          { label: 'GitHub', href: 'https://github.com/openonion/connectonion', external: true },
          { label: 'Discord', href: 'https://discord.gg/4xfD9k8AUF', external: true },
          { label: 'X', href: 'https://x.com/Aaron_OpenOnion', external: true },
          { label: 'PyPI', href: 'https://pypi.org/project/connectonion/', external: true },
          { label: journal, href: '/blog' },
        ],
      },
    ],
  }
}

const TEXT: Record<Locale, { intro: string; cols: Col[] }> = {
  en: EN,
  zh: ZH,
  ja: footer(
    'エージェントのための CLI ツールキット。co コマンドひとつで、エージェントがメール、チャット、ブラウザ、ファイルにつながります。',
    ['はじめる', '開発する', 'コミュニティ'],
    ['クイックスタート', 'co コマンド一覧', 'ガイド', 'リリース', 'ツール', 'プラグイン', '設計ジャーナル'],
  ),
  ko: footer(
    '에이전트를 위한 CLI 툴킷. co 명령 하나로 에이전트를 메일, 채팅, 브라우저, 파일에 연결합니다.',
    ['시작하기', '개발하기', '커뮤니티'],
    ['빠른 시작', '전체 co 명령어', '가이드', '릴리스', '도구', '플러그인', '설계 저널'],
  ),
  es: footer(
    'El kit CLI para agentes. Un comando co conecta tu agente al correo, al chat, a un navegador y a tus archivos.',
    ['Empezar', 'Construir', 'Comunidad'],
    ['Inicio rápido', 'Todos los comandos co', 'Guías', 'Versiones', 'Herramientas', 'Plugins', 'Diario de diseño'],
  ),
  fr: footer(
    'La boîte à outils CLI pour agents. Une commande co connecte votre agent à vos e-mails, au chat, à un navigateur et à vos fichiers.',
    ['Commencer', 'Développer', 'Communauté'],
    ['Démarrage rapide', 'Toutes les commandes co', 'Guides', 'Versions', 'Outils', 'Plugins', 'Journal de conception'],
  ),
  de: footer(
    'Das CLI-Toolkit für Agenten. Ein co-Befehl verbindet deinen Agenten mit Mail, Chat, einem Browser und deinen Dateien.',
    ['Loslegen', 'Entwickeln', 'Community'],
    ['Schnellstart', 'Alle co-Befehle', 'Anleitungen', 'Releases', 'Tools', 'Plugins', 'Design-Journal'],
  ),
  'pt-br': footer(
    'O kit de CLI para agentes. Um comando co conecta seu agente ao e-mail, ao chat, a um navegador e aos seus arquivos.',
    ['Começar', 'Construir', 'Comunidade'],
    ['Início rápido', 'Todos os comandos co', 'Guias', 'Versões', 'Ferramentas', 'Plugins', 'Diário de design'],
  ),
}

export default function Footer() {
  const pathname = usePathname() || '/'
  const locale = localeFromPath(pathname)
  const t = TEXT[locale]
  const year = new Date().getFullYear()

  return (
    <footer className="mt-auto px-3 pb-3 pt-16 sm:px-6 sm:pb-6" lang={locale === 'en' ? undefined : LOCALE_INFO[locale].hreflang}>
      <div className="mx-auto w-full max-w-[1232px] rounded-[32px] bg-[var(--oo-ink)] px-6 py-10 text-[var(--oo-grey-50)] sm:px-10 sm:py-12">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="col-span-2 max-w-sm sm:col-span-3 md:col-span-1">
            <Link href={LOCALE_INFO[locale].path} className="inline-flex items-center gap-2.5 text-[20px] font-extrabold tracking-[-0.02em] text-[var(--oo-grey-50)] no-underline [font-family:var(--oo-font-display)] [font-stretch:85%]">
              {/* The official logo, used as it is. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/onion-logo.png" alt="" width={28} height={28} className="h-7 w-7" />
              ConnectOnion
            </Link>
            <p className="mt-4 text-[15px] leading-relaxed text-[var(--oo-grey-400)]">{t.intro}</p>
            <a
              lang="en"
              href="https://www.nvidia.com/en-us/startups/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex min-h-6 items-center rounded-full border px-2.5 text-xs font-semibold no-underline hover:underline border-[var(--oo-grey-800)] text-[var(--oo-grey-400)]"
            >
              Member of NVIDIA Inception
            </a>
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
                      <Link href={localizeHref(l.href, locale)} className="inline-flex min-h-9 items-center text-[15px] text-[var(--oo-grey-400)] no-underline transition-colors hover:text-[var(--oo-grey-50)]">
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
