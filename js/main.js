/* ============================================================
   main.js — shared page setup and homepage orchestration.
   ============================================================ */

const activityCatalogFilters = { type: "all", category: "all" };
const waterTripCatalogFilters = { type: "all", category: "all" };
const activityCatalogState = { sort: "featured" };
const waterTripCatalogState = { sort: "featured" };
let renderedActivityItems = [];
let renderedWaterTrips = [];
let pendingReturnScrollY = null;
let returnScrollCleanupTimer = null;

function applyPendingReturnScroll() {
  if (pendingReturnScrollY === null) return;
  // Use "instant" because css/home.css enables smooth scrolling globally; animated scrolling
  // fights immediate position restoration when returning to a catalog page.
  window.scrollTo({ top: pendingReturnScrollY, left: 0, behavior: "instant" });
}

function clearPendingReturnScroll() {
  pendingReturnScrollY = null;
  window.clearTimeout(returnScrollCleanupTimer);
  returnScrollCleanupTimer = null;
  if ("scrollRestoration" in window.history) {
    window.history.scrollRestoration = "auto";
  }
}

function initListingReturnState(page) {
  if (!["activities", "yachts", "home"].includes(page)) return;

  const saveCurrentState = function () {
    saveReturnState(window.location.pathname, {
      scrollY: Math.round(window.scrollY),
      activityCategory: activityCatalogFilters.category,
      activityType: activityCatalogFilters.type,
      activitySort: activityCatalogState.sort,
      waterType: waterTripCatalogFilters.type,
      waterCategory: waterTripCatalogFilters.category,
      waterSort: waterTripCatalogState.sort
    });
  };

  // Capture exact scroll and filter state when clicking any package link (and on pagehide as backup).
  document.addEventListener("click", function (event) {
    const link = event.target instanceof Element ? event.target.closest('a[href*="package/?"]') : null;
    if (link) saveCurrentState();
  });
  window.addEventListener("pagehide", saveCurrentState);

  const saved = readReturnState(window.location.pathname);
  if (shouldRestoreReturn(window.location.pathname) && saved) {
    if (page === "activities") {
      if (typeof saved.activityCategory === "string") activityCatalogFilters.category = saved.activityCategory;
      if (typeof saved.activityType === "string") activityCatalogFilters.type = saved.activityType;
      if (typeof saved.activitySort === "string") activityCatalogState.sort = saved.activitySort;
      document.querySelectorAll("[data-category-filter]").forEach(function (item) {
        const active = item.dataset.categoryFilter === activityCatalogFilters.category;
        item.classList.toggle("is-active", active);
        item.toggleAttribute("aria-current", active);
      });
    } else if (page === "yachts") {
      const hasUrlType = new URLSearchParams(window.location.search).has("type");
      if (!hasUrlType && typeof saved.waterType === "string") waterTripCatalogFilters.type = saved.waterType;
      if (typeof saved.waterCategory === "string") waterTripCatalogFilters.category = saved.waterCategory;
      if (typeof saved.waterSort === "string") waterTripCatalogState.sort = saved.waterSort;
    }

    if (typeof saved.scrollY === "number" && saved.scrollY > 0) {
      pendingReturnScrollY = saved.scrollY;
      if ("scrollRestoration" in window.history) {
        window.history.scrollRestoration = "manual";
      }
      const cancelOnUserInput = function (event) {
        if (event.type === "keydown" && !/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| )$/.test(event.key)) {
          return;
        }
        clearPendingReturnScroll();
      };
      ["wheel", "touchstart", "pointerdown", "keydown"].forEach(function (eventName) {
        window.addEventListener(eventName, cancelOnUserInput, { passive: true, once: true });
      });
      returnScrollCleanupTimer = window.setTimeout(clearPendingReturnScroll, 1500);
    }
  }

  // Handle BFCache restores (mobile Safari/Chrome) so a cached return still lands at the saved spot.
  window.addEventListener("pageshow", function (event) {
    if (!event.persisted) return;
    try { window.sessionStorage.removeItem(RETURN_PENDING_KEY); } catch (error) { /* ignore */ }
    const latest = readReturnState(window.location.pathname);
    if (window.scrollY === 0 && latest && typeof latest.scrollY === "number" && latest.scrollY > 0) {
      window.scrollTo({ top: latest.scrollY, left: 0, behavior: "instant" });
    }
  });
}

