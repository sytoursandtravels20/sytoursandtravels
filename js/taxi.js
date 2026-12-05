// Suggest Goa locations, validate trip details, and send selected taxis to WhatsApp.
document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("taxiForm");
  if (!form) return;

  const from = document.getElementById("taxiFrom");
  const to = document.getElementById("taxiTo");
  const date = document.getElementById("taxiDate");
  const time = document.getElementById("taxiTime");
  const passengers = document.getElementById("taxiPassengers");
  const customPassengers = document.getElementById("taxiPassengersCustom");
  const taxiVehicle = document.getElementById("taxiVehicle");
  const message = document.getElementById("taxiMessage");
  const selectionStatus = document.getElementById("taxiSelectionStatus");
  const fleetSection = document.getElementById("taxiFleet");
  const currentLocationButton = document.getElementById("useCurrentLocation");
  const currentLocationStatus = document.getElementById("currentLocationStatus");
  const mapDialog = document.getElementById("taxiMapDialog");
  const locateMapButton = document.getElementById("locateTaxiMap");
  const mapStatus = document.getElementById("taxiMapStatus");
  let map;
  let mapMarker;
  let liveLocationMarker;
  let liveLocationAccuracy;
  let liveLocationWatchId = null;
  let centerOnLiveLocation = true;
  let mapTarget;
  let lookupController;

  date.min = localDateString(new Date());
  passengers.addEventListener("change", function () {
    const needsCustomCount = passengers.value === "custom";
    customPassengers.hidden = !needsCustomCount;
    customPassengers.required = needsCustomCount;
    if (needsCustomCount) customPassengers.focus();
    else customPassengers.value = "";
  });
  const closePickupSuggestions = addLocationSearch(from, document.getElementById("pickupSuggestions"));
  const closeDestinationSuggestions = addLocationSearch(to, document.getElementById("destinationSuggestions"));

  document.querySelectorAll("[data-select-taxi]").forEach(function (button) {
    button.addEventListener("click", function () {
      if (button.classList.contains("taxi-pricing-enquire")) {
        sendWhatsAppPricingEnquiry(button);
        return;
      }
      if (!validateBooking()) {
        form.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      taxiVehicle.value = button.dataset.selectTaxi;
      selectionStatus.textContent = formatText("Opening WhatsApp with your trip details…");
      sendWhatsAppBooking();
    });
  });

  currentLocationButton.addEventListener("click", function () {
    currentLocationStatus.textContent = "";
    if (!navigator.geolocation) {
      currentLocationStatus.textContent = formatText("Your browser does not support location access.");
      return;
    }

    currentLocationButton.disabled = true;
    currentLocationStatus.textContent = formatText("Finding your current location…");
    navigator.geolocation.getCurrentPosition(async function (position) {
      try {
        const place = await reverseGeocode(
          position.coords.latitude,
          position.coords.longitude
        );
        from.value = place;
        closePickupSuggestions();
        currentLocationStatus.textContent = formatText("Pickup set to your current location.");
      } catch (error) {
        console.warn("[SY] Could not identify the current location.", error);
        currentLocationStatus.textContent =
          formatText("Could not identify your location. Choose on map or enter your pickup manually.");
      } finally {
        currentLocationButton.disabled = false;
      }
    }, function (error) {
      const errorMessages = {
        1: "Location permission was denied. Allow access or enter your pickup manually.",
        2: "Your location is unavailable right now. Choose on map or enter your pickup manually.",
        3: "Location request timed out. Please try again or enter your pickup manually."
      };
      currentLocationStatus.textContent = formatText(errorMessages[error.code] ||
        "Could not get your location. Choose on map or enter your pickup manually.");
      currentLocationButton.disabled = false;
    }, {
      enableHighAccuracy: false,
      timeout: 5000,
      maximumAge: 60000
    });
  });

  document.querySelectorAll("[data-map-target]").forEach(function (button) {
    button.addEventListener("click", function () {
      mapTarget = document.getElementById(button.dataset.mapTarget);
      if (!mapTarget) return;
      closePickupSuggestions();
      closeDestinationSuggestions();
      document.getElementById("taxiMapTitle").textContent =
        formatText(mapTarget === from ? "Choose pickup location" : "Choose destination");
      mapStatus.textContent = "";
      mapDialog.showModal();

      if (!window.L) {
        mapStatus.textContent = formatText("The map could not load. You can still enter the location above.");
        return;
      }
      if (!map) {
        map = window.L.map("taxiMap").setView([15.49, 73.83], 11);
        window.L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", {
          attribution: "Sources: Esri, HERE, Garmin, USGS, Intermap, INCREMENT P, NRCan, Esri Japan, METI, Esri China (Hong Kong), Esri Korea, Esri (Thailand), NGCC, &copy; OpenStreetMap contributors, and the GIS User Community",
          maxZoom: 19
        }).addTo(map);
        map.on("click", selectMapLocation);
      }
      requestAnimationFrame(function () { map.invalidateSize(); });
    });
  });

  locateMapButton.addEventListener("click", function () {
    if (!navigator.geolocation) {
      mapStatus.textContent = formatText("Your browser does not support location access.");
      return;
    }

    if (liveLocationWatchId !== null) {
      navigator.geolocation.clearWatch(liveLocationWatchId);
    }
    centerOnLiveLocation = true;
    locateMapButton.disabled = true;
    mapStatus.textContent = formatText("Finding your live location…");
    liveLocationWatchId = navigator.geolocation.watchPosition(updateLiveLocation, function (error) {
      if (!mapDialog.open) return;
      const errorMessages = {
        1: "Location permission was denied. Allow access or choose a point on the map.",
        2: "Your location is unavailable right now. Try again or choose a point on the map.",
        3: "Location request timed out. Please try again."
      };
      mapStatus.textContent = formatText(errorMessages[error.code] ||
        "Could not get your location. Choose a point on the map.");
      locateMapButton.disabled = false;
      if (error.code === 1) {
        navigator.geolocation.clearWatch(liveLocationWatchId);
        liveLocationWatchId = null;
      }
    }, {
      enableHighAccuracy: false,
      timeout: 5000,
      maximumAge: 60000
    });
  });

  document.getElementById("closeTaxiMap").addEventListener("click", function () {
    mapDialog.close();
  });
  mapDialog.addEventListener("close", function () {
    if (liveLocationWatchId !== null) {
      navigator.geolocation.clearWatch(liveLocationWatchId);
      liveLocationWatchId = null;
    }
    locateMapButton.disabled = false;
    if (lookupController) lookupController.abort();
  });

  document.getElementById("swapRoute").addEventListener("click", function () {
    const location = from.value;
    from.value = to.value;
    to.value = location;
    closePickupSuggestions();
    closeDestinationSuggestions();
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!validateBooking()) return;

    selectionStatus.textContent = formatText("Choose a taxi below to continue your booking on WhatsApp.");
    fleetSection.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  function validateBooking() {
    message.textContent = "";

    if (!from.value.trim() || !to.value.trim() || !passengers.value) {
      message.textContent = formatText("Please enter both locations and complete all trip details.");
      return false;
    }
    if (!date.value) {
      message.textContent = formatText("Please choose a travel date.");
      date.focus();
      return false;
    }
    if (date.value < localDateString(new Date()) || !date.validity.valid) {
      message.textContent = formatText("Please choose today or a future travel date.");
      date.focus();
      return false;
    }
    if (!time.value || !time.validity.valid) {
      message.textContent = formatText("Please choose a valid pickup time.");
      time.focus();
      return false;
    }

    const passengerCount = passengers.value === "custom"
      ? Number(customPassengers.value)
      : Number(passengers.value);
    if (!Number.isInteger(passengerCount) || passengerCount < 1 ||
        (passengers.value === "custom" && passengerCount < 11)) {
      message.textContent = formatText("Please check the passenger count.");
      if (passengers.value === "custom") customPassengers.focus();
      return false;
    }

    return true;
  }

  function sendWhatsAppBooking() {
    const passengerCount = passengers.value === "custom"
      ? Number(customPassengers.value)
      : Number(passengers.value);
    const request = [
      formatText("Taxi Booking Request"),
      formatText("Trip type") + ": " + formatText("One Way"),
      formatText("From") + ": " + from.value.trim(),
      formatText("To") + ": " + to.value.trim(),
      formatText("Date") + ": " + formatTravelDate(date.value),
      formatText("Pickup time") + ": " + formatPickupTime(time.value),
      formatText("Passengers") + ": " + passengerCount,
      formatText("Taxi category") + ": " + taxiVehicle.value
    ];
    window.open("https://wa.me/" + CONFIG.company.phoneRaw + "?text=" + encodeURIComponent(request.join("\n")), "_blank", "noopener");
  }

  function sendWhatsAppPricingEnquiry(button) {
    const card = button.closest(".taxi-pricing-card");
    const packageLabels = card && Array.from(card.querySelectorAll(".taxi-rate-package-head span"));
    const packageValues = card && Array.from(card.querySelectorAll(".taxi-rate-package-values strong"));
    const nightCharges = card && Array.from(card.querySelectorAll(".taxi-rate-night > div span"));
    if (!card || !button.dataset.selectTaxi || packageLabels.length !== 3 ||
        packageValues.length !== 3 || nightCharges.length !== 2 ||
        !nightCharges.every(function (charge) { return charge.querySelector("strong"); })) {
      console.error("[SY] Could not load the selected taxi's pricing details.");
      message.textContent = formatText("Could not load this taxi's pricing details. Please try again.");
      return;
    }

    const request = [
      formatText("Taxi Enquiry"),
      formatText("Selected taxi") + ": " + button.dataset.selectTaxi,
      formatText("Package") + ": " + packageLabels[0].textContent.replace(/\s+/g, " ").trim(),
      formatText("Package price") + ": " + packageValues[0].textContent.trim(),
      packageLabels[1].textContent.replace(/\s+/g, " ").trim() + ": " + packageValues[1].textContent.trim(),
      packageLabels[2].textContent.replace(/\s+/g, " ").trim() + ": " + packageValues[2].textContent.trim()
    ];
    nightCharges.forEach(function (charge) {
      const amount = charge.querySelector("strong");
      const label = charge.textContent.replace(amount.textContent, "").trim();
      request.push(formatText("Driver night charge") + " (" + label + "): " + amount.textContent.trim());
    });

    window.open("https://wa.me/" + CONFIG.company.phoneRaw + "?text=" + encodeURIComponent(request.join("\n")), "_blank", "noopener");
  }

  async function selectMapLocation(event) {
    if (!mapTarget) return;
    if (lookupController) lookupController.abort();
    lookupController = new AbortController();
    const { lat, lng } = event.latlng;
    if (mapMarker) mapMarker.setLatLng(event.latlng);
    else mapMarker = window.L.marker(event.latlng).addTo(map);
    mapStatus.textContent = formatText("Finding this place…");

    try {
      const place = await reverseGeocode(lat, lng, lookupController.signal);
      mapTarget.value = place;
      mapDialog.close();
      mapTarget.focus();
    } catch (error) {
      if (error.name !== "AbortError") {
        console.warn("[SY] Could not identify the selected map location.", error);
        mapStatus.textContent = formatText("Could not identify that place. Try tapping nearby or enter it above.");
      }
    }
  }

  function updateLiveLocation(position) {
    if (!mapDialog.open) return;
    const latlng = window.L.latLng(position.coords.latitude, position.coords.longitude);
    if (liveLocationMarker) {
      liveLocationMarker.setLatLng(latlng);
    } else {
      liveLocationMarker = window.L.circleMarker(latlng, {
        radius: 8,
        color: "#fff",
        weight: 3,
        fillColor: "#1687e8",
        fillOpacity: 1,
        bubblingMouseEvents: false
      }).addTo(map).bindTooltip(formatText("Your live location"));
    }

    if (liveLocationAccuracy) {
      liveLocationAccuracy.setLatLng(latlng).setRadius(position.coords.accuracy);
    } else {
      liveLocationAccuracy = window.L.circle(latlng, {
        radius: position.coords.accuracy,
        color: "#1687e8",
        weight: 1,
        fillColor: "#1687e8",
        fillOpacity: 0.12,
        bubblingMouseEvents: false
      }).addTo(map);
    }

    if (centerOnLiveLocation) {
      map.setView(latlng, 16);
      centerOnLiveLocation = false;
    }
    locateMapButton.disabled = false;
    mapStatus.textContent = formatText("Your live location is shown on the map. Tap the map to select a place.");
  }

  async function reverseGeocode(lat, lng, signal) {
    const url = new URL("https://photon.komoot.io/reverse");
    url.search = new URLSearchParams({ lat: String(lat), lon: String(lng) });
    const response = await fetch(url, { signal: signal });
    if (!response.ok) throw new Error("HTTP " + response.status);
    const result = await response.json();
    const feature = result.features && result.features[0];
    const place = feature && formatPlace(feature.properties);
    if (!place) throw new Error("No place name was found for the selected point.");
    return place;
  }

});

