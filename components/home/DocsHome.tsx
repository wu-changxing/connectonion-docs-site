/**
 * @purpose The docs home, in English (/) and Chinese (/zh)
 * @llm-note Few words: name the thing, give the next action, show real
 *   commands in copy-command pills. Same line as www.connectonion.com:
 *   "CLI is all you need." under the category "the agent CLI harness".
 *   Every command here appears in public/quickstart/quickstart.md or
 *   public/rem.md. The version is STABLE_VERSION (AGENTS.md: the homepage
 *   advertises stable only). /zh links into the English docs; the docs
 *   themselves are not translated.
 */
import Link from 'next/link'
import type { IconType } from 'react-icons'
import { FaDiscord, FaGithub, FaPython } from 'react-icons/fa'
import { HiOutlineArrowRight } from 'react-icons/hi2'
import { LuAtSign, LuBrain } from 'react-icons/lu'
import { PiMicrosoftOutlookLogoFill } from 'react-icons/pi'
import { SiClaude, SiGmail, SiGoogle, SiGooglechrome, SiWhatsapp } from 'react-icons/si'
import { CopyCommand } from '../CopyCommand'
import { STABLE_VERSION } from '../../lib/version'

type Lang = 'en' | 'zh'

/* A service another company makes keeps its logo in its own brand colour
   (a product logo is kept as it is); a capability built into co is green ink. */
const BUILT_IN = 'var(--oo-green-ink)'

const COMMANDS: { cmd: string; href: string; icon: IconType; color: string; en: string; zh: string }[] = [
  { cmd: 'co init', href: '/cli/init', icon: LuAtSign, color: BUILT_IN, en: 'Give your agent an address', zh: '给智能体一个地址和邮箱' },
  { cmd: 'co auth google', href: '/cli/auth', icon: SiGoogle, color: '#4285F4', en: 'Connect Google once', zh: '连接一次 Google 账号' },
  { cmd: 'co gmail inbox', href: '/cli/gmail', icon: SiGmail, color: '#EA4335', en: 'Read your Gmail', zh: '读你的 Gmail' },
  { cmd: 'co outlook', href: '/cli/outlook', icon: PiMicrosoftOutlookLogoFill, color: '#0078D4', en: 'Read your Outlook', zh: '读你的 Outlook' },
  { cmd: 'co browser', href: '/cli/browser-command', icon: SiGooglechrome, color: '#4285F4', en: 'Drive your own Chrome', zh: '操作你自己的 Chrome' },
  { cmd: 'co whatsapp listen', href: '/cli/whatsapp', icon: SiWhatsapp, color: '#128C7E', en: 'Receive WhatsApp messages', zh: '接收 WhatsApp 消息' },
  { cmd: 'co skills link', href: '/cli/skills', icon: SiClaude, color: '#C15F3C', en: 'Teach Claude Code and Codex', zh: '让 Claude Code 和 Codex 会用 co' },
  { cmd: 'co rem init', href: '/rem', icon: LuBrain, color: BUILT_IN, en: 'Build your personal context', zh: '建立你的个人上下文' },
]

const START: { href: string; en: [string, string]; zh: [string, string] }[] = [
  { href: '/quickstart', en: ['Quickstart', 'Set up, connect mail, open a browser.'], zh: ['快速开始', '安装、连上邮箱、打开浏览器。'] },
  { href: '/cli', en: ['All co commands', 'Every command and its flags.'], zh: ['全部 co 命令', '每条命令和它的参数。'] },
  { href: '/guides', en: ['Guides', 'Gmail, WhatsApp, the browser, Claude Code.'], zh: ['指南', 'Gmail、WhatsApp、浏览器、Claude Code。'] },
  { href: '/rem', en: ['co rem', 'The open-source Grok bot.'], zh: ['co rem', '开源版的 Grok bot。'] },
  { href: '/agent', en: ['Python SDK', 'Build your own agent.'], zh: ['Python SDK', '写你自己的智能体。'] },
  { href: '/blog', en: ['Design Journal', 'Why we built it this way.'], zh: ['设计日志', '我们为什么这样做。'] },
]

const T = {
  en: {
    eyebrow: 'ConnectOnion · the agent CLI harness',
    stable: `Stable ${STABLE_VERSION}`,
    h1: 'CLI is all you need.',
    lead: 'Docs for co. One command connects your agent to mail, chat, a browser and your files.',
    quickstart: 'Start the quickstart',
    commands: 'All commands',
    pinNote: 'Installs stable. Previews need --pre or an exact version.',
    startTitle: 'Start here',
    cmdTitle: 'Key commands',
    cmdMore: 'Browse all commands',
    communityTitle: 'Ask, report, contribute',
  },
  zh: {
    eyebrow: 'ConnectOnion · 智能体的 CLI 工具集',
    stable: `稳定版 ${STABLE_VERSION}`,
    h1: '有 CLI 就够了。',
    lead: 'co 的文档。一条命令，就能让你的智能体用上邮件、聊天、浏览器和文件。',
    quickstart: '从快速开始入手',
    commands: '全部命令',
    pinNote: '默认安装稳定版。预览版需要 --pre 或指定版本号。',
    startTitle: '从这里开始',
    cmdTitle: '常用命令',
    cmdMore: '查看全部命令',
    communityTitle: '提问、反馈、参与开发',
  },
}

