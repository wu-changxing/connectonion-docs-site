import { makeMetadata } from '../../metadata'

export const metadata = makeMetadata(
  "Obsidian CLI: list, read and search notes (co obsidian) | ConnectOnion",
  "An Obsidian CLI that works offline. List vaults, read and search notes, and create or append with a preview. Good for Claude Code and Codex.",
  "/cli/obsidian",
)

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
