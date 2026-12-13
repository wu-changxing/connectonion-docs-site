import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  title: 'Discord CLI for DM search and server management | ConnectOnion',
  description: 'Search archived Discord DMs offline, preview a bounded history import and check its account risk. Manage channels, members and roles with a bot.',
  alternates: { canonical: '/cli/discord' },
}

export default function Page() {
  return <ReleaseCliGuide name="discord" preview />
}
