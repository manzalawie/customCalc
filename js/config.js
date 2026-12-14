/**
 * ============================================================
 *  CONFIG — every number the app uses lives here.
 *  Change a rate or a fee here and every page picks it up.
 * ============================================================
 */
const CONFIG = {
  /* ---------- Tariff (customs) calculation ---------- */
  tariff: {
    // Added to the declared value to get the customs value (2%).
    insuranceRate: 2,

    // Duty-rate options shown in the dropdown (0 = معفي).
    dutyRates: [0, 2, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100],

    // Fixed amount added on top of the customs duty (رسوم ثابتة).
    fixedCustomsFee: 1.1,

    // VAT — calculated FIRST on (customs value + duty).
    vatRate: 14,

    // Extra percentages — calculated AFTER VAT on
    // (customs value + duty + VAT).
    // `defaultOn` = whether the switch is on for a new item.
    surcharges: [
      { key: "dev5", rate: 5, label: "نسبة 5%", defaultOn: false },
      { key: "fee8", rate: 8, label: "نسبة 8%", defaultOn: false },
      { key: "dev10", rate: 10, label: "نسبة 10%", defaultOn: false },
    ],

    // Postal storage fee (الأرضية) = (duty + VAT) × 1% + 50
    postal: { percent: 1, base: 50 },
  },

  /* ---------- Cigarettes / cigars ---------- */
  tobacco: {
    cigarettes: {
      dutyPerGram: 100 / 1000, // customs duty per gram of weight
      taxOnValue: 0.5, // 50% of customs value
      taxPerUnit: 5.25 + 0.1, // per cigarette
    },
    cigars: {
      dutyPerGram: 150 / 1000,
      taxRate: 200, // % of (customs value + duty)
    },
    // Postal storage fee for tobacco = (customs value + duty) × 1% + 20
    postal: { percent: 1, base: 20 },
  },

  /* ---------- Exchange rates ---------- */
  rates: {
    // Free API, no key needed. It publishes ONE snapshot per day,
    // so everybody sees the same rate all day long.
    apiUrl: "https://open.er-api.com/v6/latest/EGP",

    // Rates are rounded DOWN so they stay stable during the day.
    // A rate of 10 EGP or more → whole pound   (53.56 → 53)
    // A rate between 1 and 10 → nearest 0.1    (6.88  → 6.8)
    // A rate under 1          → nearest 0.01   (0.347 → 0.34)
    roundDown: [
      { min: 10, step: 1 },
      { min: 1, step: 0.1 },
      { min: 0, step: 0.01 },
    ],

    // Put a number here to force a rate by hand (e.g. the official
    // customs rate). Leave the list empty to use the API for everything.
    // Example:  manualOverrides: { USD: 50.5 },
    manualOverrides: {},

    // Used ONLY when the API can't be reached and nothing is saved yet.
    fallback: {
      USD: 47.38, EUR: 51.4, GBP: 60.41, CAD: 34.67, DKK: 6.88, NOK: 4.5,
      SEK: 4.46, CHF: 51.89, JPY: 0.3, SAR: 12.63, KWD: 154.47, AED: 12.9,
      AUD: 31.45, BHD: 125.7, OMR: 123.4, QAR: 13, JOD: 66.93, CNY: 6.53,
    },
  },

  /* ---------- Currencies shown in the app (in this order) ---------- */
  // `key` = keyboard shortcut on the foreign-currency page.
  currencies: [
    { code: "USD", name: "دولار أمريكي", key: "d" },
    { code: "EUR", name: "يورو", key: "e" },
    { code: "GBP", name: "جنيه استرليني", key: "g" },
    { code: "CAD", name: "دولار كندي" },
    { code: "DKK", name: "كرون دنماركي" },
    { code: "NOK", name: "كرون نرويجي" },
    { code: "SEK", name: "كرون سويدي" },
    { code: "CHF", name: "فرنك سويسري" },
    { code: "JPY", name: "ين ياباني" },
    { code: "SAR", name: "ريال سعودي" },
    { code: "KWD", name: "دينار كويتي" },
    { code: "AED", name: "درهم إماراتي" },
    { code: "AUD", name: "دولار أسترالي" },
    { code: "BHD", name: "دينار بحريني" },
    { code: "OMR", name: "ريال عماني" },
    { code: "QAR", name: "ريال قطري" },
    { code: "JOD", name: "دينار أردني" },
    { code: "CNY", name: "يوان صيني" },
  ],

  /* ---------- Site info ---------- */
  site: {
    name: "حاسبة التضريبة البريدية",
    group: "Hs Code & Contents",
    whatsapp: "201120858625",
    designer: "Manzalawie",
    customsRatesUrl: "https://www.customs.gov.eg/Services/Inquiries/Currency",
  },
};
