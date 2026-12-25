import type { Metadata } from 'next'
import { GuideArticle } from '../../../../components/guides/GuideArticle'
import { GUIDES_JA } from '../../../../lib/guides-ja'
import { translatedDocFromPath, translatedGuideMetadata } from '../../../../lib/translated-docs'

const doc = translatedDocFromPath('/ja/guides/openclaw-notion')!
const guide = GUIDES_JA['openclaw-notion']

export const metadata: Metadata = translatedGuideMetadata(doc, guide.seoTitle, guide.description)

export default function Page() {
  return <GuideArticle slug="openclaw-notion" guide={guide} lang="ja" path={doc.path} />
}
