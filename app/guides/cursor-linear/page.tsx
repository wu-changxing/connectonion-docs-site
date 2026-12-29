import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('cursor-linear')

export default function Page() {
  return <GuideArticle slug="cursor-linear" />
}
