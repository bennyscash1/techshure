import { useSeo } from '../i18n/seo';
import Promo11Terms from './Promo11Terms';

/**
 * /promotions: מבצעים והטבות. Hebrew only (no /en version), noindex, not in the sitemap.
 * /promo-11 redirects here. Offer 1 is the Promo 11 terms, offer 2 the efficiency offer.
 */
export default function Promotions() {
  useSeo('מבצעים והטבות | Tech-Shure', 'מבצעים והטבות של Tech-Shure.', false, { alternates: false });

  return (
    <section className="section promotions" dir="rtl" lang="he">
      <div className="container container--narrow">
        <h1 className="promotions-title">מבצעים והטבות</h1>

        <div className="promotions-list">
          <Promo11Terms />

          <article className="promo-offer promo-offer--efficiency" aria-labelledby="promo-efficiency-title">
            <p className="promo-offer-label">מבצע 2</p>
            <div className="home-hero-bar promo-offer-bar">
              <h2 id="promo-efficiency-title">
                <span className="promo-offer-bar-line">לא התייעלת?</span>
                <span className="promo-offer-bar-line">לא שילמת</span>
              </h2>
            </div>
            <p className="promo-offer-body">
              אנחנו מתחייבים לחסוך לכם לפחות 30% מהזמן שהולך היום על מענה לשיחות וטיפול בפניות של לקוחות. ואם לא חסכנו לכם, לא
              משלמים.
            </p>
            <p className="promo-offer-fine">
              ייעול נמדד בכל פעולה שהמערכת ביצעה במקומכם, כמו שיחה שנענתה, הודעה שנשלחה ללקוח, תור שנקבע או פנייה שתועדה
              אוטומטית. מספיקה פעולה אחת כזו כדי שהמערכת נחשבת כמייעלת.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
