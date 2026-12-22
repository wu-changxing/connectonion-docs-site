import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('meeting-notes-to-linear-issues')

export default function Page() {
  return <GuideArticle slug="meeting-notes-to-linear-issues" />
}
