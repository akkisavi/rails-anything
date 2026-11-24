# PortPilot

**Understand the original. Rewrite one piece at a time. Prove every change.**

PortPilot is a Ruby on Rails platform for **behaviour-preserving migrations into Ruby**. It doesn't translate code. It records what the original program actually does, then hands a coding agent or a developer a precise task. It replays the recorded behaviour against the new Ruby code and allows a unit to ship only when a validation gate passes.

> **Status:** working vertical slice. **Python library functions** can be analyzed, recorded, migrated, validated, approved and rolled back end to end. Ten more ecosystems are **detected** (languages, frameworks, dependencies, Ruby equivalents), but they can't be recorded or replayed yet. The [compatibility matrix](#d-supported-languages-and-frameworks) is exact about the difference.

## Table of contents

- [A. Introduction](#a-introduction)
- [B. Key features](#b-key-features)
- [C. Architecture overview](#c-architecture-overview)
- [D. Supported languages and frameworks](#d-supported-languages-and-frameworks)
- [E. Installation](#e-installation)
- [F. Quick start](#f-quick-start)
- [G. Usage guide](#g-usage-guide)
- [H. Migration examples](#h-migration-examples)
- [I. Language and framework mapping](#i-language-and-framework-mapping)
- [J. Project structure](#j-project-structure)
- [K. Configuration](#k-configuration)
- [L. Testing and validation](#l-testing-and-validation)
- [M. Limitations](#m-limitations)
- [N. Roadmap](#n-roadmap)
- [O. Contributing](#o-contributing)
- [P. License and acknowledgements](#p-license-and-acknowledgements)

## A. Introduction

Rewrites fail quietly. A "faithful" port drops an edge case, rounds a float differently or raises a different error, and nobody notices until production. PortPilot treats the original program as the **source of truth**:

1. **Record.** Run the original in a sandbox on your inputs and on generated edge cases. Store return values, exceptions, stdout/stderr and file effects as versioned fixtures.
2. **Rewrite one unit.** A coding agent (Claude Code, Codex, OpenCode) or a developer gets a brief with the source, signature, dependencies and recorded cases.
3. **Prove it.** Replay every recorded input against the Ruby code, diff the results, fuzz and benchmark, and pass a gate before anyone can approve the unit.
4. **Ship gradually.** Approval is explicit. Routing (original, shadow or migrated) changes only on purpose and can always be rolled back. Every step is audited.

The goal is to make Rails a realistic destination for code written in other languages, with evidence instead of hope. Support grows one language adapter at a time.

## B. Key features

| Feature | Status |
|---|---|
| Projects, per-user access control, audit log | Implemented |
| Stack detection: languages, manifests, package managers, frameworks, dependencies → Ruby equivalents (11 ecosystems) | Implemented (static, read-only) |
| Static analysis of functions/methods, signatures, imports, calls, side effects, raise statements, complexity | Implemented for **Python** |
| Migration planner: risk, priority, **dependency waves** (callees first, cycles together) | Implemented |
| Behaviour recording in a **bubblewrap sandbox** (no network, read-only source, rlimits). Each case runs twice to detect nondeterminism | Implemented for **Python** |
| Versioned JSONL fixtures (`portpilot.recording/v1`) | Implemented |
| Agent tasks for Claude Code / Codex / OpenCode (Markdown + JSON) | Implemented (export; no direct agent API calls) |
| Differential replay with type-strict diffs, exception mapping, float tolerance, normalizers | Implemented (Ruby target) |
| Known diffs: accepted differences with a reason, audited, expire when unused | Implemented |
| Migration gate (raise-path coverage, `ruby -wc`, port size, replay, effects, known diffs, fuzz, performance) | Implemented |
| Stall detection (3 attempts without progress) | Implemented |
| Seeded fuzzing; promote failing inputs into the suite | Implemented (Python originals) |
| Benchmarks with sample-size-aware p95/p99 | Implemented |
| Approval, routing config, rollback | Implemented (routing is **exported config**; a runtime shim is planned) |
| Live progress, logs and cancellation via Turbo Streams | Implemented |
| Rake CLI: `portpilot:detect`, `portpilot:languages`, `portpilot:sandbox` | Implemented |
| Adapters for JS/TS, PHP, Java, C#, Go, Rust, Kotlin, Swift, Ruby | **Planned** (detection only today) |
| HTTP-service and CLI-program recording | **Planned** |
| Generating a whole Rails application (routes, models, migrations) | **Not a goal of the current design**; see [M](#m-limitations) |

## C. Architecture overview

### Overall

```mermaid
flowchart LR
  subgraph Rails["Rails app (never runs user code)"]
    UI["Hotwire UI"] --> C[Controllers]
    C --> S["Service objects"]
    S --> J["ExecutionJob (Active Job)"]
    S --> DB[(MySQL)]
    J --> SB["Sandbox"]
    J -- "Turbo Streams" --> UI
  end
  SB -- "argv, JSON on stdin" --> BW["bubblewrap (WSL2 / Linux)\nno network · read-only src · rlimits"]
  BW --> PH["adapters/python/harness.py\nanalyze · record · bench"]
  SB -- "argv, JSON on stdin" --> RB["adapters/ruby/harness.rb\nreplay · bench"]
  PH -- "JSON lines" --> J
  RB -- "JSON lines" --> J
```

### Source-to-Ruby migration pipeline

```mermaid
flowchart TD
  A["Create project\n(repo under PORTPILOT_REPO_ROOT)"] --> B["Analyze\nProjects::Detect + language adapter"]
  B --> C["Plan\nrisk · priority · dependency waves"]
  C --> D["Record original\n(sandbox, twice per case)"]
  D --> E["Agent task\nMarkdown + JSON"]
  E --> F["Submit Ruby attempt\nruby -wc · size check"]
  F --> G["Replay + diff"]
  G --> H{"Gate"}
  H -- FAIL --> F
  H -- PASS --> I["Explicit approval"]
  I --> J["Routing: original → shadow → migrated"]
  J -. any time .-> K["Rollback to original"]
  G -. optional .-> L["Fuzz / Benchmark"]
```

### Language adapter architecture

Adapters live outside Rails as small programs that run **inside the sandbox** and speak one JSON-lines protocol. Rails only knows the protocol and the registry (`app/services/language_adapters.rb`).

```mermaid
flowchart LR
  R["LanguageAdapters registry"] --> P["python → adapters/python/harness.py"]
  R -. planned .-> N["node → adapters/node/…"]
  R -. planned .-> G["go → adapters/go/…"]
  P --> Proto{{"Protocol: analyze · record · bench\nJSON request on stdin, JSON events on stdout"}}
  N -.-> Proto
  G -.-> Proto
  Proto --> IR["Language-neutral data\nunit · recorded case · tagged values"]
```

### Intermediate representation

PortPilot doesn't use a code-level IR (an AST that gets compiled into Rails). It uses a **behavioural IR**: language-neutral records that every adapter emits and every component consumes.

| IR record | Produced by | Consumed by |
|---|---|---|
| `unit` event (name, params, calls, side effects, raise lines, complexity) | adapter `analyze` | Planner, Waves, Gate, agent tasks |
| `portpilot.recording/v1` case (args, outcome, stdout/stderr, effects, stable) | adapter `record` | Replay, Differ, fixtures, agent tasks |
| Tagged values (`$float`, `$bytes`, `$set`, `$repr`) | every harness | Differ |
| `portpilot.detect/v1` (languages, frameworks, dependencies) | `Projects::Detect` | UI, reports, CLI |

This is why adding a language means writing one harness, not a new migration engine. Framework-level structure (routes, ORM models) isn't in the IR yet; see the [roadmap](#n-roadmap).

### Framework adapters

Today frameworks are **detected** from declared dependencies (`Projects::Detect::FRAMEWORKS`) and mapped to Rails guidance. No framework adapter extracts routes or models yet. That is planned work that would add `route` and `model` records to the IR.

## D. Supported languages and frameworks

Statuses describe what the code does today. They were verified with the specs in `spec/services/projects/detect_spec.rb` and the sandbox integration specs.

| Language | Detect (languages, manifests, deps) | Frameworks detected | Analyze units | Record / replay / fuzz / bench | Status |
|---|---|---|---|---|---|
| Python | ✅ requirements.txt, pyproject.toml, Pipfile | Django, Flask, FastAPI | ✅ module functions and methods | ✅ module functions | **Partially supported** (library functions; methods analyzed only) |
| JavaScript | ✅ package.json | Express, Koa, Fastify, Next.js | – | – | **Experimental** (detection only) |
| TypeScript | ✅ package.json | NestJS, Express, Fastify | – | – | **Experimental** (detection only) |
| PHP | ✅ composer.json | Laravel, Symfony | – | – | **Experimental** (detection only) |
| Java | ✅ pom.xml, build.gradle | Spring Boot, Jakarta EE | – | – | **Experimental** (detection only) |
| C# | ✅ *.csproj | ASP.NET Core | – | – | **Experimental** (detection only) |
| Go | ✅ go.mod | Gin, Fiber, Echo | – | – | **Experimental** (detection only) |
| Rust | ✅ Cargo.toml | Axum, Actix Web, Rocket | – | – | **Experimental** (detection only) |
| Kotlin | ✅ build.gradle.kts | Ktor | – | – | **Experimental** (detection only) |
| Swift | ✅ Package.swift | Vapor | – | – | **Experimental** (detection only) |
| Ruby (non-Rails) | ✅ Gemfile | Sinatra, Rails | – | – | **Experimental** (detection only) |

No language is "Fully Supported" yet. The capability-by-capability assessment (routes, models, auth, jobs, WebSockets…) is in [docs/SUPPORTED_LANGUAGES.md](docs/SUPPORTED_LANGUAGES.md).

## E. Installation

| Requirement | Version / note |
|---|---|
| Ruby | 3.4 (`.ruby-version` says 3.4.8; Brakeman recommends ≥ 3.4.13 for CVE-2026-132825) |
| Rails | 8.1 (Bundler installs it) |
| Database | MySQL 8 (`mysql2`). PostgreSQL isn't wired up; see [docs/decisions.md](docs/decisions.md) |
| Sandbox | `bwrap` and `python3` on Linux, or inside WSL2 on Windows (`wsl -d Ubuntu`) |
| Optional | `ruby` inside the bwrap host, which moves migrated Ruby into the sandbox too |

```bash
git clone <your fork> portpilot && cd portpilot
cp .env.example .env.local          # set PORTPILOT_DB_USER / PORTPILOT_DB_PASSWORD
bundle install
bin/rails db:prepare db:seed        # creates demo@portpilot.test / portpilot-demo
bin/rails tailwindcss:build
bin/rails portpilot:sandbox         # bwrap: true, bwrap_python: true expected
bin/rails server
```

## F. Quick start

This walks through migrating `samples/textkit_py` (Python) to Ruby, one function at a time. **PortPilot produces validated Ruby implementations of individual units, not a generated Rails app.** The Ruby lives in the attempts you submit, which you then place in your Rails app (for example `app/services/`).

1. **Inspect the source repo from the CLI** (optional, read-only):
   ```bash
   bin/rails 'portpilot:detect[samples/textkit_py]'
   ```
2. **Sign in** at <http://localhost:3000> as `demo@portpilot.test` / `portpilot-demo` and open **textkit (demo)**. To use your own repo, place it under `samples/` (or set `PORTPILOT_REPO_ROOT`) and create a project.
3. **Run analysis.** It detects the stack and lists 8 units in dependency waves. `headline` is wave 2 because it calls `slugify` and `word_frequencies`.
4. Open `textkit.parse_duration` and click **Record behaviour**. The original runs under bubblewrap on saved and generated inputs.
5. Click **Generate for Claude Code** and give the `.md` (or `.json`) to your agent.
6. Paste the Ruby into **Migrated implementation** (it must define `module Migrated` with `def self.parse_duration`) and **Save**. A reference port is in `samples/ports/textkit.rb`.
7. Click **Replay recording**. Every case is diffed, and the **Migration gate** lists PASS/FAIL per check.
8. Once it's PASS: **Approve**, then route to **Shadow** or **Migrated**. **Roll back** at any time.

## G. Usage guide

### Rake commands

| Command | What it does |
|---|---|
| `bin/rails 'portpilot:detect[PATH]'` | Prints `portpilot.detect/v1` JSON for any directory (no code executed) |
| `bin/rails portpilot:languages` | Lists registered adapters and detect-only languages |
| `bin/rails portpilot:sandbox` | Shows bubblewrap/WSL availability and which Ruby runner is in use |

### Web workflows

| Screen | Actions |
|---|---|
| Project → Codebase | Detected stack, files, side effects, full report |
| Project → Units / Migration Planner | Units by wave, then priority; filter by risk and status |
| Unit → Recorded behaviour | Record (edge-case count, seed); add saved inputs as JSON (`["2h15m"]`, `{"$float":"nan"}`) |
| Unit → Agent task | Generate Markdown/JSON for Claude Code, Codex, OpenCode |
| Unit → Migrated implementation | Submit attempts (static checks run on save; a new attempt revokes approval) |
| Unit → Validate | Replay, fuzz (count / seed / max seconds), benchmark (iterations) |
| Execution page | Live progress, log, case grid, diff viewer, *Accept as known diff*, *Add to suite* (fuzz) |
| Unit → Compatibility rules | Strategy, float tolerance, exception map (wildcards like `Errno::*`), regex normalizers, fuzz/perf thresholds |
| Unit → Rollout | Approve, route, roll back; `GET /projects/:id/routing.json` |

### Fixture format

```json
{"format":"portpilot.recording/v1","unit":"textkit.parse_duration","source_digest":"sha256:…","environment":{"runtime":"python 3.14.4","sandbox":"bwrap"}}
{"id":1,"origin":"manual","args":["1h30m"],"outcome":{"kind":"return","value":5400},"stdout":"","stderr":"","effects":[],"stable":true}
{"id":2,"origin":"manual","args":[""],"outcome":{"kind":"raise","type":"ValueError","message":"empty duration","raise_line":19},"effects":[],"stable":true}
```

## H. Migration examples

| Example | Kind | What you can do today |
|---|---|---|
| `samples/textkit_py` → Ruby | **Verified** (runs in the test suite) | Full workflow: analyze, record, replay, gate, approve, route, roll back |
| Django app → Rails | Verified detection, conceptual migration | Detection finds Django, Celery → ActiveJob, requests → Faraday. Pure-Python helpers in the app can be migrated today; views, ORM models and URLconfs can't |
| FastAPI → Rails API | Verified detection, conceptual migration | Same as above: business-logic functions are recordable, routes aren't |
| Express → Rails | Verified detection only | Express, Sequelize → ActiveRecord, Jest → RSpec. No JS adapter yet |
| Laravel → Rails | Verified detection only | Laravel, Guzzle → Faraday |
| Spring Boot → Rails | Verified detection only | Spring Boot, Spring Data JPA → ActiveRecord |
| Axum → Rails API | Verified detection only | Axum, Serde → JSON (stdlib), Tokio flagged as having no direct equivalent |

Detection fixtures for each of these live in `spec/fixtures/repos/`.

## I. Language and framework mapping

These are **guidelines** that PortPilot shows next to detected dependencies (`Projects::Detect::RUBY_EQUIVALENTS`). They aren't automatic conversions. Unknown dependencies are reported as *unmapped*, never guessed.

| Source concept | Rails equivalent |
|---|---|
| Express / Fastify / Gin / Axum routes | `config/routes.rb` + controllers (API mode for JSON services) |
| Django / Laravel / Spring MVC controllers | Rails controllers |
| Django models, SQLAlchemy, Sequelize, TypeORM, Prisma, GORM, Doctrine, JPA, Diesel | ActiveRecord |
| Mongoose | Mongoid |
| Spring / NestJS services | Service objects (`app/services`) |
| Celery, RQ, Bull/BullMQ | ActiveJob (+ solid_queue / sidekiq) |
| Passport, JWT libraries | Devise / OmniAuth, `jwt` gem |
| Socket.IO, ws, Django Channels | ActionCable |
| Pydantic, Zod, Joi | ActiveModel validations |
| requests, axios, Guzzle, reqwest | `Net::HTTP` or Faraday |
| Nodemailer | ActionMailer |
| Jest, Mocha, pytest, PHPUnit | RSpec |
| dotenv | Rails credentials / `ENV` |
| Middleware | Rack middleware |
| Python `ValueError` / `TypeError` / `KeyError` / `OSError` | `ArgumentError` / `TypeError` / `KeyError` / `Errno::*` (default exception map) |

## J. Project structure

| Path | Responsibility |
|---|---|
| `adapters/python/harness.py` | Sandbox-side Python adapter: `analyze` (ast), `record`, `bench` |
| `adapters/ruby/harness.rb` | Runs migrated Ruby: `replay`, `bench` |
| `app/services/language_adapters.rb` | Adapter registry (language → harness, capabilities) |
| `app/services/sandbox/` | `Bwrap` (WSL or native), `LocalProcess` (weak, dev only), `ProcessRunner` (streaming, timeout, cancel) |
| `app/services/projects/` | `Detect` (stack detection), `Analyze`, `RepositoryPath` (path-traversal guard) |
| `app/services/migration/` | `Planner`, `Waves`, `Gate`, `Trend`, `CheckAttempt`, `GenerateAgentTask`, `Approve`, `SetRouting`, `Rollback`, `SubmitAttempt` |
| `app/services/recordings/` | `Capture`, `Replay`, `RubyRun`, `Fixture` |
| `app/services/comparisons/differ.rb` | Structured, type-strict diff with reported normalizations |
| `app/services/fuzz/`, `app/services/benchmarks/` | Fuzzing and timing |
| `app/jobs/execution_job.rb` | One idempotent job for every execution kind |
| `lib/tasks/portpilot.rake` | CLI |
| `samples/` | Demo source repo and reference Ruby ports |
| `spec/` | Services, requests, system and real-sandbox integration specs; `spec/fixtures/repos/` |
| `docs/` | Architecture, decisions, known issues, language support, adapter guide |

## K. Configuration

| Variable | Default | Purpose |
|---|---|---|
| `PORTPILOT_DB_USER` / `PORTPILOT_DB_PASSWORD` | `root` / empty | MySQL credentials (read from `.env.local`) |
| `DB_HOST` | `127.0.0.1` | MySQL host |
| `PORTPILOT_REPO_ROOT` | `samples/` | Only repositories inside this folder can be used |
| `PORTPILOT_WSL_DISTRO` | `Ubuntu` | WSL distro that runs bubblewrap on Windows |
| `PORTPILOT_SANDBOX_TIMEOUT` | `120` | Wall-clock seconds per sandbox run |
| `PORTPILOT_ALLOW_WEAK_SANDBOX` | off (on in dev/test) | Allow the unisolated Ruby runner |

Memory (1 GiB), CPU seconds (60), process count (64) and file-size (16 MiB) limits are set in `config/initializers/portpilot.rb`.

## L. Testing and validation

```bash
bundle exec rspec                    # 93 examples, including real sandbox runs
bundle exec rspec --tag ~sandbox     # fast suite, no bubblewrap needed
bundle exec rubocop                  # rubocop-rails-omakase
bundle exec brakeman -q
```

Troubleshooting:
- `bubblewrap sandbox is not available`: run `bin/rails portpilot:sandbox`, then check `wsl -d Ubuntu -e bwrap --version`.
- Gate says *Recording predates raise tracking* or *Re-run analysis*: re-run analysis, then re-record.
- A page doesn't update after a submit in a background tab: Turbo waits for the tab to become visible (see [docs/known-issues.md](docs/known-issues.md)).

## M. Limitations

- Only **Python module-level functions** can be recorded and replayed. Detection for other languages doesn't make them migratable.
- PortPilot **doesn't generate Rails applications** (routes, models, migrations). It validates unit-level Ruby written by an agent or developer. Framework-level extraction is roadmap work.
- **Migrated Ruby runs with weak isolation on Windows** unless Ruby is installed in WSL. It is development-only and labelled in the UI.
- Recordings prove behaviour on the recorded inputs, on this machine. Inputs that weren't recorded are outside the proof.
- Routing is configuration plus audit. Enforcing it in a production app needs the planned runtime shim.
- More in [docs/known-issues.md](docs/known-issues.md).

## N. Roadmap

| Phase | Scope |
|---|---|
| 1 ✅ | Python vertical slice, sandbox, gate, known diffs, stall detection, waves, stack detection |
| 2 | Ruby inside bubblewrap by default; a container backend (Docker/Podman) behind the same `Sandbox` interface; `git clone` of repository URLs in the sandbox |
| 3 | A second language adapter (**JavaScript/TypeScript** via Node) on the same protocol; value-level wildcards and clock/random pinning |
| 4 | Whole-app recording: CLI programs (argv/stdin/exit code/files) and HTTP services (request/response, effect sinks, DB reset) |
| 5 | Framework adapters that add `route` and `model` records to the IR (Django, Express, Laravel first), plus Rails scaffolding suggestions validated by HTTP replay |
| 6 | Runtime routing shim gem, organizations, direct agent connectors |

## O. Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for setup and pull-request rules, and [docs/ADDING_A_LANGUAGE.md](docs/ADDING_A_LANGUAGE.md) for the adapter protocol.

## P. License and acknowledgements

**No license file has been added yet**, so all rights are reserved by the authors until one is chosen.

The workflow is inspired by [erkamyaman/rust-anything](https://github.com/erkamyaman/rust-anything): record the original, port one unit at a time, fix the port and never the recording, gate before shipping. Those ideas include raise-path coverage, port-size limits, known diffs, stall detection and dependency waves. No code was copied from that project.
