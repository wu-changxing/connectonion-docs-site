import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('grok-bot-google-sheets')

export default function Page() {
  return <GuideArticle slug="grok-bot-google-sheets" />
}
