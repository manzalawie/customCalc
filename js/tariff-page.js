/**
 * ============================================================
 *  TARIFF PAGE — used by egpCurrency.html AND foreignCur.html.
 *  The page says which mode it is with <main data-mode="egp|foreign">.
 *  Results update live while typing.
 * ============================================================
 */
(function TariffPage() {
  const page = document.getElementById("tariff");
  if (!page) return;

  const isForeign = page.dataset.mode === "foreign";
  const itemsBox = document.getElementById("items");
  const resultsBox = document.getElementById("results");
  const currencySelect = document.getElementById("currency");
  const rateInput = document.getElementById("rate");
  const rateStatus = document.getElementById("rateStatus");

  /* ---------- Result rows (label + which Calc value) ---------- */
  const t = CONFIG.tariff;
  UI.renderResults(resultsBox, [
    { key: "customsValue", label: `القيمة الجمركية <small>(شامل ${t.insuranceRate}%)</small>` },
    { key: "customsFees", label: `رسوم الجمارك <small>(شامل ${t.fixedCustomsFee})</small>` },
    { key: "vat", label: `ضريبة القيمة المضافة ${t.vatRate}%` },
    ...t.surcharges.map((s) => ({ key: s.key, label: `${s.label} <small>(بعد الضريبة)</small>` })),
    { key: "postal", label: "الأرضية" },
  ]);

  /* ---------- Items ---------- */
  const dutyOptions = t.dutyRates
    .map((r) => `<option value="${r}">${r === 0 ? "معفي" : r + " %"}</option>`)
    .join("");

  const switchHtml = (field, label, on) => `
    <label class="switch">
      <input type="checkbox" data-field="${field}" ${on ? "checked" : ""} />
      <span class="track"></span><span class="switch-label">${label}</span>
    </label>`;

  function addItem() {
    const card = document.createElement("div");
    card.className = "item-card";
    card.innerHTML = `
      <div class="item-head">
        <span class="item-badge"><i class="fa-solid fa-box"></i> <span class="item-no"></span></span>
        <button type="button" class="icon-btn" data-remove title="حذف الصنف">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      </div>
      <div class="grid-2">
        <div class="field">
          <label>القيمة <span class="unit">${isForeign ? "بالعملة الأجنبية" : "ج.م"}</span></label>
          <input type="number" inputmode="decimal" min="0" step="any" placeholder="0.00" data-field="value" />
          ${isForeign ? '<small class="hint" data-egp></small>' : ""}
        </div>
        <div class="field">
          <label>نسبة الجمارك</label>
          <select data-field="dutyRate">${dutyOptions}</select>
        </div>
      </div>
      <div class="switches">
        ${switchHtml("vat", `ضريبة ${t.vatRate}%`, true)}
        ${t.surcharges.map((s) => switchHtml(s.key, s.label, s.defaultOn)).join("")}
      </div>`;

    card.querySelector("[data-remove]").addEventListener("click", () => {
      card.remove();
      renumber();
      update();
    });

    itemsBox.appendChild(card);
    renumber();
    card.querySelector('[data-field="value"]').focus();
  }

  function renumber() {
    const cards = itemsBox.querySelectorAll(".item-card");
    cards.forEach((c, i) => {
      c.querySelector(".item-no").textContent = `صنف ${i + 1}`;
      c.querySelector("[data-remove]").hidden = cards.length === 1;
    });
  }

  /* ---------- Reading the form ---------- */
  const currentRate = () => (isForeign ? UI.num(rateInput) : 1);

  function readItems() {
    const rate = currentRate();
    return [...itemsBox.querySelectorAll(".item-card")].map((card) => {
      const get = (f) => card.querySelector(`[data-field="${f}"]`);
      const value = UI.num(get("value"));

      const egpHint = card.querySelector("[data-egp]");
      if (egpHint) egpHint.textContent = value ? `≈ ${UI.money(value * rate)} ج.م` : "";

      return {
        value: value * rate,
        dutyRate: Number(get("dutyRate").value),
        vat: get("vat").checked,
        surcharges: Object.fromEntries(t.surcharges.map((s) => [s.key, get(s.key).checked])),
      };
    });
  }

  function update() {
    UI.showResult(resultsBox, Calc.tariffTotal(readItems()));
  }

  function reset() {
    itemsBox.innerHTML = "";
    addItem();
    update();
  }

  /* ---------- Foreign currency ---------- */
  async function setupCurrencies() {
    const today = await Rates.load();
    const status = Rates.describe(today);
    rateStatus.textContent = status.text;
    rateStatus.classList.toggle("warn", !status.ok);

    currencySelect.innerHTML = CONFIG.currencies
      .map((c) => `<option value="${c.code}">${c.name} (${c.code})${c.key ? " — " + c.key.toUpperCase() : ""}</option>`)
      .join("");

    const pick = (code) => {
      currencySelect.value = code;
      rateInput.value = today.rates[code] ?? "";
      update();
    };

    currencySelect.addEventListener("change", () => pick(currencySelect.value));
    pick(CONFIG.currencies[0].code);

    // Keyboard shortcuts (D = dollar, E = euro, G = pound …)
    page.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      const match = CONFIG.currencies.find((c) => c.key && c.key === e.key.toLowerCase());
      if (match) {
        e.preventDefault();
        pick(match.code);
        UI.toast(match.name);
      }
    });
  }

  /* ---------- Wire up ---------- */
  page.addEventListener("input", update);
  page.addEventListener("change", update);
  document.getElementById("addItem").addEventListener("click", addItem);
  document.getElementById("reset").addEventListener("click", reset);

  addItem();
  update();
  if (isForeign) setupCurrencies();
})();
