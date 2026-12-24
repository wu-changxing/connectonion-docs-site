import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('synology-quickconnect-cli')

export default function Page() {
  return <GuideArticle slug="synology-quickconnect-cli" />
}
