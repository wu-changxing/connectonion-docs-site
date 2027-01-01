import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'
import { discordMarkdown } from '../../../lib/cli-whatsapp-links'

export const metadata = {
  "title": "Discord CLI: Read, Post, Manage a Server | ConnectOnion",
  "description": "Discord CLI (co discord) for a bot you own: read channels, post messages, and manage roles and members from the terminal. Server changes show a preview first.",
  "alternates": {
    "canonical": "/cli/discord"
  }
}

export default function Page() {
  return <ReleaseCliGuide name="discord" transformMarkdown={discordMarkdown} />
}
