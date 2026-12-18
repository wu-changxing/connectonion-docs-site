import type { Metadata } from 'next'
import { DocsHome } from '../../components/home/DocsHome'

const BASE_URL = 'https://docs.connectonion.com'
const TITLE = 'ConnectOnion 文档：有 CLI 就够了'
const DESCRIPTION =
  'ConnectOnion 是智能体的 CLI 工具集。一条 co 命令，就能让你的智能体用上 Gmail、Outlook、WhatsApp、浏览器、文件，以及 Claude Code 和 Codex。开源，Apache-2.0。'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: {
    canonical: `${BASE_URL}/zh`,
    languages: { en: BASE_URL, 'zh-CN': `${BASE_URL}/zh`, 'x-default': BASE_URL },
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${BASE_URL}/zh`,
    siteName: 'ConnectOnion Docs',
    locale: 'zh_CN',
    type: 'website',
    images: [{ url: `${BASE_URL}/og-image.png`, width: 1200, height: 630, alt: TITLE }],
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: [`${BASE_URL}/og-image.png`] },
}

export default function HomeZh() {
  return <DocsHome lang="zh" />
}
