import Link from 'next/link'
import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  "title": "App CLIs for AI agents: Figma, Stripe, HubSpot, GitLab and more | ConnectOnion",
  "description": "38 experimental app connections for Claude Code, Codex and the terminal, with setup, commands and limits for each.",
  "alternates": {
    "canonical": "/cli/experimental-integrations"
  }
}

/** The step-by-step guides in lib/guides-connections.ts, one per app people search for. */
const GUIDES = [
  ['Figma', '/guides/claude-code-figma'],
  ['HubSpot', '/guides/claude-code-hubspot'],
  ['GitLab', '/guides/claude-code-gitlab'],
  ['Shopify', '/guides/claude-code-shopify'],
  ['Salesforce', '/guides/claude-code-salesforce'],
  ['Stripe', '/guides/claude-code-stripe'],
  ['Confluence', '/guides/claude-code-confluence'],
  ['Trello', '/guides/claude-code-trello'],
  ['Todoist', '/guides/claude-code-todoist'],
  ['ClickUp', '/guides/claude-code-clickup'],
  ['Airtable', '/guides/claude-code-airtable'],
  ['Zendesk', '/guides/claude-code-zendesk'],
  ['Cloudflare', '/guides/claude-code-cloudflare'],
  ['LinkedIn', '/guides/claude-code-linkedin'],
]

export default function Page() {
  return (
    <ReleaseCliGuide
      name="experimental-integrations"
      preview
      intro={
        <div className="blog-prose mb-10">
          <p>
            Step-by-step guides:{' '}
            {GUIDES.map(([app, href], i) => (
              <span key={href}>
                {i > 0 && ', '}
                <Link href={href}>{app}</Link>
              </span>
            ))}
            . Setup and commands for every other app are below.
          </p>
          <p>
            Google Tasks, Google Meet transcripts and Excel cannot work yet, because the ConnectOnion sign-in does not
            ask for the permission they need. Google Docs, Slides and Forms wait for Google settings on our side.
          </p>
        </div>
      }
    />
  )
}
