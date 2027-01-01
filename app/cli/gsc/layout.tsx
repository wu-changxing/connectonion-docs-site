import { makeMetadata } from '../../metadata'

export const metadata = makeMetadata(
  "Google Search Console CLI: queries, rank, indexing (co gsc) | ConnectOnion",
  "A Google Search Console CLI. See which searches bring clicks, your average position and whether Google indexed a page, as JSON for a terminal or an AI agent. In the 1.9.9 preview.",
  "/cli/gsc",
)

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
