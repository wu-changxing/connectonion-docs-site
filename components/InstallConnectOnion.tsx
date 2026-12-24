'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { HiOutlineCheck, HiOutlineClipboard } from 'react-icons/hi2'
import { VscVscode } from 'react-icons/vsc'
import { trackCompanyEvent } from '../lib/companyAnalytics'
import { usePathname } from 'next/navigation'
import { installationApp } from '../lib/guide-skills'
import { BASE_URL, englishPathOf, type Locale } from '../lib/i18n'
import { localizeHref } from '../lib/translated-docs'
import { fill, ui } from '../lib/ui'
import { CopyCommand, copyManually } from './CopyCommand'

const plugins = [
  ['Codex', 'codex-color', 'codex-plugins'],
  ['Claude Code', 'claudecode-color', 'claude-plugins'],
  ['Grok Bot', 'grokbot', 'grok-bot-plugins'],
  ['VS Code', 'vscode', 'connectonion-vscode'],
] as const

// These are places to paste the instructions, including chat-only environments.
const assistants = [
  ['ChatGPT', 'openai'], ['Devin', 'devin-color'], ['Muse', 'muse-color'],
  ['Cursor', 'cursor'], ['GitHub Copilot', 'githubcopilot'], ['Gemini CLI', 'geminicli-color'],
  ['OpenCode', 'opencode'], ['Windsurf', 'windsurf'], ['Cline', 'cline'],
  ['Roo Code', 'roocode'], ['Kiro', 'kiro-color'], ['Trae', 'trae-color'],
  ['Antigravity', 'antigravity-color'], ['Hermes Agent', 'hermesagent'],
  ['WorkBuddy', 'workbuddy-color'], ['OpenClaw', 'openclaw-color'],
  ['DeepSeek', 'deepseek-color'], ['Qoder', 'qoder-color'],
] as const

const tutorials: Record<string, string> = {
  'muse-color': '/guides/muse-integrations',
  opencode: '/guides/connect-opencode-to-apps',
  hermesagent: '/guides/connect-hermes-agent-to-apps',
  'workbuddy-color': '/guides/workbuddy-wechat',
  'deepseek-color': '/guides/deepseek-harness-integrations',
}

function Logo({ icon }: { icon: string }) {
  if (icon === 'vscode') return <VscVscode size={18} color="#1687d9" aria-hidden />
  return <Image src={`/agent-logos/${icon}.svg`} unoptimized width={18} height={18} alt="" className="size-[18px] shrink-0 rounded-sm bg-[#fff]" />
}

export function InstallConnectOnion({ lang = 'en', synology = false }: { lang?: Locale; synology?: boolean }) {
  const t = ui(lang)
  const [copied, setCopied] = useState(false)
  const path = englishPathOf(usePathname())
  const app = installationApp(synology ? '/guides/claude-code-synology' : path, lang)
  const quickstart = localizeHref('/quickstart', lang)
  const guide = app && localizeHref(app.guide, lang)
  const setup = fill(t.installPrompt, { url: BASE_URL + quickstart })
  const task = app && guide
    ? fill(synology ? t.synologyPrompt : t.appPrompt, { ...app, url: BASE_URL + guide })
    : t.examplePrompt
  const prompt = [setup, task].join('\n\n')

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt)
    } catch {
      copyManually(prompt)
      return
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    trackCompanyEvent('copy_prompt', { location: 'guide_cta' })
  }

  return (
    <section data-i18n-skip="" data-install={synology ? 'synology' : 'general'} className="my-8 w-full border-y border-[var(--oo-border)] py-6 text-[var(--oo-text)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[length:var(--oo-text-xl)] font-extrabold">{t.installTitle}</h2>
        <button type="button" className="oo-btn oo-btn-accent" onClick={copyPrompt} aria-live="polite">
          {copied ? <HiOutlineCheck aria-hidden /> : <HiOutlineClipboard aria-hidden />}
          {copied ? t.copied : t.copyPrompt}
        </button>
      </div>
      <p className="mt-3">{t.pastePrompt}</p>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        <Link className="underline" href={quickstart}>{t.quickstart}</Link>
        {app && guide && <Link className="underline" href={guide}>{app.app} · {t.guides}</Link>}
      </div>
      <details className="mt-2 text-sm">
        <summary className="w-fit cursor-pointer font-semibold">{t.previewPrompt}</summary>
        <p className="mt-2 select-all whitespace-pre-line break-words rounded-lg bg-[var(--oo-surface-sunk)] px-4 py-3 leading-6">{prompt}</p>
      </details>
      <h3 className="mt-5 mb-2 text-sm font-semibold">{t.plugins}</h3>
      <ul className="flex list-none flex-wrap gap-x-5 gap-y-3 p-0 text-sm">
        {plugins.map(([name, icon, repo]) => (
          <li key={icon}>
            <a href={`https://github.com/openonion/${repo}#readme`} className="flex items-center gap-2 underline underline-offset-4">
              <Logo icon={icon} />{name}
            </a>
          </li>
        ))}
      </ul>
      <h3 className="mt-5 mb-2 text-sm font-semibold">{t.assistants}</h3>
      <ul className="flex list-none flex-wrap gap-x-5 gap-y-3 p-0 text-sm">
        {assistants.map(([name, icon]) => (
          <li key={icon} className="flex items-center gap-2">
            <Logo icon={icon} />
            {tutorials[icon] ? <Link className="underline underline-offset-4" prefetch={false} href={localizeHref(tutorials[icon], lang)}>{name}</Link> : name}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-[var(--oo-text-muted)]">{t.terminalNote}</p>
      <details className="mt-4">
        <summary className="w-fit cursor-pointer text-sm font-semibold">{t.manualInstall}</summary>
        <p className="my-3">{t.installIntro}</p>
        <CopyCommand cmd="pip install connectonion && co skills link" lang={lang} location="guide_cta" />
      </details>
    </section>
  )
}
