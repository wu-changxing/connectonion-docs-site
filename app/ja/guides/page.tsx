import Link from 'next/link'
import { CLI_VS_MCP_I18N } from '../../../lib/guides-cli-vs-mcp-i18n'
import { deepSeekJa } from '../../../lib/guides-deepseek'
import { translatedDocFromPath, translatedGuideMetadata } from '../../../lib/translated-docs'

export const metadata = translatedGuideMetadata(
  translatedDocFromPath('/ja/guides')!,
  '日本語ガイド｜DeepSeek Harness の使い方と CLI・MCP の比較',
  'GitHub の Issue から引き継ぎメモを作る手順と、エージェントにツールを連携するときの CLI と MCP の選び方を紹介します。',
)

export default function GuidesJaPage() {
  return (
    <main lang="ja" className="mx-auto max-w-4xl space-y-4 px-4 py-16 md:px-8 md:py-24">
      <h1 className="heading-1 mb-8">エージェントの外部連携ガイド</h1>
      {[deepSeekJa, CLI_VS_MCP_I18N.ja].map((guide) => (
        <Link key={guide.slug} href={`/ja/guides/${guide.slug}`} className="block rounded-xl border border-gray-200 p-5 hover:border-gray-400 hover:bg-gray-50">
          <h2 className="text-lg font-semibold text-gray-900">{guide.title}</h2>
          <p className="mt-2 text-sm leading-relaxed text-gray-600">{guide.description}</p>
        </Link>
      ))}
    </main>
  )
}
