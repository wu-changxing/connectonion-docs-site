import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  "title": "WhatsApp CLI: receive, reply and send (co whatsapp) | ConnectOnion",
  "description": "WhatsApp CLI (co whatsapp) that links your number by QR code: receive messages as JSON, reply, send files and manage groups from the terminal or an AI agent.",
  "alternates": {
    "canonical": "/cli/whatsapp"
  }
}

export default function Page() {
  return <ReleaseCliGuide name="whatsapp" />
}
