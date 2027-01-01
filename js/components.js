/* Shared layout, card rendering, catalog loading, and formatting helpers. */

document.documentElement.dataset.theme = "light";

document.addEventListener("DOMContentLoaded", function () {
  initMobileRentalMenus();
  initPwaApp();
  initScrollRevealFallback();
});

// Probe discrete display transition support so Safari/Firefox animate dialog exits smoothly before close().
let supportsDisplayTransition;
function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS || !window.CSS.supports || !window.CSS.supports("transition-behavior", "allow-discrete") || !document.body) {
    return false;
  }
  const probe = document.createElement("div");
  probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(probe);
  window.getComputedStyle(probe).display;
  probe.style.display = "none";
  supportsDisplayTransition = window.getComputedStyle(probe).display === "block";
  probe.remove();
  return supportsDisplayTransition;
}

function supportsTopLayerExit() {
  return Boolean(window.CSS && window.CSS.supports && window.CSS.supports("overlay", "auto") && canTransitionDisplay());
}

async function closeAnimatedDialog(dialog) {
  if (!dialog || !dialog.open) return;
  if (!supportsTopLayerExit()) {
    dialog.setAttribute("data-closing", "");
    const animations = typeof dialog.getAnimations === "function" ? dialog.getAnimations({ subtree: true }) : [];
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map(function (anim) { return anim.finished; })),
        new Promise(function (resolve) { window.setTimeout(resolve, 600); })
      ]);
    }
    if (!dialog.hasAttribute("data-closing")) return;
    dialog.removeAttribute("data-closing");
  }
  if (dialog.open) dialog.close();
}

const SY_REVEAL_SELECTOR = [
  ".section-head",
  ".taxi-pricing-heading",
  ".taxi-sightseeing-heading",
  ".offers-page-section-heading",
  ".package-more-head",
  ".home-shortcut-card",
  ".why-item",
  ".how-item",
  ".mobile-why-benefits .hero-benefit",
  ".home-water-trip-card",
  ".home-reviews-cta-card",
  ".pwa-app-card",
  ".sy-card",
  ".card.activity-card",
  ".yacht-card",
  ".taxi-pricing-card",
  ".taxi-sightseeing-card",
  ".offer-card",
  ".blog-card",
  ".about-offering",
  ".about-founder-card",
  ".about-metric",
  ".faq-item",
  ".contact-form",
  ".package-details-card",
  ".package-more-card"
].join(",");

// Only runs when native CSS scroll-driven animations are unavailable and motion is permitted.
function initScrollRevealFallback() {
  if (!("IntersectionObserver" in window)) return;
  if (window.CSS && window.CSS.supports && window.CSS.supports("(animation-timeline: view()) and (animation-range: entry)")) return;
  if (!window.matchMedia || !window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.remove("sy-reveal-pending");
      entry.target.classList.add("sy-reveal-visible");
      observer.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });

  function register(root) {
    if (!root || !root.querySelectorAll) return;
    const targets = [];
    if (root.matches && root.matches(SY_REVEAL_SELECTOR)) targets.push(root);
    root.querySelectorAll(SY_REVEAL_SELECTOR).forEach(function (el) { targets.push(el); });
    targets.forEach(function (el) {
      if (el.dataset.syRevealBound) return;
      el.dataset.syRevealBound = "1";
      // Keep above-the-fold and back-scroll-restored items immediately visible to avoid flicker.
      if (el.getBoundingClientRect().top > window.innerHeight * 0.95) {
        el.classList.add("sy-reveal-pending");
        observer.observe(el);
      }
    });
  }

  register(document);

  const dynamicIds = ["rentalGrid", "activitiesGrid", "yachtsGrid", "homeWaterTripsGrid", "whyGrid", "howGrid", "offersGrid", "blogGrid"];
  const mutationObserver = new MutationObserver(function (mutations) {
    mutations.forEach(function (mutation) {
      mutation.addedNodes.forEach(function (node) {
        if (node.nodeType === 1) register(node);
      });
    });
  });
  dynamicIds.forEach(function (id) {
    const container = document.getElementById(id);
    if (container) mutationObserver.observe(container, { childList: true });
  });
}

const PWA_DISMISS_KEY = "sy-pwa-banner-dismissed";
const PWA_DISMISS_TTL_MS = 7 * 24 * 60 * 60 * 1000;
let deferredPwaPrompt = null;
let pwaBannerEl = null;
let pwaIosDialogEl = null;
let pwaToastEl = null;
let pwaToastTimer = null;

function isInstalledApp() {
  return (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
    window.navigator.standalone === true;
}

function getInstallDeviceKind() {
  const ua = window.navigator.userAgent || "";
  if (/iphone|ipad|ipod/i.test(ua)) {
    return /safari/i.test(ua) && !/crios|fxios|edgios|opios/i.test(ua) ? "ios-safari" : "ios-other";
  }
  if (/android/i.test(ua)) return "android";
  return "desktop";
}

function isIosSafariBrowser() {
  return getInstallDeviceKind() === "ios-safari";
}

function isPwaBannerSnoozed() {
  try {
    const saved = Number(window.localStorage.getItem(PWA_DISMISS_KEY) || 0);
    return saved > 0 && Date.now() - saved < PWA_DISMISS_TTL_MS;
  } catch (error) {
    return false;
  }
}

function snoozePwaBanner() {
  try {
    window.localStorage.setItem(PWA_DISMISS_KEY, String(Date.now()));
  } catch (error) {
    // Ignore storage limits or private-mode restrictions.
  }
}

// Re-run after async header/footer injection so newly inserted [data-pwa-install] buttons match current state.
// Show download buttons whenever the app is not yet installed so users always have a clear path.
function syncPwaInstallButtons() {
  const installed = isInstalledApp();
  document.querySelectorAll("[data-pwa-install], [data-pwa-install-card]").forEach(function (el) {
    el.hidden = installed;
  });
}

function showPwaToast(text) {
  if (!pwaToastEl) {
    pwaToastEl = document.createElement("div");
    pwaToastEl.className = "pwa-toast";
    pwaToastEl.setAttribute("role", "status");
    document.body.appendChild(pwaToastEl);
  }
  window.clearTimeout(pwaToastTimer);
  pwaToastEl.textContent = text;
  pwaToastEl.hidden = false;
  pwaToastTimer = window.setTimeout(function () {
    pwaToastEl.hidden = true;
    pwaToastEl.textContent = "";
  }, 3200);
}

function buildInstallGuideContent() {
  const kind = getInstallDeviceKind();
  if (kind === "ios-safari") {
    return {
      intro: "Add SY Tours to your iPhone or iPad Home Screen for quick booking and offline access in Goa:",
      steps: [
        'Tap the <strong>Share</strong> button <i class="bi bi-box-arrow-up" aria-hidden="true"></i> in Safari.',
        "Scroll down, tap <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>."
      ],
      note: ""
    };
  }
  if (kind === "ios-other") {
    return {
      intro: "Install SY Tours on your iPhone or iPad Home Screen in 2 quick steps:",
      steps: [
        "Open <strong>sytoursandtravels.com</strong> in <strong>Safari</strong>.",
        'Tap <strong>Share</strong> <i class="bi bi-box-arrow-up" aria-hidden="true"></i> and choose <strong>Add to Home Screen</strong>.'
      ],
      note: ""
    };
  }
  if (kind === "android") {
    return {
      intro: "Save SY Tours & Travels to your phone's Home Screen — no Play Store download needed:",
      steps: [
        "Tap the browser menu (<strong>⋮</strong>) in the top-right corner.",
        "Tap <strong>Install app</strong> (or <strong>Add to Home screen</strong>)."
      ],
      note: "Viewing inside WhatsApp or Instagram? Tap ⋮ and choose Open in Chrome first."
    };
  }
  return {
    intro: "Save SY Tours & Travels for instant 1-click access from your browser:",
    steps: [
      "Click the <strong>Install</strong> icon in your browser's address bar (or open the browser menu).",
      "Click <strong>Install SY Tours &amp; Travels</strong> to finish."
    ],
    note: ""
  };
}

function openInstallGuideDialog() {
  if (!pwaIosDialogEl) {
    pwaIosDialogEl = document.createElement("dialog");
    pwaIosDialogEl.className = "pwa-ios-dialog";
    pwaIosDialogEl.setAttribute("closedby", "any");
    pwaIosDialogEl.setAttribute("aria-labelledby", "pwaInstallGuideTitle");
    pwaIosDialogEl.innerHTML =
      '<div class="pwa-ios-inner">' +
        '<div class="pwa-ios-head">' +
          '<h2 id="pwaInstallGuideTitle">Download SY Tours App</h2>' +
          '<button type="button" class="pwa-ios-close" data-pwa-guide-close aria-label="Close install instructions">' +
            '<i class="bi bi-x-lg" aria-hidden="true"></i>' +
          '</button>' +
        '</div>' +
        '<p class="pwa-ios-intro" data-pwa-guide-intro></p>' +
        '<ol class="pwa-ios-steps" data-pwa-guide-steps></ol>' +
        '<p class="pwa-ios-note" data-pwa-guide-note hidden></p>' +
        '<button type="button" class="pwa-ios-done" data-pwa-guide-close>Got it</button>' +
      '</div>';
    pwaIosDialogEl.addEventListener("click", function (event) {
      if (event.target instanceof Element && event.target.closest("[data-pwa-guide-close]")) {
        closeAnimatedDialog(pwaIosDialogEl);
      }
    });
    pwaIosDialogEl.addEventListener("cancel", function (event) {
      event.preventDefault();
      closeAnimatedDialog(pwaIosDialogEl);
    });
    // Fallback backdrop dismiss for Safari builds without <dialog closedby="any">.
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      pwaIosDialogEl.addEventListener("click", function (event) {
        if (event.target !== pwaIosDialogEl) return;
        const rect = pwaIosDialogEl.getBoundingClientRect();
        const inside = rect.top <= event.clientY && event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX && event.clientX <= rect.left + rect.width;
        if (!inside) closeAnimatedDialog(pwaIosDialogEl);
      });
    }
    document.body.appendChild(pwaIosDialogEl);
  }
  const content = buildInstallGuideContent();
  pwaIosDialogEl.querySelector("[data-pwa-guide-intro]").textContent = content.intro;
  pwaIosDialogEl.querySelector("[data-pwa-guide-steps]").innerHTML = content.steps.map(function (step, idx) {
    return "<li><span>" + (idx + 1) + "</span><div>" + step + "</div></li>";
  }).join("");
  const noteEl = pwaIosDialogEl.querySelector("[data-pwa-guide-note]");
  noteEl.textContent = content.note;
  noteEl.hidden = !content.note;
  pwaIosDialogEl.showModal();
}

