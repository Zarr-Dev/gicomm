import { formatPrice } from "./currency.js";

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
          <span data-commerce-step="complete"><i>3</i> Complete</span>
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
  let selectedPayment = "qris";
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
    heading.textContent = product.title || "Digital product";
    subtitle.textContent = "Review the creator, description, and price before checkout.";
    const category = product.category_name || product.category || "Digital";
    const type = product.type_name || product.product_type_name || "Digital product";
    const seller = product.seller_name || product.seller_display_name || "Gicomm creator";
    const description = product.description || "The creator has not added a description for this product.";
    const price = formatPrice(product.price, product.currency);
    const highlights = Array.isArray(product.highlights) ? product.highlights.slice(0,4) : [];
    const includedFiles = Array.isArray(product.included_files) ? product.included_files : [];
    const rating = Number.isFinite(Number(product.rating)) && product.rating !== null
      ? '<div class="commerce-product-rating"><span aria-label="'+escapeHTML(String(product.rating))+' out of 5 stars">★ '+escapeHTML(String(product.rating))+'</span><small>'+escapeHTML(String(product.review_count||0))+' reviews</small></div>'
      : "";
    const demoNotice = product.is_demo
      ? '<span class="commerce-preview-demo-badge">DEMO LISTING · SAMPLE CONTENT</span>'
      : "";
    const tagline = product.tagline ? '<p class="commerce-product-tagline">'+escapeHTML(product.tagline)+'</p>' : "";
    const highlightsMarkup = highlights.length
      ? '<ul class="commerce-product-highlights">'+highlights.map((item)=>'<li>'+escapeHTML(item)+'</li>').join("")+'</ul>'
      : "";
    const listMarkup = (items) => items.length
      ? '<ul class="commerce-product-spec-list">'+items.map((item)=>'<li>'+escapeHTML(typeof item==="string"?item:item.name||item.detail||"Included item")+'</li>').join("")+'</ul>'
      : "";
    const includedMarkup = includedFiles.length
      ? '<section class="commerce-product-detail-block"><h4>What is included</h4>'+listMarkup(includedFiles)+'</section>'
      : "";
    const specs = [
      ["System requirements",product.requirements],
      ["Compatibility",product.compatibility],
      ["Supported languages",product.languages],
    ].filter(([,items])=>Array.isArray(items)&&items.length);
    const specsMarkup = specs.map(([label,items])=>'<section class="commerce-product-detail-block"><h4>'+label+'</h4>'+listMarkup(items)+'</section>').join("");
    const policyMarkup = [
      ["License",product.license],
      ["Version",product.version],
      ["Last updated",product.last_updated],
      ["Updates",product.update_policy],
      ["Support",product.support_policy],
    ].filter(([,value])=>String(value||"").trim()).map(([label,value])=>
      '<div class="commerce-product-fact"><small>'+label+'</small><strong>'+escapeHTML(value)+'</strong></div>'
    ).join("");
    const galleryMarkup = (product.gallery||[]).slice(0,6).filter((item)=>item.src)
      .map((item)=>'<img src="'+escapeHTML(item.src)+'" alt="'+escapeHTML(item.alt||product.title)+'" loading="lazy">').join("");
    setStageContent(`
      <div class="commerce-product-layout">
        <div class="commerce-product-visual">
          <div class="commerce-product-cover">${productImageMarkup()}</div>
          ${galleryMarkup?'<div class="commerce-product-gallery">'+galleryMarkup+'</div>':""}
          <div class="commerce-product-safe-note"><span aria-hidden="true">✓</span> Digital product on Gicomm</div>
        </div>
        <section class="commerce-product-copy">
          ${demoNotice}
          <div class="commerce-product-tags"><span>${escapeHTML(type)}</span><span>${escapeHTML(category)}</span></div>
          <h3>${escapeHTML(product.title || "Digital product")}</h3>
          ${tagline}
          <p class="commerce-product-seller">By <strong>${escapeHTML(seller)}</strong></p>
          ${rating}
          <p class="commerce-product-description">${escapeHTML(description)}</p>
          ${highlightsMarkup}
          ${includedMarkup}
          ${specsMarkup}
          ${policyMarkup?'<section class="commerce-product-detail-block"><h4>Product information</h4><div class="commerce-product-facts">'+policyMarkup+'</div></section>':""}
          <div class="commerce-product-price-block"><small>Price</small><strong>${escapeHTML(price)}</strong></div>
          <div class="commerce-preview-actions">
            <button class="commerce-primary-button" type="button" data-commerce-action="checkout">Continue to checkout <span aria-hidden="true">→</span></button>
            <a class="commerce-secondary-link" href="product.html?id=${encodeURIComponent(String(product.id || ""))}">View full details</a>
          </div>
          <p class="commerce-preview-disclaimer">Preview only. Gicomm is not processing payments, creating real orders, or delivering files yet.</p>
        </section>
      </div>`);
  }

  function showCheckout() {
    setProgress("checkout");
    kicker.textContent = "CHECKOUT PREVIEW";
    heading.textContent = "Review your order";
    subtitle.textContent = "Digital items have no shipping fee. Choose a sample payment method.";
    const price = formatPrice(product.price, product.currency);
    const methods = [
      { id: "qris", name: "QRIS", detail: "Scan-to-pay · preview" },
      { id: "wallet", name: "E-wallet", detail: "Digital wallet · preview" },
      { id: "bank", name: "Bank transfer", detail: "Virtual account · preview" },
    ];
    setStageContent(`
      <div class="commerce-checkout-layout">
        <section class="commerce-checkout-main">
          <div class="commerce-checkout-section-heading"><span>01</span><div><h3>Payment method</h3><p>Select one method to view the final confirmation step.</p></div></div>
          <div class="commerce-payment-options" role="group" aria-label="Preview payment method">
            ${methods.map((method) => `
              <button type="button" class="commerce-payment-option ${selectedPayment === method.id ? "is-selected" : ""}"
                data-commerce-payment="${method.id}" aria-pressed="${String(selectedPayment === method.id)}">
                <span class="commerce-payment-mark" aria-hidden="true">${method.id === "qris" ? "▦" : method.id === "wallet" ? "◈" : "⌂"}</span>
                <span><strong>${method.name}</strong><small>${method.detail}</small></span>
                <i aria-hidden="true"></i>
              </button>`).join("")}
          </div>
          <div class="commerce-preview-notice"><strong>Preview mode</strong><p>These are visual examples only. No card, bank, wallet, or QRIS details are requested or transmitted.</p></div>
          <div class="commerce-preview-actions commerce-checkout-actions">
            <button class="commerce-secondary-button" type="button" data-commerce-action="back">Back to product</button>
            <button class="commerce-primary-button" type="button" data-commerce-action="finish">Complete preview <span aria-hidden="true">→</span></button>
          </div>
        </section>
        <aside class="commerce-order-summary">
          <span class="commerce-order-summary-label">ORDER SUMMARY</span>
          <div class="commerce-order-product">
            <div class="commerce-order-thumb">${productImageMarkup()}</div>
            <div><strong>${escapeHTML(product.title || "Digital product")}</strong><small>${escapeHTML(product.seller_name || "Gicomm creator")}</small></div>
          </div>
          <div class="commerce-order-line"><span>Digital product</span><strong>${escapeHTML(price)}</strong></div>
          <div class="commerce-order-line"><span>Shipping</span><strong>Rp0</strong></div>
          <div class="commerce-order-total"><span>Total preview</span><strong>${escapeHTML(price)}</strong></div>
          <p>Final amount shown for interface preview. No amount will be charged.</p>
        </aside>
      </div>`);
  }

  function showComplete() {
    setProgress("complete");
    kicker.textContent = "PREVIEW COMPLETED";
    heading.textContent = "Checkout flow completed";
    subtitle.textContent = "The interface journey is complete. No real purchase has been made.";
    const previewRef = "DEMO-" + String(product.id || "PRODUCT").slice(0, 8).toUpperCase() + "-PREVIEW";
    const paymentName = { qris: "QRIS (preview)", wallet: "E-wallet (preview)", bank: "Bank transfer (preview)" }[selectedPayment] || "Preview method";
    setStageContent(`
      <section class="commerce-complete-state">
        <div class="commerce-complete-icon" aria-hidden="true">✓</div>
        <span class="commerce-complete-label">DEMO STATE · NOT A REAL ORDER</span>
        <h3>Thank you for trying Gicomm.</h3>
        <p>Your checkout preview for <strong>${escapeHTML(product.title || "this product")}</strong> has reached the final screen.</p>
        <div class="commerce-complete-summary">
          <div><span>Preview reference</span><strong>${escapeHTML(previewRef)}</strong></div>
          <div><span>Selected method</span><strong>${escapeHTML(paymentName)}</strong></div>
          <div><span>Payment status</span><strong>Not processed</strong></div>
        </div>
        <div class="commerce-preview-notice"><strong>No transaction was created</strong><p>This preview does not save an order, contact a payment provider, charge money, or deliver a digital file.</p></div>
        <button class="commerce-primary-button commerce-return-button" type="button" data-commerce-action="close">Back to marketplace <span aria-hidden="true">→</span></button>
      </section>`);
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
    selectedPayment = "qris";
    if (closeTimer) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }
    dialog.classList.remove("is-closing");
    dialog.removeAttribute("aria-busy");
    if (!dialog.open) previousFocus = document.activeElement;
    showProduct();
    if (!dialog.open) dialog.showModal();
    if (options.startAtCheckout) showCheckout();
    dialog.querySelector('[data-commerce-action="close"]')?.focus({ preventScroll: true });
    return true;
  }

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      closeDialog();
      return;
    }
    const payment = event.target.closest("[data-commerce-payment]");
    if (payment) {
      selectedPayment = payment.dataset.commercePayment;
      dialog.querySelectorAll("[data-commerce-payment]").forEach((node) => {
        const selected = node.dataset.commercePayment === selectedPayment;
        node.classList.toggle("is-selected", selected);
        node.setAttribute("aria-pressed", String(selected));
      });
      return;
    }
    const action = event.target.closest("[data-commerce-action]");
    if (!action) return;
    if (action.dataset.commerceAction === "close") closeDialog();
    if (action.dataset.commerceAction === "checkout") showCheckout();
    if (action.dataset.commerceAction === "back") showProduct();
    if (action.dataset.commerceAction === "finish") showComplete();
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
