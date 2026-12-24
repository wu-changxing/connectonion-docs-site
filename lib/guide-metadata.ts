import type { Metadata } from 'next'
import { getGuide, type Guide } from './guides'
import { twitterMeta } from './social'
import { docLanguages } from './translated-docs'

export function guideMetadata(slug: string): Metadata {
  return guideMetadataFor(getGuide(slug))
}

/** Same metadata as `guideMetadata`, for a guide that lives outside `GUIDES`. */
export function guideMetadataFor(g: Guide): Metadata {
  const description = g.seoDescription ?? g.description
  const url = `https://docs.connectonion.com/guides/${g.slug}`
  const image = 'https://docs.connectonion.com/og-image.png'
  return {
    title: { absolute: g.seoTitle },
    description,
    keywords: g.keywords,
    alternates: { canonical: url, languages: docLanguages(`/guides/${g.slug}`) ?? undefined },
    openGraph: {
      title: g.seoTitle,
      description,
      url,
      siteName: 'ConnectOnion Docs',
      locale: 'en_US',
      type: 'article',
      images: [{ url: image, width: 1200, height: 630, alt: g.title }],
    },
    twitter: twitterMeta({
      title: g.seoTitle,
      description,
      images: [image],
    }),
  }
}
