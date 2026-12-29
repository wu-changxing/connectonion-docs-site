import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('microsoft-to-do-cli')

export default function Page() {
  return <GuideArticle slug="microsoft-to-do-cli" />
}
