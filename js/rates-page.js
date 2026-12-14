/**
 * ============================================================
 *  RATES — fills any exchange-rate table / ticker on the page.
 *  Used by currView.html (full table) and index.html (ticker).
 * ============================================================
 */
(async function RatesPage() {
  const table = document.getElementById("ratesTable");
  const ticker = document.getElementById("ratesTicker");
  const status = document.getElementById("rateStatus");
  if (!table && !ticker) return;

  const today = await Rates.load();
  const info = Rates.describe(today);

  if (status) {
    status.textContent = info.text;
    status.classList.toggle("warn", !info.ok);
  }

  if (table) {
    table.innerHTML = CONFIG.currencies
      .map(
        (c) => `
        <tr>
          <td><span class="code-badge">${c.code}</span> ${c.name}</td>
          <td class="num">${today.rates[c.code] !== undefined ? UI.money(today.rates[c.code]) : "—"}</td>
        </tr>`
      )
      .join("");
  }

  if (ticker) {
    ticker.innerHTML = ["USD", "EUR", "GBP", "SAR"]
      .map(
        (code) => `
        <div class="tick">
          <span class="code-badge">${code}</span>
          <strong>${UI.money(today.rates[code])}</strong>
          <small>ج.م</small>
        </div>`
      )
      .join("");
  }
})();
