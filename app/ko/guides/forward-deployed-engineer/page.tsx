import type { Metadata } from 'next'
import { GuideArticle } from '../../../../components/guides/GuideArticle'
import { fdeKo } from '../../../../lib/guides-forward-deployed-engineer'
import { translatedDocFromPath, translatedGuideMetadata } from '../../../../lib/translated-docs'

const doc = translatedDocFromPath('/ko/guides/forward-deployed-engineer')!
const guide = fdeKo

export const metadata: Metadata = translatedGuideMetadata(doc, guide.seoTitle, guide.description)

export default function Page() {
  return <GuideArticle slug="forward-deployed-engineer" guide={guide} lang="ko" path={doc.path} />
}
