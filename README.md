# NEXUS GEAR — Gaming & Gear Storefront

Modern, responsive e-commerce demo storefront for **PC, PS5 & Xbox games, consoles, pro controllers, headsets, mechanical keyboards, monitors, chairs & bundles** — built with zero external dependencies (fast, offline-friendly SVG product art + GitHub Pages ready) and **QA-friendly `data-testid` selectors** on every interactive flow.

> **Demo Disclaimer:** Checkout is simulated locally in the browser (`localStorage`). No real orders, emails, or payments are processed.

## Features
- **16 curated products** across 5 categories (`Games`, `Consoles`, `Controllers & Peripherals`, `Audio & Displays`, `Chairs & Bundles`) priced in INR (`₹`)
- **Live search**, **category filter pills**, **platform filter** (`PC` / `PS5` / `Xbox` / `Multi`), and **sorting** (`Featured`, `Price`, `Rating`, `Biggest Discount`)
- **Product Quick-View Modal** with specs, stock status, ratings & Add to Cart
- **Persistent Cart Drawer** (`localStorage`) with quantity `+`/`−`, remove, free shipping above `₹2,999`, and working promo codes:
  - `NEXUS10` — **10% off** any order
  - `GAMER500` — **₹500 off** orders of `₹3,000+`
- **Wishlist** toggle and dedicated wishlist filter view
- **Simulated Checkout Modal** with inline form validation and generated Order ID (`#NG-XXXXXX`)

## Project Structure
```text
GAMING/
├── index.html          # Store layout, modals & semantic data-testid hooks
├── styles.css          # Dark cyber-clean responsive UI styling
├── data/
│   └── products.js     # 16 games & gaming gear items (INR)
├── app.js              # Filtering, cart, promos, wishlist & checkout logic
└── README.md
```

## Run Locally
Open `index.html` directly in any browser — no build step required.

## Author
**Prajwal Gunjal** — [Portfolio](https://prajya934.github.io/prajwal-gunjal-portfolio/) · [LinkedIn](https://www.linkedin.com/in/prajwal-gunjal-59a05838a/) · [GitHub](https://github.com/Prajya934)
