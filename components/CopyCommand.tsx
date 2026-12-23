'use client'

import { trackInstallCopy } from '../lib/companyAnalytics'
import { useState } from 'react'
import { HiOutlineCheck, HiOutlineClipboard } from 'react-icons/hi2'
import type { Locale } from '../lib/i18n'

/** The button's label ("Copy: <cmd>") and the "Copied" announcement. */
const COPY: Record<Locale, { copy: string; copied: string }> = {
  en: { copy: 'Copy: ', copied: 'Copied' },
  zh: { copy: '复制：', copied: '已复制' },
  ja: { copy: 'コピー：', copied: 'コピーしました' },
  ko: { copy: '복사: ', copied: '복사됨' },
  es: { copy: 'Copiar: ', copied: 'Copiado' },
  fr: { copy: 'Copier : ', copied: 'Copié' },
  de: { copy: 'Kopieren: ', copied: 'Kopiert' },
  'pt-br': { copy: 'Copiar: ', copied: 'Copiado' },
}

/**
 * The design system's copy command: an ink pill, the command in mono after a
 * green `$`, and a round copy button on the right that turns green with a
 * check once copied. `size="lg"` is the hero one.
 */
export function CopyCommand({
  cmd,
  size = 'md',
  lang = 'en',
  className = '',
  location = 'hero',
}: {
  cmd: string
  size?: 'md' | 'lg'
  lang?: Locale
  className?: string
  location?: string
}) {
  const [done, setDone] = useState(false)
  const t = COPY[lang] ?? COPY.en
  const lg = size === 'lg'

  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(cmd).then(
          () => {
            trackInstallCopy(cmd, location)
            setDone(true)
            setTimeout(() => setDone(false), 1600)
          },
          () => {},
        )
      }}
      aria-label={`${t.copy}${cmd}`}
      className={`group inline-flex max-w-full items-center rounded-full border border-[var(--oo-grey-800)] bg-[var(--oo-ink)] text-left font-mono text-[var(--oo-grey-50)] transition-transform motion-safe:active:scale-[0.98] ${
        lg ? 'min-h-14 gap-3 pl-6 pr-2 text-[15px]' : 'min-h-11 gap-2.5 pl-4 pr-1.5 text-[13px]'
      } ${className}`}
    >
      <span className="text-[var(--oo-green)]" aria-hidden="true">$</span>
      <span className="min-w-0 break-words">{cmd}</span>
      <span
        aria-hidden="true"
        className={`ml-auto grid shrink-0 place-items-center rounded-full transition-colors ${lg ? 'h-10 w-10' : 'h-8 w-8'} ${
          done ? 'bg-[var(--oo-green)] text-[var(--oo-ink)]' : 'bg-[var(--oo-grey-800)] text-[var(--oo-grey-400)] group-hover:text-[var(--oo-grey-50)]'
        }`}
      >
        {done ? <HiOutlineCheck className="h-4 w-4" /> : <HiOutlineClipboard className="h-4 w-4" />}
      </span>
      <span className="sr-only" aria-live="polite">
        {done ? t.copied : ''}
      </span>
    </button>
  )
}
