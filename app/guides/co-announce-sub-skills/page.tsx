import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('co-announce-sub-skills')

export default function Page() {
  return <GuideArticle slug="co-announce-sub-skills" />
}
