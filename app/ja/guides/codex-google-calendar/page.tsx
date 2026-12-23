import type { Metadata } from 'next'
import { GuideArticle } from '../../../../components/guides/GuideArticle'
import { MATRIX_JA } from '../../../../lib/guides-matrix-ja'
import { translatedDocFromPath, translatedGuideMetadata } from '../../../../lib/translated-docs'

const doc = translatedDocFromPath('/ja/guides/codex-google-calendar')!
const guide = MATRIX_JA['codex-google-calendar']

export const metadata: Metadata = translatedGuideMetadata(doc, guide.seoTitle, guide.description)

export default function Page() {
  return <GuideArticle slug="codex-google-calendar" guide={guide} lang="ja" path={doc.path} />
}
