import type { Metadata } from 'next'
import { GuideArticle } from '../../../components/guides/GuideArticle'
import { guideMetadata } from '../../../lib/guide-metadata'

export const metadata: Metadata = guideMetadata('gmail-find-emails-no-reply')

export default function Page() {
  return <GuideArticle slug="gmail-find-emails-no-reply" />
}
