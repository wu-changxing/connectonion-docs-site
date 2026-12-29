import type { Metadata } from 'next'
import { GuideArticle } from '../../../../components/guides/GuideArticle'
import { GUIDES_ZH } from '../../../../lib/guides-zh'
import { translatedDocFromPath, translatedGuideMetadata } from '../../../../lib/translated-docs'

const doc = translatedDocFromPath('/zh/guides/cloud-browser-home-ip')!
const guide = GUIDES_ZH['cloud-browser-home-ip']

export const metadata: Metadata = translatedGuideMetadata(doc, guide.seoTitle, guide.description)

export default function Page() {
  return <GuideArticle slug="cloud-browser-home-ip" guide={guide} lang="zh" path={doc.path} />
}
