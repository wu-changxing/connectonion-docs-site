import type { Metadata } from 'next'
import { DocsHome } from '../../components/home/DocsHome'
import { localeHomeMetadata } from '../../lib/i18n'

const TITLE = 'ConnectOnion 문서: CLI면 충분합니다'
const DESCRIPTION =
  'ConnectOnion은 에이전트를 위한 CLI 툴킷입니다. co 명령 하나로 에이전트를 Gmail, Outlook, WhatsApp, 브라우저, 파일, 그리고 Claude Code와 Codex에 연결하세요. 오픈소스, Apache-2.0.'

export const metadata: Metadata = localeHomeMetadata('ko', TITLE, DESCRIPTION)

export default function HomeKo() {
  return <DocsHome lang="ko" />
}
