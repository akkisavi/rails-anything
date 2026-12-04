'use strict'
// Whole app: record the original over HTTP (or as a CLI), put a Rails front door in front of it
// that proxies every route not ported yet, wire routes one at a time, replay, and lift.
const fs = require('node:fs')
const path = require('node:path')
const net = require('node:net')
const { spawn } = require('node:child_process')
const {
  PKG, IS_WIN, layout, loadState, saveState, readJSON, writeJSON, writeFile, writeIfMissing, parseArgs, parseJSON, plain,
  canon, runSync, which, slug, camel, green, red, yellow, bold, dim, relTo,
} = require('./util')
const { startEffects, dbDump, sleep } = require('./effects')
const cliApp = require('./cli_app')

// Canned answers for outgoing HTTP calls: rails/port/app-cases/effect-replies.json
// [{"method", "path", "status", "body"}], or --effect-replies <file>.
function replies(L, s) {
  const f = s.effect_replies ? path.resolve(L.root, s.effect_replies) : path.join(L.appCases, 'effect-replies.json')
  return readJSON(f, [])
}

// ------------------------------------------------------------------ processes and ports
function freePort() {
  return new Promise((resolve, reject) => {
    const s = net.createServer()
    s.unref()
    s.on('error', reject)
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address()
      s.close(() => resolve(port))
    })
  })
}

function waitForPort(port, ms, child) {
  const until = Date.now() + ms
  return new Promise((resolve, reject) => {
    const tick = () => {
      if (child && child.exitCode !== null) return reject(new Error(`the server exited with ${child.exitCode} before listening on ${port}:\n${child._log.slice(-1500)}`))
      const sock = net.connect(port, '127.0.0.1')
      sock.once('connect', () => {
        sock.destroy()
        resolve()
      })
      sock.once('error', () => {
        sock.destroy()
        if (Date.now() > until) reject(new Error(`nothing listening on port ${port} after ${ms / 1000}s:\n${child ? child._log.slice(-1500) : ''}`))
        else setTimeout(tick, 300)
      })
    }
    tick()
  })
}

function startServer(command, { cwd, port, env = {} }) {
  const cmd = command.map((x) => x.replace(/\{port\}/g, String(port)))
  const child = spawn(cmd[0], cmd.slice(1), {
    cwd,
    env: { ...process.env, PORT: String(port), ...env },
    shell: IS_WIN,
    stdio: ['ignore', 'pipe', 'pipe'],
    detached: !IS_WIN,
  })
  child._log = ''
  child.stdout.on('data', (d) => (child._log = (child._log + d).slice(-20000)))
  child.stderr.on('data', (d) => (child._log = (child._log + d).slice(-20000)))
  return child
}

function stopServer(child) {
  if (!child || child.exitCode !== null) return
  try {
    if (IS_WIN) runSync('taskkill', ['/pid', String(child.pid), '/T', '/F'])
    else process.kill(-child.pid, 'SIGTERM')
  } catch {
    child.kill()
  }
}

// ------------------------------------------------------------------ responses
const BLOCK = /<\/?(p|div|section|article|header|footer|nav|main|aside|h[1-6]|li|ul|ol|tr|td|th|table|form|label|button|br|hr|title|option|dt|dd|blockquote|pre|figcaption)\b[^>]*>/gi
function htmlText(html) {
  const s = html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|noscript|template|svg)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<input\b[^>]*\bvalue=["']([^"']*)["'][^>]*>/gi, '\n$1\n')
    .replace(BLOCK, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
  return s
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
}

async function send(base, r) {
  const headers = { ...(r.headers || {}) }
  let body = r.body
  if (body !== undefined && body !== null && typeof body !== 'string') {
    body = JSON.stringify(body)
    headers['content-type'] = headers['content-type'] || 'application/json'
  }
  const started = Date.now()
  const res = await fetch(base + r.path, { method: r.method || 'GET', headers, body, redirect: 'manual' })
  const text = await res.text()
  const type = (res.headers.get('content-type') || '').split(';')[0].trim()
  const out = { status: res.status, type, ms: Date.now() - started }
  const loc = res.headers.get('location')
  if (loc) out.location = loc.replace(/^https?:\/\/[^/]+/, '')
  if (/json/.test(type)) {
    try {
      out.json = parseJSON(text)
    } catch {
      out.text = [text]
    }
  } else if (/html/.test(type)) out.text = htmlText(text)
  else out.text = text ? text.split('\n').map((l) => l.trimEnd()) : []
  return out
}

// One request plus what it caused: outgoing HTTP calls and emails (fx sinks) and, after a write,
// the database dump.
async function exchange(base, req, ctx = {}) {
  const { fx, dbDumpCmd, cwd } = ctx
  if (fx) fx.take()
  const out = await send(base, req)
  if (fx && fx.active) {
    await sleep(300) // async mailers and webhooks
    const effects = fx.take().sort((x, y) => (canon([x.kind, x.method || '', x.path || '', x.to || '']) < canon([y.kind, y.method || '', y.path || '', y.to || '']) ? -1 : 1))
    if (effects.length) out.effects = effects
  }
  if (dbDumpCmd && req.method !== 'GET') out.db = dbDump(dbDumpCmd, cwd)
  return out
}

