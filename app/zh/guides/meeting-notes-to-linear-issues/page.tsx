import type { Metadata } from 'next'
import { GuideArticle } from '../../../../components/guides/GuideArticle'
import { GUIDES_ZH } from '../../../../lib/guides-zh'
import { translatedDocFromPath, translatedGuideMetadata } from '../../../../lib/translated-docs'

const doc = translatedDocFromPath('/zh/guides/meeting-notes-to-linear-issues')!
const guide = GUIDES_ZH['meeting-notes-to-linear-issues']

export const metadata: Metadata = translatedGuideMetadata(doc, guide.seoTitle, guide.description)

export default function Page() {
  return <GuideArticle slug="meeting-notes-to-linear-issues" guide={guide} lang="zh" path={doc.path} />
}
