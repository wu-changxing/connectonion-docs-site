import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('synology-without-ssh')

export default function Page() {
  return <GuideArticle slug="synology-without-ssh" />
}
