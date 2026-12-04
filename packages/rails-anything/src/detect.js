'use strict'
// Static detection: languages, frameworks, HTTP routes, frontend templates and the app's shape.
// Nothing is executed here.
const fs = require('node:fs')
const path = require('node:path')

const SKIP = new Set(['.git', 'node_modules', 'vendor', 'dist', 'build', 'target', 'out', 'bin', 'obj', '.venv', 'venv',
  '__pycache__', '.next', '.nuxt', 'coverage', '.gradle', '.idea', '.vscode', 'rails', 'tmp', 'log'])

const LANGS = {
  python: ['.py'], javascript: ['.js', '.mjs', '.cjs', '.jsx'], typescript: ['.ts', '.tsx', '.mts'], go: ['.go'],
  java: ['.java'], kotlin: ['.kt'], csharp: ['.cs'], php: ['.php'], ruby: ['.rb'], rust: ['.rs'], swift: ['.swift'],
}
const TEMPLATES = ['.html', '.htm', '.ejs', '.hbs', '.handlebars', '.pug', '.jinja', '.jinja2', '.j2', '.twig', '.blade.php',
  '.cshtml', '.razor', '.vue', '.svelte', '.jsx', '.tsx', '.gohtml', '.tmpl', '.jsp', '.thymeleaf', '.erb']

