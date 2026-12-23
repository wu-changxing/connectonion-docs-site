import type { Metadata } from 'next'
import { GuideArticle } from '../../../../components/guides/GuideArticle'
import { GUIDES_JA } from '../../../../lib/guides-ja'
import { translatedDocFromPath, translatedGuideMetadata } from '../../../../lib/translated-docs'

const doc = translatedDocFromPath('/ja/guides/connectonion-vs-pydantic-ai')!
const guide = GUIDES_JA['connectonion-vs-pydantic-ai']

export const metadata: Metadata = translatedGuideMetadata(doc, guide.seoTitle, guide.description)

export default function Page() {
  return <GuideArticle slug="connectonion-vs-pydantic-ai" guide={guide} lang="ja" path={doc.path} />
}
