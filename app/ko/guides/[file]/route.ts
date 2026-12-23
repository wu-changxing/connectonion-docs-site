import { guideFiles, serveGuide } from '../../../../lib/guide-files'

export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
  return guideFiles('ko')
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  return serveGuide('ko', (await params).file)
}
