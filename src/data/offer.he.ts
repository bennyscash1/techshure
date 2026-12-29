// Hebrew modules, add-ons and terms. Source: rebrand/business-model.md (sections 4 to 8).
// The amounts come from ./prices.ts, shared with English and the chat bot.
import type { Addon, Module, Offer, Term } from './offer';
import { CONNECT_EXAMPLE, CONNECT_PERCENT, EXTRA_HOUR, OFFICIAL_WHATSAPP_FEE, PHONE_PACKAGE, REFERRAL_CREDIT, money } from './prices';

const MODULES: Module[] = [
  {
    id: 'phone',
    icon: 'phone',
    name: 'מענה טלפוני: תפריט הקשות',
    limits: [
      'מספר טלפון אחד',
      'עד 5 ענפים בתפריט הקשות',
      'תסריט: עד עמוד אחד',
      'ניתוב לפי שעות פעילות',
      'סיכום שיחה במייל לכתובת אחת',
      'ללא ממשק API וללא חיבור למערכת חיצונית',
    ],
  },
  {
    id: 'whatsapp',
    icon: 'chat',
    name: 'וואטסאפ',
    limits: [
      'מספר אחד, לא רשמי',
      'עד 5 זרימות או אפשרויות בתפריט',
      'עד 20 שאלות ותשובות נפוצות',
      'העברת ליד למייל או לוואטסאפ של בעל העסק',
      'חיבור ל-CRM שכבר יש לעסק, ופעולות שלמות ישירות מהוואטסאפ',
    ],
  },
  {
    id: 'crm',
    icon: 'db',
    name: 'מערכת CRM / ERP לניהול העסק',
    limits: [
      'עד 3 ישויות (למשל: לקוחות, לידים, תורים או הזמנות)',
      'עד 15 שדות לכל ישות',
      'עד 5 מסכים, עד 3 משתמשים, דשבורד אחד',
      'סליקה דרך ספק מהרשימה המאושרת של Tech-shure',
      'ספק אחר שהלקוח בוחר, עם אינטגרציה מורכבת, כרוך בתוספת תשלום',
    ],
  },
  {
    id: 'landing',
    icon: 'layout',
    name: 'דף נחיתה',
    limits: ['עמוד אחד', 'עד 6 אזורי תוכן', 'טופס יצירת קשר', 'מותאם למובייל'],
  },
  {
    id: 'email',
    icon: 'mail',
    name: 'אוטומציית מיילים',
    limits: ['עד 3 טריגרים או תבניות'],
  },
];

const ADDONS: Addon[] = [
  {
    icon: 'grid',
    title: 'מחירים מיוחדים בבחירת כמה חבילות',
    text: 'בוחרים יותר מטכנולוגיה אחת? נבנה לך הצעה משתלמת לכל החבילה, בשיחת האפיון.',
  },
  {
    icon: 'sync',
    title: 'חיבור בין מערכות',
    text: `תוספת של ${CONNECT_PERCENT} מהתשלום החודשי של המוצר היקר מביניהם.`,
    example: `מערכת CRM / ERP + חיבור למערכת קיימת = ${money(CONNECT_EXAMPLE.monthly)} בחודש`,
    note: 'תנאי: למערכת הקיימת יש API מתועד. בלי API מתועד, המחיר נקבע לפי אפיון. בסוכן ה-AI לוואטסאפ, החיבור ל-CRM שכבר יש לך הוא חלק מהמוצר.',
  },
  {
    icon: 'shield',
    title: 'וואטסאפ רשמי (API של Meta)',
    text: `הלקוח מספק API דרך חברה מורשית, או משלם תוספת של ${money(OFFICIAL_WHATSAPP_FEE)}.`,
    note: 'Tech-shure אינה אחראית לחסימת מספר על ידי Meta, מכל סיבה שהיא.',
  },
];

const TERMS: Term[] = [
  {
    icon: 'clock',
    title: 'שעת שינוי בכל חודש',
    text: 'התשלום החודשי כולל שעת שינוי אחת בחודש. השעה לא נצברת לחודש הבא.',
  },
  { icon: 'gear', title: 'שעת עבודה נוספת', text: `${money(EXTRA_HOUR)} לשעה.` },
  {
    icon: 'check',
    title: 'מה כולל התשלום החודשי',
    text: 'תפעול, טיפול בתקלות, תחזוקת שרתים ואינטגרציות, ושעת שינוי אחת.',
  },
  {
    icon: 'bell',
    title: 'מחיר השקה לזמן מוגבל',
    text: 'המחירים המוצגים באתר תקפים לתקופה מוגבלת.',
  },
  {
    icon: 'card',
    title: 'תשלום',
    text: 'תשלום חודשי בלבד, בלי דמי הקמה. העבודה מתחילה אחרי התשלום החודשי הראשון.',
  },
  {
    icon: 'calendar',
    title: 'זמן אספקה',
    text: 'מוצר בהיקף הסטנדרטי: עד 30 יום מהתשלום ומאישור האפיון, ולפעמים מוקדם יותר. מוצר מורחב: לפי האפיון.',
  },
  {
    icon: 'file',
    title: 'התחייבות',
    text: 'מינימום 12 חודשים. ההתנסות החינמית בבוטים לטלפון היא בלי התחייבות.',
  },
  {
    icon: 'chip',
    title: 'עלויות צד שלישי',
    text: `שרתים, כלי AI ודקות שיחה לא כלולים במחיר. הם מחויבים ישירות מכרטיס האשראי שלך, ותקבל הערכה מראש. אם עלויות AI או טוקנים עולות בעולם, העלות עולה בהתאם. בבוטים לטלפון, חבילת ${PHONE_PACKAGE.minutes} הדקות כלולה בתשלום החודשי.`,
  },
  {
    icon: 'list',
    title: 'שינויים מעבר לאפיון',
    text: 'שינוי שלא היה באפיון יתומחר מחדש.',
  },
  {
    icon: 'signal',
    title: 'סיום התקשרות',
    text: 'Tech-shure רשאית לכבות את המערכת בהודעה מוקדמת של 30 יום. המערכת, הקוד והתשתית בבעלות Tech-shure.',
  },
  {
    icon: 'gift',
    title: 'חבר מביא חבר',
    text: `אחרי שהחבר חתם על חוזה ושילם את התשלום החודשי הראשון, אתה בוחר אחת: דף נחיתה (עלויות האחסון והשימוש עליך), שעת ייעוץ, או זיכוי של ${money(REFERRAL_CREDIT)}.`,
  },
];

const PRICE_NOTE = 'המחירים לעסק קטן בינוני ובהתאם לאפיון. מוצר רחב יותר יתומחר בהתאם';

export const OFFER_HE: Offer = { modules: MODULES, addons: ADDONS, terms: TERMS, priceNote: PRICE_NOTE };
