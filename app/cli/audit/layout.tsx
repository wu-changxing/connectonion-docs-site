import { makeMetadata } from '../../metadata'

export const metadata = makeMetadata(
  "Is your CLI fit for an AI agent? (co audit) | ConnectOnion",
  "co audit runs any CLI's --help pages, including every subcommand, and scores them for an agent: it prints, it does not hang or write files, it has usage, examples and documented flags.",
  "/cli/audit",
)

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
