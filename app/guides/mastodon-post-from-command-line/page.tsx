import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('mastodon-post-from-command-line')

export default function Page() {
  return <GuideArticle slug="mastodon-post-from-command-line" />
}
