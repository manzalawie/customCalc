/**
 * ============================================================
 *  LAYOUT — shared header, footer and small UI helpers.
 *  Edit the menu ONCE here and it changes on every page.
 *
 *  Each page sets <body data-page="..."> to highlight its link.
 * ============================================================
 */
const NAV_LINKS = [
  { page: "home", href: "index.html", icon: "fa-house", text: "الرئيسية" },
  { page: "egp", href: "egpCurrency.html", icon: "fa-calculator", text: "التضريبة بالجنيه المصري" },
  { page: "foreign", href: "foreignCur.html", icon: "fa-globe", text: "التضريبة بالعملات الأجنبية" },
  { page: "tobacco", href: "segar.html", icon: "fa-smoking", text: "تضريبة السجائر" },
  { page: "rates", href: "currView.html", icon: "fa-coins", text: "أسعار العملات" },
];

const UI = {
  /** 1234.5 → "1,234.50" */
  money(n) {
    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number.isFinite(n) ? n : 0);
  },

  /** Read a number input; empty / invalid → 0 */
  num(input) {
    const v = parseFloat(input.value);
    return Number.isFinite(v) && v > 0 ? v : 0;
  },

  /** Fill every [data-out="name"] inside `root` from an object. */
  fill(root, values) {
    root.querySelectorAll("[data-out]").forEach((el) => {
      const v = values[el.dataset.out];
      if (v !== undefined) el.textContent = UI.money(v);
    });
  },

  /**
   * Builds the results panel.
   * @param {HTMLElement} root
   * @param {Array<{key,label}>} rows – lines shown above the total
   */
  renderResults(root, rows) {
    const SYSTEM_COLUMNS = [
      ["declaredValue", "Declared Value"],
      ["customsFees", "Customs Fees"],
      ["taxAmount", "Tax Amount"],
      ["postalFees", "Postal Fees"],
      ["fees8", "Fees 8%"],
      ["devFee", "Dev. Fee"],
    ];

    root.innerHTML = `
      <h2 class="panel-title"><i class="fa-solid fa-receipt"></i> النتيجة</h2>
      <dl class="breakdown">
        ${rows
          .map(
            (r) => `
          <div class="line">
            <dt>${r.label}</dt>
            <dd data-out="${r.key}">0.00</dd>
          </div>`
          )
          .join("")}
      </dl>
      <div class="grand-total">
        <span>المبلغ الكلي المطلوب تحصيله<small>بدون رسوم العرض</small></span>
        <strong><span data-out="total">0.00</span> <small>ج.م</small></strong>
      </div>

      <div class="system-head">
        <h3><i class="fa-solid fa-desktop"></i> شكل الكشف على السيستم</h3>
        <button type="button" class="btn btn-ghost btn-sm" data-copy>
          <i class="fa-regular fa-copy"></i> نسخ
        </button>
      </div>
      <div class="table-wrap" dir="ltr">
        <table class="system-table">
          <thead><tr>${SYSTEM_COLUMNS.map(([, t]) => `<th>${t}</th>`).join("")}</tr></thead>
          <tbody><tr>${SYSTEM_COLUMNS.map(([k]) => `<td data-sys="${k}">0.00</td>`).join("")}</tr></tbody>
        </table>
      </div>`;

    root.querySelector("[data-copy]").addEventListener("click", () => {
      const values = [...root.querySelectorAll("[data-sys]")].map((td) => td.textContent.replace(/,/g, ""));
      navigator.clipboard.writeText(values.join("\t")).then(() => UI.toast("تم النسخ ✓"));
    });
  },

  /** Writes a Calc result object into a panel built by renderResults. */
  showResult(root, result) {
    UI.fill(root, result);
    root.querySelectorAll("[data-sys]").forEach((td) => {
      td.textContent = UI.money(result.system[td.dataset.sys]);
    });
  },

  /** Short toast message at the bottom of the screen. */
  toast(text) {
    let el = document.querySelector(".toast");
    if (!el) {
      el = document.createElement("div");
      el.className = "toast";
      document.body.appendChild(el);
    }
    el.textContent = text;
    el.classList.add("show");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("show"), 1800);
  },
};

(function renderLayout() {
  const current = document.body.dataset.page;
  const site = CONFIG.site;

  const links = NAV_LINKS.map(
    (l) => `
      <a href="${l.href}" class="nav-link ${l.page === current ? "active" : ""}">
        <i class="fa-solid ${l.icon}"></i><span>${l.text}</span>
      </a>`
  ).join("");

  document.body.insertAdjacentHTML(
    "afterbegin",
    `
    <div class="topbar"></div>
    <header class="site-header">
      <div class="container header-inner">
        <a href="index.html" class="brand">
          <img src="images/logo.svg" alt="" width="44" height="44" />
          <span class="brand-text">
            <strong>${site.name}</strong>
            <small>الجمارك البريدية — جمهورية مصر العربية</small>
          </span>
        </a>
        <button class="nav-toggle" aria-label="القائمة" aria-expanded="false">
          <i class="fa-solid fa-bars"></i>
        </button>
        <nav class="main-nav">${links}</nav>
      </div>
    </header>`
  );

  document.body.insertAdjacentHTML(
    "beforeend",
    `
    <footer class="site-footer">
      <div class="container">
        <p class="verse">﴿ وَمَا أَسْأَلُكُمْ عَلَيْهِ مِنْ أَجْرٍ إِنْ أَجْرِيَ إِلَّا عَلَىٰ رَبِّ الْعَالَمِينَ ﴾</p>
        <div class="footer-row">
          <span>&copy; ${new Date().getFullYear()} <a href="index.html">${site.group}</a> — جميع الحقوق محفوظة</span>
          <span>تصميم
            <a href="https://wa.me/${site.whatsapp}" target="_blank" rel="noopener">
              <i class="fa-brands fa-whatsapp"></i> ${site.designer}
            </a>
          </span>
        </div>
      </div>
    </footer>`
  );

  // Mobile menu
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".main-nav");
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
  });
})();
