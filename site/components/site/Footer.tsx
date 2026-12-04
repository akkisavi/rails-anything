import Logo from '../Logo'
import { REPO_URL } from '../../lib/site'
import { messages, withLocale } from '../../lib/i18n'

export default function Footer({ locale = 'en' }: { locale?: string }) {
  const ui = messages(locale).ui
  const L = (p: string) => withLocale(p, locale)
  const cols = [
    {
      title: ui.footerProduct,
      links: [
        [ui.quickStart, L('/docs/introduction/quick-start')],
        [ui.cliReference, L('/docs/reference/cli')],
        [ui.footerLanguages, L('/docs/languages/overview')],
        [ui.footerPorts, L('/docs/whole-apps/overview')],
      ],
    },
    {
      title: ui.footerProject,
      links: [
        [ui.status, L('/docs/project/faq')],
                [ui.footerDecisions, `${REPO_URL}/blob/master/docs/decisions.md`],
        [ui.issues, `${REPO_URL}/issues`],
      ],
    },
    {
      title: ui.footerCommunity,
      links: [
        ['GitHub', REPO_URL],
        ['npm', 'https://www.npmjs.com/package/rails-anything'],
      ],
    },
  ]
  return (
    <footer className="border-t border-line bg-bg text-fg">
      <div className="mx-auto w-full px-5 pt-14 pb-8 sm:px-8 lg:px-16 md:pt-20">
        <div className="grid gap-10 md:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]">
          <div className="max-w-xs space-y-4">
            <span className="text-base">
              <Logo size={28} />
            </span>
            <p className="text-[15px] leading-relaxed text-muted">{ui.footerTagline}</p>
          </div>
          {cols.map((c) => (
            <div key={c.title}>
              <div className="mb-4 text-sm font-semibold">{c.title}</div>
              <ul className="space-y-3 text-[15px] text-muted">
                {c.links.map(([label, href]) => (
                  <li key={href}>
                    <a className="hover:text-fg" href={href}>
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-14 flex flex-col gap-4 border-t border-line pt-6 text-sm text-muted md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span>© 2026 Rails Anything</span>
            <a href={`${REPO_URL}#license`} className="hover:text-fg">
              {ui.footerLicense}
            </a>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <a href="https://github.com/erkamyaman/rust-anything" className="hover:text-fg">
              Site design adapted from rust-anything by Erkam Yaman (MIT)
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
