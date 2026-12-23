import type { Metadata } from 'next'
import { GuideArticle } from '../../../../components/guides/GuideArticle'
import { getZhSearchGuide } from '../../../../lib/guides-zh-search'
import { translatedDocFromPath, translatedGuideMetadata } from '../../../../lib/translated-docs'

const doc = translatedDocFromPath('/zh/guides/claude-duet-wechat')!
const guide = getZhSearchGuide('claude-duet-wechat')

export const metadata: Metadata = translatedGuideMetadata(doc, guide.seoTitle, guide.description)

export default function Page() {
  return <GuideArticle slug="claude-duet-wechat" guide={guide} lang="zh" path={doc.path} />
}
