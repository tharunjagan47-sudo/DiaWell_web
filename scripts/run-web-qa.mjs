import fs from 'node:fs'
import path from 'node:path'
import { spawn, spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import http from 'node:http'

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

function waitForUrl(url, timeoutMs = 20000) {
  const start = Date.now()
  return new Promise((resolve, reject) => {
    const ping = () => {
      http
        .get(url, (res) => {
          res.resume()
          resolve()
        })
        .on('error', () => {
          if (Date.now() - start > timeoutMs) reject(new Error(`Timeout waiting for ${url}`))
          else setTimeout(ping, 400)
        })
    }
    ping()
  })
}

const args = process.argv.slice(2)
const suites = args.includes('--e2e')
  ? ['web']
  : args.includes('--a11y')
    ? ['accessibility']
    : ['web', 'accessibility']

const env = { ...process.env, WEB_DIR }
let viteProc = null

if (!process.env.CI && !process.env.WEB_BASE_URL && fs.existsSync(path.join(WEB_DIR, 'node_modules/vite/bin/vite.js'))) {
  const backendTarget = process.env.API_BASE_URL || 'http://127.0.0.1/DiaWell_backend'
  viteProc = spawn(
    process.execPath,
    [path.join(WEB_DIR, 'node_modules/vite/bin/vite.js'), '--port', '5179', '--host', '127.0.0.1', '--strictPort', '--bypass-lock'],
    {
      cwd: WEB_DIR,
      env: { ...env, DEV_BACKEND_TARGET: backendTarget, VITE_BACKEND_TARGET: backendTarget },
      stdio: 'ignore',
    },
  )
  await waitForUrl('http://127.0.0.1:5179', 30000)
  env.WEB_BASE_URL = 'http://127.0.0.1:5179'
}

let exitCode = 0
try {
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
  console.log(`\n[DiaWell_web QA] Excel report saved to: ${path.join(WEB_DIR, 'reports', 'excel', 'WEB_TEST_REPORT.xlsx')}`)
} finally {
  if (viteProc && viteProc.pid) {
    if (process.platform === 'win32') {
      spawnSync('taskkill', ['/PID', String(viteProc.pid), '/T', '/F'], { stdio: 'ignore' })
    } else {
      viteProc.kill('SIGTERM')
    }
  }
}
process.exit(exitCode)