export function DocsHome({ lang }: { lang: Lang }) {
  const t = T[lang]
  const zh = lang === 'zh'

  return (
    <div lang={zh ? 'zh-CN' : 'en'} className="px-3 sm:px-6">
      {/* Hero */}
      <section className="mx-auto w-full max-w-[1232px] pb-16 pt-[120px] sm:pt-[152px] md:pb-24">
        <div className="max-w-[880px]">
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <span className="oo-eyebrow">{t.eyebrow}</span>
            <Link href="/releases" className="oo-pill no-underline hover:border-[var(--oo-border-strong)]">
              <span className="oo-dot" aria-hidden="true" />
              {t.stable}
            </Link>
          </div>
          <h1 className="oo-display">{t.h1}</h1>
          <p className="oo-lead mt-6 max-w-[38ch]">{t.lead}</p>
          <div className="mt-8 flex flex-col items-start gap-4">
            <CopyCommand cmd="pip install connectonion" size="lg" lang={lang} className="w-full sm:w-auto" />
            <div className="flex flex-wrap gap-3">
              <Link href="/quickstart" className="oo-btn oo-btn-accent">
                {t.quickstart}
                <HiOutlineArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/cli" className="oo-btn oo-btn-secondary">
                {t.commands}
              </Link>
            </div>
            <p className="text-sm text-[var(--oo-text-muted)]">{t.pinNote}</p>
          </div>
        </div>
      </section>

      {/* Start here */}
      <section className="mx-auto w-full max-w-[1232px] pb-16 md:pb-24" aria-labelledby="start-here">
        <h2 id="start-here" className="heading-2">{t.startTitle}</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {START.map(({ href, en, zh: zhText }) => {
            const [title, sub] = zh ? zhText : en
            return (
              <li key={href}>
                <Link href={href} className="oo-card oo-card-link group flex h-full items-center justify-between gap-4 p-6 no-underline sm:p-7">
                  <span className="min-w-0">
                    <span className="block text-[22px] font-extrabold leading-tight tracking-[-0.02em] text-[var(--oo-text)] [font-family:var(--oo-font-display)] [font-stretch:85%]">{title}</span>
                    <span className="mt-1.5 block text-[15px] text-[var(--oo-text-muted)]">{sub}</span>
                  </span>
                  <HiOutlineArrowRight className="h-5 w-5 shrink-0 text-[var(--oo-text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--oo-text)]" aria-hidden="true" />
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      {/* Key commands */}
      <section className="mx-auto w-full max-w-[1232px] pb-16 md:pb-24" aria-labelledby="key-commands">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <h2 id="key-commands" className="heading-2 !mb-0">{t.cmdTitle}</h2>
          <Link href="/cli" className="inline-flex min-h-10 items-center gap-1.5 text-[15px] font-semibold text-[var(--oo-text)] underline decoration-[var(--oo-border)] underline-offset-4 hover:text-[var(--oo-link-hover)]">
            {t.cmdMore}
            <HiOutlineArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {COMMANDS.map(({ cmd, href, icon: Icon, color, en, zh: zhText }) => (
            <li key={cmd} className="oo-card flex flex-col gap-4 p-5">
              <Link href={href} className="group flex items-center gap-3 no-underline">
                <span
                  aria-hidden="true"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-[14px]"
                  style={{ color, backgroundColor: `color-mix(in srgb, ${color} 12%, var(--oo-surface))` }}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-[15px] font-semibold leading-snug text-[var(--oo-text)] group-hover:underline group-hover:underline-offset-4">{zh ? zhText : en}</span>
              </Link>
              <CopyCommand cmd={cmd} lang={lang} className="mt-auto w-full" />
            </li>
          ))}
        </ul>
      </section>

      {/* Community */}
      <section className="mx-auto w-full max-w-[1232px] pb-8" aria-labelledby="community">
        <div className="oo-card flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <h2 id="community" className="heading-3 !mb-0">{t.communityTitle}</h2>
          <div className="flex flex-wrap gap-3">
            <a href="https://github.com/openonion/connectonion" target="_blank" rel="noopener noreferrer" className="oo-btn oo-btn-secondary">
              <FaGithub className="h-4 w-4" aria-hidden="true" /> GitHub
            </a>
            <a href="https://discord.gg/4xfD9k8AUF" target="_blank" rel="noopener noreferrer" className="oo-btn oo-btn-secondary">
              <FaDiscord className="h-4 w-4" aria-hidden="true" /> Discord
            </a>
            <a href="https://pypi.org/project/connectonion/" target="_blank" rel="noopener noreferrer" className="oo-btn oo-btn-secondary">
              <FaPython className="h-4 w-4" aria-hidden="true" /> PyPI
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
