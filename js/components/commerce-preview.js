import { formatPrice } from "./currency.js";
import { platform } from "../core/platform.js";

const escapeHTML = (value = "") => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[character]));

function safeImageSource(value) {
  const source = String(value || "").trim();
  if (!source) return "";
  if (/^(https:\/\/|blob:|\/)/i.test(source)) return source;
  return "";
}

/**
 * Shared, front-end-only commerce preview.
 * It deliberately does not create orders, collect payment credentials, or call a payment gateway.
 */
export function initCommercePreview() {
  let dialog = document.getElementById("commercePreviewDialog");
  if (!dialog) {
    dialog = document.createElement("dialog");
    dialog.id = "commercePreviewDialog";
    dialog.className = "commerce-preview-dialog";
    dialog.setAttribute("aria-labelledby", "commercePreviewTitle");
    dialog.innerHTML = `
      <div class="commerce-preview-shell">
        <header class="commerce-preview-header">
          <div>
            <span class="commerce-preview-kicker" id="commercePreviewKicker">GICOMM MARKETPLACE</span>
            <h2 id="commercePreviewTitle">Product preview</h2>
            <p id="commercePreviewSubtitle">Review the digital product before continuing.</p>
          </div>
          <button class="commerce-preview-close" type="button" data-commerce-action="close" aria-label="Close dialog" title="Close">×</button>
        </header>
        <div class="commerce-preview-steps" aria-label="Checkout progress">
          <span data-commerce-step="product" class="is-current"><i>1</i> Product</span>
          <span data-commerce-step="checkout"><i>2</i> Checkout</span>
        </div>
        <div class="commerce-preview-stage" id="commercePreviewStage"></div>
      </div>`;
    document.body.append(dialog);
  }

  const stage = dialog.querySelector("#commercePreviewStage");
  const heading = dialog.querySelector("#commercePreviewTitle");
  const subtitle = dialog.querySelector("#commercePreviewSubtitle");
  const kicker = dialog.querySelector("#commercePreviewKicker");
  let product = null;
  let paymentConfig = null;
  let wishlistToggle = null;
  let wishlistSaved = false;
  let wishlistBusy = false;
  let checkoutBusy = false;
  let previousFocus = null;
  let currentStep = "product";
  let closeTimer = null;
  let stageTransition = 0;

  stage.setAttribute("aria-live", "polite");
  stage.setAttribute("aria-atomic", "true");

  function setStageContent(markup) {
    stage.classList.remove("is-entering");
    stage.innerHTML = markup;
    stage.scrollTop = 0;
    const transition = ++stageTransition;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return;
    window.requestAnimationFrame(() => {
      if (transition === stageTransition) stage.classList.add("is-entering");
    });
  }

  stage.addEventListener("animationend", (event) => {
    if (event.target === stage.firstElementChild) stage.classList.remove("is-entering");
  });

  function closeDialog() {
    if (!dialog.open || dialog.classList.contains("is-closing")) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
      dialog.close();
      return;
    }
    dialog.classList.add("is-closing");
    closeTimer = window.setTimeout(() => {
      closeTimer = null;
      dialog.classList.remove("is-closing");
      if (dialog.open) dialog.close();
    }, 150);
  }

  function setProgress(step) {
    currentStep = step;
    dialog.dataset.step = step;
    dialog.querySelectorAll("[data-commerce-step]").forEach((node) => {
      const name = node.dataset.commerceStep;
      const active = name === step;
      const complete = ["product", "checkout", "complete"].indexOf(name) <
        ["product", "checkout", "complete"].indexOf(step);
      node.classList.toggle("is-current", active);
      node.classList.toggle("is-complete", complete);
      node.setAttribute("aria-current", active ? "step" : "false");
    });
  }

  function productImageMarkup() {
    const src = safeImageSource(product?.cover_url || product?.image_url || "");
    return src
      ? '<img src="' + escapeHTML(src) + '" alt="' + escapeHTML(product.title || "Digital product") + '" loading="eager" decoding="async">'
      : '<span class="commerce-preview-cover-fallback" aria-hidden="true">G</span>';
  }

  function showProduct() {
    setProgress("product");
    kicker.textContent = "PRODUCT OVERVIEW";
    heading.textContent = "Product overview";
    subtitle.textContent = "A quick look at this creator's digital product.";

    const category = product.category_name || product.category || "Digital";
    const type = product.type_name || product.product_type_name || "Digital product";
    const seller = product.seller_name || product.seller_display_name || "Gicomm creator";
    const fullSummary = String(product.tagline || product.description || "The creator has not added a short description yet.").trim();
    const summary = fullSummary.length > 176 ? fullSummary.slice(0,173).trimEnd() + "…" : fullSummary;
    const price = formatPrice(product.price, product.currency);
    const highlights = (Array.isArray(product.highlights) ? product.highlights : [])
      .map((item) => typeof item === "string" ? item : item?.name || item?.detail || "")
      .map((item) => String(item).trim())
      .filter(Boolean)
      .slice(0,3);
    const ratingValue = Number(product.rating);
    const rating = product.rating !== null && product.rating !== undefined
      && Number.isFinite(ratingValue) && ratingValue > 0
      ? '<div class="commerce-product-rating"><span aria-label="' + escapeHTML(ratingValue.toFixed(1)) + ' out of 5 stars">★ ' + escapeHTML(ratingValue.toFixed(1)) + '</span><small>' + escapeHTML(String(product.review_count || 0)) + ' reviews</small></div>'
      : "";
    const demoNotice = product.is_demo
      ? '<span class="commerce-preview-demo-badge">DEMO LISTING · SAMPLE CONTENT</span>'
      : "";
    const highlightsMarkup = highlights.length
      ? '<section class="commerce-overview-highlights"><strong>Key highlights</strong><ul>' +
        highlights.map((item) => '<li>' + escapeHTML(item) + '</li>').join("") +
        '</ul></section>'
      : "";
    const wishlistButtonMarkup = typeof wishlistToggle === "function"
      ? '<button class="commerce-wishlist-button" type="button" data-commerce-action="wishlist" aria-pressed="' + String(wishlistSaved) + '" ' +
        (wishlistBusy ? "disabled" : "") + '>' + (wishlistSaved ? "♥ Saved" : "♡ Wishlist") + '</button>'
      : "";

    setStageContent(`
      <div class="commerce-product-layout commerce-product-overview">
        <div class="commerce-product-visual">
          <div class="commerce-product-cover">${productImageMarkup()}</div>
          <div class="commerce-product-safe-note"><span aria-hidden="true">✓</span> Digital product on Gicomm</div>
        </div>
        <section class="commerce-product-copy">
          ${demoNotice}
          <div class="commerce-product-tags"><span>${escapeHTML(type)}</span><span>${escapeHTML(category)}</span></div>
          <h3>${escapeHTML(product.title || "Digital product")}</h3>
          <div class="commerce-product-meta">
            <p class="commerce-product-seller">By <strong>${escapeHTML(seller)}</strong></p>
            ${rating}
          </div>
          <p class="commerce-product-description commerce-product-summary">${escapeHTML(summary)}</p>
          ${highlightsMarkup}
          <div class="commerce-product-price-block"><small>Price</small><strong>${escapeHTML(price)}</strong></div>
          <div class="commerce-preview-actions">
            <button class="commerce-primary-button" type="button" data-commerce-action="checkout">Continue to checkout <span aria-hidden="true">→</span></button>
            <a class="commerce-secondary-link" href="product.html?id=${encodeURIComponent(String(product.id || ""))}">View full details</a>
            ${wishlistButtonMarkup}
          </div>
          ${typeof wishlistToggle === "function" ? '<p class="commerce-wishlist-status" data-commerce-wishlist-status role="status" aria-live="polite"></p>' : ""}
          <p class="commerce-preview-disclaimer">Secure checkout is handled by the payment provider. Gicomm never collects your PIN or OTP.</p>
        </section>
      </div>`);
  }

  function showCheckout(errorMessage = "") {
    setProgress("checkout");
    kicker.textContent = "SECURE CHECKOUT";
    heading.textContent = "Review your order";
    subtitle.textContent = "Continue to the payment provider's secure hosted page.";
    const price = formatPrice(product.price, product.currency);
    const methods = Array.isArray(paymentConfig?.methods) ? paymentConfig.methods : [];
    const configured = paymentConfig?.checkout_enabled === true;
    const methodCards = methods.map((method) => {
      const category = String(method.category || "Payment method");
      const availability = method.availability === "subject_to_merchant_activation"
        ? "Subject to merchant activation"
        : "Provider managed";
      return '<div class="commerce-payment-option commerce-payment-option-static" aria-label="' +
        escapeHTML(method.name) + ', ' + escapeHTML(availability) + '">' +
        '<span class="commerce-payment-mark" aria-hidden="true">' + escapeHTML(String(method.name||"").slice(0,2).toUpperCase()) + '</span>' +
        '<span><strong>' + escapeHTML(method.name) + '</strong><small>' + escapeHTML(category) + ' · ' + escapeHTML(availability) + '</small></span>' +
        '<i aria-hidden="true"></i></div>';
    }).join("");
    const errorMarkup = errorMessage
      ? '<div class="commerce-preview-notice" role="alert"><strong>Checkout unavailable</strong><p>' + escapeHTML(errorMessage) + '</p></div>'
      : "";
    const stateMarkup = configured
      ? '<div class="commerce-preview-notice"><strong>Sandbox checkout ready</strong><p>Payment will be completed on Midtrans. The channels shown on its hosted page depend on this merchant account\'s approved activation.</p></div>'
      : '<div class="commerce-preview-notice" role="status"><strong>Sandbox is not configured yet</strong><p>Gicomm is not opening a payment session. Merchant sandbox credentials and channel activation must be configured by the authorized account owner first.</p></div>';
    setStageContent(`
      <div class="commerce-checkout-layout">
        <section class="commerce-checkout-main">
          <div class="commerce-checkout-section-heading"><span>01</span><div><h3>Available payment channels</h3><p>Choose from the methods enabled by the merchant on Midtrans.</p></div></div>
          <div class="commerce-payment-options" role="list" aria-label="Supported payment channels">
            ${methodCards || '<p class="commerce-preview-empty">Payment channel information is unavailable.</p>'}
          </div>
          ${errorMarkup}
          ${stateMarkup}
          <div class="commerce-preview-notice">
            <strong>Your financial credentials stay with the provider</strong>
            <p>Gicomm never asks for or stores your bank sign-in, card PIN, CVV, wallet PIN, or OTP. Complete payment only on the verified hosted payment page.</p>
          </div>
          <div class="commerce-preview-actions commerce-checkout-actions">
            <button class="commerce-secondary-button" type="button" data-commerce-action="back">Back to product</button>
            <button class="commerce-primary-button" type="button" data-commerce-action="pay" ${configured && !checkoutBusy ? "" : "disabled"}>${checkoutBusy ? "Preparing secure checkout…" : "Open secure payment page"} <span aria-hidden="true">→</span></button>
          </div>
          <p class="commerce-preview-disclaimer">Sandbox only. A payment is marked successful only after a verified provider notification reaches Gicomm's backend.</p>
        </section>
        <aside class="commerce-order-summary">
          <span class="commerce-order-summary-label">ORDER SUMMARY</span>
          <div class="commerce-order-product">
            <div class="commerce-order-thumb">${productImageMarkup()}</div>
            <div><strong>${escapeHTML(product.title || "Digital product")}</strong><small>${escapeHTML(product.seller_name || "Gicomm creator")}</small></div>
          </div>
          <div class="commerce-order-line"><span>Digital product</span><strong>${escapeHTML(price)}</strong></div>
          <div class="commerce-order-line"><span>Shipping</span><strong>Rp0</strong></div>
          <div class="commerce-order-total"><span>Total</span><strong>${escapeHTML(price)}</strong></div>
          <p>Digital delivery will be enabled only after the order and payment state are verified.</p>
        </aside>
      </div>`);
  }

  function signInBeforeCheckout() {
    const next = "/product.html?id=" + encodeURIComponent(product.id) + "&checkout=1";
    window.location.assign("/login.html?next=" + encodeURIComponent(next));
  }

  async function startCheckout() {
    if (!product || product.is_demo) {
      paymentConfig = null;
      showCheckout("Demo listings are for browsing only and cannot be purchased.");
      return;
    }
    if (checkoutBusy) return;
    const identity = await platform.auth.getUser();
    if (identity.error) {
      signInBeforeCheckout();
      return;
    }
    if (!identity.data?.user) {
      signInBeforeCheckout();
      return;
    }
    paymentConfig = null;
    checkoutBusy = false;
    showCheckout();
    const result = await platform.commerce.getPaymentMethods();
    if (result.error) {
      showCheckout(result.error.message || "Payment configuration could not be checked.");
      return;
    }
    paymentConfig = result.data || null;
    showCheckout();
  }

  async function submitCheckout(button) {
    if (!product || product.is_demo || checkoutBusy || paymentConfig?.checkout_enabled !== true) return;
    checkoutBusy = true;
    button.disabled = true;
    button.textContent = "Preparing secure checkout…";
    dialog.setAttribute("aria-busy", "true");
    try {
      const result = await platform.commerce.createCheckout(product.id);
      if (result.error) {
        checkoutBusy = false;
        dialog.removeAttribute("aria-busy");
        showCheckout(result.error.message || "The payment session could not be created.");
        return;
      }
      const redirect = String(result.data?.redirect_url || "");
      if (!/^https:\/\/app\.sandbox\.midtrans\.com\/snap\/v2\/vtweb\//.test(redirect)) {
        checkoutBusy = false;
        dialog.removeAttribute("aria-busy");
        showCheckout("The provider returned an invalid sandbox checkout URL.");
        return;
      }
      window.location.assign(redirect);
    } catch (error) {
      checkoutBusy = false;
      dialog.removeAttribute("aria-busy");
      showCheckout(error?.message || "The payment session could not be created.");
    }
  }

  window.addEventListener("gicomm:currencychange",()=>{if(dialog.open){if(currentStep==="product")showProduct();else showCheckout();}});
  window.addEventListener("gicomm:currencyrate",()=>{if(dialog.open){if(currentStep==="product")showProduct();else showCheckout();}});

  function openProductPreview(nextProduct, options = {}) {
    if (!nextProduct || !nextProduct.id || !nextProduct.title) return false;
    product = {
      ...nextProduct,
      id: String(nextProduct.id),
      title: String(nextProduct.title),
      description: String(nextProduct.description || ""),
      price: Number(nextProduct.price || 0),
      currency: String(nextProduct.currency || "IDR"),
      category_name: String(nextProduct.category_name || nextProduct.category || "Digital"),
      type_name: String(nextProduct.type_name || nextProduct.product_type_name || "Digital product"),
      seller_name: String(nextProduct.seller_name || nextProduct.seller_display_name || "Gicomm creator"),
      cover_url: safeImageSource(nextProduct.cover_url || nextProduct.image_url || ""),
      is_demo: Boolean(nextProduct.is_demo),
      highlights: Array.isArray(nextProduct.highlights) ? nextProduct.highlights.slice(0,12) : [],
      included_files: Array.isArray(nextProduct.included_files) ? nextProduct.included_files.slice(0,20) : [],
      requirements: Array.isArray(nextProduct.requirements) ? nextProduct.requirements.slice(0,20) : [],
      compatibility: Array.isArray(nextProduct.compatibility) ? nextProduct.compatibility.slice(0,20) : [],
      languages: Array.isArray(nextProduct.languages) ? nextProduct.languages.slice(0,20) : [],
      gallery: Array.isArray(nextProduct.gallery) ? nextProduct.gallery.slice(0,6) : [],
      license: String(nextProduct.license||""),
      version: String(nextProduct.version||""),
      last_updated: String(nextProduct.last_updated||""),
      update_policy: String(nextProduct.update_policy||""),
      support_policy: String(nextProduct.support_policy||""),
    };
    paymentConfig = null;
    checkoutBusy = false;
    wishlistToggle = typeof options.onWishlistToggle === "function" ? options.onWishlistToggle : null;
    wishlistSaved = options.wishlistSaved === true;
    wishlistBusy = false;
    if (closeTimer) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }
    dialog.classList.remove("is-closing");
    dialog.removeAttribute("aria-busy");
    if (!dialog.open) previousFocus = document.activeElement;
    showProduct();
    if (!dialog.open) dialog.showModal();
    if (options.startAtCheckout) void startCheckout();
    dialog.querySelector('[data-commerce-action="close"]')?.focus({ preventScroll: true });
    return true;
  }

  async function handleWishlistToggle(button) {
    if (typeof wishlistToggle !== "function" || wishlistBusy) return;
    wishlistBusy = true;
    button.disabled = true;
    const statusNode = stage.querySelector("[data-commerce-wishlist-status]");
    if (statusNode) statusNode.textContent = "";
    try {
      const nextSaved = await wishlistToggle();
      if (typeof nextSaved !== "boolean") throw new Error("Wishlist tidak mengembalikan status yang valid.");
      wishlistSaved = nextSaved;
      button.setAttribute("aria-pressed", String(wishlistSaved));
      button.textContent = wishlistSaved ? "♥ Saved" : "♡ Wishlist";
      if (statusNode) statusNode.textContent = wishlistSaved ? "Produk tersimpan di wishlist." : "Produk dihapus dari wishlist.";
    } catch (error) {
      if (statusNode) statusNode.textContent = error?.message || "Wishlist tidak dapat diperbarui.";
    } finally {
      wishlistBusy = false;
      button.disabled = false;
    }
  }

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      closeDialog();
      return;
    }
    const action = event.target.closest("[data-commerce-action]");
    if (!action) return;
    if (action.dataset.commerceAction === "close") closeDialog();
    if (action.dataset.commerceAction === "checkout") void startCheckout();
    if (action.dataset.commerceAction === "wishlist") void handleWishlistToggle(action);
    if (action.dataset.commerceAction === "back") showProduct();
    if (action.dataset.commerceAction === "pay") void submitCheckout(action);
  });

  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeDialog();
  });

  dialog.addEventListener("close", () => {
    if (closeTimer) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }
    dialog.classList.remove("is-closing");
    dialog.removeAttribute("aria-busy");
    if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    previousFocus = null;
  });

  return { openProductPreview, close: closeDialog };
}
