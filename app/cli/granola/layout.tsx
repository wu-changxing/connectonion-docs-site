import { makeMetadata } from '../../metadata'

export const metadata = makeMetadata(
  "Granola CLI: read meeting summaries (co granola) | ConnectOnion",
  "A read-only Granola CLI. List your personal folders and notes, and read a meeting summary as Markdown or JSON from the terminal.",
  "/cli/granola",
)

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
