import { writeFileSync } from 'node:fs'
import { codeToHtml } from '@pierre/highlights'
import { githubDark } from '@pierre/highlights/themes'

const BASH = [
  'cargo install ruby-anything',
  'npm install -g ruby-anything',
  'ruby-anything setup',
  'ruby-anything profile . -- node bench.mjs',
  'ruby-anything bridge . src/fuzzy.ts --batch fuzzyScore:text',
  'ruby-anything record ruby/fuzzy-rs',
  'ruby-anything build ruby/fuzzy-rs',
  'ruby-anything diff ruby/fuzzy-rs',
  'ruby-anything bench ruby/fuzzy-rs',
  'ruby-anything gate ruby/fuzzy-rs',
  'ruby-anything bridge . src/words.ts',
]
const JSON_LINES = ['{"fn":"wordCount","args":["a\\u00a0b"],"ok":1}']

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