document.addEventListener("DOMContentLoaded", async function () {
  const page = document.body.dataset.page;
  // Restore saved filters and scroll target before page controls and catalogs render.
  initListingReturnState(page);
  initYachtPageControls();
  initActivityPageControls();

  document.querySelectorAll("[data-category-filter]").forEach(function (button) {
    button.addEventListener("click", function () {
      const filter = button.dataset.categoryFilter;
      document.querySelectorAll("[data-category-filter]").forEach(function (item) {
        item.classList.toggle("is-active", item === button);
        item.toggleAttribute("aria-current", item === button);
      });
      const value = filter === "all" ? "all" : filter;
      activityCatalogFilters.category = value;
      renderExperiences(renderedActivityItems);
    });
  });

  const componentsReady = Promise.all([
    loadComponent("site-header", "components/header.html?v=20270101-1800"),
    loadComponent("site-footer", "components/footer.html?v=20270101-1800")
  ]);

  // Show saved/local content immediately, then replace it when the latest sheet loads.
  if (page === "privacy") {
    loadLegalPolicy(
      CONFIG.privacyPolicyCsvUrl,
      document.getElementById("privacyPolicyContent"),
      document.getElementById("privacyPolicyUpdated")
    );
  } else if (page === "terms") {
    loadLegalPolicy(
      CONFIG.termsCsvUrl,
      document.getElementById("termsContent"),
      document.getElementById("termsUpdated")
    );
  }

  if (page === "home") {
    renderExperiences(mergeActivityCatalog(
      getCachedCatalog(
        CONFIG.activitiesCsvUrl,
        parseActivitiesCsv,
        LOCAL_DATA.activities,
        "activities"
      ),
      LOCAL_DATA.activities
    ));
    renderYachtsBoatsCruises({ waterTrips: getCachedCatalog(
      CONFIG.waterTripsCsvUrl,
      parseWaterTripsCsv,
      getLocalWaterTrips(),
      "water trips"
    ) });
  } else if (page === "offers") {
    renderOfferListings(getCachedCatalog(CONFIG.offersCsvUrl, parseOffersCsv, [], "offers"));
    loadOffers().then(renderOfferListings);
  } else if (page === "activities") {
    renderExperiences(mergeActivityCatalog(
      getCachedCatalog(
        CONFIG.activitiesCsvUrl,
        parseActivitiesCsv,
        LOCAL_DATA.activities,
        "activities"
      ),
      LOCAL_DATA.activities
    ));
    loadActivities().then(renderExperiences);
  } else if (page === "yachts") {
    renderYachtsBoatsCruises({ waterTrips: getCachedCatalog(
      CONFIG.waterTripsCsvUrl,
      parseWaterTripsCsv,
      getLocalWaterTrips(),
      "water trips"
    ) });
    loadWaterTrips().then(function (waterTrips) {
      renderYachtsBoatsCruises({ waterTrips: waterTrips });
    });
  }
  renderWhyBook(LOCAL_DATA.whyBook);
  renderHowItWorks(LOCAL_DATA.howItWorks);

  if (page === "home") {
    loadActivities().then(renderExperiences);
    loadWaterTrips().then(function (waterTrips) {
      renderYachtsBoatsCruises({ waterTrips: waterTrips });
    });
  }
  watchCatalogUpdates(function () {
    if (page === "home" || page === "activities") {
      loadActivities().then(renderExperiences);
    }
    if (page === "home" || page === "yachts") {
      loadWaterTrips().then(function (waterTrips) {
        renderYachtsBoatsCruises({ waterTrips: waterTrips });
      });
    }
    if (page === "offers") {
      loadOffers().then(renderOfferListings);
    }
    if (page === "privacy") {
      loadLegalPolicy(
        CONFIG.privacyPolicyCsvUrl,
        document.getElementById("privacyPolicyContent"),
        document.getElementById("privacyPolicyUpdated")
      );
    }
    if (page === "terms") {
      loadLegalPolicy(
        CONFIG.termsCsvUrl,
        document.getElementById("termsContent"),
        document.getElementById("termsUpdated")
      );
    }
  }, 30000);

  await componentsReady;
  applyConfig();
  applySharedConfig();
  setHeaderContactLinks();
  markActiveNav();
  initHeaderShadow();
  // Re-apply once the shared header and footer finish injecting their heights into the page.
  window.requestAnimationFrame(applyPendingReturnScroll);
});

