import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadataFor } from '../../../lib/guide-metadata'
import { getSearchGuide } from '../../../lib/guides-search'

const guide = getSearchGuide('playwright-detection')

export const metadata: Metadata = guideMetadataFor(guide)

export default function Page() {
  return <GuideArticle slug="playwright-detection" guide={guide} />
}
