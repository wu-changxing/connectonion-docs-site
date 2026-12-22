'use client'

import { HiOutlineQuestionMarkCircle } from 'react-icons/hi2'
import { PageHeader } from '../PageHeader'

/** PageHeader takes an icon function, which a server page cannot pass. */
export function GuideHeader({
  title,
  description,
  markdown,
  docsLabel = 'Docs',
  guidesLabel = 'Guides',
  homeHref = '/',
  guidesHref = '/guides',
}: {
  title: string
  description: string
  markdown: string
  docsLabel?: string
  guidesLabel?: string
  homeHref?: string
  guidesHref?: string
}) {
  return (
    <PageHeader
      breadcrumbs={[{ label: docsLabel, href: homeHref }, { label: guidesLabel, href: guidesHref }, { label: title }]}
      icon={HiOutlineQuestionMarkCircle}
      iconColor="icon-ui"
      title={title}
      description={description}
      markdownContent={markdown}
    />
  )
}
