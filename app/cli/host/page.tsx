import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  title: 'co host: show, stop and serve your Host | ConnectOnion',
  description: 'co host shows whether the Host is running, stops or starts it, and can serve a project in this terminal with --serve or --agent.',
  alternates: { canonical: '/cli/host' },
}

/** The synced guide uses repo-relative Markdown links. Root paths keep them working on /cli/host. */
function hostMarkdown(source: string) {
  return source
    .replaceAll('](../network/', '](/network/')
    .replaceAll('](sub.md)', '](/cli/sub)')
}

export default function Page() {
  return <ReleaseCliGuide name="host" transformMarkdown={hostMarkdown} />
}
