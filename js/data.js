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
      rates: [{ transmission: "Manual", price: 1149 }, { transmission: "Automatic", price: 1399 }],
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
      rates: [{ transmission: "Manual", price: 1499 }, { transmission: "Automatic", price: 1799 }],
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
      rates: [{ transmission: "Manual", price: 1899 }, { transmission: "Automatic", price: 2299 }],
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
      rates: [{ transmission: "Manual", price: 2499 }, { transmission: "Automatic", price: 2999 }],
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
      rates: [{ transmission: "Manual", price: 2299 }, { transmission: "Automatic", price: 2999 }],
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
      rates: [{ transmission: "Manual", price: 3499 }, { transmission: "Automatic", price: 3999 }],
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
      rates: [{ transmission: "Manual", price: 2749 }, { transmission: "Automatic", price: 3199 }],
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
      rates: [{ transmission: "Automatic", price: 3399 }],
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
      rates: [{ transmission: "Manual", price: 2999 }, { transmission: "Automatic", price: 3299 }],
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
      rates: [{ transmission: "Automatic", price: 450 }],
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
    {
      name: "5+ Watersports Combo",
      meta: "3 Hours · Calangute / Baga / Baina",
      duration: "3 Hours",
      groupSize: "Up to 10",
      location: "Calangute / Baga / Baina",
      departure: "9:00 AM – 4:30 PM slots",
      price: 1600,
      originalPrice: 2000,
      unit: "per person",
      badge: "Best Seller",
      category: "Water Sports Combo",
      image: "/assets/images/water-sports/watersports-combo.jpg",
      galleryImages: [
        "/assets/images/water-sports/watersports-jetski.jpg",
        "/assets/images/water-sports/watersports-parasail.jpg",
        "/assets/images/water-sports/banana-ride.webp",
        "/assets/images/water-sports/bumper-ride.webp"
      ],
      description: "Experience Goa's most popular beach adventure bundle combining five or more thrilling rides in a single action-packed session.",
      highlights: [
        "Five+ beach water-sports rides in one value bundle",
        "Typically includes Jet Ski, Parasailing, Banana, Bumper & Speed Boat",
        "Guided by trained local water-sports operators",
        "Certified life jackets & safety briefing included",
        "Ideal for friend groups, couples & first-timers",
        "Quick slot confirmation over WhatsApp"
      ],
      itinerary: [
        { title: "Beach Check-In", text: "Report at Calangute, Baga, or Baina beach counter and confirm your combo wristband." },
        { title: "Safety Briefing & Life Jackets", text: "Get fitted with life jackets and review hand signals with the water-sports crew." },
        { title: "Back-to-Back Water Rides", text: "Enjoy your sequence of high-energy sea rides including jet ski, towable tubes, speed boat, and parasailing." },
        { title: "Wrap Up at Shore", text: "Return gear to the beach station and relax by the shacks after your session." }
      ],
      inclusions: ["5+ guided water-sports rides", "Life jackets & safety gear", "Trained boat & ride operators", "Pre-ride safety briefing"],
      exclusions: ["Hotel pickup & drop-off", "GoPro / drone photos & videos (optional add-on)", "Towels, swimwear & personal expenses"]
    },
    {
      name: "Advance Watersports Combo",
      meta: "3 Hours · Calangute / Baga / Baina",
      duration: "3 Hours",
      groupSize: "Up to 10",
      location: "Calangute / Baga / Baina",
      departure: "9:00 AM – 4:30 PM slots",
      price: 1999,
      originalPrice: 2500,
      unit: "per person",
      badge: "Popular",
      category: "Water Sports Combo",
      image: "/assets/images/water-sports/category-hero.jpg",
      galleryImages: [
        "/assets/images/water-sports/watersports-combo.jpg",
        "/assets/images/water-sports/flyboarding.webp",
        "/assets/images/water-sports/watersports-jetski.jpg",
        "/assets/images/water-sports/watersports-parasail.jpg"
      ],
      description: "An upgraded adrenaline combo for thrill-seekers who want extended ride durations and fuller time out on Goa's waves.",
      highlights: [
        "Extended ride time compared to standard beach combos",
        "Priority batch coordination for smoother turnaround",
        "Certified instructors & full safety gear",
        "Panoramic coastline views during parasailing",
        "Great pick for bachelors, friends & active families",
        "Transparent per-person rate with no hidden fees"
      ],
      itinerary: [
        { title: "Check-In & Batch Assignment", text: "Arrive at the confirmed North or South Goa beach desk for priority onboarding." },
        { title: "Safety Gear & Briefing", text: "Put on certified life jackets and receive guidance for each ride in the upgraded package." },
        { title: "Extended Water-Sports Session", text: "Complete all included adventure rides with extra time on the water." },
        { title: "Cooldown & Return", text: "Head back ashore to freshen up and review optional action photos." }
      ],
      inclusions: ["Upgraded multi-ride water-sports combo", "Extended session durations", "Safety jackets & harness equipment", "Experienced licensed operators"],
      exclusions: ["Hotel transfers", "Optional photo/video package", "Food, beverages & personal expenses"]
    },
    {
      name: "Flyboarding In Goa",
      meta: "30 min · Calangute / Baga",
      duration: "30 min",
      groupSize: "Up to 4",
      location: "Calangute / Baga",
      departure: "9:30 AM – 4:30 PM (weather permitting)",
      price: 2700,
      originalPrice: 3500,
      unit: "per person",
      badge: "Trending",
      category: "Water Sports",
      image: "/assets/images/water-sports/flyboarding.webp",
      galleryImages: [
        "/assets/images/water-sports/watersports-jetski.jpg",
        "/assets/images/water-sports/speed-boat.webp",
        "/assets/images/water-sports/category-hero.jpg"
      ],
      description: "Hover high above the Arabian Sea on a hydro-powered flyboard with one-on-one coaching from a certified instructor.",
      highlights: [
        "Thrilling hydro-jet flight over turquoise Goa waters",
        "One-on-one balance coaching before lift-off",
        "Helmet & impact vest safety equipment provided",
        "Beginner-friendly — no prior experience needed",
        "Unforgettable action-photo moment off North Goa",
        "Direct WhatsApp slot booking"
      ],
      itinerary: [
        { title: "Beach Briefing", text: "Meet your flyboard instructor at the designated Calangute/Baga bay for balance tips." },
        { title: "Gear Fit & Boat Transfer", text: "Suit up with a helmet, life vest, and flyboard boots before heading to the launch zone." },
        { title: "Flyboarding Session", text: "Lift off above the sea while your instructor controls thrust safely from the jet ski." },
        { title: "Return to Shore", text: "De-gear aboard the support boat and ride back to the beach." }
      ],
      inclusions: ["Guided flyboarding session", "Hydro-board, jet ski & instructor support", "Helmet & impact vest", "Safety briefing"],
      exclusions: ["Hotel pickup & drop-off", "Video/photo shoots (confirm locally)", "Personal expenses"]
    },
    {
      name: "Grand Island Scuba",
      meta: "2 Hours · Grand Island",
      duration: "2 Hours",
      groupSize: "Up to 10",
      location: "Grand Island, Goa",
      departure: "Morning departures (approx. 8:00 AM)",
      price: 1499,
      originalPrice: 2000,
      unit: "per person",
      badge: "Best Seller",
      category: "Scuba Diving",
      image: "/assets/images/water-sports/scuba-grand.jpg",
      galleryImages: [
        "/assets/images/yachts/private-boat.webp",
        "/assets/images/water-sports/malvan-scuba.webp",
        "/assets/images/water-sports/speed-boat.webp"
      ],
      description: "Discover Goa's vibrant coral reefs and marine life around Grand Island on a guided scuba dive designed for beginners and non-swimmers.",
      highlights: [
        "Suitable for first-time divers & non-swimmers",
        "1-on-1 underwater guidance by trained dive masters",
        "Full scuba kit, wetsuit, mask & fins included",
        "Explore rocky reefs & colorful coastal fish",
        "Calm sheltered dive site near Grand Island",
        "Clear pre-dive orientation included"
      ],
      itinerary: [
        { title: "Morning Check-In & Briefing", text: "Meet the dive crew and complete a short health check and breathing orientation." },
        { title: "Shallow-Water Practice", text: "Get comfortable breathing through your regulator in calm shallow water with your instructor." },
        { title: "Guided Scuba Dive", text: "Descend gently alongside a dedicated dive master to explore Grand Island's underwater reef." },
        { title: "Surface & Wrap Up", text: "Return to the dive boat, rinse off, and conclude your diving session." }
      ],
      inclusions: ["Guided scuba diving session", "Trained dive instructor", "Scuba tank, mask, fins & wetsuit", "Underwater briefing"],
      exclusions: ["Hotel transfers", "Meals (available in combo packages)", "GoPro underwater photos/videos if not specified"]
    },
    {
      name: "Grand Island Trip & Scuba Combo",
      meta: "3 Hours · Grand Island",
      duration: "3 Hours",
      groupSize: "Up to 10",
      location: "Grand Island, Goa",
      departure: "Morning departure (approx. 7:30 – 8:00 AM)",
      price: 1800,
      originalPrice: 2500,
      unit: "per person",
      badge: "Popular",
      category: "Scuba Combo",
      image: "/assets/images/yachts/private-boat.webp",
      galleryImages: [
        "/assets/images/water-sports/scuba-grand.jpg",
        "/assets/images/water-sports/watersports-combo.jpg",
        "/assets/images/water-sports/speed-boat.webp"
      ],
      description: "Pair a scenic boat excursion to Grand Island with a guided beginner-friendly scuba diving experience in Goa's clear island waters.",
      highlights: [
        "Round-trip boat ride toward scenic Grand Island",
        "Guided scuba diving session with full equipment",
        "Coastal sightseeing & dolphin-spotting chance en route",
        "Non-swimmers welcome with personal dive guide",
        "Life jackets provided for the entire boat journey",
        "Easy booking confirmation on WhatsApp"
      ],
      itinerary: [
        { title: "Morning Jetty Boarding", text: "Board the excursion boat from the confirmed North/South Goa jetty." },
        { title: "Scenic Boat Ride to Grand Island", text: "Cruise past coastal cliffs and Aguada views toward the island waters." },
        { title: "Training & Guided Scuba Dive", text: "Complete shallow-water training followed by a supervised underwater reef dive." },
        { title: "Return Cruise to Jetty", text: "Relax on the return boat trip back to the starting jetty." }
      ],
      inclusions: ["Grand Island boat excursion", "Guided scuba dive with instructor", "Full scuba equipment & life jackets", "Pre-dive training session"],
      exclusions: ["Hotel transfers (can be arranged separately)", "Personal snacks & beverages", "Optional underwater media add-on"]
    },
    {
      name: "Scuba, Grand Island Trip & Watersports Combo",
      meta: "3 Hours · Grand Island",
      duration: "3 Hours",
      groupSize: "Up to 10",
      location: "Grand Island, Goa",
      departure: "Morning departure (approx. 7:30 – 8:00 AM)",
      price: 2200,
      originalPrice: 3000,
      unit: "per person",
      badge: "All-in-One",
      category: "Adventure Combo",
      image: "/assets/images/Goa%20Forts%2C%20Beaches%20and%20Parasailing.webp",
      galleryImages: [
        "/assets/images/water-sports/scuba-grand.jpg",
        "/assets/images/yachts/private-boat.webp",
        "/assets/images/water-sports/watersports-parasail.jpg",
        "/assets/images/water-sports/watersports-combo.jpg"
      ],
      description: "The complete Goa sea adventure: a scenic Grand Island boat trip, guided scuba diving, and exciting beach water sports in one package.",
      highlights: [
        "All-in-one combo: Island boat trip + Scuba + Water Sports",
        "Biggest value for a full morning of coastal adventure",
        "Guided by certified instructors & experienced boat crew",
        "Non-swimmers welcome for the guided scuba session",
        "Views of Fort Aguada coastline & turquoise bay waters",
        "Confirmed directly with our Panjim team"
      ],
      itinerary: [
        { title: "Jetty Departure", text: "Check in at the confirmed jetty and cruise out along Goa's picturesque coastline." },
        { title: "Grand Island Scuba Dive", text: "Complete your breathing briefing and guided reef dive with full gear." },
        { title: "Beach Water-Sports Rides", text: "Head to the water-sports zone for thrilling rides included in your combo." },
        { title: "Wrap Up & Return", text: "Finish your adventure rides and head back relaxed with lasting Goa memories." }
      ],
      inclusions: ["Grand Island boat trip", "Guided scuba dive & gear", "Included beach water-sports rides", "Life jackets & safety supervision"],
      exclusions: ["Hotel pickup/drop-off (available on request)", "Personal towels & extra food", "Optional action photos/videos"]
    },
    {
      name: "Amboli Waterfall, Scuba Diving & Watersports",
      meta: "2 Hours · Amboli",
      duration: "2 Hours",
      groupSize: "Up to 10",
      location: "Amboli & Coast",
      departure: "Early morning departure (seasonal)",
      price: 1800,
      originalPrice: 3000,
      unit: "per person",
      badge: "40% Off",
      category: "Adventure Combo",
      image: "/assets/images/water-sports/amboli-waterfall.webp",
      galleryImages: [
        "/assets/images/water-sports/scuba-grand.jpg",
        "/assets/images/water-sports/malvan-scuba.webp",
        "/assets/images/water-sports/watersports-combo.jpg"
      ],
      description: "Combine lush Western Ghats waterfall scenery at Amboli with exciting scuba diving and coastal water sports for an unforgettable day.",
      highlights: [
        "Unique hills-and-sea adventure pairing Amboli & coastal diving",
        "Lush emerald rainforest waterfall photo stops",
        "Guided scuba diving session with safety gear",
        "Thrilling water-sports rides included in the plan",
        "Best value for groups looking beyond the usual beach route",
        "Seasonal availability confirmed before booking"
      ],
      itinerary: [
        { title: "Early Check-In & Briefing", text: "Confirm exact pickup/meeting schedule and seasonal waterfall conditions with our team." },
        { title: "Amboli Waterfall Stop", text: "Enjoy misty mountain views and refreshing cascades in the green Western Ghats." },
        { title: "Scuba Diving & Water Sports", text: "Head to the dive and ride point for guided underwater exploration and sea rides." },
        { title: "Return Wrap Up", text: "Conclude the adventure trip and receive drop/return guidance." }
      ],
      inclusions: ["Guided scuba diving & safety gear", "Included water-sports session", "Amboli waterfall sightseeing visit", "Trip coordination"],
      exclusions: ["Private hotel cab transfer unless specified", "Meals & personal expenses", "Seasonal entry tickets / media add-ons"]
    },
    {
      name: "Malvan Scuba & Watersports Combo",
      meta: "3 Hours · Malvan",
      duration: "3 Hours",
      groupSize: "Up to 10",
      location: "Malvan, Sindhudurg",
      departure: "Morning departures (weather permitting)",
      price: 1800,
      originalPrice: 3000,
      unit: "per person",
      badge: "40% Off",
      category: "Adventure Combo",
      image: "/assets/images/water-sports/malvan-scuba.webp",
      galleryImages: [
        "/assets/images/water-sports/scuba-grand.jpg",
        "/assets/images/water-sports/speed-boat.webp",
        "/assets/images/water-sports/watersports-parasail.jpg"
      ],
      description: "Explore crystal-clear waters off Malvan and Sindhudurg Fort with guided scuba diving and classic Konkan coast water sports.",
      highlights: [
        "Clear Konkan reef waters near historic Sindhudurg Fort",
        "Guided beginner-friendly scuba dive included",
        "Exciting coastal water-sports rides bundled together",
        "Great day-trip value from North Goa",
        "Safety jackets, gear & dive supervision provided",
        "Confirm transfer & slot easily via WhatsApp"
      ],
      itinerary: [
        { title: "Arrival at Malvan Jetty", text: "Meet the local operator near the Sindhudurg coastal jetty for check-in." },
        { title: "Boat Ride to Reef Zone", text: "Sail out in traditional dive boats toward the sunlit shallow reef." },
        { title: "Scuba Diving & Water Sports", text: "Experience guided diving followed by coastal water-sports rides." },
        { title: "Return to Jetty", text: "Head back ashore to freshen up before returning to Goa." }
      ],
      inclusions: ["Malvan guided scuba dive", "Full diving & safety equipment", "Included water-sports rides", "Local boat transfers at site"],
      exclusions: ["Goa-to-Malvan road transfers unless bundled", "Food, drinks & fort entry fees", "Underwater media add-ons"]
    },
    {
      name: "Speed Boat & Parasailing",
      meta: "2 Hours · Calangute / Baga",
      duration: "2 Hours",
      groupSize: "Up to 10",
      location: "Calangute / Baga",
      departure: "9:00 AM – 5:00 PM slots",
      price: 1300,
      originalPrice: 1500,
      unit: "per person",
      badge: "Combo Deal",
      category: "Combo",
      image: "/assets/images/water-sports/watersports-parasail.jpg",
      galleryImages: [
        "/assets/images/water-sports/speed-boat.webp",
        "/assets/images/water-sports/watersports-combo.jpg",
        "/assets/images/water-sports/category-hero.jpg"
      ],
      description: "Pair a fast coastal speed-boat sprint with soaring aerial views over Calangute and Baga beaches during a guided parasailing flight.",
      highlights: [
        "Two iconic Goa thrills in one affordable combo",
        "Soaring bird's-eye views of the palm-lined shoreline",
        "Trained winch crew & certified harness gear",
        "High-speed boat transfer to the launch platform",
        "Ideal for couples, families & solo travelers",
        "Fast WhatsApp availability check"
      ],
      itinerary: [
        { title: "Shore Check-In", text: "Check in at the Calangute or Baga beach counter and get fitted with a life jacket." },
        { title: "Speed Boat Ride", text: "Race out across the waves to the offshore parasailing launch boat." },
        { title: "Parasailing Flight", text: "Strap into the harness and glide smoothly above the sea with panoramic beach views." },
        { title: "Safe Deck Landing & Return", text: "Land comfortably back on the boat deck and cruise back to shore." }
      ],
      inclusions: ["Speed boat ride", "Guided parasailing flight", "Safety harness & life jacket", "Licensed winch & boat crew"],
      exclusions: ["Hotel transfers", "Optional water dip or GoPro media", "Personal expenses"]
    },
    {
      name: "Jetski Ride",
      meta: "15 min · Calangute / Baga / Baina",
      duration: "15 min",
      groupSize: "1–2 per ski",
      location: "Calangute / Baga / Baina",
      departure: "9:00 AM – 5:00 PM slots",
      price: 800,
      originalPrice: 999,
      unit: "per person",
      badge: "Thrill",
      category: "Water Sports",
      image: "/assets/images/water-sports/watersports-jetski.jpg",
      galleryImages: [
        "/assets/images/water-sports/speed-boat.webp",
        "/assets/images/water-sports/flyboarding.webp",
        "/assets/images/water-sports/watersports-combo.jpg"
      ],
      description: "Throttle across sparkling Arabian Sea waves on a guided jet ski ride along Goa's lively coastal shoreline.",
      highlights: [
        "High-speed rush right off Goa's popular beaches",
        "Trained instructor rides with beginners for safety",
        "Certified life jacket included",
        "Quick 15-minute slot — easy to fit into any itinerary",
        "Fun solo or paired with a friend",
        "Instant WhatsApp confirmation"
      ],
      itinerary: [
        { title: "Beach Counter Check-In", text: "Arrive at Calangute, Baga, or Baina beach and get fitted with a life jacket." },
        { title: "Quick Controls Briefing", text: "Review throttle control and safety guidance with your rider/instructor." },
        { title: "Guided Jet Ski Run", text: "Splash across open coastal waves along the designated sea loop." },
        { title: "Shore Return", text: "Glide smoothly back to the beach landing zone." }
      ],
      inclusions: ["Guided jet ski ride", "Life jacket", "Trained ride instructor", "Fuel for the confirmed session"],
      exclusions: ["Hotel transfers", "Action photos/videos", "Personal expenses"]
    },
    {
      name: "Banana Ride",
      meta: "15 min · Calangute / Baga / Baina",
      duration: "15 min",
      groupSize: "Up to 8",
      location: "Calangute / Baga / Baina",
      departure: "9:00 AM – 5:00 PM slots",
      price: 800,
      originalPrice: 999,
      unit: "per person",
      badge: "Family Fun",
      category: "Water Sports",
      image: "/assets/images/water-sports/banana-ride.webp",
      galleryImages: [
        "/assets/images/water-sports/bumper-ride.webp",
        "/assets/images/water-sports/watersports-combo.jpg",
        "/assets/images/water-sports/speed-boat.webp"
      ],
      description: "Hop aboard an inflatable banana boat with friends or family and hold tight through playful splashes and sharp turns.",
      highlights: [
        "Classic group laugh-out-loud beach ride",
        "Life jackets compulsory & provided for all riders",
        "Tow-speed adjusted for families or thrill-seekers",
        "Great for kids (age rules apply), friends & couples",
        "Available at North & South Goa beaches",
        "Easy WhatsApp booking"
      ],
      itinerary: [
        { title: "Life Jacket & Briefing", text: "Strap into your life jacket and learn the hand signals and grip posture." },
        { title: "Mount the Banana Boat", text: "Balance together in a row as the tow boat gets into position." },
        { title: "Wave & Splash Run", text: "Bounce across rolling surf with gentle turns and energetic splashes." },
        { title: "Return to Beach", text: "Tow safely back to the shallows and wade ashore." }
      ],
      inclusions: ["Inflatable banana boat ride", "Life jacket for every rider", "Licensed tow-boat driver", "Safety briefing"],
      exclusions: ["Hotel transfers", "Photos/videos", "Personal expenses"]
    },
    {
      name: "Bumper Ride",
      meta: "15 min · Calangute / Baga / Baina",
      duration: "15 min",
      groupSize: "Up to 6",
      location: "Calangute / Baga / Baina",
      departure: "9:00 AM – 5:00 PM slots",
      price: 800,
      originalPrice: 999,
      unit: "per person",
      badge: "Family Fun",
      category: "Water Sports",
      image: "/assets/images/water-sports/bumper-ride.webp",
      galleryImages: [
        "/assets/images/water-sports/banana-ride.webp",
        "/assets/images/water-sports/watersports-combo.jpg",
        "/assets/images/water-sports/speed-boat.webp"
      ],
      description: "Bounce and skid across sunlit Goa waves inside a cushioned inflatable bumper tube towed briskly behind a speedboat.",
      highlights: [
        "Cushioned inflatable sofa/ring ride for big laughs",
        "Secure grab handles & certified life jackets",
        "Ideal for friend groups & energetic families",
        "Fast, easy-to-book beach thrill",
        "Supervised by experienced local crew",
        "Quick confirmation on WhatsApp"
      ],
      itinerary: [
        { title: "Check-In & Gear Up", text: "Report to the beach desk and put on your fitted life vest." },
        { title: "Board the Bumper Tube", text: "Take your seat securely inside the inflatable ring and grip the side handles." },
        { title: "High-Splash Tow Ride", text: "Enjoy bouncy wakes and sweeping curves across the water." },
        { title: "Shore Drop", text: "Slow down gently back in shallow water and step ashore." }
      ],
      inclusions: ["Bumper tube ride", "Life jacket & safety briefing", "Experienced speedboat operator"],
      exclusions: ["Hotel transfers", "Photos/videos", "Personal expenses"]
    },
    {
      name: "Speed Boat",
      meta: "15 min · Calangute / Baga / Baina",
      duration: "15 min",
      groupSize: "Up to 6",
      location: "Calangute / Baga / Baina",
      departure: "9:00 AM – 5:00 PM slots",
      price: 800,
      originalPrice: 999,
      unit: "per person",
      badge: "Popular",
      category: "Water Sports",
      image: "/assets/images/water-sports/speed-boat.webp",
      galleryImages: [
        "/assets/images/water-sports/watersports-parasail.jpg",
        "/assets/images/water-sports/watersports-jetski.jpg",
        "/assets/images/yachts/private-boat.webp"
      ],
      description: "Slice swiftly across turquoise Goan waters aboard a sleek speedboat and take in breezy panoramic views of the coastline.",
      highlights: [
        "Fast, breezy coastal ride without getting soaked like tow tubes",
        "Great for families, seniors & non-swimmers",
        "Clear views of palm-lined beaches & coastal forts",
        "Certified life jackets & licensed skipper",
        "Available across Calangute, Baga & Baina",
        "Book quickly via WhatsApp"
      ],
      itinerary: [
        { title: "Boarding at Beach Zone", text: "Meet the boat crew and put on your fitted life jacket." },
        { title: "Offshore Acceleration", text: "Feel the sea breeze as the speedboat zips out along the coastline." },
        { title: "Coastal Scenic Loop", text: "Take in sweeping shoreline views and snap photos of Goa from the water." },
        { title: "Return to Shore", text: "Cruise safely back into the beach boarding area." }
      ],
      inclusions: ["Speed boat ride", "Life jackets", "Licensed boat captain", "Fuel for the confirmed loop"],
      exclusions: ["Hotel transfers", "Photos/videos", "Personal expenses"]
    }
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