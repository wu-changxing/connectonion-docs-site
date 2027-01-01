import { makeMetadata } from '../../metadata'

export const metadata = makeMetadata(
  "GitHub inbox for AI agents: issues, PRs, reviews (co github) | ConnectOnion",
  "Turn new GitHub issues, pull requests, comments and reviews into a read-only local inbox for an AI agent. Uses your gh sign-in. Experimental, in the 1.9.9 preview.",
  "/cli/github",
)

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
