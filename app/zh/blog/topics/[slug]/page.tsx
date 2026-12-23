import type { Metadata } from 'next'
import { TopicPage, topicMetadata, topicParams } from '../../../../../components/blog/pages'

export const dynamicParams = false
export const generateStaticParams = topicParams

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return topicMetadata((await params).slug, 'zh')
}

export default async function Page({ params }: Props) {
  return <TopicPage slug={(await params).slug} lang="zh" />
}
