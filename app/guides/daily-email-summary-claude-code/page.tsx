import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('daily-email-summary-claude-code')

export default function Page() {
  return <GuideArticle slug="daily-email-summary-claude-code" />
}
