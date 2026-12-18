import type { Metadata } from 'next'
import { DocsHome } from '../../components/home/DocsHome'
import { localeHomeMetadata } from '../../lib/i18n'

const TITLE = 'ConnectOnion ドキュメント：必要なのは CLI だけ'
const DESCRIPTION =
  'ConnectOnion はエージェントのための CLI ツールキットです。co コマンドひとつで、エージェントが Gmail、Outlook、WhatsApp、ブラウザ、ファイル、そして Claude Code や Codex とつながります。オープンソース、Apache-2.0。'

export const metadata: Metadata = localeHomeMetadata('ja', TITLE, DESCRIPTION)

export default function HomeJa() {
  return <DocsHome lang="ja" />
}
