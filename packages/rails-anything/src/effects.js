'use strict'
// Side effects of a request: outgoing HTTP calls and emails, captured by local stand-in servers
// the app is pointed at through environment variables, plus a database dump after writes.
//
//   --effect-env PAYMENT_API_URL=http,SMTP_URL=smtp,MAIL_HOST=smtp_host,MAIL_PORT=smtp_port
//   --db-dump "sqlite3 db.sqlite3 .dump"
const http = require('node:http')
const net = require('node:net')
const { parseJSON, runSync } = require('./util')

const KINDS = ['http', 'smtp', 'smtp_host', 'smtp_port']

function parseEffectEnv(spec) {
  if (!spec) return []
  return String(spec)
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean)
    .map((pair) => {
      const [name, kind] = pair.split('=')
      if (!name || !KINDS.includes(kind)) throw new Error(`--effect-env takes NAME=KIND pairs, KIND one of ${KINDS.join(', ')}: got "${pair}"`)
      return { name, kind }
    })
}

function listen(server) {
  return new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', () => resolve(server.address().port))
  })
}

function bodyValue(text, type) {
  if (!text) return null
  if (/json/.test(type || '')) {
    try {
      return parseJSON(text)
    } catch {}
  }
  if (/x-www-form-urlencoded/.test(type || '')) return Object.fromEntries(new URLSearchParams(text))
  return text
}

// Stand-in for an external API: records each call and answers from `replies` or with 200 {}.
async function httpSink(log, replies = []) {
  const server = http.createServer((req, res) => {
    let data = ''
    req.on('data', (d) => (data += d))
    req.on('end', () => {
      const type = (req.headers['content-type'] || '').split(';')[0]
      log.push({ kind: 'http', method: req.method, path: req.url, type: type || null, body: bodyValue(data, type) })
      const r = replies.find((x) => (!x.method || x.method === req.method) && (!x.path || x.path === req.url.split('?')[0])) || {}
      const body = r.body === undefined ? {} : r.body
      res.writeHead(r.status || 200, { 'content-type': typeof body === 'string' ? 'text/plain' : 'application/json' })
      res.end(typeof body === 'string' ? body : JSON.stringify(body))
    })
  })
  return { server, port: await listen(server) }
}

// Minimal SMTP server: enough for nodemailer, smtplib, Action Mailer, JavaMail, PHPMailer, net/smtp.
async function smtpSink(log) {
  const server = net.createServer((sock) => {
    let buf = ''
    let inData = false
    let mail = { from: null, to: [], data: '' }
    const say = (s) => sock.write(s + '\r\n')
    say('220 rails-anything ESMTP')
    sock.on('data', (d) => {
      buf += d.toString('utf8')
      let i
      while ((i = buf.indexOf('\r\n')) >= 0 || (inData && buf.includes('\r\n.\r\n'))) {
        if (inData) {
          const end = buf.indexOf('\r\n.\r\n')
          if (end < 0) return
          mail.data = buf.slice(0, end)
          buf = buf.slice(end + 5)
          inData = false
          const [head, ...rest] = mail.data.split(/\r?\n\r?\n/)
          const header = (name) => (head.match(new RegExp(`^${name}:\\s*(.*)$`, 'mi')) || [])[1] || null
          log.push({ kind: 'smtp', from: mail.from, to: mail.to.sort(), subject: header('Subject'), body: rest.join('\n\n').replace(/\r\n/g, '\n').trim() })
          mail = { from: null, to: [], data: '' }
          say('250 OK queued')
          continue
        }
        const line = buf.slice(0, i)
        buf = buf.slice(i + 2)
        const cmd = line.slice(0, 4).toUpperCase()
        if (cmd === 'EHLO') sock.write('250-rails-anything\r\n250-8BITMIME\r\n250 SMTPUTF8\r\n')
        else if (cmd === 'HELO') say('250 rails-anything')
        else if (cmd === 'MAIL') (mail.from = (line.match(/<([^>]*)>/) || [])[1] || null), say('250 OK')
        else if (cmd === 'RCPT') mail.to.push((line.match(/<([^>]*)>/) || [])[1]), say('250 OK')
        else if (cmd === 'DATA') (inData = true), say('354 End data with <CR><LF>.<CR><LF>')
        else if (cmd === 'QUIT') say('221 Bye'), sock.end()
        else if (cmd === 'RSET') (mail = { from: null, to: [], data: '' }), say('250 OK')
        else say('250 OK') // NOOP, AUTH-less clients, STARTTLS refused politely below
      }
    })
    sock.on('error', () => {})
  })
  return { server, port: await listen(server) }
}

// Starts the sinks the env spec needs. Returns { env, take, stop }.
async function startEffects(spec, { replies } = {}) {
  const pairs = parseEffectEnv(spec)
  const log = []
  const env = {}
  const servers = []
  let httpPort = null
  let smtpPort = null
  if (pairs.some((p) => p.kind === 'http')) {
    const s = await httpSink(log, replies)
    servers.push(s.server)
    httpPort = s.port
  }
  if (pairs.some((p) => p.kind.startsWith('smtp'))) {
    const s = await smtpSink(log)
    servers.push(s.server)
    smtpPort = s.port
  }
  for (const p of pairs) {
    if (p.kind === 'http') env[p.name] = `http://127.0.0.1:${httpPort}`
    if (p.kind === 'smtp') env[p.name] = `smtp://127.0.0.1:${smtpPort}`
    if (p.kind === 'smtp_host') env[p.name] = '127.0.0.1'
    if (p.kind === 'smtp_port') env[p.name] = String(smtpPort)
  }
  return {
    env,
    active: pairs.length > 0,
    take: () => log.splice(0, log.length),
    stop: () => servers.forEach((s) => s.close()),
  }
}

function dbDump(cmd, cwd) {
  if (!cmd) return null
  const r = runSync(cmd, [], { cwd, shell: true })
  if (r.code !== 0) throw new Error(`--db-dump failed: ${r.stderr.trim().slice(-300)}`)
  return r.stdout.replace(/\r\n/g, '\n').split('\n').filter((l) => l.trim())
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

module.exports = { startEffects, parseEffectEnv, dbDump, sleep }
