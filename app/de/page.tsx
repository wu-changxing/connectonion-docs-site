import type { Metadata } from 'next'
import { DocsHome } from '../../components/home/DocsHome'
import { localeHomeMetadata } from '../../lib/i18n'

const TITLE = 'ConnectOnion-Doku: Die CLI reicht'
const DESCRIPTION =
  'ConnectOnion ist das CLI-Toolkit für KI-Agenten. Ein co-Befehl verbindet deinen Agenten mit Gmail, Outlook, WhatsApp, einem Browser, deinen Dateien sowie Claude Code und Codex. Open Source, Apache-2.0.'

export const metadata: Metadata = localeHomeMetadata('de', TITLE, DESCRIPTION)

export default function HomeDe() {
  return <DocsHome lang="de" />
}
