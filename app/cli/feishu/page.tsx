import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'
import { feishuMarkdown } from '../../../lib/cli-whatsapp-links'

export const metadata = {
  "title": "Feishu CLI & Lark CLI: Bot Messages in Terminal | ConnectOnion",
  "description": "Feishu CLI and Lark CLI for your bots: scan a QR code to create the bot, read incoming messages as JSON and reply from the terminal or an AI agent.",
  "alternates": {
    "canonical": "/cli/feishu"
  }
}

export default function Page() {
  return (
    <ReleaseCliGuide
      name="feishu"
      transformMarkdown={feishuMarkdown}
      intro={<p className="mb-6 leading-7">For a Feishu bot, run <code>co feishu check</code> to verify setup. Start <code>co feishu listen</code> in one terminal, send the bot a test message, then run <code>co feishu receive</code> in another terminal to claim the message as JSON. For Lark, use <code>co lark</code> throughout.</p>}
    />
  )
}
