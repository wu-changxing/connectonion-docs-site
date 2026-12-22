import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  "title": "Feishu CLI and Lark CLI for bots (co feishu, co lark) | ConnectOnion",
  "description": "A Feishu and Lark CLI: create a bot by QR code, receive messages as JSON and reply from the terminal. Works with Claude Code and Codex.",
  "alternates": {
    "canonical": "/cli/feishu"
  }
}

export default function Page() {
  return (
    <ReleaseCliGuide
      name="feishu"
      intro={<p className="mb-6 leading-7">For a Feishu bot, run <code>co feishu check</code> to verify setup. Start <code>co feishu listen</code> in one terminal, send the bot a test message, then run <code>co feishu receive</code> in another terminal to claim the message as JSON. For Lark, use <code>co lark</code> throughout.</p>}
    />
  )
}
