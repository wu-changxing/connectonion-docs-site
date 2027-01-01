import { GUIDES } from './guides'
import { SEARCH_GUIDES } from './guides-search'

/** Guides that use a command but link its reference under another command, or not at all. */
const EXTRA: Record<string, string[]> = {
  onenote: ['onenote-to-obsidian'],
  obsidian: ['notion-to-obsidian', 'onenote-to-obsidian', 'granola-to-obsidian'],
  granola: ['granola-to-obsidian'],
}

/** Reference pages that many guides mention in passing; a list there would say nothing. */
const SKIP = new Set(['env', 'environment', 'experimental-integrations', 'auth', 'setup', 'init', 'commands', 'skills', 'create', 'github'])

/** Task guides first, then the ones about connecting an agent. */
const TASKS = new Set(['claude-code-notify-when-done', 'codex-scheduled-tasks'])
const rank = (slug: string) =>
  !TASKS.has(slug) && /^(claude-code|connect|codex|cursor|opencode|openclaw|hermes-agent|grok-bot|gemini-cli|windsurf|cline|ai-agent)-/.test(slug) ? 1 : 0

/** The guides that use `co <name>`, read from each guide's own links to /cli/<name>. */
export function guidesForCommand(name: string, max = 8) {
  if (SKIP.has(name)) return []
  const extra = EXTRA[name] ?? []
  return [...GUIDES, ...SEARCH_GUIDES]
    .filter((g) => extra.includes(g.slug) || g.related.some(([, href]) => href === `/cli/${name}`))
    .map((g, i) => ({ slug: g.slug, title: g.title, i }))
    .sort((a, b) => rank(a.slug) - rank(b.slug) || a.i - b.i)
    .slice(0, max)
}
