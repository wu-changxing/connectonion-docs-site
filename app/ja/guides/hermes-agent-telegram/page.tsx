import type { Metadata } from 'next'
import { GuideArticle } from '../../../../components/guides/GuideArticle'
import { MATRIX_JA } from '../../../../lib/guides-matrix-ja'
import { translatedDocFromPath, translatedGuideMetadata } from '../../../../lib/translated-docs'

const doc = translatedDocFromPath('/ja/guides/hermes-agent-telegram')!
const guide = MATRIX_JA['hermes-agent-telegram']

export const metadata: Metadata = translatedGuideMetadata(doc, guide.seoTitle, guide.description)

export default function Page() {
  return <GuideArticle slug="hermes-agent-telegram" guide={guide} lang="ja" path={doc.path} />
}
