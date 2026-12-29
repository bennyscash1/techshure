import { useEffect, useId, useRef, type KeyboardEvent } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Contact } from '../components/Contact';
import { OfferBlock, PriceScaleNote, SectionHead, TechCard } from '../components/Blocks';
import { money, PHONE_PACKAGE } from '../data/prices';
import { BidiText } from '../components/BidiText';
import { openChat } from '../components/ChatWidget';
import { Icon } from '../components/Icon';
import { SplitWords, TiltCard, useSpotlight } from '../components/Motion';
import { Tabs, type TabDef } from '../components/Tabs';
import { CONTACT, DEMO_PHONE } from '../data/site';
import { getSolution, getSolutions, type PhoneTab, type PhoneTabs, type Solution } from '../data/solutions';
import { useLang } from '../i18n';
import { useSeo } from '../i18n/seo';

export default function SolutionPage() {
  const { slug } = useParams();
  const { lang, t } = useLang();
  const solution = getSolution(lang, slug);
  useSeo(
    solution?.metaTitle ?? t.meta.solutionNotFoundTitle,
    solution?.metaDescription ?? t.meta.notFoundDescription,
    Boolean(solution),
  );
  return solution ? <SolutionView key={solution.slug} s={solution} /> : <SolutionNotFound />;
}

function Breadcrumbs({ current }: { current: string }) {
  const { t, lp } = useLang();
  return (
    <nav className="crumbs" aria-label={t.a11y.breadcrumbs}>
      <ol>
        <li><Link to={lp('/')}>{t.nav.home}</Link></li>
        <li><Link to={lp('/solutions')}>{t.solutionPage.sectionName}</Link></li>
        <li aria-current="page">{current}</li>
      </ol>
    </nav>
  );
}

