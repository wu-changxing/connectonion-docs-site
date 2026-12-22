import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('connect-claude-code-to-apps')

export default function Page() {
  return <GuideArticle slug="connect-claude-code-to-apps" />
}
