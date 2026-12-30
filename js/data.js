/* ============================================================
   data.js — LOCAL fallback data for the whole site.

   AVAILABILITY (admin control):
   Every vehicle has two fields you can edit:
     • status       → "available" | "booked" | "hidden"
     • bookedUntil  → optional text shown to visitors when booked

   • status "available" → normal card, Hire Now opens a WhatsApp enquiry
   • status "booked"    → "Booked" badge, button disabled, image dimmed
   • status "hidden"    → card never appears on the site
   ============================================================ */

const LOCAL_DATA = {

  /* ==========================================================
     1. POPULAR CATEGORIES
     ========================================================== */
  categories: [
    { name: "Car Rentals",     desc: "Comfortable · Reliable",    image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=600&q=80", href: "rentals/" },
    { name: "Bikes & Scooters",desc: "Explore at your own pace",  image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=600&q=80", href: "two-wheelers/" },
    { name: "Taxi Service",    desc: "Airport · Local rides",     image: "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=600&q=80", href: "taxi/" },
    { name: "Water Activities",desc: "Adventure Awaits",          image: "https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=600&q=80", href: "activities/" },
    { name: "Yacht Rentals",   desc: "Luxury on Water",           image: "https://images.unsplash.com/photo-1567899378494-47b22a2ae96a?auto=format&fit=crop&w=600&q=75", href: "yachts/" },
    { name: "Boat Trips",      desc: "Island · Sightseeing",      image: "https://images.unsplash.com/photo-1500930287596-c1ecaa373bb2?auto=format&fit=crop&w=600&q=75", href: "yachts/" },
    { name: "Cruises",         desc: "Sunset · Party · More",     image: "https://images.unsplash.com/photo-1548574505-5e239809ee19?auto=format&fit=crop&w=600&q=75", href: "yachts/" }
  ],

  /* ==========================================================
     2. RENTAL VEHICLES
     - type     : car | bike | scooty
     - category : vehicle category shown in the rentals filters
     - rates    : daily rates by transmission
     - passengers: vehicle seating capacity
     - featured : true → shows on homepage Featured Rentals
     - status   : "available" | "booked" | "hidden"   ← EDIT THIS
     ========================================================== */
  vehicles: [
    {
      type: "car",
      category: "economy",
      name: "Maruti Swift",
      passengers: 5,
      rates: [{ transmission: "Manual", price: 1150 }, { transmission: "Automatic", price: 1399 }],
      featured: true,
      status: "available",
      bookedUntil: "",
      image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3d/Suzuki_Swift_%282024%29_hybrid_DSC_6076.jpg/960px-Suzuki_Swift_%282024%29_hybrid_DSC_6076.jpg"
    },
    {
      type: "car",
      category: "economy",
      name: "Maruti Baleno",
      passengers: 5,
      rates: [{ transmission: "Manual", price: 1199 }, { transmission: "Automatic", price: 1499 }],
      featured: true,
      status: "available",
      bookedUntil: "",
      image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5b/2022_Maruti_Suzuki_Baleno_Alpha_%28India%29_front_view.jpg/960px-2022_Maruti_Suzuki_Baleno_Alpha_%28India%29_front_view.jpg"
    },
    {
      type: "car",
      category: "economy",
      name: "Hyundai i20",
      passengers: 5,
      rates: [{ transmission: "Automatic", price: 1799 }],
      featured: true,
      status: "available",
      bookedUntil: "",
      image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ea/Hyundai_i20_%28III%2C_Facelift%29_%E2%80%93_f_11102025.jpg/960px-Hyundai_i20_%28III%2C_Facelift%29_%E2%80%93_f_11102025.jpg"
    },
    {
      type: "car",
      category: "suv",
      name: "Maruti Fronx",
      passengers: 5,
      rates: [{ transmission: "Manual", price: 1499 }, { transmission: "Automatic", price: 1799 }],
      featured: false,
      status: "available",
      bookedUntil: "",
      image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/80/2024_Suzuki_Fronx.jpg/960px-2024_Suzuki_Fronx.jpg"
    },
    {
      type: "car",
      category: "suv",
      name: "Kia Sonet",
      passengers: 5,
      rates: [{ transmission: "Manual", price: 1799 }, { transmission: "Automatic", price: 2299 }],
      featured: false,
      status: "available",
      bookedUntil: "",
      image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/37/2021_Kia_Sonet_1.5_Premiere_%28Indonesia%29_front_view_03.jpg/960px-2021_Kia_Sonet_1.5_Premiere_%28Indonesia%29_front_view_03.jpg"
    },
    {
      type: "car",
      category: "suv",
      name: "Maruti Brezza",
      passengers: 5,
      rates: [{ transmission: "Manual", price: 1499 }, { transmission: "Automatic", price: 1799 }],
      featured: false,
      status: "available",
      bookedUntil: "",
      image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/2022_Maruti_Suzuki_Brezza_ZXi%2B_%28India%29_front_view_03.png/960px-2022_Maruti_Suzuki_Brezza_ZXi%2B_%28India%29_front_view_03.png"
    },
    {
      type: "car",
      category: "suv",
      name: "Mahindra Thar Hard Top",
      passengers: 4,
      rates: [{ transmission: "Manual", price: 2999 }, { transmission: "Automatic", price: 3199 }],
      featured: false,
      status: "available",
      bookedUntil: "",
      image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/51/Mahindra_Thar_SUV_in_%22Red_Rage%22_color_at_Ashiana_Brahmanda%2C_East_Singbhum_India_%28Ank_Kumar%2C_Infosys_limited%29_02_%28cropped%29.jpg/960px-Mahindra_Thar_SUV_in_%22Red_Rage%22_color_at_Ashiana_Brahmanda%2C_East_Singbhum_India_%28Ank_Kumar%2C_Infosys_limited%29_02_%28cropped%29.jpg"
    },
    {
      type: "car",
      category: "suv",
      name: "Maruti Jimny",
      passengers: 4,
      rates: [{ transmission: "Manual", price: 2799 }, { transmission: "Automatic", price: 3199 }],
      featured: false,
      status: "available",
      bookedUntil: "",
      image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/13/2019_Suzuki_Jimny_SZ5_4X4_Automatic_1.5.jpg/960px-2019_Suzuki_Jimny_SZ5_4X4_Automatic_1.5.jpg"
    },
    {
      type: "car",
      category: "premium-suv",
      name: "Hyundai Creta",
      passengers: 5,
      rates: [{ transmission: "Manual", price: 2349 }, { transmission: "Automatic", price: 2999 }],
      featured: false,
      status: "available",
      bookedUntil: "",
      image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/21/2024_Hyundai_Creta_1.5_MPi_SX%28O%29_%28India%29_front_view.png/960px-2024_Hyundai_Creta_1.5_MPi_SX%28O%29_%28India%29_front_view.png"
    },
    {
      type: "car",
      category: "premium-suv",
      name: "Kia Seltos",
      passengers: 5,
      rates: [{ transmission: "Manual", price: 1499 }, { transmission: "Automatic", price: 2999 }],
      featured: false,
      status: "available",
      bookedUntil: "",
      image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6c/Kia_Seltos_SP2_PE_Snow_White_Pearl_%2817%29_%28cropped%29.jpg/960px-Kia_Seltos_SP2_PE_Snow_White_Pearl_%2817%29_%28cropped%29.jpg"
    },
    {
      type: "car",
      category: "premium-suv",
      name: "Mahindra Thar Roxx",
      passengers: 5,
      rates: [{ transmission: "Manual", price: 4299 }, { transmission: "Automatic", price: 4799 }],
      featured: false,
      status: "available",
      bookedUntil: "",
      image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2a/Mahindra_Thar_ROXX_on_dirt.jpg/960px-Mahindra_Thar_ROXX_on_dirt.jpg"
    },
    {
      type: "car",
      category: "7-seater",
      name: "Maruti Ertiga",
      passengers: 7,
      rates: [{ transmission: "Manual", price: 1999 }, { transmission: "Automatic", price: 2499 }],
      featured: false,
      status: "available",
      bookedUntil: "",
      image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/23/2022_Maruti_Suzuki_Ertiga_LXi.jpg/960px-2022_Maruti_Suzuki_Ertiga_LXi.jpg"
    },
    {
      type: "car",
      category: "7-seater",
      name: "Kia Carens",
      passengers: 7,
      rates: [{ transmission: "Manual", price: 2349 }, { transmission: "Automatic", price: 2999 }],
      featured: false,
      status: "available",
      bookedUntil: "",
      image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/83/2022_Kia_Carens_1.4_%28India%29_front_view_01.jpg/960px-2022_Kia_Carens_1.4_%28India%29_front_view_01.jpg"
    },
    {
      type: "car",
      category: "7-seater",
      name: "Hyundai Alcazar",
      passengers: 7,
      rates: [{ transmission: "Manual", price: 2499 }, { transmission: "Automatic", price: 2999 }],
      featured: false,
      status: "available",
      bookedUntil: "",
      image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/79/2021_Hyundai_Alcazar_2.0_Signature_%28India%29_front_view.png/960px-2021_Hyundai_Alcazar_2.0_Signature_%28India%29_front_view.png"
    },
    {
      type: "car",
      category: "7-seater",
      name: "Toyota Innova Crysta",
      passengers: 7,
      rates: [{ transmission: "Manual", price: 2749 }, { transmission: "Automatic", price: 2199 }],
      featured: false,
      status: "available",
      bookedUntil: "",
      image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/87/Toyota_Innova_Crysta_2.4_Z_front_right.jpg/960px-Toyota_Innova_Crysta_2.4_Z_front_right.jpg"
    },
    {
      type: "car",
      category: "7-seater",
      name: "Toyota Innova Hycross",
      passengers: 7,
      rates: [{ transmission: "Automatic", price: 3400 }],
      featured: false,
      status: "available",
      bookedUntil: "",
      image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/36/Toyota_Innova_Zenix_2.0_V_%28III%29_%E2%80%93_f_22032025.jpg/960px-Toyota_Innova_Zenix_2.0_V_%28III%29_%E2%80%93_f_22032025.jpg"
    },
    {
      type: "car",
      category: "luxury",
      name: "Toyota Fortuner",
      passengers: 7,
      rates: [{ transmission: "Automatic", price: 6699 }],
      featured: false,
      status: "available",
      bookedUntil: "",
      image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/66/2015_Toyota_Fortuner_%28New_Zealand%29.jpg/960px-2015_Toyota_Fortuner_%28New_Zealand%29.jpg"
    },
    {
      type: "car",
      category: "suv",
      name: "Mahindra Thar Soft Top",
      passengers: 4,
      rates: [{ transmission: "Manual", price: 3000 }, { transmission: "Automatic", price: 3299 }],
      featured: false,
      status: "available",
      bookedUntil: "",
      image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/51/Mahindra_Thar_SUV_in_%22Red_Rage%22_color_at_Ashiana_Brahmanda%2C_East_Singbhum_India_%28Ank_Kumar%2C_Infosys_limited%29_02_%28cropped%29.jpg/960px-Mahindra_Thar_SUV_in_%22Red_Rage%22_color_at_Ashiana_Brahmanda%2C_East_Singbhum_India_%28Ank_Kumar%2C_Infosys_limited%29_02_%28cropped%29.jpg"
    },
    {
      type: "car",
      category: "premium-suv",
      name: "Hyundai Creta with Sunroof",
      passengers: 5,
      rates: [{ transmission: "Automatic", price: 3199 }],
      featured: false,
      status: "available",
      bookedUntil: "",
      image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/21/2024_Hyundai_Creta_1.5_MPi_SX%28O%29_%28India%29_front_view.png/960px-2024_Hyundai_Creta_1.5_MPi_SX%28O%29_%28India%29_front_view.png"
    },
    {
      type: "scooty",
      category: "economy",
      name: "Honda Activa 6G",
      passengers: 2,
      quantity: 2,
      rates: [{ transmission: "Automatic", price: 410 }],
      featured: false,
      status: "available",
      bookedUntil: "",
      image: "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotosnew/main/Honda%20Activa%206G%20in%20Metallic%20Blue.jpg"
    },
    {
      type: "scooty",
      category: "economy",
      name: "Yamaha Fascino 125",
      passengers: 2,
      quantity: 2,
      rates: [{ transmission: "Automatic", price: 450 }],
      featured: false,
      status: "available",
      bookedUntil: "",
      image: "https://raw.githubusercontent.com/sytoursandtravels20/sytoursandtravels-stockphotosnew/main/Red%20Yamaha%20Fascino%20125%20Studio%20Scooter.jpg"
    }
  ],

  /* ==========================================================
     3. EXCITING EXPERIENCES
     ========================================================== */
  activities: [
    { name: "5+ Watersports Combo", meta: "3 Hours · Calangute / Baga / Baina", price: 1600, originalPrice: 2000, unit: "per person", category: "Water Sports Combo", image: "/assets/images/water-sports/watersports-combo.jpg", description: "Experience a high-energy Goan water sports combo with five or more activities." },
    { name: "Advance Watersports Combo", meta: "3 Hours · Calangute / Baga / Baina", price: 1999, originalPrice: 2500, unit: "per person", category: "Water Sports Combo", image: "/assets/images/water-sports/watersports-combo.jpg", description: "A premium adventure combo for thrill-seekers looking for more time on the water." },
    { name: "Flyboarding In Goa", meta: "30 min · Calangute / Baga", price: 2700, originalPrice: 3500, unit: "per person", category: "Water Sports", image: "/assets/images/water-sports/watersports-jetski.jpg", description: "Fly above the Goan sea and enjoy an unforgettable powered jet-board experience." },
    { name: "Grand Island Scuba", meta: "2 Hours · Grand Island", price: 1499, originalPrice: 2000, unit: "per person", category: "Scuba Diving", image: "/assets/images/water-sports/scuba-grand.jpg", description: "Explore Goa's underwater world around Grand Island with a guided scuba session." },
    { name: "Grand Island Trip & Scuba Combo", meta: "3 Hours · Grand Island", price: 1800, originalPrice: 2500, unit: "per person", category: "Scuba Combo", image: "/assets/images/water-sports/scuba-grand.jpg", description: "Combine a Grand Island boat trip with a guided scuba diving experience." },
    { name: "Scuba, Grand Island Trip & Watersports Combo", meta: "3 Hours · Grand Island", price: 2200, originalPrice: 3000, unit: "per person", category: "Adventure Combo", image: "/assets/images/water-sports/scuba-grand.jpg", description: "The complete Grand Island package: boat trip, scuba and exciting water activities." },
    { name: "Amboli Waterfall, Scuba Diving & Watersports", meta: "2 Hours · Amboli", price: 1800, originalPrice: 3000, unit: "per person", category: "Adventure Combo", image: "/assets/images/water-sports/scuba-grand.jpg", description: "Plan an adventurous day combining scenic Amboli and Goan water experiences." },
    { name: "Malvan Scuba & Watersports Combo", meta: "3 Hours · Malvan", price: 1800, originalPrice: 3000, unit: "per person", category: "Adventure Combo", image: "/assets/images/water-sports/scuba-grand.jpg", description: "Discover Malvan waters with scuba diving and thrilling watersports in one package." },
    { name: "Speed Boat & Parasailing", meta: "2 Hours · Calangute / Baga", price: 1300, originalPrice: 1500, unit: "per person", category: "Combo", image: "/assets/images/water-sports/watersports-parasail.jpg", description: "Pair a fast speed-boat ride with sweeping views during a parasailing session." },
    { name: "Jetski Ride", meta: "15 min · Calangute / Baga / Baina", price: 800, originalPrice: 999, unit: "per person", category: "Water Sports", image: "/assets/images/water-sports/watersports-jetski.jpg", description: "Enjoy a quick, guided jetski ride along the Goan coastline." },
    { name: "Banana Ride", meta: "15 min · Calangute / Baga / Baina", price: 800, originalPrice: 999, unit: "per person", category: "Water Sports", image: "/assets/images/water-sports/watersports-combo.jpg", description: "Hold on tight for a fun banana-boat ride with your friends or family." },
    { name: "Bumper Ride", meta: "15 min · Calangute / Baga / Baina", price: 800, originalPrice: 999, unit: "per person", category: "Water Sports", image: "/assets/images/water-sports/watersports-combo.jpg", description: "Bounce across the sea on an inflatable bumper ride and share plenty of laughs." },
    { name: "Speed Boat", meta: "15 min · Calangute / Baga / Baina", price: 800, originalPrice: 999, unit: "per person", category: "Water Sports", image: "/assets/images/water-sports/watersports-parasail.jpg", description: "Race across the water and enjoy a fast ride with views of the Goan coast." }
  ],

  /* ==========================================================
     4. YACHTS
     ========================================================== */
  yachts: [
    {
      name: "Luxury Yachts",
      category: "Luxury",
      meta: "Private yacht charter · Goa",
      price: 15000,
      originalPrice: 18000,
      unit: "per hour",
      badge: "Premium",
      duration: "1 Hour+",
      groupSize: "Up to 15",
      location: "Panjim / Britona, Goa",
      departure: "Flexible slots (9:00 AM – 8:00 PM)",
      image: "/assets/images/yachts/luxury-yacht.webp",
      galleryImages: [
        "/assets/images/yachts/yacht-deck.webp",
        "/assets/images/yachts/yachts-hero.webp",
        "/assets/images/yachts/sunset-cruise.webp"
      ],
      description: "Enjoy a private luxury yacht charter along the Goan coastline with an experienced captain, spacious sun deck, and customizable route for celebrations or serene cruising.",
      details: "Starting price shown per hour. Confirm the yacht model, guest capacity, minimum booking duration, boarding jetty, route, crew, custom add-ons, and final price before booking.",
      highlights: [
        "Exclusive private motor yacht with licensed captain & crew",
        "Spacious open sun deck & shaded lounge seating",
        "Onboard Bluetooth music system & life jackets",
        "Ideal for birthdays, proposals, pre-wedding shoots & gatherings",
        "Flexible morning, afternoon, or golden-hour sunset slots",
        "Direct WhatsApp coordination with local Goa team"
      ],
      itinerary: [
        { title: "Boarding & Welcome at Jetty", text: "Meet our local coordinator at the confirmed Panjim or Britona jetty 15 minutes before departure." },
        { title: "Safety Briefing & Cast Off", text: "Receive a brief orientation from the captain and crew before gliding out onto calm Goan waters." },
        { title: "Scenic Cruising & Deck Time", text: "Enjoy panoramic views of Goa's coastline, forts, and backwaters with music, photos, and relaxed deck lounging." },
        { title: "Smooth Return to Jetty", text: "Cruise back to the boarding jetty at the end of your charter with assistance from the crew." }
      ],
      inclusions: [
        "Private yacht charter for your group",
        "Licensed captain and onboard crew",
        "Life jackets and marine safety equipment",
        "Onboard Bluetooth music system",
        "Drinking water & ice box on request"
      ],
      exclusions: [
        "Hotel pickup and drop-off transfers",
        "Custom catering, cake, or balloon decor (available on request)",
        "Professional photography / videography",
        "Personal expenses and crew gratuities"
      ]
    }
  ],

  /* ==========================================================
     5. BOATS
     ========================================================== */
  boats: [
    {
      name: "Private Boats",
      category: "Private",
      meta: "Private boat trip · Goa",
      price: 5000,
      originalPrice: 6500,
      unit: "per hour",
      badge: "Popular",
      duration: "1 Hour+",
      groupSize: "Up to 10",
      location: "Mandovi / Coastal Goa",
      departure: "Flexible slots (9:00 AM – 6:30 PM)",
      image: "/assets/images/yachts/private-boat.webp",
      galleryImages: [
        "/assets/images/yachts/yachts-hero.webp",
        "/assets/images/yachts/sunset-cruise.webp",
        "/assets/images/yachts/yacht-deck.webp"
      ],
      description: "Plan a relaxed private boat trip on Goa's rivers and coastline — perfect for families, couples, and small friend groups seeking scenic sightseeing at their own pace.",
      details: "Starting price shown per hour. Confirm boat capacity, route, trip duration, departure point, inclusions, operating weather conditions, and final price before booking.",
      highlights: [
        "100% private boat exclusively for your group",
        "Shaded canopy seating with open coastal views",
        "Experienced local boatman & certified safety jackets",
        "Flexible itinerary for sightseeing, photos, or sunset cruising",
        "Great value for families & groups up to 10 guests",
        "Quick availability check via WhatsApp or call"
      ],
      itinerary: [
        { title: "Check-In at Departure Point", text: "Arrive at the confirmed Goa jetty and meet your boat captain prior to boarding." },
        { title: "Safety Briefing & Departure", text: "Put on life jackets as required and set off into Goa's calm river or sheltered coastal waters." },
        { title: "Private Sightseeing Cruise", text: "Take in palm-lined riverbanks, historic forts, and open-water vistas at an unhurried pace." },
        { title: "Disembark at Jetty", text: "Return comfortably to the starting point with time for parting photos." }
      ],
      inclusions: [
        "Exclusive private boat hire for your group",
        "Experienced local skipper / boatman",
        "Life jackets for all passengers",
        "Fuel for the confirmed hourly route"
      ],
      exclusions: [
        "Hotel transfers to and from the jetty",
        "Food, snacks, and beverages",
        "Extra hours beyond booked duration",
        "Personal expenses"
      ]
    }
  ],

  /* ==========================================================
     6. CRUISES
     ========================================================== */
  cruises: [
    {
      name: "Party Cruises",
      category: "Party",
      meta: "Party cruise · Goa",
      price: 2500,
      originalPrice: 3200,
      unit: "per person",
      badge: "Popular",
      duration: "3 Hours",
      groupSize: "Up to 50",
      location: "Mandovi River, Panjim",
      departure: "Evening departures (confirm schedule)",
      image: "/assets/images/yachts/party-cruise.webp",
      galleryImages: [
        "/assets/images/yachts/sunset-cruise.webp",
        "/assets/images/yachts/yachts-hero.webp",
        "/assets/images/yachts/yacht-deck.webp"
      ],
      description: "Celebrate on the Mandovi River aboard a lively multi-deck party cruise featuring DJ music, dance floor energy, shimmering Panjim skyline views, and festive hospitality.",
      details: "Starting price shown per person. Confirm schedule, Panjim boarding jetty, onboard food/beverage inclusions, age requirements, and final price before booking.",
      highlights: [
        "3-hour evening cruise along the illuminated Mandovi River",
        "Open-air upper deck with DJ music & dance floor",
        "Panoramic views of Panjim waterfront & coastal lights",
        "Ideal for friend groups, couples & festive Goa evenings",
        "Organized boarding from central Panjim jetty",
        "Transparent per-person pricing confirmed before booking"
      ],
      itinerary: [
        { title: "Jetty Check-In & Boarding", text: "Report at the Panjim boarding jetty 30 minutes before departure for smooth ticket verification." },
        { title: "Welcome Aboard & Cast Off", text: "Find your preferred spot on the open upper deck or sheltered lower deck as the cruise departs." },
        { title: "Music, Dancing & River Views", text: "Enjoy live DJ tracks, entertainment, and illuminated riverfront views along the Mandovi." },
        { title: "Return to Panjim Jetty", text: "Dock safely back at the Panjim jetty at the close of the 3-hour cruise." }
      ],
      inclusions: [
        "3-hour Mandovi River party cruise entry",
        "Access to open upper deck & indoor seating",
        "Onboard DJ music & entertainment",
        "Safety gear and licensed cruise crew"
      ],
      exclusions: [
        "Hotel pickup and drop-off",
        "Additional drinks or a-la-carte items not listed in your ticket tier",
        "Personal expenses"
      ]
    },
    {
      name: "Sunset Cruises",
      category: "Sunset",
      meta: "Sunset cruise · Goa",
      price: 1500,
      originalPrice: 2000,
      unit: "per person",
      badge: "Best Seller",
      duration: "2 Hours",
      groupSize: "Up to 40",
      location: "Mandovi River, Panjim",
      departure: "Golden hour (approx. 5:00 PM – 5:30 PM)",
      image: "/assets/images/yachts/sunset-cruise.webp",
      galleryImages: [
        "/assets/images/yachts/party-cruise.webp",
        "/assets/images/yachts/yachts-hero.webp",
        "/assets/images/yachts/private-boat.webp"
      ],
      description: "Watch Goa's sky turn amber and gold from the water on a relaxing Mandovi River sunset cruise, gliding past Panjim's heritage riverfront and palm-fringed river mouth.",
      details: "Starting price shown per person. Confirm daily departure timing, boarding jetty, trip duration, onboard entertainment/inclusions, and final price before booking.",
      highlights: [
        "2-hour golden-hour cruise on the scenic Mandovi River",
        "Unobstructed sunset views toward the Arabian Sea mouth",
        "Family-friendly atmosphere suitable for all ages",
        "Views of Panjim promenade, Aguada bay & colonial skyline",
        "Comfortable double-deck sightseeing vessel",
        "Easy seat reservation via WhatsApp"
      ],
      itinerary: [
        { title: "Evening Boarding at Panjim", text: "Arrive at the confirmed Panjim jetty 20–30 minutes before sunset departure." },
        { title: "Riverfront Departure", text: "Glide past Panjim's colorful promenade and bridges as the afternoon sun begins to dip." },
        { title: "Golden-Hour Sunset Sailing", text: "Relax on the open deck with cool sea breezes, music, and sweeping golden sunset photo ops." },
        { title: "Twilight Return", text: "Cruise gently back under twilight skies as Panjim's waterfront lights come alive." }
      ],
      inclusions: [
        "2-hour scenic Mandovi River sunset cruise",
        "Upper-deck and lower-deck viewing access",
        "Onboard music / cultural entertainment (as scheduled)",
        "Certified crew and safety equipment"
      ],
      exclusions: [
        "Hotel pickup and drop-off",
        "Optional snacks or beverages purchased onboard",
        "Personal expenses"
      ]
    }
  ],

  /* ==========================================================
     7. WHY BOOK WITH US
     ========================================================== */
  whyBook: [
    { icon: "bi-cash-coin",        title: "Transparent Pricing",                    text: "Know the price and applicable charges before you book. No hidden fees." },
    { icon: "bi-patch-check-fill", title: "Verified Vehicles & Operators",           text: "Clear vehicle details and trusted local service partners." },
    { icon: "bi-shield-lock-fill", title: "Secure Payments",                         text: "A clear and secure payment process." },
    { icon: "bi-whatsapp",         title: "Quick WhatsApp Support",                  text: "Get help with enquiries, availability, and booking details." },
    { icon: "bi-headset",          title: "Local Support",                           text: "We're here for you in Goa with reliable local support." },
    { icon: "bi-file-earmark-text",title: "Clear Booking & Cancellation Policies",   text: "Understand payment terms, security deposits, and cancellation conditions before confirming." }
  ],

  /* ==========================================================
     8. HOW IT WORKS
     ========================================================== */
  howItWorks: [
    { icon: "bi-search",            title: "Explore Services",          text: "Browse cars, scooters, taxi, activities, yachts, cruises and more." },
    { icon: "bi-calendar3",         title: "Choose Your Trip",          text: "Select your preferred service, date and time." },
    { icon: "bi-chat-dots",         title: "Book by Call or WhatsApp",  text: "Contact us directly to confirm your booking." },
    { icon: "bi-check-circle-fill", title: "Get Confirmation",          text: "Receive your booking details and enjoy your Goa trip!" }
  ],

};