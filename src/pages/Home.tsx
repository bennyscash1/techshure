import { Link } from 'react-router-dom';
import { Contact } from '../components/Contact';
import { HeroOrder } from '../components/HeroOrder';
import { getSolutions, solutionPath } from '../data/solutions';
import { useLang } from '../i18n';
import { useSeo } from '../i18n/seo';

/** The answer line with its opening word ("אצלנו" / "With us") in bold. */
function answer(text: string, lead: string) {
  if (!text.startsWith(lead)) return text;
  return (
    <>
      <b>{lead}</b>
      {text.slice(lead.length)}
    </>
  );
}

/** Shows the given brand names inside a sentence as plain LTR text (isolated, so the Hebrew order stays right). */
function withBrands(text: string, brands: string[]) {
  const parts = text.split(new RegExp(`(${brands.join('|')})`));
  return parts.map((part, i) =>
    brands.includes(part) ? (
      <span key={i} className="home-era-brand" dir="ltr">{part}</span>
    ) : (
      part
    ),
  );
}

// Change request 34: a calm, orderly home page. Hero, how we work, what we build, contact. Each idea once.
// The home sections skip the scroll reveal (no-reveal): few animations, nothing in the way of the text.
export default function Home() {
  const { t, lang, lp } = useLang();
  const h = t.home;
  useSeo(t.meta.homeTitle, t.meta.homeDescription);
  return (
    <>
      {/* 1. Hero (campaign line): two questions, the answer on a cyan pill, one short line, the button,
          then the Tech-shure robot turning tangled lines into 3 clean ones (HeroOrder). All centred. */}
      <section className="home-hero no-reveal">
        <div className="container home-hero-copy">
          {/* One h1, two questions: each span is its own line (display: block). The space between them keeps the
              text natural for screen readers and search engines. */}
          <h1>
            <span className="home-hero-line">{h.heroTitle[0]}</span>{' '}
            <span className="home-hero-line home-hero-line--strong">{h.heroTitle[1]}</span>
          </h1>
        </div>
        {/* The answer as a cyan pill that wraps only the text (campaign image), centred in the hero. */}
        <div className="home-hero-bar">
          <p>{h.heroBar}</p>
        </div>
        <div className="container home-hero-copy">
          <p className="home-hero-lead">{h.heroLead}</p>
          <Link to={{ hash: '#contact' }} className="btn btn-primary btn-lg">{h.talk}</Link>
        </div>
        <div className="container home-hero-media">
          <HeroOrder />
        </div>
      </section>

      {/* 2. How we work: three steps, in plain words. */}
      <section className="section home-steps no-reveal">
        <div className="container container--narrow">
          <h2>{h.stepsTitle}</h2>
          <ol className="steps">
            {h.steps.map((s, i) => (
              <li key={s.title}>
                <span className="steps-num" aria-hidden="true">{i + 1}</span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 2b. Then and now: free centred text (no cards, no icons), then the hero's cyan pill style. */}
      <section className="section home-era no-reveal" id="home-era">
        <div className="container home-era-inner">
          <h2 className="home-era-title">
            <span className="home-hero-line">{h.era.title[0]}</span>{' '}
            <span className="home-hero-line home-hero-line--strong">{h.era.title[1]}</span>
          </h2>
          <p className="home-era-text">{withBrands(h.era.p1, h.era.brands)}</p>
          <p className="home-era-text">{h.era.p2}</p>
        </div>
        <div className="home-hero-bar home-era-bar">
          <p>
            <span className="home-era-bar-line">{h.era.barLines[0]}</span>
            <span className="home-era-bar-line home-era-bar-line--sub">{h.era.barLines[1]}</span>
          </p>
        </div>
      </section>

      {/* 3. What we build: each row links to its page. The service name, the pain question, then our answer. */}
      <section className="section section--sand home-services no-reveal">
        <div className="container container--narrow">
          <h2>{h.servicesTitle}</h2>
          <ul className="services-list">
            {getSolutions(lang).map((s) => (
              <li key={s.slug}>
                <Link to={lp(solutionPath(s.slug))}>
                  <span className="services-label">{s.shortTitle}</span>
                  <span className="services-text">
                    <strong className="services-q">{h.services[s.slug].q}</strong>
                    <span className="services-a">{answer(h.services[s.slug].a, h.servicesLead)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link to={lp('/solutions')} className="services-more">{h.servicesMore}</Link>
        </div>
      </section>

      {/* 4. Contact: the target of the hero button. */}
      <Contact />
    </>
  );
}
