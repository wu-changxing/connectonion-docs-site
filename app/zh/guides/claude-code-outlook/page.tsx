import type { Metadata } from 'next'
import { GuideArticle } from '../../../../components/guides/GuideArticle'
import { GUIDES_ZH } from '../../../../lib/guides-zh'
import { translatedDocFromPath, translatedGuideMetadata } from '../../../../lib/translated-docs'

const doc = translatedDocFromPath('/zh/guides/claude-code-outlook')!
const guide = GUIDES_ZH['claude-code-outlook']

export const metadata: Metadata = translatedGuideMetadata(doc, guide.seoTitle, guide.description)

export default function Page() {
  return <GuideArticle slug="claude-code-outlook" guide={guide} lang="zh" path={doc.path} />
}
