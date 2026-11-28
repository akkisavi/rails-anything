import { writeFileSync } from 'node:fs'
import { codeToHtml } from '@pierre/highlights'
import { githubDark } from '@pierre/highlights/themes'

const BASH = [
  'npm install -g ruby-anything',
  'ruby-anything setup',
  'ruby-anything app record . --http -- npm start',
  'ruby-anything app record . --http --effect-env SMTP_HOST=smtp_host -- npm start',
  'ruby-anything app front-door .',
  'ruby-anything app wire . orders',
  'ruby-anything app wire . checkout',
  'ruby-anything app replay .',
  'ruby-anything gate . --app',
  'ruby-anything app lift .',
]
const JSON_LINES = []

const dec = new TextDecoder()
const inner = (code, lang) => {
  const html = dec.decode(codeToHtml(code, { lang, theme: githubDark }))
  const m = /<code>([\s\S]*)<\/code>/.exec(html)
  return (m ? m[1] : code).replace(/^<span class="line">([\s\S]*)<\/span>$/, '$1')
}
const out = {}
for (const l of BASH) out[l] = inner(l, 'bash')
for (const l of JSON_LINES) out[l] = inner(l, 'json')
writeFileSync(new URL('../content/home-code.json', import.meta.url), JSON.stringify(out, null, 2) + '\n')
console.log(Object.keys(out).length, 'snippets')
