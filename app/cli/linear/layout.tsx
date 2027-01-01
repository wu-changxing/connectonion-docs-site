import { makeMetadata } from '../../metadata'

export const metadata = makeMetadata(
  "Linear CLI: list, create and update issues (co linear) | ConnectOnion",
  "A Linear CLI for the terminal and AI agents. Search, read, create, update and comment on issues. Writes show a preview until you add --yes.",
  "/cli/linear",
)

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
