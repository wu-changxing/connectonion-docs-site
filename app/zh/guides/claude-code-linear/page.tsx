import type { Metadata } from 'next'
import { GuideArticle } from '../../../../components/guides/GuideArticle'
import { getZhSearchGuide } from '../../../../lib/guides-zh-search'
import { translatedDocFromPath, translatedGuideMetadata } from '../../../../lib/translated-docs'

const doc = translatedDocFromPath('/zh/guides/claude-code-linear')!
const guide = getZhSearchGuide('claude-code-linear')

export const metadata: Metadata = translatedGuideMetadata(doc, guide.seoTitle, guide.description)

export default function Page() {
  return <GuideArticle slug="claude-code-linear" guide={guide} lang="zh" path={doc.path} />
}
