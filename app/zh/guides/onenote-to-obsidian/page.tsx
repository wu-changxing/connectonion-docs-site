import type { Metadata } from 'next'
import { GuideArticle } from '../../../../components/guides/GuideArticle'
import { GUIDES_ZH_TERMS } from '../../../../lib/guides-terms-zh'
import { translatedDocFromPath, translatedGuideMetadata } from '../../../../lib/translated-docs'

const doc = translatedDocFromPath('/zh/guides/onenote-to-obsidian')!
const guide = GUIDES_ZH_TERMS['onenote-to-obsidian']

export const metadata: Metadata = translatedGuideMetadata(doc, guide.seoTitle, guide.description)

export default function Page() {
  return <GuideArticle slug="onenote-to-obsidian" guide={guide} lang="zh" path={doc.path} />
}
