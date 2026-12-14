/**
 * ============================================================
 *  RATES — today's exchange rates (EGP per 1 unit of currency).
 *
 *  • Fetched once from the API, then saved in the browser.
 *  • The saved value is reused until the API's next daily update
 *    (~2–3 AM Cairo time), so the rate never changes during the day.
 *  • Every rate is rounded DOWN (see CONFIG.rates.roundDown).
 *  • If the API is down: last saved rates → CONFIG fallback rates.
 *
 *  Usage:  const today = await Rates.load();
 *          today.rates.USD  → 53
 * ============================================================
 */
const Rates = (() => {
  const STORAGE_KEY = "customCalc.dailyRates.v1";
  let cache = null;

  function roundDown(rate) {
    const rule = CONFIG.rates.roundDown.find((r) => rate >= r.min);
    const step = rule ? rule.step : 0.01;
    // the tiny epsilon avoids float errors like 6.8 → 6.7999
    return Number((Math.floor(rate / step + 1e-9) * step).toFixed(2));
  }

  function readSaved() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY));
    } catch {
      return null;
    }
  }

  function save(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      /* private mode / storage full — ignore */
    }
  }

  async function fetchFromApi() {
    const res = await fetch(CONFIG.rates.apiUrl, { cache: "no-store" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const json = await res.json();
    if (json.result !== "success") throw new Error("API error");

    // API gives "units of X per 1 EGP" → flip to "EGP per 1 X".
    const rates = {};
    CONFIG.currencies.forEach(({ code }) => {
      const perEgp = json.rates[code];
      if (perEgp) rates[code] = roundDown(1 / perEgp);
    });

    return {
      rates,
      publishedAt: json.time_last_update_unix * 1000,
      validUntil: json.time_next_update_unix * 1000,
    };
  }

  function applyOverrides(rates) {
    return { ...rates, ...CONFIG.rates.manualOverrides };
  }

  /**
   * @returns {Promise<{rates, source, publishedAt}>}
   *   source: "api" | "saved" | "stale" | "fallback"
   */
  async function load() {
    if (cache) return cache;

    const saved = readSaved();
    if (saved && Date.now() < saved.validUntil) {
      cache = { ...saved, rates: applyOverrides(saved.rates), source: "saved" };
      return cache;
    }

    try {
      const fresh = await fetchFromApi();
      save(fresh);
      cache = { ...fresh, rates: applyOverrides(fresh.rates), source: "api" };
    } catch (err) {
      console.warn("Exchange-rate API unavailable:", err);
      cache = saved
        ? { ...saved, rates: applyOverrides(saved.rates), source: "stale" }
        : { rates: applyOverrides(CONFIG.rates.fallback), source: "fallback", publishedAt: null };
    }
    return cache;
  }

  /** Human-readable status line for the UI. */
  function describe({ source, publishedAt }) {
    const date = publishedAt
      ? new Intl.DateTimeFormat("ar-EG", {
          timeZone: "Africa/Cairo",
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        }).format(new Date(publishedAt))
      : "";

    switch (source) {
      case "api":
      case "saved":
        return { ok: true, text: `أسعار يوم ${date} — ثابتة طوال اليوم` };
      case "stale":
        return { ok: false, text: `تعذر التحديث — آخر أسعار محفوظة (${date})` };
      default:
        return { ok: false, text: "تعذر الاتصال — أسعار احتياطية من الإعدادات" };
    }
  }

  return { load, describe, roundDown };
})();
