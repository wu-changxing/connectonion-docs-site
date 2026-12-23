'use client'

import { CopyCodeButton, CopyCommand } from './CopyCommand'

interface CommandBlockProps {
  title?: string
  commands: string[]
  id?: string
}

export function CommandBlock({ title, commands, id }: CommandBlockProps) {
  if (!title && commands.length === 1 && !commands[0].includes('\n')) {
    return <div id={id}><CopyCommand cmd={commands[0]} location="code_block" /></div>
  }

  return (
    <div id={id} className="code-block overflow-hidden rounded-lg border border-gray-800 bg-gray-950">
      <div className="flex items-center justify-between gap-3 border-b border-gray-800 py-2 pl-4 pr-2">
        <span className="text-sm font-semibold text-[var(--oo-grey-400)]">{title || 'Terminal'}</span>
        <CopyCodeButton value={commands.join('\n')} label="Copy all commands" />
      </div>
      <div className="custom-scrollbar overflow-x-auto p-4 font-mono text-sm">
        {commands.map((cmd, index) => (
          <div key={index} className="whitespace-nowrap py-0.5">
            <span className="mr-2 select-none text-green-500" aria-hidden="true">$</span>
            <span className="text-gray-50">{cmd}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
