import type { Metadata } from 'next'
import Link from 'next/link'
import { CLI_VS_MCP_I18N } from '../../../lib/guides-cli-vs-mcp-i18n'
import { MUSE_GUIDES_JA } from '../../../lib/guides-muse'
import { translatedDocFromPath, translatedGuideMetadata } from '../../../lib/translated-docs'

export const metadata: Metadata = translatedGuideMetadata(
  translatedDocFromPath('/ja/guides')!,
  'Muse のアプリ連携と CLI の使い方 | ConnectOnion',
  '取引先との納期の確認、訪日客からの問い合わせ、月末の請求書探し。業務に合わせて CLI の使い方と Muse の連携条件を確認できます。',
)

const GUIDES = [...Object.values(MUSE_GUIDES_JA), CLI_VS_MCP_I18N.ja]

export default function GuidesJaPage() {
  return (
    <main lang="ja" className="px-4 md:px-8 py-16 md:py-24">
      <div className="max-w-4xl mx-auto min-w-0">
        <h1 className="heading-1 mb-4">アプリ連携と CLI の使い方</h1>
        <p className="mb-10 text-lg text-gray-600">
          社内の連絡は LINE、海外の取引先とは WeChat や WhatsApp を使う場合、どこまで作業を任せられるでしょうか。LINE 連携用のコマンドはありません。メールやチャットを扱う前に、各ガイドで必要な端末と権限を確認してください。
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
