import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'
import { makeMetadata } from '../../metadata'

const title = 'WhatsApp CLI for AI Agents: Send and Read Messages | ConnectOnion'
const description =
  'WhatsApp CLI for the terminal: send, read and reply to messages with co whatsapp. Link a dedicated number by QR code and get incoming messages as JSON.'

export const metadata = makeMetadata(title, description, '/cli/whatsapp')

/** Keep the SEO H1 even if a later sync restored an older first heading. */
function whatsappMarkdown(source: string) {
  return source.replace(/^# .+$/m, '# WhatsApp CLI for AI Agents (`co whatsapp`)')
}

export default function Page() {
  return <ReleaseCliGuide name="whatsapp" transformMarkdown={whatsappMarkdown} />
}
