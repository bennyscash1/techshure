import { CONTACT, CONTACT_TEXT } from '../data/site';
import type { Lang } from '../i18n';

/**
 * תקנון מבצע 11 / Promo 11 terms: offer 1 on /promotions (Hebrew) and /en/promotions (English), both noindex.
 * The legal wording is copied verbatim from the approved terms text. Do not edit it here without legal review.
 * Both languages share the same wrapper and the same block structure; only the text differs.
 */

const SITE = 'https://www.tech-shure.dev';
const PHONE = '074-7054942';
const EMAIL = 'info@tech-shure.dev';

function WhatsApp() {
  return (
    <a href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noopener noreferrer" dir="ltr">
      {CONTACT_TEXT.he.whatsapp}
    </a>
  );
}

function Url({ href }: { href: string }) {
  return (
    <a href={href} dir="ltr">
      {href}
    </a>
  );
}

function Phone() {
  return (
    <a href="tel:+97247054942" dir="ltr">
      {PHONE}
    </a>
  );
}

function Email() {
  return (
    <a href={`mailto:${EMAIL}`} dir="ltr">
      {EMAIL}
    </a>
  );
}

function HebrewTerms() {
  return (
    <div className="prose">
      <p>
        תקנון זה קובע את תנאי מבצע 11 של Tech-shure. מי שמצטרף למבצע מקבל את התנאים האלה. אם יש הבדל בין פרסום של המבצע
        לבין התקנון, התקנון הוא שמחייב, ובלבד שהפרטים המהותיים של המבצע הוצגו גם בפרסום עצמו.
      </p>

      <h2>1. מי מארגן את המבצע</h2>
      <p>את המבצע מארגן Tech-shure, עוסק פטור בישראל.</p>
      <p>פרטי התקשרות:</p>
      <ul>
        <li>
          טלפון: <Phone />
        </li>
        <li>
          וואטסאפ: <WhatsApp />
        </li>
        <li>
          דואר אלקטרוני: <Email />
        </li>
      </ul>
      <p>
        עמוד התקנון באתר: <Url href={`${SITE}/promotions`} />
      </p>

      <h2>2. תקופת המבצע</h2>
      <p>
        למבצע אין תאריך התחלה או תאריך סיום קבועים. הוא יישאר בתוקף עד שיתווספו למבצע שלושה עסקים זכאים, או עד ש-Tech-shure
        תחליט לסיים את המבצע, לפי שיקול דעת בלעדי, בכל עת וללא הודעה מוקדמת, לפי המוקדם מביניהם.
      </p>
      <p>
        אם שלושת המקומות יתמלאו, או אם Tech-shure החליטה לסיים את המבצע, המבצע ייסגר והפרסום עליו יופסק.
      </p>

      <h2>3. מי זכאי</h2>
      <p>המבצע מיועד לעסקים בלבד. הוא אינו מיועד ללקוחות פרטיים.</p>
      <p>
        הזכאות מוגבלת לשלושת העסקים הראשונים שיחתמו על הסכם הצטרפות למבצע בתוך תקופת המבצע, לפי סדר החתימה. פנייה, שיחה או
        בקשה לקבוע פגישה אינן שומרות מקום במבצע.
      </p>
      <p>
        Tech-shure רשאי לבקש אישור שהפונה הוא בעל העסק או מורשה מטעמו. עסק שכבר מקבל מ-Tech-shure את אותו מודול שהוא מבקש
        במבצע אינו זכאי למבצע על אותו מודול.
      </p>

      <h2>4. בחירת מודול אחד</h2>
      <p>
        כל עסק זכאי בוחר מודול אחד בלבד מתוך שלושת המודולים שלהלן. הבחירה נרשמת בהסכם ההצטרפות. לא ניתן להחליף מודול במסגרת
        המבצע לאחר שההקמה החלה, אלא בהסכמה בכתב.
      </p>
      <p>מודול נוסף, או הרחבה מעבר למודול שנבחר, יינתנו לפי הצעת מחיר נפרדת ורק בהסכמת הלקוח.</p>

      <h3>בוט וואטסאפ</h3>
      <p>
        בוט שעונה בוואטסאפ על שאלות נפוצות בנושאים האלה: שעות פעילות, כתובת ומחירים, לפי המידע שהלקוח מסר. הבוט אוסף את השם
        ואת מספר הטלפון של מי שפונה לעסק, ומעביר את הפרטים לבעל העסק.
      </p>

      <h3>בוט מענה טלפוני</h3>
      <p>
        בוט שעונה לשיחות טלפון נכנסות, כולל התאמה לטלפונים כשרים. הבוט עונה על שאלות נפוצות לפי המידע שהלקוח מסר, אוסף את
        השם ואת מספר הטלפון של הפונה, ומעביר את הפרטים לבעל העסק.
      </p>

      <h3>מערכת לניהול לידים ולקוחות (CRM)</h3>
      <p>מערכת לרישום פניות ולקוחות, למעקב אחריהם ולשמירת פרטי קשר.</p>

      <h2>5. מה כלול במבצע</h2>
      <p>לעסקים הזכאים יינתנו שני אלה, למודול האחד שנבחר בלבד:</p>
      <ol>
        <li>הקמת המודול, בלי עלות הקמה.</li>
        <li>חודש שימוש ראשון בלי תשלום, החל ממועד הפעלת המודול אצל הלקוח.</li>
      </ol>

      <h2>6. מה לא כלול במבצע</h2>
      <p>המבצע אינו כולל, בין השאר:</p>
      <ul>
        <li>את שני המודולים שלא נבחרו</li>
        <li>חיבור בין מודולים</li>
        <li>חיבור ליומן או למערכת קביעת תורים</li>
        <li>תהליכים מותאמים אישית מעבר למה שמוגדר במודול שנבחר</li>
        <li>כל שירות שלא פורט בתיאור המודול שנבחר</li>
      </ul>
      <p>שירותים אלה, אם יינתנו, יינתנו לפי הצעת מחיר נפרדת ורק בהסכמת הלקוח.</p>
      <p>
        המבצע אינו כולל עלויות של צדדים שלישיים, אם יידרשו, כגון חשבון WhatsApp Business, מספר טלפון עסקי או תשתית של ספק
        אחר.
      </p>

      <h2>7. הקמה, ומה הלקוח צריך למסור</h2>
      <p>לאחר החתימה, Tech-shure ייצור קשר עם הלקוח כדי לאסוף את המידע והגישה הדרושים להקמת המודול שנבחר.</p>
      <p>הלקוח ימסור, בזמן סביר, את כל אלה לפי הצורך במודול שנבחר:</p>
      <ul>
        <li>שעות פעילות, כתובת, מחירים וכל מידע אחר הדרוש להפעלה</li>
        <li>לבוט וואטסאפ: גישה סבירה להפעלת הבוט בחשבון הוואטסאפ של העסק</li>
        <li>לבוט מענה טלפוני: גישה סבירה לקו הטלפון של העסק, כולל בטלפון כשר אם זה נדרש</li>
        <li>למערכת לניהול לידים ולקוחות: המידע והגישה הדרושים להקמת המערכת אצל הלקוח</li>
      </ul>
      <p>ההקמה תושלם בתוך 7 ימי עסקים מהמועד שבו נמסרו כל המידע והגישה הדרושים, אלא אם הוסכם אחרת בכתב.</p>
      <p>
        אם הלקוח לא מסר את הנדרש בתוך 14 ימים ממועד החתימה, Tech-shure רשאי לבטל את ההצטרפות למבצע ולפנות את המקום לעסק זכאי
        אחר. במקרה כזה לא ייגבה תשלום.
      </p>
      <p>הלקוח אחראי לנכונות המידע שמסר ולעדכונו לאורך תקופת השירות.</p>

      <h2>8. אחרי החודש הראשון, חידוש וביטול</h2>
      <p>בתום החודש הראשון השירות אינו מתחדש מעצמו, ואין חיוב אוטומטי.</p>
      <p>
        כדי להמשיך, הלקוח יידרש לאשר במפורש את המשך השירות, בתשלום החודשי הרגיל המופיע באתר Tech-shure עבור המודול שנבחר,
        כפי שהוא מופיע באתר במועד מתן האישור. המחירים מופיעים בעמוד השירותים, בכתובת <Url href={`${SITE}/solutions`} />,
        ובדפים האלה לפי המודול שנבחר:
      </p>
      <ul>
        <li>
          בוט וואטסאפ: <Url href={`${SITE}/solutions/whatsapp-bot`} />
        </li>
        <li>
          בוט מענה טלפוני: <Url href={`${SITE}/solutions/phone-answering`} />
        </li>
        <li>
          מערכת לניהול לידים ולקוחות: <Url href={`${SITE}/solutions/crm-erp`} />
        </li>
      </ul>
      <p>בלי אישור מפורש כאמור, השירות יופסק בתום החודש הראשון, ולא ייגבה תשלום.</p>
      <p>
        אם הלקוח אישר את המשך השירות ולא בוצע התשלום במועדו, Tech-shure רשאי להשעות את השירות או להסירו, לרבות הבוט, המערכת,
        או כל נכס שהוקם במסגרת השירות, למשל דף נחיתה, עד לקבלת התשלום או עד לסיום ההתקשרות.
      </p>
      <p>הלקוח רשאי לבטל את השירות בכל עת, בהודעה בכתב, בטלפון או בדואר אלקטרוני לפרטי הקשר שבתקנון זה.</p>
      <ul>
        <li>
          בחודש הראשון: הביטול ייכנס לתוקף במועד קבלת ההודעה, או במועד מאוחר יותר שהלקוח ביקש, ובלבד שאינו אחרי תום החודש
          הראשון. לא ייגבה תשלום.
        </li>
        <li>
          לאחר שהלקוח אישר המשך בתשלום: הביטול ייכנס לתוקף בתום התקופה שכבר שולמה. לא ייגבה תשלום על תקופה שלא אושרה ולא
          התחילה.
        </li>
      </ul>
      <p>
        Tech-shure רשאי להפסיק את השירות אם הלקוח הפר תנאי מהותי מתקנון זה או מההסכם, או אם המשך הפעילות אסור לפי מדיניות של
        צד שלישי שהשירות נשען עליו, כגון WhatsApp או Meta, או לפי דין. במקרה כזה לא ייגבה תשלום על תקופה שטרם התחילה.
      </p>

      <h2>9. שינוי או סיום של המבצע</h2>
      <p>
        Tech-shure רשאי לשנות תקנון זה או לסיים את המבצע בכל עת, לפי שיקול דעת בלעדי, וללא הודעה מוקדמת. סיום המבצע או שינוי
        בתקנון יעודכנו בעמוד התקנון באתר. שינוי או סיום לא יפגעו בזכויות של עסק שכבר חתם והתקבל למבצע, אלא אם השינוי נדרש לפי
        דין או לפי מדיניות של צד שלישי שהשירות נשען עליו.
      </p>

      <h2>10. שילוב עם מבצעים אחרים ומימוש בכסף</h2>
      <p>לא ניתן לשלב את המבצע עם מבצע, הטבה או הנחה אחרים של Tech-shure, אלא אם נאמר במפורש ובכתב.</p>
      <p>
        לא ניתן להמיר את ההטבה בכסף, בזיכוי או בשירות אחר. לא ניתן לפצל את ההטבה על יותר ממודול אחד, או להמיר מודול שנבחר
        במודול אחר אחרי שההקמה החלה, אלא בהסכמה בכתב.
      </p>

      <h2>11. אחריות והגבלתה</h2>
      <p>
        השירות נשען על פלטפורמות ועל ספקים של צדדים שלישיים, בהתאם למודול שנבחר, לרבות WhatsApp ו-Meta, ספקי תקשורת ומערכות
        תשתית נוספות. Tech-shure אינו אחראי לשינויים במדיניות שלהם, להפסקות שירות, לתקלות, לחסימה או להגבלת חשבון, ככל שאלה
        אינם בשליטתו.
      </p>
      <p>
        הלקוח אחראי לכך שהשימוש במודול יעמוד במדיניות של אותם צדדים שלישיים ובדין החל, לרבות כללי הפנייה ללקוחות הקצה של העסק.
      </p>
      <p>
        Tech-shure יעשה מאמץ סביר לספק את השירות כמפורט בתקנון זה. אם תיקבע אחריות של Tech-shure כלפי הלקוח, היא תהיה מוגבלת
        לסכום ששילם הלקוח בפועל עבור השירות. בחודש הראשון, כל עוד לא שולם תשלום, האחריות תהיה מוגבלת לשווי השירות כפי שהוא
        מופיע באתר עבור המודול שנבחר, במועד הפעלת השירות. אין בכך כדי לגרוע מאחריות שאינה ניתנת להגבלה לפי דין.
      </p>

      <h2>12. פרטיות ומידע של לקוחות הקצה</h2>
      <p>
        בהתאם למודול שנבחר, Tech-shure עשוי לעבד שם, מספר טלפון ופרטי פנייה של לקוחות קצה או לידים של הלקוח, ולהעביר אותם
        ללקוח או לשמור אותם במערכת עבורו. הלקוח הוא האחראי למידע הזה.
      </p>
      <p>
        Tech-shure מעבד את המידע רק כדי לספק את השירות. הוא לא ישתמש בו לפרסום מטעמו, ולא ימסור אותו לצד שלישי, אלא אם נדרש
        לפי דין או כדי להפעיל את השירות.
      </p>
      <p>
        הלקוח מתחייב למסור ולהשתמש במידע כדין, ולעדכן את הפונים לעסק, לפי הצורך, שהפנייה מטופלת גם באמצעות בוט או מערכת.
      </p>
      <p>
        עם סיום השירות, Tech-shure ימחק את המידע של לקוחות הקצה שנשמר אצלו לצורך השירות, או יהפוך אותו לבלתי מזהה, בתוך 30
        ימים, אלא אם שמירה נדרשת לפי דין.
      </p>
      <p>
        פניות בענייני פרטיות יישלחו לכתובת: <Email />
      </p>

      <h2>13. הדין החל</h2>
      <p>על התקנון ועל המבצע יחול דין מדינת ישראל. סמכות השיפוט תהיה לבתי המשפט המוסמכים בישראל.</p>

      <h2>14. יצירת קשר</h2>
      <p>
        שאלות על המבצע ועל התקנון אפשר לשלוח בטלפון <Phone />, בוואטסאפ <WhatsApp />, או בדואר אלקטרוני <Email />.
      </p>

      <p>תאריך עדכון אחרון: 30.11.2026</p>
    </div>
  );
}

