import type { Metadata } from 'next'
import { GuideArticle } from '../../../../components/guides/GuideArticle'
import { GUIDES_ZH_TERMS } from '../../../../lib/guides-terms-zh'
import { translatedDocFromPath, translatedGuideMetadata } from '../../../../lib/translated-docs'

const doc = translatedDocFromPath('/zh/guides/gmail-download-all-attachments')!
const guide = GUIDES_ZH_TERMS['gmail-download-all-attachments']

export const metadata: Metadata = translatedGuideMetadata(doc, guide.seoTitle, guide.description)

export default function Page() {
  return <GuideArticle slug="gmail-download-all-attachments" guide={guide} lang="zh" path={doc.path} />
}