function SolutionView({ s }: { s: Solution }) {
  const { lang, t, lp } = useLang();
  const c = t.solutionPage;
  const featuresRef = useSpotlight<HTMLUListElement>();
  const fitRef = useSpotlight<HTMLUListElement>();
  const relatedRef = useSpotlight<HTMLUListElement>();
  // Phone answering has its own body: two tabs (key-press menu, smart bot) inside the hero copy.
  const phone = s.phoneTabs;
  const related = s.related.map((r) => getSolutions(lang).find((x) => x.slug === r)).filter((x): x is Solution => Boolean(x));

  const tabs: TabDef[] = [
    {
      id: 'overview',
      label: c.tabOverview,
      icon: 'file',
      content: (
        <div className="sol-overview">
          <div className="sol-overview-text">
            {s.overview.intro.map((p) => (
              <p key={p} className="lead">{p}</p>
            ))}
          </div>
          <div className="compare">
            <div className="compare-col compare-col--before">
              <h3>{c.before}</h3>
              <ul>
                {s.overview.before.map((b) => (
                  <li key={b}><Icon name="close" size={18} strokeWidth={2.5} /> {b}</li>
                ))}
              </ul>
            </div>
            <div className="compare-col compare-col--after">
              <h3>{c.after}</h3>
              <ul>
                {s.overview.after.map((a) => (
                  <li key={a}><Icon name="check" size={18} strokeWidth={3} /> {a}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'features',
      label: c.tabFeatures,
      icon: 'check',
      content: (
        <>
          <ul className="feature-grid spot-grid" ref={featuresRef}>
            {s.features.map((f) => (
              <li key={f.title} className="card">
                <span className="card-icon"><Icon name={f.icon} size={24} /></span>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </li>
            ))}
          </ul>
          <p className="price-note">
            <Icon name="file" size={18} />
            <span>
              {s.scopeNote ?? (s.price
                ? c.scopeModules
                : c.scopeCall)}
              {!s.scopeNote && (
                <>
                  {' '}
                  <Link to={lp(s.modulesLink)}>{c.scopeLink}</Link>
                </>
              )}
            </span>
          </p>
        </>
      ),
    },
    {
      id: 'process',
      label: c.tabProcess,
      icon: 'route',
      content: (
        <ol className="steps">
          {s.steps.map((st, i) => (
            <li key={st.title} className="step">
              <span className="step-num" aria-hidden="true">{i + 1}</span>
              <div>
                <h3>{st.title}</h3>
                <p>{st.text}</p>
              </div>
            </li>
          ))}
        </ol>
      ),
    },
    {
      id: 'fit',
      label: c.tabFit,
      icon: 'users',
      content: (
        <>
          <p className="lead panel-lead">
            {c.fitLead}
          </p>
          <ul className="usecase-grid spot-grid" ref={fitRef}>
            {s.useCases.map((u) => (
              <li key={u.who} className="card usecase">
                <span className="card-icon card-icon--gold"><Icon name={u.icon} size={24} /></span>
                <h3>{u.who}</h3>
                <p>{u.text}</p>
              </li>
            ))}
          </ul>
          <p className="callout">
            <Icon name="chat" size={20} />
            <span>
              {c.fitCallout}
            </span>
          </p>
        </>
      ),
    },
    {
      id: 'integrations',
      label: c.tabIntegrations,
      icon: 'sync',
      content: (
        <>
          <p className="lead panel-lead">
            {c.integrationsLead}
          </p>
          <ul className="integration-grid">
            {s.integrations.map((it) => (
              <li key={it.title}>
                {it.to ? (
                  <Link to={lp(it.to)} className="integration">
                    <span className="card-icon"><Icon name={it.icon} size={22} /></span>
                    <span className="integration-copy">
                      <strong>{it.title}</strong>
                      <span>{it.text}</span>
                    </span>
                    <Icon name="arrow" size={18} className="integration-arrow" />
                  </Link>
                ) : (
                  <div className="integration">
                    <span className="card-icon"><Icon name={it.icon} size={22} /></span>
                    <span className="integration-copy">
                      <strong>{it.title}</strong>
                      <span>{it.text}</span>
                    </span>
                  </div>
                )}
              </li>
            ))}
          </ul>
          <p className="center-link">
            <Link to={lp('/modules')} className="text-link">{c.allModules} <Icon name="arrow" size={16} /></Link>
          </p>
        </>
      ),
    },
    {
      id: 'faq',
      label: c.tabFaq,
      icon: 'list',
      content: (
        <div className="faq">
          {s.faq.map((f, i) => (
            <details key={f.q} className="faq-item" open={i === 0}>
              <summary>
                <span>{f.q}</span>
                <Icon name="plus" size={20} strokeWidth={2.5} className="faq-icon" />
              </summary>
              <div className="faq-a">
                <p>{f.a}</p>
              </div>
            </details>
          ))}
        </div>
      ),
    },
  ];

  return (
    <>
      <section className="sol-hero">
        <div className="hero-mesh" aria-hidden="true"><span /><span /><span /></div>
        <div className="container">
          <Breadcrumbs current={s.shortTitle} />
          <div className="sol-hero-grid">
            <div className={`hero-copy${s.category ? ' has-kicker' : ''}`}>
              {s.category && <span className="kicker kicker--gold">{s.category}</span>}
              <h1 aria-label={s.title}>
                <SplitWords text={s.title} />
              </h1>
              {phone ? (
                <PhoneSwitch p={phone} scale={s.priceScale} />
              ) : (
                <>
                  <p className="sol-tagline">{s.tagline}</p>
                  <p className="hero-lead"><BidiText text={s.pitch} /></p>
                  <ul className="ticks sol-benefits">
                    {s.benefits.map((b) => (
                      <li key={b}><Icon name="check" size={18} strokeWidth={3} /> {b}</li>
                    ))}
                  </ul>
                  <div className="sol-hero-foot">
                    {s.offer ? (
                      <a href="#offer" className="launch-badge">
                        <Icon name="coins" size={18} /> {c.offerBadge} <span dir="ltr">{s.offer.price}</span>
                      </a>
                    ) : (
                      // Two parts: the badge may wrap only between the label and the amount, never inside the amount.
                      <span className="launch-badge launch-badge--split">
                        <span className="launch-badge-label">
                          <Icon name="bell" size={18} /> {c.launchBadge}
                          {s.price && (
                            <>
                              {s.priceTag && <>, {midSentence(s.priceTag, lang)}</>}:
                            </>
                          )}
                        </span>
                        {s.price && (
                          <span className="launch-badge-amount">
                            <span className="ltr-chunk">{money(s.price.monthly, lang)}</span>{' '}
                            {s.price.minutes ? c.perMonthMinutes(s.price.minutes) : c.perMonth}
                          </span>
                        )}
                      </span>
                    )}
                    {s.price?.setup !== undefined && (
                      <p className="price-setup">
                        {c.setupFree}: <span className="ltr-chunk">{money(s.price.setup, lang)}</span>
                      </p>
                    )}
                    {s.price && s.priceFine && <p className="price-fine">{s.priceFine}</p>}
                    <PriceScaleNote className="sol-addon-note" text={s.priceScale} />
                    {s.addonNote && (
                      <p className="sol-addon-note">
                        {s.addonNote} <Link to={lp('/modules#addons')}>{c.addonsLink}</Link>
                      </p>
                    )}
                    <div className="hero-actions">
                      <a href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn btn-accent btn-lg">
                        <Icon name="chat" size={20} /> {c.talk}
                      </a>
                      <button type="button" className="btn btn-ghost btn-lg" onClick={openChat}>
                        <Icon name="bot" size={20} /> {c.askHezki}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
            <TiltCard className="sol-hero-art">
              <img src={s.image} alt={s.imageAlt} width={1200} height={896} loading="eager" decoding="async" />
            </TiltCard>
          </div>
        </div>
      </section>

      {phone && <PhoneFit fit={phone.fit} />}
      {phone && <DemoCall />}

      {!phone && (
        <>
          <section className="section section--tight">
            <div className="container">
              <ul className="sol-strip">
                {s.highlights.map((h) => (
                  <li key={h.value} className="sol-stat">
                    <span className="card-icon"><Icon name={h.icon} size={22} /></span>
                    <span className="sol-stat-copy">
                      <strong>{h.value}</strong>
                      <span>{h.label}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {s.offer && (
            <section className="section section--tight" id="offer">
              <div className="container">
                <SectionHead kicker={c.offerKicker} title={c.offerTitle} center>
                  {c.offerLead}
                </SectionHead>
                <OfferBlock offer={s.offer} />
              </div>
            </section>
          )}

          <section className="section sol-details" id="details">
            <div className="container">
              <SectionHead kicker={s.shortTitle} title={c.detailsTitle} center>
                {c.detailsLead}
              </SectionHead>
              <Tabs tabs={tabs} label={c.tabsLabel(s.shortTitle)} />
            </div>
          </section>

          <section className="section section--tight">
            <div className="container">
              <div className="cta-band sol-cta">
                <div>
                  <h2>{c.ctaTitle}</h2>
                  <p>{c.ctaText}</p>
                </div>
                <div className="sol-cta-actions">
                  <a href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn btn-accent">
                    <Icon name="chat" size={18} /> {c.talk}
                  </a>
                  <button type="button" className="btn btn-light" onClick={openChat}>
                    <Icon name="bot" size={18} /> {c.ctaChat}
                  </button>
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {related.length > 0 && (
        <section className="section section--sand">
          <div className="container">
            <SectionHead kicker={c.relatedKicker} title={c.relatedTitle}>
              {c.relatedLead}
            </SectionHead>
            <ul className="tech-grid spot-grid" ref={relatedRef}>
              {related.map((r) => (
                <TechCard key={r.slug} solution={r} />
              ))}
            </ul>
            <p className="center-link">
              <Link to={lp('/solutions')} className="text-link">{c.allSolutions} <Icon name="arrow" size={16} /></Link>
            </p>
          </div>
        </section>
      )}

      <Contact
        title={c.contactTitle(s.shortTitle)}
        sub={c.contactSub}
        defaultService={s.service}
      />
    </>
  );
}

/** A label used mid-sentence in English starts lowercase ("..., key-press menu:"); Hebrew has no case. */
function midSentence(label: string, lang: string) {
  return lang === 'en' ? label.charAt(0).toLowerCase() + label.slice(1) : label;
}

type PhoneTabId = 'ivr' | 'ai';
const PHONE_TAB_IDS: PhoneTabId[] = ['ivr', 'ai'];
/** Old ?tab= values that meant the AI phone bot. Every other old or unknown value (overview, features, process, fit, integrations, faq...) opens the key-press menu. */
const AI_TAB_ALIASES = new Set(['ai', 'bot', 'ai-bot', 'smart', 'smart-bot', 'voice', 'agent']);
const phoneTabFrom = (v: string | null): PhoneTabId => (v && AI_TAB_ALIASES.has(v.toLowerCase()) ? 'ai' : 'ivr');

/**
 * Phone answering: a two-option segmented switch (key-press menu, smart bot) with one panel each.
 * WAI-ARIA tabs, automatic activation, arrow keys follow the page direction. Deep link: ?tab=ivr | ?tab=ai.
 * Both panels share one grid cell, so the block keeps the height of the taller one and switching never moves the page.
 */
function PhoneSwitch({ p, scale }: { p: PhoneTabs; scale?: string }) {
  const [params, setParams] = useSearchParams();
  const raw = params.get('tab');
  const active = phoneTabFrom(raw);
  const base = useId().replace(/:/g, '');
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  // Old links (?tab=fit, ?tab=faq...) are rewritten to the tab they now open, without a history entry.
  useEffect(() => {
    if (raw === null || raw === active) return;
    const next = new URLSearchParams(params);
    next.set('tab', active);
    setParams(next, { replace: true, preventScrollReset: true });
  }, [raw, active, params, setParams]);

  function select(id: PhoneTabId, focus = false) {
    if (focus) refs.current[PHONE_TAB_IDS.indexOf(id)]?.focus({ preventScroll: true });
    if (id === active && raw === id) return;
    const next = new URLSearchParams(params);
    next.set('tab', id);
    setParams(next, { replace: true, preventScrollReset: true });
  }

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    // In RTL (Hebrew) the next tab sits to the left, in LTR (English) to the right.
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    const n = PHONE_TAB_IDS.length;
    let to = -1;
    if (e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) to = (i + 1) % n;
    else if (e.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) to = (i - 1 + n) % n;
    else if (e.key === 'Home') to = 0;
    else if (e.key === 'End') to = n - 1;
    if (to < 0) return;
    e.preventDefault();
    select(PHONE_TAB_IDS[to], true);
  }

  return (
    <div className="phone-tabs">
      <div className="phone-switch" role="tablist" aria-label={p.listLabel}>
        {PHONE_TAB_IDS.map((id, i) => {
          const tab = p[id];
          const selected = id === active;
          return (
            <button
              key={id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${base}-tab-${id}`}
              aria-selected={selected}
              aria-controls={`${base}-panel-${id}`}
              tabIndex={selected ? 0 : -1}
              className={`phone-switch-tab${selected ? ' is-active' : ''}`}
              onClick={() => select(id)}
              onKeyDown={(e) => onKeyDown(e, i)}
            >
              <span className="phone-switch-label">{tab.label}</span>
              <span className="phone-switch-sub">{tab.sub}</span>
            </button>
          );
        })}
      </div>
      <div className="phone-panels">
        {PHONE_TAB_IDS.map((id) => (
          <div
            key={id}
            role="tabpanel"
            id={`${base}-panel-${id}`}
            aria-labelledby={`${base}-tab-${id}`}
            tabIndex={id === active ? 0 : -1}
            className={`phone-panel phone-panel--${id}${id === active ? ' is-active' : ''}`}
          >
            <PhonePanel tab={p[id]} p={p} scale={scale} />
          </div>
        ))}
      </div>
    </div>
  );
}

/** One tab: a short description, the price card (same layout for both), the trial line (smart bot), one button, then how it works and a sample call. */
function PhonePanel({ tab, p, scale }: { tab: PhoneTab; p: PhoneTabs; scale?: string }) {
  const { lang, t } = useLang();
  const c = t.solutionPage;
  return (
    <>
      <p className="phone-panel-text">{tab.text}</p>
      <div className="phone-price">
        <dl className="phone-price-rows">
          <div className="phone-price-row">
            <dt>{p.setupLabel}</dt>
            <dd><span className="phone-price-amount ltr-chunk">{money(PHONE_PACKAGE.setup, lang)}</span></dd>
          </div>
          <div className="phone-price-row">
            <dt>{p.packLabel}</dt>
            <dd>
              <span className="phone-price-amount ltr-chunk">{money(PHONE_PACKAGE.monthly, lang)}</span>{' '}
              <span className="phone-price-per">{c.perMonthMinutes(PHONE_PACKAGE.minutes)}</span>
            </dd>
          </div>
        </dl>
        {tab.fine && <p className="phone-price-fine">{tab.fine}</p>}
        {scale && <p className="phone-price-note">{scale}</p>}
      </div>
      {tab.trial && <p className="phone-trial">{tab.trial}</p>}
      <a href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn btn-accent phone-cta">
        <Icon name="chat" size={18} /> {c.talk}
      </a>
      <div className="phone-how">
        <h2 className="phone-how-title">{p.howTitle}</h2>
        <ul className="phone-how-list">
          {tab.how.map((h) => (
            <li key={h.title} className="phone-how-item">
              <span className="card-icon"><Icon name={h.icon} size={20} /></span>
              <span className="phone-how-copy">
                <strong>{h.title}</strong>
                <span><NoWrapNumbers text={h.text} /></span>
              </span>
            </li>
          ))}
        </ul>
        <figure className="phone-example">
          <figcaption className="phone-example-title">{p.exampleTitle}</figcaption>
          <ol className="phone-example-lines">
            {tab.example.map((l, i) => (
              <li key={i} className={`phone-line phone-line--${l.who}`}>
                <span className="phone-line-who">{l.label}</span>
                {l.who === 'key' ? (
                  <span className="phone-line-key" dir="ltr">{l.text}</span>
                ) : (
                  <span className="phone-line-text"><NoWrapNumbers text={l.text} /></span>
                )}
              </li>
            ))}
          </ol>
        </figure>
      </div>
    </>
  );
}

/** Keeps every number (with what is glued to it, like "ב-16:00." or "4:00 PM") on one line. */
const NUMBER_CHUNK = /\S*\d\S*(?: [AP]M\S*)?/g;
function NoWrapNumbers({ text }: { text: string }) {
  const parts: (string | JSX.Element)[] = [];
  let last = 0;
  for (const m of text.matchAll(NUMBER_CHUNK)) {
    const at = m.index ?? 0;
    parts.push(text.slice(last, at), <span key={at} className="nowrap">{m[0]}</span>);
    last = at + m[0].length;
  }
  parts.push(text.slice(last));
  return <>{parts}</>;
}

/** Shared, once, between the tabs and the demo call: when each option fits. */
function PhoneFit({ fit }: { fit: PhoneTabs['fit'] }) {
  return (
    <section className="section section--tight phone-fit">
      <div className="container">
        <div className="phone-fit-box">
          <h2 className="phone-fit-title">{fit.title}</h2>
          <ul className="phone-fit-list">
            {fit.items.map((f) => (
              <li key={f.label} className="phone-fit-item">
                <strong className="phone-fit-label">{f.label}</strong>
                <p>{f.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** Live demo of the phone bot, once, right under the phone tabs. Renders nothing unless DEMO_PHONE in src/data/site.ts has a display and tel value. */
function DemoCall() {
  const { t } = useLang();
  const c = t.solutionPage;
  if (!DEMO_PHONE.display || !DEMO_PHONE.tel) return null;
  return (
    <section className="section section--tight">
      <div className="container">
        <div className="demo-call">
          <h2>{c.demoTitle}</h2>
          <p>{c.demoText}</p>
          <a href={`tel:${DEMO_PHONE.tel}`} className="demo-call-link" aria-label={`${c.demoCall} ${DEMO_PHONE.display}`}>
            <span className="demo-call-label"><Icon name="phone" size={20} /> {c.demoCall}</span>
            <span className="demo-call-number" dir="ltr">{DEMO_PHONE.display}</span>
          </a>
        </div>
      </div>
    </section>
  );
}

function SolutionNotFound() {
  const { lang, t, lp } = useLang();
  const c = t.solutionPage;
  const gridRef = useSpotlight<HTMLUListElement>();
  return (
    <section className="section">
      <div className="container">
        <div className="container--narrow not-found sol-not-found">
          <span className="kicker">{c.sectionName}</span>
          <h1>{c.notFoundTitle}</h1>
          <p className="lead">{c.notFoundLead}</p>
        </div>
        <ul className="tech-grid spot-grid" ref={gridRef}>
          {getSolutions(lang).map((s) => (
            <TechCard key={s.slug} solution={s} />
          ))}
        </ul>
        <p className="center-link">
          <Link to={lp('/solutions')} className="btn btn-primary btn-lg">{c.notFoundBack}</Link>
        </p>
      </div>
    </section>
  );
}
