/**
 * @purpose The docs home, in English (/) and seven more languages (/zh, /ja,
 *   /ko, /es, /fr, /de, /pt-br; the list is lib/i18n.ts)
 * @llm-note Few words: name the thing, give the next action, show real
 *   commands in copy-command pills. Same line as www.connectonion.com:
 *   "CLI is all you need." under the category "the agent CLI harness".
 *   Every command here appears in public/quickstart/quickstart.md or
 *   public/rem.md. The version is STABLE_VERSION (AGENTS.md: the homepage
 *   advertises stable only). Use localized guides when available and
 *   English for reference pages without a translation.
 */
import Link from 'next/link'
import type { IconType } from 'react-icons'
import { FaDiscord, FaGithub, FaPython } from 'react-icons/fa'
import { HiOutlineArrowRight } from 'react-icons/hi2'
import { LuAtSign, LuBrain } from 'react-icons/lu'
import { PiMicrosoftOutlookLogoFill } from 'react-icons/pi'
import { SiClaude, SiGmail, SiGoogle, SiGooglechrome, SiWhatsapp } from 'react-icons/si'
import { InstallConnectOnion } from '../InstallConnectOnion'
import { CopyCommand } from '../CopyCommand'
import { STABLE_VERSION } from '../../lib/version'
import { LOCALE_INFO, type Locale } from '../../lib/i18n'
import { localizeHref } from '../../lib/translated-docs'

const COMMANDS: { cmd: string; href: string; icon: IconType; label: Record<Locale, string> }[] = [
  {
    cmd: 'co init', href: '/cli/init', icon: LuAtSign,
    label: {
      en: 'Give your agent an address', zh: '给智能体一个地址和邮箱', ja: 'エージェントの初期設定をする', ko: '에이전트에 주소와 메일함 주기',
      es: 'Dale una dirección a tu agente', fr: 'Donnez une adresse à votre agent', de: 'Gib deinem Agenten eine Adresse', 'pt-br': 'Dê um endereço ao seu agente',
    },
  },
  {
    cmd: 'co auth google', href: '/cli/auth', icon: SiGoogle,
    label: {
      en: 'Connect Google once', zh: '连接一次 Google 账号', ja: 'Google アカウントを連携する', ko: 'Google 한 번만 연결하기',
      es: 'Conecta Google una sola vez', fr: 'Connectez Google une fois pour toutes', de: 'Verbinde Google einmalig', 'pt-br': 'Conecte o Google uma única vez',
    },
  },
  {
    cmd: 'co gmail inbox', href: '/cli/gmail', icon: SiGmail,
    label: {
      en: 'Read your Gmail', zh: '读你的 Gmail', ja: 'Gmail を読む', ko: 'Gmail 읽기',
      es: 'Lee tu Gmail', fr: 'Lisez votre Gmail', de: 'Lies dein Gmail', 'pt-br': 'Leia seu Gmail',
    },
  },
  {
    cmd: 'co outlook', href: '/cli/outlook', icon: PiMicrosoftOutlookLogoFill,
    label: {
      en: 'Read your Outlook', zh: '读你的 Outlook', ja: 'Outlook を読む', ko: 'Outlook 읽기',
      es: 'Lee tu Outlook', fr: 'Lisez votre Outlook', de: 'Lies dein Outlook', 'pt-br': 'Leia seu Outlook',
    },
  },
  {
    cmd: 'co browser', href: '/cli/browser-command', icon: SiGooglechrome,
    label: {
      en: 'Drive your own Chrome', zh: '操作你自己的 Chrome', ja: '自分の Chrome を操作する', ko: '내 Chrome 조작하기',
      es: 'Controla tu propio Chrome', fr: 'Pilotez votre propre Chrome', de: 'Steuere dein eigenes Chrome', 'pt-br': 'Controle seu próprio Chrome',
    },
  },
  {
    cmd: 'co whatsapp listen', href: '/cli/whatsapp', icon: SiWhatsapp,
    label: {
      en: 'Receive WhatsApp messages', zh: '接收 WhatsApp 消息', ja: '専用番号で WhatsApp のメッセージを受信する', ko: 'WhatsApp 메시지 받기',
      es: 'Recibe mensajes de WhatsApp', fr: 'Recevez vos messages WhatsApp', de: 'Empfange WhatsApp-Nachrichten', 'pt-br': 'Receba mensagens do WhatsApp',
    },
  },
  {
    cmd: 'co skills link', href: '/cli/skills', icon: SiClaude,
    label: {
      en: 'Teach Claude Code and Codex', zh: '让 Claude Code 和 Codex 会用 co', ja: 'Claude Code と Codex にスキルを追加する', ko: 'Claude Code와 Codex에 co 가르치기',
      es: 'Enséñale co a Claude Code y Codex', fr: 'Apprenez co à Claude Code et Codex', de: 'Bring Claude Code und Codex co bei', 'pt-br': 'Ensine o co ao Claude Code e ao Codex',
    },
  },
  {
    cmd: 'co rem init', href: '/rem', icon: LuBrain,
    label: {
      en: 'Build your personal context', zh: '建立你的个人上下文', ja: 'メールや会話からノートを作る', ko: '나만의 컨텍스트 만들기',
      es: 'Construye tu contexto personal', fr: 'Construisez votre contexte personnel', de: 'Bau deinen persönlichen Kontext auf', 'pt-br': 'Monte seu contexto pessoal',
    },
  },
]

