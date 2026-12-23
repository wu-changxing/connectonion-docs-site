import type { Metadata } from 'next'
import Link from 'next/link'
import { CLI_VS_MCP_I18N } from '../../../lib/guides-cli-vs-mcp-i18n'
import { MUSE_GUIDES_JA } from '../../../lib/guides-muse'
import { translatedDocFromPath, translatedGuideMetadata } from '../../../lib/translated-docs'

export const metadata: Metadata = translatedGuideMetadata(
  translatedDocFromPath('/ja/guides')!,
  'Muse のアプリ連携と CLI の日本語ガイド | ConnectOnion',
  'Muse と WhatsApp、WeChat、仕事用アプリの連携条件を日本語で確認できます。CLI と MCP の違いも紹介します。',
)

const GUIDES = [...Object.values(MUSE_GUIDES_JA), CLI_VS_MCP_I18N.ja]

export default function GuidesJaPage() {
  return (
    <main lang="ja" className="px-4 md:px-8 py-16 md:py-24">
      <div className="max-w-4xl mx-auto min-w-0">
        <h1 className="heading-1 mb-4">アプリ連携ガイド</h1>
        <p className="mb-10 text-lg text-gray-600">
          アプリごとの実行条件とコマンドを確認できます。<Link href="/guides" className="underline">English guides</Link>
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
