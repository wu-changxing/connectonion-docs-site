import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('co-doctor-commands')

export default function Page() {
  return <GuideArticle slug="co-doctor-commands" />
}