const START: { href: string; text: Record<Locale, [string, string]> }[] = [
  {
    href: '/quickstart',
    text: {
      en: ['Quickstart', 'Set up, connect mail, open a browser.'],
      zh: ['快速开始', '安装、连上邮箱、打开浏览器。'],
      ja: ['クイックスタート', 'インストール、メール連携、ブラウザの起動まで。'],
      ko: ['빠른 시작', '설치하고, 메일을 연결하고, 브라우저를 엽니다.'],
      es: ['Inicio rápido', 'Instala, conecta el correo y abre un navegador.'],
      fr: ['Démarrage rapide', 'Installez, connectez vos e-mails, ouvrez un navigateur.'],
      de: ['Schnellstart', 'Installieren, Mail verbinden, Browser öffnen.'],
      'pt-br': ['Início rápido', 'Instale, conecte o e-mail e abra um navegador.'],
    },
  },
  {
    href: '/cli',
    text: {
      en: ['All co commands', 'Every command and its flags.'],
      zh: ['全部 co 命令', '每条命令和它的参数。'],
      ja: ['co コマンド一覧', 'コマンドとオプションを調べる。'],
      ko: ['전체 co 명령어', '모든 명령어와 플래그.'],
      es: ['Todos los comandos co', 'Cada comando con sus opciones.'],
      fr: ['Toutes les commandes co', 'Chaque commande et ses options.'],
      de: ['Alle co-Befehle', 'Jeder Befehl mit seinen Optionen.'],
      'pt-br': ['Todos os comandos co', 'Cada comando e suas opções.'],
    },
  },
  {
    href: '/guides',
    text: {
      en: ['Guides', 'Gmail, WhatsApp, the browser, Claude Code.'],
      zh: ['指南', 'Gmail、WhatsApp、浏览器、Claude Code。'],
      ja: ['アプリ連携ガイド', 'Muse と WhatsApp、WeChat の連携条件や DeepSeek Harness の使い方、CLI と MCP の違いを確認する。'],
      ko: ['가이드', 'Gmail, WhatsApp, 브라우저, Claude Code.'],
      es: ['Guías', 'Gmail, WhatsApp, el navegador, Claude Code.'],
      fr: ['Guides', 'Gmail, WhatsApp, le navigateur, Claude Code.'],
      de: ['Anleitungen', 'Gmail, WhatsApp, der Browser, Claude Code.'],
      'pt-br': ['Guias', 'Gmail, WhatsApp, o navegador, Claude Code.'],
    },
  },
  {
    href: '/guides/cli-vs-mcp',
    text: {
      en: ['CLI vs MCP', 'When to use the co CLI, MCP, or both.'],
      zh: ['CLI 与 MCP', '何时用 co CLI、MCP，或两者一起用。'],
      ja: ['CLI と MCP', 'Gmail の未読確認を例に使い分けを学ぶ。'],
      ko: ['CLI와 MCP', 'co CLI, MCP, 또는 둘 다를 쓸 때.'],
      es: ['CLI vs MCP', 'Cuándo usar la CLI co, MCP o ambos.'],
      fr: ['CLI vs MCP', 'Quand utiliser la CLI co, MCP, ou les deux.'],
      de: ['CLI vs MCP', 'Wann die co-CLI, MCP oder beides.'],
      'pt-br': ['CLI vs MCP', 'Quando usar a CLI co, o MCP ou os dois.'],
    },
  },
  {
    href: '/rem',
    text: {
      en: ['co rem', 'The open-source Grok bot.'],
      zh: ['co rem', '开源版的 Grok bot。'],
      ja: ['co rem', 'メールや会話をノートにまとめる。'],
      ko: ['co rem', '오픈소스 Grok bot.'],
      es: ['co rem', 'El Grok bot de código abierto.'],
      fr: ['co rem', 'Le Grok bot open source.'],
      de: ['co rem', 'Der Grok bot als Open Source.'],
      'pt-br': ['co rem', 'O Grok bot de código aberto.'],
    },
  },
  {
    href: '/agent',
    text: {
      en: ['Python SDK', 'Build your own agent.'],
      zh: ['Python SDK', '写你自己的智能体。'],
      ja: ['Python SDK', '自分のエージェントを作る。'],
      ko: ['Python SDK', '나만의 에이전트를 만드세요.'],
      es: ['Python SDK', 'Crea tu propio agente.'],
      fr: ['Python SDK', 'Créez votre propre agent.'],
      de: ['Python SDK', 'Bau deinen eigenen Agenten.'],
      'pt-br': ['Python SDK', 'Crie seu próprio agente.'],
    },
  },
  {
    href: '/blog',
    text: {
      en: ['Design Journal', 'Why we built it this way.'],
      zh: ['设计日志', '我们为什么这样做。'],
      ja: ['設計ジャーナル', 'なぜこう作ったのか。'],
      ko: ['설계 저널', '왜 이렇게 만들었는지.'],
      es: ['Diario de diseño', 'Por qué lo hicimos así.'],
      fr: ['Journal de conception', 'Pourquoi nous l’avons conçu ainsi.'],
      de: ['Design-Journal', 'Warum wir es so gebaut haben.'],
      'pt-br': ['Diário de design', 'Por que fizemos assim.'],
    },
  },
]

