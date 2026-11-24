# PortPilot architecture

> Understand the original. Rewrite one piece at a time. Prove every change. Ship with confidence.

PortPilot helps you move an existing program into Ruby one unit at a time. It records what the
original does, gives an AI agent (or a person) a precise task, replays the same recorded cases
against the Ruby version, and only allows a unit to be approved when a validation gate passes.

The workflow borrows the *philosophy* of `erkamyaman/rust-anything`, and none of its code, names or UI:

- The original program is the source of truth. PortPilot never translates code itself.
- Recordings are fixtures. When a port disagrees with a recording you fix the port, never the recording.
- A recording is tied to a fingerprint of the source it came from. If the source changes, the recording is stale and the gate fails.
- Each case is recorded twice. Values that differ between the two runs are flagged as unstable instead of being trusted.
- A unit is done only when its gate passes and a developer explicitly approves it.

## 1. Stack (as built)

| Concern | Choice | Notes |
|---|---|---|
| Framework | Rails 8.1, Ruby 3.4 | |
| Database | **MySQL 8** | The spec asked for PostgreSQL. It is not installed on the dev machine and the owner chose MySQL. All JSON columns use MySQL `json`. Nothing is MySQL-specific beyond that. |
| UI | ERB, Turbo Drive/Frames/Streams, Stimulus, Tailwind v4 | No SPA. |
| Auth | Devise | |
| Jobs | Active Job: `async` in development, `solid_queue` in production | Jobs only orchestrate. They never `eval` user code. |
| Storage | Active Storage (local disk) | Fixture JSONL files are attached to `Recording`. |
| Tests | RSpec, FactoryBot, Capybara (rack_test) | Sandbox specs really run bubblewrap through WSL. |

## 2. Domain model

```
User 1─* Project 1─* Analysis
              │ 1─* MigrationUnit 1─* Recording 1─* TestCase
              │            │ 1─* MigrationAttempt (submitted Ruby code)
              │            │ 1─* AgentTask
              │            │ 1─* Execution 1─* Comparison ─* TestCase
              └ 1─* Execution (analyze runs have no unit)
              └ 1─* AuditLog (polymorphic subject)
```

| Model | Purpose |
|---|---|
| `Project` | Name, source language (python), target (ruby/rails), type (cli/library/http/app), `repository_path` (a folder under an allowed root), optional `repository_url` (stored only; cloning is planned). |
| `Analysis` | One analysis run: JSON report (files, functions, imports, side effects, complexity, risk). |
| `MigrationUnit` | One function to migrate: source location, signature, source digest, dependencies, side effects, complexity, risk, priority, status, compatibility settings, routing mode. |
| `Recording` | A versioned fixture set (`portpilot.recording/v1`) for a unit. Holds the environment, source digest and an attached JSONL file. |
| `TestCase` | One recorded case: input args, expected outcome (return/raise/stdout/stderr/fs effects), origin (manual/generated/fuzz), required flag, stable flag. |
| `MigrationAttempt` | A submitted Ruby implementation (versioned). |
| `AgentTask` | A generated task for a coding agent (Markdown + JSON) for a target agent (claude_code/codex/opencode). |
| `Execution` | A tracked run (analyze/record/replay/fuzz/benchmark): status, stage, progress counters, streamed log, sandbox backend, summary JSON, cancellation flag. |
| `Comparison` | The result of one replayed case: pass/fail, strategy, structured diff, original and migrated outcomes. |
| `AuditLog` | Append-only record of executions requested, approvals, routing changes and rollbacks. |

`Organization` and a standalone `FeatureFlag` model were in the brief. Both are deferred: projects belong to one user, and the routing flag is a column on `MigrationUnit` with every change audited. See the roadmap.

## 3. Main workflows