function applyConfig() {
  const C = CONFIG.company;

  // Homepage-specific text and images come from CONFIG; header/footer are shared separately.
  const h = CONFIG.hero;
  setText("heroEyebrow", h.eyebrow);
  setText("heroTitle1",  h.titleLine1);
  setText("heroTitle2",  h.titleLine2);
  setText("heroSub",     h.subtitle);

  const cta1 = document.getElementById("heroCta1");
  const cta2 = document.getElementById("heroCta2");
  const mobileCta1 = document.getElementById("heroCtaMobile1");
  const mobileCta2 = document.getElementById("heroCtaMobile2");
  const primaryCtaHref = "tel:+" + C.phoneRaw;
  if (cta1) {
    cta1.querySelector("span").textContent = h.ctaPrimary.label;
    cta1.href = primaryCtaHref;
  }
  if (mobileCta1) {
    mobileCta1.querySelector("span").textContent = h.ctaPrimary.label;
    mobileCta1.href = primaryCtaHref;
  }
  if (cta2) {
    cta2.querySelector("span").textContent = h.ctaSecondary.label;
    cta2.href = waLink(sharedServicesWhatsAppMessage(C.name));
  }
  if (mobileCta2) {
    mobileCta2.querySelector("span").textContent = h.ctaSecondary.label;
    mobileCta2.href = waLink(sharedServicesWhatsAppMessage(C.name));
  }

  const c = CONFIG.cta;
  setText("ctaTitle", c.title);
  setText("ctaSub",   c.subtitle);

  const ctaEl = document.querySelector(".cta");
  if (ctaEl && c.backgroundImage) ctaEl.style.setProperty("--cta-img", `url("${c.backgroundImage}")`);

  const ctaBtn = document.getElementById("ctaBtn");
  if (ctaBtn) {
    ctaBtn.textContent = c.button.label;
    ctaBtn.href = document.body.dataset.page === "activities" ? "/activities/#activities" : c.button.href;
  }

  const ctaWa = document.getElementById("ctaWa");
  if (ctaWa) ctaWa.href = waLink(sharedServicesWhatsAppMessage(C.name));

  const yachtPlannerPhone = document.getElementById("yachtPlannerPhone");
  if (yachtPlannerPhone) {
    yachtPlannerPhone.href = primaryCtaHref;
    yachtPlannerPhone.innerHTML = '<i class="bi bi-telephone-fill" aria-hidden="true"></i> ' + esc(C.phone);
  }
  const yachtFormCall = document.getElementById("yachtFormCall");
  if (yachtFormCall) yachtFormCall.href = primaryCtaHref;

  const activityPlannerPhone = document.getElementById("activityPlannerPhone");
  if (activityPlannerPhone) {
    activityPlannerPhone.href = primaryCtaHref;
    activityPlannerPhone.innerHTML = '<i class="bi bi-telephone-fill" aria-hidden="true"></i> ' + esc(C.phone);
  }
  const activityFormCall = document.getElementById("activityFormCall");
  if (activityFormCall) activityFormCall.href = primaryCtaHref;

  const page = document.body.dataset.page;
  const titles = {
    home: "Explore Goa | Rentals & Experiences | " + C.name,
    about: "About " + C.name + " | Goa",
    faq: "Frequently Asked Questions | " + C.name,
    rentals: "Car Rentals in Goa | " + C.name,
    offers: "Offers & Discounts | " + C.name,
    taxi: "Taxi Service in Goa | " + C.name,
    activities: "Water Activities in Goa | " + C.name,
    "two-wheelers": "Bike & Scooter Rentals in Goa | " + C.name,
    yachts: "Yacht, Boat & Cruise Trips in Goa | " + C.name,
    blog: "Goa Travel Stories | " + C.name,
    contact: "Contact " + C.name + " | Goa",
    privacy: "Privacy Policy | " + C.name,
    terms: "Terms of Use | " + C.name
  };
  // Dynamic pages like /package/ set their own title from loaded data, so leave unknown keys untouched.
  if (titles[page]) document.title = titles[page];
}

