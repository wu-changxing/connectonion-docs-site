import type { Metadata } from 'next'
import { DocsHome } from '../../components/home/DocsHome'
import { localeHomeMetadata } from '../../lib/i18n'

const TITLE = 'Documentación de ConnectOnion: basta con la CLI'
const DESCRIPTION =
  'ConnectOnion es el kit CLI para agentes de IA. Con un comando co, tu agente se conecta a Gmail, Outlook, WhatsApp, un navegador, tus archivos, Claude Code y Codex. Código abierto, Apache-2.0.'

export const metadata: Metadata = localeHomeMetadata('es', TITLE, DESCRIPTION)

export default function HomeEs() {
  return <DocsHome lang="es" />
}
