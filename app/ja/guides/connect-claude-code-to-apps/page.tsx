import type { Metadata } from 'next'
import { GuideArticle } from '../../../../components/guides/GuideArticle'
import { GUIDES_JA } from '../../../../lib/guides-ja'
import { translatedDocFromPath, translatedGuideMetadata } from '../../../../lib/translated-docs'

const doc = translatedDocFromPath('/ja/guides/connect-claude-code-to-apps')!
const guide = GUIDES_JA['connect-claude-code-to-apps']

export const metadata: Metadata = translatedGuideMetadata(doc, guide.seoTitle, guide.description)

export default function Page() {
  return <GuideArticle slug="connect-claude-code-to-apps" guide={guide} lang="ja" path={doc.path} />
}