/* ---------- Homepage & activities card rendering ---------- */
function renderExperiences(activities) {
  const el = document.getElementById("experiencesGrid");
  const items = activities || [];
  renderedActivityItems = items;
  const scrollY = window.scrollY;
  renderSheetCatalogFilters("activityCatalogFilters", items, activityCatalogFilters, function () {
    renderExperiences(renderedActivityItems);
  });
  if (el) {
    const heroEyebrow = document.getElementById("activitiesHeroEyebrow");
    if (heroEyebrow) {
      heroEyebrow.textContent = "EXPLORE GOA · " + items.length + " " +
        (items.length === 1 ? "EXPERIENCE" : "EXPERIENCES");
    }

    const sortSelect = document.getElementById("activityCatalogSort");
    if (sortSelect && sortSelect.dataset.bound !== "true") {
      sortSelect.dataset.bound = "true";
      sortSelect.addEventListener("change", function () {
        activityCatalogState.sort = sortSelect.value;
        renderExperiences(renderedActivityItems);
      });
    }
    if (sortSelect) sortSelect.value = activityCatalogState.sort;

    const catalogueFiltersForButtons = {
      type: activityCatalogFilters.type,
      category: "all"
    };
    let visibleActivities = filterSheetCatalog(items, catalogueFiltersForButtons).slice();
    if (activityCatalogFilters.category !== "all") {
      const categoryFilter = activityCatalogFilters.category;
      visibleActivities = visibleActivities.filter(function (item) {
        if (categoryFilter === "Combo") {
          return /combo/i.test(item.category || "");
        }
        if (categoryFilter === "Scuba Diving") {
          return /scuba/i.test((item.category || "") + " " + (item.name || ""));
        }
        return (item.category || "").toLowerCase() === categoryFilter.toLowerCase();
      });
    }
    if (activityCatalogState.sort === "price-asc") {
      visibleActivities.sort(function (a, b) { return Number(a.price) - Number(b.price); });
    } else if (activityCatalogState.sort === "price-desc") {
      visibleActivities.sort(function (a, b) { return Number(b.price) - Number(a.price); });
    }
    const count = document.getElementById("activityCatalogCount");
    if (count) {
      const total = visibleActivities.length;
      count.textContent = total + " " + (total === 1 ? "experience" : "experiences") + " available";
    }
    const emptyState = document.getElementById("activitiesEmptyState");
    if (emptyState) emptyState.hidden = visibleActivities.length > 0;
    el.innerHTML = visibleActivities.map(activityCard).join("");
    document.body.classList.add("catalog-ready");
    document.body.setAttribute("aria-busy", "false");
    window.requestAnimationFrame(function () {
      // On initial back navigation window.scrollY starts at 0 before cards render; restoring
      // pendingReturnScrollY prevents jumping back to the top when catalogs populate.
      if (pendingReturnScrollY !== null) {
        applyPendingReturnScroll();
      } else {
        window.scrollTo({ top: scrollY, left: window.scrollX, behavior: "instant" });
      }
    });
  }
}

function initActivityPageControls() {
  if (document.body.dataset.page !== "activities") return;

  function setCategoryPillActive(filterValue) {
    document.querySelectorAll("[data-category-filter]").forEach(function (item) {
      const active = item.dataset.categoryFilter === filterValue;
      item.classList.toggle("is-active", active);
      item.toggleAttribute("aria-current", active);
    });
  }

  document.querySelectorAll("[data-quick-activity-filter]").forEach(function (button) {
    button.addEventListener("click", function () {
      const filterValue = (button.dataset.quickActivityFilter || "all").trim();
      activityCatalogFilters.category = filterValue;
      setCategoryPillActive(filterValue);
      renderExperiences(renderedActivityItems);
      const section = document.getElementById("activities");
      if (section) section.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  const resetBtn = document.getElementById("resetActivityFilters");
  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      activityCatalogFilters.category = "all";
      activityCatalogState.sort = "featured";
      setCategoryPillActive("all");
      renderExperiences(renderedActivityItems);
    });
  }

  const form = document.getElementById("waterSportsForm");
  const dateInput = document.getElementById("activityPlanDate");
  const statusEl = document.getElementById("waterSportsStatus");
  if (dateInput) {
    const today = new Date();
    dateInput.min = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0")
    ].join("-");
  }

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (statusEl) {
        statusEl.textContent = "";
        statusEl.classList.remove("is-success");
      }

      const pkg = String(form.elements.package.value || "").trim();
      const dateVal = String(form.elements.date.value || "").trim();
      const locationVal = String(form.elements.location.value || "").trim();
      const guestsVal = Number(form.elements.guests.value);
      const timeVal = String(form.elements.time.value || "").trim();
      const notes = String(form.elements.notes.value || "").trim();

      if (!dateVal) {
        if (statusEl) statusEl.textContent = "Please choose your preferred activity date.";
        if (dateInput) dateInput.focus();
        return;
      }
      if (!Number.isInteger(guestsVal) || guestsVal < 1) {
        if (statusEl) statusEl.textContent = "Please enter the number of guests.";
        if (form.elements.guests) form.elements.guests.focus();
        return;
      }

      const parts = dateVal.split("-");
      const formattedDate = parts.length === 3 ? parts[2] + "/" + parts[1] + "/" + parts[0] : dateVal;
      const lines = [
        "Hi " + CONFIG.company.name + ", I'd like to enquire about water sports in Goa:",
        "Package: " + pkg,
        "Preferred Date: " + formattedDate,
        "Preferred Location: " + locationVal,
        "Guests: " + guestsVal,
        "Preferred Time: " + timeVal
      ];
      if (notes) lines.push("Notes: " + notes);
      lines.push("", "Please share availability, reporting beach/jetty pin, inclusions, and final quote. Thank you.");

      const url = waLink(lines.join("\n"));
      const popup = window.open(url, "_blank", "noopener,noreferrer");
      if (!popup) window.location.assign(url);
      if (statusEl) {
        statusEl.textContent = "Opening WhatsApp with your water-sports enquiry...";
        statusEl.classList.add("is-success");
      }
    });
  }
}

