import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('github-inbox-for-ai-agents')

export default function Page() {
  return <GuideArticle slug="github-inbox-for-ai-agents" />
}
