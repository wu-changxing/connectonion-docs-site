import { InstallConnectOnion } from '../../../components/InstallConnectOnion'
import type { Metadata } from 'next'
import Link from 'next/link'
import { CLI_VS_MCP_I18N } from '../../../lib/guides-cli-vs-mcp-i18n'
import { GUIDES_ZH } from '../../../lib/guides-zh'
import { translatedDocFromPath, translatedGuideMetadata } from '../../../lib/translated-docs'

export const metadata: Metadata = translatedGuideMetadata(
  translatedDocFromPath('/zh/guides')!,
  '把 Claude Code、Codex 接入微信、飞书、Gmail 等应用 | ConnectOnion',
  '中文教程：让 Claude Code、Codex、OpenCode 和 Hermes 使用微信、飞书、Gmail、Notion、Obsidian、群晖 NAS 等应用。每篇都有可以直接复制的命令。',
)

const GUIDES = [...Object.values(GUIDES_ZH), CLI_VS_MCP_I18N.zh]

export default function GuidesZhPage() {
  return (
    <main lang="zh-CN" className="px-4 md:px-8 py-16 md:py-24">
      <div className="max-w-4xl mx-auto min-w-0">
        <h1 className="heading-1 mb-4">把 AI 智能体接入你的应用</h1>
        <p className="mb-10 text-lg text-gray-600">
          每篇教程都从安装开始，带你跑通第一条命令。<Link href="/guides" className="underline">English guides</Link>
        </p>
        <div className="space-y-4">
          {GUIDES.map((g) => (
            <Link key={g.slug} href={`/zh/guides/${g.slug}`} className="block rounded-xl border border-gray-200 p-5 hover:border-gray-400 hover:bg-gray-50">
              <h2 className="text-lg font-semibold text-gray-900">{g.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-gray-600">{g.description}</p>
            </Link>
          ))}
        </div>
        <InstallConnectOnion lang="zh" />
      </div>
    </main>
  )
}
