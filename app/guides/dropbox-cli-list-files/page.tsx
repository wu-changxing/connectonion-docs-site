import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('dropbox-cli-list-files')

export default function Page() {
  return <GuideArticle slug="dropbox-cli-list-files" />
}
