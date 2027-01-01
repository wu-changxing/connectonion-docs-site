import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'
import { slackMarkdown } from '../../../lib/cli-whatsapp-links'

export const metadata = {
  "title": "Slack CLI: read, search and reply (co slack) | ConnectOnion",
  "description": "An experimental Slack CLI for reading channel history, searching messages and replying in threads through an app you own. No public URL.",
  "alternates": {
    "canonical": "/cli/slack"
  }
}

export default function Page() {
  return <ReleaseCliGuide name="slack" transformMarkdown={slackMarkdown} />
}
