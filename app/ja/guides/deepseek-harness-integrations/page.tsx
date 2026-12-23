import type { Metadata } from 'next'
import { GuideArticle } from '../../../../components/guides/GuideArticle'
import { deepSeekJa } from '../../../../lib/guides-deepseek'
import { translatedDocFromPath, translatedGuideMetadata } from '../../../../lib/translated-docs'

const doc = translatedDocFromPath('/ja/guides/deepseek-harness-integrations')!
const guide = deepSeekJa

export const metadata: Metadata = translatedGuideMetadata(doc, guide.seoTitle, guide.description)

export default function Page() {
  return <GuideArticle slug="deepseek-harness-integrations" guide={guide} lang="ja" path={doc.path} />
}
