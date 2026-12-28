import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('google-sheets-command-line')

export default function Page() {
  return <GuideArticle slug="google-sheets-command-line" />
}
