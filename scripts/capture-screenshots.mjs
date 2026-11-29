// Regenerates the README screenshots in docs/screenshots/.
//
// It drives a headless Edge/Chrome over the DevTools protocol (no extra npm packages) through the
// demo journey King Abdullah Park → Malaz Zoo and saves one image per screen at phone size.
//
//   npm run dev                              # in one terminal
//   node scripts/capture-screenshots.mjs     # in another
//
// Needs internet (the map screens load OpenStreetMap tiles) and Node 22+ (global WebSocket).
// Override the browser with BROWSER_PATH and the app URL with QUIETMAP_URL.
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'docs', 'screenshots')
const BASE = process.env.QUIETMAP_URL ?? 'http://localhost:5173/'

const BROWSER_CANDIDATES = [
  process.env.BROWSER_PATH,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/microsoft-edge',
].filter(Boolean)
const BROWSER = BROWSER_CANDIDATES.find((p) => existsSync(p))
if (!BROWSER) {
  console.error('No Edge/Chrome found. Set BROWSER_PATH to a Chromium-based browser.')
  process.exit(1)
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
mkdirSync(OUT, { recursive: true })

const profile = mkdtempSync(join(tmpdir(), 'quietmap-shots-'))
const browser = spawn(
  BROWSER,
  [
    '--headless=new',
    '--remote-debugging-port=0', // let the OS pick a free port (fixed ones can be reserved on Windows)
    `--user-data-dir=${profile}`,
    '--no-first-run',
    '--disable-gpu',
    '--hide-scrollbars',
    '--disable-renderer-backgrounding',
    '--disable-background-timer-throttling',
    '--disable-backgrounding-occluded-windows',
    'about:blank',
  ],
  { stdio: 'ignore' },
)

let ws
let nextId = 1
const pending = new Map()

async function connect() {
  let port = 0
  for (let i = 0; i < 60; i++) {
    try {
      if (!port) port = Number(readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split(/\r?\n/)[0])
      const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()
      const page = targets.find((t) => t.type === 'page')
      if (page) return page.webSocketDebuggerUrl
    } catch {
      /* browser still starting */
    }
    await sleep(500)
  }
  throw new Error('The browser did not expose a debugging target')
}

const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const id = nextId++
    pending.set(id, { resolve, reject })
    ws.send(JSON.stringify({ id, method, params }))
  })

async function evaluate(expression) {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails))
  return r.result.value
}

/** Clicks the first enabled control whose text contains `text`, optionally limited to a CSS scope. */
async function clickText(text, scope = 'button,[role=radio]') {
  const ok = await evaluate(`(() => {
    const el = [...document.querySelectorAll(${JSON.stringify(scope)})]
      .find((e) => !e.disabled && e.textContent.trim().includes(${JSON.stringify(text)}))
    if (!el) return false
    el.click()
    return true
  })()`)
  if (!ok) throw new Error(`No enabled button containing "${text}" (did the UI change?)`)
}

// The route cards on the map screens are radios too, so mood options need their own scope.
const pickMood = (title) => clickText(title, '[aria-label="Change mood"] [role=radio]')

const choose = (id, value) =>
  evaluate(`(() => {
    const select = document.getElementById(${JSON.stringify(id)})
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(select, ${JSON.stringify(value)})
    select.dispatchEvent(new Event('change', { bubbles: true }))
    return select.value
  })()`)

/** Waits, then saves the current screen. Map screens are JPEG (far smaller), flat screens PNG. */
async function shot(name, { wait = 900, jpeg = false } = {}) {
  await sleep(wait)
  const { data } = await send('Page.captureScreenshot', jpeg ? { format: 'jpeg', quality: 88 } : { format: 'png' })
  const file = `${name}.${jpeg ? 'jpg' : 'png'}`
  writeFileSync(join(OUT, file), Buffer.from(data, 'base64'))
  console.log(`saved docs/screenshots/${file}`)
}

try {
  ws = new WebSocket(await connect())
  await new Promise((resolve) => (ws.onopen = resolve))
  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data)
    // Surface errors thrown inside the page so a blank or broken screenshot explains itself.
    if (msg.method === 'Runtime.exceptionThrown') {
      const d = msg.params.exceptionDetails
      console.error('[page error]', d.exception?.description ?? d.text)
    }
    if (msg.method === 'Page.frameNavigated' && !msg.params.frame.parentId) {
      console.error('[page navigated]', msg.params.frame.url)
    }
    const waiter = msg.id && pending.get(msg.id)
    if (!waiter) return
    pending.delete(msg.id)
    msg.error ? waiter.reject(new Error(msg.error.message)) : waiter.resolve(msg.result)
  }

  await send('Page.enable')
  await send('Runtime.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true })
  await send('Emulation.setFocusEmulationEnabled', { enabled: true }) // keeps requestAnimationFrame (the simulated walk) running
  await send('Page.bringToFront')
  await send('Page.navigate', { url: BASE })
  await sleep(2500)

  await shot('01-welcome')
  await clickText('Get started')
  await shot('02-intro')
  await clickText('Continue')
  await sleep(600)
  await clickText('Peaceful')
  await shot('03-mood', { wait: 600 })
  await clickText('Continue')
  await sleep(1500)
  await choose('qm-origin', 'kap')
  await choose('qm-destination', 'zoo')
  await shot('04-explore', { wait: 3500, jpeg: true })
  await clickText('Find routes')
  await shot('05-routes-peaceful', { wait: 3500, jpeg: true })

  // Switch mood in place: the recommendation moves to a different route.
  await clickText('Mood:')
  await sleep(400)
  await pickMood('Efficient')
  await shot('06-routes-efficient', { wait: 2500, jpeg: true })
  await clickText('Mood:')
  await sleep(400)
  await pickMood('Peaceful')
  await sleep(1200)

  await clickText('Start journey')
  await shot('07-navigation', { wait: 14000, jpeg: true })
  await clickText('Skip to arrival')
  await shot('08-arrival', { wait: 3500 })
} finally {
  try {
    ws?.close()
  } catch {
    /* already closed */
  }
  browser.kill()
  await sleep(800)
  try {
    rmSync(profile, { recursive: true, force: true })
  } catch {
    /* the browser may still hold a lock; the OS temp cleaner will get it */
  }
}
