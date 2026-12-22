import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  "title": "Gmail CLI for Claude Code, Codex and scripts (co gmail) | ConnectOnion",
  "description": "A Gmail CLI with no Google Cloud project to set up. Read, search, draft, send and reply from the terminal, or let Claude Code or Codex do it.",
  "alternates": {
    "canonical": "/cli/gmail"
  }
}

export default function Page() {
  return <ReleaseCliGuide name="gmail" />
}
