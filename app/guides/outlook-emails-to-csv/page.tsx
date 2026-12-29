import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('outlook-emails-to-csv')

export default function Page() {
  return <GuideArticle slug="outlook-emails-to-csv" />
}
