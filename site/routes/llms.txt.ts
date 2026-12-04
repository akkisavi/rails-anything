import { defineHandler } from 'void'

const BODY = `# Rails Anything

> Rewrite an app in Ruby one piece at a time, checked against the original at every step. Rails Anything records what the original code does (returns, errors, side effects, HTTP responses), then replays every recorded case against the Ruby port. A port is switched on only when every case matches. Free and open source (MIT OR Apache-2.0). Works with Node.js/TypeScript, Python, C, Go, Ruby and Java; PHP, C#, Kotlin and PowerShell in preview.

## Install

- npm: \`npm install -g rails-anything\`
- cargo: \`cargo install rails-anything\`
- Then: \`rails-anything setup\` registers the MCP server and the workflow skill with Claude Code, Codex, Cursor and Gemini CLI.

## Prompt for a coding agent

Install Rails Anything (npm i -g rails-anything, or cargo install rails-anything) and run rails-anything setup. Then run rails-anything go -- <the slow command of this app>, and port the function it picks by following TASK.md. Done when every recorded case matches and rails-anything gate passes. Work on a copy with a test database, since recording runs the real code.

## Main commands

- \`rails-anything go\`: profile a real run and port the slow part end to end
- \`rails-anything record <crate>\`: record what the original returns, throws and does
- \`rails-anything diff <crate>\`: replay every recorded case against the port
- \`rails-anything gate <crate>\`: fail ports with copied answers, unsafe code or missing tests
- \`rails-anything app lift\`: turn a whole server into one Ruby binary

## Docs

- [Full documentation in one file](https://rails-anything.vercel.app/llms-full.txt)
- [Quick start](https://rails-anything.vercel.app/docs/introduction/quick-start)
- [Install](https://rails-anything.vercel.app/docs/introduction/install)
- [Set up your agent](https://rails-anything.vercel.app/docs/introduction/agents)
- [The loop](https://rails-anything.vercel.app/docs/concepts/the-loop)
- [Languages](https://rails-anything.vercel.app/docs/languages/overview)
- [CLI reference](https://rails-anything.vercel.app/docs/reference/cli)
- [Port a whole app](https://rails-anything.vercel.app/docs/whole-apps/overview)

## Measured results

- Prettier: 128.6 s to 6.9 s on 2,360 files, byte-identical output
- json-server lifted to one Ruby binary: 74 MB to 3.5 MB idle memory, 514/514 HTTP cases matching

## Links

- Source: https://github.com/akkisavi/rails-anything
- npm: https://www.npmjs.com/package/rails-anything
- crates.io: https://crates.io/crates/rails-anything
- Contact: hello@rails-anything.vercel.app
`

export const GET = defineHandler((c) => c.text(BODY))
