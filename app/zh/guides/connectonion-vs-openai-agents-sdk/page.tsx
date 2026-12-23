import type { Metadata } from 'next'
import { GuideArticle } from '../../../../components/guides/GuideArticle'
import { GUIDES_ZH } from '../../../../lib/guides-zh'
import { translatedDocFromPath, translatedGuideMetadata } from '../../../../lib/translated-docs'

const doc = translatedDocFromPath('/zh/guides/connectonion-vs-openai-agents-sdk')!
const guide = GUIDES_ZH['connectonion-vs-openai-agents-sdk']

export const metadata: Metadata = translatedGuideMetadata(doc, guide.seoTitle, guide.description)

export default function Page() {
  return <GuideArticle slug="connectonion-vs-openai-agents-sdk" guide={guide} lang="zh" path={doc.path} />
}
