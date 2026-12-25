import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('codex-synology')

export default function Page() {
  return <GuideArticle slug="codex-synology" />
}