function closeMobileNavIfOpen() {
  const nav = document.querySelector("#site-header .navbar-collapse.show");
  if (!nav) return;
  if (typeof window.bootstrap !== "undefined" && window.bootstrap.Collapse) {
    window.bootstrap.Collapse.getOrCreateInstance(nav).hide();
  }
}

function hidePwaBanner() {
  if (pwaBannerEl) pwaBannerEl.hidden = true;
}

function ensurePwaBanner() {
  if (pwaBannerEl) return pwaBannerEl;
  pwaBannerEl = document.createElement("aside");
  pwaBannerEl.className = "pwa-install-banner";
  pwaBannerEl.setAttribute("aria-label", "Install SY Tours App");
  pwaBannerEl.hidden = true;
  pwaBannerEl.innerHTML =
    '<img class="pwa-install-logo" src="/assets/icons/icon-192.png" alt="" width="40" height="40" />' +
    '<div class="pwa-install-copy">' +
      '<strong>Install SY Tours App</strong>' +
      '<span>Fast access &amp; offline Goa guide</span>' +
    '</div>' +
    '<button type="button" class="pwa-install-action" data-pwa-install-trigger>Install</button>' +
    '<button type="button" class="pwa-install-dismiss" data-pwa-dismiss aria-label="Dismiss install banner">' +
      '<i class="bi bi-x-lg" aria-hidden="true"></i>' +
    '</button>';
  pwaBannerEl.addEventListener("click", function (event) {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (target.closest("[data-pwa-dismiss]")) {
      snoozePwaBanner();
      hidePwaBanner();
    } else if (target.closest("[data-pwa-install-trigger]")) {
      triggerPwaInstall();
    }
  });
  document.body.appendChild(pwaBannerEl);
  return pwaBannerEl;
}

async function triggerPwaInstall() {
  closeMobileNavIfOpen();
  if (deferredPwaPrompt) {
    const promptEvent = deferredPwaPrompt;
    deferredPwaPrompt = null;
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice && choice.outcome === "accepted") {
        hidePwaBanner();
      }
    } catch (error) {
      openInstallGuideDialog();
    } finally {
      syncPwaInstallButtons();
    }
    return;
  }
  openInstallGuideDialog();
}

function initOfflineBar() {
  const bar = document.createElement("div");
  bar.className = "pwa-offline-bar";
  bar.setAttribute("role", "status");
  const phoneRaw = (typeof CONFIG !== "undefined" && CONFIG.company && CONFIG.company.phoneRaw) || "919021954978";
  bar.innerHTML =
    '<span class="pwa-offline-text"><i class="bi bi-wifi-off" aria-hidden="true"></i><span>Offline mode · Saved Goa prices ready</span></span>' +
    '<a class="pwa-offline-call" href="tel:+' + phoneRaw + '">Call</a>';
  document.body.appendChild(bar);

  function syncOnlineState() {
    const isOffline = window.navigator.onLine === false;
    bar.hidden = !isOffline;
    // Never stack the install banner with the offline bar on mobile screens.
    if (isOffline) hidePwaBanner();
  }
  syncOnlineState();
  window.addEventListener("online", syncOnlineState);
  window.addEventListener("offline", syncOnlineState);
}

function initPwaApp() {
  initOfflineBar();

  // Wait until window load so service worker precaching never slows down first paint or hero LCP.
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(function (error) {
        console.warn("[SY] Service worker registration failed.", error);
      });
    });
  }

  document.addEventListener("click", function (event) {
    const btn = event.target instanceof Element ? event.target.closest("[data-pwa-install]") : null;
    if (btn) triggerPwaInstall();
  });

  window.addEventListener("beforeinstallprompt", function (event) {
    event.preventDefault();
    deferredPwaPrompt = event;
    syncPwaInstallButtons();
    if (!isInstalledApp() && !isPwaBannerSnoozed() && window.navigator.onLine !== false) {
      ensurePwaBanner().hidden = false;
    }
  });

  window.addEventListener("appinstalled", function () {
    deferredPwaPrompt = null;
    hidePwaBanner();
    syncPwaInstallButtons();
    showPwaToast("SY Tours App installed");
  });

  // Expose iOS Safari banner calmly since Safari does not fire beforeinstallprompt.
  if (isIosSafariBrowser() && !isInstalledApp() && !isPwaBannerSnoozed() && window.navigator.onLine !== false) {
    ensurePwaBanner().hidden = false;
  }
  syncPwaInstallButtons();
}

function formatText(source, values) {
  return String(source).replace(/\{([^}]+)\}/g, function (placeholder, key) {
    return values && Object.prototype.hasOwnProperty.call(values, key) ? values[key] : placeholder;
  });
}

async function loadComponent(targetId, path) {
  const el = document.getElementById(targetId);
  if (!el) return;
  try {
    const res = await fetch(path);
    if (!res.ok) throw new Error("HTTP " + res.status);
    el.innerHTML = await res.text();
    el.querySelectorAll("script").forEach(function (old) {
      const s = document.createElement("script");
      s.textContent = old.textContent;
      old.replaceWith(s);
    });
    if (targetId === "site-footer") initVisitorEnquiry();
    syncPwaInstallButtons();
  } catch (err) {
    console.error("Failed to load", path, err);
    el.innerHTML =
      '<p style="padding:1rem;text-align:center;color:#b00;background:#fff">' +
      "Could not load " + path +
      ". Please open the site with a local web server.</p>";
  }
}

function initVisitorEnquiry() {
  const dialog = document.getElementById("visitorEnquiryDialog");
  const form = document.getElementById("visitorEnquiryForm");
  if (!dialog || !form) return;

  const storageKey = "sy-visitor-enquiry-seen";
  const categoryInputs = Array.from(form.querySelectorAll('input[name="categories"]'));
  const updateCategoryValidity = function () {
    const hasSelection = categoryInputs.some(function (input) { return input.checked; });
    if (categoryInputs[0]) {
      categoryInputs[0].setCustomValidity(hasSelection ? "" : "Please choose at least one category.");
    }
  };
  categoryInputs.forEach(function (input) {
    input.addEventListener("change", updateCategoryValidity);
  });
  updateCategoryValidity();

  try {
    if (window.localStorage.getItem(storageKey)) return;
  } catch (error) {
    console.warn("[SY] Could not check whether the visitor enquiry was previously shown.", error);
  }

  // Delay the modal so it does not interrupt the initial page load; storage prevents repeat prompts.
  window.setTimeout(function () {
    try {
      window.localStorage.setItem(storageKey, "true");
    } catch (error) {
      console.warn("[SY] Could not save the visitor enquiry display preference.", error);
    }
    dialog.showModal();
  }, 10000);

  dialog.addEventListener("click", function (event) {
    if (event.target instanceof Element && event.target.closest("[data-close-visitor-enquiry]")) {
      closeAnimatedDialog(dialog);
    }
  });
  dialog.addEventListener("cancel", function (event) {
    event.preventDefault();
    closeAnimatedDialog(dialog);
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const formData = new FormData(form);
    const categories = formData.getAll("categories");
    const message = [
      "Hi " + CONFIG.company.name + ", I'd like help planning my Goa trip.",
      "Name: " + String(formData.get("name")).trim(),
      "Phone: " + String(formData.get("phone")).trim(),
      "Email: " + String(formData.get("email")).trim(),
      "Interested in: " + (categories.length ? categories.join(", ") : "Not specified"),
      "Message: " + (String(formData.get("message") || "").trim() || "No additional message.")
    ].join("\n");

    const whatsappWindow = window.open(waLink(message), "_blank");
    if (whatsappWindow) {
      whatsappWindow.opener = null;
    } else {
      window.location.assign(waLink(message));
    }
    closeAnimatedDialog(dialog);
  });
}

