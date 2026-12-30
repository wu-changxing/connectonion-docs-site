import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  "title": "WhatsApp CLI: Send and Receive Messages from the Terminal (co whatsapp) | ConnectOnion",
  "description": "WhatsApp CLI to send, receive and reply to messages from the terminal, with JSON output and QR linking. Use a dedicated number; ban risk applies.",
  "alternates": {
    "canonical": "/cli/whatsapp"
  }
}

export default function Page() {
  return <ReleaseCliGuide name="whatsapp" />
}
