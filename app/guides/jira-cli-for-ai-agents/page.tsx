import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('jira-cli-for-ai-agents')

export default function Page() {
  return <GuideArticle slug="jira-cli-for-ai-agents" />
}
