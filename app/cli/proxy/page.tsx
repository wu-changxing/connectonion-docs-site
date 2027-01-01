import Link from 'next/link'
import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  title: { absolute: "co proxy: route a cloud browser through your home connection | ConnectOnion" },
  description: "Lend this computer's internet connection to an agent you authorize, so a browser on a server reaches sites from your home network, not a data-centre address.",
  alternates: { canonical: 'https://docs.connectonion.com/cli/proxy' },
}

const intro = `# co proxy

Lend this computer's internet connection to an agent you authorize.

A browser running on a server reaches the internet from a data-centre address. Sharing your connection with \`co proxy\` makes its traffic arrive from this computer instead, so the site on the other end sees your home network's address. That address is the residential IP your home broadband already gives you, lent to one agent you choose, through CLI commands rather than a rented proxy.

\`\`\`
browser on the host  ──▶  your computer  ──▶  the internet (your address)
\`\`\`

\`\`\`bash
co proxy share to 0xHOST     # lend your connection to one agent
co proxy status              # what is shared right now
co proxy stop 0xHOST         # stop lending
co proxy diagnose 0xHOST     # why a share is not working
\`\`\`

Then start the remote session against it:

\`\`\`bash
co remote-browser 0xHOST start --proxy shared
\`\`\`

\`--proxy direct\` (the default) keeps the host on its own connection.

Every address above is optional once \`co remote-browser config 0xHOST\` has remembered one; \`co proxy share\`, \`stop\` and \`diagnose\` then use it.

## Can a cloud browser use my home IP?

Yes, for the outbound path that \`co proxy\` documents. Your computer dials the host and attaches with a grant you sign, and from then on the host's requests to the public web are resolved and connected from your computer. Your computer listens on no port of its own, so the share works from behind a home router or a hotel NAT without port forwards or tunnels. Only the outbound path to the public web is shared. The network behind your connection stays closed to the remote agent, and the sections below describe how that boundary is enforced.`

const faq = [
  ["Can a cloud browser use my home IP address?", "Yes. Run `co proxy share to 0xHOST` on the computer whose connection you want to lend, then start the remote session with `co remote-browser 0xHOST start --proxy shared`. In the check recorded on this page, a browser on a Google Cloud server egressing through a laptop in Sydney had the server's own address 34.21.243.229, while the site saw 129.94.43.159, the laptop's address. The same request without the share reported the server's address."],
  ["Do I need to open a port or set up a tunnel?", "No. Your computer dials the host, and nothing listens on your side, so the share works from behind a home router or a hotel NAT without port forwards or tunnels. If the socket drops, `co proxy share` reconnects with backoff, starting at 1 s and rising to 60 s, and `co proxy status` shows attached or reconnecting while that happens."],
  ["Can the remote agent reach my router, NAS or other devices at home?", "No. The share carries an outbound path to the public web, for destinations the policy already allows, and leaves out the network behind your connection. A request for your router, your NAS, a service on your laptop or anything on your LAN comes back `403 DESTINATION_ADDRESS_DENIED`. Every destination is classified on the host and again on your computer."],
  ["Does sharing my connection expose my cookies, files or passwords?", "No. Nothing reads your browser profile, cookies, files or credentials. The share connects a socket and copies bytes the remote browser already decided to send. For HTTPS the TLS session stays end to end, and the share installs no certificate and sees no page content."],
  ["Who can use my shared connection, and how long does a share last?", "Only your own sessions. The host keys attached shares by your address, so `co remote-browser start --proxy shared` from your identity uses your share and nobody else's session can. The grant you sign names the host and an expiry, and the host refuses a grant for another host, an expired one, or one signed by another identity. The share ends when you stop it, when `--ttl` runs out (default 24 h), or when the process exits."],
  ["What if the share stops working?", "Run `co proxy diagnose 0xHOST`. It distinguishes \"never shared\", \"the share process is gone\" and \"the process is alive but not attached right now\", and gives the one command that fixes each case. Only a direct connection is accepted: the relay carries control frames, not page bytes, so if the host is reachable only through the relay the share reports that and keeps retrying. In shared mode the browser has no direct fallback, and Chromium target DNS, QUIC and non-proxied WebRTC UDP are disabled."],
]

const related = `## Related

- [Give an AI agent a real, logged-in browser](https://docs.connectonion.com/guides/ai-agent-browser)
- [co browser command reference](https://docs.connectonion.com/cli/browser-command)
- [Remote browser field notes](https://docs.connectonion.com/blog/topics/remote-browser)
- [A browser on a server, using your address](https://docs.connectonion.com/blog/a-server-browser-that-uses-your-address)`

function proxyMarkdown(source: string) {
  // Keep the release-synced reference intact from its first section onward.
  const start = source.search(/^## /m)
  if (start < 0) throw new Error('Missing co proxy reference sections')
  const questions = faq.map(([q, a]) => `### ${q}\n\n${a}`)
  return [intro, source.slice(start).trimEnd(), '## FAQ', ...questions, related].join('\n\n') + '\n'
}

export default function Page() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map(([name, answer]) => ({
      '@type': 'Question',
      name,
      acceptedAnswer: { '@type': 'Answer', text: answer.replace(/`/g, '') },
    })),
  }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <ReleaseCliGuide
        name="proxy"
        transformMarkdown={proxyMarkdown}
        intro={
          <p className="mb-6 leading-7">
            If the remote agent only needs search results or a page as Markdown, use the{' '}
            <Link href="/cli/search">web search CLI for AI agents</Link> rather than a full browser session.
          </p>
        }
      />
    </>
  )
}