function esc(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function fmtPrice(n) {
  return Number(n || 0).toLocaleString("en-IN");
}

function waLink(message) {
  return "https://wa.me/" + CONFIG.company.phoneRaw + "?text=" + encodeURIComponent(message);
}

function sharedServicesWhatsAppMessage(companyName) {
  return [
    "Hi " + companyName + ", I'd like to enquire about your rentals, water activities, taxi service, and Goa sightseeing packages.",
    "North Goa: \u20B93,000; South Goa: \u20B93,500; Dudhsagar: \u20B96,500, including breakfast and lunch at a spice plantation.",
    "Please share availability and booking details."
  ].join(" ");
}

function initMobileRentalMenus() {
  const nav = document.querySelector(".mobile-nav");
  if (!nav) return;

  const rentalLink = nav.querySelector('.mobile-nav-item[data-page="rentals"]');
  if (!rentalLink) return;

  const rentalMenu = document.createElement("div");
  rentalMenu.className = "mobile-nav-rental";

  const trigger = document.createElement("button");
  trigger.className = rentalLink.className;
  trigger.type = "button";
  trigger.dataset.page = "rentals";
  trigger.setAttribute("aria-label", "Rental options");
  trigger.setAttribute("aria-expanded", "false");
  trigger.innerHTML = rentalLink.innerHTML;
  const label = trigger.querySelector("span");
  if (label) label.textContent = "Rentals";

  const menu = document.createElement("div");
  menu.className = "mobile-rental-menu";
  menu.id = "mobileRentalMenu";
  menu.setAttribute("aria-label", "Rental options");
  menu.setAttribute("role", "group");
  menu.hidden = true;
  menu.innerHTML =
    '<a href="/rentals/"><i class="bi bi-car-front-fill" aria-hidden="true"></i><span>Car Rentals</span></a>' +
    '<a href="/two-wheelers/"><i class="bi bi-scooter" aria-hidden="true"></i><span>Scooty &amp; Bike Rentals</span></a>';
  trigger.setAttribute("aria-controls", menu.id);

  function setMenuOpen(isOpen) {
    menu.hidden = !isOpen;
    trigger.setAttribute("aria-expanded", String(isOpen));
  }

  trigger.addEventListener("click", function () {
    setMenuOpen(menu.hidden);
  });
  document.addEventListener("click", function (event) {
    if (!rentalMenu.contains(event.target)) setMenuOpen(false);
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !menu.hidden) {
      setMenuOpen(false);
      trigger.focus();
    }
  });

  rentalMenu.append(trigger, menu);
  rentalLink.replaceWith(rentalMenu);
}

/* Keep desktop and mobile navigation states in sync with the current page. */
function markActiveNav() {
  const navPage = (document.body.dataset.navPage || "").trim();
  const page = navPage || (document.body.dataset.page || "home").trim();
  document.querySelectorAll("[data-page]").forEach(function (el) {
    el.classList.toggle("active", el.dataset.page === page);
  });
  // Dynamic detail pages set data-nav-page after loading the item so the mobile bottom bar
  // highlights the parent section (Activities or Yachts) instead of leaving no tab selected.
  if (navPage) {
    document.querySelectorAll(".mobile-nav-item[data-page]").forEach(function (el) {
      el.classList.toggle("is-active", el.dataset.page === navPage);
    });
  }
}

/* Sets header contact links from the editable company phone number. */
function setHeaderContactLinks() {
  const phoneLink = document.getElementById("headerPhone");
  if (phoneLink) phoneLink.href = "tel:+" + CONFIG.company.phoneRaw;
  const bookNowLink = document.getElementById("headerBookNow");
  if (bookNowLink) {
    bookNowLink.href = waLink(sharedServicesWhatsAppMessage(CONFIG.company.name));
  }
}

function setText(id, value) {
  const element = document.getElementById(id);
  if (element) element.textContent = value || "";
}

function setBrandLogo(id) {
  const element = document.getElementById(id);
  if (!element) return;
  element.innerHTML = CONFIG.logo.logoUrl
    ? `<img src="${esc(CONFIG.logo.logoUrl)}" alt="${esc(CONFIG.company.name)}">`
    : `<i class="bi ${esc(CONFIG.logo.logoIcon)}"></i>`;
}

// Put company details in the shared header and footer on every page.
function applySharedConfig() {
  const company = CONFIG.company;
  setText("brandName", company.name.replace(/^SY\s+/, ""));
  setText("brandTag", company.tagline);
  setBrandLogo("brandLogo");

  setText("footerBrandName", company.name);
  setText("footerBrandTag", company.tagline);
  setText("footerDesc", company.description);
  setText("footerAddress", company.address);
  setBrandLogo("footerBrandLogo");

  const phone = document.getElementById("footerPhone");
  if (phone) {
    const phoneLabel = phone.querySelector("span");
    if (phoneLabel) phoneLabel.textContent = company.phone;
    phone.href = "tel:+" + company.phoneRaw;
  }

  const email = document.getElementById("footerEmail");
  if (email) {
    const emailLabel = email.querySelector("span");
    if (emailLabel) emailLabel.textContent = company.email;
    email.href = "mailto:" + company.email;
  }

  const footerWhatsApp = document.getElementById("footerWhatsApp");
  if (footerWhatsApp) footerWhatsApp.href = waLink(sharedServicesWhatsAppMessage(company.name));

  setText("footerYear", new Date().getFullYear());
  setText("footerCompany", company.name);

  const social = document.getElementById("footerSocial");
  if (social) {
    const icons = { facebook: "bi-facebook", instagram: "bi-instagram", twitter: "bi-twitter-x", youtube: "bi-youtube" };
    social.innerHTML = Object.keys(icons)
      .filter(function (name) { return CONFIG.social[name]; })
      .map(function (name) {
        return `<a href="${esc(CONFIG.social[name])}" target="_blank" rel="noopener" aria-label="${esc(name)}"><i class="bi ${icons[name]}"></i></a>`;
      }).join("");
  }
}

function initHeaderShadow() {
  const nav = document.getElementById("syNav");
  if (!nav) return;
  function update() { nav.classList.toggle("is-scrolled", window.scrollY > 10); }
  window.addEventListener("scroll", update, { passive: true });
  update();
}

function vehicleCard(v, rentalIndex, prioritizeImage) {
  /* Availability state */
  const detailsText = (v.details || v.priceDetails || "").trim();
  const isBooked = v.status === "booked";
  const until = v.bookedUntil ? formatText("Available from {date}", { date: esc(v.bookedUntil) }) : "";
  const rates = v.rates && v.rates.length
    ? v.rates
    : (typeof v.price === "number" ? [{ transmission: v.transmission, price: v.price }] : []);
  const isRentalListing = Number.isInteger(rentalIndex);
  const isTwoWheelerListing = isRentalListing && document.body.dataset.rentalType === "two-wheeler";
  const rateLabels = rates.length
    ? rates.map(function (rate) {
      return `<span class="sy-price-rate">${isRentalListing ? "" : `<span>${esc(rate.transmission || "Rate")}</span>`}<strong class="sy-price-value">\u20B9${fmtPrice(rate.price)}</strong></span>`;
    }).join("")
    : `<span class="sy-price-rate"><strong class="sy-price-value">${formatText("Price on request")}</strong></span>`;
  const rentalPrice = rates.length
    ? `<span class="rental-price-line"><strong class="sy-price-value">\u20B9${fmtPrice(Math.min.apply(null, rates.map(function (rate) { return rate.price; })))}</strong><span class="sy-price-unit">/ ${formatText("day")}</span>${detailsText ? `<details class="sy-card-disclosure rental-price-info"><summary aria-label="${esc(formatText("Vehicle information"))}"><i class="bi bi-info-circle" aria-hidden="true"></i><span class="visually-hidden">${esc(formatText("Vehicle information"))}</span></summary><p>${esc(detailsText)}</p></details>` : ""}</span>`
    : `<span class="rental-price-line"><strong class="sy-price-value">${formatText("Price on request")}</strong></span>`;
  const hasSampleRate = rates.some(function (rate) { return rate.sample; });
  const transmissionLabel = rates.length
    ? rates.map(function (rate) { return rate.transmission; }).filter(Boolean).join(" / ")
    : "";

  /* Build the enquiry text from the same rates shown on the card. */
  const waMsg =
    "Hi " + CONFIG.company.name + ", I'm interested in renting the " +
    v.name + (transmissionLabel ? " (" + transmissionLabel + ")" : "") +
    (rates.length ? " at " + (hasSampleRate ? "the sample rate of " : "") + rates.map(function (rate) {
      return "\u20B9" + fmtPrice(rate.price) + (rate.transmission ? " " + rate.transmission : "");
    }).join(" / ") + " per day" : " and would like to know the rate") +
    ". Kindly share availability. Thank you.";

  /* Badge: prefer existing badge when available, else show Booked */
  let badge = "";
  if (isBooked) {
    badge = `<span class="sy-badge sy-badge--booked">${formatText("Booked")}</span>`;
  } else if (v.badge) {
    badge = `<span class="sy-badge">${esc(v.badge)}</span>`;
  }

  const categoryBadge = isRentalListing
    ? `<span class="sy-badge sy-badge--category">${esc(vehicleCategoryLabel(v.category, v.categoryLabel))}</span>`
    : "";

  /* Footer action: direct WhatsApp enquiry when available, disabled pill if booked */
  const action = isBooked
    ? `<span class="btn-book is-disabled" aria-disabled="true">${formatText("Unavailable")}</span>`
    : `<a class="btn-book" href="${waLink(waMsg)}" target="_blank" rel="noopener">${formatText("Hire Now")}${isRentalListing ? '<i class="bi bi-arrow-right" aria-hidden="true"></i>' : ""}</a>`;

  /* Optional "available from" hint under the price */
  const hint = isBooked && v.bookedUntil
    ? `<span class="sy-price-hint">${until}</span>`
    : "";
  const passengerSpec = (Number.isInteger(v.passengers) && v.passengers > 0) ||
    (typeof v.passengers === "string" && /^\d+(?:\s*\/\s*\d+)+$/.test(v.passengers))
    ? `<li><i class="bi bi-people-fill"></i> ${esc(v.passengers)} ${formatText("seats")}</li>`
    : "";
  const quantitySpec = !isTwoWheelerListing && Number.isInteger(v.quantity) && v.quantity > 1
    ? `<li><i class="bi bi-car-front"></i> ${v.quantity} ${formatText("units")}</li>`
    : "";
  const transmissionSpec = transmissionLabel
    ? `<li><i class="bi bi-gear-fill"></i> <span>${esc(transmissionLabel)}</span></li>`
    : "";
  const rentalSpecs = isRentalListing
    ? transmissionSpec + passengerSpec + quantitySpec
    : passengerSpec + transmissionSpec + quantitySpec;
  const resolvedImage = resolveRentalImageUrl(v.image);
  const isHighPriority = prioritizeImage === "high" || prioritizeImage === true;
  const isEager = isHighPriority || prioritizeImage === "eager";
  const vehicleImage = resolvedImage
    ? `<img src="${esc(resolvedImage)}" alt="${esc(v.name)}" loading="${isEager ? "eager" : "lazy"}" decoding="async"${isHighPriority ? ' fetchpriority="high"' : ""}>`
    : "";

  return `
    <article class="sy-card${isRentalListing ? " rental-card" : ""}${isBooked ? " is-booked" : ""}">
      <div class="sy-card-media">
        ${vehicleImage}
        ${categoryBadge}
        ${badge}
      </div>
      <div class="sy-card-body">
        <h3 class="sy-card-title">${esc(v.name)}</h3>
        <ul class="sy-specs">
          ${rentalSpecs}
        </ul>
        ${!isRentalListing && detailsText ? `<details class="sy-card-disclosure"><summary aria-label="${esc(formatText("Vehicle information"))}"><i class="bi bi-info-circle" aria-hidden="true"></i><span class="visually-hidden">${esc(formatText("Vehicle information"))}</span></summary><p>${esc(detailsText)}</p></details>` : ""}
        <div class="sy-card-foot">
          <div class="sy-price">
            ${isRentalListing ? `<span class="sy-price-intro">${formatText("Starting from")}</span>` : ""}
            ${isRentalListing ? rentalPrice : `<span>${rateLabels}</span>${rates.length ? `<span class="sy-price-unit">${hasSampleRate ? formatText("sample rate · ") : ""}${formatText("per day")}</span>` : ""}`}
            ${hint}
          </div>
          ${action}
        </div>
      </div>
    </article>`;
}

