import { useLang } from '../i18n';
import { useSeo } from '../i18n/seo';
import Promo11Terms from './Promo11Terms';

/** Page text per language. The layout is the same in both languages. */
const TEXT = {
  he: {
    seoTitle: 'מבצעים והטבות | Tech-Shure',
    seoDescription: 'מבצעים והטבות של Tech-Shure.',
    title: 'מבצעים והטבות',
    offer2Label: 'מבצע 2',
    offer2Lines: ['לא התייעלת?', 'לא שילמת'],
    offer2Body: 'אם המערכת לא חסכה לכם זמן, לא משלמים.',
    offer2Fine:
      'ייעול נמדד בכל פעולה שהמערכת ביצעה במקומכם, כמו שיחה שנענתה, הודעה שנשלחה ללקוח, תור שנקבע או פנייה שתועדה אוטומטית. מספיקה פעולה אחת כזו כדי שהמערכת נחשבת כמייעלת.',
  },
  en: {
    seoTitle: 'Promotions and benefits | Tech-Shure',
    seoDescription: 'Promotions and benefits from Tech-Shure.',
    title: 'Promotions and benefits',
    offer2Label: 'Offer 2',
    offer2Lines: ["Didn't save time?", "You don't pay"],
    offer2Body: "If the system didn't save you time, you don't pay.",
    offer2Fine:
      'Efficiency is measured by every action the system performed for you, such as a call that was answered, a message sent to a customer, an appointment that was booked or an inquiry that was logged automatically. One such action is enough for the system to count as saving you time.',
  },
} as const;

/**
 * /promotions (Hebrew) and /en/promotions (English): noindex, not in the sitemap.
 * /promo-11 and /en/promo-11 redirect here. Offer 1 is the Promo 11 terms, offer 2 the efficiency offer.
 */
export default function Promotions() {
  const { lang, dir } = useLang();
  const text = TEXT[lang];
  useSeo(text.seoTitle, text.seoDescription, false, { alternates: false });

  return (
    <section className="section promotions" dir={dir} lang={lang}>
      <div className="container container--narrow">
        <h1 className="promotions-title">{text.title}</h1>

        <div className="promotions-list">
          <Promo11Terms lang={lang} />

          <article className="promo-offer promo-offer--efficiency" aria-labelledby="promo-efficiency-title">
            <p className="promo-offer-label">{text.offer2Label}</p>
            <div className="home-hero-bar promo-offer-bar">
              <h2 id="promo-efficiency-title">
                <span className="promo-offer-bar-line">{text.offer2Lines[0]}</span>
                <span className="promo-offer-bar-line">{text.offer2Lines[1]}</span>
              </h2>
            </div>
            <p className="promo-offer-body">{text.offer2Body}</p>
            <p className="promo-offer-fine">{text.offer2Fine}</p>
          </article>
        </div>
      </div>
    </section>
  );
}
