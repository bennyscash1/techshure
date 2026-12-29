// Prices in shekels: the single numeric source for both languages, on the site and in the chat bot
// (api/_chat-prompt.ts, api/_chat-prompt-en.ts). Keep in sync with rebrand/business-model.md.
// Free of React and browser code, so the api functions can import it.
// Change request 31: products are monthly payments only, with no one-time setup fee (setup is free).
// Second phone bot round: WhatsApp and CRM drop from 399 to 199 a month; both phone bots at free setup, 99 a month for 100 minutes.

/** `setup` and `minutes` are set only for the phone bots: free setup, and the monthly price covers a package of call minutes. */
export type Price = { monthly: number; setup?: number; minutes?: number };

/**
 * Both phone bots (the key-press menu and the AI voice agent) share one price: free setup, 99 a month for 100 minutes.
 * No rate for minutes beyond the package was given: do not add one.
 */
export const PHONE_PACKAGE = { setup: 0, monthly: 99, minutes: 100 } as const;

/** Limited-time price of each product with a fixed price: a monthly payment only. */
export const PRODUCT_PRICES = {
  /** Phone answering: the key-press menu (IVR), up to 5 key presses, no API interface. */
  phone: { ...PHONE_PACKAGE },
  whatsapp: { monthly: 199 },
  crm: { monthly: 199 },
  /** Landing page, or email automation. No new price was given (change request 31): the existing monthly amount stays. */
  landing: { monthly: 125 },
} satisfies Record<string, Price>;

/**
 * The AI phone bot: a voice agent that talks with callers, a separate offer from the key-press menu.
 * The same price as the key-press menu (PHONE_PACKAGE): free setup and a starter package of minutes a month.
 * No overage rate or trial length was given: do not add one.
 */
export const AI_VOICE = { ...PHONE_PACKAGE };

/** The monthly amount quoted on the home page (the key-press phone menu). */
export const HOME_MONTHLY = PRODUCT_PRICES.phone.monthly;

/** An additional work hour. */
export const EXTRA_HOUR = 250;

/** Official WhatsApp (Meta API) when the client does not provide the API. */
export const OFFICIAL_WHATSAPP_FEE = 2000;

/** The "refer a friend" credit. */
export const REFERRAL_CREDIT = 250;

/** The AI consulting: a one-time characterization and consulting session (a one-time fee, not monthly, not a launch price). */
export const AI_SESSION = 499;

/** Connecting systems: this share of the more expensive product's monthly payment. */
export const CONNECT_RATE = 0.5;
export const CONNECT_PERCENT = `${CONNECT_RATE * 100}%`;

/**
 * Example: a CRM / ERP system + a connection to an existing system, a month.
 * 199 + 50% = 298.5, rounded half up to a whole shekel: 299.
 * Not phone answering: the key-press menu has no API interface.
 */
export const CONNECT_EXAMPLE: Price = {
  monthly: Math.round(PRODUCT_PRICES.crm.monthly * (1 + CONNECT_RATE)),
};

/** The amount alone, with the en-US thousands separator: 3750 -> "3,750". */
export const amount = (n: number) => n.toLocaleString('en-US');

/** A shekel amount: "3,750 ₪" in Hebrew, "₪3,750" in English. */
export const money = (n: number, lang: 'he' | 'en' = 'he') => (lang === 'en' ? `₪${amount(n)}` : `${amount(n)} ₪`);