function renderYachtsBoatsCruises(DATA) {
  const trips = DATA.waterTrips || [];
  renderedWaterTrips = trips;
  renderHomepagePopularWaterTrips(trips);
  const el = document.getElementById("yachtsGrid");
  if (!el) return;

  const scrollY = window.scrollY;
  const sortSelect = document.getElementById("waterTripCatalogSort");
  if (sortSelect && sortSelect.dataset.bound !== "true") {
    sortSelect.dataset.bound = "true";
    sortSelect.addEventListener("change", function () {
      waterTripCatalogState.sort = sortSelect.value;
      renderYachtsBoatsCruises({ waterTrips: renderedWaterTrips });
    });
  }
  if (sortSelect) sortSelect.value = waterTripCatalogState.sort;

  renderSheetCatalogFilters("waterTripCatalogFilters", trips, waterTripCatalogFilters, function () {
    renderYachtsBoatsCruises({ waterTrips: renderedWaterTrips });
  });

  const visibleTrips = filterSheetCatalog(trips, waterTripCatalogFilters).slice();
  if (waterTripCatalogState.sort === "price-asc") {
    visibleTrips.sort(function (a, b) { return Number(a.price) - Number(b.price); });
  } else if (waterTripCatalogState.sort === "price-desc") {
    visibleTrips.sort(function (a, b) { return Number(b.price) - Number(a.price); });
  }

  const count = document.getElementById("waterTripCatalogCount");
  if (count) {
    const total = visibleTrips.length;
    count.textContent = total + " " + (total === 1 ? "water experience" : "water experiences") + " available";
  }

  const emptyState = document.getElementById("yachtsEmptyState");
  if (emptyState) emptyState.hidden = visibleTrips.length > 0;

  el.innerHTML = visibleTrips.map(waterCard).join("");
  document.body.classList.add("catalog-ready");
  document.body.setAttribute("aria-busy", "false");
  window.requestAnimationFrame(function () {
    // On initial back navigation window.scrollY starts at 0 before cards render; restoring
    // pendingReturnScrollY prevents jumping back to the top when catalogs populate.
    if (pendingReturnScrollY !== null) {
      applyPendingReturnScroll();
    } else {
      window.scrollTo({ top: scrollY, left: window.scrollX, behavior: "instant" });
    }
  });
}

function initYachtPageControls() {
  if (document.body.dataset.page !== "yachts") return;

  const params = new URLSearchParams(window.location.search);
  const requestedType = (params.get("type") || "").trim();
  if (requestedType) waterTripCatalogFilters.type = requestedType;

  document.querySelectorAll("[data-quick-water-filter]").forEach(function (button) {
    button.addEventListener("click", function () {
      const targetType = (button.dataset.quickWaterFilter || "all").trim();
      const matched = renderedWaterTrips.find(function (trip) {
        return String(trip.type || "").toLowerCase() === targetType.toLowerCase();
      });
      waterTripCatalogFilters.type = matched ? matched.type : "all";
      waterTripCatalogFilters.category = "all";
      renderYachtsBoatsCruises({ waterTrips: renderedWaterTrips });
      const listings = document.getElementById("yachtListings");
      if (listings) listings.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  const resetBtn = document.getElementById("resetYachtFilters");
  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      waterTripCatalogFilters.type = "all";
      waterTripCatalogFilters.category = "all";
      waterTripCatalogState.sort = "featured";
      renderYachtsBoatsCruises({ waterTrips: renderedWaterTrips });
    });
  }

  const form = document.getElementById("yachtCharterForm");
  const dateInput = document.getElementById("charterDate");
  const statusEl = document.getElementById("yachtCharterStatus");
  if (dateInput) {
    const today = new Date();
    const minDate = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0")
    ].join("-");
    dateInput.min = minDate;
  }

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (statusEl) {
        statusEl.textContent = "";
        statusEl.classList.remove("is-success");
      }

      const tripType = String(form.elements.tripType.value || "").trim();
      const dateVal = String(form.elements.date.value || "").trim();
      const slot = String(form.elements.slot.value || "").trim();
      const guestsVal = Number(form.elements.guests.value);
      const occasion = String(form.elements.occasion.value || "").trim();
      const notes = String(form.elements.notes.value || "").trim();

      if (!dateVal) {
        if (statusEl) statusEl.textContent = "Please choose your preferred trip date.";
        if (dateInput) dateInput.focus();
        return;
      }
      if (!Number.isInteger(guestsVal) || guestsVal < 1) {
        if (statusEl) statusEl.textContent = "Please enter the number of guests.";
        if (form.elements.guests) form.elements.guests.focus();
        return;
      }

      const parts = dateVal.split("-");
      const formattedDate = parts.length === 3 ? parts[2] + "/" + parts[1] + "/" + parts[0] : dateVal;
      const lines = [
        "Hi " + CONFIG.company.name + ", I'd like to enquire about a water trip in Goa:",
        "Experience: " + tripType,
        "Preferred Date: " + formattedDate,
        "Preferred Slot: " + slot,
        "Guests: " + guestsVal,
        "Occasion: " + occasion
      ];
      if (notes) lines.push("Notes: " + notes);
      lines.push("", "Please share vessel availability, boarding jetty, inclusions, and final quote. Thank you.");

      const url = waLink(lines.join("\n"));
      const popup = window.open(url, "_blank", "noopener,noreferrer");
      if (!popup) window.location.assign(url);
      if (statusEl) {
        statusEl.textContent = "Opening WhatsApp with your charter enquiry...";
        statusEl.classList.add("is-success");
      }
    });
  }
}

