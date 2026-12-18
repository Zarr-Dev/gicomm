const CURRENCY_KEY = "gicomm-display-currency";
let exchangeRate = null;
let exchangeRatePromise = null;

function validCurrency(value) {
  return value === "IDR" || value === "USD";
}

function localeForCurrency() {
  const declared = String(document.documentElement.lang || "").toLowerCase();
  return declared.startsWith("en") ? "en-US" : "id-ID";
}

export function getCurrencyPreference() {
  try {
    const saved = localStorage.getItem(CURRENCY_KEY);
    if (validCurrency(saved)) return saved;
  } catch {
    // Preferences are optional; use the language default.
  }
  return localeForCurrency() === "en-US" ? "USD" : "IDR";
}

export function setCurrencyPreference(currency) {
  if (!validCurrency(currency)) return;
  try {
    localStorage.setItem(CURRENCY_KEY, currency);
  } catch {
    // Keep the current tab functional when storage is unavailable.
  }
  window.dispatchEvent(new CustomEvent("gicomm:currencychange", { detail: { currency } }));
}

export async function loadExchangeRate() {
  if (exchangeRate !== null) return exchangeRate;
  if (exchangeRatePromise) return exchangeRatePromise;

  exchangeRatePromise = (async () => {
    try {
      const response = await fetch("/api/exchange-rates?base=IDR", {
        method: "GET",
        credentials: "same-origin",
        headers: { Accept: "application/json" },
        cache: "no-store",
      });
      const payload = await response.json().catch(() => null);
      const rate = Number(payload?.data?.rates?.USD);
      if (!response.ok || payload?.data?.base !== "IDR" || !Number.isFinite(rate) || rate <= 0) {
        throw new Error(payload?.error?.message || "Kurs USD belum tersedia.");
      }
      exchangeRate = rate;
      window.dispatchEvent(new CustomEvent("gicomm:currencyrate", {
        detail: { rate, stale: Boolean(payload.data.stale), updatedAt: payload.data.updated_at || null },
      }));
      return exchangeRate;
    } catch (error) {
      exchangeRate = null;
      throw error;
    } finally {
      exchangeRatePromise = null;
    }
  })();

  return exchangeRatePromise;
}

export function formatPrice(value, sourceCurrency = "IDR", preferredCurrency = getCurrencyPreference()) {
  const source = validCurrency(sourceCurrency) ? sourceCurrency : "IDR";
  const target = validCurrency(preferredCurrency) ? preferredCurrency : source;
  let amount = Number(value ?? 0);
  if (!Number.isFinite(amount)) amount = 0;

  if (source !== target) {
    if (source === "IDR" && target === "USD" && exchangeRate) amount *= exchangeRate;
    else if (source === "USD" && target === "IDR" && exchangeRate) amount /= exchangeRate;
    else return formatRaw(amount, source);
  }
  return formatRaw(amount, target);
}

function formatRaw(amount, currency) {
  const locale = localeForCurrency();
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      minimumFractionDigits: currency === "USD" ? 2 : 0,
      maximumFractionDigits: currency === "USD" ? 2 : 0,
    }).format(amount);
  } catch {
    return amount.toLocaleString(locale) + " " + currency;
  }
}

export function currencyStatusLabel() {
  return exchangeRate === null
    ? "Kurs otomatis mengikuti bahasa tampilan; konversi USD memerlukan koneksi kurs."
    : "Harga dikonversi dari IDR menggunakan kurs referensi terbaru yang tersedia.";
}

export function bindCurrencyControl(elementOrId, onChange) {
  const select = typeof elementOrId === "string"
    ? document.getElementById(elementOrId)
    : elementOrId;
  if (!select) return () => {};

  select.value = getCurrencyPreference();
  const change = () => {
    setCurrencyPreference(select.value);
    if (select.value === "USD") {
      void loadExchangeRate().catch(() => {
        window.dispatchEvent(new CustomEvent("gicomm:currencyrateerror"));
      });
    }
    if (typeof onChange === "function") onChange(select.value);
  };
  const sync = () => {
    select.value = getCurrencyPreference();
    if (typeof onChange === "function") onChange(select.value);
  };
  select.addEventListener("change", change);
  window.addEventListener("gicomm:currencychange", sync);
  window.addEventListener("storage", (event) => {
    if (event.key === CURRENCY_KEY) sync();
  });

  if (getCurrencyPreference() === "USD") {
    void loadExchangeRate().catch(() => {
      window.dispatchEvent(new CustomEvent("gicomm:currencyrateerror"));
    });
  }

  return () => {
    select.removeEventListener("change", change);
    window.removeEventListener("gicomm:currencychange", sync);
  };
}
