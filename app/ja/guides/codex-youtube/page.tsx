import type { Metadata } from 'next'
import { GuideArticle } from '../../../../components/guides/GuideArticle'
import { MATRIX_JA } from '../../../../lib/guides-matrix-ja'
import { translatedDocFromPath, translatedGuideMetadata } from '../../../../lib/translated-docs'

const doc = translatedDocFromPath('/ja/guides/codex-youtube')!
const guide = MATRIX_JA['codex-youtube']

export const metadata: Metadata = translatedGuideMetadata(doc, guide.seoTitle, guide.description)

export default function Page() {
  return <GuideArticle slug="codex-youtube" guide={guide} lang="ja" path={doc.path} />
}
