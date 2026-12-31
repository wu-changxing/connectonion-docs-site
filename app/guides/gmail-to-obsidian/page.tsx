import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('gmail-to-obsidian')

export default function Page() {
  return <GuideArticle slug="gmail-to-obsidian" />
}
