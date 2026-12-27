import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadataFor } from '../../../lib/guide-metadata'
import { getSearchGuide } from '../../../lib/guides-search'

const guide = getSearchGuide('forward-deployed-engineer')

export const metadata: Metadata = guideMetadataFor(guide)

export default function Page() {
  return <GuideArticle slug="forward-deployed-engineer" guide={guide} />
}
