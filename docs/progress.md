# Progress

## 2026-11-23: Vertical slice (roadmap phase 1)
Built and exercised end to end against `samples/textkit_py`:
- Auth (Devise) and per-user project scoping.
- Python analyzer (ast, in the sandbox), planner (risk, complexity, priority).
- Recording under bubblewrap: twice per case, unstable detection, file effects, JSONL fixture.
- Agent tasks (Claude Code / Codex / OpenCode) as Markdown and JSON.
- Ruby attempts, differential replay, diff viewer, migration gate, approval, routing, rollback, audit log.
- Seeded fuzzing with promotion into the suite. Benchmarks with sample-size-aware stats.
- Live execution pages over Turbo Streams (progress, case grid, log, cancel).
- Dashboard, planner, recordings, differential tests, benchmarks, reports, agent tasks, settings.

Next: Ruby inside the bwrap host, CLI/HTTP recording adapters, git clone of repository URLs, runtime routing shim.

## 2026-11-24: Gaps closed after the rust-anything cross-check
Raise-path coverage, `ruby -wc` and port-size checks, known diffs, stall detection, dependency waves. Sample gained `headline` (wave 2). 74 specs pass.
Remaining gaps vs rust-anything: value-level wildcards for unstable output, clock/random pinning, recording from a test suite, relative float tolerance, CLI/HTTP whole-app recording, runtime enable/disable, package mapping table.

## 2026-11-24: Multi-language audit
Added `Projects::Detect` (11 ecosystems, read-only), `LanguageAdapters` registry, `portpilot:*` rake tasks, README rewrite, SUPPORTED_LANGUAGES / ADDING_A_LANGUAGE / CONTRIBUTING. Only Python executes; others are detection-only.
