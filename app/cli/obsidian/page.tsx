import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  title: "Obsidian CLI: list, read and search notes (co obsidian) | ConnectOnion",
  description: "An Obsidian CLI that works offline. List vaults, read and search notes, and create or append with a preview. Good for Claude Code and Codex.",
  alternates: { canonical: '/cli/obsidian' },
}

export default function Page() {
  return <ReleaseCliGuide name="obsidian" />
}
