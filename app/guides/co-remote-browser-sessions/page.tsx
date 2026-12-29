import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('co-remote-browser-sessions')

export default function Page() {
  return <GuideArticle slug="co-remote-browser-sessions" />
}
