import { platform } from "../core/platform.js";
import { initSitePreferences } from "../components/i18n.js?v=2";
import { formatPrice } from "../components/currency.js";

initSitePreferences();

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(window.location.search);
const orderId = String(params.get("order_id") || "");
const validOrderId = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(orderId);

const statusCopy = {
  pending: ["Waiting for payment", "Payment has not been confirmed yet. Complete any remaining step with the provider, then refresh this page."],
  paid: ["Payment verified", "The payment provider notification has been verified by Gicomm. Your order is marked as paid."],
  expired: ["Payment expired", "The provider reported that this payment session expired. No delivery was started."],
  failed: ["Payment unsuccessful", "The provider reported an unsuccessful payment. You can return to the marketplace and try again."],
  refunded: ["Refund recorded", "The provider reported a refund. Contact Gicomm support if you need help with the order."],
  disputed: ["Payment under review", "The provider reported a dispute or chargeback. Digital delivery is paused while the order is reviewed."],
};

function showError(message) {
  $("paymentResultError").hidden = false;
  $("paymentResultError").textContent = message;
}

function clearError() {
  $("paymentResultError").hidden = true;
  $("paymentResultError").textContent = "";
}

function renderOrder(order) {
  const details = statusCopy[order.status] || ["Status unavailable", "Gicomm received an unknown order state. Contact support before taking another action."];
  $("paymentResultTitle").textContent = details[0];
  $("paymentResultDescription").textContent = details[1];
  $("paymentResultOrder").textContent = order.id || orderId;
  $("paymentResultProduct").textContent = order.product_title || "Digital product";
  $("paymentResultTotal").textContent = formatPrice(order.amount, order.currency || "IDR");
  $("paymentResultStatus").textContent = String(order.status || "unknown").replaceAll("_", " ");
  $("paymentResultMethod").textContent = order.payment_type || "Not selected yet";
}

async function loadOrder() {
  clearError();
  if (!validOrderId) {
    showError("The order reference in this page is invalid.");
    return;
  }
  $("paymentResultRefresh").disabled = true;
  $("paymentResultRefresh").textContent = "Checking…";
  try {
    const identity = await platform.auth.getUser();
    if (identity.error || !identity.data?.user) {
      const next = window.location.pathname + window.location.search;
      window.location.assign("/login.html?next=" + encodeURIComponent(next));
      return;
    }
    const result = await platform.commerce.getOrder(orderId);
    if (result.error) throw result.error;
    if (!result.data) throw new Error("This order is not available in your account.");
    renderOrder(result.data);
  } catch (error) {
    showError(error?.message || "The latest order status could not be loaded.");
  } finally {
    $("paymentResultRefresh").disabled = false;
    $("paymentResultRefresh").textContent = "Refresh order status";
  }
}

$("paymentResultRefresh").addEventListener("click", () => void loadOrder());
window.addEventListener("gicomm:currencychange", () => void loadOrder());
window.addEventListener("gicomm:currencyrate", () => void loadOrder());
$("paymentResultOrder").textContent = validOrderId ? orderId : "Invalid order reference";
void loadOrder();
