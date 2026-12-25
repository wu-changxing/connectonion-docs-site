import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadataFor } from '../../../lib/guide-metadata'
import { getSearchGuide } from '../../../lib/guides-search'

const guide = getSearchGuide('muse-google-drive')

export const metadata: Metadata = guideMetadataFor(guide)

export default function Page() {
  return <GuideArticle slug="muse-google-drive" guide={guide} />
}
