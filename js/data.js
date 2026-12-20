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
    { name: "Sunseeker 55", meta: "54 ft · 20 Guests · Crew", price: 75000, unit: "per day", badge: "Premium", image: "https://images.unsplash.com/photo-1567899378494-47b22a2ae96a?auto=format&fit=crop&w=800&q=80" },
    { name: "Princess 48",  meta: "48 ft · 16 Guests · Crew", price: 60000, unit: "per day", badge: "",        image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80" }
  ],

  /* ==========================================================
     5. BOATS
     ========================================================== */
  boats: [
    { name: "Private Boat", meta: "8 Guests · Sightseeing", price: 5000, unit: "per trip", image: "https://images.unsplash.com/photo-1500930287596-c1ecaa373bb2?auto=format&fit=crop&w=800&q=80" },
    { name: "Speed Boat",   meta: "6 Guests · Thrill Ride", price: 3500, unit: "per trip", image: "https://images.unsplash.com/photo-1502933691298-84fc14542831?auto=format&fit=crop&w=800&q=80" }
  ],

  /* ==========================================================
     6. CRUISES
     ========================================================== */
  cruises: [
    { name: "Party Cruise",  meta: "3 hrs · Music & Dance", price: 2500, unit: "per person", image: "https://images.unsplash.com/photo-1548574505-5e239809ee19?auto=format&fit=crop&w=800&q=80" },
    { name: "Sunset Cruise", meta: "2 hrs · Mandovi River", price: 1500, unit: "per person", image: "https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=800&q=80" }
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