// Show nearby place suggestions; visitors can still type any address manually.
function addLocationSearch(input, suggestions) {
  let timer;
  let controller;
  input.setAttribute("aria-expanded", "false");

  input.addEventListener("input", function () {
    clearTimeout(timer);
    if (controller) controller.abort();
    suggestions.replaceChildren();
    suggestions.hidden = true;
    input.setAttribute("aria-expanded", "false");

    const query = input.value.trim();
    if (query.length < 3) return;

    timer = setTimeout(async function () {
      controller = new AbortController();
      const url = new URL("https://photon.komoot.io/api/");
      url.search = new URLSearchParams({ q: query, lat: "15.49", lon: "73.83", limit: "5" });

      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) throw new Error("HTTP " + response.status);
        const result = await response.json();
        const places = (result.features || []).map(function (feature) {
          return formatPlace(feature.properties);
        }).filter(Boolean);

        suggestions.replaceChildren();
        places.forEach(function (place) {
          const option = document.createElement("button");
          option.type = "button";
          option.className = "location-suggestion";
          option.setAttribute("role", "option");
          option.textContent = place;
          option.addEventListener("mousedown", function (event) {
            event.preventDefault();
          });
          option.addEventListener("click", function () {
            input.value = place;
            suggestions.hidden = true;
            input.setAttribute("aria-expanded", "false");
            input.focus();
          });
          suggestions.appendChild(option);
        });
        if (!places.length) {
          const empty = document.createElement("p");
          empty.className = "location-suggestion-empty";
          empty.textContent = formatText("No places found. You can keep your address as typed.");
          suggestions.appendChild(empty);
        }
        suggestions.hidden = false;
        input.setAttribute("aria-expanded", "true");
      } catch (error) {
        if (error.name !== "AbortError") {
          console.warn("[SY] Could not load location suggestions.", error);
        }
      }
    }, 300);
  });

  input.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      suggestions.hidden = true;
      input.setAttribute("aria-expanded", "false");
    }
  });
  document.addEventListener("click", function (event) {
    if (!suggestions.contains(event.target) && event.target !== input) {
      suggestions.hidden = true;
      input.setAttribute("aria-expanded", "false");
    }
  });

  return function () {
    clearTimeout(timer);
    if (controller) controller.abort();
    suggestions.replaceChildren();
    suggestions.hidden = true;
    input.setAttribute("aria-expanded", "false");
  };
}

function formatPlace(place) {
  return [
    place.name,
    [place.housenumber, place.street].filter(Boolean).join(" "),
    place.city || place.town || place.village,
    place.state
  ].filter(function (part, index, all) {
    return part && all.indexOf(part) === index;
  }).join(", ");
}

function localDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

function formatTravelDate(value) {
  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(new Date(year, month - 1, day));
}

function formatPickupTime(value) {
  const [hours, minutes] = value.split(":").map(Number);
  const period = hours < 12 ? "AM" : "PM";
  return (hours % 12 || 12) + ":" + String(minutes).padStart(2, "0") + " " + period;
}