function renderHomepagePopularWaterTrips(trips) {
  const grid = document.getElementById("homeWaterTripsGrid");
  const emptyState = document.getElementById("homeWaterTripsEmpty");
  if (!grid || !emptyState) return;

  // Cards now link to /package/ using each item's slug, so original array indices are no longer needed.
  const popularTrips = trips
    .filter(function (trip) {
      return /cruise|yacht|boat/i.test((trip.type || "") + " " + trip.name);
    })
    .slice(0, 4);

  grid.innerHTML = popularTrips.map(homeWaterTripCard).join("");
  emptyState.hidden = popularTrips.length > 0;
  grid.hidden = popularTrips.length === 0;
  window.requestAnimationFrame(applyPendingReturnScroll);
}

function renderOfferListings(offers) {
  const grid = document.getElementById("offersGrid");
  const status = document.getElementById("offersStatus");
  if (!grid || !status) return;
  const items = offers || [];
  if (!items.length) {
    grid.replaceChildren();
    status.textContent = "There are no offers available right now. Please check back soon.";
    return;
  }
  status.textContent = "";
  grid.innerHTML = items.map(function (offer) {
    return `
      <article class="offer-card">
        <span class="offer-card-icon" aria-hidden="true"><i class="bi bi-tag-fill"></i></span>
        <div class="offer-card-copy">
          <span class="offer-card-label">Special offer</span>
          <h2>${esc(offer.title)}</h2>
          <p>${esc(offer.description)}</p>
        </div>
        <a class="offer-card-cta" href="${esc(offerWhatsAppLink(offer))}" target="_blank" rel="noopener">
          Ask about this offer <i class="bi bi-arrow-up-right" aria-hidden="true"></i>
        </a>
      </article>`;
  }).join("");
}

function offerWhatsAppLink(offer) {
  const message = formatText("Hello {company}, I saw this offer: {offer}. Please confirm its availability and terms.", {
    company: CONFIG.company.name,
    offer: [offer.title, offer.description].filter(Boolean).join(" — ")
  });
  return waLink(message);
}

// Build type and category buttons from sheet values instead of a hard-coded list.
function renderSheetCatalogFilters(containerId, items, filters, onChange) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const types = sheetCatalogOptions(items, "type");
  if (filters.type !== "all") {
    const matchedType = types.find(function (option) {
      return option.value.toLowerCase() === String(filters.type || "").toLowerCase();
    });
    filters.type = matchedType ? matchedType.value : "all";
  }
  const visibleItems = filters.type === "all" ? items : items.filter(function (item) {
    return item.type === filters.type;
  });
  const categories = sheetCatalogOptions(visibleItems, "category");

  if (filters.category !== "all" && !categories.some(function (option) { return option.value === filters.category; })) {
    filters.category = "all";
  }

  const isWaterTrips = containerId === "waterTripCatalogFilters";
  const allTypeLabel = isWaterTrips ? formatText("All Trips") : formatText("All types");
  const showCategories = !isWaterTrips || filters.type !== "all";

  container.innerHTML = [
    renderSheetFilterGroup("type", types, filters.type, allTypeLabel),
    showCategories ? renderSheetFilterGroup("category", categories, filters.category, formatText("All categories")) : ""
  ].join("");
  container.onclick = function (event) {
    const button = event.target.closest("[data-catalog-filter]");
    if (!button || !container.contains(button)) return;
    const filter = button.dataset.catalogFilter;
    filters[filter] = button.dataset.filterValue || "all";
    if (filter === "type") filters.category = "all";
    onChange();
  };
}

