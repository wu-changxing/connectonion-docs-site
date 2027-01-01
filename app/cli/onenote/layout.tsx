import { makeMetadata } from '../../metadata'

export const metadata = makeMetadata(
  "OneNote CLI: read and create pages (co onenote) | ConnectOnion",
  "A OneNote CLI to list notebooks, read a page as text and create new pages from the terminal, for you or for an AI agent.",
  "/cli/onenote",
)

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
