import type { Metadata } from 'next'
import { GuideArticle } from '../../../../components/guides/GuideArticle'
import { MUSE_GUIDES_JA } from '../../../../lib/guides-muse'
import { translatedDocFromPath, translatedGuideMetadata } from '../../../../lib/translated-docs'

const doc = translatedDocFromPath('/ja/guides/muse-browser')!
const guide = MUSE_GUIDES_JA['muse-browser']

export const metadata: Metadata = translatedGuideMetadata(doc, guide.seoTitle, guide.description)

export default function Page() {
  return <GuideArticle slug="muse-browser" guide={guide} lang="ja" path={doc.path} />
}
