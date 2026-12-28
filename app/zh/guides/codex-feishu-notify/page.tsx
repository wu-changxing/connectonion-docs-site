import type { Metadata } from 'next'
import { GuideArticle } from '../../../../components/guides/GuideArticle'
import { GUIDES_ZH_TERMS } from '../../../../lib/guides-terms-zh'
import { translatedDocFromPath, translatedGuideMetadata } from '../../../../lib/translated-docs'

const doc = translatedDocFromPath('/zh/guides/codex-feishu-notify')!
const guide = GUIDES_ZH_TERMS['codex-feishu-notify']

export const metadata: Metadata = translatedGuideMetadata(doc, guide.seoTitle, guide.description)

export default function Page() {
  return <GuideArticle slug="codex-feishu-notify" guide={guide} lang="zh" path={doc.path} />
}
