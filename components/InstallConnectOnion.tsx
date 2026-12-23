'use client'

import Link from 'next/link'
import { useState } from 'react'
import { trackCompanyEvent } from '../lib/companyAnalytics'
import type { Locale } from '../lib/i18n'
import { localizeHref } from '../lib/translated-docs'
import { ui } from '../lib/ui'
import { CopyCommand } from './CopyCommand'

export function InstallConnectOnion({ lang = 'en' }: { lang?: Locale }) {
  const t = ui(lang)
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(t.installPrompt)
      trackCompanyEvent('copy_prompt', { location: 'guide_cta' })
      setStatus('copied')
      setTimeout(() => setStatus('idle'), 2000)
    } catch {
      setStatus('failed')
    }
  }

  return (
    <section data-i18n-skip="" className="my-10 text-[var(--oo-text)]">
      <h2 className="text-[length:var(--oo-text-xl)] font-extrabold">{t.installTitle}</h2>
      <p className="mt-2 mb-4 text-[var(--oo-text-muted)]">{t.installIntro} <Link href={localizeHref('/quickstart', lang)}>{t.quickstart}</Link></p>
      <CopyCommand cmd="pip install connectonion" lang={lang} location="guide_cta" />
      <details className="mt-4">
        <summary className="w-fit cursor-pointer text-sm font-semibold">{t.installWithAgent}</summary>
        <p className="my-3 select-all">{t.installPrompt}</p>
        <button type="button" className="oo-btn oo-btn-secondary oo-btn-sm" onClick={copyPrompt}>
          {t.copyPrompt}
        </button>
        <span role="status" aria-live="polite" className="ml-3 text-sm">{status === 'idle' ? '' : status === 'copied' ? t.copied : t.copyPromptFailed}</span>
      </details>
    </section>
  )
}
