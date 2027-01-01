import { makeMetadata } from '../metadata'
import { pageSEO } from '../../lib/seo'

const seo = pageSEO['/cli']
const cli = makeMetadata(seo.title, seo.description, seo.path)

// Let Next.js fill social titles, descriptions and og:url from the final page
// metadata. Pinning openGraph.url here made every /cli/* page advertise /cli.
export const metadata = {
  ...cli,
  openGraph: { ...cli.openGraph, title: undefined, description: undefined, url: undefined },
  twitter: { ...cli.twitter, title: undefined, description: undefined },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
