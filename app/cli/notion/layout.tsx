import { buildMetadata } from '../../../lib/seo'

export const metadata = buildMetadata('/cli/notion')

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
