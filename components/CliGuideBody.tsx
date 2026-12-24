'use client'

import { trackInstallCopy } from '../lib/companyAnalytics'
import type { MouseEvent } from 'react'
import { usePathname } from 'next/navigation'
import { localeFromPath } from '../lib/i18n'
import { ui } from '../lib/ui'
import { copyManually } from './CopyCommand'

const timers = new WeakMap<HTMLButtonElement, ReturnType<typeof setTimeout>>()

/** Keep the reviewed Markdown as the source while exposing its copy controls. */
export function CliGuideBody({ html }: { html: string }) {
  const t = ui(localeFromPath(usePathname()))
  const content = html
    .replaceAll('<h2 ', '<h2 class="heading-2" ')
    .replaceAll('<h3 ', '<h3 class="heading-3" ')
    .replaceAll('<pre>', `<pre style="position:relative;padding-top:3.5rem"><button type="button" data-copy-code class="absolute right-3 top-2 h-9 rounded-full border border-[var(--oo-grey-400)] px-4 font-sans text-sm font-semibold hover:bg-[var(--oo-grey-800)]">${t.copyCode}</button><span class="sr-only" role="status" aria-live="polite"></span>`)

  async function copyCode(event: MouseEvent<HTMLDivElement>) {
    if (!(event.target instanceof Element)) return
    const button = event.target.closest<HTMLButtonElement>('button[data-copy-code]')
    const code = button?.closest('pre')?.querySelector('code')
    const status = button?.nextElementSibling
    if (!button || !code || !status) return
    const value = code.textContent || ''
    clearTimeout(timers.get(button))
    status.textContent = ''
    button.textContent = t.copyCode
    try {
      await navigator.clipboard.writeText(value)
      trackInstallCopy(value, 'cli_guide')
      button.textContent = t.copied
      status.textContent = t.copied
      timers.set(button, setTimeout(() => {
        button.textContent = t.copyCode
        status.textContent = ''
      }, 2000))
    } catch {
      copyManually(value)
    }
  }

  return <div onClick={copyCode} className="blog-prose break-words [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:leading-tight [&_h1]:mb-8" dangerouslySetInnerHTML={{ __html: content }} />
}
