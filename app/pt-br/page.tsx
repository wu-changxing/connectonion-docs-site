import type { Metadata } from 'next'
import { DocsHome } from '../../components/home/DocsHome'
import { localeHomeMetadata } from '../../lib/i18n'

const TITLE = 'Documentação do ConnectOnion: basta a CLI'
const DESCRIPTION =
  'ConnectOnion é o kit de CLI para agentes de IA. Com um comando co, seu agente se conecta ao Gmail, Outlook, WhatsApp, a um navegador, aos seus arquivos, ao Claude Code e ao Codex. Código aberto, Apache-2.0.'

export const metadata: Metadata = localeHomeMetadata('pt-br', TITLE, DESCRIPTION)

export default function HomePtBr() {
  return <DocsHome lang="pt-br" />
}
