import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('connectonion-vs-openai-agents-sdk')

export default function Page() {
  return <GuideArticle slug="connectonion-vs-openai-agents-sdk" />
}