function EnglishTerms() {
  return (
    <div className="prose">
      <p>
        These terms set out the conditions of Promo 11 by Tech-Shure. A business that joins the promo gets the conditions
        below. If there is a difference between an advertisement of the promo and these terms, these terms apply, as long as
        the key details of the promo were also shown in the advertisement itself.
      </p>

      <h2>1. Who runs the promo</h2>
      <p>The promo is run by Tech-Shure, an exempt dealer (osek patur) in Israel.</p>
      <p>Contact details:</p>
      <ul>
        <li>
          Phone: <Phone />
        </li>
        <li>
          WhatsApp: <WhatsApp />
        </li>
        <li>
          Email: <Email />
        </li>
      </ul>
      <p>
        The terms page on the site: <Url href={`${SITE}/en/promotions`} />
      </p>

      <h2>2. Promo period</h2>
      <p>
        The promo has no fixed start or end date. It stays open until three eligible businesses have joined, or until
        Tech-Shure decides to end it, at its sole discretion, at any time and without prior notice, whichever comes first.
      </p>
      <p>
        If the three places are filled, or if Tech-Shure has decided to end the promo, the promo will close and it will no
        longer be advertised.
      </p>

      <h2>3. Who is eligible</h2>
      <p>The promo is for businesses only. It is not for private customers.</p>
      <p>
        Only the first three businesses that sign an agreement to join the promo during the promo period are eligible, in the
        order they sign. An inquiry, a call or a request to set up a meeting does not hold a place in the promo.
      </p>
      <p>
        Tech-Shure may ask for proof that the person contacting us owns the business or is authorized by the owner. A business
        that already gets the same module from Tech-Shure is not eligible for the promo on that module.
      </p>

      <h2>4. Choosing one module</h2>
      <p>
        Each eligible business chooses one module only, out of the three modules below. The choice is written in the joining
        agreement. The module cannot be switched as part of the promo after setup has started, unless agreed in writing.
      </p>
      <p>
        An additional module, or an extension beyond the chosen module, is offered under a separate price quote and only with
        the customer's consent.
      </p>

      <h3>WhatsApp bot</h3>
      <p>
        A bot that answers common WhatsApp questions on these topics: business hours, address and prices, based on the
        information the customer provided. The bot collects the name and phone number of people who contact the business and
        passes the details to the business owner.
      </p>

      <h3>Phone answering bot</h3>
      <p>
        A bot that answers incoming phone calls, including kosher phones. The bot answers common questions based on the
        information the customer provided, collects the name and phone number of the caller and passes the details to the
        business owner.
      </p>

      <h3>Lead and customer management system (CRM)</h3>
      <p>A system for logging inquiries and customers, tracking them and saving contact details.</p>

      <h2>5. What the promo includes</h2>
      <p>Eligible businesses get these two things, for the one chosen module only:</p>
      <ol>
        <li>Setup of the module, with no setup fee.</li>
        <li>The first month of use free of charge, starting from the day the module goes live for the customer.</li>
      </ol>

      <h2>6. What the promo does not include</h2>
      <p>The promo does not include, among other things:</p>
      <ul>
        <li>The two modules that were not chosen</li>
        <li>Connecting modules to each other</li>
        <li>Connecting to a calendar or an appointment booking system</li>
        <li>Custom processes beyond what is defined in the chosen module</li>
        <li>Any service not listed in the description of the chosen module</li>
      </ul>
      <p>These services, if provided, are offered under a separate price quote and only with the customer's consent.</p>
      <p>
        The promo does not include third party costs, if needed, such as a WhatsApp Business account, a business phone number
        or infrastructure from another provider.
      </p>

      <h2>7. Setup, and what the customer needs to provide</h2>
      <p>
        After signing, Tech-Shure will contact the customer to collect the information and access needed to set up the chosen
        module.
      </p>
      <p>The customer will provide, within a reasonable time, all of the following as needed for the chosen module:</p>
      <ul>
        <li>Business hours, address, prices and any other information needed to run it</li>
        <li>For the WhatsApp bot: reasonable access to run the bot in the business's WhatsApp account</li>
        <li>For the phone answering bot: reasonable access to the business's phone line, including a kosher phone if needed</li>
        <li>For the lead and customer management system: the information and access needed to set up the system for the customer</li>
      </ul>
      <p>
        Setup will be completed within 7 business days from the day all the needed information and access were provided,
        unless agreed otherwise in writing.
      </p>
      <p>
        If the customer has not provided what is needed within 14 days from the day of signing, Tech-Shure may cancel the
        customer's place in the promo and give it to another eligible business. In that case no payment will be charged.
      </p>
      <p>
        The customer is responsible for the accuracy of the information it provided and for keeping it up to date throughout
        the service period.
      </p>

      <h2>8. After the first month, renewal and cancellation</h2>
      <p>At the end of the first month the service does not renew by itself, and there is no automatic charge.</p>
      <p>
        To continue, the customer will need to explicitly approve continuing the service, at the regular monthly price shown
        on the Tech-Shure site for the chosen module, as shown on the site on the day the approval is given. The prices appear
        on the services page, at <Url href={`${SITE}/en/solutions`} />, and on these pages for each module:
      </p>
      <ul>
        <li>
          WhatsApp bot: <Url href={`${SITE}/en/solutions/whatsapp-bot`} />
        </li>
        <li>
          Phone answering bot: <Url href={`${SITE}/en/solutions/phone-answering`} />
        </li>
        <li>
          Lead and customer management system: <Url href={`${SITE}/en/solutions/crm-erp`} />
        </li>
      </ul>
      <p>Without such explicit approval, the service will stop at the end of the first month, and no payment will be charged.</p>
      <p>
        If the customer approved continuing the service and the payment was not made on time, Tech-Shure may suspend or remove
        the service, including the bot, the system or any asset set up as part of the service, such as a landing page, until
        the payment is received or until the engagement ends.
      </p>
      <p>
        The customer may cancel the service at any time, by written notice, by phone or by email, using the contact details in
        these terms.
      </p>
      <ul>
        <li>
          During the first month: the cancellation takes effect when the notice is received, or on a later date requested by
          the customer, as long as it is not after the end of the first month. No payment will be charged.
        </li>
        <li>
          After the customer approved continuing for a fee: the cancellation takes effect at the end of the period already
          paid for. No payment will be charged for a period that was not approved and did not start.
        </li>
      </ul>
      <p>
        Tech-Shure may stop the service if the customer breached a material term of these terms or of the agreement, or if
        continuing is not allowed under the policy of a third party the service relies on, such as WhatsApp or Meta, or under
        the law. In that case no payment will be charged for a period that has not yet started.
      </p>

      <h2>9. Changing or ending the promo</h2>
      <p>
        Tech-Shure may change these terms or end the promo at any time, at its sole discretion, and without prior notice. The
        end of the promo or a change to the terms will be updated on the terms page on the site. A change or ending will not
        affect the rights of a business that already signed and was accepted to the promo, unless the change is required by
        law or by the policy of a third party the service relies on.
      </p>

      <h2>10. Combining with other promos, and cash value</h2>
      <p>
        The promo cannot be combined with any other promo, benefit or discount from Tech-Shure, unless stated explicitly and in
        writing.
      </p>
      <p>
        The benefit cannot be exchanged for cash, credit or another service. The benefit cannot be split across more than one
        module, and a chosen module cannot be replaced with another module after setup has started, unless agreed in writing.
      </p>

      <h2>11. Liability and its limits</h2>
      <p>
        The service relies on third party platforms and providers, depending on the chosen module, including WhatsApp and
        Meta, communication providers and other infrastructure systems. Tech-Shure is not responsible for changes to their
        policies, service outages, faults, blocking or account restrictions, to the extent these are beyond its control.
      </p>
      <p>
        The customer is responsible for making sure that its use of the module follows the policies of those third parties and
        the applicable law, including the rules for contacting the business's end customers.
      </p>
      <p>
        Tech-Shure will make a reasonable effort to provide the service as described in these terms. If Tech-Shure is found
        liable to the customer, its liability will be limited to the amount the customer actually paid for the service. In the
        first month, while no payment has been made, the liability will be limited to the value of the service as shown on the
        site for the chosen module, on the day the service went live. This does not limit any liability that cannot be limited
        by law.
      </p>

      <h2>12. Privacy and end customer information</h2>
      <p>
        Depending on the chosen module, Tech-Shure may process the name, phone number and inquiry details of the customer's
        end customers or leads, and pass them to the customer or store them in the system for the customer. The customer is
        responsible for this information.
      </p>
      <p>
        Tech-Shure processes the information only to provide the service. It will not use it for its own marketing, and will
        not pass it to a third party, unless required by law or needed to run the service.
      </p>
      <p>
        The customer undertakes to provide and use the information lawfully, and to let people who contact the business know,
        as needed, that their inquiry is also handled by a bot or a system.
      </p>
      <p>
        When the service ends, Tech-Shure will delete the end customer information it stored for the service, or make it non
        identifiable, within 30 days, unless the law requires keeping it.
      </p>
      <p>
        Privacy inquiries can be sent to: <Email />
      </p>

      <h2>13. Governing law</h2>
      <p>
        These terms and the promo are governed by the laws of the State of Israel. The competent courts in Israel will have
        jurisdiction.
      </p>

      <h2>14. Contact</h2>
      <p>
        Questions about the promo and these terms can be sent by phone at <Phone />, by WhatsApp at <WhatsApp />, or by email
        at <Email />.
      </p>

      <p>Last updated: 30.11.2026</p>
    </div>
  );
}

/** Offer 1 on /promotions and /en/promotions: the full Promo 11 terms. The page (Promotions.tsx) owns the H1 and the SEO. */
export default function Promo11Terms({ lang }: { lang: Lang }) {
  const he = lang === 'he';
  return (
    <article className="promo-offer promo-terms" aria-labelledby="promo-11-title">
      <p className="promo-offer-label">{he ? 'מבצע 1' : 'Offer 1'}</p>
      <h2 id="promo-11-title" className="promo-offer-title">{he ? 'תקנון מבצע 11' : 'Promo 11 terms'}</h2>
      {he ? <HebrewTerms /> : <EnglishTerms />}
    </article>
  );
}
