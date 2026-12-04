'use strict'
const fs = require('node:fs')
const path = require('node:path')
const { detect } = require('./detect')
const adapters = require('./adapters')
const { layout, writeFile, writeJSON, parseArgs, plain, bold, dim, yellow } = require('./util')

const MODEL_RE = /(^|\/)(models?|entit(y|ies)|schemas?|domain|repositor(y|ies)|dao|migrations?|prisma)(\/|\.|$)|Entity\.|Repository\./i
const CONTROLLER_RE = /(^|\/)(controllers?|routes?|handlers?|views\.py|api|endpoints?|resources?)(\/|\.|$)|Controller\./i
const JOB_RE = /(^|\/)(jobs?|workers?|tasks?|queues?|mail(ers?)?|notifications?|cron|schedulers?)(\/|\.|$)/i

function unitId(u) {
  return `${u.file}:${u.qualified_name || u.name}`
}

async function buildPlan(root, { units: wantUnits = true, log = () => {} } = {}) {
  const d = detect(root)
  const units = []
  const notes = []
  if (wantUnits) {
    for (const lang of Object.keys(d.langs)) {
      if (!adapters.supported(lang)) {
        notes.push(`${lang}: no recorder; its code is ported from the source and checked through app record/replay`)
        continue
      }
      try {
        log(`analyzing ${lang} functions`)
        const r = await adapters.analyzeUnits(root, lang)
        for (const u of r.units) {
          if (/(^|\/)(tests?|spec|__tests__)\//.test(u.file)) continue
          units.push({ ...plain(u), lang })
        }
      } catch (e) {
        notes.push(`${lang}: function analysis unavailable (${e.message.split('\n')[0]}); routes and files are still planned`)
      }
    }
  }

  const fileKind = (rel) =>
    MODEL_RE.test(rel) ? 'model' : CONTROLLER_RE.test(rel) ? 'controller' : JOB_RE.test(rel) ? 'job' : 'logic'

  const planUnits = units.map((u) => {
    const effects = u.side_effects || []
    const kind = fileKind(u.file)
    const recordable = u.kind === 'function' && (u.params || []).every((p) => p.kind !== 'varargs')
    const pure = effects.length === 0
    let wave = kind === 'model' ? 1 : kind === 'controller' ? 3 : kind === 'job' ? 5 : 2
    const risks = []
    if (effects.length) risks.push(`side effects: ${effects.join(', ')}`)
    if ((u.complexity || 0) >= 10) risks.push(`complexity ${u.complexity}`)
    if ((u.perf_hints || []).length) risks.push(...u.perf_hints)
    return {
      id: unitId(u),
      lang: u.lang,
      file: u.file,
      name: u.name,
      qualified_name: u.qualified_name,
      kind: u.kind,
      owner: u.owner || null,
      instance: !!u.instance,
      line_start: u.line_start,
      line_end: u.line_end,
      params: u.params || [],
      returns: u.returns || null,
      raise_lines: u.raise_lines || [],
      complexity: u.complexity || 0,
      calls: u.internal_deps || [],
      effects,
      area: kind,
      wave,
      recordable,
      start_here: recordable && pure && (u.params || []).length > 0 && (u.complexity || 0) < 10,
      risks,
    }
  })

  const routeUnits = d.routes.map((r) => ({
    id: `route:${r.method} ${r.path}`,
    method: r.method,
    path: r.path,
    file: r.file,
    line: r.line,
    wave: 3,
    area: 'route',
  }))

  const decisions = []
  const q = (title, question, recommended) => decisions.push({ n: decisions.length + 1, title, question, recommended })
  q('Shape', `The app looks like: ${d.shape}. Which entry points move to Rails?`, d.isServer ? 'Every HTTP route, served by one Rails app' : 'The public API as Ruby service objects in a Rails app')
  q('Frontend', d.hasFrontend
    ? `Frontend found (${d.templates.length} templates; ${d.frameworks.filter((f) => f.kind !== 'server').map((f) => f.name).join(', ') || 'server-rendered'}). Rebuild it as ERB views with Turbo Frames/Streams, Stimulus controllers, Tailwind and daisyUI?`
    : 'No frontend found. Add a minimal Hotwire + daisyUI UI, or keep an API-only Rails app?',
  d.hasFrontend ? 'Yes: ERB + Turbo + Stimulus + Tailwind + daisyUI, same pages and flows, new components' : 'API-only (rails new --api is not used; views can be added later)')
  q('Equivalence bar', 'How close must Rails match the original? JSON responses and function results are compared exactly. HTML pages are rebuilt with daisyUI, so compare: visible text, or status + redirects only?', 'JSON exact; HTML by visible text (whitespace and markup ignored); status codes and redirects exact')
  q('Database', 'Keep the existing database and schema (Rails models on the same tables), or migrate data to a new schema?', 'Same database and tables first (ActiveRecord with table_name / primary_key overrides); reshape after cut-over')
  q('Auth', 'How do users sign in today, and must sessions/tokens keep working across the cut-over?', 'Rails 8 authentication generator; keep the same password hashes (bcrypt) and token format where clients depend on them')
  const unmapped = d.deps.filter((x) => !x.rails)
  if (unmapped.length) q('Dependencies', `No known Rails equivalent for: ${unmapped.slice(0, 15).map((x) => x.name).join(', ')}${unmapped.length > 15 ? ', ...' : ''}. Research each before porting the units that use it?`, 'Yes: one research note per dependency in rails/port/research/, from primary sources')
  q('Compatibility', 'Which must stay byte-identical: URLs, JSON field names, status codes, env vars, config files, cookies?', 'URLs, JSON shapes, status codes and env var names stay; internal config moves to Rails credentials')
  q('Checkpoints', 'When do I stop for your go-ahead?', 'After the plan, after the front door, and after each wave')
  q('Cutover', 'Switch all traffic at once after the lift, or run Rails in front of the original (front door) and move route by route?', 'Front door: Rails proxies unported routes to the original; routes move one at a time; lift when the fallback rate is 0')

  return {
    schema: 'rails-anything/analyze@1',
    root,
    shape: d.shape,
    primary: d.primary,
    languages: d.langs,
    frameworks: d.frameworks,
    deps: d.deps,
    routes: routeUnits,
    templates: d.templates,
    styles: d.staticAssets,
    tests: d.tests,
    units: planUnits,
    start_here: planUnits.filter((u) => u.start_here).sort((a, b) => a.complexity - b.complexity).slice(0, 10).map((u) => u.id),
    decisions,
    notes,
  }
}

function planMarkdown(p) {
  const L = []
  const n = (x) => x.length
  L.push(`# Migration plan: ${path.basename(p.root)} to Ruby on Rails`, '')
  L.push(`Shape: **${p.shape}**. Main language: **${p.primary || 'unknown'}**.`, '')
  L.push('Target: Rails 8, Hotwire (Turbo + Stimulus), importmap, Tailwind CSS + daisyUI, Minitest.', '')
  L.push('| Language | Files | Lines |', '|---|---|---|')
  for (const [k, v] of Object.entries(p.languages)) L.push(`| ${k} | ${v.files} | ${v.loc} |`)
  L.push('', `Frameworks: ${p.frameworks.map((f) => f.name).join(', ') || 'none detected'}`, '')
  L.push('## Waves', '')
  L.push('Ported lowest wave first, so every unit\'s dependencies are already Ruby.', '')
  const wave = (w, title, items) => {
    L.push(`### Wave ${w}: ${title} (${n(items)})`, '')
    for (const u of items.slice(0, 80)) {
      if (u.area === 'route') L.push(`- [ ] \`${u.id}\` (${u.file}:${u.line})`)
      else L.push(`- [ ] \`${u.id}\`${u.start_here ? ' **start here**' : ''}${u.recordable ? '' : ' (checked through app replay)'}${u.risks.length ? ` - risks: ${u.risks.join('; ')}` : ''}`)
    }
    if (n(items) > 80) L.push(`- ... ${n(items) - 80} more in plan.json`)
    L.push('')
  }
  wave(1, 'data models (ActiveRecord)', p.units.filter((u) => u.wave === 1))
  wave(2, 'business logic (app/services, plain Ruby)', p.units.filter((u) => u.wave === 2))
  wave(3, 'routes and controllers', [...p.routes, ...p.units.filter((u) => u.wave === 3)])
  L.push(`### Wave 4: views (ERB + Turbo + Stimulus + daisyUI) (${n(p.templates)})`, '')
  for (const t of p.templates.slice(0, 80)) L.push(`- [ ] \`${t}\``)
  L.push('')
  wave(5, 'jobs, mailers, realtime', p.units.filter((u) => u.wave === 5))
  L.push('### Wave 6: lift (remove the front door fallback)', '')
  L.push('## Dependencies', '', '| Dependency | Rails equivalent |', '|---|---|')
  for (const x of p.deps) L.push(`| ${x.name} | ${x.rails || yellowText('unknown: research')} |`)
  L.push('', '## Decisions to settle with the user', '')
  for (const d of p.decisions) L.push(`**Q${d.n} - ${d.title}**: ${d.question}`, '', `> Recommended: ${d.recommended}`, '')
  if (p.notes.length) L.push('## Notes', '', ...p.notes.map((x) => `- ${x}`), '')
  return L.join('\n')
}
const yellowText = (s) => `**${s}**`

async function cmdAnalyze(argv) {
  const a = parseArgs(argv, ['json', 'noUnits'])
  const root = path.resolve(a._[0] || '.')
  const p = await buildPlan(root, { units: !a.noUnits, log: (m) => !a.json && console.error(dim(m)) })
  const L = layout(root)
  writeJSON(L.planJson, p)
  const md = planMarkdown(p)
  writeFile(a.o || a.output || L.plan, md)
  if (a.json) {
    process.stdout.write(JSON.stringify(p, null, 2) + '\n')
    return 0
  }
  console.log(bold(`${path.basename(root)}: ${p.shape}, mostly ${p.primary}`))
  console.log(`  ${p.units.length} functions, ${p.routes.length} routes, ${p.templates.length} templates, ${p.deps.length} dependencies`)
  console.log(`  frameworks: ${p.frameworks.map((f) => f.name).join(', ') || 'none'}`)
  if (p.start_here.length) console.log(`  start here: ${p.start_here.slice(0, 5).join(', ')}`)
  const unknown = p.deps.filter((x) => !x.rails).length
  if (unknown) console.log(yellow(`  ${unknown} dependencies with no known Rails equivalent: research them`))
  for (const x of p.notes) console.log(yellow(`  note: ${x}`))
  console.log(`  plan: ${path.relative(process.cwd(), a.o || a.output || L.plan)} (and plan.json)`)
  console.log(`\nNext: settle the ${p.decisions.length} decisions with the user, write them to rails/port/DECISIONS.md, then run\n  rails-anything app record ${a._[0] || '.'} --http -- <command that starts the original>`)
  return 0
}

module.exports = { buildPlan, planMarkdown, cmdAnalyze, unitId }
