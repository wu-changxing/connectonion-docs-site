import { makeMetadata } from '../metadata'
import { pageSEO } from '../../lib/seo'

const seo = pageSEO['/cli']
const cli = makeMetadata(seo.title, seo.description, seo.path)

// Let Next.js fill social titles and descriptions from the final page metadata.
export const metadata = {
  ...cli,
  openGraph: { ...cli.openGraph, title: undefined, description: undefined },
  twitter: { ...cli.twitter, title: undefined, description: undefined },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