function compareEffects(rec, got) {
  const a = rec.effects || []
  const b = got.effects || []
  if (a.length !== b.length) return `${a.length} side effects expected (${a.map((e) => e.kind + ' ' + (e.path || e.subject || '')).join(', ') || 'none'}), got ${b.length}`
  for (let i = 0; i < a.length; i++) {
    if (!matches(a[i], b[i])) return `side effect ${i + 1} (${a[i].kind} ${a[i].method || ''} ${a[i].path || a[i].subject || ''}) differs: ${canon(b[i]).slice(0, 140)}`
  }
  if (rec.db && !matches(rec.db, got.db || [])) {
    const missing = rec.db.find((l) => !(got.db || []).some((g) => matches(l, g)))
    return `database differs after the request${missing ? `, first missing row: ${String(missing).slice(0, 100)}` : ''}`
  }
  return null
}

// Where two runs of the original disagree, the value becomes a [..] wildcard.
function mergeNoise(a, b) {
  if (canon(a) === canon(b)) return a
  if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) return a.map((x, i) => mergeNoise(x, b[i]))
  if (a && b && typeof a === 'object' && typeof b === 'object' && !('$n' in a) && !Array.isArray(a)) {
    const o = {}
    for (const k of Object.keys(a)) o[k] = k in b ? mergeNoise(a[k], b[k]) : a[k]
    return o
  }
  if (typeof a === 'string' && typeof b === 'string') {
    const tok = (s) => s.split(/(\s+)/)
    const ta = tok(a)
    const tb = tok(b)
    if (ta.length === tb.length) return ta.map((t, i) => (t === tb[i] ? t : '[..]')).join('')
  }
  return '[..]'
}

function matches(expected, actual) {
  if (expected === '[..]') return true
  if (typeof expected === 'string' && expected.includes('[..]') && typeof actual === 'string') {
    const re = new RegExp('^' + expected.split('[..]').map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.*?') + '$', 's')
    return re.test(actual)
  }
  if (Array.isArray(expected)) return Array.isArray(actual) && expected.length === actual.length && expected.every((x, i) => matches(x, actual[i]))
  if (expected && typeof expected === 'object' && !('$n' in expected)) {
    if (!actual || typeof actual !== 'object' || Array.isArray(actual)) return false
    const ka = Object.keys(expected).sort()
    const kb = Object.keys(actual).sort()
    return canon(ka) === canon(kb) && ka.every((k) => matches(expected[k], actual[k]))
  }
  return canon(expected) === canon(actual)
}

function compareResponse(rec, got, mode) {
  if (rec.status !== got.status) return `status ${rec.status} vs ${got.status}`
  const fxDiff = compareEffects(rec, got)
  if (fxDiff) return fxDiff
  if ((rec.location || '') !== (got.location || '') && !matches(rec.location || '', got.location || '')) return `redirect ${rec.location} vs ${got.location}`
  if (mode === 'status') return null
  if (rec.json !== undefined) {
    if (got.json === undefined) return `JSON expected, got ${got.type || 'no content type'}`
    return matches(rec.json, got.json) ? null : `JSON body differs: ${canon(rec.json).slice(0, 120)} vs ${canon(got.json).slice(0, 120)}`
  }
  if (rec.text && /html/.test(rec.type) && mode !== 'exact') {
    // Rebuilt views may add markup and chrome; every line of the original's text must still be there.
    const have = (got.text || []).join('\n')
    const missing = rec.text.filter((line) => !(line.includes('[..]') ? matches(line, (got.text || []).find((g) => matches(line, g)) || '') : have.includes(line)))
    return missing.length ? `${missing.length} text lines missing, first: ${JSON.stringify(missing[0]).slice(0, 100)}` : null
  }
  if (rec.text && !matches(rec.text, got.text || [])) return `body differs`
  return null
}

// ------------------------------------------------------------------ settings and cases
function settings(L) {
  return readJSON(L.settings, { mode: 'text', original: null, original_cwd: null, port: null, db_reset: null, inputs: [] })
}

// HTTP or CLI cases, whichever this app was recorded as.
function loadCases(L) {
  return settings(L).kind === 'cli' ? cliApp.cliCases(L) : caseFiles(L).map((f) => readJSON(f))
}

function caseFiles(L) {
  const dir = path.join(L.appCases, 'http')
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => path.join(dir, f))
}

function discoveredRequests(L) {
  const plan = readJSON(L.planJson, { routes: [] })
  const reqs = [{ name: 'root', method: 'GET', path: '/' }]
  for (const r of plan.routes || []) {
    if ((r.method === 'GET' || r.method === 'ANY') && !r.path.includes(':') && !r.path.includes('*') && r.path !== '/') reqs.push({ name: slug(r.path), method: 'GET', path: r.path })
  }
  return reqs
}

