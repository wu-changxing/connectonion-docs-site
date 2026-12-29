import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('hermes-agent-obsidian')

export default function Page() {
  return <GuideArticle slug="hermes-agent-obsidian" />
}
