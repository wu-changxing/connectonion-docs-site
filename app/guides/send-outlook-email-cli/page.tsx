import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadataFor } from '../../../lib/guide-metadata'
import { getSearchGuide } from '../../../lib/guides-search'

const guide = getSearchGuide('send-outlook-email-cli')

export const metadata: Metadata = guideMetadataFor(guide)

export default function Page() {
  return <GuideArticle slug="send-outlook-email-cli" guide={guide} />
}
