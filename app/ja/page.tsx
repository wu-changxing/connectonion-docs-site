import type { Metadata } from 'next'
import { DocsHome } from '../../components/home/DocsHome'
import { localeHomeMetadata } from '../../lib/i18n'

const TITLE = 'ConnectOnion CLI の使い方｜メールとチャットの連携'
const DESCRIPTION =
  'Gmail の未読確認から WhatsApp の受信まで、Claude Code や Codex で使える co コマンドを紹介します。日本語ガイドでアプリ別の連携条件や CLI と MCP の違いを確認できます。'

export const metadata: Metadata = localeHomeMetadata('ja', TITLE, DESCRIPTION)

export default function HomeJa() {
  return <DocsHome lang="ja" />
}
