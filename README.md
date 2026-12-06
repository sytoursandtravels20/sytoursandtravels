# SY Tours & Travels

Static marketing and booking-enquiry website for SY Tours & Travels.

## Pages

| URL | File |
|---|---|
| `/` | `index.html` |
| `/about/` | `about/index.html` |
| `/offers/` | `offers/index.html` |
| `/rentals/` | `rentals/index.html` |
| `/two-wheelers/` | `two-wheelers/index.html` |
| `/taxi/` | `taxi/index.html` |
| `/activities/` | `activities/index.html` |
| `/yachts/` | `yachts/index.html` |
| `/blog/` | `blog/index.html` |
| `/contact/` | `contact/index.html` |
| `/faq/` | `faq/index.html` |
| `/privacy/` | `privacy/index.html` |
| `/terms/` | `terms/index.html` |

The pages share header/footer components and CSS tokens. The site is static and can be hosted without an application server.

Visitors can switch between light and dark themes from the shared header. Their choice is saved in the browser; if they have not chosen a theme, the site follows the device color preference.

## How the website is organized

- `index.html` and each page folder's `index.html` contain the page layout.
- `css/` contains the styles; `home.css` provides the shared colors, cards, and common page elements.
- `js/config.js` contains company details and links to the published Google Sheets.
- `js/data.js` contains backup content for when a sheet or network connection is unavailable.
- `js/components.js` builds reusable cards, reads sheet rows, and fills in the shared header/footer.
- `js/main.js` handles shared pages, activities, and water trips; `js/rentals.js` handles rental filters; `js/taxi.js` handles taxi enquiries and place suggestions; `js/blog.js` displays blog posts.
- `components/header.html` and `components/footer.html` are reused across pages.
- `faq/index.html` contains the FAQ answers and matching `FAQPage` structured data; update both together when an answer changes.

When making routine content changes, update the appropriate Google Sheet or the matching business setting in `js/config.js`. The code comments explain the less-obvious loading, filtering, and booking behavior; they are not intended to repeat each line of code.

### Local development and maintenance

- Serve the repository root with any static web server; opening pages as `file://` will prevent shared components and catalogs from loading.
- Keep shared header/footer markup in `components/` and their presentation in `css/header.css` and `css/footer.css`.
- `css/home.css` contains homepage layout and shared design tokens used by the other pages. Keep responsive overrides beside the breakpoint they serve.
- When changing a shared CSS file, update its `?v=` query on every page that links it so deployed browsers do not keep an older cached stylesheet.
- The homepage uses a desktop banner from tablet width upward and a dedicated mobile hero below 768px. Update its preload links and matching media rules together if those assets change.
- Prefer comments that explain intent or non-obvious behavior; avoid comments that merely repeat what the next line already says.

## Search visibility and accessibility

Each public page should keep its own descriptive title, meta description, canonical URL, Open Graph title/description/image, and one clear page heading. Use meaningful `alt` text for informative images and empty alt text only for decorative images. The shared Goa banner image is used for social previews. Search engines do not use the `meta keywords` tag for ranking, so write relevant search phrases naturally into page titles, headings, and descriptions instead.

The homepage has desktop and mobile copies of its hero actions so the mobile layout can place them near the “Why Book With Us?” section. The “Why Book With Us?” feature cards use the same content on all screen sizes. The hero action wording comes from `js/config.js`, and both call buttons use the configured company phone number.

## Where to edit what

| What you want to change | File |
|---|---|
| Company name, phone, email, socials | `js/config.js` → `CONFIG.company`, `CONFIG.social` |
| Homepage hero text + background | `js/config.js` → `CONFIG.hero` |
| Homepage CTA block | `js/config.js` → `CONFIG.cta` |
| Homepage offers | A separate published `Offers` sheet tab; set `offersCsvUrl` in `js/config.js` |
| Rental inventory (name, rates, passenger capacity, image, category, availability) | Published Google Sheet configured in `js/config.js` |
| Water activities | Published `Activities` sheet tab configured in `js/config.js` |
| Taxi WhatsApp number | `js/config.js` → `CONFIG.company.phoneRaw` |
| Yachts / Boats / Cruises | Published `WaterTrips` sheet tab configured in `js/config.js` |
| Categories tiles | `js/data.js` → `LOCAL_DATA.categories` |
| Why Book With Us | `js/data.js` → `LOCAL_DATA.whyBook` |
| How It Works | `js/data.js` → `LOCAL_DATA.howItWorks` |
| Colors / spacing | `css/home.css` → `:root { ... }`; dark mode uses `css/theme.css` |
| Navbar links | `components/header.html` |
| Footer links | `components/footer.html` |

## Offers

