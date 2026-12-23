'use client'

import Link from 'next/link'
import { useState } from 'react'
import { trackCompanyEvent } from '../lib/companyAnalytics'
import { CopyCommand } from './CopyCommand'

const labels = {
  en: {
    title: 'Install ConnectOnion', intro: 'Run this command with Python 3.11 or newer.', next: 'Quickstart',
    agent: 'Install with an AI agent', copy: 'Copy prompt', copied: 'Copied', failed: 'Select and copy the prompt above.',
    prompt: 'Install ConnectOnion in the current Python environment using pip install connectonion. Check that Python is 3.11 or newer first, then verify the installation with co --help.',
  },
  zh: {
    title: '安装 ConnectOnion', intro: '请使用 Python 3.11 或更高版本运行此命令。', next: '快速入门',
    agent: '让 AI 助手安装', copy: '复制提示词', copied: '已复制', failed: '请手动选择并复制上面的提示词。',
    prompt: '请先确认 Python 版本为 3.11 或更高，然后在当前 Python 环境中运行 pip install connectonion，最后用 co --help 验证安装。',
  },
  ja: {
    title: 'ConnectOnion をインストール', intro: 'Python 3.11 以降でこのコマンドを実行してください。', next: 'クイックスタート',
    agent: 'AI エージェントでインストール', copy: 'プロンプトをコピー', copied: 'コピーしました', failed: '上のプロンプトを選択してコピーしてください。',
    prompt: 'Python が 3.11 以降であることを確認し、現在の Python 環境で pip install connectonion を実行してください。最後に co --help でインストールを確認してください。',
  },
  ko: {
    title: 'ConnectOnion 설치', intro: 'Python 3.11 이상에서 이 명령을 실행하세요.', next: '빠른 시작',
    agent: 'AI 에이전트로 설치', copy: '프롬프트 복사', copied: '복사됨', failed: '위 프롬프트를 선택해 복사하세요.',
    prompt: 'Python 버전이 3.11 이상인지 먼저 확인하고 현재 Python 환경에서 pip install connectonion을 실행해 주세요. 설치 후 co --help로 확인해 주세요.',
  },
}

export function InstallConnectOnion({ lang = 'en' }: { lang?: keyof typeof labels }) {
  const t = labels[lang]
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(t.prompt)
      trackCompanyEvent('copy_prompt', { location: 'guide_cta' })
      setStatus('copied')
      setTimeout(() => setStatus('idle'), 2000)
    } catch {
      setStatus('failed')
    }
  }

  return (
    <section className="my-10 text-[var(--oo-text)]">
      <h2 className="text-[length:var(--oo-text-xl)] font-extrabold">{t.title}</h2>
      <p className="mt-2 mb-4 text-[var(--oo-text-muted)]">{t.intro} <Link href="/quickstart">{t.next}</Link></p>
      <CopyCommand cmd="pip install connectonion" lang={lang} location="guide_cta" />
      <details className="mt-4">
        <summary className="w-fit cursor-pointer text-sm font-semibold">{t.agent}</summary>
        <p className="my-3 select-all">{t.prompt}</p>
        <button type="button" className="oo-btn oo-btn-secondary oo-btn-sm" onClick={copyPrompt}>
          {t.copy}
        </button>
        <span role="status" aria-live="polite" className="ml-3 text-sm">{status === 'idle' ? '' : t[status]}</span>
      </details>
    </section>
  )
}
