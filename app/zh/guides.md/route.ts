import { guideIndex } from '../../../lib/guide-files'

export const dynamic = 'force-static'

export function GET() {
  return guideIndex('zh')
}
