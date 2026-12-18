import type { Metadata } from 'next'
import { DocsHome } from '../../components/home/DocsHome'
import { localeHomeMetadata } from '../../lib/i18n'

const TITLE = 'ConnectOnion 文档：有 CLI 就够了'
const DESCRIPTION =
  'ConnectOnion 是智能体的 CLI 工具集。一条 co 命令，就能让你的智能体用上 Gmail、Outlook、WhatsApp、浏览器、文件，以及 Claude Code 和 Codex。开源，Apache-2.0。'

export const metadata: Metadata = localeHomeMetadata('zh', TITLE, DESCRIPTION)

export default function HomeZh() {
  return <DocsHome lang="zh" />
}
