import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('co-benchmark-eval-walkthrough')

export default function Page() {
  return <GuideArticle slug="co-benchmark-eval-walkthrough" />
}
