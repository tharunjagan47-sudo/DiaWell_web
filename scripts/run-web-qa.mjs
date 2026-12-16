import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const WEB_DIR = path.resolve(__dirname, '..')

const qaCandidates = [
  process.env.DIAWELL_QA_DIR,
  path.join(WEB_DIR, 'external', 'diawell123', 'testing'),
  path.resolve('C:\\Users\\SCAD LAB\\AndroidStudioProjects\\diawell123\\testing'),
]
const QA_DIR = qaCandidates.find((p) => p && fs.existsSync(path.join(p, 'package.json')))
if (!QA_DIR) {
  console.error('Could not locate DiaWell centralized testing directory. Set DIAWELL_QA_DIR.')
  process.exit(1)
}

const args = process.argv.slice(2)
const suites = args.includes('--e2e')
  ? ['web']
  : args.includes('--a11y')
    ? ['accessibility']
    : ['web', 'accessibility']

const env = { ...process.env, WEB_DIR }
let exitCode = 0

for (const s of suites) {
  const glob = s === 'web' ? 'tests/web/**/*.test.js' : 'tests/accessibility/**/*.test.js'
  const r = spawnSync(
    process.platform === 'win32' ? 'npx.cmd' : 'npx',
    [
      'mocha',
      `"${glob}"`,
      '--reporter',
      'mochawesome',
      '--reporter-options',
      `reportDir=reports/json/suites,reportFilename=${s},json=true,html=false,overwrite=true,quiet=true`,
    ],
    { cwd: QA_DIR, env, stdio: 'inherit', shell: true },
  )
  if ((r.status ?? 1) !== 0) exitCode = 1
}

spawnSync('node', ['scripts/generate-repo-reports.js'], { cwd: QA_DIR, env, stdio: 'inherit' })
console.log(`\n[DiaWell_web QA] Report available at: ${path.join(WEB_DIR, 'reports', 'excel', 'WEB_TEST_REPORT.xlsx')}`)
process.exit(exitCode)
