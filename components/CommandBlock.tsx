/**
 * @purpose Terminal-style component for displaying shell commands with syntax highlighting
 * @llm-note
 *   Dependencies: imports from [react, lucide-react] | imported by [app/page.tsx, app/quickstart/page.tsx, app/cli/page.tsx, +11 more]
 *   Data flow: receives commands: string[] → colorizes each command → displays with $ prompt → copy button writes to navigator.clipboard
 *   State/Effects: manages copied state (2s timeout) | writes to clipboard | no external API calls
 *   Integration: exposes CommandBlock component | accepts {title?: string, commands: string[], id?: string}
 *   Performance: inline colorization per command | no memoization needed (fast)
 *   UX: $ prompt is select-none | command hover highlighting | 44px touch target | green checkmark on copy
 */
/*
  DESIGN IMPROVEMENTS IMPLEMENTED:

  ✓ Accessibility
    - Copy button is 44x44px (WCAG touch target minimum)
    - Visible keyboard focus states with ring-2 ring-blue-500
    - Proper aria-label for screen readers
    - Consistent focus and hover states

  ✓ Visual Feedback
    - Larger icons (w-5 h-5) for better visibility
    - Clear hover states (bg-gray-700)
    - Consistent button styling across components
    - Command hover highlighting

  FUTURE ENHANCEMENTS:
  - Toast notification for copy feedback
  - Command output preview support
  - Per-line copy buttons
  - Comment syntax support
*/

'use client'

import { trackInstallCopy } from '../lib/companyAnalytics'
import { useState } from 'react'
import { HiOutlineClipboard, HiOutlineCheck } from 'react-icons/hi2'

interface CommandBlockProps {
  title?: string
  commands: string[]
  id?: string
}

export function CommandBlock({ title, commands, id }: CommandBlockProps) {
  const [copied, setCopied] = useState(false)
  
  const copyToClipboard = async () => {
    const text = commands.join('\n')
    await navigator.clipboard.writeText(text)
    trackInstallCopy(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // Commands read as plain text on the ink slab; only the prompt is green.
  const colorizeCommand = (cmd: string) => <span className="text-gray-50">{cmd}</span>

  return (
    <div className="code-block overflow-hidden rounded-[14px] border border-gray-800 bg-gray-950">
      <div className="flex items-center justify-between gap-3 border-b border-gray-800 py-1.5 pl-4 pr-1.5">
        <span className="truncate font-mono text-xs text-gray-400">{title || 'Terminal'}</span>
        <button
          onClick={copyToClipboard}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${
            copied ? 'bg-green-500 text-gray-950' : 'text-gray-400 hover:bg-gray-800 hover:text-gray-50'
          }`}
          title="Copy commands"
          aria-label={copied ? 'Copied to clipboard' : 'Copy all commands'}
        >
          {copied ? <HiOutlineCheck className="h-4 w-4" /> : <HiOutlineClipboard className="h-4 w-4" />}
        </button>
      </div>
      <div className="custom-scrollbar overflow-x-auto p-4 font-mono text-sm md:px-5">
        {commands.map((cmd, index) => (
          <div key={index} className="whitespace-nowrap py-0.5">
            <span className="mr-2 select-none text-green-500" aria-hidden="true">$</span>
            {colorizeCommand(cmd)}
          </div>
        ))}
      </div>
    </div>
  )
}
