import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  "title": "WhatsApp CLI: receive, reply and send (co whatsapp) | ConnectOnion",
  "description": "A WhatsApp CLI that links by QR code. Receive messages as JSON, reply, send files and manage groups, or connect an AI agent to WhatsApp.",
  "alternates": {
    "canonical": "/cli/whatsapp"
  }
}

export default function Page() {
  return <ReleaseCliGuide name="whatsapp" />
}
