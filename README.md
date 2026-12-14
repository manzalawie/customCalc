# حاسبة التضريبة البريدية — Postal Customs Calculator

Static site (no build step). Open `index.html` or deploy to GitHub Pages.

## Where to change things

| I want to change…                               | Edit                     |
| ----------------------------------------------- | ------------------------ |
| A percentage, fixed fee, postal fee, duty list  | `js/config.js` → `tariff` / `tobacco` |
| The currency list or its Arabic names           | `js/config.js` → `currencies` |
| Force a rate by hand (e.g. official customs USD)| `js/config.js` → `rates.manualOverrides` |
| How rates are rounded                           | `js/config.js` → `rates.roundDown` |
| The menu, header or footer (all pages)          | `js/layout.js`           |
| Colours / fonts                                 | `style/style.css` → `:root` |
| A formula                                       | `js/calc.js`             |

## Files

```
js/config.js        all numbers & settings
js/calc.js          calculation formulas (no HTML)
js/rates.js         daily exchange rates (API + daily lock + fallback)
js/layout.js        shared header/footer + small UI helpers
js/tariff-page.js   egpCurrency.html & foreignCur.html
js/tobacco-page.js  segar.html
js/rates-page.js    currView.html & home-page ticker
```

## Calculation order (tariff)

1. Customs value = value + 2%
2. Duty = customs value × duty rate
3. VAT 14% = (customs value + duty) × 14%
4. 5% / 8% / 10% = (customs value + duty + VAT) × rate
5. Customs fees = duty + 1.10
6. Postal (الأرضية) = (duty + VAT) × 1% + 50
7. Total = customs fees + VAT + 5% + 8% + 10% + postal

## Exchange rates

Rates come from [ExchangeRate-API](https://www.exchangerate-api.com) (free, no key),
which publishes one snapshot per day (~2–3 AM Cairo). The browser saves it and keeps
using it until the next snapshot, so the rate is the same all day on every device.
Rates are rounded **down** (whole pound for rates ≥ 10 EGP). If the API is down, the
last saved rates are used, then the `fallback` values in `config.js`.
