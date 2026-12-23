import type { Metadata } from 'next'
import { TranslatedPost, translatedPostMetadata } from '../../../../components/blog/pages'
import { getTranslatedPosts } from '../../../../lib/blog-content.mjs'

export const dynamicParams = false

export function generateStaticParams() {
  return getTranslatedPosts('zh').map((post) => ({ slug: post.slug }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return translatedPostMetadata((await params).slug, 'zh')
}

export default async function Page({ params }: Props) {
  return <TranslatedPost slug={(await params).slug} lang="zh" />
}