1. **Create project.** The repository path must resolve inside `PORTPILOT_REPO_ROOT` (default `samples/`). Traversal is rejected.
2. **Analyze** (`Projects::Analyze`, job). Runs `adapters/python/analyze.py` inside the sandbox. It uses Python's `ast` to parse and never imports or runs the target code. It creates or updates `MigrationUnit`s with risk, complexity and priority (`Migration::Planner`).
3. **Record** (`Recording::Capture`, job). Runs `adapters/python/harness.py record` in the sandbox with the manual cases plus N generated edge cases (seeded). Each case runs twice; differing outcomes are marked `stable: false`. Filesystem effects inside the sandbox's scratch dir are captured as `{path, sha256, size}`. Output: TestCases plus a JSONL fixture file.
4. **Agent task** (`Migration::GenerateAgentTask`). Builds Markdown and JSON from the source, signature, dependencies, recorded cases, exceptions, side effects, Ruby requirements and validation commands.
5. **Submit Ruby** (`MigrationAttempt`). Paste code that defines `module Migrated; def self.<fn>(...)`.
6. **Replay** (`Recording::Replay`, job). Runs `adapters/ruby/harness.rb` on every recorded input and compares each outcome with `Comparison::Differ`.
7. **Gate** (`Migration::Gate`). PASS/FAIL with reasons, computed live and never cached. Checks:
   - recording exists and isn't stale;
   - every `raise` line is reached by a recorded case;
   - an attempt exists, `ruby -wc` is clean, and the port has at most 3 × original + 50 lines;
   - a replay ran against the current attempt and recording;
   - all required cases pass (including exception behaviour and side effects);
   - every known diff is still needed;
   - the fuzz and performance thresholds pass, when configured.
   `Migration::Trend` flags stalled units, and `Migration::Waves` orders units by dependency wave.
8. **Approve, then route.** Approval needs a passing gate and an explicit click. Routing (`original` / `shadow` / `migrated`) needs an approved unit. `Migration::Rollback` returns routing to `original`. Every step is audited.
9. **Fuzz** (`Fuzz::Run`). Seeded random inputs go to both sides. Mismatches are stored and can be promoted into the permanent suite.
10. **Benchmark** (`Benchmarks::Runner`). Both harnesses time each recorded case over N iterations *inside the process*, so process start-up is excluded and labelled as such. Percentiles are shown only when there are enough samples: p95 needs at least 20, p99 at least 100.

## 4. Fixture format `portpilot.recording/v1` (JSONL)

Line 1 is a header and each following line is one case:

```json
{"format":"portpilot.recording/v1","unit":"textkit.slugify","source_digest":"sha256:…","recorded_at":"…","environment":{"runtime":"python 3.14.4","sandbox":"bwrap","platform":"linux"}}
{"id":1,"origin":"manual","args":["Hello World"],"outcome":{"kind":"return","value":"hello-world"},"stdout":"","stderr":"","effects":[],"stable":true,"duration_us":12}
```

Values are encoded as JSON with tags for values JSON cannot represent: `{"$float":"nan"|"inf"|"-inf"|"-0.0"}`, `{"$bytes":"<base64>"}`, `{"$set":[...]}`, `{"$repr":"…"}` (opaque, never equal). Tuples become arrays. Integers and floats stay distinct (`1` vs `1.0`).

## 5. Comparison rules

- **exact** (default): compare outcome kind, value (type-strict), stdout, stderr and effects.
- **json_structural**: compare the value as JSON, ignoring object key order, then report missing, unexpected and changed fields by JSON path.
- **normalizers** (per unit): `float_tolerance` (absolute, numbers only), `ignore_stdout`, `regex_replace` rules applied to strings on both sides (for example timestamps). Each normalizer used is shown on the comparison, so nothing is ignored silently.
- **exceptions**: an original `raise` passes only if the migrated side raises the mapped class (unit `exception_map`, defaults `ValueError→ArgumentError`, `TypeError→TypeError`, `KeyError→KeyError`, `ZeroDivisionError→ZeroDivisionError`, `IndexError→IndexError`). Messages are compared only when `compare_exception_messages` is on.
- Unstable cases (outcome differed between the two original runs) are not required and are shown as such.

## 6. Execution and security architecture

Untrusted code is never loaded into the Rails process. Jobs build an argv array (no shell string, so no interpolation) and start a sandbox process.

