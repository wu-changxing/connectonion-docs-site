import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('export-slack-channel-to-csv')

export default function Page() {
  return <GuideArticle slug="export-slack-channel-to-csv" />
}
