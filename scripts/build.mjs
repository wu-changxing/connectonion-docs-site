// next build, then stamp <html lang> on the translated homes.
// `npm run build -- --webpack` forwards the extra args to next build.
import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const nextBin = require.resolve('next/dist/bin/next')
const build = spawnSync(process.execPath, [nextBin, 'build', ...process.argv.slice(2)], { stdio: 'inherit' })
if (build.status !== 0) process.exit(build.status ?? 1)

const stamp = spawnSync(process.execPath, [new URL('./stamp-html-lang.mjs', import.meta.url).pathname], { stdio: 'inherit' })
process.exit(stamp.status ?? 1)
