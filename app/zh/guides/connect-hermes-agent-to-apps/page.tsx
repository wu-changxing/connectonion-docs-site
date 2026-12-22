import type { Metadata } from 'next'
import { GuideArticle } from '../../../../components/guides/GuideArticle'
import { GUIDES_ZH } from '../../../../lib/guides-zh'
import { translatedDocFromPath, translatedGuideMetadata } from '../../../../lib/translated-docs'

const doc = translatedDocFromPath('/zh/guides/connect-hermes-agent-to-apps')!
const guide = GUIDES_ZH['connect-hermes-agent-to-apps']

export const metadata: Metadata = translatedGuideMetadata(doc, guide.seoTitle, guide.description)

export default function Page() {
  return <GuideArticle slug="connect-hermes-agent-to-apps" guide={guide} lang="zh" path={doc.path} />
}
