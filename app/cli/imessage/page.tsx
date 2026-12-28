import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  "title": "iMessage CLI for Mac: listen, reply, send (co imessage) | ConnectOnion",
  "description": "An iMessage CLI for Mac. Wait for a message, reply in the same chat or send a new one from the terminal or an AI agent. Experimental, in the 1.9.9 preview.",
  "alternates": {
    "canonical": "/cli/imessage"
  }
}

export default function Page() {
  return <ReleaseCliGuide name="imessage" preview />
}
