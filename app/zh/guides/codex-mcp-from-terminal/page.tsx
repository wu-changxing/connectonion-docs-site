import type { Metadata } from 'next'
import { GuideArticle } from '../../../../components/guides/GuideArticle'
import { GUIDES_ZH } from '../../../../lib/guides-zh'
import { translatedDocFromPath, translatedGuideMetadata } from '../../../../lib/translated-docs'

const doc = translatedDocFromPath('/zh/guides/codex-mcp-from-terminal')!
const guide = GUIDES_ZH['codex-mcp-from-terminal']

export const metadata: Metadata = translatedGuideMetadata(doc, guide.seoTitle, guide.description)

export default function Page() {
  return <GuideArticle slug="codex-mcp-from-terminal" guide={guide} lang="zh" path={doc.path} />
}
