import { messages, withLocale } from './i18n'

export interface NavItem {
  title: string
  path: string
}

export interface NavGroup {
  key: string
  title: string
  items: NavItem[]
}

export const docsNav: NavGroup[] = [
  {
    key: 'introduction',
    title: 'Introduction',
    items: [
      { title: 'What is Rails Anything', path: '/docs/introduction/what-is-rails-anything' },
      { title: 'Quick start', path: '/docs/introduction/quick-start' },
      { title: 'Install', path: '/docs/introduction/install' },
      { title: 'Set up your agent', path: '/docs/introduction/agents' },
      { title: 'Doctor', path: '/docs/introduction/doctor' },
    ],
  },
  {
    key: 'concepts',
    title: 'Concepts',
    items: [
      { title: 'The loop', path: '/docs/concepts/the-loop' },
      { title: 'Analyze', path: '/docs/concepts/analyze' },
      { title: 'Bridge', path: '/docs/concepts/bridge' },
      { title: 'Record', path: '/docs/concepts/record' },
      { title: 'Diff, known diffs and drift', path: '/docs/concepts/diff' },
      { title: 'Gate', path: '/docs/concepts/gate' },
      { title: 'Rules', path: '/docs/concepts/rules' },
      { title: "What it can't catch", path: '/docs/concepts/limits' },
    ],
  },
  {
    key: 'wholeApps',
    title: 'Whole apps',
    items: [
      { title: 'Port a whole app', path: '/docs/whole-apps/overview' },
      { title: 'Record and replay', path: '/docs/whole-apps/record-replay' },
      { title: 'Front door and wire', path: '/docs/whole-apps/front-door' },
      { title: 'Frontend', path: '/docs/whole-apps/frontend' },
      { title: 'Lift and cut-over', path: '/docs/whole-apps/lift' },
    ],
  },
  {
    key: 'languages',
    title: 'Languages',
    items: [
      { title: 'Overview', path: '/docs/languages/overview' },
      { title: 'TypeScript and JavaScript', path: '/docs/languages/typescript' },
      { title: 'Python', path: '/docs/languages/python' },
      { title: 'Go', path: '/docs/languages/go' },
      { title: 'Java and Spring Boot', path: '/docs/languages/java' },
      { title: 'Kotlin', path: '/docs/languages/kotlin' },
      { title: 'C# and ASP.NET Core', path: '/docs/languages/csharp' },
      { title: 'PHP and Laravel', path: '/docs/languages/php' },
      { title: 'Rust', path: '/docs/languages/rust' },
      { title: 'Swift', path: '/docs/languages/swift' },
    ],
  },
  {
    key: 'reference',
    title: 'Reference',
    items: [
      { title: 'CLI', path: '/docs/reference/cli' },
      { title: 'MCP tools', path: '/docs/reference/mcp-tools' },
      { title: 'CI', path: '/docs/reference/ci' },
    ],
  },
  {
    key: 'project',
    title: 'Project',
    items: [
      { title: 'FAQ', path: '/docs/project/faq' },
      { title: 'Contributing', path: '/docs/project/contributing' },
    ],
  },
]

export const allDocs: NavItem[] = docsNav.flatMap((g) => g.items)

export function groupOf(path: string): NavGroup | undefined {
  return docsNav.find((g) => g.items.some((i) => i.path === path))
}

export function pagerFor(path: string): { prev?: NavItem; next?: NavItem } {
  const i = allDocs.findIndex((d) => d.path === path)
  if (i === -1) return {}
  return { prev: allDocs[i - 1], next: allDocs[i + 1] }
}

export function publicPath(path: string): string {
  const p = path.replace(/\/+$/, '').replace(/^\/en(?=\/|$)/, '')
  return p === '' ? '/' : p
}

export function localizedNav(locale: string): NavGroup[] {
  const m = messages(locale).nav
  return docsNav.map((g) => ({
    key: g.key,
    title: (m.groups as Record<string, string>)[g.key] ?? g.title,
    items: g.items.map((i) => ({ title: m.items[i.path] ?? i.title, path: withLocale(i.path, locale) })),
  }))
}
