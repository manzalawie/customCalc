/**
 * ============================================================
 *  CALC — pure calculation functions (no HTML here).
 *  All numbers come from CONFIG (js/config.js).
 * ============================================================
 */
const Calc = (() => {
  const pct = (amount, rate) => (amount * rate) / 100;

  /**
   * One item of a tariff.
   * @param {object} item
   *   value      – declared value in EGP
   *   dutyRate   – customs duty % (0 = exempt)
   *   vat        – apply 14% VAT? (true/false)
   *   surcharges – { dev5: true, fee8: false, dev10: true }
   *
   * Order:
   *   1. customs value = value + 2%
   *   2. duty          = customs value × duty%
   *   3. VAT 14%       = (customs value + duty) × 14%
   *   4. 5% / 8% / 10% = (customs value + duty + VAT) × rate
   */
  function tariffItem({ value, dutyRate, vat, surcharges }) {
    const t = CONFIG.tariff;

    const customsValue = value + pct(value, t.insuranceRate);
    const duty = pct(customsValue, dutyRate);
    const vatAmount = vat ? pct(customsValue + duty, t.vatRate) : 0;
    const afterVat = customsValue + duty + vatAmount;

    const extras = {};
    t.surcharges.forEach((s) => {
      extras[s.key] = surcharges[s.key] ? pct(afterVat, s.rate) : 0;
    });

    return { customsValue, duty, vat: vatAmount, ...extras };
  }

  /** Adds up several items and applies the fixed/postal fees once. */
  function tariffTotal(items) {
    const t = CONFIG.tariff;
    const keys = ["customsValue", "duty", "vat", ...t.surcharges.map((s) => s.key)];

    const sum = Object.fromEntries(keys.map((k) => [k, 0]));
    items.map(tariffItem).forEach((r) => keys.forEach((k) => (sum[k] += r[k])));

    const customsFees = sum.duty + t.fixedCustomsFee;
    const postal = pct(sum.duty + sum.vat, t.postal.percent) + t.postal.base;
    const surchargeTotal = t.surcharges.reduce((acc, s) => acc + sum[s.key], 0);

    return {
      ...sum,
      customsFees,
      postal,
      total: customsFees + sum.vat + surchargeTotal + postal,
      // Columns of the customs system screen
      system: {
        declaredValue: sum.customsValue,
        customsFees,
        taxAmount: sum.vat,
        postalFees: postal,
        fees8: sum.fee8 || 0,
        devFee: (sum.dev5 || 0) + (sum.dev10 || 0),
      },
    };
  }

  /**
   * Cigarettes / cigars.
   * @param {object} p  type ("cigarettes" | "cigars"), value, count, weight
   */
  function tobacco({ type, value, count, weight }) {
    const cfg = CONFIG.tobacco;
    const customsValue = value + pct(value, CONFIG.tariff.insuranceRate);

    let duty, tax;
    if (type === "cigarettes") {
      duty = cfg.cigarettes.dutyPerGram * weight;
      tax = cfg.cigarettes.taxOnValue * customsValue + cfg.cigarettes.taxPerUnit * count;
    } else {
      duty = cfg.cigars.dutyPerGram * weight;
      tax = pct(customsValue + duty, cfg.cigars.taxRate);
    }

    const customsFees = duty + CONFIG.tariff.fixedCustomsFee;
    const postal = pct(customsValue + duty, cfg.postal.percent) + cfg.postal.base;

    return {
      customsValue,
      customsFees,
      vat: tax,
      postal,
      total: customsFees + tax + postal,
      system: {
        declaredValue: customsValue,
        customsFees,
        taxAmount: tax,
        postalFees: postal,
        fees8: 0,
        devFee: 0,
      },
    };
  }

  return { tariffItem, tariffTotal, tobacco };
})();
