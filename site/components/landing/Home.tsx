import { REPO_URL } from '../../lib/site'
import { messages, withLocale } from '../../lib/i18n'
import Rich from '../Rich'
import Hl from '../Hl'
import './landing.css'

const STEP_CMDS = ['app record', 'front-door', 'diff, gate', 'app lift']

const HOW_DOCS = [
  [['Record and replay', '/docs/whole-apps/record-replay'], ['Record a function', '/docs/concepts/record']],
  [['Front door and wire', '/docs/whole-apps/front-door'], ['Frontend', '/docs/whole-apps/frontend']],
  [['Diff', '/docs/concepts/diff'], ['Gate', '/docs/concepts/gate']],
  [['Lift', '/docs/whole-apps/lift'], ['Port a whole app', '/docs/whole-apps/overview']],
]

function Head({ id, title, desc, locale, dark }: { id: string; title: string; desc: string; locale: string; dark?: boolean }) {
  const cut = /^(.+?[.。!?])\s*([\s\S]+)$/.exec(desc)
  const short = !!cut && cut[1].length <= 34 && !cut[1].includes('`')
  const lead = short && cut ? cut[1] : ''
  const rest = short && cut ? cut[2] : desc
  return (
    <div className={`section-head${dark ? ' on-dark' : ''}`}>
      <h2 id={id} className="section-title">
        {title}
        {lead && (
          <>
            {/[.。!?]$/.test(title) ? ' ' : /[\u3040-\u30ff\u4e00-\u9fff]/.test(title) ? '。' : '. '}
            <span className="soft">{lead}</span>
          </>
        )}
      </h2>
      <p className="section-desc">
        <Rich text={rest} locale={locale} />
      </p>
    </div>
  )
}

const LANGS = [
  'TypeScript', 'JavaScript', 'Python', 'Go', 'Java / Spring Boot', 'Kotlin', 'C#', 'PHP', 'Rust', 'Swift',
] as const


