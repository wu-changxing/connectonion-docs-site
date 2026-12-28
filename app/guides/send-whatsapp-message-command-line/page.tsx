import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('send-whatsapp-message-command-line')

export default function Page() {
  return <GuideArticle slug="send-whatsapp-message-command-line" />
}
