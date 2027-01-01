import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'
import { telegramMarkdown } from '../../../lib/cli-whatsapp-links'

export const metadata = {
  "title": "Telegram CLI: send and answer messages (co telegram) | ConnectOnion",
  "description": "A Telegram CLI for a bot you own. Send messages from a script, or let Claude Code or Codex receive and answer them. No webhook needed.",
  "alternates": {
    "canonical": "/cli/telegram"
  }
}

export default function Page() {
  return <ReleaseCliGuide name="telegram" transformMarkdown={telegramMarkdown} />
}