Offers use a separate Google Sheets tab, so existing catalog tabs do not need to change. Publish the `Offers` tab as CSV with just two columns: `title` and `description`. Each row appears in the homepage banner and on `/offers/`; put any discount amount, conditions, or other offer details in the description. The WhatsApp buttons let visitors confirm availability and terms. The offer display does not alter catalog prices.

## Editable catalogs

For one row per transmission (recommended), each rental row in the published Google Sheet uses these columns:

`name`, `type`, `category`, `transmission`, `price`, `passengers`, and `status`. `quantity`, `image`, and `details` are optional. Add one row for each transmission, repeating the vehicle information while setting `transmission` to `Manual` or `Automatic`, `price` to that rate, and `image` to the matching vehicle image. Each row becomes its own card. Existing sheets that use `automaticPrice` as the per-row rate column are also supported when a `transmission` column is present. Use `type` and `category` as their visible names too (for example, `car` displays as “Cars” and `7-seater` as “7 Seater”); there are no separate type/category labels to keep in sync. `details` is plain text shown in an expandable card section; use it for verified inclusions, extra charges, and important booking terms. The importer continues to support the existing `manualPrice`/`automaticPrice` column format and the legacy `priceDetails`/`pricedetails` column name.

Enter one row per offered transmission; omit the row for a transmission that is not available. Each available rental card has a Hire Now link that opens a WhatsApp enquiry with the vehicle, transmission, and price. Visitors can coordinate pickup details directly in WhatsApp.

Use `type` for a vehicle type such as `car`, `bike`, or `scooty`, and use `category` for its filter category, such as `economy`, `suv`, `premium`, or `7-seater`. The rentals page automatically builds its type and category filters from the distinct values in these columns. Both names are automatically formatted from their values, so change only `type` or `category` to update the corresponding filter. If `type` is omitted, legacy type values (`car`, `bike`, `scooty`, `scooter`) in `category` are still accepted. `quantity` is the number of matching units and defaults to 1. Leave a transmission price blank if it is not offered, and use values such as `6/7` for variable passenger capacity. Use `available`, `booked`, or `hidden` for status. An empty `image` reuses the local image for a known vehicle, if available; new vehicles can omit it. The published sheet is public/read-only to site visitors, so only put public inventory information in it.

Catalogs render from the browser cache immediately, then refresh from Google Sheets in the background with an eight-second timeout and cache bypass. Visible pages check for sheet changes every minute and when the visitor returns to the tab (throttled to avoid repeated requests). Valid changes replace the displayed data and update the browser cache; if a refresh fails or contains invalid data, the last valid catalog (or local catalog on first visit) remains visible. Featured-card choices for existing models continue to come from `js/data.js`.

Activities load from the published `Activities` tab with the required columns `name`, `meta`, `price`, `unit`, and `image`. The image is used as the card cover and first gallery photo. Add more photo URLs in the optional `galleryImages` column, separated with `|` (for example, `https://example.com/photo-2.jpg|https://example.com/photo-3.jpg`). Clicking an activity card opens its photo gallery; visitors can swipe, use the arrows, or select a photo. Optional `description` and `details` columns provide the activity description and additional information in the gallery. The optional `type` column controls activity types; its visible label is automatically generated from its value. Use `category` as both the category value and its visible name. Distinct types/categories in the sheet automatically build the activities-page filter chips; blank type/category values use `activity` as the default activity type and category.

Water trips load from the published `WaterTrips` tab with the required columns `name`, `type`, `meta`, `price`, `unit`, `badge`, and `image`. `type` can be any value (for example yacht, boat, cruise, or a new type); its visible label is automatically generated from its value. Use `category` as both the category value and its visible name. Add more photo URLs in the optional `galleryImages` column, separated with `|`; the card image is also the first photo. Clicking a card opens a swipeable gallery with the trip description, details, and WhatsApp enquiry. Add optional `description` and `details` columns to provide the trip information in the gallery. Distinct sheet types/categories automatically build water-trip filter chips.

All catalogs load in parallel with an eight-second timeout. Local cards render immediately on first visit; after a successful load, each published CSV is cached in the visitor’s browser so its data renders immediately on later visits while refreshing in the background. If a CSV cannot load or is invalid, the last valid cached data is kept, otherwise local data is used. Leave an existing item’s image blank to reuse its local image; new items need an image URL.

Privacy and Terms content loads from their published tabs. Add a row with `Last updated` under `heading` and the date under `content` to display the policy’s revision date. Update that row whenever you edit the policy; the website cannot infer the document edit date from a published CSV.

## Taxi requests

The `/taxi/` form suggests nearby places as visitors type and also lets visitors choose pickup and destination points on a map. It validates the trip details and opens a pre-filled WhatsApp message using `CONFIG.company.phoneRaw`. It does not create or store bookings.