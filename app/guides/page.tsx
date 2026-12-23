import { InstallConnectOnion } from '../../components/InstallConnectOnion'
import type { Metadata } from 'next'
import Link from 'next/link'
import { CommandLogoWall } from '../../components/CommandLogoWall'
import { GUIDES } from '../../lib/guides'
import { SEARCH_GUIDES } from '../../lib/guides-search'
import { docLanguages } from '../../lib/translated-docs'

export const metadata: Metadata = {
  title: { absolute: 'Connect Claude Code, Codex or any AI agent to your apps | ConnectOnion' },
  description:
    'Step-by-step guides to connect an AI agent to Gmail, Outlook, WhatsApp, Slack, Teams, Notion, Obsidian, Linear, Google Sheets and more.',
  alternates: { canonical: 'https://docs.connectonion.com/guides', languages: docLanguages('/guides')! },
}

const FEATURED = 'cli-vs-mcp'

/** MCP first, then every other guide. One card per slug. */
export default function GuidesPage() {
  const featured = GUIDES.find((g) => g.slug === FEATURED)
  const rest = [...GUIDES.filter((g) => g.slug !== FEATURED), ...SEARCH_GUIDES]
  return (
    <main className="px-4 md:px-8 py-16 md:py-24">
      <div className="max-w-4xl mx-auto min-w-0">
        <h1 className="heading-1 mb-4">Connect your AI agent to your apps</h1>
        <p className="text-lg text-gray-600">
          Each guide takes Claude Code, Codex or your own agent from install to a first working command. <Link href="/zh/guides" className="underline">中文教程</Link>
        </p>
        <div className="mb-12">
          <CommandLogoWall />
        </div>
        {featured && (
          <Link href={`/guides/${featured.slug}`} className="mb-10 block rounded-xl border-2 border-gray-900 p-6 hover:bg-gray-50">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Flagship comparison</p>
            <h2 className="mt-2 text-2xl font-semibold text-gray-900">{featured.title}</h2>
            <p className="mt-3 text-base leading-relaxed text-gray-600">{featured.answer.replace(/`/g, '')}</p>
          </Link>
        )}
        <div className="space-y-4">
          {rest.map((g) => (
            <Link key={g.slug} href={`/guides/${g.slug}`} className="block rounded-xl border border-gray-200 p-5 hover:border-gray-400 hover:bg-gray-50">
              <h2 className="text-lg font-semibold text-gray-900">{g.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-gray-600">{g.answer.replace(/`/g, '')}</p>
            </Link>
          ))}
        </div>
        <InstallConnectOnion />
      </div>
    </main>
  )
}
