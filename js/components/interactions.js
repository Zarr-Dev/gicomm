// Small, dependency-free interaction helpers shared by Gicomm pages.
export function isLowPerformanceDevice(profile = {}) {
  const cores = Number(profile.hardwareConcurrency || 0);
  const memory = Number(profile.deviceMemory || 0);
  const connection = profile.connection || {};
  const slowConnection = /^(slow-2g|2g)$/.test(String(connection.effectiveType || ""));
  return (cores > 0 && cores <= 4) ||
    (memory > 0 && memory <= 4) ||
    Boolean(connection.saveData) ||
    slowConnection;
}

export function initMotion() {
  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const lowPower = isLowPerformanceDevice(window.navigator || {});
  document.body.classList.toggle("low-performance-device", lowPower);
  const targets = [...document.querySelectorAll("[data-reveal]")];

  if (reduceMotion || lowPower || !targets.length) {
    targets.forEach((node) => node.classList.add("is-visible"));
    return;
  }

  if (!("IntersectionObserver" in window)) {
    targets.forEach((node) => node.classList.add("is-visible"));
    return;
  }

  document.body.classList.add("motion-ready");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -32px 0px" });

  targets.forEach((node) => observer.observe(node));
}

export function initMarketplaceHeaderScroll() {
  const headers = [...document.querySelectorAll(
    ".market-header-marketplace, .dash-header, .admin-topbar, .wishlist-header, .messages-page-header, .signup-workspace-header, .policy-header"
  )];

  headers.forEach((header) => {
    if (header.dataset.scrollEffectReady === "true") return;
    header.dataset.scrollEffectReady = "true";
    let frame = 0;

    if (header.classList.contains("market-header-marketplace")) {
      let lastY = Math.max(0, window.scrollY || 0);
      let direction = 0;
      let distance = 0;
      const directionThreshold = 7;
      const compactAfter = 72;
      header.classList.toggle("is-compact", lastY > compactAfter);

      const apply = () => {
        frame = 0;
        const currentY = Math.max(0, window.scrollY || 0);
        const delta = currentY - lastY;
        lastY = currentY;
        if (currentY <= 20) {
          direction = 0;
          distance = 0;
          header.classList.remove("is-compact");
          return;
        }
        if (Math.abs(delta) < 1) return;
        const nextDirection = delta > 0 ? 1 : -1;
        if (nextDirection !== direction) {
          direction = nextDirection;
          distance = 0;
        }
        distance += Math.abs(delta);
        if (distance >= directionThreshold) {
          if (direction > 0 && currentY > compactAfter) header.classList.add("is-compact");
          else if (direction < 0) header.classList.remove("is-compact");
          distance = 0;
        }
      };
      const schedule = () => {
        if (frame) return;
        frame = window.requestAnimationFrame(apply);
      };
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", () => {
        lastY = Math.max(0, window.scrollY || 0);
        direction = 0;
        distance = 0;
        schedule();
      }, { passive: true });
      window.addEventListener("pageshow", schedule);
      return;
    }

    let threshold = Math.max(8, header.getBoundingClientRect().top + window.scrollY + 10);
    const apply = () => {
      const pageScrolled = window.scrollY >= threshold;
      const conversationScrolled = header.classList.contains("messages-page-header") &&
        [...document.querySelectorAll(".message-feed, .message-conversation-list")].some((node) => node.scrollTop > 16);
      header.classList.toggle("is-compact", pageScrolled || conversationScrolled);
      frame = 0;
    };
    const schedule = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(apply);
    };
    const onNestedScroll = (event) => {
      if (!header.classList.contains("messages-page-header")) return;
      const target = event.target;
      if (target?.matches?.(".message-feed, .message-conversation-list")) schedule();
    };
    document.addEventListener("scroll", onNestedScroll, true);
    const onResize = () => {
      if (window.scrollY < threshold) threshold = Math.max(8, header.getBoundingClientRect().top + window.scrollY + 10);
      schedule();
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("pageshow", schedule);
    apply();
  });
}

export function initMarketMenu() {
  const toggle = document.getElementById("marketMenuToggle");
  const menu = document.getElementById("marketNavigation");
  if (!toggle || !menu) return;

  const close = () => {
    document.body.classList.remove("market-menu-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Buka navigasi");
  };

  toggle.addEventListener("click", () => {
    const open = !document.body.classList.contains("market-menu-open");
    document.body.classList.toggle("market-menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Tutup navigasi" : "Buka navigasi");
  });

  menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", close));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close();
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 760) close();
  }, { passive: true });
}