function renderSheetFilterGroup(filter, options, selected, allLabel) {
  if (options.length < 2) return "";
  return `<div class="catalog-filter-group" aria-label="${esc(allLabel)}"><button class="catalog-filter-chip${selected === "all" ? " is-active" : ""}" type="button" data-catalog-filter="${filter}" data-filter-value="all">${allLabel}</button>${options.map(function (option) {
    return `<button class="catalog-filter-chip${selected === option.value ? " is-active" : ""}" type="button" data-catalog-filter="${filter}" data-filter-value="${esc(option.value)}">${esc(option.label)}</button>`;
  }).join("")}</div>`;
}

// Use a readable label from the sheet, or title-case the value if no label was entered.
function sheetCatalogOptions(items, valueKey) {
  const options = new Map();
  items.forEach(function (item) {
    const value = (item[valueKey] || "").trim();
    if (!value) return;
    const label = valueKey === "type" ? catalogTypeLabel(value) : catalogLabel(value);
    if (!options.has(value)) options.set(value, { value: value, label: label });
  });
  return Array.from(options.values()).sort(function (a, b) {
    return a.label.localeCompare(b.label);
  });
}

// Hide sheet categories that do not match the currently selected type.
function filterSheetCatalog(items, filters) {
  return items.filter(function (item) {
    return (filters.type === "all" || item.type === filters.type) &&
      (filters.category === "all" || item.category === filters.category);
  });
}
function renderWhyBook(whyBook) {
  const el = document.getElementById("whyGrid");
  if (el) el.innerHTML = (whyBook || []).map(whyItem).join("");
}
function renderHowItWorks(steps) {
  const el = document.getElementById("howGrid");
  if (el) el.innerHTML = (steps || []).map(howItem).join("");
}
function initSearchTabs() {
  const tabs = document.querySelectorAll(".search-tab");
  const form = document.getElementById("homeBookingForm");
  const fieldsContainer = document.getElementById("homeBookingFields");
  if (!form || !fieldsContainer) return;
  initHomeMapPicker(fieldsContainer);

  const serviceFields = {
    cars: {
      label: "Car Rental",
      fields: [
        { name: "pickup", label: "Pickup Location", type: "text", placeholder: "Where should we deliver?", icon: "bi-geo-alt", required: true },
        { name: "pickupDate", label: "Pickup Date", type: "date", icon: "bi-calendar-event", required: true },
        { name: "returnDate", label: "Return Date", type: "date", icon: "bi-calendar-event", required: true },
        { name: "vehicle", label: "Vehicle Preference", type: "text", placeholder: "Car, bike, or scooter (optional)", icon: "bi-car-front", required: false }
      ]
    },
    taxi: {
      label: "Taxi",
      fields: [
        { name: "pickup", label: "Pickup Location", type: "text", placeholder: "Enter pickup location", icon: "bi-geo-alt", required: true },
        { name: "destination", label: "Destination", type: "text", placeholder: "Where are you going?", icon: "bi-flag", required: true },
        { name: "date", label: "Travel Date", type: "date", icon: "bi-calendar-event", required: true },
        { name: "time", label: "Pickup Time", type: "time", icon: "bi-clock", required: true },
        { name: "passengers", label: "Passengers", type: "number", placeholder: "Number of passengers", icon: "bi-people", min: "1", step: "1", required: true }
      ]
    },
    activities: {
      label: "Activity",
      fields: [
        { name: "activity", label: "Activity", type: "text", placeholder: "Which activity would you like?", icon: "bi-water", required: true },
        { name: "date", label: "Activity Date", type: "date", icon: "bi-calendar-event", required: true },
        { name: "guests", label: "Guests", type: "number", placeholder: "Number of guests", icon: "bi-people", min: "1", step: "1", required: true }
      ]
    },
    yachts: {
      label: "Yacht",
      fields: [
        { name: "date", label: "Trip Date", type: "date", icon: "bi-calendar-event", required: true },
        { name: "guests", label: "Guests", type: "number", placeholder: "Number of guests", icon: "bi-people", min: "1", step: "1", required: true }
      ]
    },
    boats: {
      label: "Boat",
      fields: [
        { name: "date", label: "Trip Date", type: "date", icon: "bi-calendar-event", required: true },
        { name: "guests", label: "Guests", type: "number", placeholder: "Number of guests", icon: "bi-people", min: "1", step: "1", required: true }
      ]
    },
    cruises: {
      label: "Cruise",
      fields: [
        { name: "date", label: "Cruise Date", type: "date", icon: "bi-calendar-event", required: true },
        { name: "guests", label: "Guests", type: "number", placeholder: "Number of guests", icon: "bi-people", min: "1", step: "1", required: true }
      ]
    }
  };
  const savedValues = {};
  let currentTabKey = null;

  function localDateString(date) {
    return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
  }

  function renderFields(tab) {
    const service = serviceFields[tab.dataset.tab] || serviceFields.cars;
    if (currentTabKey) {
      savedValues[currentTabKey] = {};
      fieldsContainer.querySelectorAll("input").forEach(function (input) {
        savedValues[currentTabKey][input.name] = input.value;
      });
    }

    fieldsContainer.innerHTML = service.fields.map(function (field) {
      const fieldId = "homeBooking-" + field.name;
      const mapButton = field.name === "pickup" || field.name === "destination"
        ? `<button class="home-map-pick-button" type="button" data-home-map-target="${fieldId}" aria-label="Open ${field.label.toLowerCase()} in Google Maps" title="Open in Google Maps"><i class="bi bi-map" aria-hidden="true"></i><span>Google Maps</span></button>`
        : "";
      return `<div class="search-field">
        <label for="${fieldId}">${field.label}</label>
        <div class="field-control"><i class="bi ${field.icon}" aria-hidden="true"></i><input id="${fieldId}" name="${field.name}" type="${field.type}"${field.placeholder ? ` placeholder="${field.placeholder}"` : ""}${field.min ? ` min="${field.min}"` : ""}${field.step ? ` step="${field.step}"` : ""}${field.required ? " required" : ""} aria-label="${field.label}" />${mapButton}</div>
      </div>`;
    }).join("");

    fieldsContainer.querySelectorAll('input[type="date"]').forEach(function (input) {
      input.min = localDateString(new Date());
    });
    fieldsContainer.querySelectorAll("input").forEach(function (input) {
      input.value = savedValues[tab.dataset.tab] && savedValues[tab.dataset.tab][input.name] || "";
    });
    currentTabKey = tab.dataset.tab;

    const pickupDate = fieldsContainer.querySelector('[name="pickupDate"]');
    const returnDate = fieldsContainer.querySelector('[name="returnDate"]');
    if (pickupDate && returnDate) {
      const updateReturnDateMin = function () {
        returnDate.min = pickupDate.value || localDateString(new Date());
      };
      pickupDate.addEventListener("change", updateReturnDateMin);
      updateReturnDateMin();
    }
    return service;
  }

  const activeTab = document.querySelector(".search-tab.is-active");
  if (activeTab) renderFields(activeTab);

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      tabs.forEach(function (t) {
        t.classList.remove("is-active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");
      renderFields(tab);
    });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const activeServiceTab = document.querySelector(".search-tab.is-active");
    const service = serviceFields[activeServiceTab && activeServiceTab.dataset.tab] || serviceFields.cars;
    const entries = Array.from(fieldsContainer.querySelectorAll("input"))
      .filter(function (input) { return input.value.trim(); })
      .map(function (input) {
        const label = fieldsContainer.querySelector(`label[for="${input.id}"]`);
        let value = input.value.trim();
        if (input.type === "date") {
          const parts = value.split("-");
          value = parts[2] + "/" + parts[1] + "/" + parts[0];
        }
        return (label ? label.textContent : input.name) + ": " + value;
      });
    const request = [
      "Booking Request - " + service.label,
      "Location: Goa",
      ...entries,
      "",
      "Please confirm availability and price."
    ].join("\n");
    const whatsappUrl = "https://wa.me/" + CONFIG.company.phoneRaw + "?text=" + encodeURIComponent(request);
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  });
}

function initHomeMapPicker(fieldsContainer) {
  fieldsContainer.addEventListener("click", function (event) {
    const button = event.target instanceof Element
      ? event.target.closest("[data-home-map-target]")
      : null;
    if (!button || !fieldsContainer.contains(button)) return;

    const target = document.getElementById(button.dataset.homeMapTarget);
    if (!target) return;
    const url = new URL("https://www.google.com/maps/search/");
    url.search = new URLSearchParams({
      api: "1",
      query: target.value.trim() || "Goa, India"
    });
    window.open(url.toString(), "_blank", "noopener,noreferrer");
  });
}