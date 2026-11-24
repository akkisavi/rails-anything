# Language and capability support

Assessed against the code on 2026-11-24, with `spec/services/projects/detect_spec.rb` and the `:sandbox` integration specs as evidence.

Legend: **Supported**, **Partial**, **Not supported**, **Feasible (needs architecture)**.

## Per-language pipeline

| Stage | Python | JS/TS, PHP, Java, C#, Go, Rust, Kotlin, Swift, Ruby |
|---|---|---|
| Language detection (extensions) | Supported | Supported |
| Manifest + dependency parsing | Supported | Supported (see formats in README §D) |
| Framework detection | Supported (Django, Flask, FastAPI) | Supported for the frameworks listed in README §D |
| Dependency → Ruby mapping | Partial (curated table; unknowns are reported, not guessed) | Partial (same table) |
| Unit analysis (functions, signatures, calls, side effects, raise lines) | Supported (module functions + methods) | Feasible: needs a language adapter |
| Behaviour recording in the sandbox | Supported (module functions) | Feasible: needs a language adapter |
| Replay / fuzz / bench | Supported | Feasible: needs a language adapter |

## Application capabilities (any source language)

| # | Capability | Status | Notes |
|---|---|---|---|
| 1 | Project structure and architecture | Partial | Files, LOC, imports, manifests, dependency waves; no framework-level architecture model |
| 2 | Routes / API endpoints | Not supported | Needs framework adapters plus HTTP recording (roadmap 4–5) |
| 3 | Controllers / request handling | Not supported | Same |
| 4 | Database models and schemas | Not supported | ORM detected and mapped to ActiveRecord as guidance only |
| 5 | Relationships / associations | Not supported | Needs an ORM model IR |
| 6 | Authentication / authorization | Not supported | Auth libraries detected and mapped (Devise, jwt) |
| 7 | Middleware | Not supported | Guidance only |
| 8 | Business logic | **Supported (Python functions)** | Record, agent task, replay, gate; the core of PortPilot |
| 9 | Background jobs / scheduling | Not supported | Celery/Bull/RQ detected → ActiveJob guidance; a job body that is a plain function can be migrated as a unit |
| 10 | External API integrations | Partial | Detected as a `network` side effect (risk: high); calls fail inside the sandbox and are recorded as raises; no effect sinks yet |
| 11 | WebSockets / real time | Not supported | Detected → ActionCable guidance |
| 12 | Frontend integration | Not supported | Out of scope for unit migration |
| 13 | Environment variables / configuration | Partial | `os.getenv` flagged as an `environment` side effect; the sandbox clears env |
| 14 | Dependencies / package management | Supported (detection) | 12 manifest formats |
| 15 | Testing and validation | **Supported** | Recording, replay, fuzz, gate; recording from the source project's own test suite is planned |
| 16 | Deployment configuration | Not supported | |

## Why not "universal" yet

Every language needs a harness that can load the code, call a unit with decoded inputs and encode the results inside the sandbox. Detection is cheap and shared. Execution is per language by nature. The protocol in [ADDING_A_LANGUAGE.md](ADDING_A_LANGUAGE.md) keeps that per-language part small: one harness file, a registry entry and specs.
