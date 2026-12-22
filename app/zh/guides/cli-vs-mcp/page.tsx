import type { Metadata } from 'next'
import { GuideArticle } from '../../../../components/guides/GuideArticle'
import { CLI_VS_MCP_I18N } from '../../../../lib/guides-cli-vs-mcp-i18n'
import { translatedDocFromPath, translatedGuideMetadata } from '../../../../lib/translated-docs'

const doc = translatedDocFromPath('/zh/guides/cli-vs-mcp')!
const guide = CLI_VS_MCP_I18N.zh

export const metadata: Metadata = translatedGuideMetadata(doc, guide.seoTitle, guide.description)

export default function Page() {
  return <GuideArticle slug="cli-vs-mcp" guide={guide} lang="zh" path={doc.path} />
}
