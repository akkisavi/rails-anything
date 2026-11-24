# Decisions

## 2026-11-23: MySQL instead of PostgreSQL
The brief asked for PostgreSQL. The dev machine has no PostgreSQL or Docker, and MySQL 8 is running, so the owner chose MySQL. JSON columns use MySQL `json` (no defaults; defaults live in the models). Nothing else is engine-specific, so moving to PostgreSQL means changing `database.yml` and the `CONCAT` in `Execution#log!`.

## 2026-11-23: bubblewrap (in WSL2) as the sandbox
There is no Docker. WSL2 Ubuntu has `bwrap`, and that gives real isolation: no network (`--unshare-all`), private pid/ipc/uts/user namespaces, a read-only `/usr` and source tree, tmpfs scratch, cleared env, plus `prlimit` (memory/CPU/nproc/fsize) and `timeout`. The original (untrusted) code **never** runs outside it. There is no unsandboxed fallback for Python. A container backend is on the roadmap behind the same `run(mounts:, request:)` interface.

## 2026-11-23: Weak local runner for migrated Ruby (development only)
WSL has no Ruby and installing it needs sudo. The owner chose a labelled weak runner: a child process with a cleared env, a throwaway cwd, a timeout and no shell. It is allowed only in development/test or with `PORTPILOT_ALLOW_WEAK_SANDBOX=1`. Once `ruby` exists in the bwrap host, `Sandbox.ruby` switches to bwrap automatically.

## 2026-11-23: Python library functions as the first adapter
It is the most common migration source and `ast` gives reliable static analysis without executing anything. Methods are analyzed and planned but not recorded yet. HTTP and CLI recording are planned (roadmap phases 2–3).

## 2026-11-23: JSON lines between Rails and harnesses
Harnesses read one JSON request on stdin and stream JSON lines on stdout. That gives live progress, no argv size limits, no shell quoting, and the same protocol for every language.

## 2026-11-23: Tagged value encoding
JSON can't tell NaN, ±inf, -0.0, bytes or sets apart, and a port can differ on exactly those. Both harnesses use `{"$float": …}`, `{"$bytes": …}`, `{"$set": …}` and `{"$repr": …}` tags. Integers and floats stay distinct, so `1` vs `1.0` is a reported difference.

## 2026-11-23: Record twice, mark unstable
Each case runs twice. If the observable outcome differs, the case is marked unstable and is not required for the gate, but it is still shown. A nondeterministic case is never silently trusted or silently dropped.

## 2026-11-23: Exception mapping, including wildcards
Python and Ruby exception classes differ, so each unit has an editable map. `OSError → Errno::*` is a wildcard because the errno class depends on the platform. For example, a too-long filename is `ENAMETOOLONG` on Linux and `EINVAL` on Windows.

## 2026-11-23: Gate computed live, approval explicit
`Migration::Gate` is recomputed from stored evidence on every read, never cached. Approval is a separate audited action. Routing needs approval. A new attempt revokes approval and resets routing to `original`.

## 2026-11-23: Routing as configuration plus audit
Routing (`original` / `shadow` / `migrated`) is stored and exported as `/projects/:id/routing.json`. Enforcing it needs a runtime shim in the target app (planned). The UI says so instead of implying traffic moves.

## 2026-11-23: Deferred models
`Organization` and a standalone `FeatureFlag` model from the brief are deferred. Projects belong to one user, and routing is a column on `MigrationUnit` with audited changes.

## 2026-11-23: No anchors on post-mutation redirects
A Turbo form submission that redirects to the same path with a *different* `#anchor` is treated as a same-page scroll, and the new HTML isn't rendered. Mutation redirects go to the plain unit URL.

## 2026-11-24: Four gate mechanisms adopted from rust-anything
After cross-checking against rust-anything:
- **Raise-path coverage.** The analyzer lists the line of every `raise` in a unit. Recording stores the line where each exception left the target code. The gate fails until every raise line is reached by a recorded case.
- **Static checks on the port.** `ruby -wc` must report no syntax errors or warnings. It only parses, so it's safe outside the sandbox. The port must have at most 3 × original lines + 50 code lines. Results are stored on the attempt (`checks`).
- **Known diffs.** An accepted difference covers one exact input and one exact migrated result. It needs a reason and is audited. The differences stay visible on the comparison. The gate fails when a known diff isn't used by the last replay, so stale acceptances get removed.
- **Stall detection.** `Migration::Trend` flags a unit when the last 3 attempts didn't beat the best passing count so far. The unit page and agent task tell the agent to stop and ask a human.
- **Dependency waves.** `Migration::Waves` (stdlib `TSort`) puts internal dependencies in earlier waves, and call cycles share a wave. Units are ordered by wave, then priority.
