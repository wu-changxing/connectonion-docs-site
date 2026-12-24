'use client'

import { trackInstallCopy } from '../lib/companyAnalytics'
import { useEffect, useRef, useState } from 'react'
import { HiOutlineCheck, HiOutlineClipboard } from 'react-icons/hi2'
import { localeFromPath, type Locale } from '../lib/i18n'
import { ui } from '../lib/ui'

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

/** A textarea preserves line breaks when the clipboard is unavailable. */
export function copyManually(value: string) {
  const t = ui(localeFromPath(window.location.pathname))
  const dialog = document.createElement('dialog')
  dialog.className = 'manual m-auto'
  dialog.setAttribute('aria-label', t.copyManually)
  const label = document.createElement('label')
  label.textContent = t.clipboardUnavailable
  const field = document.createElement('textarea')
  field.readOnly = true
  field.value = value
  label.append(field)
  const close = document.createElement('button')
  close.type = 'button'
  close.className = 'oo-btn oo-btn-primary'
  close.textContent = t.close
  close.onclick = () => dialog.close()
  dialog.append(label, close)
  dialog.onclose = () => dialog.remove()
  document.body.append(dialog)
  dialog.showModal()
  field.select()
}

/** Share success timing and the manual fallback across commands and code. */
function useClipboard(location?: string) {
  const [done, setDone] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  async function copy(value: string) {
    clearTimeout(timer.current)
    setDone(false)
    try {
      await navigator.clipboard.writeText(value)
      trackInstallCopy(value, location)
      setDone(true)
      timer.current = setTimeout(() => setDone(false), 2000)
    } catch {
      copyManually(value)
    }
  }

  return { done, copy }
}

export function CopyCodeButton({ value, label }: { value: string; label: string }) {
  const { done, copy } = useClipboard()
  return (
    <>
      <button
        type="button"
        onClick={() => copy(value)}
        aria-label={label}
        title={label}
        className={`grid size-9 shrink-0 place-items-center rounded-full transition-colors ${
          done ? 'bg-[var(--oo-green)] text-[var(--oo-ink)]' : 'text-[var(--oo-grey-400)] hover:bg-[var(--oo-grey-800)] hover:text-[var(--oo-white)]'
        }`}
      >
        {done ? <HiOutlineCheck className="size-4" /> : <HiOutlineClipboard className="size-4" />}
      </button>
      <span className="sr-only" role="status" aria-live="polite">{done ? 'Copied' : ''}</span>
    </>
  )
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
  location = 'hero',
  className = '',
}: {
  cmd: string
  size?: 'md' | 'lg'
  lang?: Locale
  location?: string
  className?: string
}) {
  const { done, copy } = useClipboard(location)
  const t = COPY[lang] ?? COPY.en
  const lg = size === 'lg'

  return (
    <>
      <button
        type="button"
        onClick={() => copy(cmd)}
        aria-label={`${t.copy}${cmd}`}
        className={`group inline-flex max-w-full items-center rounded-full border border-[var(--oo-grey-800)] bg-[var(--oo-ink)] text-left font-mono text-[var(--oo-grey-50)] transition-transform active:scale-[0.98] ${
          lg ? 'min-h-12 gap-2 pl-4 pr-1 text-sm sm:gap-3 sm:pl-6 sm:text-base' : 'min-h-12 gap-2 pl-4 pr-1 text-sm'
        } ${className}`}
      >
        <span className="text-[var(--oo-green)]" aria-hidden="true">$</span>
        <span className="min-w-0 py-2 [overflow-wrap:anywhere]">{cmd}</span>
        <span
          aria-hidden="true"
          className={`ml-auto grid shrink-0 place-items-center rounded-full transition-colors size-9 ${
            done ? 'bg-[var(--oo-green)] text-[var(--oo-ink)]' : 'bg-[var(--oo-grey-800)] text-[var(--oo-grey-400)] group-hover:text-[var(--oo-grey-50)]'
          }`}
        >
          {done ? <HiOutlineCheck className="h-4 w-4" /> : <HiOutlineClipboard className="h-4 w-4" />}
        </span>
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {done ? t.copied : ''}
      </span>
    </>
  )
}
