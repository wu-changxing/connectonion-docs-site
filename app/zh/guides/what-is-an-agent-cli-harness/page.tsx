import type { Metadata } from 'next'
import { GuideArticle } from '../../../../components/guides/GuideArticle'
import { GUIDES_ZH } from '../../../../lib/guides-zh'
import { translatedDocFromPath, translatedGuideMetadata } from '../../../../lib/translated-docs'

const doc = translatedDocFromPath('/zh/guides/what-is-an-agent-cli-harness')!
const guide = GUIDES_ZH['what-is-an-agent-cli-harness']

export const metadata: Metadata = translatedGuideMetadata(doc, guide.seoTitle, guide.description)

export default function Page() {
  return <GuideArticle slug="what-is-an-agent-cli-harness" guide={guide} lang="zh" path={doc.path} />
}
