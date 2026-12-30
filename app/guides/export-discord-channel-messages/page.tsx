import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('export-discord-channel-messages')

export default function Page() {
  return <GuideArticle slug="export-discord-channel-messages" />
}
