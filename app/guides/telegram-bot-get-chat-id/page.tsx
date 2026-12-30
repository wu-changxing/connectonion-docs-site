import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('telegram-bot-get-chat-id')

export default function Page() {
  return <GuideArticle slug="telegram-bot-get-chat-id" />
}