const FRAMEWORKS = [
  // [name, language, kind, evidence regex over manifest+source]
  ['Express', 'javascript', 'server', /["']express["']/],
  ['Fastify', 'javascript', 'server', /["']fastify["']/],
  ['Koa', 'javascript', 'server', /["']koa["']/],
  ['NestJS', 'typescript', 'server', /@nestjs\/core/],
  ['Next.js', 'javascript', 'fullstack', /["']next["']\s*:/],
  ['React', 'javascript', 'frontend', /["']react["']\s*:/],
  ['Vue', 'javascript', 'frontend', /["']vue["']\s*:/],
  ['Angular', 'typescript', 'frontend', /@angular\/core/],
  ['Svelte', 'javascript', 'frontend', /["']svelte["']\s*:/],
  ['Flask', 'python', 'server', /\bflask\b/i],
  ['FastAPI', 'python', 'server', /\bfastapi\b/i],
  ['Django', 'python', 'server', /\bdjango\b/i],
  ['Spring Boot', 'java', 'server', /spring-boot|org\.springframework\.boot/],
  ['Ktor', 'kotlin', 'server', /io\.ktor/],
  ['ASP.NET Core', 'csharp', 'server', /Microsoft\.AspNetCore|Sdk="Microsoft\.NET\.Sdk\.Web"/],
  ['Laravel', 'php', 'server', /laravel\/framework/],
  ['Symfony', 'php', 'server', /symfony\/framework-bundle/],
  ['Gin', 'go', 'server', /github\.com\/gin-gonic\/gin/],
  ['Echo', 'go', 'server', /github\.com\/labstack\/echo/],
  ['Fiber', 'go', 'server', /github\.com\/gofiber\/fiber/],
  ['net/http', 'go', 'server', /"net\/http"/],
  ['http.server', 'python', 'server', /BaseHTTPRequestHandler|from http\.server import/],
  ['Node http', 'javascript', 'server', /http\.createServer\(/],
  ['Actix', 'rust', 'server', /actix-web/],
  ['Axum', 'rust', 'server', /\baxum\b/],
  ['Sinatra', 'ruby', 'server', /\bsinatra\b/],
  ['Vapor', 'swift', 'server', /vapor\/vapor/],
]

const MANIFESTS = ['package.json', 'requirements.txt', 'pyproject.toml', 'Pipfile', 'pom.xml', 'build.gradle', 'build.gradle.kts',
  'go.mod', 'composer.json', 'Cargo.toml', 'Gemfile', 'Package.swift']

// Rails equivalents for dependencies the plan mentions; unknown ones are flagged, never guessed.
const RAILS_EQUIVALENTS = {
  express: 'Rails routing + controllers', fastify: 'Rails routing + controllers', koa: 'Rails routing + controllers',
  '@nestjs/core': 'Rails controllers + service objects', next: 'Rails + Turbo (pages become views)',
  react: 'ERB views + Turbo Frames/Streams + Stimulus', vue: 'ERB views + Stimulus', svelte: 'ERB views + Stimulus',
  '@angular/core': 'ERB views + Stimulus', flask: 'Rails controllers', fastapi: 'Rails API controllers', django: 'Rails',
  mongoose: 'ActiveRecord (or mongoid gem)', sequelize: 'ActiveRecord', prisma: 'ActiveRecord', typeorm: 'ActiveRecord',
  sqlalchemy: 'ActiveRecord', 'spring-boot-starter-data-jpa': 'ActiveRecord', hibernate: 'ActiveRecord',
  'eloquent': 'ActiveRecord', gorm: 'ActiveRecord', diesel: 'ActiveRecord',
  passport: 'Rails 8 authentication generator (has_secure_password)', jsonwebtoken: 'jwt gem', bcrypt: 'bcrypt gem',
  nodemailer: 'Action Mailer', celery: 'Active Job + Solid Queue', bull: 'Active Job + Solid Queue', bullmq: 'Active Job + Solid Queue',
  'socket.io': 'Action Cable / Turbo Streams', ws: 'Action Cable', redis: 'redis gem / Solid Cache', axios: 'Net::HTTP or faraday gem',
  'node-fetch': 'Net::HTTP or faraday gem', requests: 'Net::HTTP or faraday gem', lodash: 'Ruby core / ActiveSupport',
  moment: 'ActiveSupport::TimeWithZone', dayjs: 'ActiveSupport::TimeWithZone', zod: 'ActiveModel validations',
  joi: 'ActiveModel validations', pydantic: 'ActiveModel validations', multer: 'Active Storage', stripe: 'stripe gem',
  tailwindcss: 'tailwindcss-rails + daisyUI', bootstrap: 'daisyUI components', jest: 'Minitest', pytest: 'Minitest',
  'spring-boot-starter-web': 'Rails controllers', 'spring-boot-starter-thymeleaf': 'ERB views',
  'spring-boot-starter-security': 'Rails 8 authentication generator', 'spring-boot-starter-validation': 'ActiveModel validations',
  'laravel/framework': 'Rails', 'github.com/gin-gonic/gin': 'Rails routing + controllers',
}

function walk(root, onFile, depth = 0) {
  let entries = []
  try {
    entries = fs.readdirSync(root, { withFileTypes: true })
  } catch {
    return
  }
  for (const e of entries) {
    if (e.name.startsWith('.') && e.name !== '.env.example') continue
    const full = path.join(root, e.name)
    if (e.isDirectory()) {
      if (!SKIP.has(e.name) && depth < 12) walk(full, onFile, depth + 1)
    } else if (e.isFile()) onFile(full)
  }
}

function langOf(file) {
  const ext = path.extname(file).toLowerCase()
  for (const [lang, exts] of Object.entries(LANGS)) if (exts.includes(ext)) return lang
  return null
}

function isTest(rel) {
  return /(^|\/)(tests?|spec|__tests__|src\/test)\//.test(rel) || /[._-](test|spec)\.[a-z]+$|Tests?\.(java|kt|cs)$|_test\.go$/.test(rel)
}

function read(file, max = 400000) {
  try {
    const st = fs.statSync(file)
    if (st.size > max) return ''
    return fs.readFileSync(file, 'utf8')
  } catch {
    return ''
  }
}

// ------------------------------------------------------------------ routes
const ROUTE_RULES = [
  // Express / Koa-router / Fastify: app.get('/x', ...)
  { langs: ['javascript', 'typescript'], re: /\b(?:app|router|server|api|fastify|r)\.(get|post|put|patch|delete|all)\(\s*['"`]([^'"`]+)['"`]/g, m: 1, p: 2 },
  // NestJS
  { langs: ['typescript'], re: /@(Get|Post|Put|Patch|Delete)\(\s*['"`]?([^'"`)]*)['"`]?\s*\)/g, m: 1, p: 2, prefixRe: /@Controller\(\s*['"`]([^'"`]*)['"`]/ },
  // Flask
  { langs: ['python'], re: /@\w+\.route\(\s*['"]([^'"]+)['"](?:[^)]*methods\s*=\s*\[([^\]]*)\])?/g, p: 1, methods: 2 },
  // FastAPI
  { langs: ['python'], re: /@\w+\.(get|post|put|patch|delete)\(\s*['"]([^'"]+)['"]/g, m: 1, p: 2 },
  // Django
  { langs: ['python'], re: /\b(?:re_)?path\(\s*r?['"]([^'"]*)['"]/g, p: 1, any: true, prefix: '/' },
  // Spring
  { langs: ['java', 'kotlin'], re: /@(Get|Post|Put|Patch|Delete|Request)Mapping\(\s*(?:value\s*=\s*|path\s*=\s*)?\{?\s*"([^"]*)"/g, m: 1, p: 2, prefixRe: /@RequestMapping\(\s*(?:value\s*=\s*|path\s*=\s*)?"([^"]*)"\s*\)\s*(?:public\s+)?(?:class|@)/ },
  { langs: ['java', 'kotlin'], re: /@(Get|Post|Put|Patch|Delete)Mapping\s*(?:\(\s*\))?\s*\n/g, m: 1, empty: true, prefixRe: /@RequestMapping\(\s*(?:value\s*=\s*|path\s*=\s*)?"([^"]*)"\s*\)\s*(?:public\s+)?(?:class|@)/ },
  // ASP.NET
  { langs: ['csharp'], re: /\.Map(Get|Post|Put|Patch|Delete)\(\s*"([^"]+)"/g, m: 1, p: 2 },
  { langs: ['csharp'], re: /\[Http(Get|Post|Put|Patch|Delete)(?:\(\s*"([^"]*)"\s*\))?\]/g, m: 1, p: 2, prefixRe: /\[Route\(\s*"([^"]*)"\s*\)\]/ },
  // Laravel
  { langs: ['php'], re: /Route::(get|post|put|patch|delete|any)\(\s*['"]([^'"]+)['"]/g, m: 1, p: 2 },
  // Go: gin/echo/fiber/chi and net/http
  { langs: ['go'], re: /\.(GET|POST|PUT|PATCH|DELETE|Get|Post|Put|Patch|Delete)\(\s*"([^"]+)"/g, m: 1, p: 2 },
  { langs: ['go'], re: /HandleFunc\(\s*"(?:(GET|POST|PUT|PATCH|DELETE)\s+)?([^"]+)"/g, m: 1, p: 2, any: true },
  // Rust: axum/actix
  { langs: ['rust'], re: /\.route\(\s*"([^"]+)"\s*,\s*(get|post|put|patch|delete)/g, p: 1, m: 2 },
  { langs: ['rust'], re: /#\[(get|post|put|patch|delete)\(\s*"([^"]+)"/g, m: 1, p: 2 },
  // Sinatra
  { langs: ['ruby'], re: /^\s*(get|post|put|patch|delete)\s+['"]([^'"]+)['"]/gm, m: 1, p: 2 },
]

function normPath(p) {
  let s = ('/' + String(p || '').trim()).replace(/\/+/g, '/')
  s = s.replace(/^\/\^/, '/').replace(/\$$/, '')
  // {id} <id> <int:id> :id -> :id
  s = s.replace(/\{(\w+)(?::[^}]*)?\}/g, ':$1').replace(/<(?:\w+:)?(\w+)>/g, ':$1').replace(/\(\?P<(\w+)>[^)]*\)/g, ':$1')
  if (s.length > 1) s = s.replace(/\/$/, '')
  return s
}

function extractRoutes(rel, lang, text) {
  const out = []
  for (const rule of ROUTE_RULES) {
    if (!rule.langs.includes(lang)) continue
    let prefix = rule.prefix || ''
    if (rule.prefixRe) {
      const pm = text.match(rule.prefixRe)
      if (pm) prefix = pm[1]
    }
    rule.re.lastIndex = 0
    let m
    while ((m = rule.re.exec(text))) {
      const line = text.slice(0, m.index).split('\n').length
      let methods
      if (rule.methods && m[rule.methods]) methods = m[rule.methods].match(/[A-Za-z]+/g).map((x) => x.toUpperCase())
      else if (rule.m && m[rule.m]) methods = [m[rule.m].toUpperCase()]
      else methods = rule.any ? ['ANY'] : ['GET']
      methods = methods.map((x) => (x === 'REQUEST' || x === 'ALL' ? 'ANY' : x))
      const p = rule.empty ? '' : m[rule.p] || ''
      if (rule.prefixRe && rule.m === 1 && m[1] === 'Request' && m[2] === prefix) continue // the class-level mapping itself
      for (const method of methods) out.push({ method, path: normPath(prefix + '/' + p), file: rel, line })
    }
  }
  return out
}

// ------------------------------------------------------------------ main
function detect(root) {
  const files = []
  const langs = {}
  const routes = []
  const templates = []
  const staticAssets = []
  const manifests = {}
  const tests = []
  let evidence = ''

  walk(root, (full) => {
    const rel = path.relative(root, full).split(path.sep).join('/')
    const base = path.basename(full)
    if (MANIFESTS.includes(base) && !rel.includes('/node_modules/')) {
      const text = read(full)
      manifests[rel] = text
      evidence += '\n' + text
    }
    const lower = base.toLowerCase()
    if (TEMPLATES.some((e) => lower.endsWith(e)) && !lower.endsWith('.d.ts')) {
      if (!/\.(jsx|tsx)$/.test(lower) || /<[A-Za-z]/.test(read(full, 200000))) templates.push(rel)
    }
    if (/\.(css|scss|sass|less)$/.test(lower)) staticAssets.push(rel)
    const lang = langOf(full)
    if (!lang) return
    const text = read(full)
    const loc = text ? text.split('\n').length : 0
    if (isTest(rel)) {
      tests.push(rel)
      return
    }
    langs[lang] = langs[lang] || { files: 0, loc: 0 }
    langs[lang].files++
    langs[lang].loc += loc
    files.push({ rel, lang, loc })
    if (text) {
      evidence += '\n' + text.slice(0, 4000)
      routes.push(...extractRoutes(rel, lang, text))
    }
  })

  const primary = Object.entries(langs).sort((a, b) => b[1].loc - a[1].loc)[0]?.[0] || null
  const frameworks = FRAMEWORKS.filter(([, , , re]) => re.test(evidence)).map(([name, language, kind]) => ({ name, language, kind }))
  const isServer = routes.length > 0 || frameworks.some((f) => f.kind !== 'frontend')
  const hasFrontend = templates.length > 0 || frameworks.some((f) => f.kind !== 'server')
  const shape = isServer ? (hasFrontend ? 'web app (server + frontend)' : 'HTTP API') : hasFrontend ? 'frontend app' : 'library or CLI'

  // dedupe routes
  const seen = new Set()
  const uniq = routes.filter((r) => {
    const k = `${r.method} ${r.path}`
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })

  const deps = []
  for (const [rel, text] of Object.entries(manifests)) {
    const names = new Set()
    if (rel.endsWith('package.json')) {
      try {
        const j = JSON.parse(text)
        Object.keys({ ...j.dependencies }).forEach((n) => names.add(n))
      } catch {}
    } else if (/requirements\.txt|Pipfile/.test(rel)) {
      text.split('\n').forEach((l) => {
        const n = l.trim().match(/^([A-Za-z0-9_.-]+)/)
        if (n && !l.trim().startsWith('#') && !l.includes('[')) names.add(n[1].toLowerCase())
      })
    } else if (rel.endsWith('pom.xml')) {
      for (const m of text.matchAll(/<artifactId>([^<]+)<\/artifactId>/g)) names.add(m[1])
    } else if (/build\.gradle/.test(rel)) {
      for (const m of text.matchAll(/["']([\w.-]+):([\w.-]+)(?::[\w.-]+)?["']/g)) names.add(m[2])
    } else if (rel.endsWith('go.mod')) {
      for (const m of text.matchAll(/^\s*(github\.com\/[\w.-]+\/[\w.-]+|[\w.-]+\.[\w]+\/[\w./-]+)\s+v/gm)) names.add(m[1])
    } else if (rel.endsWith('composer.json')) {
      try {
        Object.keys(JSON.parse(text).require || {}).forEach((n) => names.add(n))
      } catch {}
    } else if (rel.endsWith('Cargo.toml')) {
      const sec = text.split(/\[dependencies\]/)[1] || ''
      for (const m of sec.split(/\n\[/)[0].matchAll(/^([\w-]+)\s*=/gm)) names.add(m[1])
    }
    for (const n of names) {
      if (/^(php|ext-|java|kotlin-stdlib|junit|spring-boot-starter-test|spring-boot-maven-plugin|maven-)/.test(n)) continue
      deps.push({ name: n, manifest: rel, rails: RAILS_EQUIVALENTS[n] || RAILS_EQUIVALENTS[n.toLowerCase()] || null })
    }
  }

  return { root, primary, langs, files, frameworks, routes: uniq, templates, staticAssets, tests, deps, shape, isServer, hasFrontend }
}

module.exports = { detect, LANGS, langOf, normPath, isTest }
