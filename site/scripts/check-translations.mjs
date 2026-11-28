// Check translated documentation against the English source without changing it.
import { readdir, readFile } from 'node:fs/promises'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { en } from '../lib/messages/en.ts'

const root = new URL('../pages/', import.meta.url)
async function markdownFiles(dir) {
  const result = []
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) result.push(...await markdownFiles(path))
    else if (entry.name.endsWith('.md')) result.push(path)
  }
  return result
}

const english = fileURLToPath(new URL('en/docs/', root))
const sources = await markdownFiles(english)
const locales = process.argv.slice(2)
if (!locales.length) {
  console.error('Usage: node scripts/check-translations.mjs <locale> [...]')
  process.exit(2)
}
let errors = 0
function compareShape(base, value, path, locale) {
  if (Array.isArray(base)) {
    if (!Array.isArray(value) || base.length !== value.length) {
      console.error(`${locale}: array mismatch at ${path}`)
      errors++
      return
    }
    base.forEach((item, i) => compareShape(item, value[i], `${path}[${i}]`, locale))
  } else if (base && typeof base === 'object') {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      console.error(`${locale}: object missing at ${path}`)
      errors++
      return
    }
    for (const key of Object.keys(base)) compareShape(base[key], value[key], `${path}.${key}`, locale)
    for (const key of Object.keys(value)) if (!(key in base)) {
      console.error(`${locale}: extra key ${path}.${key}`)
      errors++
    }
  } else if (typeof base !== typeof value) {
    console.error(`${locale}: missing or invalid ${path}`)
    errors++
  }
}
for (const locale of locales) {
  try {
    const messages = JSON.parse(await readFile(new URL(`../lib/messages/${locale}.json`, import.meta.url), 'utf8'))
    compareShape(en, messages, 'messages', locale)
  } catch (error) {
    console.error(`${locale}: cannot read messages: ${error.message}`)
    errors++
  }
  const target = fileURLToPath(new URL(`${locale}/docs/`, root))
  let count = 0
  for (const source of sources) {
    const name = relative(english, source)
    let translated
    try { translated = await readFile(join(target, name), 'utf8') } catch {
      console.error(`${locale}: missing ${name}`)
      errors++
      continue
    }
    count++
    const original = await readFile(source, 'utf8')
    const fences = text => [...text.matchAll(/^```[^\n]*\n[\s\S]*?^```\s*$/gm)].map(m => m[0].replace(/\r/g, ''))
    if (JSON.stringify(fences(original)) !== JSON.stringify(fences(translated))) {
      console.error(`${locale}: code fences differ in ${name}`)
      errors++
    }
    const headings = text => [...text.matchAll(/^#{1,6}\s/gm)].map(m => m[0].trim())
    if (JSON.stringify(headings(original)) !== JSON.stringify(headings(translated))) {
      console.error(`${locale}: heading structure differs in ${name}`)
      errors++
    }
    const links = text => [...text.matchAll(/\]\(([^\s)]+)(?:\s+[^)]*)?\)/g)]
      .map(m => m[1].replace(/^\/[a-z]{2}(?:-tw)?\/docs(?=\/|#|$)/, '/docs').split('#')[0])
    if (JSON.stringify(links(original)) !== JSON.stringify(links(translated))) {
      console.error(`${locale}: link targets differ in ${name}`)
      errors++
    }
    for (const match of translated.matchAll(/\]\((\/[^\s)]+)(?:\s+[^)]*)?\)/g)) {
      if (/^\/(?:[a-z]{2}(?:-tw)?\/)?docs(?:\/|#|$)/.test(match[1]) &&
          !match[1].startsWith(`/${locale}/docs`)) {
        console.error(`${locale}: docs link points to another locale in ${name}: ${match[1]}`)
        errors++
      }
    }
  }
  console.log(`${locale}: ${count}/${sources.length} pages present`)
}
if (errors) process.exitCode = 1
