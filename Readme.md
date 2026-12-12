# ShopLedger

ShopLedger is a small web based billing and store management application for **Corner Shop Kirana & Wholesale**. It brings together point of sale order entry, inventory tracking, customer credit (Khata) accounts, printable invoices, and GST reconciliation.

The project uses a Node.js and Express server, a plain HTML/CSS/JavaScript frontend, and a local JSON file for persistent data. It is a lightweight legacy workshop codebase: the business rules are implemented in small CommonJS modules under `lib/`.

## Features

- Product catalog with category and text search, HSN GST rates, and sellable stock.
- POS order entry with cash, UPI, or customer Khata payment modes.
- Coupon validation and cart total preview.
- Order history with status, search, and date range filters; orders can be cancelled.
- Customer credit balances and settlement receipts.
- Printable HTML tax invoices.
- Dashboard totals, inventory health, audit log, and invoice versus ledger GST reconciliation.

## Requirements

- Node.js and npm

## Run locally

From the repository root:

```sh
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000). The server uses the `PORT` environment variable when set; otherwise it listens on port 3000.

## Project layout

```text
server.js             Express app and printable invoice route
config.js             Shop details, tax slabs, inventory defaults, and coupons
routes/               JSON API route handlers
lib/                  Pricing, tax, inventory, order, ledger, and report logic
public/               Browser UI (HTML, CSS, and JavaScript)
data/db.json          Local application data
```

### Main modules

- `lib/store.js` reads and writes `data/db.json` and appends audit entries.
- `lib/pricing.js`, `lib/coupons.js`, and `lib/tax.js` calculate order totals, coupon discounts, and GST.
- `lib/inventory.js` checks sellable stock, commits order quantities, and restores stock on cancellation.
- `lib/orders.js` creates, retrieves, filters, sorts, and cancels orders.
- `lib/ledger.js` manages customer balances, Khata charges, and settlement entries.
- `lib/reports.js` builds dashboard figures and GST reconciliation rows.
- `lib/invoice.js` calculates invoice figures and renders printable invoice HTML.

## API overview

All JSON endpoints are mounted under `/api`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/products` | List products; optional `category` and `search` query filters |
| `GET` | `/api/coupons` | List active coupons |
| `GET` | `/api/orders` | List orders; optional `status`, `search`, `from`, and `to` filters |
| `GET` | `/api/orders/:id` | Get one order |
| `POST` | `/api/orders` | Place an order |
| `POST` | `/api/orders/:id/cancel` | Cancel an order and restore stock |
| `GET` | `/api/customers` | List customers and recent settlements |
| `POST` | `/api/customers/:id/settle` | Record a Khata settlement |
| `POST` | `/api/pricing/preview` | Preview cart totals and coupon status |
| `GET` | `/api/reports/dashboard` | Dashboard totals and recent audit entries |
| `GET` | `/api/reports/gst-reconciliation` | Compare invoice figures with stored order totals |
| `GET` | `/api/admin/export?key=...` | Export the JSON database when supplied the configured admin key |

Printable invoices are served at `GET /orders/:id/invoice` (outside the `/api` prefix).

## Data and configuration

`data/db.json` is the application database. It contains products, customers, orders, settlements, audit entries, and next-ID counters. The server reads and writes this file directly. Keep a backup before manually changing it or experimenting with order and settlement actions.

`config.js` contains the shop identity, the fallback GST rate, HSN-to-GST mappings, inventory defaults, and coupon rules. Product GST is resolved from the HSN mapping where available. Coupons define their type, value, minimum subtotal, maximum discount, and active state.

Dates are stored as `DD/MM/YYYY`; browser date filters use ISO date input values (`YYYY-MM-DD`).

## Tests

`package.json` does not currently define a test suite; its `test` script is a placeholder.
