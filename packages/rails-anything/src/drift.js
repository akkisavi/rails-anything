'use strict'
// drift: has the original changed since it was recorded? Re-runs the original on every recorded
// unit case and HTTP case and lists what now differs, plus routes no case records.
// Run it after pulling upstream changes, and in CI while the original is still developed.
const fs = require('node:fs')
const path = require('node:path')
const adapters = require('./adapters')
const app = require('./app')
const { layout, loadState, readJSON, readCases, parseArgs, sha256, canon, plain, green, red, yellow, bold, relTo } = require('./util')
const { loadPlan, compareCase } = require('./units')

async function unitDrift(L, log) {
  const plan = loadPlan(L)
  const st = loadState(L)
  const out = []
  for (const [id, entry] of Object.entries(st.units || {})) {
    if (!entry.cases_file) continue
    const u = plan.units.find((x) => x.id === id)
    if (!u) {
      out.push({ unit: id, missing: true })
      continue
    }
    const src = path.join(L.root, u.file)
    if (!fs.existsSync(src)) {
      out.push({ unit: id, missing: true })
      continue
    }
    const sourceChanged = entry.source_sha && sha256(fs.readFileSync(src)) !== entry.source_sha
    const cases = readCases(path.join(L.root, entry.cases_file))
    log(`re-running ${id} on ${cases.length} recorded cases`)
    let fresh
    try {
      fresh = await adapters.record(L.root, u.lang, {
        moduleFile: u.file,
        fn: u.name,
        cases: cases.map((c) => ({ ref: c.ref, args: c.args, kwargs: c.kwargs, origin: c.origin })),
        count: 0,
        pinClock: !!entry.pin_clock,
      })
    } catch (e) {
      out.push({ unit: id, error: e.message.split('\n')[0], sourceChanged })
      continue
    }
    const byRef = Object.fromEntries(fresh.cases.map((c) => [c.ref, c]))
    const changed = []
    for (const c of cases) {
      const now = byRef[c.ref]
      if (!now) continue
      const r = compareCase(c, now, { messages: true })
      if (!r.ok) changed.push({ ref: c.ref, args: plain(c.args), at: r.at, detail: r.detail })
    }
    out.push({ unit: id, total: cases.length, changed, sourceChanged })
  }
  return out
}

async function cmdDrift(argv) {
  const a = parseArgs(argv, ['json', 'noApp', 'noUnits'])
  const L = layout(a._[0])
  const repo = relTo(process.cwd(), L.root) || '.'
  const log = a.json ? () => {} : (m) => console.error(m)
  const report = { units: [], app: null, unrecorded: [] }

  if (!a.noUnits && fs.existsSync(L.planJson)) report.units = await unitDrift(L, log)

  const cases = app.loadCases(L)
  if (!a.noApp && cases.length) {
    log(`replaying ${cases.length} HTTP cases against the original`)
    const quiet = console.log
    const write = process.stdout.write.bind(process.stdout)
    console.log = () => {}
    process.stdout.write = () => true
    try {
      await app.cmdAppReplay([L.root, '--original', '--json'])
    } catch (e) {
      report.app = { error: e.message.split('\n')[0] }
    } finally {
      console.log = quiet
      process.stdout.write = write
    }
    if (!report.app) {
      const rep = readJSON(path.join(L.reports, 'last-replay.json'))
      report.app = { total: rep.total, changed: rep.failures }
    }
    // routes in the code that no case records (new endpoints upstream)
    const plan = readJSON(L.planJson, { routes: [] })
    const recorded = cases.filter((c) => c.request).map((c) => `${c.request.method} ${c.request.path.split('?')[0]}`)
    for (const r of cases[0] && cases[0].kind === 'cli' ? [] : plan.routes || []) {
      const re = new RegExp('^' + (r.method === 'ANY' ? '[A-Z]+' : r.method) + ' ' + r.path.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/:\w+/g, '[^/]+') + '/?$')
      if (!recorded.some((x) => re.test(x))) report.unrecorded.push(r.id)
    }
  }

  const drifted = report.units.filter((u) => u.missing || u.error || (u.changed && u.changed.length) || u.sourceChanged)
  const appChanged = report.app && (report.app.error || report.app.changed.length)
  if (a.json) {
    process.stdout.write(JSON.stringify(report, null, 2) + '\n')
  } else {
    for (const u of report.units) {
      if (u.missing) console.log(red(`gone   ${u.unit}: the function is no longer in the original`))
      else if (u.error) console.log(red(`error  ${u.unit}: ${u.error}`))
      else if (u.changed.length) {
        console.log(red(`drift  ${u.unit}: ${u.changed.length}/${u.total} recorded cases now answer differently`))
        console.log(`       e.g. ${u.changed[0].ref} args=${JSON.stringify(u.changed[0].args).slice(0, 80)} at ${u.changed[0].at}: ${u.changed[0].detail}`)
      } else if (u.sourceChanged) console.log(yellow(`same   ${u.unit} (${u.total} cases), but its file was edited since recording: record again to cover new paths`))
      else console.log(green(`same   ${u.unit} (${u.total} cases)`))
    }
    if (report.app) {
      if (report.app.error) console.log(red(`app: ${report.app.error}`))
      else if (report.app.changed.length) {
        console.log(red(`app drift: ${report.app.changed.length}/${report.app.total} HTTP cases now answer differently`))
        for (const f of report.app.changed.slice(0, 5)) console.log(`  ${f.request || f.name}: ${f.why}`)
      } else console.log(green(`app: all ${report.app.total} HTTP cases still answer the same`))
    }
    if (report.unrecorded.length) console.log(yellow(`${report.unrecorded.length} routes in the code have no recorded case: ${report.unrecorded.slice(0, 6).join(', ')}`))
    if (drifted.length || appChanged) {
      console.log(bold('\nThe original changed. For each drifted unit: rails-anything record, then diff: the new mismatches are what changed upstream.'))
      if (appChanged) console.log(bold(`For the app: rails-anything app record ${repo} ... again (keep the same inputs), then app replay.`))
    }
  }
  return drifted.length || appChanged || report.unrecorded.length ? 1 : 0
}

module.exports = { cmdDrift }
