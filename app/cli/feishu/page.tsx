import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  "title": "Feishu and Lark CLI for receiving and replying to bot messages | ConnectOnion",
  "description": "Set up a Feishu or Lark bot, check its connection, receive messages as JSON and reply from the terminal using co feishu or co lark.",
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
