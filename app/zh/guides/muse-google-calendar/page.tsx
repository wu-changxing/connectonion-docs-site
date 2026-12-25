import type { Metadata } from 'next'
import { GuideArticle } from '../../../../components/guides/GuideArticle'
import { getZhSearchGuide } from '../../../../lib/guides-zh-search'
import { translatedDocFromPath, translatedGuideMetadata } from '../../../../lib/translated-docs'

const doc = translatedDocFromPath('/zh/guides/muse-google-calendar')!
const guide = getZhSearchGuide('muse-google-calendar')

export const metadata: Metadata = translatedGuideMetadata(doc, guide.seoTitle, guide.description)

export default function Page() {
  return <GuideArticle slug="muse-google-calendar" guide={guide} lang="zh" path={doc.path} />
}
