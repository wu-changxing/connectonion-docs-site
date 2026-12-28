import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('outlook-download-all-attachments')

export default function Page() {
  return <GuideArticle slug="outlook-download-all-attachments" />
}
