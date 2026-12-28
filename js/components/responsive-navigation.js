/* Persistent five-destination navigation with a session-aware Account route. */
(() => {
  "use strict";

  const icons = {
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/></svg>',
    explore: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8 14.3 9.7 21.2 12l-6.9 2.3L12 21.2l-2.3-6.9L2.8 12l6.9-2.3z"/></svg>',
    wishlist: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 8.8c0 5.2-8.8 10.2-8.8 10.2S3.2 14 3.2 8.8A4.5 4.5 0 0 1 12 6.4a4.5 4.5 0 0 1 8.8 2.4Z"/></svg>',
    messages: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v12H9l-5 4z"/><path d="M8 10h8M8 13h5"/></svg>',
    account: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>'
  };

  const destinations = [
    { id: "home", label: "Home", href: "index.html#home" },
    { id: "explore", label: "Explore", href: "explore.html" },
    { id: "messages", label: "Chat", href: "messages.html" },
    { id: "wishlist", label: "Wishlist", href: "wishlist.html" },
    { id: "account", label: "Account", href: "dashboard.html" }
  ];

  const isIndonesian = () => (document.documentElement.lang || "").toLowerCase().startsWith("id");

  function redirectLegacyPanel() {
    const params = new URLSearchParams(window.location.search);
    const panel = params.get("panel");
    if (panel !== "wishlist" && panel !== "messages") return false;
    const path = window.location.pathname.toLowerCase();
    if (!(path.endsWith("/index.html") || path.endsWith("/") || path === "")) return false;
    window.location.replace(panel === "wishlist" ? "wishlist.html" : "messages.html");
    return true;
  }

  function currentDestination() {
    const path = window.location.pathname.toLowerCase();
    const params = new URLSearchParams(window.location.search);
    if (path.endsWith("/explore.html")) return "explore";
    if (path.endsWith("/profile.html")) return "account";
    if (path.endsWith("/wishlist.html")) return "wishlist";
    if (path.endsWith("/messages.html")) return "messages";
    if (path.endsWith("/search.html") || params.has("q") || path.endsWith("/product.html")) return "explore";
    if (path.endsWith("/dashboard.html") || path.endsWith("/admin.html") ||
        path.endsWith("/login.html") || path.endsWith("/signup.html")) return "account";
    return "home";
  }

  function closeDrawer(restoreFocus = false) {
    const drawer = document.getElementById("gicommNavigationDrawer");
    const backdrop = document.getElementById("gicommDrawerBackdrop");
    const toggle = document.getElementById("mobileDrawerToggle");
    if (!drawer || !backdrop) return;
    drawer.hidden = true;
    drawer.setAttribute("aria-hidden", "true");
    backdrop.hidden = true;
    document.body.classList.remove("gicomm-drawer-open");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
    if (restoreFocus) toggle?.focus({ preventScroll: true });
  }

  function openDrawer() {
    const drawer = document.getElementById("gicommNavigationDrawer");
    const backdrop = document.getElementById("gicommDrawerBackdrop");
    const toggle = document.getElementById("mobileDrawerToggle");
    if (!drawer || !backdrop) return;
    drawer.hidden = false;
    drawer.setAttribute("aria-hidden", "false");
    backdrop.hidden = false;
    document.body.classList.add("gicomm-drawer-open");
    if (toggle) toggle.setAttribute("aria-expanded", "true");
    drawer.querySelector("[data-drawer-close]")?.focus({ preventScroll: true });
  }

  function ensureDrawer() {
    if (!document.getElementById("gicommNavigationDrawer")) {
      document.body.insertAdjacentHTML("beforeend", `
        <div class="gicomm-drawer-backdrop" id="gicommDrawerBackdrop" hidden></div>
        <aside class="gicomm-navigation-drawer" id="gicommNavigationDrawer" aria-label="More navigation" aria-hidden="true" hidden>
          <header class="gicomm-drawer-header">
            <a class="gicomm-drawer-brand" href="index.html#home"><img src="/assets/gicomm-butterfly.png" alt="" aria-hidden="true"><span>gicomm</span></a>
            <button type="button" class="gicomm-drawer-close" data-drawer-close aria-label="Close menu">×</button>
          </header>
          <div class="gicomm-drawer-profile">
            <span class="gicomm-drawer-avatar" aria-hidden="true">G</span>
            <span><strong id="gicommDrawerAccountName">Welcome to Gicomm</strong><small id="gicommDrawerAccountRole">Explore digital work</small></span>
          </div>
          <nav class="gicomm-drawer-links" aria-label="More destinations">
            <a href="wishlist.html" data-drawer-link><span aria-hidden="true">♡</span><span>Wishlist</span></a>
            <a href="messages.html" data-drawer-link><span aria-hidden="true">✉</span><span>Chat &amp; Messages</span></a>
            <a href="dashboard.html" id="gicommDrawerAccount" data-drawer-link><span aria-hidden="true">◉</span><span>My account</span></a>
            <a href="dashboard.html?tab=Selling" id="gicommDrawerSellerStudio" data-drawer-link hidden><span aria-hidden="true">✦</span><span>Seller Studio</span></a>
            <a href="admin.html" id="gicommDrawerAdmin" data-drawer-link hidden><span aria-hidden="true">⚙</span><span>Admin workspace</span></a>
            <a href="policies.html" data-drawer-link><span aria-hidden="true">ⓘ</span><span>Help, terms &amp; privacy</span></a>
          </nav>
          <div class="gicomm-drawer-footer">
            <button type="button" data-drawer-theme><span aria-hidden="true">◐</span> Appearance</button>
            <a href="login.html" id="gicommDrawerSignIn" data-drawer-link>Sign in / Create account</a>
            <button type="button" id="gicommDrawerSignOut" hidden>Sign out</button>
          </div>
        </aside>
      `);
    }

    const toggle = document.getElementById("mobileDrawerToggle");
    if (toggle && !toggle.dataset.drawerBound) {
      toggle.dataset.drawerBound = "true";
      toggle.addEventListener("click", () => {
        const drawer = document.getElementById("gicommNavigationDrawer");
        if (drawer?.hidden) openDrawer();
        else closeDrawer();
      });
    }

    const drawer = document.getElementById("gicommNavigationDrawer");
    if (drawer && !drawer.dataset.drawerBound) {
      drawer.dataset.drawerBound = "true";
      drawer.addEventListener("click", (event) => {
        if (event.target.closest("[data-drawer-close]")) {
          closeDrawer(true);
          return;
        }
        if (event.target.closest("[data-drawer-theme]")) {
          document.querySelector("[data-theme-toggle]")?.click();
          return;
        }
        if (event.target.closest("[data-drawer-link]")) closeDrawer();
      });
    }

    const backdrop = document.getElementById("gicommDrawerBackdrop");
    if (backdrop && !backdrop.dataset.drawerBound) {
      backdrop.dataset.drawerBound = "true";
      backdrop.addEventListener("click", () => closeDrawer(true));
    }

    if (!document.documentElement.dataset.gicommDrawerKeysBound) {
      document.documentElement.dataset.gicommDrawerKeysBound = "true";
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !document.getElementById("gicommNavigationDrawer")?.hidden) {
          closeDrawer(true);
        }
      }, { passive: true });
    }
  }


  // Warm the auth lookup while the page is idle so Account navigation can decide
  // between Dashboard and sign-in without a visible intermediate redirect.
  let accountSessionPromise = null;
  let accountNavigationPending = false;

  function getAccountSession() {
    if (!accountSessionPromise) {
      accountSessionPromise = import("../core/platform.js")
        .then(({ platform }) => platform.auth.getUser())
        .then((result) => ({
          user: result?.error ? null : (result?.data?.user || null),
        }))
        .catch(() => ({ user: null }));
    }
    return accountSessionPromise;
  }

  document.addEventListener("click", (event) => {
    const accountLink = event.target.closest('[data-nav-destination="account"], #gicommDrawerAccount');
    if (!accountLink) return;
    event.preventDefault();
    if (accountNavigationPending) return;

    accountNavigationPending = true;
    accountLink.setAttribute("aria-busy", "true");
    accountLink.classList.add("is-checking-session");

    void getAccountSession().then(({ user }) => {
      const destination = user
        ? "/dashboard.html"
        : "/login.html?next=%2Fdashboard.html";
      window.location.assign(destination);
    }).catch(() => {
      window.location.assign("/login.html?next=%2Fdashboard.html");
    });
  }, true);

  void getAccountSession();

  function renderNavigation() {
    ensureDrawer();
    let nav = document.getElementById("gicommBottomNav");
    const oldNav = document.querySelector(".market-mobile-nav");
    if (!nav) {
      nav = document.createElement("nav");
      nav.id = "gicommBottomNav";
      if (oldNav) oldNav.replaceWith(nav);
      else document.body.append(nav);
    } else if (oldNav && oldNav !== nav) oldNav.remove();

    nav.className = "gicomm-bottom-nav";
    nav.setAttribute("aria-label", isIndonesian() ? "Navigasi utama" : "Main navigation");
    const active = currentDestination();
    const labels = isIndonesian()
      ? { home: "Beranda", explore: "Explore", messages: "Chat", wishlist: "Wishlist", account: "Akun" }
      : null;

    nav.innerHTML = destinations.map((item) => {
      const current = item.id === active;
      const label = labels ? labels[item.id] : item.label;
      return '<a class="gicomm-bottom-nav-item" data-nav-destination="' + item.id + '" href="' + item.href + '"' +
        (current ? ' aria-current="page"' : "") + '>' + icons[item.id] + '<span>' + label + '</span></a>';
    }).join("");
  }

  window.addEventListener("popstate", renderNavigation);

  if (redirectLegacyPanel()) return;
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderNavigation, { once: true });
  } else {
    renderNavigation();
  }
  window.addEventListener("hashchange", renderNavigation, { passive: true });
  window.addEventListener("popstate", renderNavigation, { passive: true });
  window.addEventListener("gicomm:languagechange", renderNavigation, { passive: true });
  window.addEventListener("gicomm:navigationchange", renderNavigation, { passive: true });
})();