type Strings = {
  eyebrow: string
  stable: string
  h1: string
  lead: string
  quickstart: string
  commands: string
  pinNote: string
  startTitle: string
  cmdTitle: string
  cmdMore: string
  whatsappCli: string
  communityTitle: string
}

const T: Record<Locale, Strings> = {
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
    whatsappCli: 'WhatsApp CLI',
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
    whatsappCli: 'WhatsApp CLI',
    communityTitle: '提问、反馈、参与开发',
  },
  ja: {
    eyebrow: 'ConnectOnion · エージェントのための CLI ツールキット',
    stable: `安定版 ${STABLE_VERSION}`,
    h1: 'CLI の使い方',
    lead: '月末に請求書を探すなら、まずは Gmail の未読メールを確認しましょう。手元で試した co コマンドを、シェルが使える Claude Code や Codex でも実行できます。',
    quickstart: '日本語ガイドを読む',
    commands: 'コマンド一覧',
    pinNote: '安定版がインストールされます。プレビュー版には --pre かバージョンの指定が必要です。',
    startTitle: 'まずはここから',
    cmdTitle: '主なコマンド',
    cmdMore: 'すべてのコマンドを見る',
    whatsappCli: 'WhatsApp CLI',
    communityTitle: '質問・不具合の報告・開発への参加',
  },
  ko: {
    eyebrow: 'ConnectOnion · 에이전트를 위한 CLI 툴킷',
    stable: `안정 버전 ${STABLE_VERSION}`,
    h1: 'CLI면 충분합니다.',
    lead: 'co 문서입니다. 명령 하나로 에이전트를 메일, 채팅, 브라우저, 파일에 연결하세요.',
    quickstart: '빠른 시작 따라 하기',
    commands: '전체 명령어',
    pinNote: '안정 버전이 설치됩니다. 프리뷰 버전은 --pre 또는 정확한 버전을 지정하세요.',
    startTitle: '여기서 시작하세요',
    cmdTitle: '주요 명령어',
    cmdMore: '모든 명령어 보기',
    whatsappCli: 'WhatsApp CLI',
    communityTitle: '질문, 버그 제보, 기여',
  },
  es: {
    eyebrow: 'ConnectOnion · el kit CLI para agentes',
    stable: `Estable ${STABLE_VERSION}`,
    h1: 'Basta con la CLI.',
    lead: 'La documentación de co. Un comando conecta tu agente al correo, al chat, a un navegador y a tus archivos.',
    quickstart: 'Seguir el inicio rápido',
    commands: 'Todos los comandos',
    pinNote: 'Instala la versión estable. Para las preview, usa --pre o una versión exacta.',
    startTitle: 'Empieza aquí',
    cmdTitle: 'Comandos clave',
    cmdMore: 'Ver todos los comandos',
    whatsappCli: 'WhatsApp CLI',
    communityTitle: 'Pregunta, reporta, contribuye',
  },
  fr: {
    eyebrow: 'ConnectOnion · la boîte à outils CLI pour agents',
    stable: `Stable ${STABLE_VERSION}`,
    h1: 'La CLI suffit.',
    lead: 'La documentation de co. Une commande connecte votre agent à vos e-mails, au chat, à un navigateur et à vos fichiers.',
    quickstart: 'Suivre le démarrage rapide',
    commands: 'Toutes les commandes',
    pinNote: 'Installe la version stable. Pour une préversion, ajoutez --pre ou une version exacte.',
    startTitle: 'Par où commencer',
    cmdTitle: 'Commandes clés',
    cmdMore: 'Voir toutes les commandes',
    whatsappCli: 'WhatsApp CLI',
    communityTitle: 'Questions, bugs, contributions',
  },
  de: {
    eyebrow: 'ConnectOnion · das CLI-Toolkit für Agenten',
    stable: `Stabil ${STABLE_VERSION}`,
    h1: 'Die CLI reicht.',
    lead: 'Die Doku zu co. Ein Befehl verbindet deinen Agenten mit Mail, Chat, einem Browser und deinen Dateien.',
    quickstart: 'Zum Schnellstart',
    commands: 'Alle Befehle',
    pinNote: 'Installiert die stabile Version. Für Vorabversionen brauchst du --pre oder eine genaue Version.',
    startTitle: 'Hier starten',
    cmdTitle: 'Wichtige Befehle',
    cmdMore: 'Alle Befehle ansehen',
    whatsappCli: 'WhatsApp CLI',
    communityTitle: 'Fragen, melden, mitmachen',
  },
  'pt-br': {
    eyebrow: 'ConnectOnion · o kit de CLI para agentes',
    stable: `Estável ${STABLE_VERSION}`,
    h1: 'Basta a CLI.',
    lead: 'A documentação do co. Um comando conecta seu agente ao e-mail, ao chat, a um navegador e aos seus arquivos.',
    quickstart: 'Seguir o início rápido',
    commands: 'Todos os comandos',
    pinNote: 'Instala a versão estável. Para versões prévias, use --pre ou uma versão exata.',
    startTitle: 'Comece por aqui',
    cmdTitle: 'Comandos principais',
    cmdMore: 'Ver todos os comandos',
    whatsappCli: 'WhatsApp CLI',
    communityTitle: 'Pergunte, reporte, contribua',
  },
}

