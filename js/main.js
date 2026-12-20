/* ============================================================
   main.js — shared page setup and homepage orchestration.
   ============================================================ */

const activityCatalogFilters = { type: "all", category: "all" };
const waterTripCatalogFilters = { type: "all", category: "all" };
let activityItemsForGallery = [];
let waterTripItemsForGallery = [];
const activityCatalogState = { sort: "featured" };
let renderedActivityItems = [];

document.addEventListener("DOMContentLoaded", async function () {
  initActivityGallery();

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
    loadComponent("site-header", "components/header.html"),
    loadComponent("site-footer", "components/footer.html")
  ]);

  const page = document.body.dataset.page;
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
    renderExperiences(getCachedCatalog(
      CONFIG.activitiesCsvUrl,
      parseActivitiesCsv,
      LOCAL_DATA.activities,
      "activities"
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
    renderExperiences(getCachedCatalog(
      CONFIG.activitiesCsvUrl,
      parseActivitiesCsv,
      LOCAL_DATA.activities,
      "activities"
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
  document.title = titles[page] || C.name;
}

/* ---------- Homepage card rendering ---------- */
function renderExperiences(activities) {
  const el = document.getElementById("experiencesGrid");
  const items = activities || [];
  renderedActivityItems = items;
  const scrollY = window.scrollY;
  renderSheetCatalogFilters("activityCatalogFilters", items, activityCatalogFilters, function () {
    renderExperiences(items);
  });
  if (el) {
    const sortSelect = document.getElementById("activityCatalogSort");
    if (sortSelect && sortSelect.dataset.bound !== "true") {
      sortSelect.dataset.bound = "true";
      sortSelect.addEventListener("change", function () {
        activityCatalogState.sort = sortSelect.value;
        renderExperiences(items);
      });
    }
    if (sortSelect) sortSelect.value = activityCatalogState.sort;

    const catalogueFiltersForButtons = {
      type: activityCatalogFilters.type,
      category: "all"
    };
    activityItemsForGallery = filterSheetCatalog(items, catalogueFiltersForButtons);
    if (activityCatalogFilters.category !== "all") {
      const categoryFilter = activityCatalogFilters.category;
      activityItemsForGallery = activityItemsForGallery.filter(function (item) {
        if (categoryFilter === "Combo") {
          return /combo/i.test(item.category || "");
        }
        return (item.category || "").toLowerCase() === categoryFilter.toLowerCase();
      });
    }
    if (activityCatalogState.sort === "price-asc") {
      activityItemsForGallery.sort(function (a, b) { return Number(a.price) - Number(b.price); });
    } else if (activityCatalogState.sort === "price-desc") {
      activityItemsForGallery.sort(function (a, b) { return Number(b.price) - Number(a.price); });
    }
    const count = document.getElementById("activityCatalogCount");
    if (count) {
      count.textContent = activityItemsForGallery.length + " " +
        (activityItemsForGallery.length === 1 ? "experience" : "experiences");
    }
    el.innerHTML = activityItemsForGallery.map(activityCard).join("");
    document.body.classList.add("catalog-ready");
    document.body.setAttribute("aria-busy", "false");
    window.requestAnimationFrame(function () {
      window.scrollTo({ top: scrollY, left: window.scrollX, behavior: "auto" });
    });
  }
}

function initActivityGallery() {
  const dialog = document.createElement("dialog");
  dialog.className = "activity-gallery-dialog";
  dialog.setAttribute("aria-label", "Activity details");
  document.body.appendChild(dialog);

  document.addEventListener("click", function (event) {
    const directEnquiry = event.target instanceof Element
      ? event.target.closest(".card-enquire")
      : null;
    if (directEnquiry) {
      const card = directEnquiry.closest(".activity-card");
      if (card) {
        const index = Number(card.dataset.activityIndex);
        const item = activityItemsForGallery[index];
        if (item) {
          event.preventDefault();
          const message = "Hi " + CONFIG.company.name + ", I'm interested in the " + item.name +
            " experience (" + String(item.meta || "") + ") at ₹" + fmtPrice(item.price) +
            " " + String(item.unit || "") + ". Kindly share availability. Thank you.";
          window.open(waLink(message), "_blank", "noopener,noreferrer");
          return;
        }
      }
    }
    const card = event.target instanceof Element
      ? event.target.closest(".activity-card, .water-trip-card, .home-water-trip-card")
      : null;
    if (!card) return;
    const isWaterTrip = card.classList.contains("water-trip-card") ||
      card.classList.contains("home-water-trip-card");
    const index = Number(isWaterTrip ? card.dataset.waterTripIndex : card.dataset.activityIndex);
    const item = (isWaterTrip ? waterTripItemsForGallery : activityItemsForGallery)[index];
    if (!item) return;
    openCatalogGallery(dialog, item, isWaterTrip);
  });

  dialog.addEventListener("click", function (event) {
    const detailTab = event.target instanceof Element
      ? event.target.closest("[data-detail-section]")
      : null;
    if (detailTab) {
      event.preventDefault();
      const section = dialog.querySelector("#" + detailTab.dataset.detailSection);
      if (section) section.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const button = event.target instanceof Element ? event.target.closest("[data-gallery-action]") : null;
    if (button) {
      const action = button.dataset.galleryAction;
      if (action === "close") {
        dialog.close();
      } else if (action === "move") {
        const track = dialog.querySelector(".activity-gallery-track");
        const direction = Number(button.dataset.galleryMove);
        if (track) track.scrollBy({ left: track.clientWidth * direction, behavior: "smooth" });
      } else if (action === "select") {
        const track = dialog.querySelector(".activity-gallery-track");
        const index = Number(button.dataset.galleryIndex);
        if (track) track.scrollTo({ left: track.clientWidth * index, behavior: "smooth" });
      }
    } else if (event.target === dialog) {
      dialog.close();
    }
  });
}

function openCatalogGallery(dialog, item, isWaterTrip) {
  const images = activityImages(item);
  const details = String(item.details || item.priceDetails || "").trim();
  const description = String(item.description || "").trim();
  const title = String(item.name || "");
  const meta = String(item.meta || "");
  const price = fmtPrice(item.price);
  const unit = String(item.unit || "");
  const tripType = isWaterTrip ? catalogTypeLabel(item.type) : "";
  const category = isWaterTrip && item.category ? catalogLabel(item.category) : "";
  const metaParts = meta.split(" · ");
  const duration = metaParts[0] || "Duration on request";
  const location = metaParts.slice(1).join(" · ") || "Goa";
  const originalPrice = Number(item.originalPrice || 0);
  const saving = originalPrice > Number(item.price) ? originalPrice - Number(item.price) : 0;
  const savingPercent = originalPrice > Number(item.price)
    ? Math.round((1 - Number(item.price) / originalPrice) * 100)
    : 0;
  const message =
    "Hi " + CONFIG.company.name + ", I'm interested in the " + title +
    (isWaterTrip ? " (" + tripType + (category ? ", " + category : "") + ", " + meta + ")" : " experience (" + meta + ")") +
    " at \u20B9" + price + " " + unit +
    ". Kindly share availability. Thank you.";

  dialog.innerHTML = `
    <div class="package-detail">
      <button class="package-detail-close" type="button" data-gallery-action="close" aria-label="Close activity details">
        <i class="bi bi-x-lg" aria-hidden="true"></i>
      </button>
      <div class="package-detail-hero">
        <img src="${esc(images[0] || item.image)}" alt="${esc(title)}" fetchpriority="high">
        <div class="package-detail-hero-copy">
          <span>${esc(tripType || category || "Goa Experience")}</span>
          <h1>${esc(title)}</h1>
        </div>
      </div>
      <div class="package-detail-facts">
        <div><small>Duration</small><strong>${esc(duration)}</strong></div>
        <div><small>Group size</small><strong>Up to 10</strong></div>
        <div><small>Location</small><strong>${esc(location)}</strong></div>
        <div><small>Departure</small><strong>10:00 AM</strong></div>
      </div>
      <div class="package-detail-layout">
        <div class="package-detail-main">
          <nav class="package-detail-tabs" aria-label="Package sections">
            <button type="button" data-detail-section="packageOverview">Overview</button>
            <button type="button" data-detail-section="packageItinerary">Itinerary</button>
            <button type="button" data-detail-section="packagePhotos">Photos</button>
            <button type="button" data-detail-section="packageInformation">Important Information</button>
          </nav>
          <section id="packageOverview" class="package-detail-section">
            <h2>About This Experience</h2>
            <p>${esc(description || "Experience a thrilling Goa water-sports adventure with professional guidance and safety equipment.")}</p>
          </section>
          <section class="package-detail-section">
            <h2>Highlights</h2>
            <ul class="package-detail-highlights">
              <li>Thrilling water-sports experience</li>
              <li>Professional instructors</li>
              <li>Safety equipment</li>
              <li>Crystal-clear beach views</li>
              <li>Flexible groups and families</li>
              <li>Easy WhatsApp confirmation</li>
            </ul>
          </section>
          <section id="packageItinerary" class="package-detail-section">
            <h2>Itinerary</h2>
            <ol class="package-detail-itinerary">
              <li><b>1</b><div><h3>Arrival at Beach</h3><p>Arrive at the designated beach and meet your instructor for a safety briefing.</p></div></li>
              <li><b>2</b><div><h3>Gear Up &amp; Safety Briefing</h3><p>Get fitted with safety equipment and receive instructions for the activity.</p></div></li>
              <li><b>3</b><div><h3>Adventure Activity</h3><p>Enjoy ${esc(title)} with professional guidance.</p></div></li>
              <li><b>4</b><div><h3>Wrap Up</h3><p>Return equipment and refresh before finishing the experience.</p></div></li>
            </ol>
          </section>
          <section id="packageInformation" class="package-detail-section package-detail-columns">
            <div><h2>Inclusions</h2><ul><li>Multiple water-sports activities</li><li>Professional instructor</li><li>Safety equipment</li><li>Equipment rental</li></ul></div>
            <div><h2>Exclusions</h2><ul><li>Hotel transfers</li><li>Photos &amp; videos</li><li>Personal expenses</li><li>Tips</li></ul></div>
          </section>
          ${details ? `<section class="package-detail-section"><h2>Important Information</h2><p>${esc(details)}</p></section>` : ""}
          <section id="packagePhotos" class="package-detail-section">
            <h2>Photo Gallery</h2>
            <div class="package-detail-gallery">
              ${images.slice(0, 6).map(function (image, index) {
                return `<figure><img src="${esc(image)}" alt="${esc(title)} photo ${index + 1}" loading="lazy"></figure>`;
              }).join("")}
            </div>
          </section>
        </div>
        <aside class="package-detail-sidebar">
          <div class="package-detail-price">
            <strong>\u20B9${price}</strong>
            ${originalPrice > Number(item.price) ? `<del>\u20B9${fmtPrice(originalPrice)}</del>` : ""}
            <small>${esc(unit)}</small>
            ${savingPercent ? `<span>${savingPercent}% OFF · Save ₹${fmtPrice(saving)}</span>` : ""}
          </div>
          <div class="package-detail-book">
            <a class="package-detail-wa" href="${waLink(message)}" target="_blank" rel="noopener">Enquire on WhatsApp <i class="bi bi-arrow-right" aria-hidden="true"></i></a>
            <a class="package-detail-call" href="tel:+919021954978">Call +91 90219 54978</a>
            <h3>Plan your experience</h3>
            <p>Share your preferred date and group size with our team. We will confirm availability, final price and booking details.</p>
          </div>
        </aside>
      </div>
    </div>`;

  dialog.setAttribute("aria-label", title);
  dialog.showModal();
}
function renderYachtsBoatsCruises(DATA) {
  renderHomepagePopularWaterTrips(DATA.waterTrips || []);
  const el = document.getElementById("yachtsGrid");
  if (!el) return;
  const trips = DATA.waterTrips || [];
  renderSheetCatalogFilters("waterTripCatalogFilters", trips, waterTripCatalogFilters, function () {
    renderYachtsBoatsCruises(DATA);
  });
  waterTripItemsForGallery = filterSheetCatalog(trips, waterTripCatalogFilters);
  el.innerHTML = waterTripItemsForGallery.map(waterCard).join("");
}

function renderHomepagePopularWaterTrips(trips) {
  const grid = document.getElementById("homeWaterTripsGrid");
  const emptyState = document.getElementById("homeWaterTripsEmpty");
  if (!grid || !emptyState) return;

  waterTripItemsForGallery = trips;
  const popularTrips = trips
    .map(function (trip, index) { return { trip: trip, index: index }; })
    .filter(function (entry) {
      return /cruise|yacht/i.test((entry.trip.type || "") + " " + entry.trip.name);
    })
    .slice(0, 4);

  grid.innerHTML = popularTrips.map(function (entry) {
    // Keep original catalog indices so the shared gallery opens the matching trip.
    return homeWaterTripCard(entry.trip, entry.index);
  }).join("");
  emptyState.hidden = popularTrips.length > 0;
  grid.hidden = popularTrips.length === 0;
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
  if (filters.type !== "all" && !types.some(function (option) { return option.value === filters.type; })) {
    filters.type = "all";
  }
  const visibleItems = filters.type === "all" ? items : items.filter(function (item) {
    return item.type === filters.type;
  });
  const categories = sheetCatalogOptions(visibleItems, "category");

  if (filters.category !== "all" && !categories.some(function (option) { return option.value === filters.category; })) {
    filters.category = "all";
  }

  container.innerHTML = [
    renderSheetFilterGroup("type", types, filters.type, formatText("All types")),
    renderSheetFilterGroup("category", categories, filters.category, formatText("All categories"))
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