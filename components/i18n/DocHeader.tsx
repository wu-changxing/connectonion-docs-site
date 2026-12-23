'use client'

import { HiOutlineDocumentText } from 'react-icons/hi2'
import { PageHeader } from '../PageHeader'

/** PageHeader takes an icon function, which a server page cannot pass. */
export function DocHeader(props: { breadcrumbs: { label: string; href?: string }[]; title: string; description: string; markdownContent: string; markdownFilename: string }) {
  return <PageHeader icon={HiOutlineDocumentText} {...props} />
}