// ------------------------------------------------------------------ app record
async function cmdAppRecord(argv) {
  const a = parseArgs(argv, ['http', 'noDiscover', 'cli', 'ignoreStderr'])
  const L = layout(a._[0])
  if (a.cli) {
    if (!a.rest.length) throw new Error('usage: rails-anything app record <repo> --cli --inputs cli.jsonl -- <command that runs the original>')
    return cliApp.recordCli(L, a, settings(L), mergeNoise)
  }
  if (!a.rest.length && !a.url) throw new Error('usage: rails-anything app record <repo> --http [--inputs requests.jsonl] -- <command that starts the original, reading PORT or {port}>')
  const s = settings(L)
  const inputs = a.inputs ? fs.readFileSync(path.resolve(a.inputs), 'utf8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l)) : []
  const requests = [...(a.noDiscover ? [] : discoveredRequests(L)), ...inputs]
  const seen = new Set()
  const uniq = requests.filter((r) => {
    const k = `${r.method || 'GET'} ${r.path} ${canon(r.body ?? null)}`
    return seen.has(k) ? false : (seen.add(k), true)
  })
  let child = null
  let base = a.url
  if (a.effectEnv !== undefined) s.effect_env = a.effectEnv || null
  if (a.dbDump !== undefined) s.db_dump = a.dbDump || null
  if (a.effectReplies) s.effect_replies = a.effectReplies
  const fx = await startEffects(s.effect_env, { replies: replies(L, s) })
  const ctx = { fx, dbDumpCmd: s.db_dump, cwd: L.root }
  if (!base) {
    const port = a.port ? Number(a.port) : await freePort()
    if (a.dbReset) runSync(a.dbReset, [], { cwd: L.root, shell: true })
    console.error(dim(`starting the original on port ${port}: ${a.rest.join(' ')}`))
    child = startServer(a.rest, { cwd: L.root, port, env: fx.env })
    await waitForPort(port, Number(a.timeout || 60) * 1000, child)
    base = `http://127.0.0.1:${port}`
    s.original = a.rest
    s.original_cwd = '.'
    s.port = a.port ? Number(a.port) : null
  }
  if (a.dbReset) s.db_reset = a.dbReset
  if (a.mode) s.mode = a.mode
  const dir = path.join(L.appCases, 'http')
  fs.rmSync(dir, { recursive: true, force: true })
  let n = 0
  const noisy = []
  try {
    for (const r of uniq) {
      const req = { method: (r.method || 'GET').toUpperCase(), path: r.path, headers: r.headers || {}, body: r.body }
      let first
      try {
        first = await exchange(base, req, ctx)
      } catch (e) {
        console.log(yellow(`  ${req.method} ${req.path}: ${e.message}`))
        continue
      }
      let response = first
      if (req.method === 'GET') {
        const second = await exchange(base, req, ctx)
        const strip = (x) => ({ ...x, ms: 0 })
        response = mergeNoise(strip(first), strip(second))
        response.type = first.type
        if (canon(strip(first)) !== canon(strip(second))) noisy.push(req.path)
      }
      delete response.ms
      n++
      const name = `${String(n).padStart(3, '0')}-${slug(r.name || `${req.method} ${req.path}`).slice(0, 50)}`
      writeFile(path.join(dir, `${name}.json`), JSON.stringify({ name, request: req, response: plainKeep(response) }, null, 2) + '\n')
      const fxNote = [first.effects ? `${first.effects.length} side effects` : '', first.db ? 'db dumped' : ''].filter(Boolean).join(', ')
      console.log(`  ${req.method} ${req.path} -> ${first.status} ${first.type}${fxNote ? dim(`  (${fxNote})`) : ''}`)
    }
  } finally {
    stopServer(child)
    fx.stop()
  }
  writeJSON(L.settings, s)
  console.log(`${n} HTTP cases -> ${relTo(L.root, dir)}`)
  if (noisy.length) console.log(yellow(`${noisy.length} pages changed between two runs (timestamps, ids, order): [..] wildcards were added. Ask the user whether order is part of the contract: ${noisy.slice(0, 5).join(', ')}`))
  console.log(`next: rails-anything app replay ${a._[0] || '.'} --original   (the original must pass 100%)`)
  return 0
}

// keep {$n} numbers exact on disk by writing them as plain numbers with their lexeme
function plainKeep(v) {
  return JSON.parse(canon(v))
}

// ------------------------------------------------------------------ app replay
function wiredRoutes(L) {
  const f = path.join(L.rails, 'config', 'rails_anything.yml')
  if (!fs.existsSync(f)) return []
  const out = []
  for (const line of fs.readFileSync(f, 'utf8').split('\n')) {
    const m = line.match(/^\s*-\s*route:\s*["']?([A-Z*]+)\s+([^"'\s]+)["']?\s*(?:#.*)?$/)
    if (m) out.push({ method: m[1], path: m[2] })
    const u = line.match(/^\s*unit:\s*["']?([^"'\s]+)/)
    if (u && out.length) out[out.length - 1].unit = u[1]
  }
  return out
}

function routeMatches(route, method, p) {
  if (route.path === '*') return true
  if (route.method !== '*' && route.method !== 'ANY' && route.method !== method) return false
  const re = new RegExp('^' + route.path.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\\\*$/, '.*').replace(/:\w+/g, '[^/]+') + '/?$')
  return re.test(p.split('?')[0])
}

function fallbackRate(L, cases) {
  if (cases[0] && cases[0].kind === 'cli') return cliApp.fallbackCli(L, cases)
  if (isLifted(L)) return { fallback: 0, total: cases.length, names: [] }
  const wired = wiredRoutes(L)
  const fallback = cases.filter((c) => !wired.some((r) => routeMatches(r, c.request.method, c.request.path)))
  return { fallback: fallback.length, total: cases.length, names: fallback.map((c) => c.name) }
}

async function replayAgainst(L, base, cases, mode, only, ctx = {}) {
  const results = []
  for (const c of cases) {
    if (only && !c.name.includes(only)) continue
    let got
    try {
      got = await exchange(base, c.request, ctx)
    } catch (e) {
      results.push({ name: c.name, ok: false, why: e.message })
      continue
    }
    const why = compareResponse(c.response, got, mode)
    results.push({ name: c.name, ok: !why, why, request: `${c.request.method} ${c.request.path}` })
  }
  return results
}

async function cmdAppReplay(argv) {
  const a = parseArgs(argv, ['original', 'json', 'redact', 'noOriginal'])
  const L = layout(a._[0])
  const s = settings(L)
  const cases = loadCases(L)
  if (!cases.length) throw new Error(`no app cases: rails-anything app record ${L.root} --http -- <command>`)
  const mode = a.mode || s.mode || 'text'
  const isCli = s.kind === 'cli'
  const procs = []
  const fx = await startEffects(s.effect_env, { replies: replies(L, s) })
  const ctx = { fx, dbDumpCmd: s.db_dump, cwd: L.root }
  let base = a.url
  try {
    if (isCli) {
      // CLI cases run one invocation at a time; no servers
    } else if (!base && a.original) {
      if (!s.original) throw new Error('the original command is unknown: record again')
      const port = await freePort()
      if (s.db_reset) runSync(s.db_reset, [], { cwd: L.root, shell: true })
      const p = startServer(s.original, { cwd: path.join(L.root, s.original_cwd || '.'), port, env: fx.env })
      procs.push(p)
      await waitForPort(port, 60000, p)
      base = `http://127.0.0.1:${port}`
    } else if (!base) {
      // the Rails app, with the original behind it for routes not wired yet
      const env = { RAILS_ENV: a.env || 'development' }
      const fr = fallbackRate(L, cases)
      if (fr.fallback && s.original && !a.noOriginal && !isLifted(L)) {
        const op = await freePort()
        if (s.db_reset) runSync(s.db_reset, [], { cwd: L.root, shell: true })
        const p = startServer(s.original, { cwd: path.join(L.root, s.original_cwd || '.'), port: op, env: fx.env })
        procs.push(p)
        await waitForPort(op, 60000, p)
        env.RAILS_ANYTHING_ORIGINAL_URL = `http://127.0.0.1:${op}`
      }
      const port = await freePort()
      const cmd = a.build ? String(a.build).split(' ') : ['bundle', 'exec', 'rails', 'server', '-b', '127.0.0.1', '-p', '{port}']
      if (!fs.existsSync(path.join(L.rails, 'Gemfile')) && !a.build) throw new Error(`no Rails app yet: rails-anything app front-door ${a._[0] || '.'}`)
      const p = startServer(cmd, { cwd: L.rails, port, env: { ...fx.env, ...env } })
      procs.push(p)
      await waitForPort(port, 120000, p)
      base = `http://127.0.0.1:${port}`
    }
    if (!isCli && s.db_reset && !a.original) runSync(s.db_reset, [], { cwd: L.root, shell: true })
    const results = isCli ? cliApp.replayCli(L, a, s, cases, matches) : await replayAgainst(L, base, cases, mode, a.case, ctx)
    const ok = results.filter((r) => r.ok).length
    const fr = fallbackRate(L, cases)
    const report = { target: a.original ? 'original' : a.url || 'rails', matched: ok, total: results.length, fallback: fr.fallback, cases: results.length, mode, failures: results.filter((r) => !r.ok) }
    writeJSON(path.join(L.reports, 'last-replay.json'), report)
    if (!a.original && !a.case) {
      const st = loadState(L)
      st.app = { ...(st.app || {}), last_replay: { matched: ok, total: results.length, fallback: fr.fallback, at: new Date().toISOString() } }
      saveState(L, st)
    }
    if (a.json) {
      process.stdout.write(JSON.stringify(report, null, 2) + '\n')
    } else {
      console.log(`${ok === results.length ? green(`${ok}/${results.length} match`) : red(`${ok}/${results.length} match`)} against ${report.target} (mode: ${mode})`)
      if (!a.original) console.log(`fallback rate: ${fr.fallback}/${fr.total} cases still answered by the original`)
      const groups = {}
      for (const f of report.failures) {
        const key = (f.why || '').replace(/".*$/, '').replace(/\d+ text lines/, 'N text lines')
        ;(groups[key] = groups[key] || []).push(f)
      }
      for (const [k, fs2] of Object.entries(groups).sort((x, y) => y[1].length - x[1].length)) {
        console.log(`  ${fs2.length} x ${bold(k)} e.g. ${fs2[0].request || fs2[0].name}${a.redact ? '' : dim('  ' + (fs2[0].why || ''))}`)
      }
      if (report.failures.length) console.log(`rerun one case: rails-anything app replay ${a._[0] || '.'} --case ${report.failures[0].name}`)
    }
    return ok === results.length ? 0 : 1
  } finally {
    procs.reverse().forEach(stopServer)
    fx.stop()
  }
}

// ------------------------------------------------------------------ front door
const FRONT_DOOR_RB = `# frozen_string_literal: true

require "net/http"
require "yaml"

# rails-anything front door: every request Rails does not own yet is proxied to the original app
# (RAILS_ANYTHING_ORIGINAL_URL). Wired routes live in config/rails_anything.yml. Kill switch per unit:
# RAILS_ANYTHING_UNIT_<NAME>=original sends that unit's routes back to the original.
# \`rails-anything app lift\` deletes this file once nothing falls back.
module RailsAnything
  class FrontDoor
    RAILS_PATHS = %r{\\A/(assets|rails|cable|up|icon|favicon|robots)(/|\\.|\\z)}
    HOP = %w[connection keep-alive proxy-authenticate proxy-authorization te trailer transfer-encoding upgrade host content-length].freeze

    def initialize(app)
      @app = app
      @original = URI(ENV.fetch("RAILS_ANYTHING_ORIGINAL_URL"))
      @config = Rails.root.join("config", "rails_anything.yml")
    end

    def call(env)
      req = Rack::Request.new(env)
      return @app.call(env) if req.path.match?(RAILS_PATHS) || owned?(req)

      proxy(req)
    end

    private

    def routes
      mtime = File.mtime(@config) rescue nil
      return @routes if @routes && mtime == @mtime

      @mtime = mtime
      @routes = (mtime ? Array(YAML.safe_load_file(@config)&.fetch("wired", nil)) : []).filter_map do |w|
        method, path = w["route"].to_s.split(" ", 2)
        next unless path

        pattern = path == "*" ? /./ : Regexp.new("\\\\A" + Regexp.escape(path).gsub(/:\\w+/, "[^/]+").sub(/\\\\\\*\\z/, ".*") + "/?\\\\z")
        { method: method, pattern: pattern, unit: w["unit"].to_s }
      end
    end

    def owned?(req)
      routes.any? do |r|
        (r[:method] == "*" || r[:method] == "ANY" || r[:method] == req.request_method) && r[:pattern].match?(req.path) &&
          ENV["RAILS_ANYTHING_UNIT_#{r[:unit].upcase.gsub(/[^A-Z0-9]/, '_')}"] != "original"
      end
    end

    def proxy(req)
      http = Net::HTTP.new(@original.host, @original.port)
      http.read_timeout = 60
      klass = Net::HTTP.const_get(req.request_method.capitalize)
      out = klass.new(req.fullpath)
      req.each_header do |k, v|
        next unless k.start_with?("HTTP_") || %w[CONTENT_TYPE CONTENT_LENGTH].include?(k)

        name = k.sub(/\\AHTTP_/, "").downcase.tr("_", "-")
        out[name] = v unless HOP.include?(name)
      end
      if req.body
        out.body = req.body.read
        req.body.rewind
      end
      res = http.request(out)
      headers = {}
      res.each_header { |k, v| headers[k] = v unless HOP.include?(k) || k == "set-cookie" }
      cookies = res.get_fields("set-cookie")
      headers["set-cookie"] = cookies if cookies
      headers["x-rails-anything"] = "original"
      [ res.code.to_i, headers, [ res.body.to_s ] ]
    rescue Errno::ECONNREFUSED, Net::OpenTimeout => e
      [ 502, { "content-type" => "text/plain" }, [ "rails-anything front door: original app unreachable (#{e.class})" ] ]
    end
  end
end
`

const INITIALIZER_RB = `# frozen_string_literal: true

# rails-anything: proxy routes not ported yet to the original app (removed by \`rails-anything app lift\`).
if ENV["RAILS_ANYTHING_ORIGINAL_URL"].present?
  require Rails.root.join("lib", "rails_anything", "front_door").to_s
  Rails.application.config.middleware.insert_before 0, RailsAnything::FrontDoor
end
`

const CONFIG_YML = `# Routes Rails answers itself. Everything else goes to the original app while it runs behind the
# front door. Added with: rails-anything app wire <repo> <unit> --route "GET /path/:id"
wired: []
`

function isLifted(L) {
  if (settings(L).kind === 'cli') return !!(cliApp && readJSON(path.join(L.rails, 'config', 'rails_anything.yml'), {}).lifted)
  return !fs.existsSync(path.join(L.rails, 'lib', 'rails_anything', 'front_door.rb')) && fs.existsSync(path.join(L.rails, 'Gemfile'))
}

async function downloadTo(url, file) {
  const res = await fetch(url, { redirect: 'follow' })
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`)
  writeFile(file, Buffer.from(await res.arrayBuffer()))
}

async function cmdAppFrontDoor(argv) {
  const a = parseArgs(argv, ['noDaisyui', 'skipNew'])
  const L = layout(a._[0])
  const name = a.name || `${camel(path.basename(L.root)) || 'App'}Rails`
  if (!fs.existsSync(path.join(L.rails, 'Gemfile'))) {
    if (a.skipNew) throw new Error(`no Rails app in ${L.rails}`)
    if (!which('rails')) throw new Error('the rails gem is not installed: gem install rails, then run again (rails-anything doctor)')
    const args = ['new', 'rails', `--name=${name}`, '--skip-git', '--css=tailwind', '--javascript=importmap', `--database=${a.database || 'sqlite3'}`, '--skip-kamal', '--skip-thruster']
    console.log(dim(`rails ${args.join(' ')}`))
    const r = runSync('rails', args, { cwd: L.root, stdio: 'inherit' })
    if (r.code !== 0) throw new Error('rails new failed (output above)')
  }
  // daisyUI on the Tailwind standalone CLI: the plugin files sit next to application.css
  const tw = path.join(L.rails, 'app', 'assets', 'tailwind')
  const css = path.join(tw, 'application.css')
  if (!a.noDaisyui && fs.existsSync(css) && !fs.readFileSync(css, 'utf8').includes('daisyui')) {
    try {
      const v = a.daisyuiVersion || 'latest'
      const base = v === 'latest' ? 'https://github.com/saadeghi/daisyui/releases/latest/download' : `https://github.com/saadeghi/daisyui/releases/download/v${v}`
      await downloadTo(`${base}/daisyui.mjs`, path.join(tw, 'daisyui.mjs'))
      await downloadTo(`${base}/daisyui-theme.mjs`, path.join(tw, 'daisyui-theme.mjs'))
      const text = fs.readFileSync(css, 'utf8').replace(/(@import\s+["']tailwindcss["'];?)/, `$1\n@plugin "./daisyui.mjs" {\n  themes: light --default, dark --prefersdark;\n}`)
      fs.writeFileSync(css, text.includes('daisyui') ? text : `@import "tailwindcss";\n@plugin "./daisyui.mjs";\n` + text)
      console.log('daisyUI added to app/assets/tailwind/application.css')
    } catch (e) {
      console.log(yellow(`daisyUI not downloaded (${e.message}); add app/assets/tailwind/daisyui.mjs by hand, see the skill's frontend.md`))
    }
  }
  if (settings(L).kind === 'cli') cliApp.frontDoorCli(L, settings(L))
  else {
    writeFile(path.join(L.rails, 'lib', 'rails_anything', 'front_door.rb'), FRONT_DOOR_RB)
    writeFile(path.join(L.rails, 'config', 'initializers', 'rails_anything.rb'), INITIALIZER_RB)
    writeIfMissing(path.join(L.rails, 'config', 'rails_anything.yml'), CONFIG_YML)
  }
  for (const [f, t] of [
    [L.decisions, '# Decisions\n\nOne ADR per decision, numbered in order, never renumbered.\n'],
    [L.glossary, '# Glossary\n\n| Original term | Meaning | Ruby name |\n|---|---|---|\n'],
    [L.map, '# Port map\n\nGoal: the whole app on Rails 8 + Hotwire + Tailwind + daisyUI.\n\n| Unit | State | Notes |\n|---|---|---|\n'],
  ]) writeIfMissing(f, t)
  const st = loadState(L)
  st.app = { ...(st.app || {}), front_door: true }
  saveState(L, st)
  if (settings(L).kind !== 'cli') console.log(`front door ready in ${relTo(process.cwd(), L.rails)}: Rails proxies every route not in config/rails_anything.yml to the original.`)
  console.log(`next: rails-anything app replay ${a._[0] || '.'}   (must match 100% before anything moves)`)
  return 0
}

// ------------------------------------------------------------------ wire
function cmdAppWire(argv) {
  const a = parseArgs(argv, ['remove'])
  const L = layout(a._[0])
  const unit = a._[1]
  const route = a.route
  if (unit && a.command) {
    cliApp.wireCommand(L, unit, String(a.command), a.remove)
    const fr = fallbackRate(L, loadCases(L))
    console.log(`${a.remove ? 'unwired' : 'wired'} command ${a.command} (${slug(unit)}). Fallback rate: ${fr.fallback}/${fr.total}.`)
    console.log(`kill switch: RAILS_ANYTHING_UNIT_${slug(unit).toUpperCase()}=original
next: rails-anything app replay ${a._[0] || '.'}`)
    return 0
  }
  if (!unit || !route) throw new Error('usage: rails-anything app wire <repo> <unit-name> --route "GET /users/:id"   (--remove to unwire)')
  const m = String(route).match(/^(GET|POST|PUT|PATCH|DELETE|ANY|\*)\s+(\/\S*|\*)$/i)
  if (!m) throw new Error('route looks like "GET /users/:id", "ANY /admin/*" or "* *"')
  const f = path.join(L.rails, 'config', 'rails_anything.yml')
  if (!fs.existsSync(f)) throw new Error(`no front door: rails-anything app front-door ${a._[0] || '.'}`)
  const entry = `  - route: "${m[1].toUpperCase()} ${m[2]}"\n    unit: ${slug(unit)}\n`
  let text = fs.readFileSync(f, 'utf8').replace(/^wired:\s*\[\]\s*$/m, 'wired:')
  if (a.remove) {
    text = text.replace(entry, '')
    if (!/^\s*- route:/m.test(text)) text = text.replace(/^wired:\s*$/m, 'wired: []')
  } else if (!text.includes(`route: "${m[1].toUpperCase()} ${m[2]}"`)) {
    text = text.replace(/\n*$/, '\n') + entry
  }
  fs.writeFileSync(f, text)
  const cases = loadCases(L)
  const fr = fallbackRate(L, cases)
  console.log(`${a.remove ? 'unwired' : 'wired'} ${m[1].toUpperCase()} ${m[2]} (${slug(unit)}). Fallback rate: ${fr.fallback}/${fr.total}.`)
  console.log(`kill switch: RAILS_ANYTHING_UNIT_${slug(unit).toUpperCase()}=original\nnext: rails-anything app replay ${a._[0] || '.'}`)
  return 0
}

// ------------------------------------------------------------------ status / map
function cmdAppStatus(argv) {
  const a = parseArgs(argv, ['json', 'write'])
  const L = layout(a._[0])
  const st = loadState(L)
  const cases = loadCases(L)
  const fr = fallbackRate(L, cases)
  const wired = wiredRoutes(L)
  const plan = readJSON(L.planJson, { units: [], routes: [], templates: [] })
  const units = Object.entries(st.units || {})
  const done = units.filter(([, u]) => u.status === 'done').length
  const routesLeft = (plan.routes || []).filter((r) => !wired.some((w) => routeMatches(w, r.method === 'ANY' ? 'GET' : r.method, r.path.replace(/:\w+/g, 'x'))))
  const status = {
    plan: !!plan.units.length || !!plan.routes.length,
    app_cases: cases.length,
    front_door: fs.existsSync(path.join(L.rails, 'lib', 'rails_anything', 'front_door.rb')),
    lifted: isLifted(L),
    fallback: fr,
    wired,
    units: { total: plan.units.length, bridged: units.length, done },
    routes_left: routesLeft.map((r) => r.id),
    last_replay: st.app?.last_replay || null,
  }
  if (a.write || !a.json) {
    const md = [
      '# Measured port state (generated by rails-anything app status --write; MAP.md is the plan)',
      '',
      `- App cases: ${cases.length}; last replay: ${status.last_replay ? `${status.last_replay.matched}/${status.last_replay.total} (${status.last_replay.at})` : 'never'}`,
      `- Fallback rate: ${fr.fallback}/${fr.total}`,
      `- Front door: ${status.front_door ? 'yes' : status.lifted ? 'lifted' : 'no'}`,
      `- Units: ${done} done of ${units.length} bridged (${plan.units.length} in plan)`,
      '',
      '## Wired routes',
      ...wired.map((w) => `- ${w.method} ${w.path} (${w.unit || '?'})`),
      '',
      '## Routes still answered by the original',
      ...routesLeft.map((r) => `- ${r.id}`),
      '',
      '## Units',
      ...units.map(([id, u]) => `- ${id}: ${u.status}${u.last_diff ? ` (${u.last_diff.matched}/${u.last_diff.total})` : ''}`),
      '',
    ].join('\n')
    writeFile(path.join(L.port, 'PORT_MAP.md'), md)
  }
  if (a.json) process.stdout.write(JSON.stringify(status, null, 2) + '\n')
  else {
    console.log(bold('port status'))
    console.log(`  app cases ${cases.length}, fallback ${fr.fallback}/${fr.total}, wired routes ${wired.length}, units done ${done}/${units.length}`)
    if (status.last_replay) console.log(`  last replay ${status.last_replay.matched}/${status.last_replay.total}`)
    console.log(`  ${relTo(process.cwd(), path.join(L.port, 'PORT_MAP.md'))}`)
  }
  return 0
}

// ------------------------------------------------------------------ app gate + lift
async function appGate(L, a) {
  const checks = []
  const add = (name, ok, fix) => checks.push({ name, ok, fix: ok ? undefined : fix })
  const repo = path.relative(process.cwd(), L.root) || '.'
  const cases = loadCases(L)
  add('app recorded', cases.length > 0, `rails-anything app record ${repo} --http -- <command>`)
  const st = loadState(L)
  const pending = Object.entries(st.units || {}).filter(([, u]) => u.status !== 'done')
  add('every bridged unit gated', pending.length === 0, `gate: ${pending.slice(0, 3).map(([id]) => id).join(', ')}`)
  const tests = runSync('bin/rails', ['test'], { cwd: L.rails })
  add('rails test', tests.code === 0, (tests.stdout + tests.stderr).split('\n').filter((l) => /Error|Failure|failures/.test(l)).slice(0, 2).join(' | ') || 'bin/rails test')
  if (fs.existsSync(path.join(L.rails, 'bin', 'rubocop')) && !a.noLint) {
    const r = runSync('bin/rubocop', ['--format', 'simple'], { cwd: L.rails })
    add('rubocop', r.code === 0, 'bin/rubocop -a, then fix what remains')
  }
  if (fs.existsSync(path.join(L.rails, 'bin', 'brakeman'))) {
    const r = runSync('bin/brakeman', ['--no-pager', '-q', '--no-exit-on-warn'], { cwd: L.rails })
    add('brakeman', !/Security Warnings: [1-9]/.test(r.stdout), 'bin/brakeman: fix the security warnings')
  }
  if (cases.length) {
    const code = await cmdAppReplay([L.root, '--json', ...(a.noOriginal ? ['--no-original'] : [])].concat(a.build ? ['--build', a.build] : [])).catch((e) => (add('replay', false, e.message.split('\n')[0]), null))
    if (code !== null) {
      const rep = readJSON(path.join(L.reports, 'last-replay.json'))
      add(`replay ${rep.matched}/${rep.total}`, rep.matched === rep.total, `rails-anything app replay ${repo} --case ${rep.failures[0]?.name || ''}`)
    }
  }
  return { ok: checks.every((c) => c.ok), checks }
}

async function cmdAppGate(argv) {
  const a = parseArgs(argv, ['json', 'app', 'noLint'])
  const L = layout(a._[0])
  const origLog = console.log
  console.log = () => {}
  const write = process.stdout.write.bind(process.stdout)
  process.stdout.write = () => true
  let g
  try {
    g = await appGate(L, a)
  } finally {
    console.log = origLog
    process.stdout.write = write
  }
  if (a.json) process.stdout.write(JSON.stringify(g, null, 2) + '\n')
  else {
    console.log(`${g.ok ? green('PASS') : red('FAIL')} app`)
    for (const c of g.checks) console.log(`  ${c.ok ? green('ok  ') : red('fail')} ${c.name}${c.ok ? '' : dim(`  -> ${c.fix}`)}`)
  }
  return g.ok ? 0 : 1
}

async function cmdAppLift(argv) {
  const a = parseArgs(argv, ['force'])
  const L = layout(a._[0])
  const cases = loadCases(L)
  const fr = fallbackRate(L, cases)
  const blockers = []
  if (!cases.length) blockers.push('no app cases recorded')
  if (fr.fallback) blockers.push(`${fr.fallback} cases still fall back to the original: ${fr.names.slice(0, 8).join(', ')}`)
  const st = loadState(L)
  const pending = Object.entries(st.units || {}).filter(([, u]) => u.status !== 'done')
  if (pending.length) blockers.push(`units not gated: ${pending.map(([id]) => id).slice(0, 8).join(', ')}`)
  if (blockers.length) {
    console.log(red('lift refused:'))
    blockers.forEach((b) => console.log(`  - ${b}`))
    return 1
  }
  // replay with no original behind Rails: everything must be answered by Rails alone
  const code = await cmdAppReplay([L.root, '--no-original'])
  if (code !== 0) {
    console.log(red('lift refused: Rails alone does not match every case (report above)'))
    return 1
  }
  if (settings(L).kind === 'cli') cliApp.liftCli(L)
  else for (const f of [path.join(L.rails, 'lib', 'rails_anything', 'front_door.rb'), path.join(L.rails, 'config', 'initializers', 'rails_anything.rb'), path.join(L.rails, 'config', 'rails_anything.yml')]) fs.rmSync(f, { force: true })
  try {
    fs.rmdirSync(path.join(L.rails, 'lib', 'rails_anything'))
  } catch {}
  writeFile(path.join(L.reports, 'LIFT.md'), `# Lifted ${new Date().toISOString()}\n\nThe front door and kill switches are gone; Rails answers all ${cases.length} recorded cases alone.\nRun \`rails-anything app replay ${relTo(process.cwd(), L.root) || '.'}\` in CI to keep it that way.\n`)
  st.app = { ...(st.app || {}), lifted: new Date().toISOString(), front_door: false }
  saveState(L, st)
  console.log(green(`lifted: the app runs on Rails alone (${cases.length}/${cases.length} cases).`))
  console.log('The original stays in place as reference until the user retires it.')
  return 0
}

async function cmdApp(argv) {
  const sub = argv[0]
  const rest = argv.slice(1)
  const table = { drift: (r) => require('./drift').cmdDrift(r), record: cmdAppRecord, replay: cmdAppReplay, 'front-door': cmdAppFrontDoor, wire: cmdAppWire, status: cmdAppStatus, lift: cmdAppLift, gate: cmdAppGate }
  if (!table[sub]) throw new Error(`usage: rails-anything app <${Object.keys(table).join('|')}> <repo> ...`)
  return table[sub](rest)
}

module.exports = { loadCases, cmdApp, cmdAppRecord, cmdAppReplay, cmdAppFrontDoor, cmdAppWire, cmdAppStatus, cmdAppLift, cmdAppGate, appGate, htmlText, compareResponse, mergeNoise, matches, caseFiles, fallbackRate, isLifted, settings }
