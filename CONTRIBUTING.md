# Contributing to PortPilot

## Local setup

Follow README §E. You need MySQL 8 and bubblewrap: native on Linux, or WSL2 with `bwrap` and `python3` on Windows.

## Before opening a pull request

```bash
bundle exec rspec          # all green, including :sandbox specs
bundle exec rubocop        # no offenses (rubocop-rails-omakase)
bundle exec brakeman -q    # no new warnings
```

## Rules

- **Never execute user code in the Rails process.** Use `Sandbox`, pass argv arrays and never shell strings.
- **Never fake results.** No hardcoded analytics, placeholder executions or UI for features that don't exist. Label unfinished things "planned".
- Keep controllers thin. Business logic goes in `app/services/`, one responsibility per class.
- Scope every query through the current user's projects (`ApplicationController#owned_*`).
- Changing gate semantics needs a spec in `spec/services/migration/` and a line in `docs/decisions.md`.
- Keep README §D (support matrix) in sync with what the specs prove.

## Adding a language or framework

See [docs/ADDING_A_LANGUAGE.md](docs/ADDING_A_LANGUAGE.md). Detecting a framework is a one-line change plus a fixture. Executing a new language needs a harness, a registry entry and a sandbox integration spec.
