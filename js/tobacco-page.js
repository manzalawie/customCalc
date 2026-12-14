/**
 * ============================================================
 *  TOBACCO PAGE — segar.html (cigarettes / cigars).
 * ============================================================
 */
(function TobaccoPage() {
  const page = document.getElementById("tobacco");
  if (!page) return;

  const typeButtons = page.querySelectorAll("[data-type]");
  const fields = {
    value: document.getElementById("value"),
    count: document.getElementById("count"),
    weight: document.getElementById("weight"),
  };
  const resultsBox = document.getElementById("results");
  const notice = document.getElementById("tobaccoNotice");

  // Which inputs each type needs
  const FIELDS_BY_TYPE = {
    cigarettes: ["value", "count", "weight"],
    cigars: ["value", "weight"],
    tobacco: [], // no formula yet
  };

  UI.renderResults(resultsBox, [
    { key: "customsValue", label: "القيمة الجمركية" },
    { key: "customsFees", label: `رسوم الجمارك <small>(شامل ${CONFIG.tariff.fixedCustomsFee})</small>` },
    { key: "vat", label: "الضريبة" },
    { key: "postal", label: "الأرضية" },
  ]);

  let type = "cigarettes";

  function setType(newType) {
    type = newType;
    typeButtons.forEach((b) => b.classList.toggle("active", b.dataset.type === type));
    Object.entries(fields).forEach(([name, input]) => {
      input.closest(".field").hidden = !FIELDS_BY_TYPE[type].includes(name);
    });
    notice.hidden = type !== "tobacco";
    update();
  }

  function update() {
    if (type === "tobacco") {
      UI.showResult(resultsBox, Calc.tobacco({ type: "cigars", value: 0, count: 0, weight: 0 }));
      return;
    }
    const result = Calc.tobacco({
      type,
      value: UI.num(fields.value),
      count: UI.num(fields.count),
      weight: UI.num(fields.weight),
    });
    UI.showResult(resultsBox, result);
  }

  typeButtons.forEach((b) => b.addEventListener("click", () => setType(b.dataset.type)));
  page.addEventListener("input", update);
  document.getElementById("reset").addEventListener("click", () => {
    Object.values(fields).forEach((i) => (i.value = ""));
    update();
  });

  setType("cigarettes");
})();
