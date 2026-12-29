import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('dingtalk-search-colleagues-cli')

export default function Page() {
  return <GuideArticle slug="dingtalk-search-colleagues-cli" />
}
