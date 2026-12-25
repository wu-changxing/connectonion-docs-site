import type { Metadata } from 'next'
import { GuideArticle } from '../../../../components/guides/GuideArticle'
import { MUSE_GUIDES_JA } from '../../../../lib/guides-muse'
import { translatedDocFromPath, translatedGuideMetadata } from '../../../../lib/translated-docs'

const doc = translatedDocFromPath('/ja/guides/muse-google-drive')!
const guide = MUSE_GUIDES_JA['muse-google-drive']

export const metadata: Metadata = translatedGuideMetadata(doc, guide.seoTitle, guide.description)

export default function Page() {
  return <GuideArticle slug="muse-google-drive" guide={guide} lang="ja" path={doc.path} />
}
