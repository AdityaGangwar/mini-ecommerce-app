# DeskCraft Studio — Mini E-Commerce App

An interactive mini e-commerce storefront built with semantic HTML, responsive CSS, and vanilla JavaScript. Product cards, category filtering, shopping cart state, INR total calculations, `localStorage` persistence, and a native `<dialog>` checkout preview are all driven dynamically from JavaScript object data.

## Option Chosen & How Totals Are Calculated

- **Option Chosen**: **Mini E-Commerce App** (workspace & stationery shop with 8 products defined in `const products = [...]`).
- **Cart State**: Stored as an object keyed by product `id` (e.g., `{ "101": 2, "103": 1 }`) and persisted in `localStorage` under `deskcraft_cart`. Items are always looked up by `product.id` using `Array.prototype.find`, never by array index.
- **Total & Delivery Calculation**:
  - **Item Count**: Computed with `Object.keys(cart).reduce(...)` summing item quantities.
  - **Subtotal**: Computed with `Object.keys(cart).reduce(...)` summing `product.price * cart[id]` using raw numeric prices.
  - **Delivery Rule**: Orders with `0 < subtotal < 500` incur a **₹40** delivery fee; orders of **₹500 or more** qualify for **Free delivery** (`₹0`).
  - **Grand Total**: `subtotal + delivery`, formatted only at render time via `toLocaleString("en-IN", { style: "currency", currency: "INR" })`.

## Features

- **Data-Driven Catalogue**: 8 made-up products (`id`, `name`, `price`, `category`, `imageText`) rendered dynamically with custom inline SVG artwork and category filter buttons (`All`, `Stationery`, `Lighting`, `Desk Gear`, `Accessories`).
- **Full Cart Management**: `addToCart(id)`, `changeQuantity(id, delta)`, `removeItem(id)`, and `clearCart()`, plus a friendly empty-cart state.
- **Modal Checkout Preview**: Opens a native `<dialog>` summarizing all line items, quantities, subtotal, delivery fee, and grand total, clearly labeled as a **Demo Preview** with zero payment or card inputs.
- **Responsive Design**: Two-column layout on desktop (`> 960px`) and clean single-column stacked layout with card-style cart rows on mobile (`<= 600px` / `360px`).

## Project Structure

```text
mini-ecommerce-app/
├── index.html      # Shop header, dynamic catalogue container, cart table, and <dialog> modal
├── styles.css      # Responsive grid, sticky cart panel, modal styles, and WCAG AA contrast
├── script.js       # Product array, cart functions, reduce() totals, localStorage, and dialog logic
├── .gitignore      # Standard OS and editor ignores
└── README.md       # Documentation and total calculation summary
```

## Run Locally & Deploy

1. Open [index.html](index.html) with VS Code **Live Server** or run:
   ```bash
   python -m http.server 8000
   ```
2. Visit `http://localhost:8000`.
3. To deploy on **GitHub Pages**, push to a public GitHub repository and select **Settings → Pages → Deploy from a branch (`main`, `/ (root)`)**.
