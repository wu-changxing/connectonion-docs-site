import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('skydive-vs-cli')

export default function Page() {
  return <GuideArticle slug="skydive-vs-cli" />
}
