import { defineHandler } from 'void'

const BODY = `# Ruby Anything

> Migrate an app to Ruby on Rails 8 (Hotwire, Tailwind, daisyUI) one piece at a time, checked against the original at every step. Ruby Anything records what the original does (HTTP answers, CLI output, function returns and errors, outgoing HTTP, email and database rows), then replays every recorded case against the Rails port. A piece is done only when every case matches and the gate passes. Free and open source (MIT). Source languages: TypeScript, JavaScript, Python, Go, Java, Kotlin, C#, PHP, Rust and Swift.

## Install

- npm: \`npm install -g ruby-anything\`
- Then: \`ruby-anything setup\` installs the skill and registers the MCP server with Claude Code, Codex, Cursor, Gemini CLI and OpenCode.
- \`ruby-anything doctor\` checks Ruby, Rails and the runtimes the original needs.

## Prompt for a coding agent

Install Ruby Anything with npm i -g ruby-anything, then run ruby-anything setup. Run ruby-anything go -- <command that starts this app> and finish the port until ruby-anything gate --app passes. Work on a copy with a test database, since recording runs the real code.

## Main commands

- \`ruby-anything go [-- <start command>]\`: move the migration to its next stage and write rails/port/TASK.md
- \`ruby-anything analyze <repo>\`: routes, templates, functions in waves, dependencies and decisions
- \`ruby-anything record <repo> <unit>\`: record what the original function returns and raises
- \`ruby-anything diff <repo> <unit>\`: replay the cases against the Ruby port (must be N/N)
- \`ruby-anything app record <repo> --http -- <start command>\`: record the whole app over HTTP
- \`ruby-anything app front-door <repo>\`: Rails app that proxies routes not ported yet to the original
- \`ruby-anything gate <repo> <unit>|--all|--app\`: done means gate passes
- \`ruby-anything app lift <repo>\`: remove the proxy once nothing falls back

## Docs

- [Quick start](https://ruby-anything.vercel.app/docs/introduction/quick-start)
- [Install](https://ruby-anything.vercel.app/docs/introduction/install)
- [Set up your agent](https://ruby-anything.vercel.app/docs/introduction/agents)
- [The loop](https://ruby-anything.vercel.app/docs/concepts/the-loop)
- [Languages](https://ruby-anything.vercel.app/docs/languages/overview)
- [CLI reference](https://ruby-anything.vercel.app/docs/reference/cli)
- [Port a whole app](https://ruby-anything.vercel.app/docs/whole-apps/overview)

## Measured results

- vercel/ms 2.1.3 ported to Ruby: 1,041/1,041 recorded cases match, output byte-identical on 1,001 inputs. The Ruby port is about 3.6x slower than Node: Ruby Anything moves code to Rails and proves it behaves the same; it does not make it faster.

## Links

- Source: https://github.com/akkisavi/ruby-anything
- npm: https://www.npmjs.com/package/ruby-anything
- Inspired by rust-anything by Erkam Yaman: https://github.com/erkamyaman/rust-anything
`

export const GET = defineHandler((c) => c.text(BODY))
