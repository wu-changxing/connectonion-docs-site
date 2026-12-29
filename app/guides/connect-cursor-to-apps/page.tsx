import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('connect-cursor-to-apps')

export default function Page() {
  return <GuideArticle slug="connect-cursor-to-apps" />
}
