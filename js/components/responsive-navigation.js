/* Shared five-destination navigation for Gicomm's compact portrait layout. */
(() => {
  "use strict";

  const icons = {
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg>',
    saved: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 8.8c0 5.2-8.8 10.2-8.8 10.2S3.2 14 3.2 8.8A4.5 4.5 0 0 1 12 6.4a4.5 4.5 0 0 1 8.8 2.4Z"/></svg>',
    messages: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v12H9l-5 4z"/><path d="M8 10h8M8 13h5"/></svg>',
    account: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>'
  };

  const destinations = [
    { id: "home", label: "Home", href: "index.html#home" },
    { id: "search", label: "Search", href: "index.html#search" },
    { id: "saved", label: "Saved", href: "index.html?panel=wishlist" },
    { id: "messages", label: "Messages", href: "index.html?panel=messages" },
    { id: "account", label: "Account", href: "dashboard.html" }
  ];

  function currentDestination() {
    const path = window.location.pathname.toLowerCase();
    const params = new URLSearchParams(window.location.search);
    const panel = params.get("panel");
    const dashboardTab = params.get("tab");

    if (panel === "wishlist" || dashboardTab === "Saved") return "saved";
    if (panel === "messages" || dashboardTab === "Messages") return "messages";
    if (window.location.hash === "#search" || params.has("q")) return "search";
    if (path.endsWith("/product.html")) return "search";
    if (path.endsWith("/dashboard.html") || path.endsWith("/admin.html") || path.endsWith("/login.html") || path.endsWith("/signup.html")) return "account";
    return "home";
  }

  function renderNavigation() {
    let nav = document.getElementById("gicommBottomNav");
    const oldNav = document.querySelector(".market-mobile-nav");

    if (!nav) {
      nav = document.createElement("nav");
      nav.id = "gicommBottomNav";
      if (oldNav) oldNav.replaceWith(nav);
      else document.body.append(nav);
    } else if (oldNav && oldNav !== nav) {
      oldNav.remove();
    }

    nav.className = "gicomm-bottom-nav";
    const isIndonesian = (document.documentElement.lang || "").toLowerCase().startsWith("id");
    nav.setAttribute("aria-label", isIndonesian ? "Navigasi utama" : "Main navigation");
    const active = currentDestination();
    const localizedLabels = isIndonesian ? { home: "Beranda", search: "Cari", saved: "Tersimpan", messages: "Pesan", account: "Akun" } : null;

    nav.innerHTML = destinations.map((item) => {
      const current = item.id === active;
      const label = localizedLabels ? localizedLabels[item.id] : item.label;
      let href = item.href;
      if (item.id === "search") {
        try {
          const stored = window.sessionStorage.getItem("gicomm-search-query");
          if (stored) href = "index.html?q=" + encodeURIComponent(stored) + "#search";
        } catch (_) {
          /* Navigation remains available when storage is disabled. */
        }
      }
      return '<a class="gicomm-bottom-nav-item" data-nav-destination="' + item.id + '" href="' + href + '"' +
        (current ? ' aria-current="page"' : "") + '>' + icons[item.id] + '<span>' + label + '</span></a>';
    }).join("");
  }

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
