import { makeMetadata } from '../../metadata'

export const metadata = makeMetadata(
  "App CLIs for AI agents: Figma, Stripe, HubSpot, GitLab and more | ConnectOnion",
  "38 experimental app connections for Claude Code, Codex and the terminal, with setup, commands and limits for each.",
  "/cli/experimental-integrations",
)

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
