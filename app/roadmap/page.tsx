'use client'

import Link from 'next/link'
import { HiOutlineRocketLaunch } from 'react-icons/hi2'
import { ContentNavigation } from '../../components/ContentNavigation'
import { PageHeader } from '../../components/PageHeader'
import { PREVIEW_VERSION, STABLE_VERSION } from '../../lib/version'

const link = 'font-semibold underline underline-offset-4 hover:text-green-900'

/** Keep the date true: change it only after checking every line against the releases. */
const UPDATED = '30 December 2026'

export default function RoadmapPage() {
  return (
    <div className="px-4 md:px-8 py-16 md:py-24">
      <div className="max-w-4xl mx-auto">
        <PageHeader
          breadcrumbs={[{ label: 'Docs', href: '/' }, { label: 'Roadmap' }]}
          icon={HiOutlineRocketLaunch}
          iconColor="icon-ui"
          title="Roadmap"
          description={`What you can use today, what is in preview, and what comes next. Checked on ${UPDATED}.`}
          markdownPath="/roadmap.md"
          markdownFilename="roadmap.md"
        />

        <section className="mb-14">
          <h2 className="heading-2">Stable: {STABLE_VERSION}</h2>
          <p className="mb-4 text-gray-700">
            <code>pip install connectonion</code> installs this version.
          </p>
          <ul className="list-disc space-y-3 pl-6 text-gray-700">
            <li><Link href="/cli" className={link}>One <code>co</code> command</Link> for mail, calendars, chat apps, files and notes.</li>
            <li><Link href="/cli/rem" className={link}>co rem</Link>, a notebook about your people and projects, built from the mail, chats and coding sessions you approve.</li>
            <li><Link href="/deploy" className={link}>co deploy --to</Link>, which puts an agent on a server you own. ConnectOnion Cloud, our hosted deploy, was retired on 21 December 2026.</li>
          </ul>
          <p className="mt-4 text-gray-700">
            <Link href={`/releases/${STABLE_VERSION}`} className={link}>Read the {STABLE_VERSION} notes</Link>
          </p>
        </section>

        <section className="mb-14">
          <h2 className="heading-2">In preview: 1.9.9</h2>
          <p className="mb-4 text-gray-700">
            You can install a preview now, but a normal install never picks one.
          </p>
          <ul className="list-disc space-y-3 pl-6 text-gray-700">
            <li><strong>New commands:</strong> Google Sheets, Jira, OneDrive, Google Search Console and GitHub, plus writing to Notion.</li>
            <li><strong>Experimental connections:</strong> Airtable, Figma, HubSpot, Trello and more.</li>
            <li><strong>A paid default browser:</strong> <code>co browser</code> opens the WTF Browser and charges your balance, except on Windows. <code>co browser config system</code> keeps your own Chrome, free.</li>
            <li><strong>Fixes</strong> for mail, calendars, Google Drive, handoff and co rem.</li>
          </ul>
          <p className="mt-4 text-gray-700">
            Stable 1.9.9 follows once this work is finished. We do not set a date.{' '}
            <Link href="/releases" className={link}>{PREVIEW_VERSION ? 'Install a preview' : 'See the release channels'}</Link>
          </p>
        </section>

        <section className="mb-14">
          <h2 className="heading-2">Next: 1.9.10</h2>
          <p className="text-gray-700">
            More new connections. They wait for 1.9.10 so that 1.9.9 can finish what it has.
          </p>
        </section>

        <section className="mb-14">
          <h2 className="heading-2">Later: 2.0</h2>
          <p className="text-gray-700">
            co rem starts routine work by itself, at a set time or when something happens. It asks you only for an approval,
            a decision, or work you do together.{' '}
            <a href="https://github.com/openonion/connectonion/milestone/9" className={link}>Follow 2.0 on GitHub</a>
          </p>
        </section>

        <section className="mb-14 rounded-lg border border-gray-200 bg-gray-50 p-6">
          <h2 className="mb-3 text-xl font-semibold text-gray-900">Missing something?</h2>
          <p className="text-gray-700">
            Plans change with what people ask for.{' '}
            <a href="https://github.com/openonion/connectonion/issues" className={link}>Open an issue</a> or write to{' '}
            <a href="mailto:aaron@openonion.ai" className={link}>aaron@openonion.ai</a>.
          </p>
        </section>

        <ContentNavigation />
      </div>
    </div>
  )
}
