import type { Metadata } from 'next'
import { GuideArticle } from '../../../../components/guides/GuideArticle'
import { transformationKo } from '../../../../lib/guides-ai-native-enterprise-transformation'
import { translatedDocFromPath, translatedGuideMetadata } from '../../../../lib/translated-docs'

const doc = translatedDocFromPath('/ko/guides/ai-native-enterprise-transformation')!
const guide = transformationKo

export const metadata: Metadata = translatedGuideMetadata(doc, guide.seoTitle, guide.description)

export default function Page() {
  return <GuideArticle slug="ai-native-enterprise-transformation" guide={guide} lang="ko" path={doc.path} />
}
