import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  title: 'Discord CLI for DM search and server management | ConnectOnion',
  description: 'Search archived Discord DMs offline, preview a bounded history import and check its account risk. Manage channels, members and roles with a bot.',
  alternates: { canonical: '/cli/discord' },
}

export default function Page() {
  return (
    <div className="max-sm:[&_pre]:whitespace-pre-wrap max-sm:[&_pre_code]:whitespace-pre-wrap">
      <ReleaseCliGuide name="discord" preview />
    </div>
  )
}