function vehicleCategoryLabel(category, label) {
  return label || catalogLabel(category || "car");
}

function toPackageSlug(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Prefer an explicit sheet slug when provided so URLs stay stable even if a title is tweaked;
// otherwise derive a readable slug from the package name so links survive sorting and filtering.
function packageSlug(item) {
  return toPackageSlug(item && (item.slug || item.name));
}

// Build root-relative links (resolved via <base href="/" />) so detail pages work on any static
// host or Apache setup without requiring URL rewrite rules.
function packageDetailUrl(item, kind) {
  const safeKind = kind === "water" ? "water" : "activity";
  return "package/?type=" + encodeURIComponent(safeKind) + "&slug=" + encodeURIComponent(packageSlug(item));
}

// Normalize paths (e.g. /activities, /activities/index.html -> /activities/) so
// document.referrer and window.location.pathname always match the same storage key.
function normalizePagePath(pathname) {
  let clean = String(pathname || "/").replace(/\/index\.html$/i, "/");
  if (!clean.startsWith("/")) clean = "/" + clean;
  if (clean !== "/" && !clean.endsWith("/")) clean += "/";
  return clean;
}

const RETURN_STATE_PREFIX = "sy-return-state:";
const RETURN_PENDING_KEY = "sy-restore-return";
const RETURN_STATE_TTL_MS = 30 * 60 * 1000;

function saveReturnState(pathname, state) {
  try {
    const key = RETURN_STATE_PREFIX + normalizePagePath(pathname);
    window.sessionStorage.setItem(key, JSON.stringify(Object.assign({}, state, { savedAt: Date.now() })));
  } catch (error) {
    // Ignore storage failures in private browsing modes so navigation still works normally.
  }
}

function readReturnState(pathname) {
  try {
    const raw = window.sessionStorage.getItem(RETURN_STATE_PREFIX + normalizePagePath(pathname));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    if (Date.now() - Number(parsed.savedAt || 0) > RETURN_STATE_TTL_MS) return null;
    return parsed;
  } catch (error) {
    return null;
  }
}

function markPendingReturn(pathname) {
  try {
    window.sessionStorage.setItem(RETURN_PENDING_KEY, normalizePagePath(pathname));
  } catch (error) {
    // Fallback gracefully to normal navigation if sessionStorage is unavailable.
  }
}

// Only restore scroll/filters on an explicit Back link click or browser back_forward navigation,
// so fresh clicks from the navbar always start cleanly at the top of the page.
function shouldRestoreReturn(pathname) {
  const normalized = normalizePagePath(pathname);
  let marked = false;
  try {
    marked = window.sessionStorage.getItem(RETURN_PENDING_KEY) === normalized;
    window.sessionStorage.removeItem(RETURN_PENDING_KEY);
  } catch (error) {
    marked = false;
  }
  const navEntry = window.performance && typeof window.performance.getEntriesByType === "function"
    ? window.performance.getEntriesByType("navigation")[0]
    : null;
  return marked || Boolean(navEntry && navEntry.type === "back_forward");
}

function packageEnquiryMessage(item, isWaterTrip) {
  const title = String(item && item.name || "");
  const price = fmtPrice(item && item.price);
  const unit = String(item && item.unit || "");
  if (isWaterTrip) {
    const typeLabel = item && item.type ? catalogLabel(item.type) : "Water Trip";
    const detailsMeta = [item && item.duration, (item && item.location) || (item && item.meta)]
      .filter(Boolean)
      .join(" · ");
    return "Hi " + CONFIG.company.name + ", I'm interested in " + title +
      " (" + typeLabel + (detailsMeta ? " · " + detailsMeta : "") + ") starting from ₹" +
      price + " " + unit +
      ". Please share availability, boarding jetty, and final price. Thank you.";
  }
  return "Hi " + CONFIG.company.name + ", I'm interested in the " + title +
    " experience (" + String(item && item.meta || "") + ") at ₹" + price +
    " " + unit + ". Kindly share availability. Thank you.";
}

function activityCard(a, index) {
  const detailHref = packageDetailUrl(a, "activity");
  const enquireHref = waLink(packageEnquiryMessage(a, false));
  if (document.body.dataset.page !== "activities") {
    return `
      <a class="activity-card" href="${esc(detailHref)}"
            aria-label="View ${esc(a.name)} activity details">
        <img src="${esc(a.image)}" alt="" loading="lazy" decoding="async">
        <span class="activity-card-caption">
          <span class="activity-card-title">${esc(a.name)}</span>
        </span>
      </a>`;
  }
  const price = Number(a.price || 0);
  const originalPrice = Number(a.originalPrice || 0);
  const discount = originalPrice > price
    ? Math.round((1 - price / originalPrice) * 100)
    : 0;
  const metaParts = String(a.meta || "").split(" · ").map(function (part) { return part.trim(); }).filter(Boolean);
  const duration = a.duration || metaParts[0] || "";
  const location = a.location || metaParts.slice(1).join(" · ") || "Goa";
  const groupSize = a.groupSize || "Up to 10";
  const loadingMode = index < 3 ? "eager" : "lazy";
  return `
    <article class="card activity-card">
      <a class="card-photo-button" href="${esc(detailHref)}" aria-label="View ${esc(a.name)} activity details">
        <img class="card-img" src="${esc(a.image)}" alt="${esc(a.name)} in Goa" loading="${loadingMode}" decoding="async">
        ${(discount || a.badge) ? `
          <span class="activity-card-badges">
            ${discount ? `<span class="activity-badge activity-badge--discount">${discount}% OFF</span>` : ""}
            ${a.badge && !/%\s*off/i.test(a.badge) ? `<span class="activity-badge activity-badge--tag">${esc(a.badge)}</span>` : ""}
          </span>` : ""}
      </a>
      <div class="card-body">
        <span class="eyebrow">${esc(catalogLabel(a.category || "Water Sports"))}</span>
        <h3><a class="title-button" href="${esc(detailHref)}">${esc(a.name)}</a></h3>
        ${a.description ? `<p class="catalog-description">${esc(a.description)}</p>` : ""}
        <ul class="card-meta" aria-label="Activity details">
          ${duration ? `<li><i class="bi bi-clock" aria-hidden="true"></i><span>${esc(duration)}</span></li>` : ""}
          <li><i class="bi bi-people" aria-hidden="true"></i><span>${esc(groupSize)}</span></li>
          <li><i class="bi bi-geo-alt" aria-hidden="true"></i><span>${esc(location)}</span></li>
        </ul>
        <div class="card-bottom">
          <div class="card-pricing">
            <span class="card-price-from">Starting from</span>
            <div class="card-price-row">
              <strong class="price">\u20B9${fmtPrice(price)}</strong>
              ${originalPrice > price ? `<del>\u20B9${fmtPrice(originalPrice)}</del>` : ""}
            </div>
            <small>${esc(a.unit)}</small>
          </div>
          <div class="card-actions">
            <a class="card-enquire" href="${esc(enquireHref)}" target="_blank" rel="noopener">
              <i class="bi bi-whatsapp" aria-hidden="true"></i> Enquire
            </a>
            <a class="category-view" href="${esc(detailHref)}">
              Details <i class="bi bi-arrow-right" aria-hidden="true"></i>
            </a>
          </div>
        </div>
      </div>
    </article>`;
}

function activityImages(activity) {
  const extraImages = Array.isArray(activity.galleryImages)
    ? activity.galleryImages
    : String(activity.galleryImages || "").split("|");
  return [activity.image].concat(extraImages)
    .map(function (image) { return String(image || "").trim(); })
    .filter(function (image, index, images) { return image && images.indexOf(image) === index; });
}

function waterCard(item, index) {
  const detailHref = packageDetailUrl(item, "water");
  const enquireHref = waLink(packageEnquiryMessage(item, true));
  if (document.body.dataset.page !== "yachts") {
    return `
      <a class="water-trip-card" href="${esc(detailHref)}"
              aria-label="View ${esc(item.name)} details">
        <span class="water-trip-card-image">
          <img src="${esc(item.image)}" alt="" loading="lazy" decoding="async">
          ${item.badge ? `<span class="sy-badge">${esc(item.badge)}</span>` : ""}
        </span>
        <span class="water-trip-card-body">
          <span class="water-trip-card-title">${esc(item.name)}</span>
          <span class="water-trip-card-price">From \u20B9${fmtPrice(item.price)} <span>/ ${esc(item.unit)}</span></span>
        </span>
      </a>`;
  }

  const price = Number(item.price || 0);
  const originalPrice = Number(item.originalPrice || 0);
  const discount = originalPrice > price
    ? Math.round((1 - price / originalPrice) * 100)
    : 0;
  const metaParts = String(item.meta || "").split(" · ").map(function (part) { return part.trim(); }).filter(Boolean);
  const duration = item.duration || (metaParts.length > 1 ? metaParts[0] : "");
  const location = item.location || (metaParts.length > 1 ? metaParts.slice(1).join(" · ") : metaParts[0] || "Goa");
  const groupSize = item.groupSize || "";
  const categoryLabel = item.category ? catalogLabel(item.category) : "";
  const typeLabel = item.type ? catalogLabel(item.type) : "Water Trip";
  const eyebrow = categoryLabel && categoryLabel.toLowerCase() !== typeLabel.toLowerCase()
    ? categoryLabel + " " + typeLabel
    : typeLabel;
  const loadingMode = index < 2 ? "eager" : "lazy";

  return `
    <article class="yacht-card water-trip-card">
      <a class="yacht-card-photo" href="${esc(detailHref)}" aria-label="View ${esc(item.name)} details">
        <img class="yacht-card-img" src="${esc(item.image)}" alt="${esc(item.name)} in Goa" loading="${loadingMode}" decoding="async">
        ${(discount || item.badge) ? `
          <span class="yacht-card-badges">
            ${discount ? `<span class="yacht-badge yacht-badge--discount">${discount}% OFF</span>` : ""}
            ${item.badge ? `<span class="yacht-badge yacht-badge--tag">${esc(item.badge)}</span>` : ""}
          </span>` : ""}
      </a>
      <div class="yacht-card-body">
        <span class="yacht-card-eyebrow">${esc(eyebrow)}</span>
        <h3><a class="yacht-title-button" href="${esc(detailHref)}">${esc(item.name)}</a></h3>
        ${item.description ? `<p class="yacht-card-desc">${esc(item.description)}</p>` : ""}
        <ul class="yacht-card-meta" aria-label="Trip specifications">
          ${duration ? `<li><i class="bi bi-clock" aria-hidden="true"></i><span>${esc(duration)}</span></li>` : ""}
          ${groupSize ? `<li><i class="bi bi-people" aria-hidden="true"></i><span>${esc(groupSize)}</span></li>` : ""}
          ${location ? `<li><i class="bi bi-geo-alt" aria-hidden="true"></i><span>${esc(location)}</span></li>` : ""}
        </ul>
        <div class="yacht-card-bottom">
          <div class="yacht-card-pricing">
            <span class="yacht-price-from">Starting from</span>
            <div class="yacht-price-row">
              <strong class="yacht-price">\u20B9${fmtPrice(price)}</strong>
              ${originalPrice > price ? `<del>\u20B9${fmtPrice(originalPrice)}</del>` : ""}
            </div>
            <small>${esc(item.unit)}</small>
          </div>
          <div class="yacht-card-actions">
            <a class="yacht-card-enquire card-enquire" href="${esc(enquireHref)}" target="_blank" rel="noopener">
              <i class="bi bi-whatsapp" aria-hidden="true"></i> Enquire
            </a>
            <a class="yacht-card-view" href="${esc(detailHref)}">
              View details <i class="bi bi-arrow-right" aria-hidden="true"></i>
            </a>
          </div>
        </div>
      </div>
    </article>`;
}

function homeWaterTripCard(item) {
  return `
    <a class="home-water-trip-card" href="${esc(packageDetailUrl(item, "water"))}"
            aria-label="View ${esc(item.name)} details">
      <span class="home-water-trip-image">
        <img src="${esc(item.image)}" alt="" loading="lazy" decoding="async">
      </span>
      <span class="home-water-trip-copy">
        <span class="home-water-trip-title">${esc(item.name)}</span>
        <span class="home-water-trip-description">${esc(item.description || item.meta || "")}</span>
        <span class="home-water-trip-price">From \u20B9${fmtPrice(item.price)} / ${esc(item.unit)}</span>
      </span>
      <span class="home-water-trip-arrow" aria-hidden="true"><i class="bi bi-arrow-right"></i></span>
    </a>`;
}

function catalogLabel(value) {
  return (value || "").split(/[-_\s]+/).filter(Boolean).map(function (part) {
    return part.charAt(0).toUpperCase() + part.slice(1);
  }).join(" ");
}

function catalogTypeLabel(value) {
  const label = catalogLabel(value);
  const words = label.split(" ");
  const last = words[words.length - 1] || "";
  if (last.endsWith("s")) return label;
  words[words.length - 1] = /[^aeiou]y$/i.test(last)
    ? last.slice(0, -1) + "ies"
    : /(ch|sh|x|z)$/i.test(last) ? last + "es" : last + "s";
  return words.join(" ");
}

function whyItem(w) {
  return `
    <div class="why-item">
      <span class="why-icon"><i class="bi ${esc(w.icon)}"></i></span>
      <div>
        <h4 class="why-title">${esc(w.title)}</h4>
        <p class="why-text">${esc(w.text)}</p>
      </div>
    </div>`;
}

function howItem(step, index) {
  return `
    <div class="how-item">
      <span class="how-step-number" aria-hidden="true">${index + 1}</span>
      <span class="how-num"><i class="bi ${esc(step.icon)}"></i></span>
      <h4 class="how-title"><span class="visually-hidden">Step ${index + 1}: </span>${esc(step.title)}</h4>
      <p class="how-text">${esc(step.text)}</p>
    </div>`;
}

/* ============================================================
   AVAILABILITY HELPER
   Filters out "hidden" vehicles everywhere.
   Booked vehicles stay visible (they get a Booked badge).
   ============================================================ */
function visibleVehicles(list) {
  return (list || []).filter(function (v) {
    return v.status !== "hidden";
  });
}

async function loadRentalInventory() {
  const label = "rental inventory";
  const fallback = getCachedCatalog(CONFIG.rentalInventoryCsvUrl, parseRentalInventoryCsv, LOCAL_DATA.vehicles, label);
  return loadCatalogCsv(CONFIG.rentalInventoryCsvUrl, parseRentalInventoryCsv, fallback, label);
}

async function loadActivities() {
  const label = "activities";
  const cached = getCachedCatalog(CONFIG.activitiesCsvUrl, parseActivitiesCsv, LOCAL_DATA.activities, label);
  const fallback = mergeActivityCatalog(cached, LOCAL_DATA.activities);
  return loadCatalogCsv(
    CONFIG.activitiesCsvUrl,
    function (csv) { return mergeActivityCatalog(parseActivitiesCsv(csv), LOCAL_DATA.activities); },
    fallback,
    label
  );
}

function mergeActivityCatalog(primary, fallback) {
  const liveByName = new Map((primary || []).map(function (item) {
    return [String(item.name || "").trim().toLowerCase(), item];
  }));
  return (fallback || []).map(function (fallbackItem) {
    const key = String(fallbackItem.name || "").trim().toLowerCase();
    const liveItem = liveByName.get(key);
    if (!liveItem) return fallbackItem;
    const liveGallery = (liveItem.galleryImages || []).filter(isUsableImageUrl);
    const keepLocalGallery = Boolean(fallbackItem.galleryImages && fallbackItem.galleryImages.length) &&
      (!liveGallery.length || liveGallery.every(isStockPlaceholderImage));
    return Object.assign({}, fallbackItem, liveItem, {
      slug: liveItem.slug || fallbackItem.slug || "",
      image: fallbackItem.image,
      galleryImages: keepLocalGallery ? fallbackItem.galleryImages.slice() : liveGallery,
      originalPrice: fallbackItem.originalPrice
    });
  });
}

async function loadWaterTrips() {
  const label = "water trips";
  const fallback = getCachedCatalog(CONFIG.waterTripsCsvUrl, parseWaterTripsCsv, getLocalWaterTrips(), label);
  return loadCatalogCsv(CONFIG.waterTripsCsvUrl, parseWaterTripsCsv, fallback, label);
}

async function loadOffers() {
  const label = "offers";
  const fallback = getCachedCatalog(CONFIG.offersCsvUrl, parseOffersCsv, [], label);
  return loadCatalogCsv(CONFIG.offersCsvUrl, parseOffersCsv, fallback, label);
}

const catalogRequests = new Map();

function loadCatalogCsv(url, parse, fallback, label) {
  if (!url) return Promise.resolve(fallback);
  if (catalogRequests.has(url)) return catalogRequests.get(url);

  const controller = new AbortController();
  // Keep background refreshes bounded so a stalled sheet never blocks page interaction.
  const timeout = setTimeout(function () { controller.abort(); }, 8000);
  const request = Promise.resolve().then(async function () {
    try {
      const requestUrl = new URL(url);
      requestUrl.searchParams.set("_sy_refresh", Date.now().toString());
      const response = await fetch(requestUrl.toString(), {
        cache: "no-store",
        signal: controller.signal
      });
      if (!response.ok) throw new Error("HTTP " + response.status);
      const csv = await response.text();
      const data = parse(csv);
      cacheCatalogCsv(url, csv, label);
      console.info("[SY] Loaded " + label + " from Google Sheets.");
      return data;
    } catch (error) {
      console.warn("[SY] Google Sheets " + label + " unavailable; keeping local data.", error);
      return fallback;
    } finally {
      clearTimeout(timeout);
      catalogRequests.delete(url);
    }
  });
  catalogRequests.set(url, request);
  return request;
}

function watchCatalogUpdates(refresh, intervalMs) {
  const minimumRefreshGap = 15000;
  const interval = intervalMs || 30000;
  let lastRefresh = Date.now();

  function refreshIfDue() {
    if (document.visibilityState === "hidden" || Date.now() - lastRefresh < minimumRefreshGap) return;
    lastRefresh = Date.now();
    Promise.resolve(refresh()).catch(function (error) {
      console.error("[SY] Could not refresh Google Sheets data.", error);
    });
  }

  window.addEventListener("focus", refreshIfDue);
  document.addEventListener("visibilitychange", refreshIfDue);
  window.setInterval(refreshIfDue, interval);
}

// Render cached CSV data immediately; the network request refreshes it separately.
function getCachedCatalog(url, parse, fallback, label) {
  if (!url) return fallback;
  try {
    const csv = localStorage.getItem(catalogCacheKey(url));
    return csv ? parse(csv) : fallback;
  } catch (error) {
    console.warn("[SY] Could not read cached " + label + ".", error);
    return fallback;
  }
}

// Load the editable policy when available, while keeping the page's built-in text as backup.
function loadLegalPolicy(url, contentElement, updatedElement) {
  if (!contentElement || !updatedElement) return;
  const originalContent = contentElement.innerHTML;
  const fallback = {
    sections: parseLegalPolicyHtml(originalContent),
    lastUpdated: updatedElement.textContent.replace(/^Last updated:\s*/i, "").trim()
  };
  const cached = getCachedCatalog(url, parseLegalPolicyCsv, fallback, "legal policy");
  renderLegalPolicy(contentElement, updatedElement, cached);
  loadCatalogCsv(url, parseLegalPolicyCsv, fallback, "legal policy").then(function (policy) {
    renderLegalPolicy(contentElement, updatedElement, policy);
  });
}

// Preserve the static policy as the offline fallback without keeping duplicate markup.
function parseLegalPolicyHtml(html) {
  const temporary = document.createElement("div");
  temporary.innerHTML = html;
  const sections = [];
  let heading = "";
  Array.from(temporary.children).forEach(function (element) {
    if (element.tagName === "H2") {
      heading = element.textContent.trim();
    } else if (element.tagName === "P" && element.textContent.trim()) {
      sections.push({ heading: heading, content: element.textContent.trim() });
      heading = "";
    }
  });
  return sections;
}

function parseLegalPolicyCsv(csv) {
  const rows = parseCsvRows(csv);
  const columns = csvColumnIndexes(rows, ["heading", "content"], "legal policy");
  let lastUpdated = "";
  const sections = csvDataRows(rows, "legal policy").reduce(function (result, row, index) {
    const heading = (row[columns.heading] || "").trim();
    const content = (row[columns.content] || "").trim();
    if (!heading || !content) {
      throw new Error("Legal policy row " + (index + 2) + " needs both a heading and content.");
    }
    if (heading.toLowerCase() === "last updated") {
      lastUpdated = content;
      return result;
    }
    result.push({ heading: heading, content: content });
    return result;
  }, []);
  if (!sections.length) throw new Error("Legal policy CSV has no policy sections.");
  return { sections: sections, lastUpdated: lastUpdated };
}

function renderLegalPolicy(container, updatedElement, policy) {
  const fragment = document.createDocumentFragment();
  policy.sections.forEach(function (section) {
    if (section.heading) {
      const heading = document.createElement("h2");
      heading.textContent = section.heading;
      fragment.appendChild(heading);
    }
    const paragraph = document.createElement("p");
    appendPolicyText(paragraph, section.content);
    fragment.appendChild(paragraph);
  });
  container.replaceChildren(fragment);
  if (policy.lastUpdated) updatedElement.textContent = "Last updated: " + policy.lastUpdated;
}

// Policy text is plain text; link only email addresses rather than interpreting HTML.
function appendPolicyText(paragraph, content) {
  const emailPattern = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/ig;
  let lastIndex = 0;
  let match;
  while ((match = emailPattern.exec(content))) {
    paragraph.appendChild(document.createTextNode(content.slice(lastIndex, match.index)));
    const link = document.createElement("a");
    link.href = "mailto:" + match[0];
    link.textContent = match[0];
    paragraph.appendChild(link);
    lastIndex = match.index + match[0].length;
  }
  paragraph.appendChild(document.createTextNode(content.slice(lastIndex)));
}

function cacheCatalogCsv(url, csv, label) {
  try {
    localStorage.setItem(catalogCacheKey(url), csv);
  } catch (error) {
    console.warn("[SY] Could not cache " + label + ".", error);
  }
}

function catalogCacheKey(url) {
  return "sy-catalog-csv-v1:" + url;
}

const RENTAL_LOCAL_IMAGE_MAP = {
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/Bajaj%20Pulsar%20150%20Studio%20Showcase.png": "/assets/images/rentals/bajaj-pulsar-150-studio-showcase.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/Black%20Hyundai%20Alcazar%20Studio%20Showcase.png": "/assets/images/rentals/black-hyundai-alcazar-studio-showcase.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/Black%20Mahindra%20Thar%20Roxx%20Studio%20SUV.png": "/assets/images/rentals/black-mahindra-thar-roxx-studio-suv.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/Black%20Mahindra%20Thar%20Studio%20Showcase%20(1)%20(1).png": "/assets/images/rentals/black-mahindra-thar-studio-showcase-1-1.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/Black%20Mahindra%20Thar%20Studio%20Showcase%20(1).png": "/assets/images/rentals/black-mahindra-thar-studio-showcase-1.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/Blue%20Honda%20Activa%206G%20Scooter.png": "/assets/images/rentals/blue-honda-activa-6g-scooter.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/Blue%20Suzuki%20Jimny%20Studio%20Portrait.png": "/assets/images/rentals/blue-suzuki-jimny-studio-portrait.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/Burgundy%20Kia%20Sonet%20Studio%20Showcase.png": "/assets/images/rentals/burgundy-kia-sonet-studio-showcase.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/Glossy%20Black%20Hyundai%20i20%20Studio%20Render.png": "/assets/images/rentals/glossy-black-hyundai-i20-studio-render.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/Hyundai%20Alcazar%20Front%20Three-Quarter%20View.png": "/assets/images/rentals/hyundai-alcazar-front-three-quarter-view.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/KTM%20Duke%20200%20Studio%20Showcase.png": "/assets/images/rentals/ktm-duke-200-studio-showcase.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/Kia%20Carens%20Studio%20Front%20View.png": "/assets/images/rentals/kia-carens-studio-front-view.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/Mahindra%20Thar%20Open-Top%20Studio%20Classic.png": "/assets/images/rentals/mahindra-thar-open-top-studio-classic.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/Mahindra%20Thar%20Roxx%20Studio%20Showcase.png": "/assets/images/rentals/mahindra-thar-roxx-studio-showcase.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/Maroon%20Kia%20Seltos%20Studio%20Showcase.png": "/assets/images/rentals/maroon-kia-seltos-studio-showcase.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/Maroon%20Suzuki%20Ertiga%20Studio%20Showcase.png": "/assets/images/rentals/maroon-suzuki-ertiga-studio-showcase.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/Maroon%20Toyota%20Innova%20Crysta%20Studio%20Showcase.png": "/assets/images/rentals/maroon-toyota-innova-crysta-studio-showcase.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/Maruti%20Vitara%20Brezza%20Studio%20Showcase.png": "/assets/images/rentals/maruti-vitara-brezza-studio-showcase.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/Metallic%20Blue%20Hyundai%20Creta%20SUV.png": "/assets/images/rentals/metallic-blue-hyundai-creta-suv.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/Metallic%20Blue%20Suzuki%20Swift%20Studio%20Shot.png": "/assets/images/rentals/metallic-blue-suzuki-swift-studio-shot.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/Mint%20Green%20Vespa%20Scooter%20Product%20Shot.png": "/assets/images/rentals/mint-green-vespa-scooter-product-shot.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/Olive%20Green%20Suzuki%20Jimny%20Studio%20Render%20(1).png": "/assets/images/rentals/olive-green-suzuki-jimny-studio-render-1.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/Open-Top%20Mahindra%20Thar%20in%20Black.png": "/assets/images/rentals/open-top-mahindra-thar-in-black.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/Red%20Kia%20Carens%20Studio%20Showcase.png": "/assets/images/rentals/red-kia-carens-studio-showcase.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/Royal%20Enfield%20Classic%20350%20in%20Black.png": "/assets/images/rentals/royal-enfield-classic-350-in-black.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/Royal%20Enfield%20Himalayan%20Adventure%20Motorcycle.png": "/assets/images/rentals/royal-enfield-himalayan-adventure-motorcycle.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/Royal%20Enfield%20Hunter%20350%20Studio%20Shot.png": "/assets/images/rentals/royal-enfield-hunter-350-studio-shot.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/Silver%20Suzuki%20Baleno%20Studio%20Showcase.png": "/assets/images/rentals/silver-suzuki-baleno-studio-showcase.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/TVS%20Ntorq%20125%20Neon%20Studio%20Shot.png": "/assets/images/rentals/tvs-ntorq-125-neon-studio-shot.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/Toyota%20Fortuner%20Legender%20Studio%20Showcase.png": "/assets/images/rentals/toyota-fortuner-legender-studio-showcase.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/Toyota%20Innova%20Hycross%20Hybrid%20Studio%20Shot%20(1).png": "/assets/images/rentals/toyota-innova-hycross-hybrid-studio-shot-1.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/White%20Honda%20Activa%205G%20Scooter.png": "/assets/images/rentals/white-honda-activa-5g-scooter.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/White%20Hyundai%20Venue%20SUV%20Studio%20Profile.png": "/assets/images/rentals/white-hyundai-venue-suv-studio-profile.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/White%20Kia%20Seltos%20Studio%20Showcase%20(1).png": "/assets/images/rentals/white-kia-seltos-studio-showcase-1.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/White%20Suzuki%20Fronx%20Studio%20Showcase.png": "/assets/images/rentals/white-suzuki-fronx-studio-showcase.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotos/main/Yamaha%20Fascino%20125%20in%20Deep%20Blue.png": "/assets/images/rentals/yamaha-fascino-125-in-deep-blue.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotosnew/main/Blue%20Suzuki%20Baleno%20Studio%20Showcase.jpg": "/assets/images/rentals/blue-suzuki-baleno-studio-showcase.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotosnew/main/Maruti%20Suzuki%20Fronx%20Studio%20Showcase.jpg": "/assets/images/rentals/maruti-suzuki-fronx-studio-showcase.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotosnew/main/Metallic%20Blue%20Hyundai%20Venue%20Studio%20Showcase.jpg": "/assets/images/rentals/metallic-blue-hyundai-venue-studio-showcase.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotosnew/main/Red%20Suzuki%20Swift%20Studio%20Profile.jpg": "/assets/images/rentals/red-suzuki-swift-studio-profile.webp",
  "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotosnew/main/White%20Hyundai%20i20%20Studio%20Showcase.jpg": "/assets/images/rentals/white-hyundai-i20-studio-showcase.webp"
};

// Serve locally optimized WebP copies from the site CDN when available, and bypass github.com /blob 302 redirects for newly added rows.
function resolveRentalImageUrl(url) {
  const value = String(url || "").trim();
  if (!value) return "";
  if (value.startsWith("/") || value.startsWith("./")) return value;
  const rawMatch = value.match(/^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/([^/]+)\/(.+?)(?:\?raw=true)?$/i);
  const directUrl = rawMatch
    ? "https://raw.githubusercontent.com/" + rawMatch[1] + "/" + rawMatch[2] + "/" + rawMatch[3] + "/" + rawMatch[4]
    : value;
  return RENTAL_LOCAL_IMAGE_MAP[directUrl] || RENTAL_LOCAL_IMAGE_MAP[value] || directUrl;
}

// Convert each spreadsheet row into the vehicle shape used by rental cards and filters.
function parseRentalInventoryCsv(csv) {
  const rows = parseCsvRows(csv);
  const headers = rows[0].map(function (header) { return header.trim().toLowerCase(); });
  const transmissionPriceColumn = headers.includes("price")
    ? headers.indexOf("price")
    : headers.indexOf("automaticprice");
  const hasTransmissionRows = headers.includes("transmission") && transmissionPriceColumn >= 0;
  const requiredHeaders = hasTransmissionRows
    ? ["name", "category", "transmission", "passengers", "status"]
    : ["name", "category", "manualprice", "automaticprice", "passengers", "status"];
  const columnIndexes = csvColumnIndexes(rows, requiredHeaders, "rental inventory");
  if (hasTransmissionRows) {
    columnIndexes.price = transmissionPriceColumn;
    columnIndexes.transmission = headers.indexOf("transmission");
  }
  columnIndexes.type = headers.indexOf("type");
  columnIndexes.image = headers.indexOf("image");
  columnIndexes.quantity = headers.indexOf("quantity");
  columnIndexes.details = headers.indexOf("details");
  columnIndexes.pricedetails = headers.indexOf("pricedetails");

  const localByName = new Map(LOCAL_DATA.vehicles.map(function (vehicle) {
    return [vehicle.name.trim().toLowerCase(), vehicle];
  }));
  const vehicles = csvDataRows(rows, "rental inventory").map(function (row, index) {
    const get = function (header) {
      return (row[columnIndexes[header]] || "").trim();
    };
    const detailsValue = (columnIndexes.details >= 0 ? row[columnIndexes.details] : "") || (columnIndexes.pricedetails >= 0 ? row[columnIndexes.pricedetails] : "") || "";
    const name = get("name");
    const sheetCategory = get("category").toLowerCase();
    const status = get("status").toLowerCase() || "available";
    const passengerValue = get("passengers");
    const passengers = /^\d+$/.test(passengerValue) ? Number(passengerValue) : passengerValue;
    const quantityValue = get("quantity");
    const quantity = quantityValue ? Number(quantityValue) : 1;
    const manualPrice = !hasTransmissionRows && get("manualprice")
      ? parseCatalogPrice(get("manualprice"), index + 2, "Manual")
      : null;
    const automaticPrice = !hasTransmissionRows && get("automaticprice")
      ? parseCatalogPrice(get("automaticprice"), index + 2, "Automatic")
      : null;
    const rowTransmission = hasTransmissionRows ? get("transmission") : "";
    const rowPrice = hasTransmissionRows && get("price")
      ? parseCatalogPrice(get("price"), index + 2, rowTransmission || "rental")
      : null;
    const local = localByName.get(name.toLowerCase());
    const listedType = get("type").toLowerCase();
    const categoryIsVehicleType = ["car", "bike", "scooty", "scooter"].includes(sheetCategory);
    const type = listedType || (categoryIsVehicleType ? sheetCategory : (local && local.type) || "car");
    const category = categoryIsVehicleType
      ? (local && local.category) || "other"
      : sheetCategory || (local && local.category) || "other";
    const image = resolveRentalImageUrl(get("image") || (local && local.image) || "");

    if (!name) throw new Error("Inventory row " + (index + 2) + " has no vehicle name.");
    if (!(Number.isInteger(passengers) && passengers > 0) &&
      !(typeof passengers === "string" && /^\d+(?:\s*\/\s*\d+)+$/.test(passengers))) {
      throw new Error("Inventory row " + (index + 2) + " has an invalid passenger count.");
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new Error("Inventory row " + (index + 2) + " has an invalid quantity.");
    }
    if (hasTransmissionRows && !rowTransmission) {
      throw new Error("Inventory row " + (index + 2) + " has no transmission.");
    }
    if (hasTransmissionRows ? !rowPrice : (!manualPrice && !automaticPrice)) {
      throw new Error("Inventory row " + (index + 2) + " has no valid price.");
    }
    if (!["available", "booked", "hidden"].includes(status)) {
      throw new Error("Inventory row " + (index + 2) + " has an invalid status.");
    }

    const rates = [];
    if (hasTransmissionRows) {
      rates.push({ transmission: rowTransmission, price: rowPrice });
    } else {
      if (manualPrice) rates.push({ transmission: "Manual", price: manualPrice });
      if (automaticPrice) rates.push({ transmission: "Automatic", price: automaticPrice });
    }
    return {
      type: type,
      typeLabel: "",
      category: category,
      categoryLabel: "",
      name: name,
      passengers: passengers,
      quantity: quantity,
      rates: rates,
      featured: Boolean(local && local.featured),
      status: status,
      bookedUntil: local ? local.bookedUntil : "",
      image: image,
      details: detailsValue,
      priceDetails: detailsValue
    };
  });

  return vehicles;
}

// Convert activity rows and accept optional sheet-defined type/category values.
function parseActivitiesCsv(csv) {
  const rows = parseCsvRows(csv);
  const columns = csvColumnIndexes(rows, ["name", "meta", "price", "unit", "image"], "activities");
  const headers = rows[0].map(function (header) { return header.trim().toLowerCase(); });
  columns.type = headers.indexOf("type");
  columns.slug = headers.indexOf("slug");
  columns.category = headers.indexOf("category");
  columns.details = headers.indexOf("details");
  columns.pricedetails = headers.indexOf("pricedetails");
  columns.description = headers.indexOf("description");
  columns.galleryimages = headers.indexOf("galleryimages");
  columns.originalprice = headers.indexOf("originalprice");
  columns.duration = headers.indexOf("duration");
  columns.groupsize = headers.indexOf("groupsize");
  columns.location = headers.indexOf("location");
  const localByName = new Map(LOCAL_DATA.activities.map(function (activity) {
    return [activity.name.trim().toLowerCase(), activity];
  }));
  return csvDataRows(rows, "activities").map(function (row, index) {
    const get = function (header) { return (row[columns[header]] || "").trim(); };
    const detailsValue = (columns.details >= 0 ? row[columns.details] : "") || (columns.pricedetails >= 0 ? row[columns.pricedetails] : "") || "";
    const name = get("name");
    const local = localByName.get(name.toLowerCase());
    const activity = {
      name: name,
      slug: (columns.slug >= 0 ? get("slug") : "") || (local && local.slug) || "",
      type: get("type") || (local && local.type) || "activity",
      typeLabel: "",
      category: get("category") || (local && local.category) || "activity",
      categoryLabel: "",
      meta: get("meta"),
      price: parseCatalogPrice(get("price"), index + 2),
      unit: get("unit"),
      image: get("image") || (local && local.image),
      galleryImages: ((columns.galleryimages >= 0 ? row[columns.galleryimages] : "") || "")
        .split("|").map(function (image) { return image.trim(); }).filter(Boolean),
      description: ((columns.description >= 0 ? row[columns.description] : "") || (local && local.description) || "").trim(),
      details: detailsValue,
      priceDetails: detailsValue,
      originalPrice: (columns.originalprice >= 0 ? parseCatalogPrice(row[columns.originalprice], index + 2) : 0)
        || (local && local.originalPrice) || 0
    };
    if (!activity.name || !activity.meta || !activity.unit || !activity.image) {
      throw new Error("Activities row " + (index + 2) + " is missing required information.");
    }
    return activity;
  });
}

function isUsableImageUrl(value) {
  const url = String(value || "").trim();
  return /^(\/|\.\/|https?:\/\/)/i.test(url);
}

function isStockPlaceholderImage(value) {
  return /^https?:\/\/images\.unsplash\.com\//i.test(String(value || "").trim());
}

function parseOptionalCatalogPrice(value) {
  const cleaned = String(value || "").replace(/[₹,\s]/g, "");
  if (!cleaned) return 0;
  const price = Number(cleaned);
  return Number.isFinite(price) && price > 0 ? price : 0;
}

// Convert yacht, boat, cruise, and any future water-trip types from the sheet.
function parseWaterTripsCsv(csv) {
  const rows = parseCsvRows(csv);
  const columns = csvColumnIndexes(rows, ["name", "type", "meta", "price", "unit", "badge", "image"], "water trips");
  const headers = rows[0].map(function (header) { return header.trim().toLowerCase(); });
  columns.category = headers.indexOf("category");
  columns.slug = headers.indexOf("slug");
  columns.details = headers.indexOf("details");
  columns.pricedetails = headers.indexOf("pricedetails");
  columns.description = headers.indexOf("description");
  columns.galleryimages = headers.indexOf("galleryimages");
  columns.originalprice = headers.indexOf("originalprice");
  columns.duration = headers.indexOf("duration");
  columns.groupsize = headers.indexOf("groupsize");
  columns.location = headers.indexOf("location");
  columns.departure = headers.indexOf("departure");
  const localByName = new Map(getLocalWaterTrips().map(function (trip) {
    return [trip.name.trim().toLowerCase(), trip];
  }));
  const trips = csvDataRows(rows, "water trips").reduce(function (result, row, index) {
    const get = function (header) {
      return columns[header] >= 0 ? (row[columns[header]] || "").trim() : "";
    };
    const name = get("name");
    const kind = get("type");
    // Water-sports Activity rows belong on /activities/, not on /yachts/.
    if (!kind || kind.toLowerCase() === "activity") return result;

    const local = localByName.get(name.toLowerCase());
    const detailsValue = get("details") || get("pricedetails") || (local && local.details) || "";
    const sheetImage = get("image");
    const useLocalImage = Boolean(local && local.image) && (!isUsableImageUrl(sheetImage) || isStockPlaceholderImage(sheetImage));
    const image = useLocalImage
      ? local.image
      : (isUsableImageUrl(sheetImage) ? sheetImage : (local && local.image) || "");
    const sheetGallery = get("galleryimages")
      .split("|")
      .map(function (entry) { return entry.trim(); })
      .filter(isUsableImageUrl);
    const useLocalGallery = Boolean(local && local.galleryImages && local.galleryImages.length) &&
      (!sheetGallery.length || sheetGallery.every(isStockPlaceholderImage));
    const galleryImages = useLocalGallery ? local.galleryImages.slice() : sheetGallery;
    const originalPrice = parseOptionalCatalogPrice(get("originalprice")) || (local && local.originalPrice) || 0;
    const trip = {
      name: name,
      slug: get("slug") || (local && local.slug) || "",
      type: kind,
      typeLabel: "",
      category: get("category") || (local && local.category) || "",
      categoryLabel: "",
      meta: get("meta"),
      price: parseCatalogPrice(get("price"), index + 2),
      originalPrice: originalPrice,
      unit: get("unit"),
      badge: get("badge") || (local && local.badge) || "",
      duration: get("duration") || (local && local.duration) || "",
      groupSize: get("groupsize") || (local && local.groupSize) || "",
      location: get("location") || (local && local.location) || "",
      departure: get("departure") || (local && local.departure) || "",
      image: image,
      galleryImages: galleryImages,
      description: get("description") || (local && local.description) || "",
      details: detailsValue,
      priceDetails: detailsValue,
      highlights: local && local.highlights ? local.highlights.slice() : null,
      itinerary: local && local.itinerary ? local.itinerary.slice() : null,
      inclusions: local && local.inclusions ? local.inclusions.slice() : null,
      exclusions: local && local.exclusions ? local.exclusions.slice() : null
    };
    if (!trip.name || !trip.type || !trip.meta || !trip.unit || !trip.image) {
      throw new Error("WaterTrips row " + (index + 2) + " is missing required information.");
    }
    result.push(trip);
    return result;
  }, []);
  if (!trips.length) throw new Error("WaterTrips CSV has no yacht, boat, or cruise rows.");
  return trips;
}

function parseOffersCsv(csv) {
  const rows = parseCsvRows(csv);
  const columns = csvColumnIndexes(rows, ["title", "description"], "offers");

  return csvDataRows(rows, "offers").reduce(function (offers, row, index) {
    const title = (row[columns.title] || "").trim();
    const description = (row[columns.description] || "").trim();
    if (!title || !description) {
      throw new Error("Offers row " + (index + 2) + " needs both a title and description.");
    }
    offers.push({
      title: title,
      description: description
    });
    return offers;
  }, []);
}

function csvColumnIndexes(rows, requiredHeaders, label) {
  if (rows.length < 2) throw new Error("Google Sheets " + label + " CSV has no data rows.");
  const headers = rows[0].map(function (header) { return header.trim().toLowerCase(); });
  const columns = {};
  requiredHeaders.forEach(function (header) {
    const index = headers.indexOf(header);
    if (index === -1) throw new Error("Google Sheets " + label + " CSV is missing the " + header + " column.");
    columns[header] = index;
  });
  return columns;
}

function csvDataRows(rows, label) {
  const dataRows = rows.slice(1).filter(function (row) {
    return row.some(function (cell) { return cell.trim(); });
  });
  if (!dataRows.length) throw new Error("Google Sheets " + label + " CSV has no usable rows.");
  return dataRows;
}

function parseCatalogPrice(value, rowNumber, label) {
  const price = Number(value.replace(/[₹,\s]/g, ""));
  if (!Number.isFinite(price) || price <= 0) {
    throw new Error("Catalog row " + rowNumber + " has an invalid " + (label || "catalog") + " price.");
  }
  return price;
}

function getLocalWaterTrips() {
  // Normalize the legacy per-type arrays to the combined sheet's { type, ...item } shape.
  return []
    .concat(LOCAL_DATA.yachts.map(function (item) { return Object.assign({ type: "Yacht" }, item); }))
    .concat(LOCAL_DATA.boats.map(function (item) { return Object.assign({ type: "Boat" }, item); }))
    .concat(LOCAL_DATA.cruises.map(function (item) { return Object.assign({ type: "Cruise" }, item); }));
}

function parseCsvRows(csv) {
  // Handle quoted commas, escaped quotes, and line breaks in published sheet cells.
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  const text = csv.replace(/^\uFEFF/, "");

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (quoted) {
      if (character === '"' && text[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        cell += character;
      }
    } else if (character === '"' && cell === "") {
      quoted = true;
    } else if (character === ",") {
      row.push(cell);
      cell = "";
    } else if (character === "\n" || character === "\r") {
      if (character === "\r" && text[index + 1] === "\n") index += 1;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += character;
    }
  }
  if (quoted) throw new Error("Inventory CSV contains an unterminated quoted field.");
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}