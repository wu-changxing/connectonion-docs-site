import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('obsidian-cli-vs-mcp')

export default function Page() {
  return <GuideArticle slug="obsidian-cli-vs-mcp" />
}
