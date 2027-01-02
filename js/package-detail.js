/* ============================================================
   package-detail.js — renders /package/?type=<activity|water>&slug=<slug>
   inside the full site layout with a calm, scannable layout matching
   SY Tours & Travels' brand theme and restoring scroll on Back.
   ============================================================ */
(function () {
  if (document.body.dataset.page !== "package") return;

  const root = document.getElementById("packageRoot");
  const moreSection = document.getElementById("packageMoreSection");
  const moreHeading = document.getElementById("packageMoreHeading");
  const moreAllLink = document.getElementById("packageMoreAllLink");
  const moreGrid = document.getElementById("packageMoreGrid");
  const metaDescription = document.getElementById("packageMetaDescription");
  const lightbox = document.getElementById("photoLightbox");
  const lightboxImg = document.getElementById("photoLightboxImg");
  const lightboxCaption = document.getElementById("photoLightboxCaption");
  if (!root || !moreSection || !moreGrid) return;

  const params = new URLSearchParams(window.location.search);
  const rawType = (params.get("type") || "").trim().toLowerCase();
  const slug = toPackageSlug(params.get("slug") || "");
  const preferredKind = /^(water|yacht|boat|cruise|yachts|boats|cruises)$/.test(rawType)
    ? "water"
    : (/^(activity|activities)$/.test(rawType) ? "activity" : "");

  // Keep photo and back-navigation state in module scope so a silent Sheet refresh
  // never loses the selected thumbnail or breaks event listeners.
  let lightboxImages = [];
  let lightboxTitle = "";
  let activePhotoIndex = 0;
  let currentBackTarget = { href: "activities/", path: "/activities/", label: "Back to Water Activities", canHistoryBack: false };
  let lastRenderedSignature = "";
  let lastShareAnnouncement = "";
  let shareTimer = null;

  // Fallback copy used when a newly added Google Sheets row omits optional detail columns.
  function defaultPackageContent(item, isWaterTrip) {
    const title = String(item.name || "this experience");
    if (!isWaterTrip) {
      return {
        departure: item.departure || "10:00 AM",
        groupSize: item.groupSize || "Up to 10",
        aboutFallback: "Experience a thrilling Goa water-sports adventure with professional guidance and safety equipment.",
        highlights: [
          "Thrilling water-sports experience",
          "Professional instructors",
          "Safety equipment included",
          "Crystal-clear beach views",
          "Great for groups and families",
          "Quick WhatsApp confirmation"
        ],
        itinerary: [
          { title: "Arrival at Beach", text: "Arrive at the designated beach and meet your instructor for a safety briefing." },
          { title: "Gear Up & Safety Briefing", text: "Get fitted with safety equipment and receive instructions for the activity." },
          { title: "Adventure Activity", text: "Enjoy " + title + " with professional guidance." },
          { title: "Wrap Up", text: "Return equipment and refresh before finishing the experience." }
        ],
        inclusions: [
          "Listed water-sports activities",
          "Professional instructor",
          "Safety equipment",
          "Equipment rental"
        ],
        exclusions: [
          "Hotel transfers",
          "Photos & videos",
          "Personal expenses",
          "Tips"
        ]
      };
    }

    const kind = String(item.type || "").toLowerCase();
    const isCruise = kind === "cruise" || /cruise/i.test(title);
    if (isCruise) {
      return {
        departure: item.departure || "Evening departures (confirm timing)",
        groupSize: item.groupSize || "Up to 40",
        aboutFallback: "Enjoy a scenic Mandovi River cruise in Goa with sweeping views, welcoming hospitality, and organized boarding from Panjim.",
        highlights: [
          "Scenic cruising along Goa's Mandovi River",
          "Open-air upper deck & sheltered lower seating",
          "Onboard music and lively Goan atmosphere",
          "Views of Panjim promenade & coastal skyline",
          "Organized Panjim jetty boarding",
          "Quick WhatsApp ticket confirmation"
        ],
        itinerary: [
          { title: "Jetty Check-In & Boarding", text: "Report at the confirmed Panjim boarding jetty 20–30 minutes before departure." },
          { title: "Welcome Aboard & Cast Off", text: "Take your spot on the open upper deck or sheltered lounge as the boat sets sail." },
          { title: "River Cruising & Entertainment", text: "Enjoy " + title + " with music, cool sea breezes, and golden-hour or city-light views." },
          { title: "Return to Jetty", text: "Dock safely back at the Panjim jetty at the end of the cruise." }
        ],
        inclusions: [
          "Mandovi River cruise entry ticket",
          "Open upper-deck & indoor seating access",
          "Onboard music / entertainment (as scheduled)",
          "Licensed crew and safety equipment"
        ],
        exclusions: [
          "Hotel pickup and drop-off",
          "Additional food or drinks not listed in ticket tier",
          "Personal expenses"
        ]
      };
    }

    return {
      departure: item.departure || "Flexible slots (9:00 AM – 8:00 PM)",
      groupSize: item.groupSize || (kind === "yacht" ? "Up to 15" : "Up to 10"),
      aboutFallback: "Enjoy an exclusive private charter on Goan waters with a licensed captain, well-maintained vessel, and flexible timing for sightseeing or celebrations.",
      highlights: [
        "Private vessel exclusively for your group",
        "Licensed captain & experienced local crew",
        "Certified life jackets & marine safety gear",
        "Scenic views of Goa's rivers, forts & coastline",
        "Great for families, couples & group celebrations",
        "Direct WhatsApp coordination with our Goa team"
      ],
      itinerary: [
        { title: "Boarding & Welcome at Jetty", text: "Arrive at the confirmed Goa jetty 15 minutes before departure to meet our local coordinator." },
        { title: "Safety Briefing & Cast Off", text: "Complete a quick briefing with your captain before departing onto calm waters." },
        { title: "Private Cruising Experience", text: "Relax on deck and enjoy " + title + " along Goa's picturesque coastline and riverways." },
        { title: "Return to Jetty", text: "Cruise comfortably back to your starting jetty at the end of your booked slot." }
      ],
      inclusions: [
        "Exclusive vessel charter for your group",
        "Licensed captain and onboard crew",
        "Life jackets and marine safety gear",
        "Fuel for the confirmed charter route"
      ],
      exclusions: [
        "Hotel pickup and drop-off transfers",
        "Custom catering, cake, or decorations (available on request)",
        "Personal expenses and gratuities"
      ]
    };
  }

  // Send visitors back to the exact listing they came from (Home, Activities, or Yachts)
  // so scroll position and filters can be restored seamlessly via history.back().
  function getBackTarget(isWaterTrip) {
    const fallbackHref = isWaterTrip ? "yachts/" : "activities/";
    const fallbackLabel = isWaterTrip ? "Yachts & Boats" : "Water Activities";
    if (document.referrer) {
      try {
        const refUrl = new URL(document.referrer);
        if (refUrl.origin === window.location.origin) {
          const refPath = normalizePagePath(refUrl.pathname);
          if (refPath === "/activities/") {
            return { href: "activities/", path: "/activities/", label: "Back to Water Activities", canHistoryBack: true };
          }
          if (refPath === "/yachts/") {
            return { href: "yachts/", path: "/yachts/", label: "Back to Yachts & Boats", canHistoryBack: true };
          }
          if (refPath === "/") {
            return { href: "./", path: "/", label: "Back to Home", canHistoryBack: true };
          }
        }
      } catch (error) {
        // Fall through to the section default when document.referrer cannot be parsed.
      }
    }
    return {
      href: fallbackHref,
      path: "/" + fallbackHref,
      label: "Back to " + fallbackLabel,
      canHistoryBack: false
    };
  }

  function findPackage(targetSlug, kindHint, activities, waterTrips) {
    if (!targetSlug) return null;
    const order = kindHint === "water"
      ? [
          { kind: "water", list: waterTrips || [] },
          { kind: "activity", list: activities || [] }
        ]
      : [
          { kind: "activity", list: activities || [] },
          { kind: "water", list: waterTrips || [] }
        ];
    for (let i = 0; i < order.length; i += 1) {
      const group = order[i];
      const match = group.list.find(function (entry) {
        return packageSlug(entry) === targetSlug;
      });
      if (match) return { item: match, kind: group.kind, list: group.list };
    }
    return null;
  }

  function setSectionNavHighlight(kind) {
    if (!kind) return;
    document.body.dataset.navPage = kind === "water" ? "yachts" : "activities";
    markActiveNav();
  }

  function updateMainPhoto(index) {
    if (!lightboxImages.length) return;
    activePhotoIndex = (index + lightboxImages.length) % lightboxImages.length;
    const mainImg = document.getElementById("packageMainImg");
    const countLabel = document.getElementById("packagePhotoCount");
    if (mainImg) {
      mainImg.src = lightboxImages[activePhotoIndex];
      mainImg.alt = lightboxTitle + " photo " + (activePhotoIndex + 1);
    }
    if (countLabel) {
      countLabel.textContent = (activePhotoIndex + 1) + " / " + lightboxImages.length + " · View photos";
    }
    root.querySelectorAll(".package-thumb").forEach(function (thumb) {
      const isSelected = Number(thumb.dataset.thumbIndex) === activePhotoIndex;
      thumb.classList.toggle("is-active", isSelected);
      thumb.setAttribute("aria-pressed", String(isSelected));
    });
  }

  function renderMoreExperiences(currentItem, kind, list) {
    const currentSlug = packageSlug(currentItem);
    const siblings = (list || []).filter(function (entry) {
      return packageSlug(entry) !== currentSlug;
    }).slice(0, 4);

    if (!siblings.length) {
      moreSection.hidden = true;
      moreGrid.replaceChildren();
      return;
    }

    const isWaterTrip = kind === "water";
    moreHeading.textContent = isWaterTrip ? "More Yachts, Boats & Cruises" : "More Water Activities";
    moreAllLink.href = isWaterTrip ? "yachts/" : "activities/";
    moreAllLink.innerHTML = (isWaterTrip ? "View all water trips" : "View all activities") +
      ' <i class="bi bi-arrow-right" aria-hidden="true"></i>';

    moreGrid.innerHTML = siblings.map(function (entry) {
      const eyebrow = isWaterTrip
        ? (entry.type ? catalogLabel(entry.type) : "Water Trip")
        : catalogLabel(entry.category || "Water Sports");
      const meta = [entry.duration, entry.location].filter(Boolean).join(" · ") || entry.meta || "Goa";
      return `
        <a class="package-more-card" href="${esc(packageDetailUrl(entry, kind))}">
          <span class="package-more-card-image">
            <img src="${esc(entry.image)}" alt="${esc(entry.name)} in Goa" loading="lazy" decoding="async" />
          </span>
          <span class="package-more-card-body">
            <span class="package-more-card-eyebrow">${esc(eyebrow)}</span>
            <span class="package-more-card-title">${esc(entry.name)}</span>
            <span class="package-more-card-meta">${esc(meta)}</span>
            <span class="package-more-card-price">\u20B9${fmtPrice(entry.price)} <span>/ ${esc(entry.unit || "")}</span></span>
          </span>
        </a>`;
    }).join("");
    moreSection.hidden = false;
  }

  // Keep canonical URL, social previews, and structured data aligned with the active package.
  function syncPackageSeo(item, kind, title, desc, imageUrl) {
    const base = "https://www.sytoursandtravels.com";
    const isWaterTrip = kind === "water";
    const canonicalUrl = base + "/" + packageDetailUrl(item, kind);
    const fullTitle = title + " | " + CONFIG.company.name;
    let absoluteImage = base + "/assets/images/explore-goa-desktop-banner.webp";
    if (imageUrl) {
      try {
        absoluteImage = new URL(imageUrl, base + "/").href;
      } catch (error) {
        // Keep default banner if image URL is malformed.
      }
    }
    const setAttr = function (id, attr, value) {
      const el = document.getElementById(id);
      if (el) el.setAttribute(attr, value);
    };
    setAttr("packageCanonical", "href", canonicalUrl);
    setAttr("packageOgTitle", "content", fullTitle);
    setAttr("packageOgDesc", "content", desc);
    setAttr("packageOgUrl", "content", canonicalUrl);
    setAttr("packageOgImage", "content", absoluteImage);
    setAttr("packageTwTitle", "content", fullTitle);
    setAttr("packageTwDesc", "content", desc);
    setAttr("packageTwImage", "content", absoluteImage);

    let ldEl = document.getElementById("packageJsonLd");
    if (!ldEl) {
      ldEl = document.createElement("script");
      ldEl.type = "application/ld+json";
      ldEl.id = "packageJsonLd";
      document.head.appendChild(ldEl);
    }
    const sectionUrl = base + (isWaterTrip ? "/yachts/" : "/activities/");
    const sectionName = isWaterTrip ? "Yachts & Boats" : "Water Activities";
    const numericPrice = Number(item.price || 0);
    const tripSchema = {
      "@type": "TouristTrip",
      name: title,
      description: desc,
      url: canonicalUrl,
      image: absoluteImage,
      touristType: isWaterTrip ? "Cruises & Yachts" : "Adventure & Water Sports",
      provider: {
        "@type": "TravelAgency",
        "@id": base + "/#business",
        name: CONFIG.company.name,
        url: base + "/"
      }
    };
    if (numericPrice > 0) {
      tripSchema.offers = {
        "@type": "Offer",
        price: String(numericPrice),
        priceCurrency: "INR",
        availability: "https://schema.org/InStock",
        url: canonicalUrl
      };
    }
    ldEl.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        tripSchema,
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: base + "/" },
            { "@type": "ListItem", position: 2, name: sectionName, item: sectionUrl },
            { "@type": "ListItem", position: 3, name: title, item: canonicalUrl }
          ]
        }
      ]
    });
  }

  function renderPackage(item, kind, list) {
    const isWaterTrip = kind === "water";
    const title = String(item.name || "Goa Experience");
    const images = activityImages(item).slice(0, 6);
    const details = String(item.details || item.priceDetails || "").trim();
    const description = String(item.description || "").trim();
    const meta = String(item.meta || "");
    const price = fmtPrice(item.price);
    const unit = String(item.unit || "");
    const tripType = isWaterTrip ? catalogTypeLabel(item.type) : "";
    const category = isWaterTrip && item.category ? catalogLabel(item.category) : "";
    const metaParts = meta.split(" · ").map(function (part) { return part.trim(); }).filter(Boolean);
    const defaults = defaultPackageContent(item, isWaterTrip);
    const duration = item.duration || metaParts[0] || "Duration on request";
    const groupSize = item.groupSize || defaults.groupSize;
    const location = item.location || metaParts.slice(1).join(" · ") || "Goa";
    const departure = item.departure || defaults.departure;
    const highlights = Array.isArray(item.highlights) && item.highlights.length ? item.highlights : defaults.highlights;
    const itinerary = Array.isArray(item.itinerary) && item.itinerary.length ? item.itinerary : defaults.itinerary;
    const inclusions = Array.isArray(item.inclusions) && item.inclusions.length ? item.inclusions : defaults.inclusions;
    const exclusions = Array.isArray(item.exclusions) && item.exclusions.length ? item.exclusions : defaults.exclusions;
    const originalPrice = Number(item.originalPrice || 0);
    const saving = originalPrice > Number(item.price) ? originalPrice - Number(item.price) : 0;
    const savingPercent = originalPrice > Number(item.price)
      ? Math.round((1 - Number(item.price) / originalPrice) * 100)
      : 0;
    const eyebrowText = isWaterTrip
      ? [category, item.type ? catalogLabel(item.type) : ""].filter(Boolean).join(" · ") || tripType || "On the Water in Goa"
      : (item.category ? catalogLabel(item.category) : "Goa Experience");
    const badgeTag = item.badge && !/%\s*off/i.test(item.badge) ? String(item.badge).trim() : "";
    const enquiryUrl = waLink(packageEnquiryMessage(item, isWaterTrip));

    lightboxImages = images;
    lightboxTitle = title;
    if (activePhotoIndex >= images.length) activePhotoIndex = 0;
    currentBackTarget = getBackTarget(isWaterTrip);
    setSectionNavHighlight(kind);
    document.title = title + " | " + CONFIG.company.name;
    const seoDesc = description || defaults.aboutFallback;
    if (metaDescription) {
      metaDescription.content = seoDesc;
    }
    syncPackageSeo(item, kind, title, seoDesc, images[0] || item.image || "");

    root.innerHTML = `
      <div class="package-topbar">
        <div class="container package-topbar-inner">
          <a class="package-back-link" href="${esc(currentBackTarget.href)}">
            <i class="bi bi-arrow-left" aria-hidden="true"></i>
            <span>${esc(currentBackTarget.label)}</span>
          </a>
          <span class="package-share-wrap">
            <button class="package-share-btn" type="button" id="packageShareBtn" aria-label="Share ${esc(title)}">
              <i class="bi bi-share" aria-hidden="true"></i>
              <span>Share</span>
            </button>
            <span class="package-share-status" id="packageShareStatus" role="status"></span>
          </span>
        </div>
      </div>

      <div class="container package-shell">
        <section class="package-media" aria-label="Experience photos">
          <button class="package-main-photo" type="button" data-lightbox-open aria-label="Open full-size photos for ${esc(title)}">
            <img id="packageMainImg" src="${esc(images[activePhotoIndex] || item.image)}" alt="${esc(title)} photo ${activePhotoIndex + 1}" fetchpriority="high" decoding="async" />
            <span class="package-photo-count" id="packagePhotoCount">
              ${activePhotoIndex + 1} / ${images.length} · View photos
            </span>
          </button>
          ${images.length > 1 ? `
            <div class="package-thumbs" role="group" aria-label="Choose photo">
              ${images.map(function (image, index) {
                const isSelected = index === activePhotoIndex;
                return `
                  <button class="package-thumb${isSelected ? " is-active" : ""}" type="button" data-thumb-index="${index}" aria-pressed="${isSelected}" aria-label="Show photo ${index + 1}">
                    <img src="${esc(image)}" alt="" loading="lazy" decoding="async" />
                  </button>`;
              }).join("")}
            </div>` : ""}
        </section>

        <section class="package-summary">
          <div class="package-eyebrow-row">
            <span class="package-category-label">${esc(eyebrowText)}</span>
            ${badgeTag ? `<span class="package-tag-badge">${esc(badgeTag)}</span>` : ""}
          </div>
          <h1 class="package-title">${esc(title)}</h1>
          <p class="package-lead">${esc(description || defaults.aboutFallback)}</p>
          <ul class="package-facts-strip" aria-label="Quick facts">
            <li><i class="bi bi-clock" aria-hidden="true"></i><div><small>Duration</small><strong>${esc(duration)}</strong></div></li>
            <li><i class="bi bi-people" aria-hidden="true"></i><div><small>${isWaterTrip ? "Capacity" : "Group size"}</small><strong>${esc(groupSize)}</strong></div></li>
            <li><i class="bi bi-geo-alt" aria-hidden="true"></i><div><small>Location</small><strong>${esc(location)}</strong></div></li>
            <li><i class="bi bi-calendar-event" aria-hidden="true"></i><div><small>${isWaterTrip ? "Timings" : "Departure"}</small><strong>${esc(departure)}</strong></div></li>
          </ul>
        </section>

        <aside class="package-booking-col" aria-label="Price and booking">
          <div class="package-booking-card">
            <div class="package-price-head">
              <small class="package-price-intro">Starting from</small>
              <div class="package-price-row">
                <strong>\u20B9${price}</strong>
                ${originalPrice > Number(item.price) ? `<del>\u20B9${fmtPrice(originalPrice)}</del>` : ""}
              </div>
              <span class="package-price-unit">${esc(unit)}</span>
              ${savingPercent ? `<span class="package-price-save">${savingPercent}% OFF · Save ₹${fmtPrice(saving)}</span>` : ""}
            </div>
            <div class="package-book-actions">
              <a class="package-btn-wa" href="${esc(enquiryUrl)}" target="_blank" rel="noopener">
                <i class="bi bi-whatsapp" aria-hidden="true"></i> Enquire on WhatsApp
              </a>
              <a class="package-btn-call" href="tel:+${esc(CONFIG.company.phoneRaw)}">
                <i class="bi bi-telephone-fill" aria-hidden="true"></i> Call ${esc(CONFIG.company.phone)}
              </a>
              <ul class="package-trust-list">
                <li><i class="bi bi-check-circle-fill" aria-hidden="true"></i> Quick WhatsApp confirmation</li>
                <li><i class="bi bi-check-circle-fill" aria-hidden="true"></i> Transparent pricing, no hidden fees</li>
                <li><i class="bi bi-check-circle-fill" aria-hidden="true"></i> Local Goa support</li>
              </ul>
            </div>
          </div>
        </aside>

        <section class="package-details-card" aria-label="Experience details">
          <div class="package-highlights-block">
            <h2>Highlights</h2>
            <ul class="package-highlights-list">
              ${highlights.map(function (point) { return `<li>${esc(point)}</li>`; }).join("")}
            </ul>
          </div>

          <div class="package-accordion">
            <details class="package-accordion-item" open>
              <summary><i class="bi bi-chevron-right package-accordion-chevron" aria-hidden="true"></i><span>What's Included &amp; Not Included</span></summary>
              <div class="package-accordion-body package-inc-grid">
                <div>
                  <h3>Included</h3>
                  <ul class="package-list package-list--in">${inclusions.map(function (entry) { return `<li>${esc(entry)}</li>`; }).join("")}</ul>
                </div>
                <div>
                  <h3>Not Included</h3>
                  <ul class="package-list package-list--out">${exclusions.map(function (entry) { return `<li>${esc(entry)}</li>`; }).join("")}</ul>
                </div>
              </div>
            </details>

            <details class="package-accordion-item">
              <summary><i class="bi bi-chevron-right package-accordion-chevron" aria-hidden="true"></i><span>${isWaterTrip ? "Boarding &amp; Sailing Flow" : "Itinerary &amp; How It Works"}</span></summary>
              <div class="package-accordion-body">
                <ol class="package-itinerary-list">
                  ${itinerary.map(function (step, index) {
                    return `<li><b>${index + 1}</b><div><h3>${esc(step.title)}</h3><p>${esc(step.text)}</p></div></li>`;
                  }).join("")}
                </ol>
              </div>
            </details>

            ${details ? `
              <details class="package-accordion-item">
                <summary><i class="bi bi-chevron-right package-accordion-chevron" aria-hidden="true"></i><span>Important Information</span></summary>
                <div class="package-accordion-body">
                  <p class="package-note-text">${esc(details)}</p>
                </div>
              </details>` : ""}
          </div>
        </section>
      </div>`;

    renderMoreExperiences(item, kind, list);
  }

  function renderNotFound(kindHint) {
    setSectionNavHighlight(kindHint);
    document.title = "Experience Not Found | " + CONFIG.company.name;
    moreSection.hidden = true;
    moreGrid.replaceChildren();
    root.innerHTML = `
      <div class="container package-not-found-wrap">
        <div class="package-not-found">
          <i class="bi bi-compass" aria-hidden="true"></i>
          <h1>Experience not found</h1>
          <p>This package link may be outdated or removed. Explore our latest water activities, yachts, boats, and cruises below.</p>
          <div class="package-not-found-actions">
            <a class="package-not-found-btn package-not-found-btn--primary" href="activities/">
              <i class="bi bi-water" aria-hidden="true"></i> Browse Water Activities
            </a>
            <a class="package-not-found-btn package-not-found-btn--secondary" href="yachts/">
              <i class="bi bi-life-preserver" aria-hidden="true"></i> Browse Yachts &amp; Boats
            </a>
          </div>
        </div>
      </div>`;
  }

  function legacyCopy(text) {
    const previousFocus = document.activeElement;
    const field = Object.assign(document.createElement("textarea"), { value: text });
    field.setAttribute("readonly", "");
    field.style.cssText = "position:fixed;inset-block-start:0;opacity:0";
    document.body.append(field);
    field.select();
    try {
      return document.execCommand("copy");
    } finally {
      field.remove();
      if (previousFocus && typeof previousFocus.focus === "function") {
        previousFocus.focus({ preventScroll: true });
      }
    }
  }

  function reportShareStatus(button, statusEl, ok) {
    if (!button || !statusEl) return;
    window.clearTimeout(shareTimer);
    button.removeAttribute("data-copied");
    button.removeAttribute("data-failed");
    let message = ok ? "Link copied" : "Copy failed";
    // Append a no-break space when repeating the same status so VoiceOver announces it again.
    if (message === lastShareAnnouncement) message += "\u00A0";
    lastShareAnnouncement = message;
    statusEl.textContent = "";
    button.setAttribute(ok ? "data-copied" : "data-failed", "");
    window.requestAnimationFrame(function () {
      statusEl.textContent = message;
    });
    shareTimer = window.setTimeout(function () {
      button.removeAttribute("data-copied");
      button.removeAttribute("data-failed");
      statusEl.textContent = "";
    }, 2200);
  }

  async function handleShareClick(button) {
    const statusEl = document.getElementById("packageShareStatus");
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: document.title,
          text: "Check out this Goa experience from " + CONFIG.company.name + ":",
          url: shareUrl
        });
        return;
      } catch (error) {
        if (error && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      reportShareStatus(button, statusEl, true);
    } catch (error) {
      reportShareStatus(button, statusEl, legacyCopy(shareUrl));
    }
  }

  function showLightboxPhoto(index) {
    if (!lightbox || !lightboxImg || !lightboxCaption || !lightboxImages.length) return;
    activePhotoIndex = (index + lightboxImages.length) % lightboxImages.length;
    lightboxImg.src = lightboxImages[activePhotoIndex];
    lightboxImg.alt = lightboxTitle + " photo " + (activePhotoIndex + 1);
    lightboxCaption.textContent = (activePhotoIndex + 1) + " / " + lightboxImages.length + " — " + lightboxTitle;
    const singlePhoto = lightboxImages.length < 2;
    lightbox.querySelectorAll(".photo-lightbox-nav").forEach(function (button) {
      button.hidden = singlePhoto;
    });
    updateMainPhoto(activePhotoIndex);
  }

  function bindEvents() {
    root.addEventListener("click", function (event) {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;

      const backLink = target.closest(".package-back-link");
      if (backLink) {
        markPendingReturn(currentBackTarget.path);
        if (currentBackTarget.canHistoryBack && window.history.length > 1) {
          event.preventDefault();
          window.history.back();
        }
        return;
      }

      const thumb = target.closest("[data-thumb-index]");
      if (thumb) {
        updateMainPhoto(Number(thumb.dataset.thumbIndex));
        return;
      }

      const shareBtn = target.closest("#packageShareBtn");
      if (shareBtn) {
        handleShareClick(shareBtn);
        return;
      }

      if (target.closest("[data-lightbox-open]") && lightbox && lightboxImages.length) {
        showLightboxPhoto(activePhotoIndex);
        lightbox.showModal();
      }
    });

    if (!lightbox) return;

    lightbox.addEventListener("click", function (event) {
      const target = event.target instanceof Element ? event.target : null;
      const actionBtn = target && target.closest("[data-lightbox-action]");
      if (actionBtn) {
        const action = actionBtn.dataset.lightboxAction;
        if (action === "close") lightbox.close();
        if (action === "prev") showLightboxPhoto(activePhotoIndex - 1);
        if (action === "next") showLightboxPhoto(activePhotoIndex + 1);
      }
    });

    lightbox.addEventListener("keydown", function (event) {
      if (lightboxImages.length < 2) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        showLightboxPhoto(activePhotoIndex - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        showLightboxPhoto(activePhotoIndex + 1);
      }
    });

    // Fallback light-dismiss for browsers (such as Safari) without <dialog closedby="any">.
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      lightbox.addEventListener("click", function (event) {
        if (event.target !== lightbox) return;
        const rect = lightbox.getBoundingClientRect();
        const clickedInside =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (!clickedInside) lightbox.close();
      });
    }
  }

  function renderFromCatalogs(activities, waterTrips, allowNotFound) {
    const matched = findPackage(slug, preferredKind, activities, waterTrips);
    if (!matched) {
      if (allowNotFound) renderNotFound(preferredKind);
      return;
    }
    const siblingSlugs = matched.list.map(packageSlug);
    const signature = JSON.stringify({ kind: matched.kind, item: matched.item, siblings: siblingSlugs });
    // Skip re-rendering identical data so a live Sheet poll never collapses open accordions or lightbox focus.
    if (signature === lastRenderedSignature || (lightbox && lightbox.open)) return;
    lastRenderedSignature = signature;
    renderPackage(matched.item, matched.kind, matched.list);
  }

  bindEvents();

  if (!slug) {
    renderNotFound(preferredKind);
    return;
  }

  const cachedActivities = mergeActivityCatalog(
    getCachedCatalog(CONFIG.activitiesCsvUrl, parseActivitiesCsv, LOCAL_DATA.activities, "activities"),
    LOCAL_DATA.activities
  );
  const cachedWaterTrips = getCachedCatalog(
    CONFIG.waterTripsCsvUrl,
    parseWaterTripsCsv,
    getLocalWaterTrips(),
    "water trips"
  );
  // Paint immediately from cached/local data; keep loading copy only if a brand-new Sheet row isn't cached yet.
  renderFromCatalogs(cachedActivities, cachedWaterTrips, false);

  Promise.all([loadActivities(), loadWaterTrips()]).then(function (results) {
    renderFromCatalogs(results[0], results[1], true);
  });
})();
