# Adding a source language

A language adapter is **one program that runs inside the sandbox**. Rails never loads your language. It starts the adapter through `Sandbox::Bwrap`, writes one JSON request to stdin and reads JSON-lines events from stdout. `adapters/python/harness.py` is the reference implementation.

## 1. Detection (often already done)

`Projects::Detect` already knows extensions and manifests for JS/TS, PHP, Java, C#, Go, Rust, Kotlin, Swift and Ruby. Add entries to `EXTENSIONS`, `MANIFESTS`, `FRAMEWORKS` or `RUBY_EQUIVALENTS` if needed, along with a fixture under `spec/fixtures/repos/<name>/` and a row in `detect_spec.rb`.

## 2. The harness protocol

The source repo is mounted read-only at `/work/src`, the harness at `/work/harness`, and `/tmp` is a throwaway tmpfs. There is no network, the environment is cleared, and rlimits apply. Request: `{"command": "...", ...}`.

| Command | Request fields | Events to emit |
|---|---|---|
| `analyze` | – | `file` {path, module, loc, imports, external, digest}, then one `unit` per function {file, module, name, qualified_name, kind, line_start, line_end, params[{name, annotation, default, kind}], returns, source, digest, calls, internal_deps, side_effects, complexity, perf_hints, raise_lines}, then `done` |
| `record` | module_file, function, cases[{args, kwargs, origin}], generate{count, seed, mode: edge\|fuzz} | `plan` {total, runtime}, one `case` per input {args, kwargs, origin, stable, outcome, stdout, stderr, effects, duration_us}, then `done` |
| `bench` | module_file, function, iterations, cases[{ref, args, kwargs}] | `case` {ref, samples_ns[], peak_memory_bytes\|null}, then `done` |

Shared rules:
- `outcome` is `{"kind":"return","value":V}` or `{"kind":"raise","type":"ClassName","message":"…","raise_line":N}`. `raise_line` is the line in the target file where the error left your code.
- Encode values with the tags in `docs/architecture.md` §4 (`$float` for nan/inf/-0.0, `$bytes`, `$set`, `$repr`). Keep ints and floats distinct.
- Run every recorded case **twice** and set `stable: false` if anything observable differs.
- Run each case in a fresh temp directory and report the files it wrote as `effects` [{path, size, sha256}].
- Emit `{"event":"log","message":…}` for progress and `{"event":"fatal","message":…}` for unrecoverable errors. Never write anything except JSON lines to stdout.
- Never import or execute code during `analyze` if your language allows static parsing.

## 3. Register it

```ruby
# app/services/language_adapters.rb
"javascript" => Adapter.new(language: "javascript", harness_dir: "node", entry: "harness.mjs",
                            interpreter: %w[node --disallow-code-generation-from-strings],
                            capabilities: %w[analyze record bench fuzz])
```

The interpreter must exist inside the bwrap host (WSL or Linux). `Project::SOURCE_LANGUAGES` picks up the new key automatically.

## 4. Tests required

- A detection fixture plus an assertion in `detect_spec.rb`.
- A `:sandbox` integration spec like `spec/integration/vertical_slice_spec.rb`: analyze a small sample repo, record a function that returns and one that raises, replay a correct and a wrong Ruby port, and assert gate PASS and FAIL.
- `bundle exec rspec` green.

## 5. Don't

- Don't mark a language "supported" in the README without the integration spec.
- Don't run the language's code outside `Sandbox::Bwrap`.
- Don't guess dependency mappings. Leave them unmapped.
