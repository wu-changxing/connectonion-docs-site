import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('gmail-download-all-attachments')

export default function Page() {
  return <GuideArticle slug="gmail-download-all-attachments" />
}
