import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('line-send-message-command-line')

export default function Page() {
  return <GuideArticle slug="line-send-message-command-line" />
}
