import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('google-search-cli')

export default function Page() {
  return <GuideArticle slug="google-search-cli" />
}
