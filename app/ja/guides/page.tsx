import { deepSeekJa } from '../../../lib/guides-deepseek'
import type { Metadata } from 'next'
import Link from 'next/link'
import { CLI_VS_MCP_I18N } from '../../../lib/guides-cli-vs-mcp-i18n'
import { GUIDES_JA } from '../../../lib/guides-ja'
import { translatedDocFromPath, translatedGuideMetadata } from '../../../lib/translated-docs'

export const metadata: Metadata = translatedGuideMetadata(
  translatedDocFromPath('/ja/guides')!,
  'Claude Code・Codex を Gmail、Slack、Notion に接続 | ConnectOnion',
  'Claude Code、Codex、OpenCode、Hermes から Gmail、Slack、Notion、Google Drive などを使う手順を日本語で説明します。どのガイドにも、そのまま使えるコマンドがあります。',
)

const GUIDES = [...Object.values(GUIDES_JA), CLI_VS_MCP_I18N.ja, deepSeekJa]

export default function GuidesJaPage() {
  return (
    <main lang="ja" className="px-4 md:px-8 py-16 md:py-24">
      <div className="max-w-4xl mx-auto min-w-0">
        <h1 className="heading-1 mb-4">AI エージェントをアプリに接続する</h1>
        <p className="mb-10 text-lg text-gray-600">
          どのガイドも、インストールから最初のコマンドまで順に説明します。<Link href="/guides" className="underline">English guides</Link>
        </p>
        <div className="space-y-4">
          {GUIDES.map((g) => (
            <Link key={g.slug} href={`/ja/guides/${g.slug}`} className="block rounded-xl border border-gray-200 p-5 hover:border-gray-400 hover:bg-gray-50">
              <h2 className="text-lg font-semibold text-gray-900">{g.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-gray-600">{g.description}</p>
            </Link>
          ))}
        </div>
      </div>
    </main>
  )
}