export function DocsHome({ lang }: { lang: Locale }) {
  const t = T[lang]

  return (
    <div lang={LOCALE_INFO[lang].hreflang} className="px-4 sm:px-6">
      {/* Hero */}
      <section className="mx-auto w-full max-w-[1232px] pb-16 pt-[120px] sm:pt-[152px] md:pb-24">
        <div className="max-w-[880px]">
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <span className="oo-eyebrow">{t.eyebrow}</span>
            <Link href={localizeHref('/releases', lang)} className="oo-pill no-underline hover:border-[var(--oo-border-strong)]">
              <span className="oo-dot" aria-hidden="true" />
              {t.stable}
            </Link>
          </div>
          <h1 className="oo-display">{t.h1}</h1>
          <p className="oo-lead mt-6 max-w-[38ch]">{t.lead}</p>
          <div className="mt-8 flex flex-col items-start gap-4">
            <InstallConnectOnion lang={lang} />
            <div className="flex flex-wrap gap-3">
              <Link href={lang === 'ja' ? '/ja/guides' : localizeHref('/quickstart', lang)} className="oo-btn oo-btn-accent">
                {t.quickstart}
                <HiOutlineArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href={localizeHref('/cli', lang)} className="oo-btn oo-btn-secondary">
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
          {START.map(({ href, text }) => {
            const [title, sub] = text[lang]
            return (
              <li key={href}>
                <Link href={localizeHref(href, lang)} className="oo-card oo-card-link group flex h-full items-center justify-between gap-4 p-6 no-underline sm:p-7">
                  <span className="min-w-0">
                    <span className="block text-[22px] font-extrabold leading-tight tracking-[-0.02em] text-[var(--oo-text)] [font-family:var(--oo-font-display)] [font-stretch:85%]">{title}</span>
                    <span className="mt-2 block text-[15px] text-[var(--oo-text-muted)]">{sub}</span>
                  </span>
                  <HiOutlineArrowRight className="h-5 w-5 shrink-0 text-[var(--oo-text-muted)] transition-transform motion-safe:group-hover:translate-x-0.5 group-hover:text-[var(--oo-text)]" aria-hidden="true" />
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      {/* Key commands */}
      <section className="mx-auto w-full max-w-[1232px] pb-16 md:pb-24" aria-labelledby="key-commands">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <h2 id="key-commands" className="heading-2 !mb-0">{t.cmdTitle}</h2>
          <Link href={localizeHref('/cli', lang)} className="inline-flex min-h-10 items-center gap-2 text-[15px] font-semibold text-[var(--oo-text)] underline decoration-[var(--oo-border)] underline-offset-4 hover:text-[var(--oo-link-hover)]">
            {t.cmdMore}
            <HiOutlineArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {COMMANDS.map(({ cmd, href, icon: Icon, label }) => (
            <li key={cmd} className="oo-card flex flex-col gap-4 p-6">
              <Link href={localizeHref(href, lang)} className="group flex items-center gap-3 no-underline">
                <span
                  aria-hidden="true"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[var(--oo-surface-sunk)] text-[var(--oo-text)]"
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-[15px] font-semibold leading-snug text-[var(--oo-text)] group-hover:underline group-hover:underline-offset-4">{label[lang]}</span>
              </Link>
              <CopyCommand cmd={cmd} lang={lang} className="mt-auto w-full" />
            </li>
          ))}
        </ul>
        <p className="mt-6 text-[15px] text-[var(--oo-text-muted)]">
          {lang === 'en' ? (
            <>
              Send and read WhatsApp messages from the terminal with the{' '}
              <Link href="/cli/whatsapp" className="underline underline-offset-4">{t.whatsappCli}</Link>
              . Link a dedicated number; the client is unofficial.
            </>
          ) : (
            <>
              <Link href={localizeHref('/cli/whatsapp', lang)} className="underline underline-offset-4">{t.whatsappCli}</Link>
            </>
          )}
        </p>
      </section>

      {/* Community */}
      <section className="mx-auto w-full max-w-[1232px] pb-8" aria-labelledby="community">
        <div className="oo-card flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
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
