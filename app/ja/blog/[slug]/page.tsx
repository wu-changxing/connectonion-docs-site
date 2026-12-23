import type { Metadata } from 'next'
import { TranslatedPost, translatedPostMetadata } from '../../../../components/blog/pages'
import { getTranslatedPosts } from '../../../../lib/blog-content.mjs'

export const dynamicParams = false

export function generateStaticParams() {
  return getTranslatedPosts('ja').map((post) => ({ slug: post.slug }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return translatedPostMetadata((await params).slug, 'ja')
}

export default async function Page({ params }: Props) {
  return <TranslatedPost slug={(await params).slug} lang="ja" />
}