```
Rails job ──argv──▶ Sandbox::Bwrap ──▶ wsl.exe -e prlimit … -- timeout … bwrap … python3 harness.py
          ──argv──▶ Sandbox::LocalProcess (WEAK) ──▶ ruby harness.rb    (dev only, labelled)
```

**`Sandbox::Bwrap`** (WSL2 Ubuntu on Windows, native on Linux):
- `--unshare-all` gives no network plus separate pid/ipc/uts/user namespaces. `--die-with-parent`, `--new-session`, `--clearenv`.
- Read-only `/usr`. Source repo and harness are bind-mounted read-only. Scratch dir is a `tmpfs` that disappears with the process.
- `prlimit` caps address space (1 GiB), CPU seconds, process count (64) and file size. `timeout` sets the wall-clock limit. The Rails side also kills the child on cancellation or timeout.
- No host environment variables cross in, so no credentials.

**`Sandbox::LocalProcess`** runs the migrated Ruby on Windows because Ruby is not installed in WSL. It uses a cleared environment, a throwaway temp working directory, a wall-clock timeout with kill, and no shell. It has **no** filesystem, network or memory isolation. It is enabled only when `Rails.env` is development/test or `PORTPILOT_ALLOW_WEAK_SANDBOX=1`, and every execution shows its backend in the UI. Install Ruby in WSL (`sudo apt install ruby`) and the Ruby side switches to bwrap automatically.

Other controls:
- Repository paths: realpath must stay inside `PORTPILOT_REPO_ROOT`. Unit file paths must stay inside the repo. Symlinks are resolved before the check.
- Authorization: every query is scoped through `current_user.projects`.
- Audit: executions requested, attempts submitted, approvals, routing changes and rollbacks.
- Large artifacts (JSONL fixtures) are stored in Active Storage, not in rows. Logs are capped at 64 KB per execution.

## 7. Roadmap

| Phase | Scope | State |
|---|---|---|
| 1 | Vertical slice: Python library functions, bwrap sandbox, record, agent task, Ruby replay, differ, gate, approval, routing and rollback, fuzz, benchmark | **Built** |
| 2 | Git clone of `repository_url` inside the sandbox; Ruby inside WSL/bwrap by default; container backend (Docker/Podman) | Planned |
| 3 | HTTP service recording (proxy capture of request/response) and CLI programs (argv/stdin/exit code) | Planned |
| 4 | More language adapters (Node via a `--from-tests` style call capture) | Planned |
| 5 | Organizations and teams, a separate `FeatureFlag` model, a runtime routing shim gem that reads `/projects/:id/routing.json` | Planned |
| 6 | Agent connectors that call agent CLIs directly (today: export only) | Planned |

## 8. MVP acceptance criteria

1. A signed-in user creates a project pointing at `samples/textkit_py` and sees only their own projects.
2. Analysis lists the real functions in that repo with signatures, imports, side effects and risk.
3. Recording a unit runs the Python original under bwrap and stores TestCases and a JSONL fixture with real outputs, including raised exceptions.
4. The agent task downloads as Markdown and JSON and contains the recorded cases.
5. Submitting a correct Ruby port and replaying gives all cases PASS and a gate PASS. A wrong port gives FAIL with the specific differing cases.
6. Approval is impossible while the gate fails. Routing can be changed only after approval, and rollback returns it to `original`. All of these are audited.
7. Progress and logs stream to the page through Turbo Streams while executions run.
8. `bundle exec rspec` passes.

## 9. Known limitations

- Only Python library functions are analyzable and recordable today. HTTP and CLI project types can be created, but their recording is marked as unsupported.
- The Ruby side runs with weak isolation on Windows (see §6).
- Benchmarks compare in-process timings of two different runtimes. They are measurements on this machine, not general claims. Memory is reported only where the harness can read it (Python `tracemalloc` peak). Ruby memory is reported as not measured.
- Routing is configuration plus audit. Enforcing it in a production app needs the planned shim (phase 5).
