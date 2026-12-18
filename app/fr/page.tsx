import type { Metadata } from 'next'
import { DocsHome } from '../../components/home/DocsHome'
import { localeHomeMetadata } from '../../lib/i18n'

const TITLE = 'Documentation ConnectOnion : la CLI suffit'
const DESCRIPTION =
  'ConnectOnion est la boîte à outils CLI pour agents IA. Une commande co connecte votre agent à Gmail, Outlook, WhatsApp, un navigateur, vos fichiers, Claude Code et Codex. Open source, Apache-2.0.'

export const metadata: Metadata = localeHomeMetadata('fr', TITLE, DESCRIPTION)

export default function HomeFr() {
  return <DocsHome lang="fr" />
}
