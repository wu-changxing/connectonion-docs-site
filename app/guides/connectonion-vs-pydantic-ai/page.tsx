import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('connectonion-vs-pydantic-ai')

export default function Page() {
  return <GuideArticle slug="connectonion-vs-pydantic-ai" />
}
