import { Link } from 'react-router-dom';
import { CONTACT, NAV } from '../data/site';
import { BLOG_UI } from '../blog/ui';
import { useLang } from '../i18n';
import { Brand } from './Blocks';

export function Footer() {
  const { lang, t, lp } = useLang();
  const info = t.contactInfo;
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-top">
          <div className="footer-brand">
            <Brand />
            <p>{t.footer.blurb}</p>
          </div>
          <nav aria-label={t.a11y.footerNav} className="footer-nav">
            {NAV.map((item) => (
              <Link key={item.key} to={lp(item.path)}>
                {t.nav[item.key]}
              </Link>
            ))}
            {lang === 'he' && <Link to="/blog">{BLOG_UI.nav}</Link>}
            <Link to={lp('/modules#terms')}>{t.nav.terms}</Link>
            <Link to={{ hash: '#contact' }}>{t.nav.contact}</Link>
          </nav>
          <div className="footer-contact">
            <a href={`mailto:${CONTACT.email}`} dir="ltr">{CONTACT.email}</a>
            <span className="footer-phone">{t.contact.office} <a href={`tel:${CONTACT.phoneTel}`} dir="ltr">{info.phone}</a></span>
            <span className="footer-phone">{t.contact.whatsapp} <a href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noopener noreferrer" dir="ltr">{info.whatsapp}</a></span>
            <span>{info.hours}</span>
          </div>
        </div>
        <div className="footer-bottom">
          <span dir="ltr">© Tech-shure {new Date().getFullYear()}</span>
          <span className="footer-legal">
            <a href="#">{t.footer.privacy}</a>
            <a href="#">{t.footer.accessibility}</a>
            <a href="#">{t.footer.terms}</a>
            <Link to={lp('/promotions')}>{lang === 'he' ? 'מבצעים והטבות' : 'Promotions and benefits'}</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
