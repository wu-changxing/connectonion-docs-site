import type { Metadata } from 'next'
import { GuideArticle } from '../../../../components/guides/GuideArticle'
import { getZhSearchGuide } from '../../../../lib/guides-zh-search'
import { translatedDocFromPath, translatedGuideMetadata } from '../../../../lib/translated-docs'

const doc = translatedDocFromPath('/zh/guides/grok-bot-vs-muse')!
const guide = getZhSearchGuide('grok-bot-vs-muse')

export const metadata: Metadata = translatedGuideMetadata(doc, guide.seoTitle, guide.description)

export default function Page() {
  return <GuideArticle slug="grok-bot-vs-muse" guide={guide} lang="zh" path={doc.path} />
}
