import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('connect-openclaw-to-apps')

export default function Page() {
  return <GuideArticle slug="connect-openclaw-to-apps" />
}
