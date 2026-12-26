const CURRENCY_KEY = "gicomm-display-currency";
let exchangeRate = null;
let exchangeRatePromise = null;

const isCurrency = (value) => value === "IDR" || value === "USD";
const languageDefault = () => String(document.documentElement.lang || "en").toLowerCase().startsWith("en") ? "USD" : "IDR";

export function getCurrencySetting() {
  try {
    const saved = localStorage.getItem(CURRENCY_KEY);
    return isCurrency(saved) ? saved : "auto";
  } catch {
    return "auto";
  }
}

export function getCurrencyPreference() {
  const setting = getCurrencySetting();
  return isCurrency(setting) ? setting : languageDefault();
}

export function setCurrencyPreference(value) {
  if (!["auto", "IDR", "USD"].includes(value)) return false;
  try {
    if (value === "auto") localStorage.removeItem(CURRENCY_KEY);
    else localStorage.setItem(CURRENCY_KEY, value);
  } catch {
    // Keep the current page usable when storage is unavailable.
  }
  window.dispatchEvent(new CustomEvent("gicomm:currencychange", {
    detail: { currency: getCurrencyPreference(), setting: getCurrencySetting() },
  }));
  if (getCurrencyPreference() === "USD") {
    void loadExchangeRate().catch(() => window.dispatchEvent(new Event("gicomm:currencyrateerror")));
  }
  return true;
}

export async function loadExchangeRate() {
  if (exchangeRate !== null) return exchangeRate;
  if (exchangeRatePromise) return exchangeRatePromise;
  exchangeRatePromise = (async () => {
    try {
      const response = await fetch("/api/exchange-rates?base=IDR", {
        credentials: "same-origin",
        headers: { Accept: "application/json" },
        cache: "no-store",
        signal: AbortSignal.timeout(7000),
      });
      const payload = await response.json().catch(() => null);
      const rate = Number(payload?.data?.rates?.USD);
      if (!response.ok || payload?.data?.base !== "IDR" || !Number.isFinite(rate) || rate <= 0) {
        throw new Error(payload?.error?.message || "Exchange rate is temporarily unavailable.");
      }
      exchangeRate = rate;
      window.dispatchEvent(new CustomEvent("gicomm:currencyrate", {
        detail: {
          rate,
          stale: Boolean(payload.data.stale),
          updatedAt: payload.data.updated_at || null,
        },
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

function formatRaw(amount, currency) {
  const locale = String(document.documentElement.lang || "en").toLowerCase().startsWith("en") ? "en-US" : "id-ID";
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

export function formatPrice(value, sourceCurrency = "IDR") {
  const source = isCurrency(sourceCurrency) ? sourceCurrency : "IDR";
  const target = getCurrencyPreference();
  let amount = Number(value ?? 0);
  if (!Number.isFinite(amount)) amount = 0;
  if (source !== target) {
    if (!exchangeRate) {
      void loadExchangeRate().catch(() => window.dispatchEvent(new Event("gicomm:currencyrateerror")));
      return formatRaw(amount, source);
    }
    amount = source === "IDR" ? amount * exchangeRate : amount / exchangeRate;
  }
  return formatRaw(amount, target);
}

export function bindCurrencyControl(elementOrId, onChange) {
  const select = typeof elementOrId === "string" ? document.getElementById(elementOrId) : elementOrId;
  if (!select) return () => {};
  const sync = () => {
    select.value = getCurrencySetting();
    if (typeof onChange === "function") onChange(getCurrencyPreference());
  };
  const change = () => {
    setCurrencyPreference(select.value);
    if (typeof onChange === "function") onChange(getCurrencyPreference());
  };
  select.value = getCurrencySetting();
  select.addEventListener("change", change);
  window.addEventListener("gicomm:currencychange", sync);
  window.addEventListener("gicomm:languagechange", sync);
  const onStorage = (event) => {
    if (event.key === CURRENCY_KEY) sync();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    select.removeEventListener("change", change);
    window.removeEventListener("gicomm:currencychange", sync);
    window.removeEventListener("gicomm:languagechange", sync);
    window.removeEventListener("storage", onStorage);
  };
}

window.addEventListener("gicomm:languagechange", () => {
  if (getCurrencySetting() === "auto") {
    window.dispatchEvent(new CustomEvent("gicomm:currencychange", {
      detail: { currency: getCurrencyPreference(), setting: "auto" },
    }));
  }
});