export default function Home({ hero, install, locale = 'en' }: { hero: React.ReactNode; install: React.ReactNode; locale?: string }) {
  const m = messages(locale).home
  const L = (p: string) => withLocale(p, locale)
  return (
    <div className="home">
      {hero}
      <div className="wrap">
        <dl className="ledger">
          {m.stats.map((x) => (
            <div key={x.k} className="ledger-row">
              <dt>
                {x.v}
                {x.unit && <small>{x.unit}</small>}
              </dt>
              <dd>{x.k}</dd>
            </div>
          ))}
        </dl>
      </div>

      <section className="section dark-band" aria-labelledby="install-title">
        <div className="wrap">
          <Head id="install-title" title={m.installTitle} desc={m.installDesc} locale={locale} dark />
          <ol className="install-steps">
            {m.installSteps.map((st, i) => (
              <li key={st.title}>
                <span className="n">{String(i + 1).padStart(2, '0')}</span>
                <h3>{st.title}</h3>
                {i === 0 ? <div className="install">{install}</div> : null}
                <p>
                  <Rich text={st.text} />
                </p>
              </li>
            ))}
          </ol>
          <div className="cmd-table">
            {m.commands.map((c) => (
              <div key={c.cmd} className="cmd-row">
                <code>{c.cmd}</code>
                <span className={`chip c-${c.tag.toLowerCase()}`}>{c.tag}</span>
                <span className="cmd-text">{c.text}</span>
              </div>
            ))}
          </div>
          <p className="note">
            <Rich text={m.installNote} />
          </p>
        </div>
      </section>

      <section className="section" aria-labelledby="loop-title">
        <div className="wrap">
          <Head id="loop-title" title={m.loopTitle} desc={m.loopDesc} locale={locale} />
          <div className="how">
            {m.steps.map((_, i) => (
              <input key={i} type="radio" name="ra-steps" id={`ra-step-${i}`} className="how-radio" defaultChecked={i === 0} />
            ))}
            <div className="how-tabs">
              {m.howTabs.map((t, i) => (
                <label key={t} htmlFor={`ra-step-${i}`} className={`how-tab ra-st-${i}`}>
                  <span className="n">{String(i + 1).padStart(2, '0')}</span>
                  {t}
                </label>
              ))}
            </div>
            <div className="how-panel">
              <div className="how-canvas">
                <div className="how-flow">
                  <div className="how-node">
                    <b>{m.howYourCode}</b>
                    <span>{m.howYourCodeSub}</span>
                  </div>
                  <div className="how-link" aria-hidden />
                  <div className="how-node core">
                    <div className="how-swap">
                      {m.steps.map((_, i) => (
                        <div key={i} className={`ra-sv-${i}`}>
                          <b>
                            <span className="ruby">Rails</span> Anything <code>{STEP_CMDS[i]}</code>
                          </b>
                          <ul>
                            {m.howBullets[i].map((x) => (
                              <li key={x}>{x}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="how-link" aria-hidden />
                  <div className="how-node">
                    <b>{m.howPort}</b>
                    <span>{m.howPortSub}</span>
                  </div>
                </div>
                <div className="how-example how-swap">
                  {m.steps.map((_, i) => (
                    <code key={i} className={`ra-sv-${i}`}>
                      <Hl code={m.howExample[i]} />
                    </code>
                  ))}
                </div>
              </div>
              <div className="how-aside how-swap">
                {m.steps.map((s, i) => (
                  <aside key={i} className={`ra-sv-${i}`}>
                    <h3>{s.title}</h3>
                    <p>
                      <Rich text={s.text} />
                    </p>
                    <div className="how-docs-label">{m.howDocs}</div>
                    <ul className="how-docs">
                      {HOW_DOCS[i].map(([t, href]) => (
                        <li key={href}>
                          <a href={L(href)}>{t}</a>
                        </li>
                      ))}
                    </ul>
                  </aside>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="demo-title">
        <div className="wrap">
          <Head id="demo-title" title={m.demoTitle} desc={m.demoDesc} locale={locale} />
          <div className="panel">
            <div className="titlebar">
              <span>~/shop</span>
            </div>
            <div className="split">
              <div>
                <pre>
                  <span className="c">{m.demoComments.record}</span>
                  {'\n'}
                  <span className="p">$</span> <Hl code="rails-anything app record . --http --effect-env SMTP_HOST=smtp_host -- npm start" />{'\n'}
                  <span className="p">$</span> <Hl code="rails-anything app front-door ." />{'\n'}
                  <span className="c">{m.demoComments.port}</span>
                  {'\n'}
                  <span className="p">$</span> <Hl code="rails-anything app wire . checkout" />{'\n'}
                  <span className="p">$</span> <Hl code="rails-anything app replay ." />{'\n'}
                  <span className="p">$</span> <Hl code="rails-anything gate . --app" />
                </pre>
              </div>
              <div>
                <pre>
                  <span className="c">{m.demoComments.first}</span>
                  {'\n'}
                  {m.demoComments.matchLine}
                  {'\n'}
                  <span className="bad">- POST /checkout: expected 1 email to buyer@example.test, got 0</span>
                  {'\n\n'}
                  <span className="c">{m.demoComments.why}</span>
                  {'\n\n'}
                  <span className="ok">{m.demoComments.fixed}</span>
                </pre>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="langs-title">
        <div className="wrap">
          <Head id="langs-title" title={m.langsTitle} desc={m.langsDesc} locale={locale} />
          <ul className="langs">
            {LANGS.map((l) => (
              <li key={l}>
                <a href={`${REPO_URL}#quick-start`} className="lang">
                  <span className="lang-top">
                    <span className="badge">{m.source}</span>
                  </span>
                  <span className="name">{l}</span>
                  <span className="bridge">to Rails 8</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>


      <section className="cta" aria-labelledby="cta-title">
        <div className="wrap">
          <h2 id="cta-title">
            {m.ctaTitle1} <span className="soft">{m.ctaTitle2}</span>
          </h2>
          <p>{m.ctaSub}</p>
          <div className="cta-actions">
            <a className="btn btn-light" href={L('/docs/introduction/quick-start')}>
              {messages(locale).hero.cta}
            </a>
            <a className="btn btn-ghost" href={L('/docs/introduction/what-is-rails-anything')}>
              {m.ctaDocs}
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
